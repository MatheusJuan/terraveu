class_name Urso
# Porte de src/frentes/20-chefes-d-urso.js (pose) e 20-chefes-e-urso-luta.js (a toca e a luta do Urso-coruja).

# ---------- onde ficam as tocas: contas de 20-chefes.nucleo.js ----------
const SALAO := {"a": 16.0, "b": 14.0, "alto": 13.0}
const TUNEL := 3.4
const NINHO_U := -9.5
static func tocaDaRegiao(x: float, z: float): return J.g.tocaDaRegiao(x, z) if J.g and J.g.has_method("tocaDaRegiao") else Falta.em("J.g.tocaDaRegiao")
# Coordenadas da toca: u para a boca, v para o lado. e: 0 no centro do salão, 1 na parede.
static func naToca(t: Dictionary, x: float, z: float) -> Dictionary:
	var X: float = x - t.x
	var Z: float = z - t.z
	var u: float = X * t.dx + Z * t.dz
	var v: float = -X * t.dz + Z * t.dx
	return {"u": u, "v": v, "e": Ve.hip(u / SALAO.a, v / SALAO.b)}
static func dentroDaToca(t: Dictionary, x: float, y: float, z: float) -> bool:
	var q := naToca(t, x, z)
	return y > t.y - 4 and y < t.y + SALAO.alto + 3 and (q.e < 1.2 or q.u > 0 and q.u < t.d + 4 and absf(q.v) < TUNEL + 2)
static func CH_ninho(t: Dictionary) -> Vector3: return Vector3(t.x + .5 + t.dx * NINHO_U, t.y, t.z + .5 + t.dz * NINHO_U)
static func CH_noSalao(t: Dictionary, x: float, z: float) -> Dictionary:
	var q := naToca(t, x - .5, z - .5)
	q.dentro = q.e < 1.05 or q.u > 0 and q.u < t.d - 1 and absf(q.v) < TUNEL + 1
	return q

# ---------- pose ----------
const CH_TAM_U := 1.25 # esculpido menor e ampliado inteiro no fim da pose
static var CH_JUNTAS_U := _juntas()
static func _juntas() -> Dictionary:
	var r := {"quadril": "quadril", "peito": "peito", "gola": "gola", "cabeca": "cabeca", "bico": "bico", "palpebras": "palpebras", "leD": "lequeD", "leE": "lequeE"}
	for l in ["D", "E"]: r.merge({"br" + l: "braco", "an" + l: "ante", "ma" + l: "mao", "co" + l: "coxa", "ca" + l: "canela", "pe" + l: "pe"})
	return r
const CH_POSE_U := ["ergue", "leque", "boca", "dorme", "tonto", "corre", "patD", "patE", "baixa", "cai", "olha"]
const CH_PRESSA := {"patD": 16.0, "patE": 16.0, "boca": 12.0, "leque": 7.0, "corre": 7.0, "cai": 5.0}
static func ritmo(v: float) -> float: return .75 + v * .13
# A luta só escreve intenções em m.ch.pose; aqui elas viram movimento, suavizadas no estado visual (e).
static func CH_poseUrso(e: Dictionary, m: Dictionary, t: float, M: Dictionary) -> void:
	var dt := Ve.trava(t - e.get("t0", t), 0, .1)
	var alvo: Dictionary = m.ch.pose if m.get("ch") else {"ergue": 1, "leque": 1, "boca": 1}
	var q := {}
	e.t0 = t
	for k in CH_POSE_U:
		var quer: float = alvo.get(k, 0)
		if not e.has("q" + k): e["q" + k] = quer
		q[k] = Ve.seguir(e, "q" + k, quer, CH_PRESSA.get(k, 5.0), dt)
	var s: float = e.s
	var d: float = q.dorme
	var er: float = q.ergue * (1 - d)
	var cai: float = q.cai
	var anda: float = Ve.suave(.1, .9, e.v) * (1 - er)
	var corre: float = q.corre
	var folego := sin(t * Ve.mistura(1.7, .9, d) + s)
	var ph: float = e.fase
	var onda := sin(Ve.VOLTA * ph)
	var ruge: float = q.boca * q.leque
	var treme := ruge * sin(t * 46) * .02
	var passada: float = e.passada / CH_TAM_U
	var apoio := Ve.mistura(.62, .42, corre)
	var dor: float = e.dor
	# Quadril: em pé, o corpo gira para cima em torno das ancas; dormindo, encosta no chão.
	var inclina: float = er * 1.12 - q.baixa * .1 - q.tonto * .06 + corre * onda * .1
	var y: float = Ve.mistura(Ve.mistura(1.86, 1.95, er) - q.baixa * .35 - q.tonto * .12, 1.02, d) + folego * .015 + anda * cos(Ve.VOLTA * ph * 2) * .04 + corre * cos(Ve.VOLTA * ph) * .16
	Ve.por(M, "quadril", "", 0, Ve.mistura(y, 1.15, cai), Ve.mistura(1.0, .35, er), inclina * (1 - cai) + treme, 0, onda * .035 * anda * (1 - corre) + cai * 1.42)
	var curva := Ve.mistura(er * .2 + folego * .012 - q.baixa * .3 - q.tonto * .22 - corre * onda * .16, -.12, d)
	Ve.por(M, "peito", "quadril", 0, .08, -1.02, curva + (absf(q.patD) + absf(q.patE)) * -.06, (q.patE - q.patD) * .3 + onda * -.05 * anda + d * .55, 0)
	# Cabeça: procura devagar, como coruja; no rugido vai para a frente. Compensa a inclinação do corpo para o rosto ficar de pé.
	var soma := inclina + curva
	var vira: float = (1 - d) * (1 - ruge) * (1 - q.tonto) * (1 - corre) * Ve.trava(sin(t * .55 + s) * 2.2, -1, 1) * .34 * (1 - minf(1, absf(q.olha))) + q.olha
	var nod: float = -soma * .88 - q.tonto * .5 + ruge * .16 + corre * .16 + dor * .25
	Ve.por(M, "gola", "peito", 0, .2 + er * .1, -1.42, nod * .5 + treme, vira * .35, 0, 1 + ruge * .16 + dor * .06)
	Ve.por(M, "cabeca", "gola", 0, .14, -.52, nod * .5 - d * .35 + treme * 2, vira * .65 + d * .5, vira * -.3 + q.tonto * sin(t * 5) * .16 + d * .3)
	Ve.por(M, "bico", "cabeca", 0, -.2, -.74, -.08 - q.boca * .75 - q.tonto * .2 - folego * .02)
	var fecha := maxf(maxf(d, Ve.suave(.5, 1, cai)), maxf(1.0 if fmod(t * .19 + s, 1) < .025 else 0.0, q.tonto * .55))
	Ve.por(M, "palpebras", "cabeca", 0, (1 - fecha) * .24, (1 - fecha) * .3, 0, 0, 0, Vector3(1, maxf(.02, fecha), 1))
	for l: int in [1, -1]:
		var L := "D" if l > 0 else "E"
		var f := 0.0 if l > 0 else .5
		# Braço no chão: pata firme enquanto apoia. Braço livre: pende em pé, abre no rugido e golpeia.
		var pat: float = q.patD if l > 0 else q.patE
		var livre := minf(1, er + absf(pat) * 1.4)
		var W := Ve.passo(ph + Ve.mistura(f, f * .24, corre), apoio, passada * apoio)
		var H: Vector3 = M.peito * Vector3(l * 1.02, -.32, -.72)
		var vai: float = 0.0 if W.chao else anda * sin(W.k * PI) * .6
		var chaoY: float = .22 + W.y * Ve.mistura(.3, .5, corre) * anda + .3 * maxf(0, sin(vai))
		var pz: float = Ve.mistura(-1.55, -1.25, d) + W.z - q.baixa * .35 + l * (1 - anda) * .12
		var i := Ve.dobrar(H.y, H.z, chaoY + .2, pz + .08, 1.1, 1.05, 1)
		var arma := maxf(0, -pat)
		var bate := maxf(0, pat)
		var a1 := Ve.mistura(i[0], Ve.mistura(Ve.mistura(.35 + folego * .04, 1.15, ruge), 2.35, arma) * (1 - bate) + bate * .75, livre)
		var a2 := Ve.mistura(i[1], a1 + Ve.mistura(Ve.mistura(.95, .5, ruge), 1.0, arma) * (1 - bate) + bate * .1, livre)
		var abre := l * (.08 + er * .22 + ruge * .62 + arma * .35 - bate * .5) * (1 - d)
		Ve.por(M, "br" + L, "", H.x + l * cai * .3, Ve.mistura(H.y, .7, cai), H.z, a1 * (1 - cai * .5), 0, abre * livre + l * .04 + cai * 1.2)
		Ve.por(M, "an" + L, "br" + L, 0, -1.1, 0, a2 - a1, 0, -abre * livre * .35)
		Ve.por(M, "ma" + L, "an" + L, 0, -1.05, 0, Ve.mistura(-a2 - vai, -.35 + bate * .9 + ruge * .5, livre))
		var fan := maxf(.02, q.leque * (1 - d))
		Ve.por(M, "le" + L, "an" + L, l * .25, -.12, .12, 0, l * Ve.mistura(-1.35, -.1, fan), l * Ve.mistura(-1.1, .15, fan), Vector3(Ve.mistura(.55, 1.1, fan), Ve.mistura(.35, 1, fan), 1))
		var T := Ve.passo(ph + Ve.mistura(f + .5, .55 + f * .2, corre), apoio, passada * apoio)
		var G: Vector3 = M.quadril * Vector3(l * .82, -.35, .12)
		var vt: float = 0.0 if T.chao else anda * sin(T.k * PI) * .6
		var ay: float = .19 + T.y * .3 * anda + .3 * maxf(0, sin(vt))
		var az: float = Ve.mistura(Ve.mistura(1.05, .3, er), .7, d) + T.z - l * (1 - anda) * .1
		var c := Ve.dobrar(G.y, G.z, ay + .12, az + .05, .92, .78, 1)
		Ve.por(M, "co" + L, "", G.x, Ve.mistura(G.y, .8, cai), G.z, c[0] + d * .5, 0, l * .05 + cai * 1.3)
		Ve.por(M, "ca" + L, "co" + L, 0, -.92, 0, c[1] - c[0])
		Ve.por(M, "pe" + L, "ca" + L, 0, -.78, 0, -c[1] - vt)
	var tam := Transform3D(Basis.from_scale(Vector3.ONE * CH_TAM_U), Vector3.ZERO)
	for j in CH_JUNTAS_U: M[j] = tam * M[j]

# ====================== A TOCA E A LUTA ======================
const CH_FASES_U := [1.0, .66, .33]
const CH_VEL_U := [1.0, 1.12, 1.28]
const CH_DANO_U := {"patada": 5, "investida": 8, "gelo": 4, "salto": 7, "onda": 4}
const CLARO := Vector3(.92, .96, 1)
static func CH_faseUrso(m: Dictionary) -> int:
	var f := 0
	for i in 3:
		if m.vida <= m.d.vida * CH_FASES_U[i]: f = i
	return f
static func _s(a: float, b: float) -> float: return Ve.sorte(a, b)

# Dormindo ainda não é uma criatura: é desenhado no ninho, e por isso não segura a barra nem a noite do Guardião.
static var CH_SONO := {"t": "urso", "p": Vector3.ZERO, "v": Vector3.ZERO, "fase": 0.0, "chao": true, "anda": 0.0, "ch": {"pose": {"dorme": 1}}}
static func CH_vigiaToca(dt: float) -> void:
	var j: Dictionary = J.j
	var CH := Chefes.CH
	var v: Dictionary = CH.vigia
	if v.get("solta"):
		v.solta[0] -= dt
		if v.solta[0] < 1e-6:
			Chefes.CH_som.sopro(260, 130, 1.5, .22 * v.solta[1])
			v.solta = null
	v.t -= dt
	if v.t <= 0: # de meio em meio segundo, e uma região por vez
		v.t = .5
		v.n = (v.n + 1) % 4
		if v.toca and Ve.hip(v.toca.x - j.p[0], v.toca.z - j.p[2]) > 90: v.toca = null
		if not v.toca and j.p[1] > 46:
			var q = tocaDaRegiao(j.p[0] + (60 if v.n & 1 else -60), j.p[2] + (60 if v.n & 2 else -60))
			if q and Ve.hip(q.x - j.p[0], q.z - j.p[2]) < 80:
				v.toca = q
				v.avisou = false
	v.dorme = v.toca != null and CH.m == null and CH.volta.get("urso", 0) <= J.dia
	if not v.toca or CH.m != null: return
	var t: Dictionary = v.toca
	var s := CH_noSalao(t, j.p[0], j.p[2])
	var perto: bool = j.p[1] > t.y - 3 and j.p[1] < t.y + 14
	var n := CH_ninho(t)
	var d := Ve.hip(n.x - j.p[0], n.z - j.p[2])
	if perto and s.e < 1 and not v.avisou:
		v.avisou = true
		Ve.recado("Algo enorme respira no fundo do salão" if v.dorme else "O ninho está vazio. Há pegadas frescas: ele volta no dia %d" % CH.volta.get("urso", 0))
	if not perto or s.e > 1.6: v.avisou = v.avisou and s.u < t.d + 6
	if not v.dorme: return
	v.ronca = v.get("ronca", 0.0) - dt if d < 26 else v.get("ronca", 0.0)
	if d < 26 and v.ronca <= 0:
		v.ronca = 3.7
		var k := Chefes.CH_alto(n, 30)
		Chefes.CH_som.tom(46, 62, 1.3, .34 * k, "sawtooth")
		Chefes.CH_som.sopro(140, 300, 1.4, .3 * k)
		v.solta = [1.5, k] # a segunda metade do fôlego, um segundo e meio depois
		for i in 4: Ve.part(n.x + t.dx * 2.8 + _s(-.3, .3), n.y + 1.2, n.z + t.dz * 2.8 + _s(-.3, .3), Vector3(.8, .9, 1), {"v": Vector3(t.dx * _s(.5, 1), _s(.2, .5), t.dz * _s(.5, 1)), "g": 0, "vida": 1.6, "tam": .18, "brilho": .2})
	# Acorda com passos a 9 blocos, com quem se abaixa a 4, ou com um tiro. No Calmo, dorme sempre.
	var tiro := false
	for r in J.raios:
		if Ve.hip(r.ate[0] - n.x, r.ate[2] - n.z) < 2.6 and r.ate[1] < n.y + 4: tiro = true
	for q in J.proj:
		if q.get("meu") and Ve.hip(q.p[0] - n.x, q.p[1] - n.y - 1.5, q.p[2] - n.z) < 2.8: tiro = true
	if not CH.retoma and (J.dif or J.criativo and tiro) and J.estado != "morto" and not (J.criativo and not tiro) and perto and (d < (4 if j.get("agacha") else 9) or tiro) and CH_acordaUrso(Vector3(t.x, t.y, t.z)): Ve.recado("O Urso-coruja acordou")
static func CH_acordaUrso(centro: Vector3, vida = null):
	if Chefes.CH_outro(): return null
	var t = tocaDaRegiao(centro.x, centro.z)
	if not t: return null
	var m = Ve.criarMob("urso", CH_ninho(t))
	if m == null: return null
	if vida: m.vida = vida
	return CH_montaUrso(m, centro)
static func CH_montaUrso(m: Dictionary, centro: Vector3) -> Dictionary:
	var t = tocaDaRegiao(centro.x, centro.z)
	var casa = t if t and Ve.hip(t.x - centro.x, t.z - centro.z) < 60 else null
	Chefes.CH.m = m
	m.p.y += .5
	Chefes.CH_chefe(m, {"estado": "acorda", "t": 0.0, "toca": casa, "centro": centro, "pose": {"dorme": 1}, "golpe": null, "vez": 0, "fase": 0, "fora": 0.0, "preso": 0.0, "aberto": false, "pegou": false, "fatal": false, "vel": 0.0, "bateu": false, "antes": 0.0, "voa": false, "onda": null, "freia": null, "ordem": null, "seguidas": 0, "andou": 0.0, "ferir": _fere.bind(m)})
	m.yaw = atan2(-casa.dx, -casa.dz) if casa else Ve.sorte(6.28)
	m.alvoYaw = m.yaw
	m.erase("_v")
	Ve.visual(m, 0, ritmo).qdorme = 1.0
	return m
static func _fere(d: float, _i: int, m: Dictionary) -> void: CH_fereUrso(m, d)
static func CH_fereUrso(m: Dictionary, d: float) -> void:
	var c: Dictionary = m.ch
	if c.fatal or c.estado == "acorda" and c.t < 1: return
	if d > 0:
		m.vida -= d * (1.25 if c.aberto else .6)
		m.dor = .13
		if c.aberto: Chefes.CH_som.carne()
		else: Chefes.CH_som.chiado(700, .14, .4, .8)
		Chefes.CH_som.tom(120, 60, .22, .3, "sawtooth")
		CH_penas(m.p.x, m.p.y + 2.4, m.p.z, 7 if c.aberto else 3)
	if m.vida <= 0:
		m.vida = Chefes.CH_QUASE
		c.merge({"fatal": true, "estado": "morre", "t": 0.0, "antes": 0.0}, true)
		m.v = Vector3.ZERO
		Chefes.CH.deve = {"t": m.t, "p": m.p}
		Chefes.CH_som.pio(1)
		Ve.recado("O Urso-coruja caiu")
# Penas soltas: caem devagar, girando.
static func CH_penas(x: float, y: float, z: float, n: int, forca := 2.0) -> void:
	for i in n: Ve.part(x + _s(-1, 1), y + _s(-.8, .8), z + _s(-1, 1), Vector3(.86, .92, 1) if i % 3 else Vector3(.34, .42, .56), {"v": Vector3(_s(-forca, forca), _s(.4, forca), _s(-forca, forca)), "g": 1.6, "vida": _s(1.2, 2.4), "tam": _s(.12, .24)})

# ---------- gelo que cai do teto ----------
# Cada um marca o chão antes. Cai até o primeiro sólido, então um telhado protege, e nenhum bloco muda.
static func CH_soltaGelo(x: float, z: float, y0: float, espera := 1.25) -> void:
	var X := floori(x)
	var Z := floori(z)
	var y := floori(y0)
	while y > y0 - 20 and Blocos.SOLIDO[J.m.pegar(X, y, Z)]: y -= 1
	var teto := y
	while y > 1 and not Blocos.SOLIDO[J.m.pegar(X, y - 1, Z)]: y -= 1
	Chefes.CH.gelo.append({"x": X + .5, "z": Z + .5, "y": y, "teto": teto, "t": 0.0, "espera": espera, "cai": 0.0, "g": Ve.sorte(6)})
static func CH_gelos(dt: float) -> void:
	if not Chefes.CH.gelo: return
	var j: Dictionary = J.j
	var fica := []
	for q in Chefes.CH.gelo:
		q.t += dt
		if q.t < q.espera:
			if Ve.rnd() < dt * 5: Ve.part(q.x + _s(-.3, .3), q.teto, q.z + _s(-.3, .3), Vector3(.8, .95, 1), {"v": Vector3(0, -1, 0), "vida": .9, "tam": .06})
			fica.append(q)
			continue
		q.cai += dt
		if q.teto - .5 * 30 * q.cai * q.cai > q.y + .6:
			fica.append(q)
			continue
		if J.estado != "morto" and Ve.hip(q.x - j.p[0], q.z - j.p[2]) < 1.35 and absf(j.p[1] - q.y) < 1.8: Ve.ferir(CH_DANO_U.gelo, "foi esmagado pelo gelo", (j.p[0] - q.x) * 3, (j.p[2] - q.z) * 3)
		Chefes.CH_som.gelo(Chefes.CH_alto(Vector3(q.x, q.y, q.z), 24))
		for i in 9: Ve.part(q.x + _s(-.4, .4), q.y + .2, q.z + _s(-.4, .4), Ve.pega([Vector3(.7, .92, 1), Vector3(.9, .98, 1), Vector3(.5, .78, .95)]), {"v": Vector3(_s(-3, 3), _s(1.5, 4.5), _s(-3, 3)), "vida": .8, "tam": _s(.08, .2), "brilho": .15})
	Chefes.CH.gelo = fica

# ---------- a cada quadro ----------
static func _novo(c: Dictionary, e: String, extra := {}) -> void:
	c.estado = e
	c.t = 0.0
	c.antes = 0.0
	c.pegou = false
	c.merge(extra, true)
static func _gira(m: Dictionary, alvo: float, vel: float, dt: float) -> void: m.yaw += Ve.trava(Ve.voltas(alvo - m.yaw), -vel * dt, vel * dt)
static func CH_ursoPensa(m: Dictionary, dt: float) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var T_ = c.toca
	var fase := CH_faseUrso(m)
	c.fase = fase
	var v: float = CH_VEL_U[fase]
	var dx: float = j.p[0] - m.p[0]
	var dz: float = j.p[2] - m.p[2]
	var d := Ve.hip(dx, dz)
	if d == 0: d = 1
	var mira := atan2(-dx, -dz)
	var k := Chefes.CH_alto(m.p, 34)
	var antes: float = c.antes
	var passou := func(q: float) -> bool: return antes < q and c.t + dt >= q
	c.t += dt
	c.antes = c.t
	c.aberto = false
	# Quem sai da toca, morre ou some encerra a luta: ele volta ao ninho e dorme.
	var fora: bool = J.estado == "morto" or (not CH_noSalao(T_, j.p[0], j.p[2]).dentro or j.p[1] < T_.y - 4 or j.p[1] > T_.y + 15 if T_ else d > 40)
	c.fora = c.fora + dt if fora else 0.0
	if c.fora > (2 if J.estado == "morto" else 6) and c.estado != "volta" and c.estado != "morre":
		_novo(c, "volta")
		if J.estado != "morto": Ve.recado("O Urso-coruja voltou para o ninho")
	var anda := 0.0
	var solta := false
	var frente := Vector2(-sin(m.yaw), -cos(m.yaw))
	var acerta := func(dano: float, motivo: String, alcance: float, arco: float) -> void:
		if c.pegou or d > alcance or absf(j.p[1] - m.p[1]) > 3.4 or absf(Ve.voltas(mira - m.yaw)) > arco: return
		c.pegou = true
		Ve.ferir(dano, motivo, dx / d * 10, dz / d * 10)
	match c.estado:
		"acorda": # levanta, se ergue e ruge antes de dar o primeiro passo
			c.pose = {"dorme": 1} if c.t < .9 else {} if c.t < 1.7 else {"ergue": 1} if c.t < 2.3 else {"ergue": 1, "leque": 1, "boca": 1} if c.t < 3.9 else {}
			if c.t > .9: _gira(m, mira, 1.6, dt)
			if passou.call(2.3):
				Chefes.CH_som.pio(1.1)
				Chefes.CH_treme(1.1)
				CH_penas(m.p.x, m.p.y + 4, m.p.z, 22, 4)
			if c.t > 4.6: _novo(c, "anda")
		"anda":
			c.pose = {}
			_gira(m, mira, 2.4 * v, dt)
			anda = m.d.vel * v * (1.25 if d > 9 else 1.0) if d > 4.5 else 0.0
			c.preso = c.preso + dt if d > 5.6 and c.vel < .6 and c.t > .6 else 0.0
			var o = c.ordem
			if fora: anda = 0
			if o or c.t > [1.15, .85, .55][fase] and not fora:
				c.vez += 1
				c.ordem = null
				var n: int = c.vez
				var g = o
				if not g:
					if fase > 0 and (n % (4 if fase > 1 else 3) == 0 or c.preso > 2): g = "rugido"
					elif fase > 1 and n % 4 == 2: g = "salto"
					elif d < 5.6 and c.seguidas < 2: g = "patada"
					elif c.seguidas >= 2 or c.t > 2.6 or d > 6.5 and (c.t > 1.4 or d > 9): g = "investida" # 2,6 s: alguém atrás de um pilar não o deixa parado
				if g: _novo(c, g, {"alvo": [j.p[0], j.p[2]], "corre": 0.0, "andou": 0.0, "bateu": false, "preso": 0.0, "soltos": 0, "caiu": false, "seguidas": c.seguidas + 1 if g == "patada" else 0})
				else: c.vez -= 1
		"patada": # ergue uma pata, bate, e emenda a outra. Da segunda fase em diante são três
			var n := 3 if fase > 0 else 2
			var T := .72 / v
			var ciclo := T + .3
			var i := floori(c.t / ciclo)
			var q := fmod(c.t, ciclo)
			if i >= n:
				c.pose = {"tonto": .35}
				c.aberto = true
				if c.t > n * ciclo + 1.1: _novo(c, "anda")
			else:
				c.pose = {"ergue": .45 if q < T else .1, "patE" if i % 2 else "patD": -1 if q < T else 1}
				if q < T * .7: _gira(m, mira, 3 * v, dt)
				if q < dt * 1.5:
					c.pegou = false
					Chefes.CH_som.sopro(200, 420, .5, .3 * k)
				if q >= T and q - dt < T:
					Chefes.CH_som.risca(1.6 * k)
					Chefes.CH_som.sopro(300, 1500, .25, .5 * k)
					Chefes.CH_treme(.35, m.p)
				if q >= T and q < T + .16:
					acerta.call(CH_DANO_U.patada, "levou uma patada do Urso-coruja", 5.6, 1.1)
					anda = 5
		"investida":
			var T := 1.2 / v
			if c.t < T:
				c.pose = {"baixa": 1}
				if c.t < T * .72: _gira(m, mira, 4, dt)
				if passou.call(.15) or passou.call(.5) or passou.call(.85):
					Chefes.CH_som.risca(k)
					for i in 6: Ve.part(m.p[0] + frente.x * 2.4 + _s(-1, 1), m.p[1] + .1, m.p[2] + frente.y * 2.4 + _s(-1, 1), Vector3(.9, .95, 1), {"v": Vector3(-frente.x * 3, _s(1, 3), -frente.y * 3), "vida": .7, "tam": .14})
				if passou.call(T * .8): Chefes.CH_som.pio(.55 * k)
			else:
				c.pose = {"corre": 1, "boca": .5}
				anda = 13 * v
				solta = true
				Chefes.CH_treme(.35, m.p)
				if Ve.rnd() < dt * 24: Ve.part(m.p[0] + _s(-1.2, 1.2), m.p[1] + .2, m.p[2] + _s(-1.2, 1.2), CLARO, {"v": Vector3(_s(-1, 1), _s(1, 3), _s(-1, 1)), "vida": .7, "tam": .2})
				c.corre += dt
				if c.corre > .3:
					c.corre = 0.0
					Chefes.CH_som.passo(k)
				var lado := absf(Ve.voltas(mira - m.yaw))
				if d < (4.8 if lado < .5 else 3.0) and lado < 1.4:
					acerta.call(CH_DANO_U.investida, "foi atropelado pelo Urso-coruja", 4.8, 1.4)
					c.freia = minf(c.freia if c.freia != null else 9.0, .35)
				if c.freia != null:
					c.freia -= dt
					if c.freia <= 0:
						c.freia = null
						_novo(c, "anda")
				if c.bateu:
					c.freia = null
					_novo(c, "tonto", {"dura": 3.6 - fase * .3})
					Chefes.CH_som.baque(k)
					Chefes.CH_treme(1.4, m.p)
					for i in 3 + fase:
						var a := Ve.sorte(6.28)
						var r := _s(1.5, 5)
						CH_soltaGelo(m.p[0] + cos(a) * r, m.p[2] + sin(a) * r, m.p[1] + 13, .8)
					CH_penas(m.p.x, m.p.y + 2.5, m.p.z, 14, 4)
				elif c.t > T + 3.2: _novo(c, "anda")
		"tonto":
			c.pose = {"tonto": 1}
			c.aberto = true
			if Ve.rnd() < dt * 7:
				var a: float = c.t * 5 + Ve.sorte(6.28)
				Ve.part(m.p[0] + frente.x * 2.8 + cos(a) * .8, m.p[1] + 4.2, m.p[2] + frente.y * 2.8 + sin(a) * .8, Vector3(2.4, 1.7, .4), {"v": Vector3(0, .2, 0), "g": 0, "vida": .6, "tam": .1, "brilho": 1})
			c.arfa = c.get("arfa", 0.0) - dt
			if c.arfa <= 0:
				c.arfa = 1.0
				Chefes.CH_som.arfa(k)
			if c.t > c.dura: _novo(c, "anda")
		"rugido": # respira fundo, ruge e o teto responde: as sombras aparecem antes do gelo
			var T := .95 / v
			var R_ := 1.9
			var n: int = [8, 9, 13][fase]
			_gira(m, mira, 1.5, dt)
			if c.t < T: c.pose = {"ergue": 1}
			elif c.t < T + R_:
				c.pose = {"ergue": 1, "leque": 1, "boca": 1}
				Chefes.CH_treme(.7, m.p)
				if passou.call(T):
					Chefes.CH_som.pio(1.1 * k)
					CH_penas(m.p.x, m.p.y + 4, m.p.z, 16, 4)
				if d < 8 and not c.fatal:
					j.v[0] += dx / d * dt * 16
					j.v[2] += dz / d * dt * 16
				while c.soltos < n and c.t > T + .2 + c.soltos * (R_ - .4) / n:
					var i: int = c.soltos
					c.soltos += 1
					if i % 3 == 0: CH_soltaGelo(j.p[0] + j.v[0] * .4, j.p[2] + j.v[2] * .4, m.p[1] + 13)
					else:
						var a := Ve.sorte(6.28)
						var r := _s(2, 9)
						CH_soltaGelo(j.p[0] + cos(a) * r, j.p[2] + sin(a) * r, m.p[1] + 13)
			else: _novo(c, "tonto", {"dura": 2.9 - fase * .2})
		"salto": _salto(m, c, j, k, d, v, dt, acerta)
		"volta":
			var n: Vector3 = CH_ninho(T_) if T_ else c.centro
			var q := Ve.hip(n.x - m.p[0], n.z - m.p[2])
			c.pose = {"dorme": 1} if q < 2.5 else {}
			_gira(m, atan2(-T_.dx, -T_.dz) if q < 2.5 and T_ else atan2(-(n.x - m.p[0]), -(n.z - m.p[2])), 3, dt)
			anda = 5 if q > 1.2 else 0
			if not fora and c.t > 1: _novo(c, "anda", {"fora": 0.0})
			elif q < 2.5 and c.t > 2.5 or c.t > 12: return Chefes.CH_some(m)
		"morre": # ergue-se num último pio, tomba de lado e se desfaz em penas e neve
			c.pose = {"ergue": 1, "boca": 1, "leque": .6} if c.t < 1.1 else {"cai": 1}
			if passou.call(1.75):
				Chefes.CH_som.baque(1)
				Chefes.CH_treme(1.4)
				for i in 26: Ve.part(m.p[0] + _s(-2.4, 2.4), m.p[1] + .2, m.p[2] + _s(-2.4, 2.4), CLARO, {"v": Vector3(_s(-3, 3), _s(1, 3.5), _s(-3, 3)), "vida": 1.2, "tam": .24})
			if c.t > 2.8 and Ve.rnd() < dt * 40:
				var x: float = m.p[0] + _s(-1.5, 1.5)
				CH_penas(x, m.p[1] + 1, m.p[2] + _s(-1.5, 1.5), 3, 2.4)
			if c.t > 5:
				var p: Vector3 = m.p
				CH_penas(p.x, p.y + 1.2, p.z, 60, 4)
				Chefes.CH_some(m)
				Chefes.CH_paga("urso", p, 5)
				Ve.recado("O Urso-coruja virou neve e penas. O ninho fica vazio por cinco dias")
				Ve.salvar()
				return
	if c.onda:
		var o: Dictionary = c.onda
		o.t += dt
		var r: float = 1.5 + o.t * 9.5
		if not o.pegou and j.chao and absf(j.p[1] - o.y) < 1.2 and absf(Ve.hip(j.p[0] - o.x, j.p[2] - o.z) - r) < .7:
			o.pegou = true
			Ve.ferir(CH_DANO_U.onda, "foi derrubado pela onda do Urso-coruja", dx / d * 6, dz / d * 6)
		if Ve.rnd() < dt * 60:
			var a := Ve.sorte(6.28)
			Ve.part(o.x + cos(a) * r, o.y + .15, o.z + sin(a) * r, Vector3(.92, .97, 1), {"v": Vector3(cos(a) * 2, _s(1.5, 3), sin(a) * 2), "vida": .5, "tam": .2})
		if r > 9 or c.estado != "salto": c.onda = null
	# Física: anda, sobe meio bloco e cai. Bloco cheio barra: é o que para a investida.
	if not c.voa:
		var q := minf(1, dt * (9 if solta else 6))
		m.v[0] += (frente.x * anda - m.v[0]) * q
		m.v[2] += (frente.y * anda - m.v[2]) * q
		m.v[1] = maxf(-30, m.v[1] - 26 * dt)
		var p0: Vector3 = m.p
		var bate := false
		for a in [0, 2]:
			var g: float = m.p[a]
			if Ve.eixo(m, a, m.v[a] * dt) and not (m.chao and Fisica.degrau(J.m, m, a, g, m.v[a] * dt)): bate = true
		m.chao = false
		if Ve.eixo(m, 1, m.v[1] * dt):
			if m.v[1] < 0: m.chao = true
			m.v[1] = 0.0
		if T_ and naToca(T_, m.p[0] - .5, m.p[2] - .5).u > T_.d - 7: # entala antes da boca: ele nunca sai da caverna
			m.p[0] = p0.x
			m.p[2] = p0.z
			bate = true
		c.vel = Ve.hip(m.p[0] - p0.x, m.p[2] - p0.z) / maxf(dt, 1e-4)
		c.andou += c.vel * dt
		if solta and bate and c.andou > 1 and c.vel < 13 * v * .55: c.bateu = true
		m.anda = c.vel
		if anda and not solta and floorf(c.andou / 2.1) != floorf((c.andou - c.vel * dt) / 2.1): Chefes.CH_som.passo(.5 * k)
		if T_ and m.p[1] > T_.y + 5: m.p = CH_ninho(T_) # rede de segurança, para ele não acabar fora do salão
	else:
		m.anda = 0.0
		m.chao = false
	m.dor = maxf(0, m.dor)
	m.alvoYaw = m.yaw
# O círculo no chão diz onde ele cai; a onda depois se pula.
static func _salto(m: Dictionary, c: Dictionary, j: Dictionary, k: float, d: float, v: float, dt: float, acerta: Callable) -> void:
	var T := .85 / v
	var V := .9
	var A: Array = c.alvo
	if c.t < T:
		c.pose = {"baixa": 1}
		_gira(m, atan2(-(A[0] - m.p[0]), -(A[1] - m.p[2])), 5, dt)
		if c.t < T * .6: c.alvo = [j.p[0], j.p[2]]
		if c.t + dt >= T:
			c.de = m.p
			var r := Ve.hip(A[0] - m.p[0], A[1] - m.p[2])
			var q := 1.0
			while q > 0:
				var x: float = m.p[0] + (A[0] - m.p[0]) * q
				var z: float = m.p[2] + (A[1] - m.p[2]) * q
				if Chefes.CH_cabe(Vector3(x, m.p[1] + .5, z), m.l, m.h):
					c.alvo = [x, z]
					break
				if q < .15 or r < 1: c.alvo = [m.p[0], m.p[2]]
				q -= .1
			Chefes.CH_som.pio(.6 * k)
	elif c.t < T + V:
		var u: float = (c.t - T) / V
		c.pose = {"ergue": .7, "leque": 1, "boca": .4}
		var de: Vector3 = c.de
		var p := Vector3(de.x + (A[0] - de.x) * u, de.y + sin(u * PI) * 4.6, de.z + (A[1] - de.z) * u)
		if Chefes.CH_cabe(p, m.l, m.h): m.p = p
		elif Chefes.CH_cabe(Vector3(m.p[0], p.y, m.p[2]), m.l, m.h): m.p[1] = p.y # pilar ou teto no caminho: fica onde coube, e cai dali
		m.v = Vector3.ZERO
		c.voa = true
	elif not c.caiu:
		c.caiu = true
		c.voa = false
		c.onda = {"t": 0.0, "x": m.p[0], "z": m.p[2], "y": m.p[1], "pegou": false}
		Chefes.CH_som.baque(1.2 * k)
		Chefes.CH_treme(1.5, m.p)
		if d < 3.4 and absf(j.p[1] - m.p[1]) < 3:
			c.pegou = false
			acerta.call(CH_DANO_U.salto, "foi esmagado pelo Urso-coruja", 3.4, 7)
			c.onda.pegou = true
		CH_penas(m.p.x, m.p.y + 1, m.p.z, 14, 4)
	else:
		c.pose = {"baixa": .6, "tonto": .4}
		c.aberto = true
		if c.t > T + V + 2.4: _novo(c, "anda")
# Ele empurra quem encosta: ninguém atravessa nem fica preso dentro do corpo.
static func CH_ursoToca(m: Dictionary, _dt := 0.0) -> void:
	var j: Dictionary = J.j
	var c: Dictionary = m.ch
	if J.estado == "morto" or c.voa or c.estado == "morre" or j.p[1] > m.p[1] + 3.6 or j.p[1] + j.h < m.p[1]: return
	for q in [[.2, 2.0]] if c.pose.get("ergue") else [[3.1, 1.3], [1.6, 1.75], [-.7, 1.9]]: # cabeça, peito e ancas; em pé, um círculo só
		var dx: float = j.p[0] - m.p[0] + sin(m.yaw) * q[0]
		var dz: float = j.p[2] - m.p[2] + cos(m.yaw) * q[0]
		var d := Ve.hip(dx, dz)
		if d >= q[1]: continue
		var f := minf(.4, q[1] - d)
		Ve.eixo(j, 0, (dx / d if d > .05 else 1.0) * f)
		Ve.eixo(j, 2, (dz / d if d > .05 else 0.0) * f)

# ---------- desenho ----------
# As penas devolvem mais luz que a pedra em volta: há um mínimo, e o chefe se lê em qualquer canto do salão.
static func CH_luzUrso(x: float, y: float, z: float) -> Vector3:
	var l := Ve.luz(x, y, z)
	return Vector3(l.x, maxf(l.y, 7), maxf(l.z, 11))
static func _desenha(m: Dictionary, yaw: float, t: float, L: Vector3, lisa = null) -> void:
	var e := Ve.visual(m, 1.0 / 60, ritmo)
	CH_poseUrso(e, m, t, e.M)
	Ve.desenha("urso", CH_JUNTAS_U, e.M, Mat.monta(m.p[0], m.p[1], m.p[2], 0, yaw, 0), L, {}, lisa)
static func CH_desenhaUrso(m: Dictionary, t: float) -> void:
	_desenha(m, m.yaw, t, CH_luzUrso(m.p[0], m.p[1] + 3, m.p[2]), Color(.6, .1, .1, .05) if m.dor > 0 else null)
	var c: Dictionary = m.ch
	var v: float = CH_VEL_U[c.fase]
	if c.estado == "salto" and c.t < .85 / v + .9: CH_mancha(c.alvo[0], c.alvo[1], 3.3, Ve.trava(c.t / (.85 / v + .5)), c.de[1] if c.voa else m.p[1]) # no ar, vale o piso de onde ele saltou
	if c.estado == "investida" and c.t < 1.2 / v:
		var p: float = c.t / (1.2 / v)
		var f := 2.5
		while f < 2.5 + 13 * p:
			CH_mancha(m.p[0] - sin(m.yaw) * f, m.p[2] - cos(m.yaw) * f, 1.1, .55 + p * .3, m.p[1])
			f += 1
	if c.onda:
		var r: float = 1.5 + c.onda.t * 9.5
		for i in 30:
			var a := i * Ve.VOLTA / 30
			var x: float = c.onda.x + cos(a) * r
			var z: float = c.onda.z + sin(a) * r
			Desenho.parte("ch_neve", "neve", Mat.monta(x, c.onda.y + .02, z, 0, a, 0, 1.5, .9 * (1 - r / 11), 1.5), Ve.luz(x, c.onda.y + .8, z))
const CH_NOITE := Vector3(.07, .1, .17)
# Mancha escura no chão do salão, na altura de quem luta: sombra do que vai cair ali.
static func CH_mancha(x: float, z: float, r: float, p: float, y0: float) -> void:
	var X := floori(x)
	var Z := floori(z)
	var R_ := ceili(r)
	for a in range(-R_, R_ + 1):
		for b in range(-R_, R_ + 1):
			var d := Ve.hip(X + a + .5 - x, Z + b + .5 - z)
			var k := Ve.trava(p * 1.5 + .2 - d / r * .5)
			if d > r + .2 or k < .08: continue
			var y := floori(y0 + 1.5)
			var n := 0
			while n < 5 and not Blocos.SOLIDO[J.m.pegar(X + a, y - 1, Z + b)]:
				y -= 1
				n += 1
			if Blocos.SOLIDO[J.m.pegar(X + a, y, Z + b)]: continue
			Desenho.peca(Mat.monta(X + a + .5, y + .012, Z + b + .5, 0, 0, 0, 1, .05, 1), Vector3.ONE * .8 + (CH_NOITE - Vector3.ONE * .8) * k, Ve.luz(X + a, y, Z + b), {"lado": Corpo_.T("neve"), "redondo": 0.0})
static func CH_desenhaToca(t: float) -> void:
	for q in Chefes.CH.gelo:
		CH_mancha(q.x, q.z, 1.25, Ve.trava(q.t / q.espera), q.y)
		var y: float = q.teto + (sin(t * 60) * .03 if q.t > q.espera - .5 else 0.0) if q.t < q.espera else q.teto - 15 * q.cai * q.cai
		Desenho.parte("ch_neve", "gelo", Mat.monta(q.x, y + .2, q.z, 0, q.g, 0), Ve.luz(q.x, minf(y, q.teto), q.z))
	var v: Dictionary = Chefes.CH.vigia
	if not v.toca: return
	var T: Dictionary = v.toca
	var cam := Ve.camera()
	var olho: Vector3 = cam.global_position if cam else J.j.p
	if Ve.hip(T.x - olho.x, T.z - olho.z) > 60: return
	var n := CH_ninho(T)
	Desenho.parte("ch_ninho", "ninho", Mat.monta(n.x, n.y, n.z), Ve.luz(n.x, n.y + 1.2, n.z))
	if not v.dorme: return
	CH_SONO.p = n + Vector3(0, .15, 0)
	_desenha(CH_SONO, atan2(-T.dx, -T.dz), t, CH_luzUrso(n.x + T.dx * 2, n.y + 3, n.z + T.dz * 2))
static func liga() -> void:
	Chefes.CH_LUTA.urso = {"fases": CH_FASES_U, "pensa": CH_ursoPensa, "monta": CH_montaUrso, "acorda": CH_acordaUrso, "toca": CH_ursoToca, "desenha": CH_desenhaUrso}
