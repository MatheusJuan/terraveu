class_name VidaBiomas
# As oito dos biomas: porte da IA de src/frentes/50-biomas-a a z, na mesma ordem de contas e de sorteios.

const F = preload("res://vida/fora.gd")
const MAR := 36
static var B: Dictionary
static var NASCEM := [] # [nome, tenta(vagas)]: quem vive na água, no teto ou só dentro do salão

static func liga() -> void:
	B = Blocos.num
	NASCEM = [["eremita", _nasce_eremita], ["morcego", _nasce_morcego], ["sanguessuga", _nasce_sanguessuga], ["serpente", _nasce_serpente]]
	Vida.registrar_mob("ra", {"ia": BI_iaRa, "campos": {"canta": 0.0, "pulo": null, "acha": 0.0, "poca": null, "coro": null, "sobe": 0.0, "boia": false, "vai": null, "molho": null, "prepara": 0.0, "pulou": false}, "nasce": func(l): return 3.0 if BI_naBeira(l) else 0.0})
	Vida.registrar_mob("salamandra", {"ia": BI_iaSalamandra, "campos": {"apaga": 0.0, "achata": 0.0, "sobe": 0.0, "boia": false, "acha": 0.0, "lava": null, "zig": 1, "banho": null, "troca": 0.0, "quer": 0.0, "vai": null},
		"nasce": func(l): return 2.0 if BI_chaoNatural(l) and BI_ehVulcao(J.g.coluna(l.x, l.z)) and _pedra_de_vulcao(l.base) else 0.0})
	Vida.registrar_mob("eremita", {"ia": BI_iaEremita, "campos": {"espia": 0.0, "fecha": 0.0, "quieto": 0.0}, "aoFerir": func(m, d, _x, _z): return d * .25 if m.fecha > 0 and not m.espia > 0 else d, "nasce": func(l): return 2.6 if VidaFauna.FA_naGruta(l.x, l.y, l.z) else 0.0})
	Vida.registrar_mob("peixelume", {"ia": BI_iaPeixelume, "campos": {"fora": 0.0}})
	Vida.registrar_mob("morcego", {"ia": BI_iaMorcego, "campos": {"susto": 0.0, "dorme": false, "volta": null, "risco": null, "perdido": 0.0}})
	Vida.registrar_mob("sanguessuga", {"ia": BI_iaSanguessuga, "campos": {"nadando": false, "farta": 0.0, "cheia": 0.0, "presa": 0.0, "seca": 0.0, "gole": 0.0, "risco": null, "saltou": false, "poca": null, "rumo": 0.0}, "golpes": {"bote": {"efeito": _gruda}}})
	Vida.registrar_mob("golem", {"ia": BI_iaGolem, "campos": {"dorme": true, "acorda": 0.0, "vez": 0, "parado": 0.0, "pisou": 0}, "aoFerir": _golem_ferido, "golpes": {"pancada": {"solta": func(m, _x, _z, _h): BI_pancada(m)}},
		"nasce": func(l): return (.5 if F.noite() > .4 else .3) if BI_chaoNatural(l) and l.ceu > 8 and BI_ehVulcao(J.g.coluna(l.x, l.z)) and _pedra_de_vulcao(l.base) else 0.0})
	Vida.registrar_mob("serpente", {"ia": BI_iaSerpente, "campos": {"trilha": null, "fora": 0.0, "botes": 0, "indo": 0.0, "ronda": 0.0, "pressa": null, "lado": null, "giro": null, "risco": null, "canto": null}})

# ---------- lugar ----------
static func BI_ehBrejo(c: Dictionary) -> bool: return c.bio == 5 and c.get("pesos") and not c.get("mar") and not c.get("frio") and c.pesos[1] > .5
static func BI_ehPantano(c: Dictionary) -> bool: return c.bio == 6
# A cratera e a subida ficam para a Fênix.
static func BI_ehVulcao(c: Dictionary) -> bool: return c.bio == 7 and not c.get("lava") and c.vul > .42
static func BI_chaoNatural(l: Dictionary) -> bool: return l.fundo >= -1 and l.fundo <= 1
static func _pedra_de_vulcao(id: int) -> bool: return id == B.escoria or id == B.cinza or id == B.basalto
# Algum ponto em volta, a até r blocos, que sirva. Anéis de dois em dois, do mais perto para o mais longe.
static func BI_perto(x: float, z: float, r: int, f: Callable) -> bool:
	for q in range(0, r + 1, 2):
		for i in (8 if q else 1):
			if f.call(floori(x + cos(i * .7854) * q + .5), floori(z + sin(i * .7854) * q + .5)): return true
	return false
# Beira de verdade: chão seco com água de brejo ou lodo a até quatro blocos. O sumidouro é das Lúmias.
static func BI_naBeira(l: Dictionary) -> bool:
	var c: Dictionary = J.g.coluna(l.x, l.z)
	if Blocos.NIVEL[Vida.bl(l.x, l.y - 1, l.z)] or J.g.sumidouro(l.x, l.z): return false
	if BI_ehPantano(c): return BI_perto(l.x, l.z, 4, func(x, z): return Vida.bl(x, J.g.coluna(x, z).h, z) == B.lodo_toxico)
	return BI_perto(l.x, l.z, 4, func(x, z): return Blocos.NIVEL[Vida.bl(x, MAR, z)] and BI_ehBrejo(J.g.coluna(x, z)))
# A superfície do líquido na coluna, perto da altura y: o y do ar logo acima dela, ou null.
static func BI_tona(p: Vector3, tab: PackedByteArray):
	var x := floori(p.x)
	var z := floori(p.z)
	var q := floori(p.y) + 3
	var fim := q - 7
	while q > fim and not tab[Vida.bl(x, q, z)]: q -= 1
	return q + 1 if tab[Vida.bl(x, q, z)] and not tab[Vida.bl(x, q + 1, z)] else null
# O corpo está dentro do líquido? O nada do jogo mede 30 cm acima do pé, bem na linha em que quem boia fica, e piscaria.
static func BI_molhado(m: Dictionary, tab: PackedByteArray) -> bool: return tab[Vida.bl(floori(m.p.x), floori(m.p.y + .05), floori(m.p.z))] > 0
static func BI_naAgua(x: float, y: float, z: float) -> bool: return Blocos.NIVEL[Vida.bl(floori(x), floori(y), floori(z))] > 0

# ---------- movimento ----------
# Voo e queda livres: anda o que a velocidade manda e diz onde encostou, um bit por eixo.
static func BI_andar(m: Dictionary, dt: float) -> int:
	var topou := 0
	var cai: float = m.v.y
	for i in [0, 2, 1]:
		if Vida.eixo(m, i, m.v[i] * dt):
			topou |= 1 << i
			m.v[i] = 0
	m.chao = topou & 2 and cai < 0
	return topou
static func BI_virar(m: Dictionary, dt: float, gira: float) -> void: m.yaw += Vida.voltas(m.alvoYaw - m.yaw) * minf(1, dt * gira)
# Boia com o corpo a tanto da superfície e nada para onde está virado. Encostou no barranco: quem quer sair ganha impulso para subir. Devolve true se topou.
static func BI_boiar(m: Dictionary, dt: float, tona: float, vel: float, fundo: float, sai: bool, gira := 5.0) -> bool:
	BI_virar(m, dt, gira)
	var k := minf(1, dt * 3)
	var sx := -sin(m.yaw)
	var sz := -cos(m.yaw)
	m.v.x += (sx * vel - m.v.x) * k
	m.v.z += (sz * vel - m.v.z) * k
	m.v.y += ((tona - fundo - m.p.y) * 5 - m.v.y) * minf(1, dt * 7)
	var topou := BI_andar(m, dt)
	m.chao = true
	if not topou & 5: return false
	if sai:
		m.sobe = .45
		m.boia = false
		m.chao = false
		m.v = Vector3(sx * 2.4, 8.6 if Vida.solido(floori(m.p.x + sx * .8), floori(tona) + 1, floori(m.p.z + sz * .8)) else 6.6, sz * 2.4)
		m.vai = [sx * 2.4, sz * 2.4]
	return true
# Quem não teme fogo nem lava: as contas da fauna rodam como sempre, com as fagulhas, e a vida volta ao que era.
static func _ileso_mover(m: Dictionary, dt: float, vel: float, c: Dictionary, o: Dictionary) -> void:
	var v: float = m.vida
	m.vida = 99.0
	Vida.FA_mover(m, dt, vel, c, o)
	m.vida = v
	m.fogo = 0.0
# Nado de verdade, nas três direções: antes de andar confere se o próximo ponto ainda serve. Devolve true se bateu num limite.
static func BI_nadar(m: Dictionary, dt: float, quer: Vector3, ganho := 3.0, gira := 4.0, folga := .5, pode := BI_naAgua) -> bool:
	m.v += (quer - m.v) * minf(1, dt * ganho)
	var limite := false
	if Vida.hip(m.v.x, m.v.z) > .2: m.alvoYaw = atan2(-m.v.x, -m.v.z)
	BI_virar(m, dt, gira)
	for i in [0, 2]:
		var q: Vector3 = m.p
		q[i] += signf(m.v[i]) * folga + m.v[i] * dt
		if not pode.call(q.x, q.y, q.z):
			m.v[i] = 0
			limite = true
	if m.v.y > 0 and not BI_naAgua(m.p.x, m.p.y + m.h * .7 + m.v.y * dt, m.p.z): m.v.y = 0
	var t := BI_andar(m, dt)
	m.chao = false
	return limite or t & 5 != 0

# ---------- Rã-lanterna ----------
static func BI_poca(m: Dictionary):
	var melhor = null
	for i in 14:
		var a := F.sorte(6.28)
		var d := F.sorte(1, 9)
		var x: float = m.p.x + cos(a) * d
		var z: float = m.p.z + sin(a) * d
		var y = BI_tona(Vector3(x, m.p.y, z), Blocos.NIVEL)
		if y != null and BI_ehBrejo(J.g.coluna(floori(x), floori(z))) and (not melhor or d < melhor[3]): melhor = [x, y, z, d]
	return melhor
static func BI_iaRa(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var perto: bool = c.dist < (1.7 if J.j.get("agacha") else 3.6)
	var susto: bool = m.medo > 0 or perto
	if perto and not m.medo > 0: m.medo = 1.8
	if susto: m.pulo = minf(m.pulo if m.pulo != null else 0.0, .3)
	m.canta = 0.0 if susto else maxf(0, m.canta - dt)
	m.pulo = (m.pulo if m.pulo != null else F.sorte(.6, 2.5)) - dt
	m.acha -= dt
	if m.acha <= 0:
		m.acha = F.sorte(1.5, 3)
		m.poca = BI_poca(m)
	# Uma começa e as vizinhas respondem. De dia o coro é raro.
	if not susto:
		m.coro = (m.coro if m.coro != null else F.sorte(2, 9)) - dt
		if m.coro <= 0:
			m.coro = F.sorte(4, 9) if F.noite() > .4 else F.sorte(12, 26)
			m.canta = F.sorte(1.4, 2.4)
			if c.dist < 26: F.efeito("ra", .8 * (1 - c.dist / 28))
			for o in J.mobs:
				if o.t == "ra" and not is_same(o, m) and not o.canta > 0 and o.coro != null and o.coro > .9 and Vida.hip(o.p.x - m.p.x, o.p.z - m.p.z) < 13: o.coro = F.sorte(.35, .9)
	m.sobe -= dt
	var tona = BI_tona(m.p, Blocos.NIVEL) if BI_molhado(m, Blocos.NIVEL) and not m.sobe > 0 else null
	m.boia = tona != null
	if m.boia: # na água só os olhos e o lombo ficam de fora; depois de um tempo, volta para a beira
		m.vai = null
		m.molho = (m.molho if m.molho != null else F.sorte(4, 10)) - dt
		m.busca -= dt
		if m.busca <= 0:
			m.busca = .7
			m.margem = Vida.acharMargem(m)
		var vel := .35
		if susto:
			vel = 2.4
			m.alvoYaw = atan2(c.dx, c.dz)
		elif m.molho <= 0 and m.margem:
			vel = 1.3
			m.alvoYaw = atan2(m.p.x - m.margem[0], m.p.z - m.margem[1])
		elif m.pensa <= 0:
			m.pensa = F.sorte(1.5, 4)
			m.alvoYaw = F.sorte(6.28)
		if BI_boiar(m, dt, tona, vel, .3, susto or m.molho <= 0) and m.boia: m.alvoYaw += 2.2
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		return true
	BI_virar(m, dt, 9.0 if m.chao else 2.0)
	if m.chao:
		m.molho = null
		m.vai = null
		m.v.x = 0
		m.v.z = 0
		if m.prepara > 0:
			m.prepara -= dt
			if m.prepara <= 0:
				var f := 5.2 if susto else F.sorte(1.7, 2.7)
				var y := 8.0 if m.barrado else 6.4 if susto else F.sorte(4.4, 5.4)
				m.v = Vector3(-sin(m.yaw) * f, y, -cos(m.yaw) * f)
				m.vai = [m.v.x, m.v.z]
				m.barrado = 0.0
				m.pulo = F.sorte(.05, .16) if susto else F.sorte(1.4, 4.5)
				m.pulou = true
		elif m.pulo <= 0 and not m.canta > 0:
			var foge := atan2(c.dx, c.dz)
			var agua: float = atan2(m.p.x - m.poca[0], m.p.z - m.poca[2]) if m.poca else 0.0
			if susto: m.alvoYaw = agua if m.poca and absf(Vida.voltas(agua - foge)) < 1.9 else foge + F.sorte(-.5, .5)
			elif m.poca and m.poca[3] > 4: m.alvoYaw = agua + F.sorte(-.5, .5)
			else: m.alvoYaw = m.yaw + F.sorte(-1.6, 1.6)
			if susto and m.barrado: m.alvoYaw += F.sorte(-1.5, 1.5)
			m.prepara = .09 if susto else .2
	var noar: bool = not m.chao or m.pulou
	m.pulou = false
	m.v.y = maxf(-40, m.v.y - 26 * dt)
	if m.vai: # o impulso segue no ar: senão, encostada num degrau, ela pularia reto e não sairia do lugar
		m.v.x = m.vai[0]
		m.v.z = m.vai[1]
	var topou := BI_andar(m, dt)
	if noar and topou & 5:
		m.barrado = 1.0
		if not susto and F.r() < .5: m.alvoYaw += F.sorte(1.4, 2.6)
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true

# ---------- Salamandra de brasa ----------
static func BI_banheira(m: Dictionary):
	var melhor = null
	for i in 16:
		var a := F.sorte(6.28)
		var d := F.sorte(1, 10)
		var x: float = m.p.x + cos(a) * d
		var z: float = m.p.z + sin(a) * d
		var y = BI_tona(Vector3(x, m.p.y, z), Blocos.LAVA)
		if y != null and absf(y - m.p.y) < 3 and (not melhor or d < melhor[3]): melhor = [x, y, z, d]
	return melhor
static func BI_iaSalamandra(m: Dictionary, dt: float, c: Dictionary) -> bool:
	m.apaga = maxf(0, m.apaga - dt)
	m.achata = maxf(0, m.achata - dt)
	m.sobe -= dt
	var agua := BI_molhado(m, Blocos.NIVEL)
	var lava = BI_tona(m.p, Blocos.LAVA) if not agua and BI_molhado(m, Blocos.LAVA) and not m.sobe > 0 else null
	m.boia = lava != null
	if agua: # na água ela se apaga, fica cinzenta e só pensa em sair
		if not m.apaga > 11:
			if not m.apaga and c.dist < 20: F.efeito("apaga", .5)
			for i in 6:
				var q := Vida._v(m.p.x + F.sorte(-.3, .3), m.p.y + .3, m.p.z + F.sorte(-.3, .3))
				F.part(q.x, q.y, q.z, [.7, .7, .74], {"v": Vector3(0, 1.4, 0), "g": 0.0, "vida": 1.0, "tam": .14})
		m.apaga = 12.0
		m.medo = 1.0
		m.busca -= dt
		if m.busca <= 0:
			m.busca = .8
			m.margem = Vida.acharMargem(m)
	m.acha -= dt
	if m.acha <= 0:
		m.acha = F.sorte(2, 4)
		m.lava = BI_banheira(m)
	if c.dist < (1.6 if J.j.get("agacha") else 3.4) and not m.medo > 0 and not m.boia:
		m.medo = 2.6
		m.achata = .32
		m.zig = 1
	if m.boia: # só o lombo e as guelras de fora
		var v: float = m.vida
		m.vida = 99.0
		m.banho = (m.banho if m.banho != null else F.sorte(5, 11)) - dt
		m.apaga = 0.0
		m.busca -= dt
		if m.busca <= 0:
			m.busca = .8
			m.margem = Vida.acharMargem(m)
		var sai: bool = m.banho <= 0 and m.margem and c.dist > 5
		if sai: m.alvoYaw = atan2(m.p.x - m.margem[0], m.p.z - m.margem[1])
		elif m.pensa <= 0:
			m.pensa = F.sorte(2, 5)
			m.alvoYaw = F.sorte(6.28)
		if BI_boiar(m, dt, lava, 1.2 if sai else .3, .2, sai) and m.boia: m.alvoYaw += 2.4
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		m.vida = v
		m.fogo = 0.0
		return true
	if m.chao: m.banho = null
	var vel := 0.0
	if m.achata > 0: vel = 0
	elif m.medo > 0: # corre em zigue-zague, para a lava se houver uma do lado certo
		if agua and m.margem: m.alvoYaw = atan2(m.p.x - m.margem[0], m.p.z - m.margem[1]) # na água, a terra mais perto vale mais que fugir de alguém
		else:
			m.troca -= dt
			if m.troca <= 0:
				m.troca = F.sorte(.25, .45)
				m.zig = -m.zig
				var foge := atan2(c.dx, c.dz)
				var casa = atan2(m.p.x - m.lava[0], m.p.z - m.lava[2]) if m.lava else null
				m.alvoYaw = (casa if casa != null and not agua and absf(Vida.voltas(casa - foge)) < 1.8 else foge) + m.zig * .45
		vel = m.d.vel * 2.6
	else:
		if not m.quer and m.lava and F.r() < dt * .05: m.quer = 12.0
		m.quer = maxf(0, m.quer - dt)
		if m.quer and m.lava:
			m.alvoYaw = atan2(m.p.x - m.lava[0], m.p.z - m.lava[2])
			vel = m.d.vel
			if m.lava[3] > .5 and Vida.hip(m.p.x - m.lava[0], m.p.z - m.lava[2]) < .4: m.quer = 0.0
		else: vel = Vida.FA_passeio(m, .5)
	if not m.apaga and F.r() < dt * 1.6: # fagulhas de quem está acesa, poucas
		var q := Vida._v(m.p.x - sin(m.yaw) * .4 + F.sorte(-.2, .2), m.p.y + .38, m.p.z - cos(m.yaw) * .4 + F.sorte(-.2, .2))
		F.part(q.x, q.y, q.z, Vida.COR.brasa, {"v": Vida._v(F.sorte(-.2, .2), .8, F.sorte(-.2, .2)), "g": 0.0, "vida": .7, "tam": .04, "brilho": 1.3})
	if not agua and vel and m.medo <= 0 and Blocos.NIVEL[Vida.bl(floori(m.p.x - sin(m.yaw)), floori(m.p.y - .5), floori(m.p.z - cos(m.yaw)))]:
		vel = 0
		m.alvoYaw += 2.2
		m.pensa = 1.0
	_ileso_mover(m, dt, vel, c, {"gira": 11.0 if m.medo > 0 else 5.0, "borda": 0 if m.quer or m.medo > 0 else 3})
	return true

# ---------- Eremita de cristal ----------
static func BI_iaEremita(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if c.nada: return false
	var perto: bool = c.dist < (1.3 if J.j.get("agacha") else 2.9)
	var quieto := Vida.hip(J.j.v.x, J.j.v.z) < .6
	m.espia = maxf(0, m.espia - dt)
	if perto and not m.fecha > 0 or m.medo > 0:
		if not m.fecha > 0 and c.dist < 16: F.tom([240, 120, .09, .16, "square"])
		m.fecha = maxf(m.fecha, 3.2)
		m.quieto = 0.0
		m.medo = 0.0
	elif m.fecha > 0:
		m.quieto = m.quieto + dt if quieto or c.dist > 6 else 0.0
		if c.dist > 4.6 or m.espia > 0: m.fecha -= dt
		if m.quieto > 1.8 and c.dist > 1.6 and not m.espia > 0: m.espia = 2.6
		if not quieto and c.dist < 4:
			m.espia = 0.0
			m.fecha = maxf(m.fecha, 1.5)
	var vel := 0.0
	if not m.fecha > 0:
		m.espia = 0.0
		vel = Vida.FA_passeio(m, .55) * 1.6
		if vel and not Vida.caminhoSeco(m, m.alvoYaw):
			m.alvoYaw += 1.7
			vel = 0
	Vida.FA_mover(m, dt, vel, c, {"gira": 3.0, "borda": 2})
	return true
# povoar() só tenta de 24 blocos para longe, e o salão mal passa disso: aqui a busca é dentro do salão, no chão.
static func _salao_perto(cristal: bool):
	var j: Dictionary = J.j
	for s in J.g.cavernasPerto(j.p.x, j.p.z):
		if (s.tipo == "cristal" if cristal else s.tipo != "vila") and Vida.hip((j.p.x - s.x) / s.ax, (j.p.z - s.z) / s.az) < 1.5 and j.p.y < s.y + s.alto + 8: return s
	return null
static func _nasce_eremita(vagas: int) -> void:
	if F.r() >= .12: return
	var s = _salao_perto(true)
	if not s or vagas <= 0: return
	for i in 12:
		var a := F.sorte(6.28)
		var d := sqrt(F.r()) * .85
		var x := floori(s.x + cos(a) * s.ax * d)
		var z := floori(s.z + sin(a) * s.az * d)
		if not J.m.chunk(x >> 4, z >> 4): continue
		var y := floori(s.y) + 8
		while y > s.y - 4 and not Vida.solido(x, y - 1, z): y -= 1
		var p := Vector3(x + .5, y + .02, z + .5)
		if Vida.bl(x, y, z) or Vida.bl(x, y + 1, z) or not VidaFauna.FA_naGruta(x, y, z) or p.distance_to(J.j.p) < 16 or not Vida.livreEm(p, .45, 1) or Vida.sobreAgua(p.x, p.y, p.z): continue
		Vida.criarMob("eremita", p)
		return

# ---------- Peixe-lume fora do cardume ----------
# O ovo do Construtor solta um peixe de verdade na água; em terra ele só pula e se vai.
static func BI_iaPeixelume(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if BI_molhado(m, Blocos.NIVEL):
		J.peixes.append({"p": m.p + Vector3(0, .1, 0), "e": VidaPeixes.especie("lume"), "yaw": m.yaw, "fase": F.sorte(9), "tam": 1.0, "vira": 1.0, "solto": true, "alvo": null})
		Vida.tirar(m)
		return true
	m.fora += dt
	if m.fora > 6:
		Vida.tirar(m)
		return true
	if m.chao and m.pensa <= 0:
		m.pensa = F.sorte(.5, .9)
		m.v = Vida._v(F.sorte(-1.2, 1.2), 3.4, F.sorte(-1.2, 1.2))
		m.alvoYaw = F.sorte(6.28)
	BI_virar(m, dt, 6)
	m.v.y = maxf(-40, m.v.y - 26 * dt)
	BI_andar(m, dt)
	if m.chao:
		m.v.x = 0
		m.v.z = 0
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true

# ---------- Morcego de prisma ----------
static func BI_tetoEm(x: int, y: int, z: int, longe := 40):
	for q in range(y, y + longe):
		if Vida.solido(x, q, z): return q
	return null
static func BI_iaMorcego(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var j: Dictionary = J.j
	if m.dorme: # só acorda com gente perto, pancada ou o grito de outro
		m.oculto = true
		m.chao = true
		m.v = Vector3.ZERO
		var ve: bool = not J.criativo and not Vida.morto() and c.dh < (4.0 if j.get("agacha") else 8.5) and absf(c.dy) < 26
		if ve or m.bravo or m.dor > 0 or not Vida.solido(c.cx, floori(m.p.y + m.h + .15), c.cz):
			m.dorme = false
			m.oculto = false
			m.raiva = 9.0
			m.bravo = false
			m.espera = 1.6
			m.v.y = -1
			if c.dist < 26: F.efeito("morcego", .8)
			for o in J.mobs:
				if o.t == "morcego" and o.dorme and (o.p as Vector3).distance_to(m.p) < 7:
					o.dorme = false
					o.oculto = false
					o.raiva = 9.0
					o.espera = F.sorte(2, 3.6)
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		return true
	m.oculto = false
	var caca := Vida.FA_caca(m, dt, c, 15, 34, 7)
	if m.golpe: # aviso parado no ar, com a linha marcada um pouco antes do fim. Depois risca reto, passa e sobe
		var g: Dictionary = m.d.golpes[m.golpe]
		if m.golpeT < g.arma:
			Vida.FA_voar(m, dt, Vector3(0, .25, 0), c, 6, 9)
			if m.golpeT < g.arma - .24: Vida.FA_olhar(m, c.dx, c.dz)
			if m.golpeT < g.arma - .24 or m.risco == null:
				var q := Vector3(c.dx, c.dy + .9 - m.h * .5, c.dz)
				var n := q.length()
				m.risco = q / (n if n else 1.0) * 11
		elif m.golpeT < g.arma + g.corre:
			if Vida.FA_voar(m, dt, m.risco, c, 14, 12): m.golpeT = g.arma + g.corre
		else: Vida.FA_voar(m, dt, Vector3(-sin(m.yaw) * 3, 3.4, -cos(m.yaw) * 3), c, 3, 3)
		Vida.FA_golpear(m, dt, c)
		return true
	if caca:
		m.volta = (m.volta if m.volta != null else F.sorte(6.28)) + dt * 1.15
		var quer := Vector3(cos(m.volta) * 5.2 + c.dx, 2.9 + sin(m.volta * 2) * .5 + c.dy, sin(m.volta) * 5.2 + c.dz)
		var n := quer.length()
		if n == 0: n = 1
		Vida.FA_voar(m, dt, quer / n * minf(m.d.vel, n * 2), c, 3, 5)
		# Um por vez: os outros esperam rodando.
		if m.espera <= 0 and c.dist < 9 and absf(c.dy) < 5 and Vida.FA_alcanca(m) and not _outro_golpeia(m):
			Vida.FA_armar(m, "rasante")
			if c.dist < 20: F.efeito("morcego", .7)
		return true
	# Perdeu a presa: sobe até o teto e se pendura de novo.
	if BI_tetoEm(floori(m.p.x), floori(m.p.y), floori(m.p.z)) == null:
		Vida.FA_voar(m, dt, Vector3(cos(m.fase * .3) * 2, .6, sin(m.fase * .3) * 2), c)
		m.perdido += dt
		if m.perdido > 14 and c.dist > 20: Vida.tirar(m)
		return true
	m.perdido = 0.0
	m.v = Vector3(m.v.x * .9, 2.6, m.v.z * .9)
	if BI_andar(m, dt) & 2:
		if Vida.solido(floori(m.p.x), floori(m.p.y + m.h + .15), floori(m.p.z)):
			m.dorme = true
			m.chao = true
			m.v = Vector3.ZERO
		else: # encostou só numa quina: vai para o meio do vão e continua subindo
			m.v.x = (floorf(m.p.x) + .5 - m.p.x) * 3
			m.v.z = (floorf(m.p.z) + .5 - m.p.z) * 3
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true
static func _outro_golpeia(m: Dictionary) -> bool:
	for o in J.mobs:
		if o.t == m.t and o.golpe and not is_same(o, m): return true
	return false
# Dois ou três no teto de um salão, longe do jogador e de luz de gente.
static func _nasce_morcego(vagas: int) -> void:
	var s = _salao_perto(false)
	if not s or F.r() > .3: return
	var a := F.sorte(6.28)
	var d := sqrt(F.r()) * .7
	var x0: float = s.x + cos(a) * s.ax * d
	var z0: float = s.z + sin(a) * s.az * d
	for i in mini(vagas, 3 if F.r() < .5 else 2):
		var x := floori(x0 + (F.sorte(-2.5, 2.5) if i else 0.0))
		var z := floori(z0 + (F.sorte(-2.5, 2.5) if i else 0.0))
		if not J.m.chunk(x >> 4, z >> 4): continue
		var y = BI_tetoEm(x, floori(s.y + 6), z, s.alto + 4)
		if not y: continue
		var p := Vector3(x + .5, y - .52, z + .5)
		if y < s.y + 9 or y > s.y + s.alto + 2 or p.distance_to(J.j.p) < 15 or Vida.bl(x, y - 1, z) or Vida.bl(x, y - 2, z) or VidaFauna.FA_luzDeGente(x, y - 3, z): continue
		Vida.criarMob("morcego", p).merge({"dorme": true, "oculto": true, "chao": true}, true)

# ---------- Sanguessuga do brejo ----------
static func _gruda(m: Dictionary) -> void:
	m.presa = 5.2
	m.gole = 1.0
	m.seca = 0.0
	m.golpe = null
static func BI_soltar(m: Dictionary) -> void:
	m.presa = 0.0
	m.golpe = null
	m.espera = 3.0
	m.farta = F.sorte(4, 7)
	m.v = Vector3(sin(J.j.yaw) * -3, 2.5, cos(J.j.yaw) * -3)
static func BI_iaSanguessuga(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var j: Dictionary = J.j
	var NIVEL := Blocos.NIVEL
	var agua := BI_molhado(m, NIVEL)
	var tona = BI_tona(m.p, NIVEL) if agua else null
	m.nadando = agua
	m.farta = maxf(0, m.farta - dt)
	m.cheia = maxf(0, m.cheia - (0.0 if m.presa > 0 else dt * .06))
	if m.presa > 0: # grudada no peito: bebe uma vez por segundo. Bater nela, sair da água por um tempo ou esperar ela encher solta
		m.presa -= dt
		m.seca = 0.0 if NIVEL[Vida.bl(floori(j.p.x), floori(j.p.y + .2), floori(j.p.z))] else m.seca + dt
		var s := sin(j.yaw)
		var k := cos(j.yaw)
		m.p = Vector3(j.p.x - s * .55 + k * .22, j.p.y + .85, j.p.z - k * .55 - s * .22)
		m.v = Vector3.ZERO
		m.alvoYaw = j.yaw + PI
		m.yaw = m.alvoYaw
		m.gole -= dt
		if m.gole <= 0:
			m.gole = 1.0
			var v: float = j.vida
			F.ferir(1, "foi vencido por uma Sanguessuga do brejo")
			if j.vida < v:
				m.vida = minf(m.d.vida, m.vida + 1)
				m.cheia = minf(1, m.cheia + .26)
		if m.dor > 0 or m.presa <= 0 or m.seca > 2.2 or Vida.morto() or J.criativo: BI_soltar(m)
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		return true
	var molhado := NIVEL[Vida.bl(floori(j.p.x), floori(j.p.y + .1), floori(j.p.z))] > 0
	var alcanca: bool = j.get("barco") == null and not m.farta and (molhado or c.dh < 2.6 and absf(c.dy) < 1.8)
	var caca := Vida.FA_caca(m, dt, c, 10, 18, 4) and alcanca
	if m.golpe: # boca para fora d'água e bolhas: é o aviso. Depois salta reto para onde a presa estava
		var g: Dictionary = m.d.golpes[m.golpe]
		if m.golpeT < g.arma:
			if m.golpeT < g.arma - .2: Vida.FA_olhar(m, c.dx, c.dz)
			BI_virar(m, dt, 9)
			m.v = Vector3(m.v.x * .9, (tona - .32 - m.p.y) * 6 if tona != null else m.v.y - 20 * dt, m.v.z * .9)
			BI_andar(m, dt)
			if tona != null and F.r() < dt * 26:
				var q := Vida._v(m.p.x + F.sorte(-.3, .3), tona + .03, m.p.z + F.sorte(-.3, .3))
				F.part(q.x, q.y, q.z, [.85, .95, 1], {"v": Vector3(0, F.sorte(.5, 1.5), 0), "g": 5.0, "vida": .5, "tam": .07, "brilho": .3})
			var n: float = c.dh if c.dh else 1.0
			if m.golpeT < g.arma - .2 or not m.risco: m.risco = [c.dx / n, c.dz / n, clampf(n * 1.9, 3.2, 6.5)]
		else:
			if not m.saltou:
				m.saltou = true
				m.v = Vector3(m.risco[0] * m.risco[2], clampf(c.dy * 2 + 4.4, 3.4, 6.5), m.risco[1] * m.risco[2])
				if c.dist < 18: F.efeito("pescou", .35)
			m.v.y -= (6.0 if BI_molhado(m, NIVEL) and m.golpeT > g.arma + .15 else 15.0) * dt
			BI_andar(m, dt)
		Vida.FA_golpear(m, dt, c)
		if not m.golpe: m.saltou = false
		Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
		return true
	if not agua: # em terra ela se arrasta para a água mais perto
		m.busca -= dt
		if m.busca <= 0:
			m.busca = 1.0
			m.poca = null
			var d := 99.0
			for i in 24:
				var a := F.sorte(6.28)
				var r := F.sorte(1, 12)
				var x: float = m.p.x + cos(a) * r
				var z: float = m.p.z + sin(a) * r
				if r < d and BI_tona(Vector3(x, m.p.y, z), NIVEL) != null:
					d = r
					m.poca = [x, z]
		if m.poca: m.alvoYaw = atan2(m.p.x - m.poca[0], m.p.z - m.poca[1])
		var s := c.duplicate()
		s.nada = false
		Vida.FA_mover(m, dt, .8 if m.poca else 0.0, s, {"gira": 4.0})
		return true
	var quer: Vector3
	if caca:
		var n: float = c.dh if c.dh else 1.0
		var vel: float = m.d.vel if n > 1.9 else -.6
		quer = Vector3(c.dx / n * vel, clampf((minf(tona if tona != null else m.p.y, j.p.y + .8) - .6 - m.p.y) * 2, -1.5, 1.5), c.dz / n * vel)
		if m.espera <= 0 and n < 3.4 and absf(c.dy) < 2.2 and Vida.FA_alcanca(m):
			Vida.FA_armar(m, "bote")
			m.risco = null
			if c.dist < 16: F.efeito("sanguessuga", .7)
	else:
		if m.pensa <= 0:
			m.pensa = F.sorte(2.5, 6)
			m.passeia = F.r() < .6 or m.farta > 0
			m.rumo = atan2(c.dx, c.dz) if m.farta > 0 else F.sorte(6.28)
		var v := .7 + (1.6 if m.farta > 0 else 0.0) if m.passeia else 0.0
		quer = Vector3(-sin(m.rumo) * v, -.8, -cos(m.rumo) * v)
	if BI_nadar(m, dt, quer, 3, 6.0 if caca else 2.5) and not caca:
		m.rumo += 2.1
		m.pensa = maxf(m.pensa, 1)
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true
# No fundo dos brejos, longe da vista. De noite há mais.
static func _nasce_sanguessuga(_vagas: int) -> void:
	if F.r() > (.5 if F.noite() > .4 else .2): return
	var j: Dictionary = J.j
	for i in 5:
		var a := F.sorte(6.28)
		var d := F.sorte(16, 36)
		var x := floori(j.p.x + cos(a) * d)
		var z := floori(j.p.z + sin(a) * d)
		if not J.m.chunk(x >> 4, z >> 4): continue
		var c: Dictionary = J.g.coluna(x, z)
		var y: int = c.h + 1
		if not BI_ehBrejo(c) or c.h > MAR - 2 or not BI_naAgua(x, y, z) or not BI_naAgua(x, y + 1, z) or Vector3(x + .5 - j.p.x, y - j.p.y, z + .5 - j.p.z).length() < 15: continue
		Vida.criarMob("sanguessuga", Vector3(x + .5, y + .05, z + .5))
		return

# ---------- Golem de obsidiana ----------
# A pancada acerta em volta quem está com o pé no chão: pular na hora certa escapa.
static func BI_pancada(m: Dictionary) -> void:
	var j: Dictionary = J.j
	var dx: float = j.p.x - m.p.x
	var dz: float = j.p.z - m.p.z
	var dh := Vida.hip(dx, dz)
	if dh < 26: F.efeito("guardiao", .22 * (1 - dh / 28))
	for i in 26:
		var a := i * .2417
		var r := F.sorte(.8, 3)
		var vy := F.sorte(1.5, 4)
		F.part(m.p.x + cos(a) * r, m.p.y + .15, m.p.z + sin(a) * r, [.3, .24, .3] if i % 3 else Vida.COR.brasa, {"v": Vector3(cos(a) * 2.4, vy, sin(a) * 2.4), "g": 11.0, "vida": .8, "tam": F.sorte(.07, .15), "brilho": 0.0 if i % 3 else 1.2})
	if dh < 3.5 and absf(j.p.y - m.p.y) < 1.3 and (j.chao or j.v.y <= 0 and j.p.y - m.p.y < .2) and Vida.FA_alcanca(m): Vida.FA_acertar(m, m.d.golpes.pancada, dx, dz, dh)
# De frente a obsidiana segura quase metade. Depois da pancada ele fica curvado, com o coração aberto.
static func _golem_ferido(m: Dictionary, d: float, kx: float, kz: float) -> float:
	if m.dorme: return d
	var aberto: bool = m.golpe == "pancada" and m.golpeT > m.d.golpes.pancada.arma
	var k := Vida.hip(kx, kz)
	var costas := -sin(m.yaw) * kx - cos(m.yaw) * kz > .3 * k and k > .1
	return d * 1.35 if aberto or costas else d * .6
static func BI_iaGolem(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var j: Dictionary = J.j
	m.oculto = m.dorme
	if Vida.FA_recolhe(m, c.dist): return true
	if m.dorme: # só um monte de pedra, até alguém chegar perto ou bater
		if not J.criativo and not Vida.morto() and c.dist < (3.0 if j.get("agacha") else 6.5) or m.bravo or m.dor > 0:
			m.dorme = false
			m.acorda = 1.3
			m.raiva = 8.0
			m.bravo = false
			if c.dist < 24: F.efeito("cascudo", .7)
			for i in 10:
				var q := Vida._v(m.p.x + F.sorte(-.6, .6), m.p.y + F.sorte(.4, 1.4), m.p.z + F.sorte(-.6, .6))
				F.part(q.x, q.y, q.z, [.32, .26, .32], {"v": Vida._v(F.sorte(-1, 1), 1.4, F.sorte(-1, 1)), "g": 9.0, "vida": .8, "tam": .1})
		_ileso_mover(m, dt, 0, c, {"gira": 0.0})
		return true
	if m.acorda > 0:
		m.acorda -= dt
		Vida.FA_olhar(m, c.dx, c.dz)
		_ileso_mover(m, dt, 0, c, {"gira": 1.5})
		return true
	if Vida.FA_golpear(m, dt, c):
		var arma: bool = m.golpe and m.golpeT < m.d.golpes[m.golpe].arma - .2
		if arma: Vida.FA_olhar(m, c.dx, c.dz)
		_ileso_mover(m, dt, 0, c, {"gira": 3.0 if arma else 0.0})
		return true
	var caca := Vida.FA_caca(m, dt, c, 13, 22, 6)
	var vel := 0.0
	if caca:
		Vida.FA_olhar(m, c.dx, c.dz)
		if m.espera <= 0 and absf(Vida.voltas(m.alvoYaw - m.yaw)) < .5 and absf(c.dy) < 2.4 and c.dh < 2.6:
			m.vez += 1
			Vida.FA_armar(m, "pancada" if m.vez % 3 == 0 or c.dh < 1.1 else "soco")
			if c.dist < 20: F.efeito("golem", .8)
		else: vel = m.d.vel if c.dh > 2 else 0.0
		m.parado = 0.0
	else:
		vel = Vida.FA_passeio(m, .35) * .8
		m.parado += dt
		if m.parado > 14 and c.dist > 9 and m.chao:
			m.dorme = true
			m.parado = 0.0
	# Não sai da ilha nem sobe na cratera, e não entra na água. Na lava, anda como se fosse poça.
	if vel:
		var x := floori(m.p.x - sin(m.alvoYaw) * 1.3)
		var z := floori(m.p.z - cos(m.alvoYaw) * 1.3)
		var y := floori(m.p.y)
		if not BI_ehVulcao(J.g.coluna(x, z)) or Blocos.NIVEL[Vida.bl(x, y, z)] or Blocos.NIVEL[Vida.bl(x, y - 1, z)] or Blocos.NIVEL[Vida.bl(x, y - 2, z)]:
			vel = 0
			if not caca:
				m.alvoYaw += 2.4
				m.pensa = 1.5
	_ileso_mover(m, dt, vel, c, {"gira": 3.0, "salto": 8.6})
	var passo := floori(VidaDesenho.fase_de(m) * 2)
	if vel and passo != m.pisou:
		m.pisou = passo
		if c.dist < 14: F.tom([58, 38, .16, .16 * (1 - c.dist / 15), "triangle"])
	return true

# ---------- Serpente marinha ----------
# Mar fundo de verdade: nove blocos de água no ponto e em toda a volta. Praia, enseada e lago ficam de fora.
static func BI_fundoAqui(x: float, z: float, f := 8) -> bool:
	var c: Dictionary = J.g.coluna(floori(x), floori(z))
	return c.get("mar") and c.h <= MAR - f
static func BI_marFundo(x: float, z: float, r := 10.0) -> bool:
	for i in 17:
		if not BI_fundoAqui(x + (cos(i * .3927) * r if i else 0.0), z + (sin(i * .3927) * r if i else 0.0), 8 if i else 9): return false
	return true
# Chance por segundo, para quem navega no fundo. De uma à outra passam em média 10, 6 ou 4 minutos.
static var FREQ := {"opcoes": {"rara": 1.0 / 420, "media": 1.0 / 180, "frequente": 1.0 / 60}, "qual": "media", "espera": 0.0}
static func BI_nadando() -> bool: return J.j.get("barco") != null or Blocos.NIVEL[Vida.bl(floori(J.j.p.x), floori(J.j.p.y + .1), floori(J.j.p.z))] > 0
static func _pode_nadar(x: float, y: float, z: float) -> bool: return BI_naAgua(x, y, z) and BI_fundoAqui(x, z)
static func _rastro(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if not m.trilha or (m.p as Vector3).distance_to(m.trilha[0]) > .22:
		m.trilha.push_front(m.p)
		if m.trilha.size() > 60: m.trilha.resize(60)
	Vida.FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return true
static func BI_iaSerpente(m: Dictionary, dt: float, c: Dictionary) -> bool:
	var j: Dictionary = J.j
	var tona := MAR + 1
	if m.trilha == null: m.trilha = []
	if not _pode_nadar(m.p.x, m.p.y, m.p.z): # fora do lugar, pelo ovo do Construtor: se debate um pouco e some
		m.fora += dt
		if m.fora > 5:
			for i in 14:
				var q := Vida._v(m.p.x + F.sorte(-.6, .6), m.p.y + F.sorte(1), m.p.z + F.sorte(-.6, .6))
				F.part(q.x, q.y, q.z, [.6, .85, 1], {"v": Vida._v(F.sorte(-1, 1), 2.4, F.sorte(-1, 1)), "g": 6.0, "vida": .8, "tam": .1})
			Vida.tirar(m)
			return true
		if m.pensa <= 0:
			m.pensa = .8
			m.alvoYaw = F.sorte(6.28)
		var s := c.duplicate()
		s.nada = false
		Vida.FA_mover(m, dt, 0, s, {"gira": 4.0})
		return _rastro(m, dt, c)
	m.fora = 0.0
	var g = m.d.golpes[m.golpe] if m.golpe else null
	var presa: bool = not J.criativo and not Vida.morto() and BI_nadando() and j.p.y < tona + 3 and c.dist < 46 and BI_marFundo(j.p.x, j.p.z, 6)
	m.h = 2.7 if g and m.golpeT < g.arma + g.corre else 1.1
	if g:
		if m.golpeT < g.arma: # para, sobe o pescoço e encara. A linha fica marcada um pouco antes do fim
			if m.golpeT < g.arma - .3: Vida.FA_olhar(m, c.dx, c.dz)
			BI_virar(m, dt, 5)
			m.v = Vector3(m.v.x * .92, (tona - .55 - m.p.y) * 3, m.v.z * .92)
			BI_nadar(m, dt, Vector3(0, (tona - .55 - m.p.y) * 3, 0), 6, 0, .5, _pode_nadar)
			if m.golpeT < g.arma - .3 or not m.risco:
				var n: float = c.dh if c.dh else 1.0
				m.risco = [c.dx / n, c.dz / n]
			if F.r() < dt * 30:
				var q := Vida._v(m.p.x + F.sorte(-.7, .7), tona + .05, m.p.z + F.sorte(-.7, .7))
				F.part(q.x, q.y, q.z, [.85, .95, 1], {"v": Vida._v(F.sorte(-.5, .5), F.sorte(1, 2.6), F.sorte(-.5, .5)), "g": 7.0, "vida": .7, "tam": .1, "brilho": .3})
		elif m.golpeT < g.arma + g.corre:
			m.alvoYaw = atan2(-m.risco[0], -m.risco[1])
			BI_nadar(m, dt, Vector3(m.risco[0] * 12.5, (tona - .6 - m.p.y) * 3, m.risco[1] * 12.5), 9, 8, .8, _pode_nadar)
			if F.r() < dt * 50:
				var q := Vida._v(m.p.x + F.sorte(-.6, .6), tona + .05, m.p.z + F.sorte(-.6, .6))
				F.part(q.x, q.y, q.z, [.85, .95, 1], {"v": Vida._v(F.sorte(-1, 1), F.sorte(1.5, 3.5), F.sorte(-1, 1)), "g": 8.0, "vida": .7, "tam": .12, "brilho": .3})
		else: BI_nadar(m, dt, Vector3(-sin(m.yaw) * 6, -2.6, -cos(m.yaw) * 6), 2.5, 3, .8, _pode_nadar)
		Vida.FA_golpear(m, dt, c)
		if not m.golpe:
			m.botes += 1
			m.ronda = 0.0
			m.pressa = F.sorte(8, 13)
			m.risco = null
		return _rastro(m, dt, c)
	if not presa or m.botes >= 3 or m.vida < m.d.vida * .35 or m.indo: # perdeu a presa, cansou ou apanhou demais: afunda e vai embora
		m.indo += dt
		if presa and m.botes < 3 and m.vida >= m.d.vida * .35 and m.indo < 4: m.indo = 0.0
		var n: float = c.dh if c.dh else 1.0
		if BI_nadar(m, dt, Vector3(-c.dx / n * 5.5, -1.1 if m.p.y > J.g.coluna(c.cx, c.cz).h + 3 else 0.0, -c.dz / n * 5.5), 3, 2.2, .9, _pode_nadar): m.alvoYaw += dt * 5
		if m.indo > 7 and (c.dist > 26 or m.indo > 14): Vida.tirar(m)
		return _rastro(m, dt, c) if Vida.vive(m) else true
	# Ronda em volta, cada vez mais perto, com a barbatana cortando a água.
	m.ronda += dt
	if m.pressa == null: m.pressa = F.sorte(9, 14)
	if m.lado == null: m.lado = 1 if F.r() < .5 else -1
	var raio := lerpf(16, 8.5, F.suave(0, m.pressa, m.ronda))
	m.giro = (m.giro if m.giro != null else atan2(-c.dz, -c.dx)) + m.lado * dt * 5.4 / raio
	var ax: float = j.p.x + cos(m.giro) * raio - m.p.x
	var az: float = j.p.z + sin(m.giro) * raio - m.p.z
	var n := Vida.hip(ax, az)
	if n == 0: n = 1
	var vel := minf(m.d.vel, n * 1.6)
	if BI_nadar(m, dt, Vector3(ax / n * vel, (tona - 1.15 - m.p.y) * 1.4, az / n * vel), 2.4, 3.4, .9, _pode_nadar): m.lado *= -1 if F.r() < dt * 4 else 1
	if c.dist < 30:
		m.canto = (m.canto if m.canto != null else 1.0) - dt
		if m.canto <= 0:
			m.canto = F.sorte(6, 10)
			F.efeito("serpente", .8 * (1 - c.dist / 32))
	if m.ronda > m.pressa and c.dh > 4.5 and c.dh < 11 and absf(c.dy) < 3 and Vida.FA_alcanca(m):
		Vida.FA_armar(m, "bote")
		F.efeito("serpente", 1)
	return _rastro(m, dt, c)
static func _nasce_serpente(_vagas: int) -> void:
	var j: Dictionary = J.j
	FREQ.espera = maxf(0, FREQ.espera - 1)
	if FREQ.espera > 0 or not BI_nadando() or F.r() > FREQ.opcoes[FREQ.qual] * (1.6 if F.noite() > .4 else 1.0) or not BI_marFundo(j.p.x, j.p.z): return
	BI_chamarSerpente()
static func BI_chamarSerpente(perto := 24.0, longe := 36.0):
	var j: Dictionary = J.j
	for i in 20:
		var a := F.sorte(6.28)
		var d := F.sorte(perto, longe)
		var x: float = j.p.x + cos(a) * d
		var z: float = j.p.z + sin(a) * d
		if not J.m.chunk(floori(x) >> 4, floori(z) >> 4) or not BI_marFundo(x, z): continue
		FREQ.espera = 150.0
		var m := Vida.criarMob("serpente", Vector3(x, MAR - 4, z))
		m.alvoYaw = atan2(x - j.p.x, z - j.p.z)
		m.yaw = m.alvoYaw
		m.trilha = range(40).map(func(q): return Vector3(x + sin(m.yaw) * q * .25, MAR - 4, z + cos(m.yaw) * q * .25))
		return m
	return null

# ---------- ligação: src/frentes/50-biomas-z-frente.js ----------
# Uma vez por segundo, quem tem busca própria tenta nascer, com os mesmos limites de povoar().
static func BI_nascer() -> void:
	if J.estado != "jogo" or J.gen < 2: return
	var maus := 0
	var ha := {}
	for m in J.mobs:
		ha[m.t] = ha.get(m.t, 0) + 1
		if m.d.get("mau"): maus += 1
	for q in NASCEM:
		var D: Dictionary = Vida.MOB[q[0]]
		var mau: bool = D.get("mau", false)
		var vagas := mini(D.get("teto", 99) - ha.get(q[0], 0), 99 if not mau else 0 if not J.dif or J.criativo else Vida.limite() - maus)
		if vagas <= 0: continue
		var antes: int = J.mobs.size()
		q[1].call(vagas)
		if mau: maus += J.mobs.size() - antes
static func tick(dt: float) -> void:
	VidaPeixes.BI_cuidarLume(dt)
	J.biEspera = (J.biEspera if J.biEspera != null else 1.0) - dt
	if J.biEspera <= 0:
		J.biEspera = 1.0
		BI_nascer()
