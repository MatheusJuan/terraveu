class_name Inimigos
# Porte de src/frentes/70-inimigos-*.js: Sentinela prismática (vigia), Espreitador espectral (vulto), Fragmento vivo (cisma) e Arauto.
# As poses moram em poses.gd. Nada é salvo: hostil não fica no mundo guardado.

const IN_NO_JOGO := ["vigia", "vulto", "cisma", "arauto"]
static var VEU := {"prende": Vector3(.098, .01, .42), "fere": Vector3(.36, .11, 1.25), "saida": Vector3(.9, .68, 1.45), "nucleo": Vector3(1.2, 1.02, 1.5), "luz": Vector3(.42, .1, .8)} # MG_VEU

# ---------- pontes para Vida e Magias ----------
static func _corpo(m, dt, c) -> void: Ve.chama("Vida", "FA_corpo", [m, dt, c.cx, c.cy, c.cz])
static func _mover(m, dt, vel, c, op) -> void: Ve.chama("Vida", "FA_mover", [m, dt, vel, c, op])
static func _passeio(m, chance: float) -> float:
	var v = Ve.chama("Vida", "FA_passeio", [m, chance])
	return v if v != null else 0.0
static func _alcanca(m) -> bool: return Ve.chama("Vida", "FA_alcanca", [m]) != false
static func _olhar(m, dx: float, dz: float) -> void: m.alvoYaw = atan2(-dx, -dz)
static func MG_chao(x: float, z: float, y: float) -> float:
	var h = Ve.chama("Magias", "MG_chao", [x, z, y])
	return h if h != null else floorf(y + .1)
static func MG_fio(a: Vector3, b: Vector3, o: Dictionary) -> void: Ve.chama("Magias", "MG_fio", [a, b, o])
static func MG_anel(p: Vector3, r: float, o: Dictionary) -> void: Ve.chama("Magias", "MG_anel", [p, r, o])
static func MG_grao(p: Vector3, tam: float, o: Dictionary) -> void: Ve.chama("Magias", "MG_grao", [p, tam, o])
static func MG_luz(id: String, p: Vector3, raio: float, cor: Vector3, forca: float) -> void: Ve.chama("Magias", "MG_luz", [id, p, raio, cor, forca])

# ---------- contas comuns ----------
static func IN_peito() -> Vector3: return Vector3(J.j.p[0], J.j.p[1] + J.j.h * .62, J.j.p[2])
# Nada sólido entre a e b? Mato e flor não contam.
static func IN_ve(a: Vector3, b: Vector3) -> bool:
	var d := b - a
	var n := d.length()
	var s := .25
	while s < n:
		if Ve.solido(a.x + d.x * s / n, a.y + d.y * s / n, a.z + d.z * s / n): return false
		s += .25
	return true
# Há presa? Agachado, ela só é vista de perto; quem já acordou vê mais longe.
static func IN_presa(m: Dictionary, dist: float, ve: float, larga: float) -> bool: return not J.criativo and J.estado != "morto" and dist < (larga if m.get("desperto") or m.get("bravo") else ve * .5 if J.j.get("agacha") else ve)
static func IN_perto(m: Dictionary, longe := 22.0) -> float: return Ve.trava(1.1 - Ve.hip(m.p[0] - J.j.p[0], m.p[2] - J.j.p[2]) / longe)
# Muda de momento. Pose, golpe e desenho leem m.fz e m.fzT, os segundos nele.
static func IN_fase(m: Dictionary, fz: String) -> void:
	m.fz = fz
	m.fzT = 0.0
# Fim do quadro de quem cuida da própria ia: ritmo, lava e fogo pela fauna, e o sol, que desfaz as criaturas do Véu.
static func IN_corpo(m: Dictionary, dt: float, c: Dictionary) -> void:
	_corpo(m, dt, c)
	if Ve.vive(m): IN_corpoSol(m, dt, c)
static func IN_corpoSol(m: Dictionary, dt: float, c: Dictionary) -> void:
	if J.criativo or Ve.dia() <= .55 or J.m.luz(c.cx, c.cy + 1, c.cz, 0) <= 13: return
	if Ve.rnd() < .5: Ve.part(m.p[0] + Ve.sorte(-.4, .4), m.p[1] + Ve.sorte(m.h), m.p[2] + Ve.sorte(-.4, .4), Ve.ROXO, {"v": Vector3(0, 1.6, 0), "g": 0, "brilho": 1.2, "vida": .8})
	m.vida -= dt * 3
	if m.vida <= 0: Ve.tira(m)
# Quem flutua: desliza rente ao chão, sobe um bloco sem pular e cai devagar. Devolve true se bateu. m.degrau: quanto o desenho ainda precisa subir.
static func IN_desliza(m: Dictionary, dt: float, vx: float, vz: float, freio := 5.0) -> bool:
	var k := 1 - exp(-dt * freio)
	m.v[0] += (vx - m.v[0]) * k
	m.v[2] += (vz - m.v[2]) * k
	m.v[1] = maxf(-9, m.v[1] - 16 * dt)
	var bate := false
	for a in [0, 2]:
		var d: float = m.v[a] * dt
		var p: Vector3 = m.p
		if not Ve.eixo(m, a, d): continue
		p[a] += d
		p[1] += 1.02
		if m.chao and Ve.livre_em(p, m.l, m.h):
			m.p = p
			m.degrau = m.get("degrau", 0.0) + 1.02
		else:
			bate = true
			m.v[a] = 0.0
	m.chao = false
	if Ve.eixo(m, 1, m.v[1] * dt):
		if m.v[1] < 0: m.chao = true
		m.v[1] = 0.0
	m.degrau = m.get("degrau", 0.0) * exp(-dt * 9)
	return bate
# Chão livre para um corpo de meia largura l e altura h perto de (x, z), na altura de y. Devolve o ponto ou null.
static func IN_chao(x: float, z: float, y: float, l: float, h: float):
	for d in [0, 1, -1, 2, -2, -3]:
		var Y: int = floori(y + .1) + d
		var p := Vector3(x, Y + .02, z)
		if Ve.solido(x, Y - 1, z) and Ve.livre_em(p, l, h) and not Blocos.NIVEL[J.m.pegar(floori(x), Y, floori(z))]: return p
	return null
static func IN_vira(m: Dictionary, dx: float, dz: float, dt: float, v: float) -> void:
	m.alvoYaw = atan2(-dx, -dz)
	m.yaw += Ve.voltas(m.alvoYaw - m.yaw) * (1 - exp(-dt * v))
static func _tempo(m: Dictionary, fz: String, dt: float) -> void:
	if not m.get("fz"): m.fz = fz
	m.fzT = m.get("fzT", 0.0) + dt

# ====================== SENTINELA PRISMÁTICA ======================
# Não anda: mira, trava e dispara um feixe reto, o mesmo das magias do Véu. Depois do tiro as pálpebras caem: é a hora de bater.
const IN_OLHO_V := 1.2
static func IN_dirDe(o: Array) -> Vector3: return Vector3(-sin(o[0]) * cos(o[1]), sin(o[1]), -cos(o[0]) * cos(o[1]))
static func IN_giroDe(d: Vector3) -> Array: return [atan2(-d.x, -d.z), atan2(d.y, Ve.hip(d.x, d.z))]
# O feixe nasce atrás da cabeça: assim o disco da magia fica em volta do aro de pedra. Com parede ali, nasce na lente.
static func IN_lente(m: Dictionary) -> Vector3:
	var d := IN_dirDe(m.olha)
	var o: Vector3 = m.p + Vector3(0, IN_OLHO_V, 0)
	var tras := o - d * .62
	return o + d * .4 if Ve.solido(tras.x, tras.y, tras.z) else tras
static func IN_iaVigia(m: Dictionary, dt: float, c: Dictionary) -> bool:
	_tempo(m, "dorme", dt)
	if not m.get("olha"): m.olha = [m.yaw, 0.0]
	m.v = Vector3(0, maxf(-40, m.v[1] - 26 * dt), 0) # cravada: golpe nenhum a empurra
	m.chao = false
	if Ve.eixo(m, 1, m.v[1] * dt):
		if m.v[1] < 0: m.chao = true
		m.v[1] = 0.0
	var olho: Vector3 = m.p + Vector3(0, IN_OLHO_V, 0)
	var alvo := IN_peito()
	var presa := IN_presa(m, c.dist, 17, 22)
	var ve := presa and IN_ve(olho, alvo)
	if m.fz == "dorme":
		m.desperto = false
		m.olha[1] *= 1 - minf(1, dt * 2)
		m.olha[0] += sin(m.fase * .5) * dt * .25
		if ve:
			m.desperto = true
			IN_fase(m, "desperta")
			Ve.efeito("lascado", IN_perto(m))
	elif m.fz == "desperta":
		var g := IN_giroDe(alvo - olho)
		var k := 1 - exp(-dt * 5)
		m.olha = [m.olha[0] + Ve.voltas(g[0] - m.olha[0]) * k, m.olha[1] + (g[1] - m.olha[1]) * k]
		if not presa or m.fzT > 6: IN_fase(m, "dorme")
		elif ve and m.fzT > .6: IN_mira(m)
	elif m.get("mg"):
		m.olha = IN_giroDe(m.mg.dir)
		if not J.criativo and J.estado == "morto": Ve.chama("Magias", "MG_encerra", [m.mg])
	elif m.fz == "esfria" and m.fzT > 1.7: IN_fase(m, "desperta" if presa else "dorme")
	IN_corpo(m, dt, c)
	m.anda = 0.0
	return true
static func IN_mira(m: Dictionary) -> void:
	IN_fase(m, "mira")
	m.mg = Ve.chama("Magias", "MG_lanca", ["feixe", IN_lente(m), {"dono": m, "dir": IN_dirDe(m.olha), "r": .5, "alcance": 22.6, "segue": 1.9, "dano": m.d.dano, "golpe": .5, "fim": .45, "aviso": [["nasce", .3], ["alinha", 1.05], ["trava", .7]], "mira": IN_peito, "onde": func(): return IN_lente(m), "motivo": "foi atravessado por %s" % m.d.um, "aoMudar": func(f, _mg = null): IN_mudaFeixe(m, f)}])
	if m.mg == null: IN_fase(m, "esfria")
static func IN_mudaFeixe(m: Dictionary, f: String) -> void:
	if f == "trava": IN_fase(m, "trava")
	elif f == "golpe":
		IN_fase(m, "dispara")
		m.bote = 1.0
	elif f == "fim":
		m.mg = null
		IN_fase(m, "esfria")

# ====================== ESPREITADOR ESPECTRAL ======================
# Ronda, fecha-se num rasgo do Véu, e outro se abre onde ele vai sair, quase sempre nas costas de quem ele caça. O rasgo que se abre é o aviso.
const IN_VULTO_T := {"ronda": 2.0, "some": .45, "brilho": 1.0, "surge": .4, "arma": .4, "golpe": .25, "recua": 1.2, "atordoa": 1.6}
# Quanto do corpo já passou pelo rasgo: 1 inteiro, 0 sumido.
static func IN_inteiro(m: Dictionary) -> float:
	var T: float = m.get("fzT", 0.0)
	match m.get("fz"):
		"some": return 1 - Ve.suave(.05, 1, T / IN_VULTO_T.some)
		"brilho": return 0
		"surge": return Ve.suave(0, .8, T / IN_VULTO_T.surge)
	return 1
# Onde sair: nas costas de quem ele caça, ou no lado livre mais perto delas. Sem lugar, volta de onde sumiu.
static func IN_saida(m: Dictionary) -> Vector3:
	var j: Dictionary = J.j
	for d in [2.2, 2.9]:
		for o in [0, .5, -.5, 1, -1, 1.7, -1.7, 2.5, -2.5]:
			var a: float = j.yaw + o
			var p = IN_chao(j.p[0] + sin(a) * d, j.p[2] + cos(a) * d, j.p[1], m.d.l, m.d.h)
			if p != null and absf(p.y - j.p[1]) < 1.6 and IN_ve(p + Vector3(0, 1, 0), IN_peito()): return p
	return m.p
static func IN_iaVulto(m: Dictionary, dt: float, c: Dictionary) -> bool:
	_tempo(m, "ronda", dt)
	var presa := IN_presa(m, c.dist, 16, 26)
	var fim: float = IN_VULTO_T[m.fz]
	var passou: bool = m.fzT >= fim
	var d: float = c.dh if c.dh else 1.0
	var vx := 0.0
	var vz := 0.0
	if presa: m.desperto = true
	elif m.fz == "ronda": m.desperto = false
	match m.fz:
		"ronda":
			if not presa:
				var v := _passeio(m, .7)
				m.yaw += Ve.voltas(m.alvoYaw - m.yaw) * minf(1, dt * 3)
				vx = -sin(m.yaw) * v
				vz = -cos(m.yaw) * v
				m.fzT = minf(m.fzT, fim * .4)
			else:
				if not m.get("lado"): m.lado = 1 if Ve.rnd() < .5 else -1
				var fora := Ve.trava((d - 6.5) * .5, -1, 1)
				vx = (c.dx / d * fora - c.dz / d * m.lado * .8) * m.d.vel
				vz = (c.dz / d * fora + c.dx / d * m.lado * .8) * m.d.vel
				IN_vira(m, c.dx, c.dz, dt, 6)
				if passou and c.dist < 14:
					IN_fase(m, "some")
					Ve.efeito("espreita", IN_perto(m))
		"some":
			if passou: # sumido, não é alvo de nada
				m.de = m.p
				m.p = IN_saida(m)
				m.v = Vector3.ZERO
				m.degrau = 0.0
				m.oculto = true
				m.l = .01
				m.h = .01
				IN_fase(m, "brilho")
				Ve.efeito("cheio", IN_perto(m))
		"brilho":
			if passou:
				m.oculto = false
				m.l = m.d.l
				m.h = m.d.h
				m.alvoYaw = atan2(-c.dx, -c.dz)
				m.yaw = m.alvoYaw
				IN_fase(m, "surge")
				Ve.efeito("ferramenta", IN_perto(m))
		"surge":
			IN_vira(m, c.dx, c.dz, dt, 8)
			if passou: IN_fase(m, "arma")
		"arma":
			if m.fzT < .12: IN_vira(m, c.dx, c.dz, dt, 8)
			if passou:
				IN_fase(m, "golpe")
				m.bote = 1.0
				Ve.efeito("espada", IN_perto(m))
				var frente: float = (-sin(m.yaw) * c.dx - cos(m.yaw) * c.dz) / d
				if presa and c.dh < 2.7 and absf(c.dy) < 1.7 and frente > .45 and _alcanca(m): Ve.ferir(m.d.dano, "foi ceifado por %s" % m.d.um, c.dx / d * 6, c.dz / d * 6)
		"golpe":
			vx = -sin(m.yaw) * 3
			vz = -cos(m.yaw) * 3
			if passou: IN_fase(m, "recua")
		"recua":
			vx = sin(m.yaw) * 1.6
			vz = cos(m.yaw) * 1.6
			if passou:
				m.lado = -m.lado if m.get("lado") else 1
				IN_fase(m, "ronda")
		_:
			if passou: IN_fase(m, "ronda") # atordoa
	if m.fz != "brilho": IN_desliza(m, dt, vx, vz)
	IN_corpo(m, dt, c)
	return true
# Dentro do rasgo nada o alcança. Surgindo, ele apanha mais e perde o golpe.
static func IN_fereVulto(m: Dictionary, d: float, _kx = 0, _kz = 0) -> float:
	if m.get("fz") == "brilho": return 0
	if m.get("fz") in ["surge", "arma"]:
		IN_fase(m, "atordoa")
		m.v = Vector3(sin(m.yaw) * 4, 2, cos(m.yaw) * 4)
		Ve.efeito("quebrou", .7)
		return d * 1.5
	return d
# O rasgo: uma fenda em pé de beira acesa, um anel no chão e a luz que o denuncia pelas costas.
static func IN_rasgoVulto(m: Dictionary, t: float) -> void:
	var T: float = m.get("fzT", 0.0)
	match m.get("fz"):
		"some": _rasgo(m.p, m.yaw, Ve.suave(0, .5, T / IN_VULTO_T.some), .3, t)
		"brilho":
			_rasgo(m.p, m.yaw, Ve.suave(0, .75, T / IN_VULTO_T.brilho), Ve.suave(.2, 1, T / IN_VULTO_T.brilho), t)
			if m.get("de") != null: _rasgo(m.de, m.yaw, 1 - Ve.suave(0, .3, T / IN_VULTO_T.brilho), 0, t)
		"surge": _rasgo(m.p, m.yaw, 1 - .3 * Ve.suave(.4, 1, T / IN_VULTO_T.surge), 1, t)
		"arma": _rasgo(m.p, m.yaw, .7 * (1 - Ve.suave(0, .8, T / IN_VULTO_T.arma)), .5, t)
static func _rasgo(p: Vector3, yaw: float, k: float, forte: float, t: float) -> void:
	if k < .02: return
	var calmo := Ve.calmo
	var y := MG_chao(p.x, p.z, p.y + .5)
	var a := 1.05 * k
	var meio := y + 1.05
	var treme := 0.0 if calmo else sin(t * 23) * .02 * forte
	for l in [-1, 1]: MG_fio(Vector3(p.x, meio - a, p.z), Vector3(p.x, meio + a, p.z), {"c": Vector3(p.x + cos(yaw) * l * (.16 * k + treme), meio, p.z - sin(yaw) * l * (.16 * k + treme)), "esp": .05, "espB": .05, "cor": VEU.fere, "nucleo": VEU.nucleo, "escuro": .5, "alfa": k, "torto": .1, "fase": 0.0 if calmo else t * 2, "s": l + 3})
	MG_fio(Vector3(p.x, meio - a * .9, p.z), Vector3(p.x, meio + a * .9, p.z), {"esp": .2 * k, "espB": .2 * k, "cor": VEU.prende, "escuro": .95, "alfa": k * .9, "forma": 2, "s": 9})
	MG_anel(Vector3(p.x, y + .06, p.z), .35 + .75 * k, {"larg": .3, "esp": .05, "seg": 18, "cor": VEU.prende, "sinal": VEU.fere, "escuro": .5, "n": 6, "acesos": 6 * forte, "apagado": .7, "giro": 0.0 if calmo else t * 1.2, "alfa": k, "chao": MG_chao, "s": 2})
	MG_luz("in%.1f%.1f" % [p.x, p.z], Vector3(p.x, y + 1.2, p.z), 7, Ve.mescla(VEU.luz, VEU.fere, forte), .35 * k + 1.1 * forte * k)
	if Ve.particulas:
		for i in 8:
			var q := fmod(t * .7 + i / 8.0, 1)
			var g := i * 2.4
			MG_grao(Vector3(p.x + cos(g) * (.9 - q * .7), y + .2 + q * 1.7, p.z + sin(g) * (.9 - q * .7)), .05 * sin(q * PI) * k, {"cor": VEU.fere, "estica": 2})

# ====================== FRAGMENTO VIVO ======================
# Anda devagar e esmaga com os dois punhos. Vencido, cada metade segue sozinha, aos pulos. Só uma vez, e a recompensa é a do inteiro.
const IN_META := {"vida": 7, "l": .3, "h": .8, "vel": 2.7, "dano": 2, "escala": .74}
const IN_GOLPE_C := {"inteiro": {"arma": .8, "volta": 1.1, "r": 1.7, "longe": 1.25, "chega": 2.5}, "meta": {"arma": .5, "volta": .8, "r": 1.0, "longe": 0.0, "chega": 2.6}}
static func _golpeC(m: Dictionary) -> Dictionary: return IN_GOLPE_C.meta if m.get("parte") else IN_GOLPE_C.inteiro
static func IN_alvoCisma(m: Dictionary) -> Vector3:
	if m.get("cai") != null: return m.cai
	var longe: float = _golpeC(m).longe
	return m.p - Vector3(sin(m.yaw), 0, cos(m.yaw)) * longe
static func IN_iaCisma(m: Dictionary, dt: float, c: Dictionary) -> bool:
	_tempo(m, "anda", dt)
	var so: bool = m.get("parte", 0) != 0
	var g := _golpeC(m)
	var presa := IN_presa(m, c.dist, 15, 24)
	var d: float = c.dh if c.dh else 1.0
	m.desperto = presa
	var vel := 0.0
	if m.fz == "nasce":
		if m.fzT > .7 and m.chao: IN_fase(m, "anda")
	elif m.fz == "anda":
		if presa:
			_olhar(m, c.dx, c.dz)
			vel = m.d.vel if d > (.9 if so else 1.3) else 0.0
			if m.espera <= 0 and d < g.chega and absf(c.dy) < 1.8 and m.chao and _alcanca(m):
				IN_fase(m, "arma")
				m.cai = Vector3(J.j.p[0], m.p[1], J.j.p[2]) if so else null
				Ve.efeito("cascudo", IN_perto(m) * (.5 if so else 1.0))
		else: vel = _passeio(m, .6)
	elif m.fz == "arma":
		if m.fzT < g.arma * .45:
			_olhar(m, c.dx, c.dz)
			m.yaw += Ve.voltas(m.alvoYaw - m.yaw) * minf(1, dt * 6)
		if so and not m.get("pulou") and m.fzT > g.arma - .3:
			m.pulou = true
			m.v = Vector3((m.cai.x - m.p[0]) / .42, 5.2, (m.cai.z - m.p[2]) / .42)
			m.chao = false
		if m.fzT >= g.arma:
			IN_fase(m, "volta")
			m.pulou = false
			m.bote = 1.0
			Ve.efeito("pPedra" if so else "baque", IN_perto(m))
			var a := IN_alvoCisma(m)
			if Ve.hip(J.j.p[0] - a.x, J.j.p[2] - a.z) < g.r + J.j.l and absf(c.dy) < 1.5 and _alcanca(m): Ve.ferir(m.d.dano, "foi esmagado por %s" % m.d.um, c.dx / d * 7, c.dz / d * 7)
			for i in 6 if so else 14:
				var q := Ve.sorte(6.28)
				var r := Ve.sorte(g.r)
				Ve.part(a.x + cos(q) * r, a.y + .1, a.z + sin(q) * r, Ve.ROXO, {"v": Vector3(cos(q) * 2, Ve.sorte(1, 3.5), sin(q) * 2), "vida": .6, "tam": .1, "brilho": .5})
	elif m.fzT > g.volta:
		m.cai = null
		m.espera = .5 if so else .7
		IN_fase(m, "anda")
	var vx: float = m.v[0]
	var vz: float = m.v[2]
	_mover(m, dt, vel, c, {"gira": (7.0 if so else 3.5) if m.fz == "anda" else 0.0, "salto": 8.3})
	if m.fz == "arma" and m.get("pulou") or m.fz == "nasce": # no pulo, segue a mira
		m.v[0] = vx
		m.v[2] = vz
	if so and m.fz == "anda" and vel and m.chao and m.v[1] <= 0: m.v[1] = 3.6 # só tem uma perna
	if Ve.vive(m): IN_corpoSol(m, dt, c)
	return true
# As costuras cedem. As metades cabem no limite de hostis do jogo; onde não cabem, viram pó.
static func IN_parteCisma(m: Dictionary) -> void:
	if m.get("parte"): # metade vencida não conta outra vez
		J.j.abates -= 1
		var f = Ve.registrar("cisma")
		if f: f.vencidos -= 1
		return
	var maus := 0
	for o in J.mobs:
		if not is_same(o, m) and o.d.get("mau"): maus += 1
	var vagas := (16 if J.dif == 2 else 10) - maus
	Ve.efeito("quebrou", IN_perto(m))
	var D: Dictionary = Dados.ler("MOB").cisma
	for l in [1, -1].slice(0, maxi(0, vagas)):
		var dx: float = cos(m.yaw) * l
		var dz: float = -sin(m.yaw) * l
		var p: Vector3 = m.p + Vector3(dx * .35, .1, dz * .35)
		var o = Ve.criarMob("cisma", p if Ve.livre_em(p, IN_META.l, IN_META.h) else m.p)
		if o == null: return
		o.merge({"parte": l, "l": IN_META.l, "h": IN_META.h, "vida": float(IN_META.vida), "yaw": m.yaw, "alvoYaw": m.yaw, "v": Vector3(dx * 3.4, 4.6, dz * 3.4), "bravo": true, "desperto": true}, true)
		IN_fase(o, "nasce")
		o.d = Ve.ficha(D, {"xp": 0, "cai": [], "vida": IN_META.vida, "vel": IN_META.vel, "dano": IN_META.dano, "l": IN_META.l, "h": IN_META.h})
# Onde o golpe vai cair: um círculo que enche do contorno ao meio.
static func IN_marcaCisma(m: Dictionary, t: float) -> void:
	if m.get("fz") != "arma": return
	var g := _golpeC(m)
	var k := Ve.trava(m.fzT / g.arma)
	var a := IN_alvoCisma(m)
	var y := MG_chao(a.x, a.z, a.y + .5)
	var p := Vector3(a.x, y + .07, a.z)
	var nasce := Ve.suave(0, .25, k)
	MG_anel(p, g.r, {"larg": .22, "esp": .06, "seg": 22, "cor": Ve.mescla(VEU.prende, VEU.fere, k), "escuro": .5, "prog": nasce, "chao": MG_chao, "s": 3})
	MG_anel(p, maxf(.12, g.r * k), {"larg": .16, "esp": .07, "seg": 18, "cor": Ve.mescla(VEU.fere, VEU.nucleo, Ve.suave(.6, 1, k)), "escuro": .4, "alfa": .5 + .5 * k, "chao": MG_chao, "alto": .1, "s": 5})
	Ve.chama("Magias", "MG_racha", [p, Vector3(1, 0, 0), Vector3(0, 0, 1), .15, g.r * .95, 4 if m.get("parte") else 7, {"cor": VEU.fere, "esp": .03, "alfa": k, "ate": nasce, "s": 7, "chao": MG_chao, "torto": .24, "fase": 0.0 if Ve.calmo else t}])
	MG_luz("ic%.1f%.1f" % [a.x, a.z], Vector3(a.x, y + .8, a.z), g.r + 4, VEU.luz, .3 + .7 * k)

# ====================== ARAUTO ======================
# Fica atrás dos outros. Do cristal do estandarte saem até três fios de luz; quem está ligado bate mais forte, anda mais e apanha menos.
const IN_FIO := {"quantos": 3, "alcance": 12.0, "larga": 16.0, "liga": 1.2, "dano": 1.35, "vel": 1.2, "sofre": .65}
const IN_X_HASTE := .5 # a haste fica à direita do corpo
static func IN_cristal(m: Dictionary) -> Vector3: return m.p + Vector3(cos(m.yaw) * IN_X_HASTE + sin(m.yaw) * .1, 2.3, -sin(m.yaw) * IN_X_HASTE + cos(m.yaw) * .1)
static func _chao2(a: Dictionary, b: Dictionary) -> float: return Ve.hip(a.p[0] - b.p[0], a.p[2] - b.p[2])
static func _do_fio(a: Dictionary, m: Dictionary) -> bool: return a.get("fio") != null and is_same(a.fio.de, m)
# O aliado ganha uma ficha por cima da dele, só enquanto o fio existe. Nada em MOB muda.
static func IN_fortalece(a: Dictionary, m: Dictionary) -> void:
	var D: Dictionary = a.d
	var fere = D.get("aoFerir")
	a.fio = {"de": m, "d": D}
	var muda := {"dano": D.get("dano", 0) * IN_FIO.dano, "vel": D.vel * IN_FIO.vel, "aoFerir": func(o, d, kx, kz):
		var r = fere.call(o, d, kx, kz) if fere else null
		return (r if r != null else d) * IN_FIO.sofre}
	if D.get("golpes"):
		muda.golpes = {}
		for k in D.golpes: muda.golpes[k] = Ve.ficha(D.golpes[k], {"dano": D.golpes[k].dano * IN_FIO.dano})
	a.d = Ve.ficha(D, muda)
static func IN_enfraquece(a: Dictionary) -> void:
	if a.get("fio"):
		a.d = a.fio.d
		a.fio = null
static func IN_corta(m: Dictionary) -> void:
	for f in m.get("fios", []): IN_enfraquece(f.a)
	m.fios = []
static func IN_podeLigar(m: Dictionary, o: Dictionary) -> bool:
	if is_same(o, m) or not o.d.get("mau") or o.d.get("chefe") or o.get("de") != null or o.get("fio") or o.get("oculto") or o.t == "arauto" or not Dados.ler("MOB").has(o.t): return false
	for f in m.fios:
		if is_same(f.a, o): return false
	return _chao2(o, m) < IN_FIO.alcance and absf(o.p[1] - m.p[1]) < 5 and IN_ve(IN_cristal(m), o.p + Vector3(0, o.h * .6, 0))
static func IN_fios(m: Dictionary, dt: float) -> void:
	var fica := []
	for f in m.fios:
		var o: Dictionary = f.a
		if not (Ve.vive(o) and _chao2(o, m) < IN_FIO.larga and (not o.get("fio") or is_same(o.fio.de, m))):
			if _do_fio(o, m): IN_enfraquece(o)
			continue
		f.k = minf(1, f.k + dt / IN_FIO.liga)
		if f.k == 1 and not o.get("fio"):
			IN_fortalece(o, m)
			Ve.efeito("cheio", IN_perto(o))
		fica.append(f)
	m.fios = fica
	m.procura = m.get("procura", 0.0) - dt
	if m.procura > 0 or m.fios.size() >= IN_FIO.quantos: return
	m.procura = .5
	var melhor = null
	for o in J.mobs:
		if IN_podeLigar(m, o) and (melhor == null or _chao2(o, m) < _chao2(melhor, m)): melhor = o
	if melhor != null:
		m.fios.append({"a": melhor, "k": 0.0})
		Ve.efeito("solta", IN_perto(m) * .5)
static func IN_iaArauto(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if not m.has("fios"): m.fios = []
	_tempo(m, "guia", dt)
	var presa := IN_presa(m, c.dist, 20, 30)
	var d: float = c.dh if c.dh else 1.0
	m.desperto = presa
	var vx := 0.0
	var vz := 0.0
	if m.fz == "atordoa":
		if m.fzT > 1.8: IN_fase(m, "guia")
	else:
		if presa: IN_fios(m, dt)
		elif m.fios: IN_corta(m)
		if m.fz == "guia":
			if not presa:
				var v := _passeio(m, .5)
				m.yaw += Ve.voltas(m.alvoYaw - m.yaw) * minf(1, dt * 3)
				vx = -sin(m.yaw) * v
				vz = -cos(m.yaw) * v
			else:
				IN_vira(m, c.dx, c.dz, dt, 5)
				var fora := -1.0 if d < 9 else 1.0 if d > 13 else 0.0 # longe, mas à vista
				var gx: float = c.dx / d * fora
				var gz: float = c.dz / d * fora
				if m.fios: # e com os aliados no meio do caminho
					var ax := 0.0
					var az := 0.0
					for f in m.fios:
						ax += f.a.p[0] / m.fios.size()
						az += f.a.p[2] / m.fios.size()
					ax -= J.j.p[0]
					az -= J.j.p[2]
					var n := Ve.hip(ax, az)
					var l: float = (-c.dx * az + c.dz * ax) / d / (n if n else 1.0)
					gx += -c.dz / d * Ve.trava(l * 3, -.8, .8)
					gz += c.dx / d * Ve.trava(l * 3, -.8, .8)
				vx = gx * m.d.vel
				vz = gz * m.d.vel
				if d < 2.8 and m.espera <= 0 and absf(c.dy) < 1.6:
					IN_fase(m, "sopra")
					Ve.efeito("ventila", IN_perto(m))
		elif m.fz == "sopra":
			IN_vira(m, c.dx, c.dz, dt, 5)
			if m.fzT > .75:
				IN_fase(m, "soprou")
				m.espera = 2.6
				m.bote = 1.0
				Ve.efeito("investida", IN_perto(m))
				if presa and d < 3.4 and absf(c.dy) < 1.8 and _alcanca(m): Ve.ferir(m.d.dano, "foi varrido pela voz de %s" % m.d.um, c.dx / d * 13, c.dz / d * 13)
		elif m.fzT > .5: IN_fase(m, "guia")
	if IN_desliza(m, dt, vx, vz) and presa and m.fz == "guia": m.procura = minf(m.get("procura", 0.0), .1)
	IN_corpo(m, dt, c)
	if not Ve.vive(m): IN_corta(m)
	return true
static func IN_fereArauto(m: Dictionary, d: float, _kx = 0, _kz = 0) -> float:
	if m.get("fios"): Ve.efeito("quebrou", .8)
	IN_corta(m)
	IN_fase(m, "atordoa")
	return d
# Fio: nasce no cristal, chega ao aliado e pulsa na direção dele. Quem já está forte leva um anel nos pés.
static func IN_desenhaFios(m: Dictionary, t: float) -> void:
	var calmo := Ve.calmo
	var o := IN_cristal(m)
	var fios: Array = m.get("fios", [])
	for i in fios.size():
		var a: Dictionary = fios[i].a
		var q: Vector3 = a.p + Vector3(0, a.h * .6, 0)
		var forte := _do_fio(a, m)
		var meio := (o + q) / 2 + Vector3(0, .7 + (0.0 if calmo else sin(t * 1.6 + i * 2) * .15), 0)
		var cor: Vector3 = VEU.fere if forte else VEU.prende
		MG_fio(o, q, {"c": meio, "esp": .06 if forte else .035, "cor": cor, "nucleo": VEU.nucleo if forte else cor, "escuro": .3, "ate": fios[i].k, "forma": 1 if forte else 0, "s": i + 2})
		MG_fio(o, q, {"c": meio, "esp": .03, "cor": VEU.prende, "ate": fios[i].k, "torto": .22, "alfa": .8, "fase": 0.0 if calmo else t * 3, "s": i + 11})
		if not forte: continue
		var y := MG_chao(a.p[0], a.p[2], a.p[1] + .4)
		MG_anel(Vector3(a.p[0], y + .07, a.p[2]), a.l + .4, {"larg": .24, "esp": .05, "seg": 20, "cor": VEU.fere, "sinal": VEU.nucleo, "escuro": .5, "n": 6, "giro": 0.0 if calmo else t * 1.4, "chao": MG_chao, "s": i})
		MG_luz("ia%d%.0f" % [i, m.fase], q, 4, VEU.luz, .5)
		if Ve.particulas:
			for k in 3:
				var u := fmod((.3 if calmo else t * .9) + k / 3.0, 1)
				var w := 1 - u
				MG_grao(o * w * w + meio * 2 * w * u + q * u * u, .1, {"cor": VEU.nucleo})
	if fios: MG_luz("ib%.0f" % m.fase, o, 5, VEU.luz, .7)
	if m.get("fz") == "sopra":
		var k := Ve.trava(m.fzT / .75)
		var y := MG_chao(m.p[0], m.p[2], m.p[1] + .4)
		MG_anel(Vector3(m.p[0], y + .08, m.p[2]), 3.4, {"larg": .3, "esp": .055, "seg": 28, "cor": VEU.prende, "escuro": .5, "prog": Ve.suave(0, .3, k), "chao": MG_chao, "s": 4})
		MG_anel(Vector3(m.p[0], y + .1, m.p[2]), maxf(.2, 3.4 * k), {"larg": .2, "esp": .06, "seg": 24, "cor": VEU.fere, "escuro": .4, "chao": MG_chao, "s": 6})

# ====================== ENCAIXE NO JOGO ======================
static func tick(_dt: float) -> void: # o Arauto pode sair do mundo sem passar por aoMorrer: longe demais, sol ou lava
	for a in J.mobs:
		if a.get("fio") and not Ve.vive(a.fio.de): IN_enfraquece(a)
static func desenhar(t: float) -> void:
	for m in J.mobs:
		if not PosesVeu.POSES.has(m.t): continue
		PosesVeu.desenha(m, t)
		var traca = m.d.get("traca")
		if traca: traca.call(m, t)
static func liga() -> void:
	var MOB: Dictionary = Dados.ler("MOB")
	MOB.vigia.merge({"ia": IN_iaVigia, "nasce": func(l): return (.35 if l.caverna else .25) if l.escuro else 0}, true)
	MOB.vulto.merge({"ia": IN_iaVulto, "aoFerir": IN_fereVulto, "traca": IN_rasgoVulto, "nasce": func(l): return (.2 if l.caverna else .4) if l.escuro else 0}, true)
	MOB.cisma.merge({"ia": IN_iaCisma, "aoMorrer": IN_parteCisma, "traca": IN_marcaCisma, "nasce": func(l): return (.5 if l.caverna else .15) if l.escuro else 0}, true)
	MOB.arauto.merge({"ia": IN_iaArauto, "aoFerir": IN_fereArauto, "aoMorrer": IN_corta, "traca": IN_desenhaFios, "nasce": func(l): return (.15 if l.caverna else .12) if l.escuro else 0}, true)
	for k in IN_NO_JOGO: MOB[k].desenha = true
	Frentes.nova({"nome": "inimigos", "tick": tick, "desenhar": desenhar})
