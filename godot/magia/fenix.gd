class_name Fenix
# Porte de src/frentes/60-fenix-b-luta.js e 60-fenix-z.js. Voa em volta da cratera, risca o golpe no chão, ataca e pousa cansada: é no pouso que ela leva dano cheio. Cai uma vez no magma, vira ovo e volta com 40% da vida.
# A decisão mora no chefe (m.ch) e o que já aconteceu com cada cratera, em FX.crateras: 1 caiu e está voltando, 2 já renasceu, 3 vencida. Nada depende da câmera.
const F := preload("res://magia/fora.gd")
const M := preload("res://magia/magias.gd")
const VOLTA := TAU
const FX_VOLTA := .4
const FX_FASES := [1.0, .55]
const FX_VEL := [1.0, 1.1, 1.24]
const FX_DANO := {"mergulho": 8.0, "lasca": 3.0, "sopro": 2.0, "coluna": 5.0}
const FX_CANSA := [4.6, 4.1, 3.6]
const FX_MEIO := 3.43 # do pé ao meio do corpo
const FX_FAIXA := 7.0
const FX_LARGO := 2.3
const FX_LEQUE := .27
const FX_GOLPES := [["mergulho", "rajada"], ["mergulho", "sopro", "rajada", "duplo"], ["colunas", "duplo", "sopro", "rajada"]]
const FX_MUDO := {"acorda": 1, "cai": 1, "brasa": 1, "foge": 1, "morre": 1}
const FX_PLUMA := {"acesa": 45.0, "esfria": 90.0} # Pluma: 45 s sem queimar, nem no magma, e uma queda lenta. Depois esfria
const TERCO := TAU / 3
const POUSOS := [TERCO / 2, TERCO * 1.5, TERCO * 2.5] # do 60-fenix.nucleo.js: ângulos a partir do giro da cratera
const POUSO_R := 14.6
const MAR := 32 # conferido em FX_mar()
const CH_QUASE := .01
static func FX_novo() -> Dictionary: return {"crateras": {}, "pluma": 0.0, "chao": {}, "tiros": [], "colunas": [], "cacos": [], "ovo": {"abre": 0.0, "calor": .3}, "vigia": {"t": 0.0, "l": null, "avisou": false, "sinais": [], "garras": [], "relSinal": 0.0, "ovo": false, "pulso": 0.0, "calmo": false, "outro": false}}
static var FX := FX_novo()

# ---------- o lugar ----------
static func FX_mar() -> int: return F.troca.MAR if F.troca.has("MAR") else MAR
# Arena da luta em volta de um ponto. Cratera sem anel (já havia obra) e ovo chamado longe do vulcão usam o chão que houver.
static func FX_lugar(p: Vector3) -> Dictionary:
	var l = F.crateraEm(p.x, p.z)
	var L: Dictionary
	if l and l.tem: L = {"k": l.k, "x": l.x + .5, "z": l.z + .5, "y": l.y if l.anel else FX_mar() + 40, "ninho": l.y - 1 if l.anel else FX_mar() + 39, "giro": l.giro, "raio": POUSO_R, "solto": false}
	else: L = {"k": "s%d,%d" % [floori(p.x), floori(p.z)], "solto": true, "x": p.x, "z": p.z, "y": floori(p.y), "ninho": floori(p.y), "giro": 0.0, "raio": 12.0}
	L.topo = L.y + (14 if L.solto else 22)
	L.fim = 23.5 if l and l.anel else 31.0
	L.acorda = 6.4 if l and l.anel else 13.0 # sem as línguas de pedra, chegar à beira já basta
	# Pouso em pedra firme: no relevo cru, o ponto certo pode cair num veio de magma, e a recompensa queimaria.
	L.pousos = []
	for a in POUSOS:
		for i in 60:
			var b: float = L.giro + a + (1 if i % 2 else -1) * ceilf((i % 12) / 2.0) * .09
			var r: float = L.raio + [0.0, 1.5, -1.5, 3.0, 4.5][i / 12]
			var x := floorf(L.x + cos(b) * r) + .5
			var z := floorf(L.z + sin(b) * r) + .5
			if i == 59 or FX_firme(L, x, z):
				L.pousos.append({"a": b, "x": x, "z": z, "y": FX_chao(L, x, z)})
				break
	return L
# O que há debaixo do céu naquela coluna, no mundo de verdade: pedra, telhado de alguém ou magma.
static func FX_chao(L: Dictionary, x: float, z: float) -> int:
	var k := Vector2i(floori(x), floori(z))
	var h = FX.chao.get(k)
	if h != null: return h
	var y: int = L.topo
	while y > L.topo - 44:
		var v := F.bloco(k.x, y, k.y)
		if F.solido(v) or F.lava(v) or F.nivel(v): break
		y -= 1
	if F.pronto(k.x >> 4, k.y >> 4): FX.chao[k] = y + 1
	return y + 1
static func FX_firme(L: Dictionary, x: float, z: float) -> bool:
	var y := FX_chao(L, x, z)
	for a in range(-2, 3):
		for b in range(-2, 3):
			var q := FX_chao(L, x + a, z + b)
			if absi(q - y) > 4 or not F.solido(F.bloco(floori(x + a), q - 1, floori(z + b))): return false
	return true
# De src/frentes/60-fenix.nucleo.js. u: para fora, na direção da rampa. v: para o lado dela.
static func naRampa(l: Dictionary, x: float, z: float) -> Array:
	var a: float = l.giro + TERCO / 4
	var X: float = x - l.x
	var Z: float = z - l.z
	return [X * cos(a) + Z * sin(a), Z * cos(a) - X * sin(a)]
static func dentroDaCratera(l: Dictionary, x: float, y: float, z: float) -> bool:
	var r := M.hip(x - l.x, z - l.z)
	var q := naRampa(l, x, z)
	return r < 23.9 and y > l.y - 9 and y < l.y + 21 or q[0] > 0 and r < 48 and absf(q[1]) < 4.5 and absf(y - l.y + maxi(0, floori((q[0] - 19.5) * .8))) < 6
# Três garras de basalto na borda, ao lado dos pousos: a coroa que se vê de longe.
static func chifres(l: Dictionary) -> Array:
	var r := []
	for a in POUSOS:
		for i in 27:
			var k := i / 26.0
			var g: float = l.giro + a + .4 + .26 * k * k
			var R := 20.9 + 2.5 * sin(k * 2.7) - k * k * 1.2
			r.append({"x": l.x + cos(g) * R + .5, "z": l.z + sin(g) * R + .5, "y": l.y - 3 + k * 19, "r": 2.6 * pow(1 - k, .75) + .5})
	return r
# Arena de chefe para os robôs: a cratera inteira e a rampa.
static func FX_arenaEm(x: float, y: float, z: float) -> bool:
	var l = F.crateraEm(x, z)
	return true if l and l.tem and dentroDaCratera(l, x, y, z) else false

# ---------- começo e fim ----------
static func FX_acorda(centro: Vector3, vida = null):
	if F.ch("CH_outro"): return null
	var m := F.criarMob("fenix", centro)
	if vida: m.vida = vida
	return FX_monta(m, centro)
static func FX_monta(m: Dictionary, centro: Vector3) -> Dictionary:
	FX.chao.clear()
	FX.tiros = []
	FX.colunas = []
	var L := FX_lugar(centro)
	var r: int = FX.crateras.get(L.k, 0)
	var volta: float = m.d.vida * FX_VOLTA
	F.CH().m = m
	var giro := atan2(L.x - J.j.p[0], L.z - J.j.p[2])
	m.merge({"l": 0.0, "h": 0.0, "v": Vector3.ZERO, "p": Vector3(L.x, L.ninho - 1.4, L.z), "chao": false, "yaw": giro, "alvoYaw": giro}, true)
	# Quem fechou o jogo entre a queda e a volta reabre com ela saindo do ovo: a vida é a da volta, e não há outra queda para usar.
	if r == 1:
		m.vida = volta
		FX.crateras[L.k] = 2
	elif r == 2: m.vida = minf(m.vida, volta)
	var c := {"lugar": L, "centro": Vector3(L.x, L.y, L.z), "estado": "acorda", "t": 0.0, "antes": 0.0, "fase": 2 if r else 0, "renasceu": r > 0, "vez": 0, "pose": {}, "vel": Vector3.ZERO, "arfa": 0.0, "rola": 0.0, "calor": .4, "alvoCalor": .6, "aberto": false, "pousada": false, "fora": 0.0, "rabo": 0, "frente": 0.0, "fatal": false, "pegou": false,
		"sent": 1 if F.r() < .5 else -1, "ang": 0.0, "golpe": null, "ordem": null, "pouso": L.pousos[0], "voo": null, "soltos": 0, "origem": null, "duplo": 0, "asa": 0.0, "arfaSom": 0.0, "pulso": 0.0, "ferir": _ferir.bind(m)}
	F.ch("CH_chefe", [m, c])
	_pos(c)
	c.partes = []
	for i in [1, 2, 3, 4]: c.partes.append(F.ch("CH_pedaco", [m, i]))
	J.mobs.append_array(c.partes)
	return m
static func _pos(c: Dictionary) -> Vector3: # get pos() do original
	c.pos = Vector3(c.pouso.x, c.pouso.y, c.pouso.z)
	return c.pos
static func FX_fere(m: Dictionary, d: float) -> float:
	var c = m.get("ch")
	if not c: return 0
	if c.fatal or FX_MUDO.has(c.estado):
		if d > 0: F.ch_som("pedra")
		return 0
	if d > 0:
		d *= 1.0 if c.aberto else .5
		m.vida -= d
		m.dor = .16
		var p := Vector3(m.p[0], m.p[1] + FX_MEIO, m.p[2])
		F.ch_som("pedra")
		if c.aberto:
			F.ch_som("carne")
			F.chiado([2600, .2, .3, 2])
		for i in 10 if c.aberto else 4: F.part(p.x + F.sorte(-1.4, 1.4), p.y + F.sorte(-1.6, 1), p.z + F.sorte(-1.4, 1.4), Vector3(.09, .1, .14) if i % 3 else Vector3(3, .9, .15), {"v": Vector3(F.sorte(-3, 3), F.sorte(1, 4), F.sorte(-3, 3)), "vida": .8, "tam": F.sorte(.1, .24), "brilho": 0.0 if i % 3 else 1.0})
	if m.vida > 0: return 0
	m.vida = CH_QUASE
	c.veneno = 0.0
	c.aberto = false
	var L: Dictionary = c.lugar
	if not c.renasceu: # primeira queda: tudo o que importa é decidido agora, para valer mesmo que o jogo feche no meio
		c.renasceu = true
		FX.crateras[L.k] = 1
		FX_estado(c, "cai", {"voo": FX_rumo(m.p, c.vel, Vector3(L.x, L.ninho - 2.6, L.z), Vector3(0, -9, 0), 1.7)})
		FenixCena.FX_som("grito", [1.1, .8])
		F.recado("A Fênix caiu no magma")
		J.mudou = true
		return 0
	c.fatal = true
	if L.solto: FX.crateras.erase(L.k)
	else: FX.crateras[L.k] = 3
	if not c.pousada:
		c.pouso = FX_perto(c, J.j.p)
		_pos(c)
	F.CH().deve = {"t": m.t, "p": c.pos}
	FX_estado(c, "morre", {"voo": null if c.pousada else FX_rumo(m.p, c.vel, c.pos, Vector3(0, -8, 0), 1.3)})
	FenixCena.FX_som("grito", [1.2, .55])
	F.recado("A Fênix de Obsidiana se apagou")
	J.mudou = true
	return 0
static func FX_estado(c: Dictionary, e: String, extra := {}) -> void:
	c.estado = e
	c.t = 0.0
	c.antes = 0.0
	c.pegou = false
	c.merge(extra, true)
# Pouso mais perto de alguém, sem descer em cima dele.
static func FX_perto(c: Dictionary, p) -> Dictionary:
	var melhor = null
	var nota := INF
	for q in c.lugar.pousos:
		var d := M.hip(q.x - p[0], q.z - p[2])
		if d < 3.6: d += 99
		if d < nota:
			nota = d
			melhor = q
	return melhor
# De que lado ela pousa: de frente ou de costas para o lago, o que estiver mais perto de encarar o alvo. Assim as asas abertas ficam ao longo do anel, sem entrar na borda nem no magma.
static func FX_frente(c: Dictionary, p) -> float:
	var L: Dictionary = c.lugar
	var q: Dictionary = c.pouso
	var dentro := atan2(q.x - L.x, q.z - L.z)
	var alvo := atan2(q.x - p[0], q.z - p[2])
	var costas := absf(M.voltas(alvo - dentro)) > PI / 2
	c.rabo = 0 if costas else 1
	var base := dentro + PI if costas else dentro
	return base + M.trava(M.voltas(alvo - base), -.3, .3)
# Machuca e empurra sempre para longe do lago: nenhum golpe joga alguém no magma.
static func FX_dano(L: Dictionary, d: float, motivo: String, forca := 4.0, fogo := 0.0) -> void:
	var j: Dictionary = J.j
	var dx: float = j.p[0] - L.x
	var dz: float = j.p[2] - L.z
	var n := M.hip(dx, dz)
	if n == 0: n = 1
	if J.criativo or J.estado == "morto" or j.inv0 > 0: return
	F.ferir(d, motivo, dx / n * forca, dz / n * forca)
	if fogo: j.fogo = maxf(j.get("fogo") if j.get("fogo") else 0.0, fogo)

# ---------- voo: caminhos em função do tempo ----------
# Curva de um ponto a outro com velocidade certa nas duas pontas. FX_em(voo, t) devolve { p, v }.
static func FX_rumo(a: Vector3, va: Vector3, b: Vector3, vb: Vector3, T: float) -> Dictionary: return {"T": T, "fim": b, "a": a, "va": va, "vb": vb}
static func FX_em(w: Dictionary, t: float) -> Dictionary:
	var T: float = w.T
	var k := M.trava(t / T)
	var q := k * k
	var c := q * k
	return {"p": w.a * (2 * c - 3 * q + 1) + w.va * ((c - 2 * q + k) * T) + w.fim * (3 * q - 2 * c) + w.vb * ((c - q) * T), "v": (w.a * (6 * q - 6 * k) + w.va * ((3 * q - 4 * k + 1) * T) + w.fim * (6 * k - 6 * q) + w.vb * ((3 * q - 2 * k) * T)) / T}
static func FX_vai(m: Dictionary, q: Dictionary, dt: float, olha = null) -> void: # olha: para onde encarar, quando não é para onde voa
	var c: Dictionary = m.ch
	var v: Vector3 = q.v
	var h := M.hip(v.x, v.z)
	var alvo: float = olha if olha != null else atan2(-v.x, -v.z) if h > 1.5 else m.yaw
	var dy := M.voltas(alvo - m.yaw)
	m.p = q.p
	c.vel = v
	m.yaw += M.trava(dy * minf(1, dt * 7), -5 * dt, 5 * dt)
	m.alvoYaw = m.yaw
	c.arfa = M.trava(atan2(v.y, maxf(4, h)), -1.1, .9) if olha == null else M.trava(v.y * .03, -.3, .3)
	c.rola = M.trava(-dy * 1.5, -.85, .85) if olha == null else 0.0
# Persegue um ponto que anda, sem nunca parar no ar.
static func FX_segue(c: Dictionary, p: Vector3, alvo: Vector3, vel: float, dt: float, ganho := 2.6) -> Dictionary:
	var d := alvo - p
	var n := d.length()
	if n == 0: n = 1
	var v: Vector3 = c.vel + (d / n * minf(vel, n * 2.4) - c.vel) * minf(1, dt * ganho)
	return {"p": p + v * dt, "v": v}
# Faixa reta por onde ela passa rente ao chão: sem pilar, borda ou parede no meio. O alvo não precisa estar no centro dela: perto de um pilar, a faixa escorrega para o lado livre.
# Entre as possíveis, a que mais aponta de onde ela vem para o alvo. pe: altura dos pés, para quem subiu num pilar ou numa torre não ficar fora do alcance.
static func FX_faixa(L: Dictionary, px: float, pz: float, de: Vector3, pe := 0.0):
	var rx := px - de.x
	var rz := pz - de.z
	var n := M.hip(rx, rz)
	if n == 0: n = 1
	var base := maxi(FX_chao(L, px, pz), floori(pe + .1))
	var melhor = null
	for i in 16:
		var a := i * VOLTA / 16
		var dx := cos(a)
		var dz := sin(a)
		for o in [0.0, 2.5, -2.5, 5.0, -5.0, 6.5, -6.5]:
			var alto := base
			var ok := true
			for s in range(-7, 8):
				for w in [-1.5, 0.0, 1.5]:
					var y := FX_chao(L, px + dx * (s + o) - dz * w, pz + dz * (s + o) + dx * w)
					if y > base + 2.2:
						ok = false
						break
					alto = maxi(alto, y)
				if not ok: break
			if not ok: continue
			var nota: float = (dx * rx + dz * rz) / n - (alto - base) * .15 - absf(o) * .06
			if melhor == null or nota > melhor.nota: melhor = {"d": [dx, dz], "y": alto, "nota": nota, "P": [px + dx * o, pz + dz * o]}
	return melhor

# ---------- a cada quadro ----------
static func FX_pensa(m: Dictionary, dt: float) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var L: Dictionary = c.lugar
	c.fase = 2 if c.renasceu else 1 if m.vida <= m.d.vida * FX_FASES[1] else 0
	var fase: int = c.fase
	var v: float = FX_VEL[fase]
	var antes: float = c.antes
	c.t += dt
	c.antes = c.t
	var passou := func(q: float) -> bool: return antes < q and c.t + dt >= q # c.t aqui já foi somado, como no original: o evento vale em dois quadros seguidos
	c.aberto = false
	c.pousada = false
	m.dor = maxf(0, m.dor)
	var dx: float = j.p[0] - L.x
	var dz: float = j.p[2] - L.z
	var longe := M.hip(dx, dz)
	var aJ := atan2(dz, dx)
	var encara := atan2(m.p[0] - j.p[0], m.p[2] - j.p[2])
	var k: float = F.ch("CH_alto", [m.p, 60])
	var pose := func(o: Dictionary) -> void: c.pose = o
	var voa := func(o: Dictionary) -> void:
		c.pose = {"voa": 1, "arfa": c.arfa, "rola": c.rola}
		c.pose.merge(o, true)
	# Sair da cratera ou morrer encerra a luta: ela volta para o ovo. O que já aconteceu com ela fica.
	var fora: bool = J.estado == "morto" or longe > L.fim or j.p[1] < L.y - 14 or j.p[1] > L.y + 34
	c.fora = c.fora + dt if fora else 0.0
	if c.fora > (2 if J.estado == "morto" else 5) and not FX_MUDO.has(c.estado):
		FX_estado(c, "foge", {"voo": FX_rumo(m.p, c.vel, Vector3(L.x, L.ninho - 1.4, L.z), Vector3(0, -4, 0), 2.4)})
		if J.estado != "morto": F.recado("A Fênix voltou para o ovo")
	var pousar := func() -> void:
		c.pouso = FX_perto(c, j.p)
		var p := _pos(c)
		var d: float = (p - m.p).length()
		var fx: float = p.x - m.p[0]
		var fz: float = p.z - m.p[2]
		var n := M.hip(fx, fz)
		if n == 0: n = 1
		FX_estado(c, "pousa", {"voo": FX_rumo(m.p, c.vel, p, Vector3(fx / n * 1.5, -5, fz / n * 1.5), M.trava(d / 10, 1.25, 2.3))})
	var bate := func() -> void:
		c.asa -= dt
		if c.asa <= 0:
			c.asa = .85
			FenixCena.FX_som("asa", [.7 * k])
	match c.estado:
		"acorda": # o ovo treme, racha e ela sobe abrindo as asas
			var R_ := 1.5
			c.alvoCalor = .7 + c.t if c.t < R_ else .8
			FX.ovo.abre = maxf(0, sin(c.t * 40)) * .06 * c.t if c.t < R_ else 1.0
			if passou.call(.1): FenixCena.FX_som("racha", [k])
			if passou.call(.8):
				FenixCena.FX_som("racha", [1.3 * k])
				F.ch("CH_treme", [.5, m.p])
			if passou.call(R_):
				FenixCena.FX_estoura(L, 26)
				FenixCena.FX_som("grito", [1.2])
				F.ch("CH_treme", [1.3, m.p])
				c.voo = FX_rumo(m.p, Vector3(0, 9, 0), Vector3(L.x, L.y + 5, L.z), Vector3(0, 1, 0), 1.5)
			if c.t > R_:
				FX_vai(m, FX_em(c.voo, c.t - R_), dt, encara)
				voa.call({"abre": 1, "crista": 1, "boca": 1 if c.t < R_ + 1.7 else 0, "bate": .5})
				bate.call()
			else: pose.call({"voa": 1, "mergulha": 1})
			if c.t > R_ + 2.2:
				c.ang = m.yaw
				FX_estado(c, "ronda")
		"ronda": # círculos no alto: é o tempo de recuperar o fôlego e olhar para onde ela vai
			c.alvoCalor = .6
			c.ang += dt * .8 * v * c.sent
			FX_vai(m, FX_segue(c, m.p, Vector3(L.x + cos(c.ang) * 11, L.y + 8 + sin(c.t * 1.1) * .8, L.z + sin(c.ang) * 11), 13 * v, dt), dt)
			voa.call({"bate": .8})
			bate.call()
			if c.ordem or c.t > [2.3, 1.8, 1.4][fase] and not fora:
				var l: Array = FX_GOLPES[fase]
				var g: String
				if c.ordem: g = c.ordem
				else:
					g = l[c.vez % l.size()]
					c.vez += 1
				c.ordem = null
				c.duplo = 1 if g == "duplo" else 0
				if g == "duplo": g = "mergulho"
				if g == "mergulho" and FX_faixa(L, j.p[0], j.p[2], m.p, j.p[1] if j.chao else 0.0) == null: g = "rajada" # encostado num pilar não há por onde passar: vem o golpe que dá a volta nele
				FX_estado(c, g, {"golpe": null, "voo": null, "soltos": 0, "origem": FX_origem(L, j.p) if g == "rajada" else [L.x, L.z]})
				if g != "mergulho": c.voo = FX_rumo(m.p, c.vel, Vector3(L.x - cos(aJ) * 4, L.y + 1.2, L.z - sin(aJ) * 4) if g == "sopro" else Vector3(c.origem[0], L.y + (6 if g == "colunas" else 1.8), c.origem[1]), Vector3.ZERO, 1.4)
		"mergulho": _mergulho(m, dt, v, k, passou, voa, bate, pousar)
		"pousa":
			var T: float = c.voo.T
			var fim: bool = c.t > T * .5
			var q := FX_em(c.voo, c.t)
			if passou.call(T * .5): c.frente = FX_frente(c, j.p)
			FX_vai(m, q, dt, c.frente if fim else null)
			c.alvoCalor = .8
			if c.t < T - .28: voa.call({"abre": 1 if fim else 0, "bate": .8, "crista": .4})
			else: pose.call({"abre": .8, "rabo": c.rabo})
			bate.call()
			if c.t >= T:
				m.p = c.pos
				m.yaw = c.frente
				m.alvoYaw = c.frente
				c.vel = Vector3.ZERO
				F.ch_som("baque", [.9 * k])
				F.ch("CH_treme", [.8, m.p])
				FenixCena.FX_poeira(m.p, 16)
				FX_estado(c, "cansada")
		"cansada":
			c.aberto = true
			c.pousada = true
			m.p = c.pos
			pose.call({"cansa": 1, "rabo": c.rabo})
			c.alvoCalor = 1 + sin(c.t * 5) * .12
			c.arfaSom -= dt
			if c.arfaSom <= 0:
				c.arfaSom = 1.1
				F.ch_som("arfa", [k])
			if F.r() < dt * 9: F.part(m.p[0] + F.sorte(-1.5, 1.5), m.p[1] + 3 + F.sorte(1.4), m.p[2] + F.sorte(-1.5, 1.5), Vector3(2.6, .7, .12), {"v": Vector3(F.sorte(-.4, .4), F.sorte(.6, 1.6), F.sorte(-.4, .4)), "g": 0.0, "vida": 1.1, "tam": .1, "brilho": 1.0})
			if c.t > FX_CANSA[fase]: FX_estado(c, "decola", {"voo": FX_rumo(m.p, Vector3.ZERO, Vector3(M.mistura(m.p[0], L.x, .35), L.y + 8, M.mistura(m.p[2], L.z, .35)), Vector3(0, 4, 0), 1.3)})
		"decola":
			if c.t < .3: pose.call({"abre": 1, "crista": 1, "rabo": c.rabo})
			else: voa.call({"abre": .5, "bate": 1.3})
			FX_vai(m, FX_em(c.voo, maxf(0, c.t - .3)), dt, encara)
			if passou.call(.3):
				FenixCena.FX_poeira(m.p, 14)
				FenixCena.FX_som("asa", [1.3 * k])
			if c.t > 1.6:
				c.ang = atan2(m.p[2] - L.z, m.p[0] - L.x)
				FX_estado(c, "ronda")
		"rajada": _rajada(m, dt, v, k, encara, voa, bate, pousar)
		"sopro": _sopro(m, dt, v, k, aJ, longe, encara, passou, voa, bate, pousar)
		"colunas": # só depois de renascer: o magma responde. Cada marca acende do contorno ao miolo e estoura
			var T: float = c.voo.T
			var n := 10
			var q: float = c.t - T
			if q < 0:
				FX_vai(m, FX_em(c.voo, c.t), dt, encara)
				voa.call({"bate": 1})
				bate.call()
			else:
				m.p = Vector3(L.x, L.y + 6 + sin(c.t * 3) * .3, L.z)
				c.vel = Vector3.ZERO
				c.alvoCalor = 1.3
				m.yaw += dt * .6 * c.sent
				voa.call({"abre": 1, "bate": .3, "crista": 1, "boca": .5, "arfa": .2, "rola": 0})
				if passou.call(T + .01): FenixCena.FX_som("grito", [k, .7])
				while c.soltos < n and q > .2 + c.soltos * .3:
					var i: int = c.soltos
					c.soltos += 1
					var a := aJ + (F.sorte(-1.3, 1.3) if i % 2 else F.sorte(-.12, .12))
					var r: float = F.sorte(11, 17.5) if i % 2 else M.trava(longe, 10.5, 18)
					var x: float = L.x + cos(a) * r if i % 2 else j.p[0] + j.v[0] * .45
					var z: float = L.z + sin(a) * r if i % 2 else j.p[2] + j.v[2] * .45
					FX.colunas.append({"x": x, "z": z, "y": FX_chao(L, x, z), "r": 1.9, "t": 0.0, "espera": 1.25 / v * (1 - i * .01), "foi": false})
				if q > .2 + n * .3 + 1.1: pousar.call()
		"cai":
			FX_vai(m, FX_em(c.voo, c.t), dt)
			m.yaw += dt * 5
			voa.call({"mergulha": .4, "cansa": 0, "boca": 1, "abre": .3, "rola": sin(c.t * 9) * .7})
			c.alvoCalor = 1.5
			c.veneno = 0.0
			if F.r() < .7: FenixCena.FX_brasas(Vector3(m.p[0], m.p[1] + FX_MEIO, m.p[2]), 2, 2)
			if c.t >= c.voo.T:
				FenixCena.FX_estoura(L, 18)
				F.ch_som("baque", [1.1 * k])
				FenixCena.FX_som("fogo", [1.2, k])
				F.ch("CH_treme", [1.2, m.p])
				F.recado("O magma fica quieto. Alguma coisa pulsa lá embaixo")
				FX_estado(c, "brasa")
		"brasa": # o ovo se fecha outra vez no ninho, e a barra se enche até a vida da volta
			var T := 5.0
			var f := M.trava(c.t / T)
			c.veneno = 0.0
			m.p = Vector3(L.x, L.ninho - 1.4, L.z)
			pose.call({"voa": 1, "mergulha": 1})
			FX.ovo.abre = maxf(0, 1 - c.t / 1.6)
			c.alvoCalor = .3 + f * .9
			m.vida = maxf(CH_QUASE, m.d.vida * FX_VOLTA * M.suave(.25, 1, f))
			c.pulso -= dt
			if c.pulso <= 0:
				c.pulso = 1.1 - f * .7
				FenixCena.FX_som("pulso", [k * (.5 + f)])
				FenixCena.FX_brasas(Vector3(L.x, L.ninho + 2, L.z), 5, 2.4)
			if c.t > T:
				m.vida = m.d.vida * FX_VOLTA
				FX.crateras[L.k] = 2
				F.recado("A Fênix renasceu")
				FX_estado(c, "acorda")
		"foge":
			FX_vai(m, FX_em(c.voo, c.t), dt)
			voa.call({"bate": .8})
			if c.t > c.voo.T:
				FX.ovo.abre = 0.0
				F.ch("CH_some", [m])
				return
		"morre": # tomba no pouso, a brasa apaga e a pedra se desfaz
			var T: float = c.voo.T if c.voo else 0.0
			if c.t < T:
				if passou.call(.1): c.frente = FX_frente(c, j.p)
				FX_vai(m, FX_em(c.voo, c.t), dt, c.frente if c.t > T * .5 else null)
				voa.call({"boca": 1, "bate": .3, "rola": sin(c.t * 8) * .5})
			else:
				m.p = c.pos
				pose.call({"cai": 1, "boca": .5, "rabo": c.rabo})
				if passou.call(T + .01) or not T and passou.call(.4):
					F.ch_som("baque", [1.0])
					F.ch("CH_treme", [1.1])
					FenixCena.FX_poeira(m.p, 22)
			c.alvoCalor = .9 if c.t < T + .6 else 0.0
			if c.t > T + 2.4 and F.r() < dt * 30: FenixCena.FX_cacos(Vector3(m.p[0] + F.sorte(-3, 3), m.p[1] + 1.4, m.p[2] + F.sorte(-3, 3)), 1, 2.5)
			if passou.call(T + 2.3): FenixCena.FX_som("racha", [1.0])
			if c.t > T + 3.9:
				var p: Vector3 = c.pos
				FenixCena.FX_cacos(Vector3(p.x, p.y + 1.5, p.z), 34, 6)
				FenixCena.FX_poeira(p, 26)
				FenixCena.FX_som("lasca", [1.2])
				F.ch("CH_some", [m])
				F.ch("CH_paga", ["fenix", p, 0])
				F.recado("A Fênix virou cinza" if L.solto else "A Fênix virou cinza. Esta cratera se apagou")
				F.salvar()
				return
	c.calor += (c.alvoCalor - c.calor) * minf(1, dt * (1.8 if c.estado == "morre" else 5.0))
	FX.ovo.calor = c.calor
	m.chao = c.pousada
	FX_caixas(m)

# Mira: a faixa segue o alvo e trava antes do bote. Depois desce, passa rente à pedra e sobe.
static func _mergulho(m: Dictionary, dt: float, v: float, k: float, passou: Callable, voa: Callable, bate: Callable, pousar: Callable) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var L: Dictionary = c.lugar
	var M_ := 1.35 / v
	var D_ := .85 / v
	if c.golpe == null: c.golpe = {"d": [1.0, 0.0], "P": [j.p[0], j.p[2]], "y": L.y, "trava": false, "conta": 0.0, "de": null}
	var g: Dictionary = c.golpe
	var V := 24 * v
	var R_ := FX_FAIXA * 2 / V
	var A := func(s: float) -> Vector3: return Vector3(g.P[0] + g.d[0] * s, g.y - 1.6, g.P[1] + g.d[1] * s)
	if c.t < M_:
		if c.t < M_ * .62:
			g.conta -= dt
			if g.conta <= 0:
				g.conta = .1
				var f = FX_faixa(L, j.p[0], j.p[2], g.de if g.de != null else m.p, j.p[1] if j.chao else 0.0)
				if g.de == null: g.de = m.p
				if f: g.merge({"d": f.d, "y": f.y, "P": f.P}, true)
		elif not g.trava:
			g.trava = true
			FenixCena.FX_som("grito", [.7 * k, 1.5])
		var q: Vector3 = A.call(-19.0)
		q.y = L.y + 8.5
		FX_vai(m, FX_segue(c, m.p, q, 19 * v, dt, 3.4), dt)
		voa.call({"bate": 1, "crista": 1, "boca": .8 if g.trava else 0})
		c.alvoCalor = .9
		bate.call()
	elif c.t < M_ + D_:
		if c.voo == null: c.voo = FX_rumo(m.p, c.vel, A.call(-FX_FAIXA), Vector3(g.d[0] * V, 0, g.d[1] * V), D_)
		FX_vai(m, FX_em(c.voo, c.t - M_), dt)
		voa.call({"mergulha": 1, "crista": .3})
		if passou.call(M_ + D_ * .4): F.sopro([300, 2200, .7, .8 * k])
	elif c.t < M_ + D_ + R_:
		FX_vai(m, {"p": A.call(-FX_FAIXA + (c.t - M_ - D_) * V), "v": Vector3(g.d[0] * V, 0, g.d[1] * V)}, dt)
		voa.call({"mergulha": .55, "crista": .3})
		F.ch("CH_treme", [.6, m.p])
		for i in 2: F.part(m.p[0] + F.sorte(-1.4, 1.4), g.y + .2, m.p[2] + F.sorte(-1.4, 1.4), Vector3(3, .9, .15) if i else Vector3(.2, .18, .2), {"v": Vector3(F.sorte(-2, 2), F.sorte(2, 5), F.sorte(-2, 2)), "vida": .9, "tam": F.sorte(.14, .3), "brilho": float(i)})
		var u: float = (j.p[0] - m.p[0]) * g.d[0] + (j.p[2] - m.p[2]) * g.d[1]
		var w: float = (j.p[2] - m.p[2]) * g.d[0] - (j.p[0] - m.p[0]) * g.d[1]
		if not c.pegou and absf(u) < 2.6 and absf(w) < FX_LARGO and absf(j.p[1] + .9 - g.y - 1.8) < 3.4:
			c.pegou = true
			FX_dano(L, FX_DANO.mergulho, "foi varrido pelo mergulho da Fênix", 7)
	else:
		var duplo: int = c.duplo
		c.duplo -= 1
		if duplo > 0: FX_estado(c, "mergulho", {"golpe": null, "voo": null})
		else: pousar.call()
# Asas abertas, os raios aparecem no chão, e as lascas correm por eles. O vão entre dois raios é o lugar seguro.
static func _rajada(m: Dictionary, dt: float, v: float, k: float, encara: float, voa: Callable, bate: Callable, pousar: Callable) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var L: Dictionary = c.lugar
	var T: float = c.voo.T
	var A := 1.15 / v
	var S := A + .4
	var n: int = [2, 3, 3][c.fase]
	var i := floori((c.t - T) / S)
	var q := fmod(c.t - T, S)
	var ox: float = c.origem[0]
	var oz: float = c.origem[1]
	var aO := atan2(j.p[2] - oz, j.p[0] - ox)
	var meio: bool = ox == L.x and oz == L.z
	if c.t < T:
		FX_vai(m, FX_em(c.voo, c.t), dt, encara)
		voa.call({"bate": 1})
		bate.call()
		return
	if i >= n: return pousar.call()
	m.p = Vector3(ox, L.y + 1.8 + sin(c.t * 3) * .25, oz)
	c.vel = Vector3.ZERO
	if c.golpe == null or c.golpe.i != i: c.golpe = {"i": i, "a": aO, "n": 7 if c.fase > 1 else 5, "solto": false, "x": ox, "z": oz, "r0": 9.0 if meio else 3.5, "p": 0.0}
	var g: Dictionary = c.golpe
	if q < A * .55: g.a = aO + (.13 if i % 2 else 0.0)
	g.p = q / A
	m.yaw += M.trava(M.voltas(atan2(-cos(g.a), -sin(g.a)) - m.yaw), -4 * dt, 4 * dt)
	c.alvoCalor = .8 + g.p * .4 if q < A else .6
	voa.call({"abre": 1 if q < A else .1, "bate": 0 if q < A else 1.3, "crista": 1, "arfa": 0, "rola": 0})
	if q >= A and not g.solto:
		g.solto = true
		FenixCena.FX_som("asa", [1.6 * k])
		FenixCena.FX_som("lasca", [k])
		for b in g.n: FX.tiros.append({"a": g.a + (b - (g.n - 1) / 2.0) * FX_LEQUE, "ox": ox, "oz": oz, "r0": g.r0, "r": 4.0 if meio else 1.5, "y": L.y + 5.0, "chao": null, "g": F.sorte(6), "x": ox, "z": oz})
# O peito acende, e o fogo varre um arco do anel. Correr na frente dele ou ficar atrás de um pilar resolve.
static func _sopro(m: Dictionary, dt: float, v: float, k: float, aJ: float, longe: float, encara: float, passou: Callable, voa: Callable, bate: Callable, pousar: Callable) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var L: Dictionary = c.lugar
	var T: float = c.voo.T
	var A := 1.5 / v
	var W := .56 * v
	if c.golpe == null: c.golpe = {"a0": 0.0, "a": 0.0, "s": c.sent, "liga": false, "p": 0.0}
	var g: Dictionary = c.golpe
	if c.t < T:
		FX_vai(m, FX_em(c.voo, c.t), dt, encara)
		voa.call({"bate": 1})
		bate.call()
		return
	var q: float = c.t - T
	if q < A * .45: g.a0 = aJ - g.s * .68
	g.a = g.a0 + g.s * W * maxf(0, q - A)
	g.p = M.trava(q / A)
	g.liga = q > A
	var fim := A + 1.9 / W
	m.yaw += M.trava(M.voltas(atan2(-cos(g.a), -sin(g.a)) - m.yaw), -4 * dt, 4 * dt)
	m.p[1] = c.voo.fim.y + sin(c.t * 3) * .2
	c.vel = Vector3.ZERO
	c.alvoCalor = .8 + g.p * .8 if q < A else 1.6 if q < fim else .7
	voa.call({"abre": .55, "bate": .35, "crista": 1, "arfa": .25 if q < A else -.1, "rola": 0, "sopra": 1 if g.liga else 0, "boca": 1 if g.liga else g.p * .4, "mira": -.5 if g.liga else .2})
	if passou.call(T + .05): FenixCena.FX_som("puxa", [A, k])
	if passou.call(T + A):
		FenixCena.FX_som("fogo", [fim - A, k])
		F.ch("CH_treme", [.6, m.p])
	if g.liga and q < fim and longe > 7.5 and longe < L.fim and absf(M.voltas(aJ - g.a)) < .1 + .5 / longe:
		var o := FX_bico(m)
		var f := Vector3(j.p[0] - o.x, j.p[1] + 1 - o.y, j.p[2] - o.z)
		var n := f.length()
		if F.mirar(o, f / n, n - .5) == null: FX_dano(L, FX_DANO.sopro, "virou cinza no sopro da Fênix", 2, 2.2)
	if q > fim + .3: pousar.call()
# De onde a rajada sai: do meio do lago ou, se um pilar ou degrau esconde o alvo, de um ponto do anel que o enxergue de lado. Pilar protege do sopro, não de tudo.
static func FX_origem(L: Dictionary, p) -> Array:
	var ve := func(x: float, z: float) -> bool:
		var o := Vector3(x, maxf(L.y, FX_chao(L, x, z)) + 1.2, z)
		var f := Vector3(p[0] - x, p[1] + 1 - o.y, p[2] - z)
		var n := f.length()
		if n == 0: n = 1
		return F.mirar(o, f / n, n - .6) == null
	if ve.call(L.x, L.z): return [L.x, L.z]
	var a := atan2(p[2] - L.z, p[0] - L.x)
	for r in [16.3, 14.0, 12.0]:
		for g in [.75, -.75, 1.0, -1.0, .55, -.55, 1.3, -1.3]:
			var x: float = L.x + cos(a + g) * r
			var z: float = L.z + sin(a + g) * r
			if ve.call(x, z): return [x, z]
	return [L.x, L.z]
# Ponta do bico, de onde o sopro sai.
static func FX_bico(m: Dictionary) -> Vector3: return Vector3(m.p[0] - sin(m.yaw) * 7.3, m.p[1] + 5.7, m.p[2] - cos(m.yaw) * 7.3)
# Onde cada pedaço recebe golpe: corpo, cabeça e asas, em voo, parada no ar e pousada. [lado, frente, altura, meia largura, tamanho].
const FX_CX := {"voo": [[0, .9, 1.8, 1.7, 2.9], [0, 6.4, 3.5, 1.2, 2.1], [5, 1.8, 4, 2.4, 2.4], [-5, 1.8, 4, 2.4, 2.4]], "paira": [[0, .8, 1.9, 1.7, 3.6], [0, 4.8, 5.4, 1.4, 4], [4.6, .8, 4.6, 2.2, 3.2], [-4.6, .8, 4.6, 2.2, 3.2]], "chao": [[0, .9, 1, 1.9, 4.2], [0, 6, 4.4, 1.2, 2.6], [4.5, 2.4, .4, 1.6, 3], [-4.5, 2.4, .4, 1.6, 3]]}
static func FX_caixas(m: Dictionary) -> void:
	var c: Dictionary = m.ch
	var some: bool = c.fatal or c.estado == "brasa" or c.estado == "acorda" and c.t < 1.5
	var q: Array = FX_CX.chao if c.pousada else FX_CX.paira if c.vel.length() < 1 else FX_CX.voo
	var s := sin(m.yaw)
	var k := cos(m.yaw)
	for i in c.partes.size():
		var p: Dictionary = c.partes[i]
		var e: Array = q[i]
		p.p = Vector3(m.p[0] - s * e[1] + k * e[0], m.p[1] + e[2], m.p[2] - k * e[1] - s * e[0])
		p.l = 0.0 if some else float(e[3])
		p.h = 0.0 if some else float(e[4])
		p.yaw = m.yaw
		p.dor = 0.0
# Ninguém atravessa o corpo pousado.
static func FX_toca(m: Dictionary, _dt := 0.0) -> void:
	var j: Dictionary = J.j
	var c: Dictionary = m.ch
	if J.estado == "morto" or not c.pousada and c.estado != "morre" or j.p[1] > m.p[1] + 5 or j.p[1] + j.h < m.p[1]: return
	FX_empurra(m.p[0], m.p[2], 2)
static func FX_empurra(x: float, z: float, R_: float) -> void:
	var j: Dictionary = J.j
	var dx: float = j.p[0] - x
	var dz: float = j.p[2] - z
	var d := M.hip(dx, dz)
	if d >= R_: return
	var f := minf(.4, R_ - d)
	F.eixo(j, 0, (dx / d if d > .05 else 1.0) * f)
	F.eixo(j, 2, (dz / d if d > .05 else 0.0) * f)

# ---------- lascas e colunas: correm sozinhas depois de soltas ----------
static func FX_golpes(dt: float) -> void:
	var m = F.CH().m
	if m == null or m.t != "fenix" or not m.get("ch") or FX_MUDO.has(m.ch.estado):
		FX.tiros = []
		FX.colunas = []
		return
	var L: Dictionary = m.ch.lugar
	var j: Dictionary = J.j
	var fica := []
	for q in FX.tiros:
		q.r += 17 * dt
		q.x = q.ox + cos(q.a) * q.r
		q.z = q.oz + sin(q.a) * q.r
		var y := FX_chao(L, q.x, q.z)
		var desce: bool = q.r < q.r0
		var alvo: float = M.mistura(L.y + 5, y + 1, q.r / q.r0) if desce else y + 1.0
		if not desce and (q.chao != null and y - q.chao > 1.6 or M.hip(q.x - L.x, q.z - L.z) > L.fim):
			var p := Vector3(q.x, q.y, q.z)
			FenixCena.FX_cacos(p, 2, 3)
			FenixCena.FX_som("lasca", [.4 * F.ch("CH_alto", [p, 24])])
			continue
		if not desce: q.chao = y
		q.y += (alvo - q.y) * minf(1, dt * 16)
		if M.hip(q.x - j.p[0], q.z - j.p[2]) < .95 and absf(q.y - j.p[1] - .9) < 1.7:
			FX_dano(L, FX_DANO.lasca, "foi cortado pelas lascas da Fênix", 3)
			FenixCena.FX_cacos(Vector3(q.x, q.y, q.z), 2, 3)
			continue
		fica.append(q)
	FX.tiros = fica
	fica = []
	for q in FX.colunas:
		q.t += dt
		if not q.foi and q.t >= q.espera:
			q.foi = true
			var p := Vector3(q.x, q.y, q.z)
			FenixCena.FX_som("fogo", [.7, .8 * F.ch("CH_alto", [p, 30])])
			F.ch("CH_treme", [.5, p])
			FenixCena.FX_brasas(Vector3(q.x, q.y + 1, q.z), 12, 5)
		if q.foi and q.t < q.espera + .35 and M.hip(q.x - j.p[0], q.z - j.p[2]) < q.r and j.p[1] > q.y - 2 and j.p[1] < q.y + 7: FX_dano(L, FX_DANO.coluna, "foi lançado por uma coluna de fogo", 3, 2)
		if q.t < q.espera + .9: fica.append(q)
	FX.colunas = fica

# ---------- o ovo, antes da luta ----------
# Procura a cratera mais perto de meio em meio segundo. Acorda quem chega à ponta de uma língua de pedra ou acerta o ovo com um tiro: passar pela borda só avisa.
static func FX_vigia(dt: float) -> void:
	var j: Dictionary = J.j
	var w: Dictionary = FX.vigia
	var CH := F.CH()
	w.t -= dt
	if w.t <= 0:
		w.t = .5
		var l = F.crateraEm(j.p[0], j.p[2])
		if not l or not l.tem:
			if w.l and M.hip(w.l.x - j.p[0], w.l.z - j.p[2]) > 130: w.l = null
		elif not w.l or w.l.k != l.k:
			FX.chao.clear()
			w.l = FX_lugar(Vector3(l.x + .5, l.y, l.z + .5))
			w.avisou = false
	w.relSinal -= dt
	if w.relSinal <= 0:
		w.relSinal = 3.0
		var perto_: Array = F.craterasPerto(j.p[0], j.p[2]).filter(func(l): return l.tem and M.hip(l.x - j.p[0], l.z - j.p[2]) < 620)
		w.sinais = perto_.filter(func(l): return FX.crateras.get(l.k, 0) != 3)
		w.garras = perto_.filter(func(l): return l.anel)
	var L = w.l
	w.ovo = L != null and FX.crateras.get(L.k, 0) != 3
	if not L or CH.m != null and CH.m.t == "fenix": return
	var d := M.hip(L.x - j.p[0], L.z - j.p[2])
	var perto: bool = absf(j.p[1] - L.y) < 6
	if perto and d < 19 and not w.avisou:
		w.avisou = true
		F.recado("No meio do magma há um ovo de pedra. Está quente" if w.ovo else "O ninho está frio. Restam cinzas e lascas de obsidiana")
	if d > 34: w.avisou = false
	if not w.ovo: return
	FX.ovo.abre = 0.0
	FX.ovo.calor = .55 + sin(FenixCena.tempo * 1.7) * .18 + M.suave(14, 7, d) * .4
	if d < 30:
		w.pulso -= dt
		if w.pulso <= 0:
			w.pulso = 2.6
			FenixCena.FX_som("pulso", [.5 * F.ch("CH_alto", [Vector3(L.x, L.ninho, L.z), 26])])
	if j.p[1] < L.ninho + 3: FX_empurra(L.x, L.z, 1.7)
	var o := Vector3(L.x, L.ninho + 1.7, L.z)
	var tiro: bool = J.raios.any(func(r): return M.hip(r.ate[0] - o.x, r.ate[1] - o.y, r.ate[2] - o.z) < 2.2) or J.proj.any(func(q): return q.get("meu") and M.hip(q.p[0] - o.x, q.p[1] - o.y, q.p[2] - o.z) < 2)
	if CH.retoma or CH.deve or J.estado == "morto" or not (perto and d < L.acorda and not J.criativo or tiro): return
	if not J.dif and not J.criativo:
		if not w.calmo:
			w.calmo = true
			F.recado("No modo Calmo, o ovo só pulsa")
		return
	if F.ch("CH_outro"):
		if not w.outro:
			w.outro = true
			F.recado("Há outro chefe acordado. O ovo espera")
		return
	w.outro = false
	if FX_acorda(Vector3(L.x, L.y, L.z)): F.recado("O ovo racha de novo. Ela ainda está fraca" if FX.crateras.get(L.k, 0) == 2 else "O ovo está rachando")

# ---------- a Pluma ----------
static func FX_usaPluma() -> void:
	var p: float = FX.pluma
	if p > 0: return F.recado("A pluma arde por mais %d s" % ceili(p))
	if p < 0 and not J.criativo: return F.recado("A pluma ainda está fria: %d s" % ceili(-p))
	FX.pluma = FX_PLUMA.acesa
	J.golpe = 1.0
	F.tom([420, 1260, .5, .22, "triangle"])
	FenixCena.FX_som("fogo", [.5, .5])
	F.recado("A pluma se acende: o fogo não o toca")
	J.mudou = true
static func FX_plumaTick(dt: float) -> void:
	var j: Dictionary = J.j
	if not FX.pluma: return
	if FX.pluma < 0:
		FX.pluma = minf(0, FX.pluma + dt)
		if not FX.pluma: F.recado("A Pluma da Fênix voltou a esquentar")
		return
	FX.pluma -= dt
	if FX.pluma <= 0:
		FX.pluma = -FX_PLUMA.esfria
		return F.recado("A pluma se apagou. Ela volta em um minuto e meio")
	j.fogo = 0.0
	if not j.chao and not j.get("jato") and not (J.criativo and J.voa) and j.v[1] < -4.2: j.v[1] = minf(-4.2, j.v[1] + 60 * dt)
	j.pico = minf(j.get("pico", j.p[1]), j.p[1] + 3)
	if F.r() < dt * 14: F.part(j.p[0] + F.sorte(-.4, .4), j.p[1] + F.sorte(.2, 1.4), j.p[2] + F.sorte(-.4, .4), FenixCena.FX_ACESO, {"v": Vector3(F.sorte(-.3, .3), F.sorte(.4, 1.2), F.sorte(-.3, .3)), "g": 0.0, "vida": .8, "tam": .06, "brilho": 1.2})
# Só o que vem do fogo deixa de ferir. Mordida, queda e golpe continuam valendo. A frente jogador pergunta isto no começo de ferir().
static func FX_protege(motivo) -> bool: return FX.pluma > 0 and (motivo == "queimou" or motivo == "virou brasa na lava")

# ---------- encaixe ----------
static func tick(dt: float) -> void:
	if J.j == null: return
	FX_vigia(dt)
	FX_golpes(dt)
	FenixCena.FX_cenaTick(dt)
	FX_plumaTick(dt)
static func desenhar(t: float) -> void: if J.j != null: FenixCena.FX_desenhaCena(t)
# Mirando em algo que se abre, a mão vazia vence: baú, porta e bancada funcionam com a pluma na mão. Agachado, usa a pluma.
static var _abre := RegEx.create_from_string("^(fabricador|bancada|fogueira|fornalha|refinador|bau|porta|catre|arbusto$)")
static func usar(a = null, s = null) -> bool:
	if not s or s.k != "pluma_fenix": return false
	if a and not J.j.get("agacha"):
		var b := F.ficha(a.id)
		if b.get("gerador") or b.get("bauG") or _abre.search(b.vira.k if b.get("vira") is Dictionary and b.vira.get("k") else b.k): return false
	FX_usaPluma()
	return true
static func aoMudar(x: int, _y = null, z = 0, _era = null, _id = null) -> void: FX.chao.erase(Vector2i(x, z))
static func guardar() -> Dictionary: return {"crateras": FX.crateras.duplicate(), "pluma": roundi(FX.pluma)}
static func abrir(d = null) -> void:
	FX = FX_novo()
	if d:
		if d.get("crateras"): FX.crateras = d.crateras.duplicate()
		FX.pluma = float(d.get("pluma", 0.0) if d.get("pluma") else 0.0)
# Função guardada em criatura ou tabela é sempre static func, com bind(): função anônima viva na hora de fechar derruba o Godot.
static func _ferir(d: float, _parte: int, m: Dictionary) -> void: FX_fere(m, d)
static func _apanha(m: Dictionary, d: float, _kx := 0.0, _kz := 0.0) -> float:
	FX_fere(m, d)
	return 0.0
static func liga() -> void:
	F.junta_chefe("fenix", {"fases": FX_FASES, "pensa": FX_pensa, "monta": FX_monta, "acorda": FX_acorda, "toca": FX_toca, "desenha": FenixCena.FX_desenha}, _apanha, FX_arenaEm)
	Frentes.nova({"nome": "fenix", "tick": tick, "desenhar": desenhar, "usar": usar, "aoMudar": aoMudar, "guardar": guardar, "abrir": abrir})
