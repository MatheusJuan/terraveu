class_name MagiasTempo
extends MagiasSinais
# Porte de src/frentes/45-magias-b-tempo.js. Uma magia é um Dictionary no mundo: tipo, lugar, idade e fases. O desenho e o dano leem as mesmas contas daqui, então o que se vê é o que fere.
# fases: [nome, segundos]. ritmo muda só o aviso: 1.25 dá mais tempo, .8 dá menos. Medidas em blocos; velocidades em blocos por segundo.
const MG_PADRAO := {
	"selo": {"r": 3.5, "alt": 4.0, "dano": 7.0, "aviso": [["nasce", .35], ["acende", 1.15], ["trava", .35]], "golpe": .25, "fim": .9},
	"feixe": {"r": .9, "alcance": 22.0, "segue": 2.2, "dano": 8.0, "aviso": [["nasce", .35], ["alinha", 1.05], ["trava", .8]], "golpe": .75, "fim": .7},
	"chuva": {"r": 1.5, "raio": 9.5, "alto": 12.0, "marcas": 9, "folga": 1.6, "espera": 1.7, "passo": .26, "dano": 5.0, "aviso": [["nasce", .5]], "golpe": 0.0, "fim": .9},
	"portal": {"r": 1.35, "forca": 12.0, "cria": "espreita", "quantas": 1, "dano": 0.0, "aviso": [["nasce", .8]], "sombra": 1.2, "sai": .35, "golpe": 0.0, "fim": .8},
	"campo": {"r": 7.0, "rFim": 2.6, "vao": 3.2, "gira": .32, "puxa": 1.5, "alt": 5.0, "dano": 9.0, "raspa": 2.0, "aviso": [["nasce", 1.0], ["puxa", 4.6], ["trava", .35]], "golpe": .3, "fim": .9},
	"coroa": {"r": 1.7, "alto": 3.3, "aneis": 3, "dano": 0.0, "aviso": [["nasce", .8]], "golpe": INF, "fim": .9},
}
# Todo campo que pode faltar existe, com null: no Godot, ler chave ausente com ponto é erro.
const MG_VAZIOS := {"solta": null, "dono": null, "onde": null, "mira": null, "motivo": null, "paleta": null, "aoMudar": null, "aoSair": null, "dir": null, "alvo": null, "livre": null, "a0": null, "corpo": null, "vulto": null, "alt": 3.0}
static var MG_conta := 0

# p: ponto no chão. Em o, qualquer campo de MG_PADRAO, mais paleta, dono, s (semente) e o que cada tipo pede (dir, alvo).
static func MG_nova(tipo: String, p: Vector3, o := {}) -> Dictionary:
	MG_conta += 1
	var m := MG_VAZIOS.duplicate()
	m.merge({"tipo": tipo, "id": MG_conta, "t": 0.0, "idade": 0.0}, true)
	m.merge(MG_PADRAO[tipo], true)
	m.merge({"ritmo": 1.0, "s": fmod(MG_conta * .37, 1.0) * 97 + 1, "pegou": []}, true)
	m.merge(o, true)
	m.p = p
	m.fases = m.aviso.map(func(q): return [q[0], q[1] * m.ritmo])
	m.nasce = m.fases[0][1]
	if tipo == "chuva":
		m.lista = MG_marcas(p.x, p.z, m.raio, m.marcas, m.r, m.folga, m.s, m.alvo)
		m.fases.append(["golpe", (m.lista.size() - 1) * m.passo + m.espera * m.ritmo + .35])
	elif tipo == "portal":
		for i in m.quantas: m.fases.append_array([["sombra", m.sombra * m.ritmo], ["golpe", m.sai]])
	else: m.fases.append(["golpe", m.golpe])
	m.fases.append(["fim", m.fim])
	m.para = INF # quando os anéis param de girar
	for q in m.fases:
		if q[0] == "trava": m.para = MG_aviso(m) - q[1]
	if tipo == "feixe":
		m.dir = (m.dir if m.dir != null else Vector3(0, 0, -1)).normalized()
		if m.livre == null: m.livre = m.alcance
	if tipo == "campo" and m.a0 == null: m.a0 = MG_h(m.s, 5) * MG_VOLTA
	return m

# Em que fase está: nome, posição na lista, segundos nela e fração de 0 a 1.
static func MG_fase(m: Dictionary, t = null) -> Dictionary:
	var q: float = m.t if t == null else t
	var l: Array = m.fases
	for i in l.size():
		var d: float = l[i][1]
		if q < d: return {"n": l[i][0], "i": i, "t": q, "d": d, "k": 0.0 if d == INF else q / d}
		q -= d
	return {"n": "acabou", "i": l.size(), "t": q, "d": 0.0, "k": 1.0}
# Segundos do nascimento ao primeiro golpe.
static func MG_aviso(m: Dictionary) -> float:
	var s := 0.0
	for q in m.fases:
		if q[0] == "golpe": break
		s += q[1]
	return s + (m.espera * m.ritmo if m.tipo == "chuva" else 0.0)
# Quanto do traço já nasceu. Interrompida no meio, a magia se parte do tamanho que tinha.
static func MG_traco(m: Dictionary, f: Dictionary) -> float: return m.solta.traco if m.solta else suave(0, 1, f.k) if f.n == "nasce" else 1.0
# Vai direto para o fim, sem golpe: quem conjurava caiu, ou o portal apanhou.
static func MG_encerra(m: Dictionary) -> void:
	var f := MG_fase(m)
	if f.n == "fim" or f.n == "acabou": return
	m.solta = {"traco": MG_traco(m, f), "q": MG_aperto(m, f), "t": m.t}
	m.fases = [m.fases[-1]]
	m.t = 0.0
static func MG_anda(m: Dictionary, dt: float) -> bool:
	m.t += dt
	m.idade += dt
	return MG_fase(m).n != "acabou"

# ---------- chuva ----------
# Marcas separadas por 2r + folga. A primeira cai no alvo; as outras, sem olhar para ele. Cada marca é [x, z] e, no mundo, [x, z, altura onde o fragmento para].
static func MG_marcas(cx: float, cz: float, R: float, n: int, r: float, folga: float, s: float, alvo = null) -> Array:
	var l := [[alvo[0], alvo[2]]] if alvo != null else []
	for i in n * 120:
		if l.size() >= n: break
		var a := MG_h(s, i) * MG_VOLTA
		var d := sqrt(MG_h(s + 9, i)) * (R - r)
		var x := cx + cos(a) * d
		var z := cz + sin(a) * d
		if l.all(func(q): return hip(q[0] - x, q[1] - z) >= 2 * r + folga): l.append([x, z])
	return l
# q: 0 a 1, do contorno ao miolo; b: segundos desde a batida, negativo antes dela.
static func MG_marca(m: Dictionary, i: int) -> Dictionary:
	var aviso: float = m.espera * m.ritmo
	var t: float = (m.solta.t if m.solta else m.t) - m.nasce - i * m.passo
	return {"q": trava(t / aviso), "b": t - aviso}

# ---------- campo de gravidade ----------
static func MG_aperto(m: Dictionary, f: Dictionary) -> float: return m.solta.q if m.solta else 0.0 if f.n == "nasce" else f.k if f.n == "puxa" else 1.0
# R: raio de agora; a: ângulo do meio da abertura; meio: metade dela, sempre com a mesma largura em blocos.
static func MG_campo(m: Dictionary) -> Dictionary:
	var f := MG_fase(m)
	var R := mistura(m.r, m.rFim, MG_aperto(m, f))
	return {"f": f, "R": R, "a": m.a0 + m.gira * m.idade, "meio": asin(minf(1, m.vao / 2 / R)), "puxa": m.puxa * suave(0, .1, f.k) if f.n == "puxa" else 0.0}
# O que o campo faz com um corpo em dt: desloca dx, dz, e raspa quem força a parede por dentro. Na abertura não há puxão nem parede.
static func MG_arrasta(m: Dictionary, p, dt: float) -> Dictionary:
	var c := MG_campo(m)
	var x: float = p[0] - m.p[0]
	var z: float = p[2] - m.p[2]
	var d := hip(x, z)
	if d == 0: d = 1e-6
	var r := {"dx": 0.0, "dz": 0.0, "raspa": false}
	if c.f.n in ["fim", "acabou", "nasce"] or p[1] > m.p[1] + m.alt or p[1] < m.p[1] - 2 or d > c.R + .6: return r
	var g := voltas(atan2(z, x) - c.a)
	if absf(g) < c.meio and d > c.R * .3: return r
	var v := 0.0 if d > c.R else -minf(d, c.puxa * dt)
	if d > c.R - .35:
		if d < c.R:
			v = c.R - .35 - d
			r.raspa = true
		else: v = c.R + .6 - d
		v = trava(v, -9 * dt, 9 * dt)
	r.dx = x / d * v
	r.dz = z / d * v
	return r

# ---------- feixe ----------
# Vira para o alvo no máximo segue radianos por segundo, cada vez menos até travar.
static func MG_mira(m: Dictionary, alvo: Vector3, dt: float) -> void:
	var f := MG_fase(m)
	if f.n != "nasce" and f.n != "alinha": return
	var x: float = alvo.x - m.p.x
	var y: float = alvo.y - m.p.y
	var z: float = alvo.z - m.p.z
	var n := hip(x, y, z)
	if n < .01: return
	x /= n
	y /= n
	z /= n
	var a: Vector3 = m.dir
	var g := acos(trava(x * a.x + y * a.y + z * a.z, -1, 1))
	if g < 1e-5: return
	var k := minf(1, m.segue * dt * (1 - .8 * suave(.5, 1, f.k) if f.n == "alinha" else 1.0) / maxf(g, 1e-5))
	var q: Vector3
	if g > 3.1: q = Vector3(a.x + a.z * k, a.y, a.z - a.x * k) # de costas para o alvo, qualquer lado serve
	else:
		var s0 := sin((1 - k) * g) / sin(g)
		var s1 := sin(k * g) / sin(g)
		q = Vector3(s0 * a.x + s1 * x, s0 * a.y + s1 * y, s0 * a.z + s1 * z)
	m.dir = q.normalized()

# ---------- quem é atingido ----------
# O corpo em p, com altura h, está onde o golpe cai? Vale antes do golpe também: é o que o aviso promete.
static func MG_dentro(m: Dictionary, p, h := 1.8, i := -1) -> bool:
	if m.solta: return false
	var x: float = p[0] - m.p[0]
	var z: float = p[2] - m.p[2]
	var alto: bool = p[1] < m.p[1] + m.alt and p[1] + h > m.p[1] - 3.5
	match m.tipo:
		"selo": return alto and hip(x, z) < m.r
		"campo": return alto and hip(x, z) < m.rFim + .2
		"chuva":
			for k in m.lista.size():
				var q: Array = m.lista[k]
				if not (MG_marca(m, k).b < .15 if i < 0 else k == i): continue
				var y: float = q[2] if q.size() > 2 else m.p[1] # onde o fragmento para; debaixo de telhado, é em cima dele
				if hip(p[0] - q[0], p[2] - q[1]) < m.r and p[1] < y + 3 and p[1] + h > y - .3: return true
		"feixe": # do eixo do feixe até o corpo, que é um segmento em pé
			var y: float = p[1] + h / 2
			for k in 2:
				var s := trava(x * m.dir[0] + (y - m.p[1]) * m.dir[1] + z * m.dir[2], 0, m.livre)
				var Y: float = m.p[1] + m.dir[1] * s
				y = trava(Y, p[1], p[1] + h)
				if k: return hip(x - m.dir[0] * s, y - Y, z - m.dir[2] * s) < m.r + .25
	return false
# O golpe deste instante no corpo c = { p, h }: null, ou o dano e o empurrão. Cada golpe pega cada corpo uma vez. tapado(m, c): há parede no caminho?
static func MG_acerto(m: Dictionary, c: Dictionary, tapado = null):
	var f := MG_fase(m)
	if f.n != "golpe" or not m.dano: return null
	var par = null # [corpo, bits]: chave de Dictionary seria comparada por conteúdo
	for q in m.pegou:
		if is_same(q[0], c): par = q
	var ja: int = par[1] if par else 0
	var bit := 1
	var x: float = c.p[0] - m.p[0]
	var z: float = c.p[2] - m.p[2]
	var forca := 6.0
	if m.tipo == "chuva":
		var i := -1
		for k in m.lista.size():
			var b: float = MG_marca(m, k).b
			if b >= 0 and b < .15 and not (ja & 1 << k) and MG_dentro(m, c.p, c.h, k):
				i = k
				break
		if i < 0: return null
		bit = 1 << i
		x = c.p[0] - m.lista[i][0]
		z = c.p[2] - m.lista[i][1]
		forca = 3.0
	elif ja or not MG_dentro(m, c.p, c.h): return null
	if m.tipo == "feixe":
		x = m.dir[0]
		z = m.dir[2]
		forca = 8.0
	if tapado and tapado.call(m, c): return null
	if par: par[1] = ja | bit
	else: m.pegou.append([c, bit])
	var n := hip(x, z)
	if n == 0: n = 1
	return {"dano": m.dano, "kx": x / n * forca, "kz": z / n * forca}
