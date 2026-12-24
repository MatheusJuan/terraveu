class_name Chefes
# Porte de src/frentes/20-chefes-a-comum.js e 20-chefes-z.js: o que os chefes dividem e o encaixe no jogo. O Sandworm mora em verme.gd; o Urso-coruja, em urso.gd.
# Duas diferenças obrigatórias: Dictionary não tem getter, então a vida é copiada para os pedaços e o veneno é recolhido em CH_envenena.

const CH_QUASE := .01
const CH_ARENA := 46.0
const MAR := 36
static var CH := novo_estado()
static var CH_arenas: Array = [] # arena(x, y, z) -> bool de outras frentes: a ruína do Guardião, a cratera da Fênix
static var CH_LUTA := {} # tipo → { fases, pensa(m, dt), monta(m, centro), acorda(centro, vida), toca(m, dt), desenha(m, t) }

static func novo_estado() -> Dictionary:
	return {"m": null, "graos": [], "poeira": [], "montes": [], "tiros": [], "solo": {}, "tremor": 0.0, "areia": 0.0, "gelo": [], "vigia": {"t": 0.0, "n": 0, "toca": null, "avisou": false, "dorme": false}, "sino": {"n": 0, "t": 0.0}, "volta": {}, "retoma": null, "deve": null, "ronco": 0.0}

static func CH_dist(p: Vector3) -> float: return Ve.hip(p.x - J.j.p[0], (p.y - J.j.p[1]) * .5, p.z - J.j.p[2])
static func CH_alto(p: Vector3, longe := 48.0) -> float: return Ve.trava(1.1 - CH_dist(p) / longe)
static func CH_treme(v: float, p = null) -> void: CH.tremor = maxf(CH.tremor, v * CH_alto(p, 40) if p != null else v)

# ---------- o chão ----------
# Areia, ou chão de fronteira que é pelo menos metade areia (mixABD: biomas A e B, 2 é areia; D é a parte de B em quartos).
# Sem isto, o sino que cai no gradiente entre biomas acorda o verme e ele desiste por não achar por onde sair.
static func CH_areia(id: int) -> bool:
	if id == Blocos.num.areia: return true
	var k: String = Blocos.lista[id].k
	if not k.begins_with("mix") or k.length() != 6: return false
	var parte := int(k[5]) / 4.0
	return (parte if k[4] == "2" else 1 - parte if k[3] == "2" else 0.0) >= .5
static func CH_solo(fx: float, fz: float) -> Dictionary:
	var x := floori(fx)
	var z := floori(fz)
	var k := Vector2i(x, z)
	var c = CH.solo.get(k)
	if c: return c
	var h: int = J.g.coluna(x, z).h
	var pronto = J.m.chunk(x >> 4, z >> 4)
	var limpo: bool = pronto != null and h > MAR
	var obra: bool = J.ed.has(((x >> 4) + 32768) * 65536 + (z >> 4) + 32768) # chunk sem edição não tem obra: poupa dezoito perguntas por coluna
	var y := h - 7
	while limpo and y <= h + 10:
		var v: int = J.m.pegar(x, y, z)
		if obra and (v or y <= h) and Construir.posto(x, y, z): limpo = false
		elif y > h and (Blocos.SOLIDO[v] and v != Blocos.num.espinheiro and not Blocos.lista[v].tronco or Blocos.NIVEL[v]): limpo = false
		y += 1
	c = {"y": h + 1, "limpo": limpo, "ok": limpo and CH_areia(J.m.pegar(x, h, z))}
	if pronto != null: CH.solo[k] = c
	return c
static func CH_chao(x: float, z: float) -> int: return CH_solo(x, z).y
static func CH_livre(x: float, z: float, r: float) -> bool:
	var a := -ceilf(r)
	while a <= r:
		var b := -ceilf(r)
		while b <= r:
			if a * a + b * b <= r * r and not CH_solo(x + a, z + b).ok: return false
			b += 1
		a += 1
	return true
# Faixa livre de f0 a f1, na direção do golpe: nada construído onde o corpo passa ou deita, e sem degrau alto no meio.
static func CH_faixa(o: Dictionary, f0: int, f1: int, larg := 2.0) -> bool:
	var dx := -sin(o.yaw)
	var dz := -cos(o.yaw)
	var ant := INF
	var lo := 1000000000
	var hi := 0
	for f in range(f0, f1 + 1):
		var l := -larg
		while l <= larg:
			if not CH_solo(o.x + dx * f - dz * l, o.z + dz * f + dx * l).limpo: return false
			l += larg / 2
		var y := CH_chao(o.x + dx * f, o.z + dz * f)
		if ant != INF and absf(y - ant) > 3: return false
		ant = y
		lo = mini(lo, y)
		hi = maxi(hi, y)
	return hi - lo < 7
# Toda árvore natural na faixa do golpe tomba para longe do buraco, e nada cai no chão. Com obra a até 2 blocos do tronco, a árvore fica.
static func CH_derruba(o: Dictionary, f1: float) -> void:
	var dx := -sin(o.yaw)
	var dz := -cos(o.yaw)
	var f := -3.0
	while f <= f1:
		var l := -3.5
		while l <= 3.5:
			var x := floori(o.x + dx * f - dz * l)
			var z := floori(o.z + dz * f + dx * l)
			var y := CH_chao(x, z)
			if Blocos.lista[J.m.pegar(x, y, z)].tronco:
				var obra := false
				for a in range(-2, 3):
					for b in range(-2, 3):
						if not CH_solo(x + a, z + b).limpo: obra = true
				if not obra:
					var celulas = Construir.arvoreDoVeu(x, y, z)
					if celulas: Construir.tombarDoVeu(celulas, Vector3(o.x, y, o.z), 0)
			l += .7
		f += .7
# O corpo inteiro cabe em p? livreEm olha só os quatro cantos, e um corpo de três blocos engole um pilar entre eles.
static func CH_cabe(p: Vector3, l: float, h: float) -> bool:
	for y in range(floori(p.y) - 1, floori(p.y + h) + 1):
		for x in range(floori(p.x - l), floori(p.x + l) + 1):
			for z in range(floori(p.z - l), floori(p.z + l) + 1):
				var id: int = J.m.pegar(x, y, z)
				if not Blocos.SOLIDO[id]: continue
				for b in Blocos.lista[id].colisao:
					if p.x - l < x + b[3] and p.x + l > x + b[0] and p.y < y + b[4] and p.y + h > y + b[1] and p.z - l < z + b[5] and p.z + l > z + b[2]: return false
	return true

# ---------- areia, poeira e marcas: só visual, nenhum bloco muda ----------
const CH_MARCA := Vector3(.13, .085, .06)
static func CH_jorra(x: float, y: float, z: float, n: int, op := {}) -> void:
	var forca: float = op.get("forca", 5.0)
	var abre: float = op.get("abre", 2.0)
	var tam: float = op.get("tam", .34)
	var i := 0
	while i < n and CH.graos.size() < 240:
		var a := Ve.sorte(6.28)
		var r := sqrt(Ve.rnd()) * abre
		var vx := cos(a) * Ve.sorte(.5, forca * .55)
		var vy := Ve.sorte(forca * .5, forca * 1.35)
		var vz := sin(a) * Ve.sorte(.5, forca * .55)
		var vida := Ve.sorte(.9, 1.9)
		var t := tam * Ve.sorte(.4, 1.25)
		CH.graos.append({"p": Vector3(x + cos(a) * r, y, z + sin(a) * r), "v": Vector3(vx, vy, vz), "t": 0.0, "vida": vida, "tam": t, "g": Ve.sorte(9), "chao": op.get("chao", y)})
		i += 1
static func CH_nuvem(x: float, y: float, z: float, n: int, op := {}) -> void:
	var r: float = op.get("r", 1.6)
	var tam: float = op.get("tam", 1.4)
	var sobe: float = op.get("sobe", .8)
	var i := 0
	while i < n * 3 and CH.poeira.size() < 130:
		var a := Ve.sorte(6.28)
		var q := sqrt(Ve.rnd()) * r
		var py := y + Ve.sorte(.2)
		var vx := cos(a) * Ve.sorte(.6, 2.4)
		var vy := Ve.sorte(.2, 1) * sobe
		var vz := sin(a) * Ve.sorte(.6, 2.4)
		var vida := Ve.sorte(.7, 1.5)
		var t := tam * Ve.sorte(.2, .5)
		CH.poeira.append({"p": Vector3(x + cos(a) * q, py, z + sin(a) * q), "v": Vector3(vx, vy, vz), "t": 0.0, "vida": vida, "tam": t, "g": Ve.sorte(6)})
		i += 1
static func CH_monte(x: float, z: float, r: float, h: float, fica := .5, sobe := .15, desce := .9) -> void:
	if CH.montes.size() < 150: CH.montes.append({"x": x, "z": z, "y": CH_chao(x, z), "r": r, "h": h, "t": 0.0, "sobe": sobe, "fica": fica, "desce": desce, "g": Ve.sorte(6)})
static func CH_borda(x: float, z: float, r: float, fica: float) -> void:
	for i in 13:
		var a := i * Ve.VOLTA / 13 + Ve.sorte(.2)
		var q := r * Ve.sorte(.9, 1.15)
		var largo := Ve.sorte(.7, 1.1)
		CH_monte(x + cos(a) * q, z + sin(a) * q, largo, Ve.sorte(.45, .85), fica, .12, 1.6)
static func CH_efeitos(dt: float) -> void:
	var l := []
	for q in CH.graos:
		q.t += dt
		q.v.y -= 17 * dt
		q.p += q.v * dt
		if q.p.y < q.chao and q.v.y < 0:
			q.p.y = q.chao
			q.v = Vector3(q.v.x * .4, 0, q.v.z * .4)
			q.t += dt * 2
		if q.t < q.vida: l.append(q)
	CH.graos = l
	l = []
	var f := 1 - minf(1, dt * 1.6)
	for q in CH.poeira:
		q.t += dt
		q.v.x *= f
		q.v.z *= f
		q.p += q.v * dt
		if q.t < q.vida: l.append(q)
	CH.poeira = l
	l = []
	for q in CH.montes:
		q.t += dt
		if q.t < q.sobe + q.fica + q.desce: l.append(q)
	CH.montes = l
	CH.tremor = maxf(0, CH.tremor - dt * 1.4)
# Círculo pintado na areia, coluna a coluna, na altura de cada uma. p: 0 a 1, quanto falta para o golpe.
static func CH_circulo(x: float, z: float, r: float, p: float, t: float) -> void:
	var X := floori(x)
	var Z := floori(z)
	var R_ := ceili(r)
	for a in range(-R_, R_ + 1):
		for b in range(-R_, R_ + 1):
			var ox := X + a + .5 - x
			var oz := Z + b + .5 - z
			var d := Ve.hip(ox, oz)
			if d > r: continue
			var y := CH_chao(X + a, Z + b)
			var gira := .5 + .5 * sin(atan2(oz, ox) * 3 + d * 1.8 - t * (4 + p * 12))
			var k := Ve.trava(p * 1.5 + .35 - d / r * .4) * (.55 + .45 * gira)
			if k < .06: continue
			Desenho.peca(Mat.monta(X + a + .5, y + .012, Z + b + .5, 0, 0, 0, 1, .05, 1), Vector3.ONE * .95 + (CH_MARCA - Vector3.ONE * .95) * k, Ve.luz(X + a, y + 1, Z + b), {"lado": Corpo_.T("areia"), "redondo": 0.0})
static func CH_desenhaEfeitos(t: float) -> void:
	for q in CH.graos:
		var s: float = q.tam * (1 - pow(q.t / q.vida, 3))
		Desenho.parte("ch_solto", "torrao", Mat.monta(q.p.x, q.p.y, q.p.z, q.t * 5 + q.g, q.g, q.t * 4, s, s, s), Ve.luz(q.p.x, q.p.y + .8, q.p.z))
	for q in CH.tiros: Desenho.parte("ch_solto", "torrao", Mat.monta(q.p.x, q.p.y, q.p.z, t * 7, t * 5, 0, 1.15, 1.15, 1.15), Ve.luz(q.p.x, q.p.y + .8, q.p.z))
	for q in CH.poeira:
		var k: float = q.t / q.vida
		var s: float = q.tam * Ve.suave(0, .2, k) * (.8 + k * .7) * (1 - Ve.suave(.45, 1, k))
		if s >= .02: Desenho.parte("ch_solto", "torrao", Mat.monta(q.p.x, q.p.y, q.p.z, q.g + q.t, q.g + q.t * 2, 0, s, s, s), Ve.luz(q.p.x, q.p.y + .8, q.p.z))
	for q in CH.montes:
		var k: float = Ve.suave(0, q.sobe, q.t) if q.t < q.sobe else 1 - Ve.suave(q.sobe + q.fica, q.sobe + q.fica + q.desce, q.t)
		if k >= .03: Desenho.parte("ch_solto", "monte", Mat.monta(q.x, q.y - .04, q.z, 0, q.g, 0, q.r * 2, q.h * 1.3 * k, q.r * 2), Ve.luz(q.x, q.y + .8, q.z))
	# Tremor leve. A câmera é refeita a cada quadro, então nada se acumula.
	var v: float = CH.tremor * (.15 if Ve.calmo() else 1.0)
	var c := Ve.camera() if v > .01 else null
	if c:
		c.rotation += Vector3(sin(t * 47) * .007 * v, 0, sin(t * 39 + 2) * .008 * v)
		c.position.y += sin(t * 53 + 1) * .035 * v

# ---------- sons: as vozes sintéticas do jogo, pelos nomes de Som em src/jogo.js ----------
class CH_som:
	static func tom(f0: float, f1: float, dur: float, vol: float, tipo := "sine", atraso := 0.0) -> void: Ve.som("tom", [f0, f1, dur, vol, tipo, atraso])
	static func chiado(f: float, dur: float, vol: float, q := 1.0, tipo := "bandpass") -> void: Ve.som("chiado", [f, dur, vol, q, tipo])
	static func sopro(f0: float, f1: float, dur: float, vol: float) -> void: Ve.som("sopro", [f0, f1, dur, vol])
	static func ronco(dt: float, v: float) -> void:
		Chefes.CH.ronco -= dt
		if Chefes.CH.ronco > 0 or v < .03: return
		Chefes.CH.ronco = .2
		chiado(80 + v * 70, .5, v * .8, .8, "lowpass")
		tom(34 + v * 16 + Ve.sorte(4), 28, .42, v * .4, "sawtooth")
	static func urro(v: float) -> void:
		tom(150, 42, 1.7, .5 * v, "sawtooth")
		tom(97, 36, 1.9, .38 * v, "square", .05)
		sopro(300, 900, 1.5, .55 * v)
		chiado(260, 1.6, .5 * v, .7, "lowpass")
	static func areia(v: float) -> void:
		chiado(900, .7, .5 * v, .6)
		chiado(180, .9, .8 * v, .7, "lowpass")
	static func baque(v: float) -> void:
		tom(72, 26, .8, .8 * v, "triangle")
		chiado(120, .9, v, .7, "lowpass")
		chiado(1500, .5, .22 * v)
	static func pedra() -> void:
		chiado(2300, .09, .3, 4)
		tom(420, 300, .06, .14, "square")
	static func carne() -> void:
		chiado(520, .16, .5, 1.5)
		tom(150, 60, .2, .4, "sawtooth")
	static func arfa(v: float) -> void: sopro(190, 420, .9, .34 * v)
	static func sino(n: int) -> void:
		var f: float = [196, 185, 165][n - 1] if n in [1, 2, 3] else 196
		for q in [[1, .5, 3.2], [2.01, .26, 2.4], [2.76, .16, 1.7], [5.4, .07, .8]]: tom(f * q[0], f * q[0] * .995, q[2], q[1])
	static func pio(v: float) -> void:
		tom(620, 210, .5, .3 * v, "sawtooth")
		tom(310, 105, 1.6, .4 * v, "sawtooth", .12)
		tom(96, 40, 2, .5 * v, "square", .15)
		sopro(900, 260, 1.7, .5 * v)
		chiado(300, 1.8, .5 * v, .7, "lowpass")
	static func passo(v: float) -> void:
		tom(58, 34, .22, .5 * v, "triangle")
		chiado(260, .16, .3 * v, .8, "lowpass")
	static func gelo(v: float) -> void:
		chiado(3600, .3, .35 * v, 2)
		tom(1700, 700, .18, .14 * v, "triangle")
		chiado(500, .2, .3 * v)
	static func risca(v: float) -> void: chiado(1200, .22, .3 * v, 3)

# ---------- corpo de chefe grande: pedaços que recebem golpe ----------
# Cada pedaço entra em J.mobs com a própria caixa e repassa tudo ao dono: a vida é uma só.
static func _ferePedaco(_s, d, _kx, _kz, m: Dictionary, i: int) -> int:
	if m.get("ch"): m.ch.ferir.call(d, i)
	return 0
static func _fereCabeca(m, d, _kx, _kz) -> int:
	if m.get("ch"): m.ch.ferir.call(d, 0)
	return 0
static func CH_pedaco(m: Dictionary, i: int) -> Dictionary:
	var s := m.duplicate() # nasce da cabeça: quem percorre J.mobs lê campos que toda criatura tem (fogo, veneno, manso...)
	for k in ["ch", "_v", "_t", "boneco"]: s.erase(k)
	s.merge({"de": m, "i": i, "v": Vector3.ZERO, "l": 0.0, "h": 0.0, "yaw": 0.0, "alvoYaw": 0.0, "fase": 0.0, "dor": 0.0, "espera": 0.0, "medo": 0.0, "veneno": 0.0, "chao": true,
		"d": Ve.ficha(m.d, {"mau": false, "l": 0, "h": 0, "xp": 0, "cai": [], "nasce": null, "ia": Ve.ia_parada, "aoFerir": _ferePedaco.bind(m, i)})}, true) # sem mau: pedaço não ocupa vaga de hostil
	return s
# Prepara a cabeça da luta. A vida nunca chega a zero, senão ferirMob mataria do jeito comum: quem decide a derrota é a luta (c.fatal).
static func CH_chefe(m: Dictionary, c: Dictionary) -> Dictionary:
	m.ch = c
	c.veneno = 0.0
	c.tique = 0.0
	return c
# Veneno do laser: 2 por segundo, como nas outras criaturas. Quem o põe escreve em veneno, do chefe ou de um pedaço; aqui ele vira um só.
static func CH_envenena(m: Dictionary, dt: float) -> void:
	var c: Dictionary = m.ch
	for s in [m] + c.get("partes", []):
		if s.get("veneno", 0) > 0:
			c.veneno = s.veneno
			s.veneno = 0.0
		s.tickVeneno = 0.0
	if not c.veneno > 0 or c.fatal: return
	c.veneno -= dt
	c.tique += dt
	if c.tique < 1: return
	c.tique = 0.0
	m.vida -= 2
	for i in 5:
		var x: float = m.p[0] + Ve.sorte(-1, 1)
		var y: float = m.p[1] + Ve.sorte(.5, m.h if m.h else 1.0)
		Ve.part(x, y, m.p[2] + Ve.sorte(-1, 1), Vector3(.6, 2.4, .2), {"v": Vector3(0, 1.2, 0), "g": 0, "brilho": 1, "vida": .7})
	if m.vida <= 0: c.ferir.call(0, 0)
# Tira do mundo o chefe e os pedaços dele.
static func CH_some(m: Dictionary) -> void:
	J.mobs = J.mobs.filter(func(o): return not is_same(o, m) and not is_same(o.get("de"), m))
	if CH.m != null and is_same(CH.m, m):
		CH.m = null
		CH.tiros.clear()
		CH.gelo.clear()
# Recompensa por conta própria: o caminho comum contaria como vitória sobre o Guardião do Véu.
static func CH_paga(t: String, p: Vector3, dias: int) -> void:
	var D: Dictionary = Dados.ler("MOB")[t]
	for q in D.cai:
		var n: int = q[1] + int(Ve.rnd() * (q[2] - q[1] + 1))
		if not n: continue
		var s := {"k": q[0], "n": n}
		var dur = Dados.ler("itens")[q[0]].get("dur")
		if dur: s.d = dur
		Ve.soltar(s, p + Vector3(0, .6, 0))
	J.j.abates += 1
	var ficha = Ve.registrar(t)
	if ficha: ficha.vencidos += 1
	Ve.conta(t)
	Ve.ganhar(D.xp)
	CH.volta[t] = J.dia + dias
	CH.deve = null
	J.mudou = true
	for i in 4:
		var f: float = [262, 330, 392, 523][i]
		CH_som.tom(f, f, .7, .2, "triangle", i * .13)
static func CH_outro():
	for m in J.mobs:
		if m.d.get("chefe") and not m.get("de"): return m
	return null

# ---------- o sino ----------
# Três toques seguidos acordam o Sandworm. Um ou dois só avisam: dá para desistir.
static func CH_tocaSino(a: Dictionary) -> void:
	var s: Dictionary = CH.sino
	var outro = CH_outro()
	s.n = s.n + 1 if s.t > 0 else 1
	s.t = 12.0
	CH_som.sino(s.n)
	J.golpe = 1.0
	var p := Vector3(a.x + .5, a.y, a.z + .5)
	for i in 16:
		var g := i * Ve.VOLTA / 16
		if CH_solo(p.x + cos(g) * 6, p.z + sin(g) * 6).ok: CH_monte(p.x + cos(g) * 6, p.z + sin(g) * 6, .8, .16 + s.n * .14, .1, .25, .6)
	var cala := ""
	if outro: cala = "Ele já está aqui" if outro.t == "sandworm" else "Há outro chefe acordado. O sino não responde"
	elif not J.dif and not J.criativo: cala = "No modo Calmo, o sino só canta"
	elif CH.volta.get("sandworm", 0) > J.dia: cala = "A areia descansa. O sino só acorda alguém no dia %d" % CH.volta.sandworm
	if cala:
		s.n = 0
		return Ve.recado(cala)
	CH_treme(.3 * s.n)
	CH_som.ronco(1, .3 * s.n)
	if s.n == 1: Ve.recado("O sino canta, e a areia estremece")
	elif s.n == 2: Ve.recado("Algo enorme se virou lá embaixo. Mais um toque e ele sobe")
	else:
		s.n = 0
		if Verme.CH_acordaVerme(p): Ve.recado("O Sandworm acordou")

# ---------- lugares: as mesmas contas de 20-chefes.nucleo.js ----------
static func CH_contexto() -> Dictionary: return {"g": J.g, "seed": J.seed, "MAR": MAR, "livre": _livre}
static func _livre(x: int, z: int, raio: int) -> bool:
	var guarda: Array = J.protege.get("chefes", [])
	for a in range((x - raio) >> 4, ((x + raio) >> 4) + 1):
		for b in range((z - raio) >> 4, ((z + raio) >> 4) + 1):
			if guarda.has((a + 32768) * 65536 + (b + 32768)): return false
	return true
# Arena de chefe? Os robôs perguntam antes de minerar. Vale para a toca inteira, com o túnel, e para as costelas do sino.
static func CH_arenaEm(x: float, y: float, z: float) -> bool:
	for a in [-55, 55]:
		for b in [-55, 55]:
			var t = Urso.tocaDaRegiao(x + a, z + b)
			if t and Urso.dentroDaToca(t, x, y, z): return true
	for s in (J.g.sinosPerto(x, z) if J.g and J.g.has_method("sinosPerto") else []):
		if absf(s.x - x) < 7 and z > s.z - 10 and z < s.z + 11 and y > s.h - 5 and y < s.h + 10: return true
	for f in CH_arenas:
		if f.call(x, y, z): return true
	return false

# ---------- encaixe no jogo ----------
# Recompensa de quem já levou o golpe final: vale mesmo que o chefe saia do mundo ou o jogo feche antes de ela cair.
static func CH_deveDe(m: Dictionary) -> Dictionary:
	var c: Dictionary = m.ch
	if c.get("pos") != null: return {"t": m.t, "p": c.pos}
	return {"t": m.t, "p": Vector3(c.toca[0], CH_chao(c.toca[0], c.toca[1]), c.toca[1]) if c.get("toca") is Array else m.p}
static func tick(dt: float) -> void:
	CH_efeitos(dt)
	if not J.j: return
	CH.sino.t = maxf(0, CH.sino.t - dt)
	if CH.deve and CH.m == null: # o golpe final já tinha sido dado quando o jogo foi fechado ou o chefe saiu do mundo
		var t: String = CH.deve.t
		CH_paga(t, CH.deve.p, 5)
		Ve.recado("A recompensa ficou onde %s caiu" % Dados.ler("MOB")[t].n)
	if CH.retoma:
		var r: Dictionary = CH.retoma
		if Ve.hip(r.centro[0] - J.j.p[0], r.centro[2] - J.j.p[2]) > CH_ARENA or J.estado == "morto": CH.retoma = null
		else:
			r.espera -= dt
			if r.espera <= 0:
				CH.retoma = null
				if CH_LUTA[r.t].acorda.call(r.centro, r.vida): Ve.recado("%s ainda está aqui" % Dados.ler("MOB")[r.t].n)
	# O motor pode tirar o chefe do mundo (longe demais, noite dormida); e um chefe chamado por ovo entra na luta por aqui.
	if CH.m != null and not Ve.vive(CH.m):
		var c = CH.m.get("ch")
		if c and c.fatal and not CH.deve: CH.deve = CH_deveDe(CH.m)
		CH_some(CH.m)
	var m = CH.m
	if m == null:
		for o in J.mobs:
			if CH_LUTA.has(o.t) and not o.get("de"):
				m = o
				break
	if m != null and not m.get("ch"):
		var ha := false
		for o in J.mobs:
			if not is_same(o, m) and o.d.get("chefe") and not o.get("de"): ha = true
		if ha:
			CH_some(m)
			Ve.recado("Um chefe de cada vez")
			m = null
		else: CH_LUTA[m.t].monta.call(m, m.p)
	if m != null:
		CH_envenena(m, dt)
		CH_LUTA[m.t].pensa.call(m, dt)
		if CH.m != null: CH_LUTA[m.t].toca.call(m, dt)
		for s in m.ch.get("partes", []): s.vida = m.vida
	Verme.CH_vermeTiros(dt)
	Urso.CH_gelos(dt)
	Urso.CH_vigiaToca(dt)
	# O Manto segura a queda: conta no máximo a que tira 3 de vida.
	var manto = J.j.veste[1]
	if manto and manto.k == "manto_coruja": J.j.pico = minf(J.j.pico, J.j.p[1] + 6.7)
	# Combinado com o clima: ele lê J.chefeAreia, de 0 a 1.
	var quer: float = [.15, .3, .6, 1.0][m.ch.fase] if m != null and m.t == "sandworm" and m.get("ch") and not m.ch.estado in ["foge", "morre"] else 0.0
	CH.areia += (quer - CH.areia) * minf(1, dt * .8)
	if not quer and CH.areia < .01: CH.areia = 0.0
	J.chefeAreia = CH.areia
static func desenhar(t: float) -> void:
	if not J.j: return
	var m = CH.m
	if m != null and m.get("ch"): CH_LUTA[m.t].desenha.call(m, t)
	Urso.CH_desenhaToca(t)
	CH_desenhaEfeitos(t)
static func usar(a, _item = null) -> bool:
	if not a or a.id != Blocos.num.sino_areia: return false
	CH_tocaSino(a)
	return true
static func aoMudar(x: int, _y: int, z: int, _era = 0, _id = 0) -> void: CH.solo.erase(Vector2i(x, z))
# salvar() zera chefeDia com qualquer chefe vivo, para o Guardião poder voltar. Se o vivo é daqui, a data dele vai junto. Ponto vira lista: o salvamento é JSON.
static func guardar() -> Dictionary:
	var c = CH.m.get("ch") if CH.m != null else null
	var deve = CH.deve if CH.deve else CH_deveDe(CH.m) if c and c.fatal else null
	if deve: deve = {"t": deve.t, "p": [deve.p[0], deve.p[1], deve.p[2]]}
	var luta = CH.retoma
	if c and not c.fatal and c.estado != "foge": luta = {"t": CH.m.t, "vida": CH.m.vida, "centro": c.centro}
	if luta: luta = {"t": luta.t, "vida": luta.vida, "centro": [luta.centro[0], luta.centro[1], luta.centro[2]]}
	return {"volta": CH.volta, "deve": deve, "luta": luta, "chefeDia": J.chefeDia if CH.m != null else null}
static func abrir(d) -> void:
	CH.merge(novo_estado(), true) # no mesmo Dictionary, como no original: quem guardou a referência continua certo
	J.chefeAreia = 0.0
	if not d: return
	for k in d.get("volta", {}): CH.volta[k] = int(d.volta[k])
	if d.get("deve"): CH.deve = {"t": d.deve.t, "p": _ponto(d.deve.p)}
	if d.get("luta"): CH.retoma = {"t": d.luta.t, "vida": float(d.luta.vida), "centro": _ponto(d.luta.centro), "espera": 3.0}
	if d.get("chefeDia") != null: J.chefeDia = d.chefeDia
static func _ponto(p) -> Vector3: return Vector3(p[0], p[1], p[2])
static func liga() -> void:
	Verme.liga()
	Urso.liga()
	for k in ["sandworm", "urso"]:
		Dados.ler("MOB")[k].merge({"desenha": true, "ia": Ve.ia_parada, "aoFerir": _fereCabeca}, true)
	Frentes.nova({"nome": "chefes", "tick": tick, "desenhar": desenhar, "usar": usar, "aoMudar": aoMudar, "guardar": guardar, "abrir": abrir})
