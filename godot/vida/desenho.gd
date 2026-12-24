class_name VidaDesenho
# desenharPecas() do original, na parte das criaturas: cada uma em J.mobs ganha um Boneco, e o estado dela escolhe o clipe.
# Criatura de outra frente entra com "clipe" em Vida.registrar_mob: func(m, e, b) -> chama b.toca() ou b.conduz(). Sem isso, vale parado, anda e corre pela velocidade.
# e = { v, fase, ar, passada }: a mesma suavização de estadoVisual(), em src/modelos.js.

const F = preload("res://vida/fora.gd")
static var _quadro := 0
static var _donos := [] # [criatura, Boneco]
static var _antes := -1.0
static var _livres := false

static func liga() -> void:
	var c := clipes()
	for k in c: Vida.MOB[k].clipe = c[k]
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
		var escala := VidaCriacao.escalaDe(m)
		# Longe, a pose anda de dois em dois ou de três em três quadros, com o tempo acumulado.
		b._guarda += dt
		var longe: float = (m.p as Vector3).distance_to(J.j.p)
		if longe < 26 or (_quadro + int(m.fase * 7)) % (2 if longe < 48 else 3) == 0:
			var e := estado(m, b._guarda, escala)
			if m.d.get("clipe"): m.d.clipe.call(m, e, b)
			else: anda(m, e, b)
			b.passo(b._guarda)
			b._guarda = 0.0
			if m.d.get("depois"): m.d.depois.call(m, e, b, t)
		b.poe(m.p, m.yaw, escala, luz, m.dor > 0)
	for i in range(_donos.size() - 1, -1, -1):
		var b = _donos[i][1]
		if not is_instance_valid(b) or b.visto != _quadro:
			if is_instance_valid(b): b.queue_free()
			_donos[i][0].erase("boneco")
			_donos.remove_at(i)
	VidaPeixes.desenharPeixes(t)
	VidaPeixes.desenharAves(t)

static func luz_em(p: Vector3) -> Vector3:
	var c := Vector3i(p.floor())
	return Vector3(J.m.luz(c.x, c.y, c.z, 0), J.m.luz(c.x, c.y, c.z, 1), J.m.luz(c.x, c.y, c.z, 2))

# Avança passo e transições. O passo anda pela distância real: parou, a perna para junto.
static func estado(m: Dictionary, dt: float, escala := 1.0) -> Dictionary:
	if not m.has("e"): m.e = {"p": m.p, "v": m.anda, "fase": 0.0, "ar": 0.0, "passada": 0.0, "s": m.fase, "chao": 0.0}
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
