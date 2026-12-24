class_name VidaDesenho
# desenharPecas() do original, na parte das criaturas: cada uma em J.mobs ganha um Boneco, e o estado dela escolhe o clipe.
# Criatura de outra frente entra com "clipe" em Vida.registrar_mob: func(m, e, b) -> chama b.toca() ou b.conduz(). Sem isso, vale parado, anda e corre pela velocidade.
# e = { v, fase, ar, dor }: a mesma suavização de estadoVisual(), em src/modelos.js.

const F = preload("res://vida/fora.gd")
static var _quadro := 0
static var _donos := [] # [criatura, Boneco]
static var _antes := -1.0
static var _livres := false

static func liga() -> void:
	var c := clipes()
	for k in c: Vida.MOB[k].clipe = c[k]
	Vida.MOB.coruja.depois = func(m, _e, b, _t): if not m.voando and absf(m.olhar) > .01: b.gira("cabeca", Vector3.UP, _segue(m, "cabeca", m.olhar, 5))
	Vida.MOB.serpente.depois = _corpo_da_serpente
	Frentes.nova({"nome": "vida_desenho", "desenhar": desenhar})
static func fase_de(m: Dictionary) -> float: return m.e.fase if m.has("e") else 0.0

static func desenhar(t: float) -> void:
	if not J.j: # no menu ninguém do mundo anterior fica na cena
		for q in _donos: if is_instance_valid(q[1]): q[1].queue_free()
		_donos.clear()
		return
	var dt := clampf(t - _antes, 0, .1) if _antes >= 0 else 0.0
	_antes = t
	_quadro += 1
	if not _livres:
		_livres = true
		if Boneco.existe("bolim"): Boneco.livra("bolim", ["corpo", "tosado", "topete"])
		if Boneco.existe("fujao"): Boneco.livra("fujao", ["cogumelo", "cogu_pao", "cogu_amargo"].reduce(func(a, k): return a + [k + "0", k + "1", k + "2"], []))
	for m in J.mobs:
		var luz := luz_em(m.p + Vector3(0, m.h * .6, 0))
		if m.d.get("desenha"): continue # a frente dona desenha sozinha
		if not Boneco.existe(m.t):
			_pecas(m, t, luz)
			continue
		var b = m.get("boneco")
		if b == null or not is_instance_valid(b):
			b = Boneco.novo(m.t)
			m.boneco = b
			_donos.append([m, b])
		b.visto = _quadro
		var escala := Oficios.escalaDe(m)
		# Longe, a pose anda de dois em dois ou de três em três quadros, com o tempo acumulado.
		b._guarda += dt
		var longe: float = (m.p as Vector3).distance_to(J.j.p)
		if longe < 26 or (_quadro + int(m.fase * 7)) % (2 if longe < 48 else 3) == 0:
			var e := estado(m, b._guarda, escala)
			if m.d.get("clipe"): m.d.clipe.call(m, e, b)
			else: anda(m, e, b)
			b.passo(b._guarda)
			_dt = b._guarda
			e.dor += ((1.0 if m.dor > 0 else 0.0) - e.dor) * (1 - exp(-_dt * 18))
			if e.dor > .02: _encolhe(m.t, b, e.dor)
			b._guarda = 0.0
			if m.d.get("depois"): m.d.depois.call(m, e, b, t)
		b.poe(m.p, m.yaw, escala, luz, m.dor > 0)
	for i in range(_donos.size() - 1, -1, -1):
		var b = _donos[i][1]
		if not is_instance_valid(b) or b.visto != _quadro:
			if is_instance_valid(b): b.queue_free()
			_donos[i][0].erase("boneco")
			_donos.remove_at(i)

static func luz_em(p: Vector3) -> Vector3:
	var c := Vector3i(p.floor())
	return Vector3(J.m.luz(c.x, c.y, c.z, 0), J.m.luz(c.x, c.y, c.z, 1), J.m.luz(c.x, c.y, c.z, 2))

# Avança passo e transições. O passo anda pela distância real: parou, a perna para junto.
static func estado(m: Dictionary, dt: float, escala := 1.0) -> Dictionary:
	if not m.has("e"): m.e = {"p": m.p, "v": m.anda, "fase": 0.0, "ar": 0.0, "s": m.fase, "dor": 0.0}
	var e: Dictionary = m.e
	var d := Vida.hip(m.p.x - e.p.x, m.p.z - e.p.z) / escala
	e.p = m.p
	e.v += (m.anda / escala - e.v) * (1 - exp(-dt * 10))
	e.fase = fposmod(e.fase + d / 1.2, 1.0) if d < 1.5 else e.fase
	var voando := 0.0 if m.chao else 1.0
	e.ar += (voando - e.ar) * (1 - exp(-dt * (12.0 if voando else 20.0)))
	return e

# ---------- estado → clipe ----------
# Anda e corre: o clipe mais perto da velocidade, tocado no compasso que deixa o pé fincado.
static func anda(_m: Dictionary, e: Dictionary, b: Boneco, passo := "anda", corre := "", parado := "parado") -> void:
	if not corre: corre = "corre" if b.tem("corre") else "foge" if b.tem("foge") else passo
	if e.v < .08 or not b.tem(passo): return b.toca(parado)
	var va := b.velocidade(passo)
	var vc := b.velocidade(corre)
	var nome := corre if corre != passo and e.v > (va + vc) * .5 else passo
	b.toca(nome, clampf(e.v / maxf(.1, b.velocidade(nome)), .3, 2.2))
static func golpe(m: Dictionary, b: Boneco) -> bool:
	if not m.golpe or not b.tem(m.golpe): return false
	b.conduz(m.golpe, m.golpeT)
	return true
# Clipe de uma vez, contado desde que o estado começou.
static func uma(m: Dictionary, e: Dictionary, b: Boneco, nome: String) -> void:
	if e.get("uma") != nome or b.clipe != nome:
		e.uma = nome
		b.conduz(nome, 0)
		b._em = -1
		b._vel = 1.0

static func _bolim(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	anda(m, e, b)
	b.mostra("corpo", not m.pelado > 0)
	b.mostra("topete", not m.pelado > 0)
	b.mostra("tosado", m.pelado > 0)
static func _pipoco(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if e.ar > .5: b.toca("ar")
	else: anda(m, e, b)
static func _espreita(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if not m.chao and m.espera > .8: b.conduz("bote", .45 + (1.6 - m.espera), .1)
	elif m.bote > 0: b.conduz("bote", .95 + (1 - m.bote) * .25, .06)
	else: anda(m, e, b)
static func _lascado(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.espera > 0 and m.espera <= 2.3: b.conduz("atira", 2.3 - m.espera, .15)
	else: b.toca("anda" if e.v > .5 else "parado")
static func _cascudo(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.bote > 0: b.conduz("bote", (1 - m.bote) * .25, .06)
	elif m.investe > 0 and e.v > 1.5: b.toca("investe", clampf(e.v / b.velocidade("investe"), .4, 1.5))
	else: anda(m, e, b, "anda", "investe")
static func _fujao(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	var tipo = m.tipo if m.tipo else "cogu_pao"
	if not m.solta: b.toca("disfarce")
	elif m.susto > 0: b.conduz("susto", .42 - m.susto, .02)
	else: anda(m, e, b)
	for k in ["cogumelo", "cogu_pao", "cogu_amargo"]:
		for q in 3: b.mostra(k + str(q), k == tipo)
static func _raposa(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.senta and e.v < .3: b.toca("senta", 1, .3)
	else: anda(m, e, b)
static func _escorpiao(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if not golpe(m, b): anda(m, e, b)
static func _aranha(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.parede: b.toca("parede", clampf(m.anda / 2.1, 0, 1.6), .2)
	elif not golpe(m, b): anda(m, e, b)
static func _tatu(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.bola > 0:
		if e.v > .25: b.toca("rola", e.v / 3, .1)
		else: b.toca("bola", 1, .12)
	else: anda(m, e, b)
static func _cabra(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.preparo > 0: b.conduz("preparo", .28 - m.preparo, .05)
	elif m.voo or e.ar > .6: b.conduz("ar", clampf((9 - m.v.y) / 26, 0, .69), .08)
	elif not golpe(m, b): anda(m, e, b)
static func _caranguejo(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	var l := "" if m.lado == null or m.lado > 0 else "_e"
	if m.ameaca > 0 and e.v < .25: b.toca("ameaca")
	else: anda(m, e, b, "anda" + l, "foge" + l)
static func _mariposa(m: Dictionary, _e: Dictionary, b: Boneco) -> void: b.toca("pousada" if m.pousada else "foge" if m.medo > 3.5 else "voa")
static func _coruja(m: Dictionary, _e: Dictionary, b: Boneco) -> void: b.toca("voa" if m.voando else "sono" if m.sono else "parado", 1, .25)
static func _lobo(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.uiva > 0: b.conduz("uiva", 1.7 - m.uiva, .15)
	elif not golpe(m, b): anda(m, e, b, "cerca" if m.raiva > 0 else "anda", "corre")
static func _cipo(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if not m.desperto:
		e.uma = ""
		b.toca("perto" if m.perto else "disfarce", 1, .5)
	elif m.golpe == "chicote": # o braço alcança a presa: perto, no meio ou longe, escolhido na hora em que ele desce
		if m.golpeT < m.d.golpes.chicote.arma - .1: e.braco = "chicote"
		elif b.clipe == "chicote": e.braco = "chicote_perto" if m.longe < 2.7 else "chicote_longe" if m.longe > 3.7 else "chicote"
		b.conduz(e.get("braco", "chicote"), m.golpeT)
	elif not golpe(m, b):
		if e.get("uma") != "desperta": uma(m, e, b, "desperta")
		elif b.clipe != "desperta" or not b.anim.is_playing() or b.anim.current_animation_position > .72: b.toca("parado", 1, .2)
static func _ra(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.boia: b.toca("nada", clampf(e.v / 1.3, .3, 2))
	elif m.prepara > 0: b.conduz("prepara", clampf(.2 - m.prepara, 0, .19), .04)
	elif not m.chao: b.conduz("ar", clampf((6.4 - m.v.y) / 26, 0, .49), .05)
	elif m.canta > 0: b.toca("canta", 1, .12)
	else: b.toca("parado", 1, .12)
static func _salamandra(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.boia: b.toca("banho", 1, .3)
	elif m.achata > 0: b.conduz("chapa", .32 - m.achata, .06)
	elif m.apaga > 0:
		if e.v < .1: b.toca("fria_parada")
		else: b.toca("fria", clampf(e.v / 1.07, .3, 2.4))
	else: anda(m, e, b)
static func _eremita(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.fecha > 0:
		if m.espia > 0: b.toca("espia", 1, .25)
		elif b.clipe in ["fechado", "espia"]: b.toca("fechado", 1, .25)
		elif b.clipe != "esconde": uma(m, e, b, "esconde")
		elif not b.anim.is_playing() or b.anim.current_animation_position > .9: b.toca("fechado")
	else: anda(m, e, b)
static func _peixelume(_m: Dictionary, _e: Dictionary, b: Boneco) -> void: b.toca("nada")
static func _morcego(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.dorme: b.toca("dorme", 1, .25)
	elif not golpe(m, b): b.toca("corre" if e.v > 3.5 else "voa")
static func _sanguessuga(m: Dictionary, _e: Dictionary, b: Boneco) -> void:
	if m.presa > 0: b.toca("cheia" if m.cheia > .6 else "presa", 1, .2)
	elif not golpe(m, b): b.toca("nada" if m.nadando and m.anda > .2 else "parado")
static func _golem(m: Dictionary, e: Dictionary, b: Boneco) -> void:
	if m.dorme: b.toca("dorme", 1, .5)
	elif not golpe(m, b): anda(m, e, b)
static func _serpente(m: Dictionary, _e: Dictionary, b: Boneco) -> void:
	if not golpe(m, b): b.toca("parado", 1, .3)
static func clipes() -> Dictionary: return {"bolim": _bolim, "pipoco": _pipoco, "espreita": _espreita, "lascado": _lascado, "cascudo": _cascudo, "fujao": _fujao, "raposa": _raposa, "escorpiao": _escorpiao, "aranha": _aranha, "tatu": _tatu, "cabra": _cabra, "caranguejo": _caranguejo, "mariposa": _mariposa, "coruja": _coruja, "lobo": _lobo, "cipo": _cipo, "ra": _ra, "salamandra": _salamandra, "eremita": _eremita, "peixelume": _peixelume, "morcego": _morcego, "sanguessuga": _sanguessuga, "golem": _golem, "serpente": _serpente}

# Quem apanha encolhe: o que a dor muda em cada junta, tirado da pose do jogo por godot/vida/dor.mjs, por cima do clipe.
static var _dores = null
static func _encolhe(tipo: String, b: Boneco, k: float) -> void:
	if _dores == null:
		_dores = {}
		var d = Dados.ler("DOR") if FileAccess.file_exists("res://gerado/dados/DOR.json") else {}
		for c in d:
			_dores[c] = []
			for j in d[c]: _dores[c].append([j, Vector3(d[c][j].p[0], d[c][j].p[1], d[c][j].p[2]), Quaternion(d[c][j].q[0], d[c][j].q[1], d[c][j].q[2], d[c][j].q[3]).normalized()])
	for q in _dores.get(tipo, []):
		var i := b.esq.find_bone(q[0])
		if i < 0: continue
		b.esq.set_bone_pose_position(i, b.esq.get_bone_pose_position(i) + q[1] * k)
		b.esq.set_bone_pose_rotation(i, b.esq.get_bone_pose_rotation(i) * Quaternion.IDENTITY.slerp(q[2], k))
# seguir() de src/hostis.js, com o valor guardado em m.e.
static var _dt := 0.0
static func _segue(m: Dictionary, nome: String, alvo: float, vel: float) -> float:
	var v: float = m.e.get(nome, 0.0)
	v += (alvo - v) * (1 - exp(-_dt * vel))
	m.e[nome] = v
	return v

# ---------- Serpente: o corpo segue o rastro, e isso nenhum clipe grava. BI_rastro e BI_poseSerpente, em 50-biomas-i ----------
const ANEIS := 11
const GROSSO := [.86, .94, 1.0, 1.0, .98, .92, .84, .75, .66, .56, .47]
static var _assada := [] # escala que foi para a malha de cada gomo na exportação: a do osso é a do jogo dividida por ela
# Ponto do rastro a tantos blocos atrás da cabeça, no espaço dela.
static func BI_rastro(m: Dictionary, d: float) -> Vector3:
	if not m.trilha or m.trilha.size() < 2: return Vector3(0, 0, d)
	var a: Vector3 = m.p
	var falta := d
	for b: Vector3 in m.trilha:
		var n := a.distance_to(b)
		if n >= falta and n > 1e-4:
			a = a.lerp(b, falta / n)
			falta = 0
			break
		falta -= n
		a = b
	if falta > 0: a += ((m.trilha[-1] as Vector3) - m.trilha[-2]).normalized() * falta
	return (a - m.p).rotated(Vector3.UP, -m.yaw)
static func _corpo_da_serpente(m: Dictionary, e: Dictionary, b: Boneco, t: float) -> void:
	var g = m.d.golpes[m.golpe] if m.golpe else null
	var ergue := _segue(m, "ergue", 1.0 if g and m.golpeT < g.arma else 0.0, 5 if g else 3)
	var bote := _segue(m, "bote_", 1.0 if g and m.golpeT >= g.arma and m.golpeT < g.arma + g.corre else 0.0, 13)
	e.onda = e.get("onda", 0.0) + _dt * (1.6 + e.v * .55)
	var f: float = e.onda
	var s: float = e.s
	var alto := clampf(ergue + bote * .25, 0, 1)
	var pts := [Vector3(0, .34 + alto * 2.15, -.35 - bote * .5 + ergue * .1)]
	for i in ANEIS:
		var p := BI_rastro(m, .52 + i * .8 - (alto * 1.5 if i > 3 else 0.0)) # o que sobe no pescoço sai do comprimento do corpo
		var w := minf(1, (i + 1) / 4.0)
		var q := Vector3(p.x + sin(f - i * .62) * .2 * w * (1 - alto * .5), p.y + .34 + sin(f * .7 - i * .5) * .07 * w, p.z)
		if i < 4 and alto > .001:
			var r := BI_rastro(m, [.12, .36, .78, 1.42][i])
			q = q.lerp(Vector3(r.x + sin(t * 1.6 + s - i * .7) * .12 * (1 - i / 3.0), [1.72, 1.02, .38, -.08][i] + .34, r.z), alto)
		pts.append(q)
	if not _assada: _mede_assada(b)
	b.esq.set_bone_pose_position(b.esq.find_bone("cabeca"), pts[0])
	for i in ANEIS:
		var de: Vector3 = pts[i]
		var ate: Vector3 = pts[i + 1]
		var d := de - ate
		var n := d.length()
		if n == 0: n = 1
		var k: float = GROSSO[i]
		var o := b.esq.find_bone("cauda" if i == ANEIS - 1 else "s%d" % i)
		b.esq.set_bone_pose_position(o, ate)
		b.esq.set_bone_pose_rotation(o, Basis.from_euler(Vector3(asin(clampf(d.y / n, -1, 1)), atan2(-d.x, -d.z), 0), EULER_ORDER_YXZ).get_rotation_quaternion())
		b.esq.set_bone_pose_scale(o, Vector3(k, k, maxf(maxf(k, .82), n / (.9 if i else .72))) / _assada[i])
static func _mede_assada(b: Boneco) -> void:
	var antes: Vector3 = b.esq.get_bone_rest(b.esq.find_bone("cabeca")).origin
	for i in ANEIS:
		var o := b.esq.find_bone("cauda" if i == ANEIS - 1 else "s%d" % i)
		var r := b.esq.get_bone_rest(o)
		var n := antes.distance_to(r.origin)
		var k: float = GROSSO[i]
		_assada.append(Vector3(k, k, maxf(maxf(k, .82), n / (.9 if i else .72))) / r.basis.get_scale())
		antes = r.origin

# Lúmia: o jogo a desenha em caixas, sem escultura.
static func _pecas(m: Dictionary, t: float, luz: Vector3) -> void:
	var A := Mat.monta(m.p.x, m.p.y + (sin(t * 2 + m.fase) * .06 if m.d.get("voa") else 0.0), m.p.z, m.bote * .3, m.yaw)
	var dor: bool = m.dor > 0
	var q := minf(1, m.anda / 2.2)
	for c in m.d.pecas:
		var p := Vector3(c[0], c[1], c[2])
		var rx := 0.0
		var ry := 0.0
		if c.size() > 9 and c[9] == "perna":
			var a: float = sin(m.fase * 4 + c[10] * PI) * .75 * q
			var d: float = c[4] * .5 if c.size() < 12 or c[11] == null else c[11] - c[1]
			rx = a
			p.z += -sin(a) * d
			p.y += (1 - cos(a)) * d
		elif c.size() > 9 and c[9] == "orbita":
			var a: float = t * 1.6 + c[10] * 1.2566
			p = Vector3(cos(a) * .52, p.y + sin(t * 2.2 + c[10]) * .16, sin(a) * .52)
			ry = -a
		var brilho: float = (c[8] if c.size() > 8 and c[8] else 0.0) + (.4 if dor else 0.0)
		Desenho.peca(A * Mat.monta(p.x, p.y, p.z, rx, ry, 0, c[3], c[4], c[5]), Vector3(1, .22, .18) if dor else Vector3(c[6][0], c[6][1], c[6][2]), luz, {"redondo": c[7], "brilho": brilho})
