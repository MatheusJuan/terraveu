class_name Magias
extends MagiasFeiticos
# Porte de src/frentes/45-magias-z.js: o encaixe no jogo. Magias.MG_lanca(tipo, p, opções) põe uma magia no mundo; daí em diante ela anda, soa, fere e some sozinha.
# Para desenhar com o mesmo traço, chame no `desenhar` da sua frente: Magias.MG_anel, MG_fio, MG_grao e MG_luz. As opções estão em magias_sinais.gd; a paleta, em MG_VEU.
# Tudo se escreve de novo a cada quadro: parar de chamar basta para sumir. A frente magias limpa as listas, então ela tem de desenhar antes das outras (liga() primeiro).
# O estado mora em MG_ativas e na própria magia, nunca na câmera. Nada é salvo: ao reabrir o mundo, quem conjurava recomeça sem golpe no ar.
static var MG_ativas: Array = []
static var MG_chaos := {} # Vector3i → altura
static var MG_t := 0.0
const MG_INVOCADOS := 4

# Quem pode ser atingido. Hoje é um só; com mais gente no mundo, entra aqui.
static func MG_corpos() -> Array: return [J.j]
# Altura do chão em (x, z), perto de y. Parede mais alta que dois blocos e tronco não contam: o anel passa por dentro.
static func _alto(v: int) -> float:
	if MagiaFora.ficha(v).get("tronco"): return 0.0
	if MagiaFora.nivel(v): return .9
	var a := 0.0
	for c in MagiaFora.ficha(v).colisao: a = maxf(a, minf(1, c[4]))
	return a
static func MG_chao(x: float, z: float, y: float) -> float:
	var k := Vector3i(floori(x), floori(y + .1), floori(z))
	var h = MG_chaos.get(k)
	if h != null: return h
	h = float(k.y)
	if not _alto(MagiaFora.bloco(k.x, k.y + 2, k.z)):
		for i in range(1, -7, -1):
			var a := _alto(MagiaFora.bloco(k.x, k.y + i, k.z))
			if a:
				h = k.y + i + a
				break
	if MG_chaos.size() > 6000: MG_chaos.clear()
	MG_chaos[k] = h
	return h
# Há parede entre a magia e o corpo? O feixe para no primeiro bloco; o selo e o campo só não passam para um andar de baixo.
static func MG_tapado(m: Dictionary, c: Dictionary) -> bool:
	if m.tipo == "chuva" or m.tipo != "feixe" and c.p[1] + c.h > m.p.y: return false
	var o: Vector3 = m.p if m.tipo == "feixe" else MG_sobe(m.p, .5)
	for k in [.5, .9]:
		var d := Vector3(c.p[0] - o.x, c.p[1] + c.h * k - o.y, c.p[2] - o.z)
		var n := d.length()
		if n == 0: n = 1
		if MagiaFora.mirar(o, d / n, n - .3) == null: return false
	return true

# Em o, além dos campos de cada tipo: dono (criatura: se ela sai do mundo, a magia se desfaz), onde() (lugar que acompanha), mira() (alvo do feixe), motivo, paleta e aoMudar(fase, magia).
static func MG_lanca(tipo: String, p: Vector3, o := {}) -> Dictionary:
	var m := MG_nova(tipo, p, o)
	m.merge({"dor": 0.0, "passou": -1, "soltou": false, "batidas": 0}, true)
	MG_ativas.append(m)
	if tipo == "chuva":
		var teto := 3
		while teto < m.alto and not MagiaFora.solido(MagiaFora.bloco(floori(p.x), floori(p.y) + teto, floori(p.z))): teto += 1
		m.alto = maxf(3, teto - 1)
		for q in m.lista:
			var y := floori(p.y + m.alto)
			while y > p.y - 6: # árvore não segura fragmento: a copa não é bloco
				var v := MagiaFora.bloco(floori(q[0]), y, floori(q[1]))
				if MagiaFora.solido(v) and not MagiaFora.ficha(v).get("tronco"): break
				y -= 1
			q.append(y + 1)
	if tipo == "portal": MG_alvoPortal(m)
	return m

# O portal apanha por uma criatura invisível no lugar dele, fora de MOB e do diário, como os aros do Sandworm.
static func _apanha(_corpo: Dictionary, d: float, _kx: float, _kz: float, m: Dictionary) -> float:
	m.forca -= d
	m.dor = 1.0
	MagiaFora.tom([1500, 700, .16, .3, "triangle"])
	MagiaFora.chiado([2600, .1, .25, 3])
	if m.forca <= 0:
		MG_encerra(m)
		MG_som("quebra", 1)
	return 0.0
static func MG_alvoPortal(m: Dictionary) -> void:
	m.corpo = {"t": "portal_veu", "de": m, "oculto": true, "p": m.p, "v": Vector3.ZERO, "l": .8, "h": m.r * 2 + .3, "vida": 1.0, "yaw": 0.0, "alvoYaw": 0.0, "pensa": 0.0, "anda": 0.0, "fase": 0.0, "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": true,
		"d": {"n": "Portal do Véu", "vida": 1, "l": .8, "h": 3, "xp": 0, "voz": [300, 200], "cai": [], "pecas": [], "desenha": true, "ia": MagiaFora.parado, "aoFerir": _apanha.bind(m)}}
	m.corpo.merge(Vida.CAMPOS) # quem percorre J.mobs lê campos que toda criatura tem
	J.mobs.append(m.corpo)

# Sai do portal sem XP nem itens, e nunca com mais de quatro invocadas vivas: não vira fazenda.
static func MG_invoca(m: Dictionary):
	if J.criativo or J.mobs.filter(func(o): return o.get("invocada") != null).size() >= MG_INVOCADOS: return null
	var d := MG_une(Vector3(m.dir[0], 0, m.dir[2]) if m.dir != null else Vector3(0, 0, 1))
	var D := MagiaFora.MOB(m.cria)
	for k in [.9, .5, 0.0]:
		var p := Vector3(m.p.x + d.x * k, m.p.y + .05, m.p.z + d.z * k)
		if not MagiaFora.livreEm(p, D.l, D.h): continue
		var o := MagiaFora.criarMob(m.cria, p)
		o.d = o.d.duplicate()
		o.d.merge({"xp": 0, "cai": []}, true)
		o.merge({"invocada": m.dono if m.dono != null else m, "bravo": true, "yaw": atan2(-d.x, -d.z), "v": Vector3(d.x * 5, 3, d.z * 5), "espera": .8}, true)
		if m.aoSair: m.aoSair.call(o)
		return o
	return null

# ---------- sons: cada feitiço avisa com uma voz própria. Os números são os do original ----------
static func _t(f: Array, v: float) -> void: # [jeito, f0, f1, duração, volume, onda, atraso]
	var a := f.slice(1)
	a[2 if f[0] == "chiado" else 3] *= v
	MagiaFora.troca.tom.call(f[0], a) if MagiaFora.troca.has("tom") else MagiaFora._som(f[0], a)
const MG_SONS := {
	"nasce_selo": [["sopro", 200, 900, .9, .3], ["tom", 330, 495, .8, .13, "triangle"]],
	"nasce_feixe": [["tom", 220, 440, 1.0, .14, "sawtooth"], ["sopro", 500, 1800, 1.2, .22]],
	"nasce_chuva": [["tom", 784, 768.32, .5, .14, "sine", 0.0], ["tom", 659, 645.82, .5, .14, "sine", .13], ["tom", 523, 512.54, .5, .14, "sine", .26]],
	"nasce_portal": [["tom", 90, 60, 1.4, .35, "sawtooth"], ["sopro", 900, 260, 1.1, .3]],
	"nasce_campo": [["tom", 55, 110, 1.2, .5, "sawtooth"], ["sopro", 1200, 200, 1.6, .35]],
	"nasce_coroa": [["tom", 262, 262, 1.1, .13, "triangle", 0.0], ["tom", 392, 392, 1.1, .13, "triangle", .18], ["tom", 523, 523, 1.1, .13, "triangle", .36]],
	"puxa": [["tom", 70, 36, 4.4, .3, "sawtooth"], ["sopro", 240, 1100, 4.4, .3]],
	"sombra": [["tom", 120, 70, .9, .3, "square"]],
	"trava": [["tom", 1175, 1175, .07, .26, "square"], ["tom", 1568, 1568, .1, .26, "square", .1]], # o mesmo estalo duplo em todos: travou, saia
	"golpe": [["tom", 110, 28, .8, .7, "triangle"], ["chiado", 300, .7, .8, .7, "lowpass"], ["tom", 1900, 300, .35, .2, "sawtooth"]],
	"feixe": [["tom", 1400, 180, .75, .32, "sawtooth"], ["chiado", 900, .7, .6, .8], ["tom", 70, 40, .8, .5, "triangle"]],
	"batida": [["tom", 1500, 260, .22, .22, "triangle"], ["chiado", 420, .22, .5, .8]],
	"quebra": [["tom", 1800, 720, .3, .2, "triangle", 0.0], ["tom", 1400, 560, .3, .2, "triangle", .04], ["tom", 900, 360, .3, .2, "triangle", .08]],
}
static func MG_som(nome: String, v: float) -> void:
	for f in MG_SONS.get(nome, []): _t(f, v)
static func MG_soa(m: Dictionary, n: String) -> void:
	var v := trava(1.15 - hip(m.p.x - J.j.p[0], (m.p.y - J.j.p[1]) * .5, m.p.z - J.j.p[2]) / 42)
	if v <= .02: return
	if n == "nasce": MG_som("nasce_" + m.tipo, v)
	elif n == "golpe":
		if m.tipo == "feixe": MG_som("feixe", v)
		elif m.tipo == "selo" or m.tipo == "campo": MG_som("golpe", v)
		elif m.tipo == "portal": MG_som("quebra", v * .7)
	elif n != "fim": MG_som(n, v)

# ---------- a cada quadro ----------
static func MG_passo(m: Dictionary, dt: float) -> bool:
	if m.dono != null and m.dono.has("d") and not tem(J.mobs, m.dono): MG_encerra(m)
	if m.onde and not m.solta: m.p = m.onde.call()
	if m.tipo == "feixe":
		if m.mira: MG_mira(m, m.mira.call(), dt)
		var q = MagiaFora.mirar(m.p, m.dir, m.alcance)
		m.livre = q.t if q != null else m.alcance
	var vive := MG_anda(m, dt)
	var f := MG_fase(m)
	m.dor = maxf(0, m.dor - dt * 4)
	if f.i != m.passou or m.solta and not m.soltou:
		m.passou = f.i
		m.soltou = m.solta != null
		MG_soa(m, f.n)
		if m.tipo == "portal" and f.n == "golpe": MG_invoca(m)
		if m.aoMudar: m.aoMudar.call(f.n, m)
	if m.corpo != null and (not vive or f.n == "fim"):
		J.mobs = sem(J.mobs, m.corpo)
		m.corpo.de = null
		m.corpo = null
	if m.tipo == "chuva" and not m.solta:
		var n := 0
		for i in m.lista.size(): n += int(MG_marca(m, i).b >= 0)
		if n > m.batidas:
			m.batidas = n
			var q: Array = m.lista[n - 1]
			var v := trava(1.1 - hip(q[0] - J.j.p[0], q[1] - J.j.p[2]) / 30)
			if v > 0: MG_som("batida", v)
	var motivo: String = m.motivo if m.motivo else "foi desfeito pela magia do Véu"
	for c in MG_corpos():
		var a = MG_acerto(m, c, MG_tapado)
		if a: MagiaFora.ferir(a.dano, motivo, a.kx, a.kz)
		if m.tipo == "campo" and c.get("barco") == null and not (J.criativo and J.voa):
			var q := MG_arrasta(m, c.p, dt)
			if q.dx or q.dz:
				MagiaFora.eixo(c, 0, q.dx)
				MagiaFora.eixo(c, 2, q.dz)
			if q.raspa: MagiaFora.ferir(m.raspa, motivo)
	return vive

static func tick(dt: float) -> void:
	if J.j == null or MG_ativas.is_empty(): return
	var l := MG_ativas
	MG_ativas = [] # uma magia pode lançar outra enquanto anda
	var fica := l.filter(func(m): return MG_passo(m, dt))
	MG_ativas = fica + MG_ativas
# A criatura que vem pelo portal aparece antes como sombra, crescendo na fenda. O corpo é o Boneco da frente vida, com a cor chapada que o original passa a desenharModelo.
static var MG_vultos: Array = []
static func MG_sombras(dt: float) -> void:
	var vivos: Array = []
	for m in MG_ativas:
		var f := MG_fase(m)
		if m.tipo != "portal" or f.n != "sombra" or not MagiaFora.boneco_existe(m.cria): continue
		var d := MG_une(Vector3(m.dir[0], 0, m.dir[2]) if m.dir != null else Vector3(0, 0, 1))
		var e := maxf(.001, suave(0, .85, f.k)) # escala zero não tem inversa
		var k: float = -.35 + .5 * f.k
		if not is_instance_valid(m.get("vulto")): m.vulto = MagiaFora.boneco(m.cria)
		var b = m.vulto
		b.toca("parado")
		b.passo(dt)
		b.poe(Vector3(m.p.x + d.x * k, m.p.y + .15 + .35 * (1 - e), m.p.z + d.z * k), atan2(-d.x, -d.z), e, Vector3.ZERO)
		b.malha.set_instance_shader_parameter("pisca", Vector4(.03, .012, .07, .05))
		vivos.append(b)
	for b in MG_vultos: if is_instance_valid(b) and not vivos.has(b): b.queue_free()
	MG_vultos = vivos
static func desenhar(t: float) -> void:
	var dt := trava(t - MG_t, 0, .1)
	MG_t = t
	MG_limpa()
	MG_sombras(dt)
	if MG_ativas: MG_desenha(MG_ativas, {"calmo": MagiaFora.calmo(), "graos": true if MagiaFora.opcao("particulas", true) else false, "chao": MG_chao})
static func aoMudar(_x = null, _y = null, _z = null, _era = null, _id = null) -> void: MG_chaos.clear()
static func abrir(_d = null) -> void:
	for m in MG_ativas: if m.corpo != null: m.corpo.de = null
	MG_ativas = []
	MG_acesas = []
	MG_chaos.clear()
static func liga() -> void: Frentes.nova({"nome": "magias", "tick": tick, "desenhar": desenhar, "aoMudar": aoMudar, "abrir": abrir})

# ---------- luz das magias no mundo ----------
# As cinco vagas de src/render.js: quatro de feitiço e uma de fundo. O shader do terreno e das peças (frente ar) lê MG_luzP e MG_luzC, com MG_luzN acesas, na conta de iluminar():
#   if (uMgN > 0) { vec3 mg = vec3(0.); for (i < uMgN) { vec3 d = uMgP[i].xyz - w; float r = dot(d, d), k = 1. - r * uMgP[i].w; if (k > 0.) mg += uMgC[i].rgb * k * k * (planta ? .55 : .12 + .88 * max(dot(N, d) * inversesqrt(r + .02), 0.)); } c += alb * mg / (1. + .22 * max(mg.r, max(mg.g, mg.b))); }
const MG_BRILHO := 2.6
static var MG_acesas: Array = []
static var MG_luzN := 0
static var MG_luzP: Array[Vector4] = [Vector4(), Vector4(), Vector4(), Vector4(), Vector4()] # lugar e 1 / raio²
static var MG_luzC: Array[Vector4] = [Vector4(), Vector4(), Vector4(), Vector4(), Vector4()] # cor × força
# Uma vez por quadro, depois que todas as frentes desenharam e antes de acertar o shader do terreno.
static func MG_acende(dt: float, olho: Vector3) -> void:
	var fundo = null
	for l in MG_luzes: if l.fundo and fundo == null: fundo = l
	MG_acesas = MG_vagas(MG_acesas, MG_luzes, olho, dt)
	var L := MG_acesas.duplicate()
	if fundo:
		fundo.k = 1.0
		L.append(fundo)
	MG_luzN = L.size()
	for i in MG_luzN:
		var l: Dictionary = L[i]
		var f: float = l.forca * l.k * MG_BRILHO
		MG_luzP[i] = Vector4(l.p.x, l.p.y, l.p.z, 1 / (l.raio * l.raio))
		MG_luzC[i] = Vector4(l.cor.x * f, l.cor.y * f, l.cor.z * f, 0)
