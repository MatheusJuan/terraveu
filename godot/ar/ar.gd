class_name Ar
# Partículas, fogos, luz do lugar, ar dos biomas e tempestade. Porte de src/jogo.js: cada função leva o nome do original e a linha de onde vem.
# O laço chama, a cada quadro: arBiomas (que também faz o céu da hora), arTempo, arAmbiente e, depois de todos desenharem, fecha(dt).

const RODA := [[0, 0, 1.0], [30, 0, .9], [21, 21, .9], [0, 30, .9], [-21, 21, .9], [-30, 0, .9], [-21, -21, .9], [0, -30, .9], [21, -21, .9], [65, 0, .7], [46, 46, .7], [0, 65, .7], [-46, 46, .7], [-65, 0, .7], [-46, -46, .7], [0, -65, .7], [46, -46, .7]]
const MAR := 36 # src/nucleo.js:8

static func opcao(k: String, padrao): return J.OP.get(k, padrao)
static func qualidade() -> String:
	var q = opcao("qual", null)
	return q if q else "media"
static func entre(v: Array, nivel: float) -> float: # as três forças do tempo, com passagem suave
	var n0 := mini(1, floori(nivel - 1))
	return v[n0] + (v[n0 + 1] - v[n0]) * clampf(nivel - 1 - n0, 0, 1)
# Sorteio de arTempo. Com semente, a mesma sequência que lado.mjs põe no lugar do Math.random: é como as fotos das lufadas se comparam.
static var semente := 0
static func _r() -> float:
	if not semente: return randf()
	semente = semente * 16807 % 2147483647
	return semente / 2147483647.0
static func _al(a: float, b: float) -> float: return a + randf() * (b - a)
static func _v3(c) -> Vector3: return c if c is Vector3 else Vector3(c[0], c[1], c[2])
static func bioma(x: float, z: float) -> int: return J.g.coluna(floori(x), floori(z)).bio if J.g != null else Regiao.bioma(x, z)
static func tempoEm(x: float, z: float): # src/vida.js:78
	if J.criativo and J.clima.get("tipo"): return J.clima.tipo
	var b := bioma(x, z)
	return "areia" if b == 2 else null if b >= 6 else "neve" if b == 3 or b == 4 else "chuva"

# ---------- partículas ----------
static func part(x: float, y: float, z: float, cor, o := {}) -> void: # src/jogo.js:1343
	if J.part.size() < 260: J.part.append({"p": Vector3(x, y, z), "v": _v3(o.v) if o.get("v") else Vector3.ZERO, "c": _v3(cor), "vida": o.vida if o.get("vida") else .7, "t": 0.0, "tam": o.tam if o.get("tam") else .08, "g": float(o.get("g", 14)), "brilho": o.brilho if o.get("brilho") else 0.0})

static func estilhaco(x: float, y: float, z: float, id: int, n: int, face = null) -> void: # src/jogo.js:1344
	var c := _v3(Texturas.info.media[Blocos.TEX[id * 3 + (0 if randf() < .5 else 1)]])
	for i in n:
		var p := Vector3(x, y, z)
		for a in 3: p[a] += randf() if not face else .5 + face[a] * .54 if face[a] else _al(.15, .85)
		part(p.x, p.y, p.z, c * _al(.65, 1.3), {"v": Vector3(_al(-1.8, 1.8), _al(.5, 3.4), _al(-1.8, 1.8)), "vida": _al(.4, .9), "tam": _al(.05, .13)})

static func particulas(dt: float) -> void: # src/jogo.js:1360
	var fica := []
	for p in J.part:
		p.t += dt
		if p.t >= p.vida: continue
		p.v.y -= p.g * dt
		var y: float = p.p.y + p.v.y * dt
		if p.g and J.m != null and Blocos.SOLIDO[J.m.pegar(floori(p.p.x), floori(y), floori(p.p.z))]: p.v = Vector3(p.v.x * .5, 0, p.v.z * .5)
		else: p.p.y = y
		p.p.x += p.v.x * dt
		p.p.z += p.v.z * dt
		fica.append(p)
	J.part = fica
	# Pólen de dia e vaga-lumes à noite, sempre ao redor da câmera.
	if J.livre and randf() < .3 and Tela.atual and J.m != null:
		var c := Tela.atual.camera.global_position + Vector3(_al(-14, 14), _al(-3, 6), _al(-14, 14))
		if not J.m.pegar(floori(c.x), floori(c.y), floori(c.z)):
			var nt := Tela.atual.ceu.noite > .4
			part(c.x, c.y, c.z, Vector3(.6, 1.4, .5) if nt else Vector3(1, .95, .75), {"v": Vector3(_al(-.4, .4), _al(-.1, .3), _al(-.4, .4)), "g": 0, "vida": _al(2, 4), "tam": .05 if nt else .025, "brilho": 2.0 if nt else .15})

# O laço de J.part em desenharPecas (src/jogo.js:1506). A luz só é relida quando a partícula muda de célula.
static func desenharPart() -> void:
	for p in J.part:
		var s: float = p.tam * (1 - (p.t / p.vida) ** 2)
		var luz := Vector3(8, 4, 4)
		if not p.brilho:
			var onde := Vector3i(p.p.floor())
			if p.get("onde") != onde:
				p.onde = onde
				p.luz = luzEm(onde)
			luz = p.luz
		var c := cos(p.t * 3) * s
		var n := sin(p.t * 3) * s
		Desenho.peca(Transform3D(Vector3(c, 0, -n), Vector3(0, s, 0), Vector3(n, 0, c), p.p), p.c, luz, {"redondo": .5, "brilho": p.brilho})

# src/jogo.js:1369. A luz do lugar, de 0 a 15: céu, quente e fria.
static func luzEm(p) -> Vector3:
	var x := floori(p[0])
	var y := floori(p[1])
	var z := floori(p[2])
	return Vector3(J.m.luz(x, y, z, 0), J.m.luz(x, y, z, 1), J.m.luz(x, y, z, 2))

# ---------- fogueiras e fumaça ----------
static func faiscas(x: float, y: float, z: float, n: int) -> void: # src/jogo.js:839
	for i in n: part(x + _al(.3, .7), y + _al(.3, .7), z + _al(.3, .7), Vector3(2.4, .9, .15) if randf() < .5 else Vector3(2.6, 1.6, .3), {"v": Vector3(_al(-.8, .8), _al(1.2, 3), _al(-.8, .8)), "vida": _al(.4, 1), "tam": _al(.03, .06), "g": 3, "brilho": 1.2})

const CHAMAS := [[0, 0, .52, .22, Vector3(.62, .03, 0)], [-.12, .07, .34, .16, Vector3(.82, .09, 0)], [.13, -.05, .4, .15, Vector3(.72, .06, 0)], [.03, .14, .26, .13, Vector3(.95, .2, 0)], [0, -.02, .3, .11, Vector3(1.2, .48, .02)]]
static func desenharFogos(t: float) -> void: # src/jogo.js:840
	if J.j == null: return
	var c := Tela.atual.camera.global_position
	for f in J.j.get("fogueiras", []):
		var x := int(f.p[0])
		var y := int(f.p[1])
		var z := int(f.p[2])
		if Vector2(x - c.x, z - c.z).length() > 48 or J.m.pegar(x, y, z) != Blocos.num.fogueira: continue
		var cont = J.cont.get("%d,%d,%d" % [x, y, z])
		var forte := 1.35 if cont and cont.get("fogo", 0) > 0 else 1.0
		for i in 5:
			var q: Array = CHAMAS[i]
			var s := sin(t * (9 + i * 2.3) + x * 3 + i * 1.7)
			var h: float = q[2] * forte * (1 + s * .22)
			var l: float = q[3] * (1 - s * .1)
			Desenho.peca(Mat.monta(x + .5 + q[0] + s * .02, y + .22 + h / 2, z + .5 + q[1], s * .12, t * .7 + i, cos(t * 7 + i) * .14, l, h, l), q[4], Vector3(15, 0, 0), {"redondo": .7, "brilho": .28})

static func fogos(dt: float) -> void: # src/jogo.js:851. Fagulhas e estalos das fogueiras próximas.
	for f in J.j.get("fogueiras", []):
		var p := _v3(f.p)
		var d := (p + Vector3(.5, 0, .5)).distance_to(_v3(J.j.p))
		if d > 24 or J.m.pegar(int(p.x), int(p.y), int(p.z)) != Blocos.num.fogueira: continue
		if randf() < dt * 4: faiscas(p.x, p.y, p.z, 1)
		if d < 9 and randf() < dt * 6: Laco.tente(Som, "estalo", [1 - d / 9])

static func fumaca() -> void: # src/jogo.js:2127. Nos primeiros dias a cápsula ainda solta fumaça, para ser achada de longe.
	var c = J.j.get("capsula") if J.j != null else null
	if not c or J.dia > 3 or randf() > .2 or Vector2(c[0] - J.j.p[0], c[2] - J.j.p[2]).length() > 70: return
	var t := .25 + randf() * .2
	part(c[0] + _al(.2, .9), c[1] + 4.6, c[2] + _al(.2, .9), Vector3(t, t, t * 1.1), {"v": Vector3(_al(-.2, .5), _al(1, 1.8), _al(-.2, .2)), "g": 0, "vida": 2.6, "tam": _al(.18, .38)})

static func ventilar() -> void: # src/jogo.js:1078. Uma tentativa por superaquecimento: acertar a faixa esfria na hora, errar custa um segundo.
	var z = J.lz
	if not z or not z.get("travado") or z.get("tentou"): return
	z.tentou = true
	var p: float = 1 - z.travado / z.tot
	if p >= .4 and p <= .65:
		z.travado = 0
		z.calor = 0
		Som.efeito("ventila")
		Tela_.recado("Ventilado")
	else:
		z.travado += 1
		Som.efeito("errou")
		Tela_.recado("Errou a ventilação")

# ---------- céu e ar dos biomas raros: céu tingido, névoa, gases, vapor, fumaça e fagulhas ----------
static var _dt := 0.0
static var _antes := -1.0
static var _pronto := false
static var _biomas: Gotas
static var _vida: Gotas
static var _lufadas: Gotas
static var _k := [0.0, 0.0] # pântano e vulcão
static var _alvo := [0.0, 0.0]
static var _conta := 0

static func liga() -> void: Frentes.nova({"nome": "ar", "aoMudar": Clima.aoMudar})

static func abrir(pai: Node) -> void:
	_vida = criarAmbiente(pai)
	_biomas = criarAr(pai)
	_lufadas = criarTempo(pai)
	Clima.abrir(pai)
	_frios = 4
	_pronto = true
static func soltar() -> void:
	_pronto = false
	_vida = null
	_biomas = null
	_lufadas = null
	Clima.soltar()

static func criarAr(pai: Node) -> Gotas: return Gotas.new(420, "ar_biomas", 2, pai) # src/jogo.js:2244
static func criarAmbiente(pai: Node) -> Gotas: return Gotas.new(340, "ar_ambiente", 1, pai) # src/jogo.js:2307
static func criarTempo(pai: Node) -> Gotas: return Gotas.new(150, "ar_lufadas", 3, pai) # src/jogo.js:2356

static func arBiomas() -> void: # src/jogo.js:2243
	if not _pronto: return
	_dt = clampf(Laco.tempo - _antes, 0, .1) if _antes >= 0 else 0.0
	_antes = Laco.tempo
	var tela := Tela.atual
	var ceu := tela.ceu
	var foto = J.R.get("hora") # o modo fotografia pode parar noutra hora do dia
	ceu.conta(foto if foto != null else J.t, tela.nev_perto if J.j != null and (J.caverna or J.subm) else tela.nev)
	J.R.noite = ceu.noite
	J.R.dia = ceu.dia
	for g in [_vida, _biomas, _lufadas]: g.mat.set_shader_parameter("escala", tela.escala)
	if J.g == null: return
	var p := tela.camera.global_position
	if _conta % 20 == 0:
		_alvo = [0.0, 0.0]
		for r in RODA:
			var b := bioma(p.x + r[0], p.z + r[1])
			if b == 6 or b == 7: _alvo[b - 6] = maxf(_alvo[b - 6], r[2])
	_conta += 1
	for i in 2:
		_k[i] += (_alvo[i] - _k[i]) * minf(1, _dt * 1.4)
		var f: float = _k[i] * tela.ceu_da_camera
		if f >= .01: ceu.tinge(Ceu.VULCAO if i else Ceu.PANTANO, f, .0085 if i else .0105)
	var forca := maxf(_k[0], _k[1])
	_biomas.mat.set_shader_parameter("forca", forca)
	_biomas.no.visible = forca > .01
	if forca <= .05: return
	var falhas := 2 # por quadro. Longe do bioma quase toda tentativa falha, e cada uma pergunta ao gerador até oito vezes
	for i in _biomas.fim.size():
		if Laco.tempo > _biomas.fim[i] and randf() < _dt * 1.5:
			if _nasce_bioma(i, p): continue
			falhas -= 1
			if not falhas: return

static func _nasce_bioma(i: int, p: Vector3) -> bool:
	var bio := 7 if _k[1] > _k[0] else 6
	for t in 8:
		var a := randf() * 6.283
		var r := 6 + pow(randf(), .8) * 62
		var x := floori(p.x + cos(a) * r)
		var z := floori(p.z + sin(a) * r)
		var c = J.g.coluna(x, z)
		if c.bio != bio: continue
		var s := randf()
		var so := randf()
		if bio == 6:
			var bolha: bool = c.get("poca") and s < .8
			if s > .86: _biomas.nasce(i, Vector3(x, c.h + 1.5 + randf() * 6, z), Vector3(.25, .05, .12), 6 + randf() * 5, .22, .12, Color(1.6, 2.6, .35, .9), so)
			else: _biomas.nasce(i, Vector3(x, c.h + 1, z), Vector3((randf() - .5) * .5, 1.1 if bolha else .35 + randf() * .5, (randf() - .5) * .5), 5 + randf() * 5, 1.2, 6 + randf() * 6, Color(.5, .95, .12, .3) if bolha else Color(.16, .5, .16, .2), so)
			return true
		if s < .32 and c.get("centro"):
			_biomas.nasce(i, Vector3(c.centro[0] + (randf() - .5) * 8, 76 + randf() * 3, c.centro[1] + (randf() - .5) * 8), Vector3(1.5 + randf(), 2.2 + randf() * 1.6, .5), 9 + randf() * 6, 6, 26, Color(.55, .1, .03, .5) if s < .08 else Color(.075, .045, .045, .5), so)
			return true
		if not c.get("brasa") and s < .7: continue
		if s > .55: _biomas.nasce(i, Vector3(x + .5, c.h + 1, z + .5), Vector3((randf() - .5) * 1.4, 1.2 + randf() * 2.2, (randf() - .5) * 1.4), 2 + randf() * 3, .24, .05, Color(4, 1.3, .12, 1), so)
		else: _biomas.nasce(i, Vector3(x, c.h + 1, z), Vector3(.3, .8 + randf(), .1), 4 + randf() * 4, 1, 5 + randf() * 4, Color(.5, .14, .05, .22) if c.get("brasa") else Color(.14, .09, .09, .22), so)
		return true
	return false

# ---------- vida no ar: pólen, vaga-lumes, pétalas, areia, flocos e poeira de caverna ----------
static func arAmbiente() -> void: # src/jogo.js:2306
	if not _pronto or J.g == null: return
	var liga: bool = opcao("particulas", 1) and not Tela.atual.submersa
	_vida.no.visible = liga
	if not liga: return _vida.esvazia()
	var p := Tela.atual.camera.global_position
	var novas := 6
	for i in _vida.fim.size():
		if Laco.tempo > _vida.fim[i] and novas and randf() < _dt * 4:
			novas -= 1
			_nasce_vida(i, p)

static func _nasce_vida(i: int, p: Vector3) -> void:
	var x := p.x + _al(-22, 22)
	var z := p.z + _al(-22, 22)
	var s := randf() * 9
	if Tela.atual.ceu_da_camera < .4: return _vida.nasce(i, Vector3(x, p.y + _al(-5, 5), z), Vector3(_al(-.1, .1), _al(-.05, .08), _al(-.1, .1)), _al(4, 9), .05, .05, Color(.55, .5, .45, .55), s)
	var c = J.g.coluna(floori(x), floori(z))
	var chao := maxi(c.h, MAR) + 1
	var dia := Tela.atual.ceu.dia
	var d := maxf(.25, dia)
	match int(c.bio):
		0:
			if Tela.atual.ceu.noite > .5: _vida.nasce(i, Vector3(x, chao + _al(.3, 4), z), Vector3(_al(-.5, .5), _al(-.2, .25), _al(-.5, .5)), _al(4, 8), .13, .13, Color(1.6, 3.2, .7, 1), s, .2, _al(1.5, 3.5))
			else: _vida.nasce(i, Vector3(x, chao + _al(.3, 6), z), Vector3(_al(.1, .45), _al(-.06, .14), _al(-.15, .2)), _al(5, 9), .075, .075, Color(1.5 * dia, 1.35 * dia, .6 * dia, .85), s)
		1: _vida.nasce(i, Vector3(x, chao + _al(3, 10), z), Vector3(_al(.2, .7), _al(-.9, -.4), _al(-.3, .3)), _al(5, 9), .15, .15, Color(.95 * d, (.28 + _al(0, .2)) * d, .52 * d, .95), s, _al(1, 3))
		2:
			if c.h <= MAR: return
			if randf() < .35:
				var t := _al(.7, 1.8)
				_vida.nasce(i, Vector3(x, chao + _al(0, .8), z), Vector3(_al(3, 5.5), _al(-.05, .35), _al(.4, 1.4)), _al(2, 4), t, t, Color(.9 * d, .66 * d, .36 * d, .14), s)
			else: _vida.nasce(i, Vector3(x, chao + _al(0, 1.6), z), Vector3(_al(3, 6), _al(-.2, .3), _al(.4, 1.5)), _al(1.5, 3), .055, .055, Color(1.3 * d, .95 * d, .55 * d, .9), s)
		3, 4:
			var t := _al(.06, .12)
			d = maxf(.3, dia)
			_vida.nasce(i, Vector3(x, chao + _al(2, 11), z), Vector3(_al(.1, .6), _al(-1.1, -.6), _al(-.3, .3)), _al(5, 9), t, t, Color(1.3 * d, 1.45 * d, 1.7 * d, .9), s, _al(.5, 2))
		5:
			if c.h > MAR: return
			var t := _al(1, 2.6)
			_vida.nasce(i, Vector3(x, MAR + _al(.9, 2), z), Vector3(_al(.3, 1), _al(0, .15), _al(-.3, .3)), _al(3, 6), t, t, Color(.85 * d, .95 * d, 1.05 * d, .07), s)

# ---------- tempestades: o céu fecha, o ar enche, a tela gela ----------
const COR := {"areia": Vector3(.80, .47, .19), "neve": Vector3(.62, .69, .80), "chuva": Vector3(.15, .18, .25)}
const NEVOA := {"areia": [.0075, .017, .036], "neve": [.0065, .016, .033], "chuva": [.0056, .0095, .016]}
static var _peso := {"areia": 0.0, "neve": 0.0, "chuva": 0.0}
static var _quer := {"areia": 0.0, "neve": 0.0, "chuva": 0.0}
static var _nivel := 1.0
static var _raio := 6.0
static var _clarao := 0.0
static var _trovao := [] # [quando, força]: o som chega depois da luz
static var _gelo := 0.0
static var _conta_t := 0

static func arTempo() -> void: # src/jogo.js:2355
	if not _pronto: return
	var tela := Tela.atual
	var u := tela.ceu.u
	if (J.g == null and J.m == null) or not J.clima:
		Clima.desenharChuva(_dt)
		Clima.somChuva()
		return Laco.tente(Som, "vento", [0.0, 380.0])
	var p := tela.camera.global_position
	var aberto := tela.ceu_da_camera
	var ci: float = J.clima.get("i", 0.0)
	if _conta_t % 20 == 0:
		_quer = {"areia": 0.0, "neve": 0.0, "chuva": 0.0}
		for d in [[0, 0], [28, 0], [-28, 0], [0, 28], [0, -28]]:
			var t = tempoEm(p.x + d[0], p.z + d[1])
			if t: _quer[t] += .2
	_conta_t += 1
	for k in _peso: _peso[k] += (_quer[k] - _peso[k]) * minf(1, _dt * .9)
	_nivel += ((J.clima.n if J.clima.get("n") else 1) - _nivel) * minf(1, _dt * .6)
	var tipo := "chuva"
	for k in _peso: if _peso[k] > _peso[tipo]: tipo = k
	var i := ci * aberto
	var total: float = _peso.areia + _peso.neve + _peso.chuva
	var dia := maxf(.09, tela.ceu.dia)
	var cor_t := Vector3.ZERO
	if total > .01: for k in _peso: cor_t += COR[k] * (_peso[k] / total * dia)
	var forca := i * total
	var fecha_ := forca * entre([.1, .55, .97], _nivel)
	u.uCorT = cor_t
	u.uFecha = fecha_
	u.uCob = forca * entre([.3, .75, 1], _nivel)
	if forca > .01:
		var dens := 0.0
		for k in _peso: dens += entre(NEVOA[k], _nivel) * _peso[k] / total
		u.uNev += (maxf(u.uNev, dens) - u.uNev) * forca
		u.uBruma += (maxf(u.uBruma, entre([.3, .6, .85], _nivel)) - u.uBruma) * forca
		u.uLuzCor *= 1 - fecha_ * .82
		u.uSolCor *= 1 - fecha_
		u.uAmb = u.uAmb.lerp(cor_t * .6, fecha_ * .7)
	# Raios e trovão no temporal fechado.
	if tipo == "chuva" and _nivel > 2.5 and ci > .6 and J.estado != "pausa":
		_raio -= _dt
		if _raio <= 0:
			_raio = 5 + _r() * 12
			_clarao = .35
			_trovao.append([Laco.tempo + .25 + _r() * .9, aberto])
	while _trovao and Laco.tempo >= _trovao[0][0]: Som.efeito("trovao", _trovao.pop_front()[1])
	if _clarao > 0:
		_clarao -= _dt
		var l := maxf(0, _clarao) * (5.0 if sin(_clarao * 60) > 0 else 1.5) * aberto
		u.uAmb += Vector3.ONE * l * .35
		u.uCorT += Vector3.ONE * l * .3
	# Lufadas.
	var sopro := i * total * maxf(0, _nivel - 1) / 2 if opcao("particulas", 1) and tipo != "chuva" else 0.0
	_lufadas.no.visible = sopro > .02
	if sopro > .02 and J.g != null:
		var areia := tipo == "areia"
		_lufadas.mat.set_shader_parameter("cor", Vector3(.95, .66, .33) * dia if areia else Vector3(.9, .94, 1) * dia)
		_lufadas.mat.set_shader_parameter("forca", (.34 if areia else .28) * sopro)
		var v := 17.0 if areia else 12.0
		for k in _lufadas.fim.size():
			if Laco.tempo > _lufadas.fim[k] and _r() < _dt * 2 * sopro:
				var x := p.x + _r() * 70 - 45
				var z := p.z + _r() * 70 - 35
				var y := maxi(J.g.coluna(floori(x), floori(z)).h, MAR) + 1 + _r() * 5
				var vida := 2.5 + _r() * 2.5
				var s := 4 + _r() * 6
				_lufadas.nasce(k, Vector3(x + v * _dt, y, z + v * .25 * _dt), Vector3(v, 0, v * .25), vida, s * .7, s * 1.3, Color.WHITE, fposmod(k * .137, 1))
	# Geada na tela: nevasca a céu aberto, e um fio dela nas noites da Geada.
	_gelo += (_peso.neve * maxf(i * entre([.12, .5, .95], _nivel), aberto * tela.ceu.noite * .22) - _gelo) * minf(1, _dt * .5)
	var joga: bool = J.j != null and J.estado in ["jogo", "tela"]
	tela.gelo = _gelo if joga else 0.0
	Clima.desenharChuva(_dt)
	Clima.somChuva()
	# Vento: ganho e frequência do filtro, em Hz. Quem toca é Som.vento(ganho, freq).
	var ms := Laco.tempo * 1000
	Laco.tente(Som, "vento", [ci * total * entre([.06, .18, .4], _nivel) * (.5 if tipo == "chuva" else 1.0) * (.25 + .75 * aberto) if joga else 0.0, 380 + 240 * sin(ms / 1700) + 140 * sin(ms / 530)])

# Nos primeiros quadros tudo o que é do ar passa uma vez pela placa, sem aparecer: a primeira chuva, a primeira magia de luz e a primeira peça na mão não esperam por sombreador.
static var _frios := 4
static func _aquece() -> void:
	_frios -= 1
	Clima.no.visible = true
	Clima.no.multimesh.visible_instance_count = 1
	for g in [_vida, _biomas, _lufadas]: g.no.visible = true
	Tela.atual.mostra_tudo()
	for mao in [false, true]:
		Desenho.peca(Desenho.PONTO, Vector3.ZERO, Vector3.ZERO, {"mao": mao})
		Desenho.parte("multi", "corpo", Desenho.PONTO, Vector3.ZERO, Desenho.NA_MAO if mao else Desenho.NO_MUNDO)

static func desenharChuva(_t = null) -> void: pass # desenharVida() a chama no jogo; aqui a chuva já saiu em arTempo
static func CL_refazer() -> void: Clima.refazer() # src/frentes/40-clima.js:36. O construtor trocou o que cai do céu

# ---------- fim do quadro ----------
# Depois de todos desenharem: leva a luz da mão, as magias, o céu e a exposição para a imagem.
static func fecha(dt: float) -> void:
	var tela := Tela.atual
	if not _pronto or not tela.ceu.u: return
	var c := tela.camera.global_position
	tela.ceu_da_camera = Corpo_.ceu
	tela.submersa = J.m != null and (Blocos.NIVEL[J.m.pegar(floori(c.x), floori(c.y), floori(c.z))] > 0 if Corpo_.vistaAtual() or J.j == null else true if J.subm else false)
	tela.dano = Corpo_.dano
	tela.brilho = opcao("brilho", 1.0)
	tela.volume = opcao("volume", 1) and qualidade() != "baixa"
	var u := tela.ceu.u
	var farol: float = J.R.get("uMao", 0.0) # o robô de farol aceso escreve em J.R ao se desenhar
	u.uMao = maxf(farol, Corpo_.luzMao)
	u.uMaoP = J.R.uMaoP if farol > Corpo_.luzMao else Corpo_.pontoMao
	J.R.uMao = 0.0
	u.uMgN = Magias.MG_luzN
	for i in 5:
		u["uMgP%d" % i] = Magias.MG_luzP[i]
		u["uMgC%d" % i] = Magias.MG_luzC[i]
	tela.ceu.publica()
	tela.marcar(J.alvo.cx if J.alvo and not J.foto and J.estado == "jogo" and J.pronto and not J.alvoMob else null, J.minera.p if J.minera else 0.0)
	var ceu := tela.ceu_da_camera
	J.R.expAlvo = ((1.05 + tela.ceu.noite * .85) * ceu + 1.9 * (1 - ceu)) * (1 - .3 * (J.clima.get("i", 0.0) if J.j != null and J.clima else 0.0) * ceu)
	tela.atualizar(dt, J.R.expAlvo)
	tela.ritmo(tela.get_process_delta_time() * 1000)
	if _frios > 0: _aquece()
	elif J.j == null: Desenho.aquecer()
