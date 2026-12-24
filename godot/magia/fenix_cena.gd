class_name FenixCena
# Porte de src/frentes/60-fenix-c-cena.js: marcas no chão, ovo, ave, fogo, sinais de longe e sons da Fênix. Tudo é desenhado peça a peça, por Desenho.
const F := preload("res://magia/fora.gd")
const M := preload("res://magia/magias.gd")
const VOLTA := TAU
const FX_ACESO := Vector3(3, .95, .16)
static var tempo := 0.0 # U.uTempo
static func _fx() -> Dictionary: return Fenix.FX

# ---------- sons: os números do original ----------
static func FX_som(nome: String, a: Array) -> void:
	match nome:
		"grito":
			var v: float = a[0]
			var k: float = a[1] if a.size() > 1 else 1.0
			F.tom([980 * k, 420 * k, .9, .22 * v, "sawtooth"])
			F.tom([1480 * k, 610 * k, .7, .12 * v, "square", .05])
			F.tom([240 * k, 90 * k, 1.4, .34 * v, "sawtooth", .08])
			F.sopro([1800 * k, 500 * k, 1.2, .5 * v])
			F.chiado([420, 1.2, .3 * v, .8])
		"asa":
			F.sopro([140, 520, .55, .5 * a[0]])
			F.chiado([210, .35, .35 * a[0], .7, "lowpass"])
		"lasca":
			F.chiado([5200, .22, .35 * a[0], 3])
			F.tom([2600, 1500, .16, .12 * a[0], "triangle"])
			F.tom([3400, 2100, .12, .08 * a[0], "triangle", .05])
		"racha":
			F.chiado([1700, .16, .6 * a[0], 3])
			F.tom([320, 90, .2, .3 * a[0], "square"])
			F.chiado([3800, .3, .25 * a[0], 2])
		"pulso":
			F.tom([62, 40, .5, .6 * a[0], "triangle"])
			F.tom([58, 38, .45, .4 * a[0], "triangle", .22])
		"fogo":
			F.chiado([520, a[0], .7 * a[1], .6, "lowpass"])
			F.sopro([260, 900, a[0], .5 * a[1]])
			F.tom([70, 48, a[0], .35 * a[1], "sawtooth"])
		"puxa":
			F.sopro([300, 1900, a[0], .3 * a[1]])
			F.tom([90, 260, a[0], .2 * a[1], "sawtooth"])

# ---------- faíscas, poeira e lascas ----------
static func FX_brasas(p: Vector3, n: int, f: float) -> void:
	for i in n: F.part(p.x + F.sorte(-.8, .8), p.y + F.sorte(-.4, .6), p.z + F.sorte(-.8, .8), FX_ACESO, {"v": Vector3(F.sorte(-f, f), F.sorte(f * .4, f * 1.6), F.sorte(-f, f)), "vida": F.sorte(.6, 1.3), "tam": F.sorte(.1, .22), "brilho": 1.2, "g": 6.0})
static func FX_poeira(p: Vector3, n: int) -> void:
	for i in n:
		var a := F.sorte(6.28)
		var r := F.sorte(1, 4)
		F.part(p.x + cos(a) * r, p.y + .2, p.z + sin(a) * r, Vector3(.2, .18, .2) if i % 4 else FX_ACESO, {"v": Vector3(cos(a) * F.sorte(2, 5), F.sorte(.6, 2.6), sin(a) * F.sorte(2, 5)), "vida": F.sorte(.7, 1.4), "tam": F.sorte(.16, .34), "g": 4.0, "brilho": 0.0 if i % 4 else 1.0})
# Lascas que voam e param no chão: malha própria, para não gastar as partículas dos outros.
static func FX_cacos(p: Vector3, n: int, f: float) -> void:
	var l: Array = _fx().cacos
	for i in n:
		if l.size() >= 90: break
		l.append({"p": Vector3(p.x + F.sorte(-.5, .5), p.y + F.sorte(-.5, .5), p.z + F.sorte(-.5, .5)), "v": Vector3(F.sorte(-f, f), F.sorte(f * .5, f * 1.4), F.sorte(-f, f)), "g": F.sorte(6), "t": 0.0, "vida": F.sorte(1.4, 2.8), "tam": F.sorte(.35, .95)})
static func FX_estoura(L: Dictionary, n: int) -> void:
	FX_cacos(Vector3(L.x, L.ninho + 1.8, L.z), n, 7)
	FX_brasas(Vector3(L.x, L.ninho + 1.5, L.z), 26, 6)
static func FX_cenaTick(dt: float) -> void:
	tempo += dt
	var fica := []
	for q in _fx().cacos:
		q.t += dt
		q.v.y -= 18 * dt
		var y: float = q.p.y + q.v.y * dt
		if F.solido(F.bloco(floori(q.p.x), floori(y), floori(q.p.z))): q.v = Vector3(q.v.x * .5, 0, q.v.z * .5)
		else: q.p.y = y
		q.p.x += q.v.x * dt
		q.p.z += q.v.z * dt
		if q.t < q.vida: fica.append(q)
	_fx().cacos = fica
	var m = F.CH().m
	if m != null and m.t == "fenix" and m.get("ch") and F.opcao("particulas", true) and F.r() < dt * 16: # cinza que cai: só enfeite
		var L: Dictionary = m.ch.lugar
		var a := F.sorte(6.28)
		var r := sqrt(F.r()) * 21
		F.part(L.x + cos(a) * r, L.y + F.sorte(5, 12), L.z + sin(a) * r, Vector3(2.4, .6, .1) if F.r() < .25 else Vector3(.26, .24, .26), {"v": Vector3(F.sorte(-.5, .5), F.sorte(-1, -.4), F.sorte(-.5, .5)), "g": 0.0, "vida": 4.0, "tam": F.sorte(.05, .11), "brilho": 0.0})

# ---------- desenho ----------
static func _parte(modelo: String, nome: String, m: Transform3D, luz: Vector3, cor = null) -> void: F.parte(modelo, nome, m, luz, cor)
static func _camera() -> Vector3: return F.camera()
# O chão racha em brasa na altura de cada coluna. k: 0 a 1; perto de 1 a pedra inteira arde. O ritmo também avisa: a luz corre na direção em que o golpe vem.
static func FX_ladrilho(L: Dictionary, X: int, Z: int, k: float, sombra := 0.0) -> void:
	if k < .05 and sombra < .05: return
	var y := Fenix.FX_chao(L, X, Z)
	var s := 1 - sombra
	F.peca(Mat.monta(X + .5, y + .02, Z + .5, 0, 0, 0, 1, .06, 1), Vector3((.35 + k * 2.6) * s, (.05 + k * k * .85) * s, (.012 + k * k * .12) * s), Vector3(15, 0, 0), {"redondo": 0.0, "brilho": M.suave(.55, 1, k) * .5 * s, "lado": F.textura("fx_brasa")})
static func FX_marcas(m: Dictionary, t: float) -> void:
	var c: Dictionary = m.ch
	var L: Dictionary = c.lugar
	var g = c.golpe
	var v: float = Fenix.FX_VEL[c.fase]
	if c.estado == "mergulho" and g: # linha de brasa com setas de luz, e a sombra dela correndo até o alvo
		var M_ := 1.35 / v
		var fim := M_ + .85 / v
		var p := M.trava(c.t / fim)
		if c.t <= fim + .7:
			var dx: float = g.d[0]
			var dz: float = g.d[1]
			var s0 := M.mistura(-Fenix.FX_FAIXA - 5, Fenix.FX_FAIXA, M.trava((c.t - M_ * .6) / (fim - M_ * .6 + .6)))
			for X in range(floori(g.P[0] - 11), floori(g.P[0] + 11) + 1):
				for Z in range(floori(g.P[1] - 11), floori(g.P[1] + 11) + 1):
					var a: float = X + .5 - g.P[0]
					var b: float = Z + .5 - g.P[1]
					var s := a * dx + b * dz
					var w := absf(b * dx - a * dz)
					if absf(s) > Fenix.FX_FAIXA + .5 or w > Fenix.FX_LARGO + .3: continue
					var seta := .5 + .5 * sin((s + w * .9) * 1.3 - t * 11)
					FX_ladrilho(L, X, Z, M.trava((.5 if g.trava else .16) + (.35 if w > Fenix.FX_LARGO - .7 else 0.0) + seta * (.5 if g.trava else .28) * (.4 + p)), M.suave(2.6, .8, M.hip(s - s0, w)) * .85 if g.trava else 0.0)
		else: return
	elif c.estado == "rajada" and g and g.p < 1.25: # raios que acendem de dentro para fora
		var frente: float = g.r0 - 1 + M.trava(g.p * 1.5) * 15
		_cada(L, 9, L.fim, func(X, Z, _r, _a):
			var ex: float = X + .5 - g.x
			var ez: float = Z + .5 - g.z
			var r := M.hip(ex, ez)
			var a := atan2(ez, ex)
			for b in g.n:
				if absf(M.voltas(a - g.a - (b - (g.n - 1) / 2.0) * Fenix.FX_LEQUE)) * r > .75: continue
				if r <= frente: FX_ladrilho(L, X, Z, M.trava(.3 + g.p * .4 + .3 * sin(r * 1.6 - t * 13)))
				return)
	elif c.estado == "sopro" and g and c.t > c.voo.T: # o arco inteiro aparece fraco; acende perto de onde o fogo está
		_cada(L, 9, L.fim - 1, func(X, Z, _r, a):
			var q: float = M.voltas(a - g.a0) * g.s
			if q < -.06 or q > 1.9: return
			var perto := exp(-pow(M.voltas(a - g.a) * g.s / .16, 2))
			FX_ladrilho(L, X, Z, M.trava(g.p * (.14 + .16 * sin(q * 16 - t * 9)) + (perto if g.liga else g.p * perto * .8))))
	for q in _fx().colunas:
		if q.foi: continue
		var p := M.trava(q.t / q.espera)
		var r := ceili(q.r)
		for a in range(-r, r + 1):
			for b in range(-r, r + 1):
				var X := floori(q.x) + a
				var Z := floori(q.z) + b
				var d := M.hip(X + .5 - q.x, Z + .5 - q.z)
				if d < q.r + .35: FX_ladrilho(L, X, Z, .35 + p * .5 if d > q.r - .9 else .55 + p * .4 if p > 1 - d / q.r * .7 - .15 else .06)
static func _cada(L: Dictionary, r0: float, r1: float, faz: Callable) -> void:
	for X in range(floori(L.x - r1), floori(L.x + r1) + 1):
		for Z in range(floori(L.z - r1), floori(L.z + r1) + 1):
			var dx: float = X + .5 - L.x
			var dz: float = Z + .5 - L.z
			var r := M.hip(dx, dz)
			if r > r0 and r < r1: faz.call(X, Z, r, atan2(dz, dx))

const FX_FILEIRAS := [[.0, .62, 7, .5], [.55, .98, 8, .16], [1.2, .92, 7, -.14], [1.85, .56, 5, -.42]] # [altura, raio, quantas, inclinação]
static func FX_desenhaOvo(L: Dictionary, abre: float, calor: float, t: float) -> void:
	var luz := Vector3(12, 9, 4)
	var bate := 1 + sin(t * 3.4) * .012 * calor
	var y0: float = L.ninho - .1
	if abre < .98: _parte("fx_solto", "bOvo", Mat.monta(L.x, y0, L.z, 0, 0, 0, bate, bate, bate), luz, FenixModelo.FX_cor(calor))
	for i in 4:
		var f: Array = FX_FILEIRAS[i]
		for k in f[2]:
			var a: float = (k + (i % 2) * .5) * VOLTA / f[2]
			var q: float = f[1] + abre * .5
			_parte("fx_solto", "petala", Mat.monta(L.x + sin(a) * q, y0 + f[0] * (1 - abre * .45), L.z + cos(a) * q, f[3] + abre * (1.25 + i * .12), a, 0), luz)
# A luz do magma chega por baixo: há um mínimo, e a ave se lê em qualquer canto do céu.
static func FX_luz(p: Vector3) -> Vector3: return F.luzEm(p).max(Vector3(8, 6, 6))
static func FX_desenhaAve(m: Dictionary, t: float, dt := 1 / 60.0) -> void:
	var e := FenixModelo.FX_visual(m, dt)
	var luz := FX_luz(Vector3(m.p[0], m.p[1] + Fenix.FX_MEIO, m.p[2]))
	var W := FenixModelo.FX_poseAve(e, m, t)
	var base := Mat.monta(m.p[0], m.p[1], m.p[2], 0, m.yaw, 0)
	var calor: float = m.ch.calor + (.7 if m.dor > 0 else 0.0) # o golpe acende as fissuras; a pedra continua pedra
	for j in FenixModelo.FX_JUNTAS: _parte("fenix", FenixModelo.FX_JUNTAS[j], base * W[j], luz, FenixModelo.FX_corDe(j, calor) if j[0] == "b" else null)
static func FX_desenha(m: Dictionary, t: float) -> void:
	var c: Dictionary = m.ch
	var L: Dictionary = c.lugar
	if (c.estado == "brasa" or c.estado == "acorda") and not (c.estado == "acorda" and c.t > 3): FX_desenhaOvo(L, _fx().ovo.abre, c.calor, t)
	if c.estado != "brasa" and not (c.estado == "acorda" and c.t < 1.5): FX_desenhaAve(m, t)
	FX_marcas(m, t)
	# Fogo colado na câmera taparia a tela inteira: quem está dentro vê as labaredas em volta, e não um clarão.
	var cam := _camera()
	var longe := func(p: Vector3, r: float) -> bool: return M.hip(p.x - cam.x, (p.y - cam.y) * .6, p.z - cam.z) > r
	var fogo := Vector3(15, 0, 0)
	for q in _fx().tiros: _parte("fx_solto", "lasca", Mat.monta(q.x, q.y, q.z, 0, atan2(-cos(q.a), -sin(q.a)), t * 14 + q.g, 1.25, 1.25, 1.25), Vector3(12, 8, 6))
	# Sopro: cone de labaredas que cai do bico até o anel, sempre no ângulo em que fere.
	if c.estado == "sopro" and c.golpe and c.golpe.liga and c.t < c.voo.T + 1.5 / Fenix.FX_VEL[c.fase] + 1.9 / (.56 * Fenix.FX_VEL[c.fase]):
		var o := Fenix.FX_bico(m)
		var a: float = c.golpe.a
		var r0 := M.hip(o.x - L.x, o.z - L.z)
		for i in 46:
			var k := fmod(i / 46.0 + t * 1.7, 1.0)
			var r := M.mistura(r0, 19, k)
			var x: float = L.x + cos(a) * r
			var z: float = L.z + sin(a) * r
			var l := k * 1.5
			var p := Vector3(x + sin(i * 7.3 + t * 9) * l * .8, M.mistura(o.y, Fenix.FX_chao(L, x, z) + .5, M.suave(0, .55, k)) + absf(sin(i * 3.1 + t * 11)) * l, z + cos(i * 5.7 + t * 8) * l * .8)
			var s := .5 + k * 1.5
			var q := 1 - k * .8
			if longe.call(p, 1.6 + s * .5): _parte("fx_solto", "brasa", Mat.monta(p.x, p.y, p.z, i * 3, i + t * 6, i, s * .8, s * 1.7, s * .8), fogo, [1, .55, .2, 1.4] if q > .6 else [1, .26, .035, 1.1] if q > .25 else [.5, .07, .02, .6])
	for q in _fx().colunas: # em pé e juntas: um miolo claro e labaredas finas em volta, que sobem afinando
		if not q.foi: continue
		var k: float = (q.t - q.espera) / .9
		var some := 1 - M.suave(.55, 1, k)
		var sobe := M.suave(0, .16, k)
		for i in 40:
			var h := fmod(i / 40.0 + t * 1.9, 1.0)
			var a := i * 2.4 + t * 3
			var dentro := i % 4 == 0
			var r: float = q.r * (.16 if dentro else .62) * (1 - h * .55)
			var l := (.62 if dentro else .42) * (1 - h * .6) * some
			var x: float = q.x + cos(a) * r
			var z: float = q.z + sin(a) * r
			if l < .03 or not longe.call(Vector3(x, cam.y, z), 2.4 if dentro else 1.1): continue
			_parte("fx_solto", "brasa", Mat.monta(x, q.y + .3 + h * 7.6 * sobe, z, sin(t * 7 + i) * .09, a, cos(t * 6 + i * 1.7) * .09, l, (3.4 if dentro else 2.3) * (1 - h * .35) * some, l), fogo, [1, .6, .22, 1.35] if dentro else [1, .3, .045, 1.15] if h < .45 else [.75, .11, .02, .8])

# ---------- sinal de longe ----------
# Coluna de brasa que sobe da cratera viva. Vencida a Fênix, ela se apaga: dá para saber de longe se vale a viagem.
static func FX_desenhaSinais(t: float) -> void:
	var cam := _camera()
	var m = F.CH().m
	for l in _fx().vigia.sinais:
		var longe := M.hip(l.x - cam.x, l.z - cam.z)
		if m != null and m.t == "fenix" and m.get("ch") and m.ch.lugar.k == l.k or longe > 620: continue
		var perto := M.suave(18, 46, longe) # de dentro da cratera ela atrapalharia a vista
		var nevoa := exp(pow(longe * F.nev(), 3))
		var fura := minf(9, nevoa) # a névoa come o brilho na mesma conta: é um farol, tem de atravessá-la, até onde dá
		if perto < .02 or nevoa > 60: continue
		for i in 54:
			var h := fmod(i / 54.0 + t * .035, 1.0)
			var a := i * 2.4 + t * .5 + h * 5
			var r := .5 + (i % 3) * .5 + h * 4
			var s := (1.3 + longe * .008) * sin(minf(1, h * 5) * 1.57) * (1 - h * .75) * perto
			_parte("fx_solto", "brasa", Mat.monta(l.x + .5 + cos(a) * r + h * 7, l.y + 2 + h * 74, l.z + .5 + sin(a) * r, 0, a, 0, s * .8, s * 3.4, s * .8), Vector3(15, 0, 0), [fura, (.2 + h * .14) * fura, .03 * fura, 1.7 * (.75 + .25 * sin(t * 5 + i * 1.9))])
# As garras enquanto o chunk delas não tem malha: a silhueta não muda na chegada, e nenhuma ponta fica solta no ar.
static func FX_desenhaGarras() -> void:
	var cam := _camera()
	for l in _fx().vigia.garras:
		if M.hip(l.x - cam.x, l.z - cam.z) > F.longe() + 30: continue
		if not l.has("chifres"): l.chifres = F.lugar("fenix", "chifres", [l])
		if not l.chifres: continue
		for i in range(0, l.chifres.size(), 2):
			var c: Dictionary = l.chifres[i]
			if F.pronto(floori(c.x) >> 4, floori(c.z) >> 4): continue
			var d := maxf(1, c.r * 1.8)
			F.peca(Mat.monta(c.x, c.y, c.z, 0, 0, 0, d, 1.7, d), Vector3.ONE, Vector3(15, 0, 0), {"lado": F.textura("basalto"), "redondo": 0.0})
static func FX_desenhaCena(t: float) -> void:
	var cam := _camera()
	for q in _fx().cacos:
		var s: float = q.tam * (1 - M.suave(.7, 1, q.t / q.vida))
		var anda := 1 if q.v.y else 0
		_parte("fx_solto", "lasca", Mat.monta(q.p.x, q.p.y, q.p.z, q.g + q.t * 6 * anda, q.g * 2, q.t * 3 * anda, s, s, s), F.luzEm(q.p + Vector3(0, .4, 0)))
	var w: Dictionary = _fx().vigia
	var m = F.CH().m
	if w.ovo and w.l and (m == null or m.t != "fenix") and M.hip(w.l.x - cam.x, w.l.z - cam.z) < 110: FX_desenhaOvo(w.l, _fx().ovo.abre, _fx().ovo.calor, t)
	FX_desenhaGarras()
	FX_desenhaSinais(t)
