class_name VidaFauna
# As onze da fauna: porte da IA de src/frentes/10-fauna-b a k, na mesma ordem de contas e de sorteios. Modelo e pose ficam no GLB (ferramentas/fichas-vida.mjs).

const F = preload("res://vida/fora.gd")
const ANG := PI / 2
const BIO := {"CAMPINA": 0, "RUBRO": 1, "DUNAS": 2, "GEADA": 3, "PICO": 4, "PRAIA": 5, "TOXICO": 6, "VULCAO": 7, "SUMIDOURO": 8} # conferido com Dados.ler("BIOMA") na prova
static var B: Dictionary
static var _pedras: Array

static func liga() -> void:
	B = Blocos.num
	_pedras = [B.rocha, B.rocha_musgo, B.pedra, B.cascalho, B.basalto]
	Vida.registrar_mob("fujao", {"ia": FA_iaFujao, "aoMorrer": _fujao_morre, "campos": {"tipo": null, "solta": false, "susto": 0.0, "brota": false}})
	Vida.registrar_mob("raposa", {"ia": FA_iaRaposa, "campos": {"curiosa": 0.0, "senta": false}, "nasce": func(l): return 2.0 if l.bio == BIO.DUNAS and l.base == B.areia else 0.0})
	Vida.registrar_mob("escorpiao", {"ia": FA_iaEscorpiao, "campos": {"vez": 0}, "golpes": {"ferrao": {"solta": _ferrao_solta, "efeito": _ferrao_efeito}},
		"nasce": func(l): return (1.6 if l.noite > .5 else .03) if l.bio == BIO.DUNAS and l.base == B.areia and l.ceu > 13 and l.fundo <= 1 else 0.0})
	Vida.registrar_mob("aranha", {"ia": FA_iaAranha, "campos": {"cansa": 0.0, "parede": null, "alvoY": 0.0, "ladoP": 0.0, "rumoP": 0.0, "tempoP": 0.0}, "golpes": {"salto": {"solta": func(m, dx, dz, dh): _salta(m, dx, dz, dh, .3, 13)}},
		"nasce": func(l): return 3.0 if FA_naGruta(l.x, l.y, l.z) and not FA_luzDeGente(l.x, l.y, l.z) else 0.0})
	Vida.registrar_mob("tatu", {"ia": FA_iaTatu, "campos": {"bola": 0.0, "rola": false}, "aoFerir": func(m, d, _x, _z): return d * .25 if m.bola > 0 else d, "nasce": func(l): return 2.0 if FA_serrania(l) else 0.0})
	Vida.registrar_mob("cabra", {"ia": FA_iaCabra, "campos": {"voo": false, "preparo": 0.0, "alvoP": null, "provoca": 0.0, "cabecadas": 0, "pulaT": null}, "aoFerir": _cabra_ferida,
		"nasce": func(l): return 1.5 if l.bio == BIO.PICO and (l.base in _pedras or l.base == B.relva_neve) or FA_serrania(l) and l.y > 36 + 28 else 0.0})
	Vida.registrar_mob("caranguejo", {"ia": FA_iaCaranguejo, "campos": {"lado": null, "ameaca": 0.0, "troca": 0.0, "quieto": false}, "nasce": func(l): return 2.0 if l.bio == BIO.PRAIA and l.base == B.areia and FA_costa(l) else 0.0})
	Vida.registrar_mob("mariposa", {"ia": FA_iaMariposa, "campos": {"foco": null, "esquece": 0.0, "pousada": 0.0, "giro": null}, "nasce": func(l): return 0.0 if l.bio >= 6 else 3.0 if FA_naGruta(l.x, l.y, l.z) else .5 if l.caverna else 0.0})
	Vida.registrar_mob("coruja", {"ia": FA_iaCoruja, "campos": {"alerta": 0, "sono": false, "voando": false, "prazo": null, "alvoP": null, "tempoV": 0.0, "curva": 0.0, "olhar": 0.0},
		"nasce": func(l): return (1.0 if l.noite > .4 else .35) if (l.bio == BIO.GEADA or l.bio == BIO.PICO) and (l.base in _pedras or l.base == B.relva_neve or l.base == B.folha_gelo) else 0.0})
	Vida.registrar_mob("lobo", {"ia": FA_iaLobo, "campos": {"uiva": 0.0, "recua": 0.0, "fase0": null}, "golpes": {"bote": {"solta": func(m, dx, dz, dh): _salta(m, dx, dz, dh, .4, 12)}},
		"nasce": func(l): return 1.5 if l.bio == BIO.GEADA and l.base == B.relva_neve and l.escuro and l.ceu > 3 and l.fundo <= 1 else 0.0})
	Vida.registrar_mob("cipo", {"ia": FA_iaCipo, "campos": {"raiz": null, "desperto": 0, "perto": false, "estala": null, "longe": 0.0, "sai": 0.0}, "golpes": {"chicote": {"solta": func(_m, _x, _z, _h): F.sopro([700, 3600, .18, .4])}},
		"nasce": func(l): return .15 if l.bio == BIO.RUBRO and (l.base == B.relva or l.base == B.relva_ouro) and not l.caverna and FA_troncoPerto(l) else 0.0})

static func _salta(m: Dictionary, dx: float, dz: float, dh: float, folga: float, teto: float) -> void:
	var n := dh if dh else 1.0
	var v := clampf((dh - folga) * 2.9, 4, teto)
	m.v = Vector3(dx / n * v, 6.2, dz / n * v)
	m.chao = false

# Cor média de cada textura, para as partículas.
static var _media := {}
static func corMedia(tex: String) -> Array:
	if not _media:
		var i: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
		for k in i.nomes.size(): _media[i.nomes[k]] = i.media[k]
	return _media.get(tex, [.3, .3, .3])

# ---------- onde cada um nasce: src/frentes/10-fauna-z-frente.js ----------
static func FA_ehChorao(id: int) -> bool: return Blocos.lista[id].tronco == "chorao" or id == B.tronco_rubro or id == B.tronco_rubro_musgo
static func FA_troncoPerto(l: Dictionary) -> bool:
	for a in range(-4, 5):
		for b in range(-4, 5):
			if (a or b) and (FA_ehChorao(Vida.bl(l.x + a, l.y + 1, l.z + b)) or FA_ehChorao(Vida.bl(l.x + a, l.y + 3, l.z + b))): return true
	return false
static func FA_serrania(l: Dictionary) -> bool: return l.base in _pedras and l.fundo <= 1 and l.bio < 6 and (l.bio == BIO.PICO or l.serra > .1)
# Beira do mar, com água salgada a até 40 blocos. Relevo antigo não separa mar de poça, e lá vale qualquer praia.
static func FA_costa(l: Dictionary) -> bool:
	if J.g.coluna(l.x, l.z).get("mar") == null: return true
	for q in [[0, 0], [20, 0], [-20, 0], [0, 20], [0, -20], [40, 0], [-40, 0], [0, 40], [0, -40]]:
		if J.g.coluna(l.x + q[0], l.z + q[1]).mar: return true
	return false

# ---------- Cogumelo fujão ----------
static func FA_ehCogu(id: int) -> bool: return id == B.cogumelo or id == B.cogu_pao or id == B.cogu_amargo
# Um em cada sete cogumelos que nasceram com o mundo é um fujão. Os que alguém plantou nunca são.
static func FA_ehFujao(x: int, y: int, z: int) -> bool:
	if not FA_ehCogu(Vida.bl(x, y, z)) or Blocos.acaso(J.seed + 171 + y, x, z) >= .15: return false
	var ed = J.ed.get(((x >> 4) + 32768) * 65536 + ((z >> 4) + 32768))
	return not (ed and ed.has(x & 15 | (z & 15) << 4 | y << 8))
static var FA_colhendo := false
static func FA_brotar(x: int, y: int, z: int) -> Dictionary:
	var id := Vida.bl(x, y, z)
	var m := Vida.criarMob("fujao", Vector3(x + .5, y, z + .5))
	m.merge({"tipo": Blocos.lista[id].k, "yaw": -int(Blocos.acaso(3, x, z) * 4) * ANG, "brota": true, "chao": true}, true)
	m.alvoYaw = m.yaw
	FA_colhendo = true
	F.por(x, y, z, 0)
	FA_colhendo = false
	var chao := Vida.bl(x, y - 1, z)
	F.estilhaco(x, y - 1, z, chao if chao else B.terra, 14)
	FA_saltar(m)
	return m
static func FA_saltar(m: Dictionary) -> void:
	m.solta = true
	m.oculto = false
	m.susto = .42
	m.medo = 0.0
	m.v.y = 3.2
	m.chao = false
	F.tom([280, 980, .13, .22, "triangle"])
	F.tom([1200, 1750, .16, .14, "sine", .1])
	F.bloco(B.terra, true)
static func FA_iaFujao(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if m.tipo == null:
		var q = J.g.coluna(c.cx, c.cz)
		m.tipo = "cogumelo" if c.cy < q.h - 2 else "cogu_amargo" if q.bio == BIO.RUBRO else "cogu_pao"
	m.oculto = not m.solta
	if not m.solta:
		if m.dor > 0 or c.dist < (1.8 if J.j.get("agacha") else 3.2): FA_saltar(m)
		m.medo = 0.0
		m.alvoYaw = m.yaw
		Vida.FA_mover(m, dt, 0, c)
		return true
	if m.susto > 0:
		m.susto -= dt
		Vida.FA_olhar(m, c.dx, c.dz)
		Vida.FA_mover(m, dt, 0, c, {"gira": 16.0})
		if m.susto <= 0: m.medo = 4.0
		return true
	if c.dist < 11: m.medo = maxf(m.medo, 1.6)
	if m.medo > 0:
		if m.chao and F.r() < dt * 9: F.part(m.p.x, m.p.y + .05, m.p.z, corMedia("terra"), {"v": Vida._v(F.sorte(-1, 1), F.sorte(.6, 1.6), F.sorte(-1, 1)), "vida": .5, "tam": .07})
		return false
	# Ninguém atrás: volta a se plantar, no meio de um bloco e virado como um cogumelo de verdade.
	var base := Vida.bl(c.cx, c.cy - 1, c.cz)
	if m.chao and Blocos.SOLIDO[base] and Blocos.TIPO[base] == 1 and not Vida.bl(c.cx, c.cy, c.cz):
		m.solta = false
		m.brota = false
		m.p = Vector3(c.cx + .5, m.p.y, c.cz + .5)
		m.v = Vector3.ZERO
		m.yaw = floorf(m.yaw / ANG + .5) * ANG # Math.round
		m.alvoYaw = m.yaw
		m.anda = 0.0
		return true
	return false
static func _fujao_morre(m: Dictionary) -> void:
	F.soltar(F.novo(m.tipo if m.tipo else "cogu_pao", 1 + int(F.r() * 2)), m.p + Vector3(0, .5, 0))
# Quem já está com a mão nele ou chega a três blocos.
static var FA_relCogu := 0.0
static func FA_tickCogumelos(dt: float) -> void:
	if J.estado != "jogo" or not J.j: return
	var j: Dictionary = J.j
	var a = J.alvo
	if a and (J.rato[0] or J.minera) and FA_ehFujao(a.x, a.y, a.z):
		FA_brotar(a.x, a.y, a.z)
		J.minera = null
		J.alvo = null
		return
	FA_relCogu -= dt
	if FA_relCogu > 0: return
	FA_relCogu = .15
	var r := 1.8 if j.get("agacha") else 3.2
	var p := Vector3i((j.p as Vector3).floor())
	for y in range(p.y - 2, p.y + 3):
		for x in range(p.x - 3, p.x + 4):
			for z in range(p.z - 3, p.z + 4):
				if FA_ehCogu(Vida.bl(x, y, z)) and Vector3(x + .5 - j.p.x, y - j.p.y, z + .5 - j.p.z).length() < r and FA_ehFujao(x, y, z):
					FA_brotar(x, y, z)
					return

# ---------- Raposa das dunas ----------
static func FA_iaRaposa(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var j: Dictionary = J.j
	var pressa := Vida.hip(j.v.x, j.v.z)
	var susta := 1.6 if j.get("agacha") else 5.5 if pressa > 2 else 3.2
	m.curiosa = maxf(0, m.curiosa - dt)
	m.senta = false
	if c.nada or m.manso and not m.medo > 0 or F.atraido(m) != null: return false
	if c.dist < susta and not m.medo > .8:
		m.medo = 2.6
		m.curiosa = 0.0
		F.tom([820, 1500, .1, .14, "triangle"])
		F.tom([1300, 900, .12, .1, "triangle", .09])
	if m.medo > 0: return false
	if not m.curiosa and c.dist < 15 and F.r() < dt * .35: m.curiosa = F.sorte(5, 10)
	if not m.curiosa: return false
	Vida.FA_olhar(m, c.dx, c.dz)
	var longe: bool = c.dh > 9
	m.senta = not longe and c.dh > susta
	Vida.FA_mover(m, dt, m.d.vel * .8 if longe else 0.0, c, {"borda": 3})
	return true

# ---------- Escorpião gigante ----------
# Só pisa onde dá para ver o céu: não entra em caverna, não cai em buraco e nunca some debaixo da areia.
static func FA_ceuAdiante(m: Dictionary, vel: float) -> bool:
	var s := signf(vel) if vel else 1.0
	var x := floori(m.p.x - sin(m.yaw) * s * (m.l + .6))
	var z := floori(m.p.z - cos(m.yaw) * s * (m.l + .6))
	var y := floori(m.p.y + .3)
	for q in range(y + 1, y - 4, -1):
		if Vida.solido(x, q, z): return J.m.luz(x, q + 1, z, 0) > 9 or q > y
	return false
static func FA_iaEscorpiao(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if Vida.FA_recolhe(m, c.dist): return true
	var caca := Vida.FA_caca(m, dt, c, 13, 26)
	var vel := 0.0
	if m.golpe:
		if not m.acertou: Vida.FA_olhar(m, c.dx, c.dz)
		Vida.FA_golpear(m, dt, c)
	elif caca:
		Vida.FA_olhar(m, c.dx, c.dz)
		if c.dh > 1.75: vel = m.d.vel
		elif c.dh < 1.2: vel = -1.2
		if m.espera <= 0 and c.dh < 2.4 and absf(c.dy) < 1.8:
			m.vez += 1
			Vida.FA_armar(m, "ferrao" if m.vez % 3 == 0 else "garra")
			vel = 0
	else: vel = Vida.FA_passeio(m)
	if vel and not FA_ceuAdiante(m, vel):
		vel = 0
		m.barrado = .5
	Vida.FA_mover(m, dt, vel, c, {"gira": 5.0 if m.golpe else 4.0, "borda": 3})
	return true
static func _ferrao_solta(m: Dictionary, dx: float, dz: float, dh: float) -> void:
	var n := dh if dh else 1.0
	m.v.x += dx / n * 5
	m.v.z += dz / n * 5
	F.sopro([500, 2400, .2, .4])
static func _ferrao_efeito(_m: Dictionary) -> void:
	var e: float = J.j.get("envenenado", 0.0)
	if not e > 0: F.recado("Veneno de escorpião!")
	J.j.envenenado = maxf(e, 5)

# ---------- Aranha de cristal ----------
# Dentro de uma caverna grande do tipo cristal: longe da borda recortada, entre o piso e o teto. Mundo antigo não tem caverna grande.
static func FA_salao(s: Dictionary, x: float, y: float, z: float) -> bool:
	var d := Vida.hip((x - s.x) / s.ax, (z - s.z) / s.az)
	return d < .86 and y > s.y - 2 and y < s.y + s.alto * sqrt(1 - d * d * .93) + 2
static func FA_naGruta(x: float, y: float, z: float) -> bool:
	for s in J.g.cavernasPerto(x, z):
		if s.tipo == "cristal" and FA_salao(s, x, y, z): return true
	return false
# Lanterna, tocha ou fogueira por perto afasta a aranha. A luz dos cristais, que são da casa dela, não.
static func FA_luzDeGente(x: int, y: int, z: int) -> bool:
	for a in range(-6, 7):
		for c in range(-6, 7):
			for q in range(-2, 5):
				var b: Dictionary = Blocos.lista[Vida.bl(x + a, y + q, z + c)]
				if b.luz[0] > 5 and not b.arvore and not b.lava: return true
	return false
static func FA_toca(m: Dictionary, a: int, s: float) -> bool:
	var guarda: float = m.p[a]
	var b := Vida.eixo(m, a, s * .06)
	m.p[a] = guarda
	return b
static func FA_iaAranha(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var caca := Vida.FA_caca(m, dt, c, 12, 24)
	var vel := 0.0
	m.cansa = maxf(0, m.cansa - dt)
	if m.parede:
		var a: int = m.parede[0]
		var s: float = m.parede[1]
		var o := 0 if a else 2
		var falta: float = c.dy + 2.4 if caca else m.alvoY - m.p.y
		var lado: float = clampf((c.dz if o else c.dx) * .8, -1.6, 1.6) if caca else m.ladoP
		m.alvoYaw = (0.0 if s < 0 else PI) if a else (ANG if s < 0 else -ANG)
		m.yaw += Vida.voltas(m.alvoYaw - m.yaw) * minf(1, dt * 10)
		m.v.y = 0.0 if absf(falta) < .25 else signf(falta) * m.d.vel * .7
		m.v[o] = lado
		m.v[a] = s
		Vida.eixo(m, o, m.v[o] * dt)
		if Vida.eixo(m, 1, m.v.y * dt):
			if m.v.y < 0: m.parede = null
			m.v.y = 0
		# Rumo do corpo na parede: a cabeça aponta para onde ela vai.
		if Vida.hip(m.v.y, lado) > .2: m.rumoP = atan2(-(-s * lado if a else s * lado), m.v.y)
		m.tempoP += dt
		if m.parede and not FA_toca(m, a, s): # chegou à beirada: passa por cima
			m.parede = null
			m.v[a] = s * 2.5
			m.v.y = 3.5 if m.v.y > 0 else 0.0
			m.cansa = 2.0
		if m.parede and (m.dor > 0 or caca and c.dh < 4.5 and m.tempoP > .8 or not caca and m.tempoP > 9):
			m.parede = null
			m.cansa = 5.0
			m.v[a] = -s * (0 if caca else 2)
			if caca and m.espera <= 0:
				Vida.FA_armar(m, "salto")
				m.golpeT = m.d.golpes.salto.arma * .55
		m.chao = true
		m.anda = Vida.hip(m.v.y, lado)
		m.fase += dt
		m.bote = maxf(0, m.bote - dt * 4)
		if not m.parede:
			m.rumoP = 0.0
			m.chao = false
		return true
	if m.golpe:
		if not m.acertou: Vida.FA_olhar(m, c.dx, c.dz)
		Vida.FA_golpear(m, dt, c)
	elif caca:
		Vida.FA_olhar(m, c.dx, c.dz)
		if c.dh > 1.5: vel = m.d.vel
		if m.espera <= 0 and absf(c.dy) < 2.6 and m.chao:
			if c.dh < 1.9:
				Vida.FA_armar(m, "estocada")
				vel = 0
			elif c.dh > 2.6 and c.dh < 5:
				Vida.FA_armar(m, "salto")
				vel = 0
	else: vel = Vida.FA_passeio(m, .7)
	var bate := Vida.FA_mover(m, dt, vel, c, {"salto": 8.3 if m.cansa > 0 or c.nada else .01}) # sem vontade de escalar, sobe degrau como os outros
	if bate and vel and m.cansa <= 0 and not c.nada and not m.golpe:
		for a in [0, 2]:
			var s := signf(-cos(m.yaw) if a else -sin(m.yaw))
			if not FA_toca(m, a, s): continue
			var q := Vector3(m.p.x, m.p.y + 1.2, m.p.z)
			q[a] += s * (m.l + .3)
			if not Vida.solido(floori(q.x), floori(q.y), floori(q.z)):
				if m.chao: m.v.y = 8.3
				break
			m.parede = [a, s]
			m.tempoP = 0.0
			m.alvoY = m.p.y + F.sorte(2, 7)
			m.ladoP = F.sorte(-.8, .8)
			m.rumoP = 0.0
			break
	return true

# ---------- Tatu de pedra ----------
# Assustado, enrola e sai rolando para longe de quem chegou. Enrolado quase não se machuca, e uma pancada o joga adiante.
static func FA_iaTatu(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var agacha: bool = J.j.get("agacha", false)
	if not m.bola > 0:
		if c.nada or not (m.medo > 0 or m.dor > 0 or not m.manso and c.dist < (1.3 if agacha else 3.0)): return false
		m.bola = 3.0
		m.rola = true
		var n: float = c.dh if c.dh else 1.0
		if m.chao:
			m.v.x -= c.dx / n * 4.6
			m.v.z -= c.dz / n * 4.6
		F.bloco(B.rocha, true)
	m.bola -= dt
	m.medo = 0.0
	if m.bola <= 0 and c.dist < 5 and not m.manso and not agacha: m.bola = .6
	if m.bola <= 0 or c.nada:
		m.bola = 0.0
		return false
	# Bola: conserva o embalo, quica de leve na parede e para aos poucos.
	var f := 1 - minf(1, dt * (.9 if m.chao else .1))
	m.v.x *= f
	m.v.z *= f
	var v := Vida.hip(m.v.x, m.v.z)
	if v > .15:
		m.alvoYaw = atan2(-m.v.x, -m.v.z)
		m.yaw = m.alvoYaw
	m.v.y = maxf(-40, m.v.y - 26 * dt)
	for a in [0, 2]:
		if Vida.eixo(m, a, m.v[a] * dt):
			m.v[a] *= -.45
			if v > 2: F.bloco(B.rocha, false)
	m.chao = false
	var cai: float = m.v.y
	if Vida.eixo(m, 1, cai * dt):
		if cai < 0: m.chao = true
		m.v.y = -cai * .3 if cai < -4 else 0.0
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true

# ---------- Cabra dos picos ----------
static func _cabra_ferida(m: Dictionary, _d: float, _x: float, _z: float):
	if not m.filhote > 0: m.provoca = 9.0
	return null
# Um ponto onde pousar: outro degrau por perto, de preferência mais alto, com espaço para o corpo e seco.
static func FA_poleiro(m: Dictionary, sobe: bool):
	for i in 10:
		var a: float = m.yaw + F.sorte(-1.4, 1.4)
		var d := F.sorte(2.2, 5)
		var x := floorf(m.p.x - sin(a) * d) + .5
		var z := floorf(m.p.z - cos(a) * d) + .5
		var y0 := floori(m.p.y + .1)
		for y in range(y0 + 3, y0 - 5, -1):
			if Vida.solido(floori(x), y - 1, floori(z)):
				if y != y0 and (not sobe or y > y0) and Vida.livreEm(Vector3(x, y + .02, z), m.l, m.h) and not Vida.sobreAgua(x, y + .1, z) and Vida.livreEm(Vector3((x + m.p.x) / 2, maxi(y, y0) + 1, (z + m.p.z) / 2), .3, 1): return Vector3(x, y, z)
				break
	return null
static func FA_iaCabra(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if m.voo:
		m.v.y -= 26 * dt
		for a in [0, 2]:
			if Vida.eixo(m, a, m.v[a] * dt): m.v[a] = 0
		var cai: float = m.v.y
		m.chao = false
		if Vida.eixo(m, 1, cai * dt):
			m.v.y = 0
			if cai < 0:
				m.chao = true
				m.voo = false
				m.v.x *= .2
				m.v.z *= .2
				F.bloco(B.rocha, false)
		if c.nada: m.voo = false
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		return true
	if m.preparo > 0:
		m.preparo -= dt
		var q: Vector3 = m.alvoP
		var dx: float = q.x - m.p.x
		var dz: float = q.z - m.p.z
		var dy: float = q.y + .05 - m.p.y
		m.alvoYaw = atan2(-dx, -dz)
		Vida.FA_mover(m, dt, 0, c, {"gira": 12.0})
		if m.preparo <= 0 and m.chao:
			var vy := sqrt(52 * (maxf(dy, 0) + .9))
			var T := (vy + sqrt(maxf(0, vy * vy - 52 * dy))) / 26
			m.v = Vector3(dx / T, vy, dz / T)
			m.voo = true
			m.chao = false
		return true
	# Só revida: quem bate nela leva duas cabeçadas, sempre com aviso, e depois ela vai embora.
	if m.provoca > 0 and not m.manso and not m.filhote > 0 and not J.criativo and not Vida.morto():
		m.provoca -= dt
		m.medo = 0.0
		if c.dist > 14: m.provoca = 0.0
		var vel := 0.0
		if m.golpe:
			var g: Dictionary = m.d.golpes.cabecada
			if m.golpeT < g.arma - .1: Vida.FA_olhar(m, c.dx, c.dz)
			var batia: bool = m.pegou
			Vida.FA_golpear(m, dt, c)
			if m.golpe and m.golpeT > g.arma and m.golpeT < g.arma + g.corre and not m.pegou: vel = 6.6
			if m.pegou and not batia:
				m.v.x = 0
				m.v.z = 0
			if not m.golpe:
				m.cabecadas += 1
				if m.cabecadas >= 2:
					m.provoca = 0.0
					m.cabecadas = 0
					m.medo = 5.0
		else:
			Vida.FA_olhar(m, c.dx, c.dz)
			if m.espera <= 0 and c.dh < 7 and absf(c.dy) < 1.6: Vida.FA_armar(m, "cabecada")
			elif c.dh > 6: vel = m.d.vel * 1.4
		Vida.FA_mover(m, dt, vel, c, {"gira": 9.0, "borda": 4})
		return true
	if not c.nada and m.chao and F.atraido(m) == null:
		if m.pulaT == null: m.pulaT = F.sorte(2, 6)
		m.pulaT -= dt
		if m.pulaT <= 0:
			m.pulaT = F.sorte(.6, 1.4) if m.medo > 0 else F.sorte(4, 10)
			var q = FA_poleiro(m, F.r() < .6)
			if q != null:
				m.alvoP = q
				m.preparo = .28
				return true
	return false

# ---------- Caranguejo da costa ----------
# Encara quem chega e desliza para o lado. Muito perto, sai correndo, sempre de lado.
static func FA_iaCaranguejo(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if c.nada: return false
	if m.lado == null: m.lado = 1
	var vel := 0.0
	m.ameaca = maxf(0, m.ameaca - dt)
	if m.medo > 0 or c.dist < (1.2 if J.j.get("agacha") else 2.0):
		if m.medo <= 0: m.medo = 1.6
		var foge := atan2(c.dx, c.dz)
		if not m.troca > 0:
			m.troca = F.sorte(.7, 1.6)
			m.lado = 1 if F.r() < .5 else -1
			m.alvoYaw = foge + m.lado * ANG + F.sorte(-.4, .4)
		vel = 4.4
	elif c.dist < 4.5:
		m.ameaca = .4
		Vida.FA_olhar(m, c.dx, c.dz)
		if not m.troca > 0:
			m.troca = F.sorte(.6, 1.8)
			m.lado = 1 if F.r() < .5 else -1
			m.quieto = F.r() < .4
		vel = 0.0 if m.quieto else m.d.vel * .7
	else:
		if m.pensa <= 0:
			m.pensa = F.sorte(1.2, 3.5)
			m.passeia = F.r() < .6
			m.lado = 1 if F.r() < .5 else -1
			m.alvoYaw = m.yaw + F.sorte(-1, 1)
		vel = float(m.d.vel) if m.passeia else 0.0
	m.troca -= dt
	if vel and not Vida.caminhoSeco(m, m.yaw - m.lado * ANG):
		m.lado = -m.lado
		if not Vida.caminhoSeco(m, m.yaw - m.lado * ANG):
			vel = 0
			m.alvoYaw += dt * 4
	Vida.FA_mover(m, dt, vel, c, {"lado": -m.lado * ANG, "gira": 8.0, "borda": 3})
	return true

# ---------- Mariposa luminosa ----------
static func _clara(p: Vector3) -> int:
	var c := Vector3i(p.floor())
	return 0 if Vida.solido(c.x, c.y, c.z) else maxi(J.m.luz(c.x, c.y, c.z, 1), J.m.luz(c.x, c.y, c.z, 2))
# A luz mais atraente por perto: a lanterna de alguém, ou o lado para onde fica mais claro.
static func FA_luzPerto(m: Dictionary):
	var j: Dictionary = J.j
	var s = F.mao()
	if (F.naEsquerda() or s and s.k == "lanterna") and (j.p as Vector3).distance_to(m.p) < 13: return j.p + Vector3(0, 1.5, 0)
	var melhor: Vector3 = m.p
	var forca := _clara(melhor)
	for i in 16:
		var p := Vida._v(m.p.x + F.sorte(-5, 5), m.p.y + F.sorte(-5, 5) * .6, m.p.z + F.sorte(-5, 5))
		var l := _clara(p)
		if l > forca:
			forca = l
			melhor = p
	return melhor if forca > 3 else null
static func FA_iaMariposa(m: Dictionary, dt: float, c: Dictionary) -> bool:
	m.busca -= dt
	if m.busca <= 0:
		m.busca = F.sorte(.8, 1.6)
		var l = FA_luzPerto(m)
		if l != null:
			m.foco = l
			m.esquece = 6.0
	m.esquece -= dt
	if m.esquece <= 0: m.foco = null
	if m.pousada:
		m.pousada -= dt
		if m.pousada <= 0 or m.dor > 0 or c.dist < 1.6: m.pousada = 0.0
		else:
			m.v = Vector3(0, -.5, 0)
			Vida.eixo(m, 1, -.5 * dt)
			m.chao = true
			Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
			return true
	if m.giro == null: m.giro = F.sorte(6.28)
	m.giro += dt * (1.1 + sin(m.fase * .7) * .6)
	var tremor := Vector3(sin(m.fase * 2.3) * .7, sin(m.fase * 3.1 + 1) * .9, cos(m.fase * 1.9) * .7)
	var q: Vector3
	if m.medo > 3.5:
		var n: float = c.dh if c.dh else 1.0
		q = Vector3(-c.dx / n * 3, 2, -c.dz / n * 3)
	elif m.foco != null:
		var R := 1.1 + sin(m.fase * .4) * .5
		var a: Vector3 = m.foco + Vector3(cos(m.giro) * R, .5 + sin(m.giro * 1.7) * .6, sin(m.giro) * R) - m.p
		var n := a.length()
		if n == 0: n = 1
		q = a / n * minf(2.6, n * 1.8)
	else:
		var ch := 0
		while ch < 4 and not Vida.solido(c.cx, c.cy - ch, c.cz): ch += 1
		q = Vector3(cos(m.giro * .5) * 1.1, .7 if ch < 2 else -.5 if ch > 3 else 0.0, sin(m.giro * .5) * 1.1)
	Vida.FA_voar(m, dt, q + tremor, c, 3.5)
	if F.r() < dt * 3:
		var g := Vida._v(m.p.x + F.sorte(-.2, .2), m.p.y + .2, m.p.z + F.sorte(-.2, .2))
		F.part(g.x, g.y, g.z, [.5, 1.7, 1.5], {"v": Vector3(0, -.25, 0), "g": 0.0, "vida": 1.1, "tam": .035, "brilho": 1.2})
	if m.foco == null and not m.medo > 0 and F.r() < dt * .08 and Vida.solido(c.cx, c.cy - 1, c.cz): m.pousada = F.sorte(3, 7)
	return true

# ---------- Coruja das neves ----------
# Um pouso em volta: pedra, pico de gelo ou neve, seco e livre. A árvore do Véu não serve: a coruja sumiria na copa.
static func FA_pouso(m: Dictionary, longe := 16.0):
	var melhor = null
	for i in 9:
		var a := F.sorte(6.28)
		var d := F.sorte(6, longe)
		var x := floori(m.p.x + cos(a) * d)
		var z := floori(m.p.z + sin(a) * d)
		if not J.m.chunk(x >> 4, z >> 4): continue
		var y := mini(Mundo.H - 3, floori(m.p.y) + 14)
		while y > 3 and not Vida.solido(x, y - 1, z) and not Blocos.NIVEL[Vida.bl(x, y - 1, z)]: y -= 1
		var id := Vida.bl(x, y - 1, z)
		if Blocos.NIVEL[id] or Blocos.lista[id].tronco or not Vida.livreEm(Vector3(x + .5, y + .02, z + .5), .3, .8): continue
		var w := y + F.sorte(4)
		if not melhor or w > melhor[0]: melhor = [w, Vector3(x + .5, y + .02, z + .5)]
	return melhor[1] if melhor else null
static func FA_iaCoruja(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var noite := F.noite() > .4
	var j: Dictionary = J.j
	m.alerta = 1 if noite else 0
	m.sono = not noite and not m.voando and c.dist > 9
	if m.prazo == null: m.prazo = F.sorte(3, 10)
	m.prazo -= dt * (1.0 if noite else .22)
	if m.voando:
		var a: Vector3 = m.alvoP
		var dx: float = a.x - m.p.x
		var dz: float = a.z - m.p.z
		var dy: float = a.y - m.p.y
		var n := Vida.hip(dx, dz)
		var v := 5.0 if n > 3.5 else maxf(.8, n * 1.5)
		var sobe := clampf((a.y + (2.5 if n > 5 else .9 if n > .6 else 0.0) - m.p.y) * 2, -2.6, 3)
		m.tempoV += dt
		m.curva = Vida.voltas(atan2(-dx, -dz) - m.yaw)
		var d := n if n else 1.0
		if Vida.FA_voar(m, dt, Vector3(dx / d * v, sobe, dz / d * v), c, 7.0 if n < 3.5 else 2.6, 4.0): m.v.y = maxf(m.v.y, 2.4)
		if n < .45 and absf(dy) < .45:
			m.voando = false
			m.p = a
			m.v = Vector3.ZERO
			m.prazo = F.sorte(9, 18)
		elif m.tempoV > 9:
			m.tempoV = 0.0
			var q = FA_pouso(m)
			if q != null: m.alvoP = q
		return true
	var susta: bool = m.dor > 0 or c.dist < (1.6 if j.get("agacha") else 6.0 if Vida.hip(j.v.x, j.v.z) > 5 else 3.6) or c.nada
	if susta or m.prazo <= 0:
		var q = FA_pouso(m, 24 if susta else 16)
		m.prazo = F.sorte(4, 9)
		if q != null:
			m.alvoP = q
			m.voando = true
			m.tempoV = 0.0
			m.v.y = 3.4
			m.chao = false
			return true
	# Só a cabeça acompanha quem passa, até quase olhar para trás.
	m.olhar = clampf(Vida.voltas(atan2(-c.dx, -c.dz) - m.yaw), -2.7, 2.7) if c.dist < 14 else 0.0
	if noite and c.dist < 26 and F.r() < dt * .07:
		F.tom([390, 350, .28, .07 * (1 - c.dist / 30), "sine"])
		F.tom([350, 300, .5, .08 * (1 - c.dist / 30), "sine", .42])
	m.alvoYaw = m.yaw
	Vida.FA_mover(m, dt, 0, c)
	return true

# ---------- Lobo da geada ----------
# O bando decide junto: quem vê primeiro uiva e chama os outros, todos rodeiam a presa e só um ataca por vez.
static func FA_iaLobo(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if Vida.FA_recolhe(m, c.dist): return true
	var antes: bool = m.raiva > 0
	var caca := Vida.FA_caca(m, dt, c, 6 if F.dia() > .55 else 16, 34)
	var bando := []
	var i := -1
	var outro_bravo := false
	for o in J.mobs:
		if o.t == "lobo" and Vida.hip(o.p.x - m.p.x, o.p.z - m.p.z) < 26:
			if is_same(o, m): i = bando.size()
			elif o.raiva > 0: outro_bravo = true
			bando.append(o)
	var vel := 0.0
	if caca and not antes and not outro_bravo:
		m.uiva = 1.7
		F.tom([300, 450, .8, .16, "triangle", 0])
		F.tom([430, 645, .8, .16, "triangle", .25])
		F.tom([560, 380, .9, .14, "triangle", .85])
		for o in bando: o.raiva = maxf(o.raiva, 6)
	if m.uiva > 0:
		m.uiva -= dt
		m.alvoYaw = m.yaw
		Vida.FA_mover(m, dt, 0, c)
		return true
	if m.golpe:
		if not m.acertou: Vida.FA_olhar(m, c.dx, c.dz)
		Vida.FA_golpear(m, dt, c)
		if not m.golpe: m.recua = 1.1
	elif caca:
		# Cada um tem um lugar na roda, que gira devagar em volta da presa.
		var n := bando.size()
		if m.fase0 == null: m.fase0 = F.sorte(6.28)
		var giro: float = J.t * 260 + (float(i) * TAU / n if n > 1 else m.fase0)
		var R0 := 6.0 if m.recua > 0 else 4.0 if n > 1 else 3.4
		var x: float = J.j.p.x + cos(giro) * R0 - m.p.x
		var z: float = J.j.p.z + sin(giro) * R0 - m.p.z
		var longe := Vida.hip(x, z)
		m.recua = maxf(0, m.recua - dt)
		if m.vida < 5 and n < 2: # ferido e sozinho, larga a caça
			m.alvoYaw = atan2(c.dx, c.dz)
			vel = m.d.vel
		elif longe > 1.1:
			m.alvoYaw = atan2(-x, -z)
			vel = m.d.vel if c.dh > 9 or longe > 4 else 2.4
		else: Vida.FA_olhar(m, c.dx, c.dz)
		var alguem := false
		for o in bando:
			if o.golpe: alguem = true
		if m.espera <= 0 and not m.recua > 0 and absf(c.dy) < 2 and m.chao and not alguem:
			if c.dh < 1.7: Vida.FA_armar(m, "mordida")
			elif c.dh < 4.8 and c.dh > 2.2: Vida.FA_armar(m, "bote")
			if m.golpe:
				vel = 0
				for o in bando:
					if not is_same(o, m): o.espera = maxf(o.espera, F.sorte(.5, 1.1))
	else:
		vel = Vida.FA_passeio(m, .6)
		if bando and not is_same(bando[0], m) and Vida.hip(bando[0].p.x - m.p.x, bando[0].p.z - m.p.z) > 6:
			m.alvoYaw = atan2(m.p.x - bando[0].p.x, m.p.z - bando[0].p.z)
			vel = m.d.vel * .5
	Vida.FA_mover(m, dt, vel, c, {"gira": 9.0 if m.golpe else 7.0, "borda": 5 if caca else 3})
	return true

# ---------- Cipó vivo ----------
static func _folhas() -> Array: return corMedia("av_rosa" if "av_rosa" in _nomes() else "folha_rubra")
static func _nomes() -> Dictionary:
	corMedia("")
	return _media
# Preso pela raiz. Espera alguém chegar perto, desperta com um estalo, chicoteia e puxa. Quem se afasta escapa: ele se fecha outra vez.
static func FA_iaCipo(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if m.raiz == null:
		m.raiz = [m.p.x, m.p.z]
		m.desperto = 0
	var livre: bool = J.criativo or Vida.morto()
	m.oculto = not m.desperto
	m.perto = c.dist < 11
	m.alvoYaw = m.yaw
	if not m.desperto:
		if m.perto:
			if m.estala == null: m.estala = 1.0
			m.estala -= dt
			if m.estala <= 0:
				m.estala = F.sorte(3.5, 6.5)
				F.chiado([420, .16, .09 * (1 - c.dist / 14), 7])
				F.tom([120, 70, .3, .07 * (1 - c.dist / 14), "triangle", .1])
				for i in 4:
					var q := Vida._v(m.p.x + F.sorte(-.5, .5), m.p.y + 1.6, m.p.z + F.sorte(-.5, .5))
					F.part(q.x, q.y, q.z, _folhas(), {"v": Vida._v(F.sorte(-.4, .4), -.2, F.sorte(-.4, .4)), "g": 1.2, "vida": 1.8, "tam": .1})
		m.vida = minf(m.d.vida, m.vida + dt)
		if m.dor > 0 or m.bravo or not livre and c.dist < (2.0 if J.j.get("agacha") else 3.6):
			m.desperto = 1
			m.bravo = false
			m.espera = .75
			Vida.FA_olhar(m, c.dx, c.dz)
			F.tom([90, 260, .35, .3, "sawtooth"])
			F.chiado([900, .4, .4, 2])
			for i in 16:
				var q := Vida._v(m.p.x + F.sorte(-.6, .6), m.p.y + F.sorte(1, 2.1), m.p.z + F.sorte(-.6, .6))
				F.part(q.x, q.y, q.z, _folhas(), {"v": Vida._v(F.sorte(-2, 2), F.sorte(.5, 3), F.sorte(-2, 2)), "g": 5.0, "vida": 1.2, "tam": .12})
	else:
		Vida.FA_olhar(m, c.dx, c.dz)
		if not (m.acertou and m.golpe): m.longe = c.dh
		m.sai = m.sai + dt if c.dist > 7 or livre else 0.0
		if m.golpe: Vida.FA_golpear(m, dt, c)
		elif m.sai > 3.5:
			m.desperto = 0
			m.sai = 0.0
			m.yaw = m.alvoYaw
			F.chiado([500, .5, .2, 3])
		elif not livre and m.espera <= 0 and absf(c.dy) < 2.6:
			if c.dh < 1.9: Vida.FA_armar(m, "bocada")
			elif c.dh < 4.6: Vida.FA_armar(m, "chicote")
	Vida.FA_mover(m, dt, 0, c, {"gira": 0.0 if m.golpe and m.acertou else 4.0})
	m.p.x = m.raiz[0] # raiz não sai do lugar
	m.p.z = m.raiz[1]
	m.v.x = 0
	m.v.z = 0
	return true
