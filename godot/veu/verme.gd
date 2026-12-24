class_name Verme
# Porte de src/frentes/20-chefes-b-sandworm.js (corpo, curvas e pose) e 20-chefes-c-sandworm-luta.js (a luta do Sandworm).
# O corpo inteiro é uma função do tempo (CH_arco, CH_engolida, CH_jorro): pose, colisão e provas usam a mesma conta.

# ---------- corpo: aros atrás da cabeça ----------
const CH_ESC := [1.0, 1.0, 1.03, 1.06, 1.06, 1.05, 1.02, .98, .93, .87, .8, .72, .63, .54, .45]
const CH_NA := 15
const CH_RAIO := 1.45
const CH_EIXO := [.1, 1.24]
static var CH_LONGE := _longe()
static var CH_JUNTAS := {} # junta → peça
static var CH_PECAS := _pecas() # peças de cada aro

static func _longe() -> Array:
	var l := [0.0]
	for i in range(1, CH_NA): l.append(l[i - 1] + (1.75 if i == 1 else 1.4 * (CH_ESC[i] + CH_ESC[i - 1]) / 2))
	return l
static func _pecas() -> Array:
	CH_JUNTAS = {"cabeca": "cabeca"}
	for i in 8: CH_JUNTAS["p%d" % i] = "petala"
	for i in 3: CH_JUNTAS["d%d" % i] = "anel"
	var r := [CH_JUNTAS.keys()]
	for i in range(1, CH_NA):
		var l := ["m%d" % i]
		CH_JUNTAS[l[0]] = "miolo" if i < CH_NA - 1 else "cauda"
		if i < CH_NA - 1:
			for L in ["D", "E"]:
				l.append("c%s%d" % [L, i])
				CH_JUNTAS[l[-1]] = "casca" + "ABCBAC"[i % 6] + L
			if i > 1 and i < 11:
				for L in ["D", "E"]:
					l.append("n%s%d" % [L, i])
					CH_JUNTAS[l[-1]] = "pa" + L
		r.append(l)
	return r
static func CH_novoCorpo() -> Dictionary:
	var a := []
	for e in CH_ESC: a.append({"x": 0.0, "y": 0.0, "z": 0.0, "pit": 0.0, "yaw": 0.0, "rol": 0.0, "e": e, "fora": false})
	return {"a": a, "boca": 0.0, "abre": 0.0, "nado": 0.0}

# Escreve em M as matrizes de todas as peças a partir dos aros.
static func CH_poseVerme(c: Dictionary, t: float, M: Dictionary) -> void:
	var q: Dictionary = c.a[0]
	var boca: float = c.boca
	var giro := t * (1.2 + boca * 3)
	Ve.por(M, "cabeca", "", q.x, q.y, q.z, q.pit, q.yaw, q.rol, q.e)
	for i in 8:
		Ve.por(M, "g%d" % i, "cabeca", 0, 0, 0, 0, 0, i * Ve.VOLTA / 8)
		Ve.por(M, "p%d" % i, "g%d" % i, 0, 1.24, -.62, Ve.mistura(-.34, .95, boca) + sin(t * 7 + i * 2.4) * .05 * boca)
	for i in 3:
		var d: Array = [[.98, -.5, 1.0], [.8, -.06, -1.3], [.6, .36, 1.7]][i]
		Ve.por(M, "d%d" % i, "cabeca", 0, 0, d[1] - boca * .12, 0, 0, giro * d[2], Vector3(d[0], d[0], 1))
	for i in range(1, CH_NA):
		var s: Dictionary = c.a[i]
		var mi := "m%d" % i
		Ve.por(M, mi, "", s.x, s.y, s.z, s.pit, s.yaw, s.rol, s.e)
		if i == CH_NA - 1: continue
		# Fechadas, as lajes escondem a brasa. Abertas, sobem, giram para trás e mostram o vão.
		var arfa: float = c.abre * (1 + sin(t * 6 - i * .5) * .22)
		for l in [1, -1]: Ve.por(M, "c%s%d" % ["D" if l > 0 else "E", i], mi, l * CH_EIXO[0], CH_EIXO[1] + arfa * .06, arfa * .08, arfa * -.05, 0, l * arfa * .52)
		if i > 1 and i < 11:
			var r: float = sin(t * 9 - i * .9) * c.nado
			for l in [1, -1]: Ve.por(M, "n%s%d" % ["D" if l > 0 else "E", i], mi, l * 1.08, -.42, -.1, r * .25, l * (-.25 - r * .5), l * (-.15 + r * .3))

# ---------- as curvas ----------
# Uma forma é a inclinação ao longo do comprimento. Misturar inclinações dobra o corpo sem esticar nem encolher.
class Forma:
	const PASSO := .25
	var P := PackedFloat64Array()
	var comp := PackedFloat64Array([0.0])
	var marcas := PackedInt32Array()
	func _init(pontos: Array) -> void:
		var n := pontos.size()
		var X := PackedFloat64Array()
		var Y := PackedFloat64Array()
		for i in n - 1:
			var a: Array = pontos[maxi(0, i - 1)]
			var b: Array = pontos[i]
			var c: Array = pontos[i + 1]
			var d: Array = pontos[mini(n - 1, i + 2)]
			marcas.append(X.size())
			for k in 24:
				var u := k / 24.0
				X.append(.5 * (2 * b[0] + (c[0] - a[0]) * u + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * u * u + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * u * u * u))
				Y.append(.5 * (2 * b[1] + (c[1] - a[1]) * u + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * u * u + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * u * u * u))
		X.append(pontos[n - 1][0])
		Y.append(pontos[n - 1][1])
		marcas.append(X.size() - 1)
		var S := 0.0
		for i in range(1, X.size()):
			S += Ve.hip(X[i] - X[i - 1], Y[i] - Y[i - 1])
			comp.append(S)
		var s := 0.0
		var i := 1
		while s <= S:
			while i < X.size() - 1 and comp[i] < s: i += 1
			var g := atan2(Y[i] - Y[i - 1], X[i] - X[i - 1])
			if P.size(): g = P[-1] + Ve.voltas(g - P[-1])
			P.append(g)
			s += PASSO
	func em(i: int) -> float: return comp[marcas[i]]
	func ang(s: float) -> float:
		var q := clampf(s / PASSO, 0, P.size() - 1)
		var i := mini(P.size() - 2, floori(q))
		return P[i] + (P[i + 1] - P[i]) * (q - i)

# ---------- os golpes, cada um uma função do tempo ----------
# o: { x, z, yaw }, onde a areia se abre e para onde ele vai. chao(x, z): altura da areia. v: ritmo, 1 na primeira fase.
# em(t, corpo) põe o corpo no lugar e devolve { bate, aberto }: se o corpo machuca e se as lajes estão abertas.
const CH_deita := 1.05 # altura do eixo do corpo deitado
const CH_ARCO_L := 14.0 # onde a boca bate no chão e onde ele para, a partir da saída
const CH_ARCO_P := 19.0

static func CH_perto(o: Dictionary, chao: Callable) -> Callable: return func(f: float) -> float: return chao.call(o.x - sin(o.yaw) * f, o.z - cos(o.yaw) * f)
static func CH_tombo(y0: float, c: Callable) -> Forma:
	var d := CH_deita
	return Forma.new([[0, y0 - 30], [0, y0 - 2.2], [.3, y0 - .3], [1.5, y0 + 1.35], [3.4, maxf(y0, c.call(3.4)) + 1.6], [5.6, c.call(5.6) + d + .1], [7.4, c.call(7.4) + d], [11, c.call(11) + d]])

class Golpe:
	var tipo: String
	var o: Dictionary
	var marcos: Dictionary
	var buracos: Array
	var perigo # [distância, raio] ou null
	var tiros := []
	var curvas: Callable # monta A, B e o que depende delas, no primeiro em(): a escolha do golpe compara vários e usa um
	var A: Forma
	var B: Forma
	var pa: float
	var pb: float
	var v: float
	var sai: float
	var T: float
	var dura: float
	var y: float # yP + CH_deita no arco; y0 - 2.2 nos outros
	var alto: float
	var sobe: float
	var tomba: float
	# O instante em conta: _ang e _onda leem daqui.
	var _t: float
	var _w: float
	var _arfa: float
	var _treme: float
	var _ergue: float
	var _agita: float
	var _puxa: float
	var _ruge: float
	var _vivo: float

	func _ang(s: float) -> float:
		var a := A.ang(pa + s)
		if _w: a += (B.ang(pb + s) - a) * _w
		var arco := tipo == "arco"
		if _arfa: a += _arfa * (Ve.suave(-6, 0, s) if arco else Ve.suave(3, 9, s))
		if _treme: a += _treme * Ve.suave(1, 8, s)
		if _vivo and (_puxa or tipo != "engolida"): a += (sin(_t * 1.7 - s * .35) * .07 + _puxa + _ruge * (sin(_t * 40) * .025 - .03)) * _vivo * Ve.suave(2, 9, s)
		if _ergue: a += _ergue * (Ve.suave(-6.5, -1, s) * (1 - Ve.suave(-1, 1, s) * .5) if arco else Ve.suave(2, 8, s))
		if _agita: a += _agita * sin(s * .9 + _t * 21) * .2 * (Ve.suave(-16, -2, s) if arco else Ve.suave(0, 8, s))
		return a
	func _onda(i: float) -> float:
		if tipo == "arco": return sin(i * .62 + 1) * .75 * _w * Ve.suave(0, 3, i) if _w else 0.0
		return sin(_t * 1.3 - i * .5) * .35 * _vivo * Ve.suave(7, 0, i) if _vivo else 0.0
	# Parte da âncora (s0 no ponto f, y), vai até a cabeça em h e volta pelo corpo, um passo de cada vez.
	func _traca(corpo: Dictionary, s0: float, f: float, Y: float, h: float) -> void:
		var s := s0
		var dx := -sin(o.yaw)
		var dz := -cos(o.yaw)
		for i in range(-1, CH_NA):
			var alvo: float = h if i < 0 else h - Verme.CH_LONGE[i]
			while absf(alvo - s) > 1e-6:
				var d := clampf(alvo - s, -.25, .25)
				var a := _ang(s + d / 2)
				f += cos(a) * d
				Y += sin(a) * d
				s += d
			if i < 0: continue
			var q: Dictionary = corpo.a[i]
			var l := 0.0
			var k := 0.0
			if _w or _vivo:
				l = _onda(i)
				k = (_onda(i - .5) - _onda(i + .5)) / 1.4
			q.x = o.x + dx * f - dz * l
			q.z = o.z + dz * f + dx * l
			q.y = Y
			q.pit = _ang(s)
			q.yaw = atan2(dz * k - dx, -dz - dx * k) if k else o.yaw
			q.rol = 0.0
	func em(t: float, corpo: Dictionary, ergue := 0.0, agita := 0.0) -> Dictionary:
		if not A: curvas.call(self)
		_t = t
		_ergue = ergue
		_agita = agita
		var m := marcos
		var abre := Ve.suave(m.aberto - .3, m.aberto, t) * (1 - Ve.suave(m.fecha - .15, m.fecha + .1, t))
		if tipo == "arco":
			var u := Ve.trava(t / T)
			_w = pow(Ve.trava((t - m.cai) / (.6 / sqrt(v))), 2)
			var e := Ve.trava((t - m.fecha) / dura)
			var h: float = Ve.mistura(sai - 3.5, 0, 1 - pow(1 - u, 1.55)) if t < m.fecha else (.25 * e + .75 * e * e) * (A.em(15) - pa - 1)
			var folga := 1.0 if t > T and t < m.fecha else 0.0
			_arfa = sin(t * 2.6) * .03 * folga
			# A âncora do arco é o ponto onde a cabeça para. Um pouco antes dela o corpo já está no chão nas duas formas.
			var f := CH_ARCO_P
			var y_ := y
			var s := 0.0
			while s > -2.2 + 1e-6:
				var a := Ve.mistura(A.ang(pa + s - .1), B.ang(pb + s - .1), _w)
				f -= cos(a) * .2
				y_ -= sin(a) * .2
				s -= .2
			_traca(corpo, -2.2, f, y_, h)
			corpo.boca = maxf(maxf(Ve.suave(.25 * T, .55 * T, t) * (1 - Ve.suave(m.cai - .08, m.cai + .06, t)), folga * (.34 + sin(t * 2.6) * .1)) if t < m.fecha else (1 - Ve.suave(0, .12, e)) * .3, agita)
			corpo.abre = abre
			corpo.nado = .12 + agita if folga else 1.0
			return {"bate": t < m.aberto - .25, "aberto": t >= m.aberto - .15 and t < m.fecha}
		var e := Ve.trava((t - m.fecha) / (m.fim - m.fecha))
		var folga := 1.0 if t > m.cai and t < m.fecha else 0.0
		_arfa = sin(t * 2.6) * .03 * folga
		if tipo == "engolida":
			var u := Ve.trava(t / sobe)
			_w = pow(Ve.trava((t - tomba) / .75), 2.2)
			_treme = sin(t * 34) * .035 if t > sobe and t < tomba else 0.0
			_traca(corpo, 0, 0, y, Ve.mistura(-3.4, alto, 1 - pow(1 - u, 2)) if t < m.fecha else Ve.mistura(alto, -4.5, e * e * (1.6 - .6 * e)))
			corpo.boca = maxf(maxf(maxf(1 - Ve.suave(sobe * .75, sobe * .95, t), Ve.suave(tomba, m.cai - .1, t) * (1 - Ve.suave(m.cai - .05, m.cai + .1, t)) * .8), folga * (.34 + sin(t * 2.6) * .1)) if t < m.fecha else (1 - Ve.suave(0, .2, e)) * .3, agita)
			corpo.abre = abre
			corpo.nado = .12 + agita if folga else .8
			return {"bate": t < sobe + .1 or t > tomba + .15 and t < m.cai + .05, "aberto": t >= m.aberto - .15 and t < m.fecha}
		var entrada := tipo == "entrada"
		var u := Ve.suave(0, sobe, t)
		_w = 0.0 if entrada else pow(Ve.trava((t - tomba) / .8), 2.2)
		_vivo = (1 - _w) * u
		# Antes de cada rajada a cabeça recua; no disparo, vai para a frente.
		_puxa = 0.0
		for s in tiros: _puxa += Ve.suave(s - .5, s - .06, t) * (1 - Ve.suave(s - .06, s + .06, t)) * .3 - Ve.suave(s - .05, s + .04, t) * (1 - Ve.suave(s + .04, s + .4, t)) * .25
		_ruge = Ve.suave(1.2, 1.5, t) * (1 - Ve.suave(2.7, 3.1, t)) if entrada else 0.0
		_traca(corpo, 0, 0, y, Ve.mistura(-3.4, alto, u) if t < m.fecha else Ve.mistura(alto, -4.5, e * e * (1.6 - .6 * e)))
		var boca := 0.0
		for s in tiros: boca = maxf(boca, Ve.suave(s - .45, s - .1, t) * (1 - Ve.suave(s + .15, s + .4, t)))
		corpo.boca = maxf(maxf(maxf(boca, _ruge), maxf(folga * (.34 + sin(t * 2.6) * .1), agita)), _vivo * .14)
		corpo.abre = _ruge * .5 if entrada else abre
		corpo.nado = .12 + agita if folga else .5
		return {"bate": t < sobe * .8 or not entrada and t > tomba + .2 and t < m.cai + .05, "aberto": not entrada and t >= m.aberto - .15 and t < m.fecha}

static func CH_arco(o: Dictionary, chao: Callable, v := 1.0, pausa := 3.6) -> Golpe:
	var g := Golpe.new()
	g.tipo = "arco"
	g.o = o
	g.v = v
	g.T = 1.85 / v
	g.dura = 2 / v
	var aberto := g.T + .35
	var fecha := aberto + pausa
	g.marcos = {"bate": 0.0, "cai": g.T * .66, "aberto": aberto, "fecha": fecha, "fim": fecha + g.dura}
	g.buracos = [[0.0, 0.0, g.marcos.cai + 1.4], [24.0, fecha, g.marcos.fim + .4]]
	g.perigo = [CH_ARCO_L, 2.6]
	g.curvas = _curvasArco.bind(chao)
	return g
static func _curvasArco(g: Golpe, chao: Callable) -> void:
	var c := CH_perto(g.o, chao)
	var d := CH_deita
	var y0: float = c.call(0)
	var yL: float = c.call(CH_ARCO_L)
	var yP: float = c.call(CH_ARCO_P)
	var yE: float = c.call(24)
	var alto := maxf(maxf(y0, yL), c.call(7)) + 6.8
	var some := [[21.2, maxf(yP, c.call(21)) + 1.7], [23.4, yE + .9], [24.8, yE - 1.8], [25.4, yE - 7], [25.6, yE - 30]]
	g.A = Forma.new([[-2.4, y0 - 26], [-1.9, y0 - 8], [-1, y0 - 3], [.6, y0 + 1.2], [3, y0 + 4.9], [6.8, alto], [10.6, yL + 5.2], [13.2, yL + 2.3], [15.4, c.call(15.4) + d + .1], [17.2, c.call(17.2) + d], [CH_ARCO_P, yP + d]] + some)
	g.B = Forma.new([[-1.6, y0 - 26], [-1.4, y0 - 7], [-.7, y0 - 2.4], [.8, y0 + .3], [3, c.call(3) + d + .15], [6, c.call(6) + d], [9, c.call(9) + d], [12, c.call(12) + d], [15.4, c.call(15.4) + d], [17.2, c.call(17.2) + d], [CH_ARCO_P, yP + d]] + some)
	g.pa = g.A.em(10)
	g.pb = g.B.em(10)
	g.sai = g.A.em(3) - g.pa
	g.y = yP + d
# Engolida e jorro: em pé (pe: os pontos acima do buraco, a partir de y0) e tombado na areia.
static func _curvasPe(g: Golpe, chao: Callable, pe: Array) -> void:
	var c := CH_perto(g.o, chao)
	var y0: float = c.call(0)
	g.A = Forma.new([[0, y0 - 30], [0, y0 - 2.2]] + pe.map(func(q): return [q[0], y0 + q[1]]))
	g.B = CH_tombo(y0, c)
	g.pa = g.A.em(1)
	g.pb = g.B.em(1)
	g.y = y0 - 2.2
static func CH_engolida(o: Dictionary, chao: Callable, v := 1.0, pausa := 3.6) -> Golpe:
	var g := Golpe.new()
	g.tipo = "engolida"
	g.o = o
	g.v = v
	g.alto = 9.6
	g.sobe = .6 / sqrt(v)
	g.tomba = g.sobe + .75 / v
	var cai := g.tomba + .75
	var aberto := cai + .2
	var fecha := aberto + pausa
	g.marcos = {"bate": 0.0, "cai": cai, "aberto": aberto, "fecha": fecha, "fim": fecha + 1.5 / v}
	g.buracos = [[0.0, 0.0, g.marcos.fim]]
	g.perigo = [0.0, 2.9]
	g.curvas = _curvasPe.bind(chao, [[.1, 2], [.35, 5], [1, 9]])
	return g
# Erguido como uma cobra: jorra areia, cansa e tomba para a frente. tiros: quando cada rajada sai.
static func CH_jorro(o: Dictionary, chao: Callable, v := 1.0, pausa := 3.6, tiros := 3, entrada := false) -> Golpe:
	var g := Golpe.new()
	g.tipo = "entrada" if entrada else "jorro"
	g.o = o
	g.v = v
	g.alto = 10
	g.sobe = 1.1 / v
	for i in tiros if not entrada else 0: g.tiros.append(g.sobe + .75 / v + i * .85 / v)
	g.tomba = 3.3 if entrada else g.tiros[-1] + .55
	var cai := g.tomba + .8
	var aberto := cai + .2
	var fecha := g.tomba if entrada else aberto + pausa
	g.marcos = {"bate": 0.0, "cai": cai, "aberto": aberto, "fecha": fecha, "fim": fecha + 1.5 / v}
	g.buracos = [[0.0, 0.0, g.marcos.fim]]
	g.curvas = _curvasPe.bind(chao, [[-.5, 1.4], [-.7, 4], [.2, 6.2], [2, 7], [3.6, 6.5]])
	return g

# ---------- derrota ----------
const CH_MORTE := {"tomba": 1.9, "desfaz": 2.2, "passo": .09, "fim": 2.2 + .09 * 15 + .5}
static func CH_morrer(t: float) -> Dictionary: return {"agita": Ve.suave(0, .25, t) * (1 - Ve.suave(1.6, 2.3, t)), "ergue": .3 * Ve.suave(.2, .9, t) * (1 - Ve.suave(CH_MORTE.tomba - .1, CH_MORTE.tomba + .25, t))}
static func CH_desfezEm(i: int) -> float: return CH_MORTE.desfaz + (CH_NA - 1 - i) * CH_MORTE.passo
static func CH_desfaz(corpo: Dictionary, t: float) -> void:
	for i in CH_NA:
		var s: Dictionary = corpo.a[i]
		var k := Ve.suave(0, .45, t - CH_desfezEm(i))
		s.e = CH_ESC[i] * (1 - k * .999)
		s.y -= k * 1.1
	corpo.abre = maxf(corpo.abre, 1)

# ====================== A LUTA ======================
const CH_FASES := [1.0, .75, .5, .25]
const CH_VEL := [1.0, 1.08, 1.16, 1.34]
const CH_ORDEM := [["arco"], ["engolida", "arco"], ["jorro", "engolida", "arco"], ["duplo", "jorro", "duplo", "engolida"]]
const CH_DANO := {"corpo": 5, "boca": 6, "engole": 8, "areia": 3}
const CH_AVISO := {"arco": 1.5, "engolida": 1.7, "jorro": 1.0, "entrada": .6}
static var _M := {}

static func CH_faseDe(m: Dictionary) -> int:
	var f := 0
	for i in 4:
		if m.vida <= m.d.vida * CH_FASES[i]: f = i
	return f
# Começa a luta em volta de centro. A cabeça é o mob; os outros aros entram e saem de J.mobs com ela.
static func CH_acordaVerme(centro: Vector3, vida = null):
	if Chefes.CH_outro(): return null
	var m = Ve.criarMob("sandworm", centro - Vector3(0, 6, 0))
	if m == null: return null
	if vida: m.vida = vida
	return CH_montaVerme(m, centro)
static func CH_montaVerme(m: Dictionary, centro: Vector3) -> Dictionary:
	var j: Dictionary = J.j
	var a := Ve.sorte(6.28)
	Chefes.CH.m = m
	Chefes.CH.solo.clear()
	m.l = 0.0
	m.h = 0.0
	m.p = centro - Vector3(0, 6, 0)
	m.yaw = 0.0
	m.alvoYaw = 0.0
	m.v = Vector3.ZERO
	var dor := []
	dor.resize(CH_NA)
	dor.fill(0.0)
	var c := Chefes.CH_chefe(m, {"estado": "chega", "t": 0.0, "centro": centro, "toca": [j.p[0] + cos(a) * 30, j.p[2] + sin(a) * 30], "vel": [0.0, 0.0], "corpo": CH_novoCorpo(), "dor": dor, "golpe": null, "vez": 0, "fila": [], "fase": 0, "sem": 0.0, "longe": 0.0, "pegou": false, "gira": 1 if Ve.rnd() < .5 else -1, "passo": 0.0, "busca": null, "fatal": false, "aberto": false, "emenda": false, "bate": false, "antes": 0.0, "ant": null, "re": 0.0, "arfa": 0.0, "ferir": _fere.bind(m)})
	c.partes = []
	for i in range(1, CH_NA): c.partes.append(Chefes.CH_pedaco(m, i))
	J.mobs.append_array(c.partes)
	return m
static func _fere(d: float, i: int, m: Dictionary) -> void: CH_fereVerme(m, d, i)
static func CH_fereVerme(m: Dictionary, d: float, i: int) -> void:
	var c: Dictionary = m.ch
	var q: Dictionary = c.corpo.a[i]
	if c.fatal or not c.estado in ["golpe", "aviso", "ronda"]:
		if d > 0 and c.estado != "morre": Chefes.CH_som.pedra()
		return
	if d > 0:
		m.vida -= d * (1.25 if c.aberto else .5)
		m.dor = 0.0
		c.dor[i] = .22
		if c.aberto:
			Chefes.CH_som.carne()
			Chefes.CH_som.tom(90, 48, .3, .3, "sawtooth")
		else: Chefes.CH_som.pedra()
		Chefes.CH_jorra(q.x, q.y + .6, q.z, 9 if c.aberto else 4, {"forca": 4.0, "abre": .9, "tam": .2, "chao": Chefes.CH_chao(q.x, q.z)})
	if m.vida <= 0:
		m.vida = Chefes.CH_QUASE
		c.fatal = true

# ---------- escolha do golpe ----------
# Onde ele mira: a areia sob o alvo ou, se o alvo subiu numa obra ou saiu da areia, a mais próxima até 8 blocos.
static func CH_mira(p: Vector3):
	if Chefes.CH_livre(p.x, p.z, 2): return [p.x, p.z]
	var r := 2.0
	while r <= 8:
		for i in 12:
			var a := i * Ve.VOLTA / 12 + r
			var x := p.x + cos(a) * r
			var z := p.z + sin(a) * r
			if Chefes.CH_livre(x, z, 2): return [x, z]
		r += 1.5
	return null
# Tenta um giro por vez e devolve o golpe pronto, ou null. Nenhum buraco se abre a menos de 3 blocos de uma obra.
static func CH_tenta(tipo: String, alvo: Array, yaw: float, v: float, pausa: float) -> Golpe:
	var dx := -sin(yaw)
	var dz := -cos(yaw)
	var chao := Chefes.CH_chao
	if tipo == "arco":
		var o := {"x": alvo[0] - dx * CH_ARCO_L, "z": alvo[1] - dz * CH_ARCO_L, "yaw": yaw}
		return CH_arco(o, chao, v, pausa) if Chefes.CH_livre(o.x, o.z, 3.2) and Chefes.CH_livre(o.x + dx * 24, o.z + dz * 24, 2.6) and Chefes.CH_faixa(o, -2, 26) else null
	if tipo == "engolida":
		var o := {"x": alvo[0], "z": alvo[1], "yaw": yaw}
		return CH_engolida(o, chao, v, pausa) if Chefes.CH_livre(o.x, o.z, 3.2) and Chefes.CH_faixa(o, 0, 10) else null
	var entrada := tipo == "entrada"
	var d := 11 if entrada else 13 # o jorro tomba na frente do alvo, não em cima
	var o := {"x": alvo[0] - dx * d, "z": alvo[1] - dz * d, "yaw": yaw}
	return CH_jorro(o, chao, v, pausa, 4 if v > 1.3 else 3, entrada) if Chefes.CH_livre(o.x, o.z, 3.2) and Chefes.CH_faixa(o, 0, 3 if entrada else 11) else null
# Procura aos poucos, três giros por quadro, e fica com a saída mais perto de onde o rastro está.
static func CH_procura(c: Dictionary, tipo: String, alvo: Array, v: float, pausa: float, dt: float) -> Golpe:
	if c.busca == null: c.busca = {"t": 0.0, "g": null, "d": 1e9}
	var b: Dictionary = c.busca
	b.t += dt
	for i in 3:
		var g := CH_tenta(tipo, alvo, Ve.sorte(6.28), v, pausa)
		var d := Ve.hip(g.o.x - c.toca[0], g.o.z - c.toca[1]) if g else 1e9
		if d < b.d:
			b.d = d
			b.g = g
	return b.g

# ---------- a cada quadro ----------
static func CH_anda(c: Dictionary, x: float, z: float, vel: float, dt: float) -> float: # o rastro persegue um ponto e levanta a areia por onde passa
	var dx: float = x - c.toca[0]
	var dz: float = z - c.toca[1]
	var d := Ve.hip(dx, dz)
	if d == 0: d = 1
	var k := minf(1, dt * 5)
	var alvo := minf(vel, d * 4)
	c.vel[0] += (dx / d * alvo - c.vel[0]) * k
	c.vel[1] += (dz / d * alvo - c.vel[1]) * k
	c.toca[0] += c.vel[0] * dt
	c.toca[1] += c.vel[1] * dt
	var v := Ve.hip(c.vel[0], c.vel[1])
	c.passo += v * dt
	var X: float = c.toca[0]
	var Z: float = c.toca[1]
	var s := Chefes.CH_solo(X, Z)
	if s.ok and c.passo > .62:
		c.passo = 0.0
		for i in 2:
			var mx := X + Ve.sorte(-.8, .8)
			var mz := Z + Ve.sorte(-.8, .8)
			var r := Ve.sorte(.8, 1.35)
			Chefes.CH_monte(mx, mz, r, Ve.sorte(.7, 1.35) * minf(1, .35 + v / 9), .15, .1, 1.2)
		Chefes.CH_jorra(X, s.y + .3, Z, 2, {"forca": 3.4, "abre": .9, "tam": .26, "chao": s.y})
		if Ve.rnd() < .3: Chefes.CH_nuvem(X, s.y + .2, Z, 1, {"tam": 1.0})
	return d
static func _novo(c: Dictionary, e: String, extra := {}) -> void:
	c.estado = e
	c.t = 0.0
	c.busca = null
	c.merge(extra, true)
static func _na_linha(o: Dictionary, f: float) -> Vector2: return Vector2(o.x - sin(o.yaw) * f, o.z - cos(o.yaw) * f)

static func CH_vermePensa(m: Dictionary, dt: float) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var jp: Vector3 = j.p
	var fase := CH_faseDe(m)
	var v: float = CH_VEL[fase]
	var chefeP := Vector3(c.toca[0], jp.y, c.toca[1])
	c.t += dt
	c.fase = fase
	c.aberto = false
	for i in CH_NA: c.dor[i] = maxf(0, c.dor[i] - dt)
	var clima: Dictionary = J.clima if J.clima else {}
	var forca = clima.get("n", 1)
	var vento: float = clima.get("i", 0) * (forca if forca else 1) / 3.0 if Oficios.tempoEm(jp.x, jp.z) == "areia" else 0.0 # força da tempestade, de 0 a 1
	var alvo = CH_mira(jp)
	var fundo := jp.y - Chefes.CH_chao(jp.x, jp.z)
	var longe := Ve.hip(jp.x - c.centro[0], jp.z - c.centro[2]) > Chefes.CH_ARENA
	# A luta anda com os golpes: o centro da arena vai atrás do jogador a 1,5 bloco por segundo. Quem corre para longe ainda sai dela.
	var cx: float = jp.x - c.centro[0]
	var cz: float = jp.z - c.centro[2]
	var cd := Ve.hip(cx, cz)
	if cd > 0: c.centro += Vector3(cx, 0, cz) / cd * minf(cd, dt * 1.5)
	# Fugir, morrer ou sumir da areia encerra a luta sem castigo: ele volta para o fundo.
	c.longe = c.longe + dt if longe else 0.0
	c.sem = 0.0 if alvo and fundo > -7 else c.sem + dt # quem cai numa gruta tem 14 s para subir
	if c.estado != "foge" and c.estado != "morre" and (J.estado == "morto" or c.longe > 3 or c.sem > 14):
		if c.fatal: return CH_vermePaga(m, alvo)
		if c.estado != "golpe" or c.t > c.golpe.marcos.fim - .2:
			c.estado = "foge"
			c.t = 0.0
			if J.estado != "morto": Ve.recado("O Sandworm voltou para o fundo")
			return
	match c.estado:
		"chega": # primeiro o tremor e o rastro, de longe; só depois ele se mostra, e nunca debaixo do jogador
			var d := CH_anda(c, jp.x, jp.z, 4 if c.t < 1.2 else 11, dt)
			var p := Ve.trava(1 - (d - 10) / 22)
			Chefes.CH_som.ronco(dt, .25 + p * .75)
			Chefes.CH_treme(.25 + p * .6)
			if c.t > 2.4 and d < 14 or c.t > 7:
				var g: Golpe = CH_procura(c, "entrada", alvo, 1, 0, dt) if alvo else null
				if g and c.busca.t > .25: _novo(c, "aviso", {"golpe": g, "pegou": true})
				elif c.busca and c.busca.t > 2: _novo(c, "ronda")
		"ronda": # dá a volta no jogador enquanto escolhe
			var a: float = atan2(c.toca[1] - jp.z, c.toca[0] - jp.x) + c.gira * .55
			CH_anda(c, jp.x + cos(a) * 12, jp.z + sin(a) * 12, 9.5 * v, dt)
			Chefes.CH_som.ronco(dt, .4 * Chefes.CH_alto(chefeP))
			Chefes.CH_treme(.28, chefeP)
			var espera := 0.0 if c.fatal else .1 if c.fila else 2.1 / v
			if not c.fila:
				var k: String = CH_ORDEM[fase][c.vez % CH_ORDEM[fase].size()]
				c.fila = ["arco!", "arco"] if k == "duplo" else [k]
			if c.t > espera - .5 and alvo:
				var emenda: bool = c.fila[0].ends_with("!")
				var g := CH_procura(c, c.fila[0].replace("!", ""), alvo, v, .12 if emenda else 4.6 if fase == 3 else 3.7 - fase * .15, dt)
				if g and c.busca.t > .35 and c.t > espera:
					c.fila.pop_front()
					if not c.fila: c.vez += 1
					_novo(c, "aviso", {"golpe": g, "pegou": false, "emenda": emenda})
				elif c.busca.t > 3: # sem lugar para este: tenta outro
					c.fila = [["arco", "engolida", "jorro"][int(Ve.rnd() * 3)]]
					c.busca = null
			if c.fatal and c.t > 8: return CH_vermePaga(m, alvo)
		"aviso": # vai até a saída. O alvo ainda é seguido no começo, e trava no fim, para dar tempo de sair da frente
			var g: Golpe = c.golpe
			var T: float = CH_AVISO[g.tipo] / sqrt(v) * (1 + vento * .25)
			var falta: float = T - c.t
			var d := CH_anda(c, g.o.x, g.o.z, 17, dt)
			Chefes.CH_som.ronco(dt, .6 + .4 * c.t / T)
			Chefes.CH_treme(.3 + .4 * c.t / T, chefeP)
			if g.tipo in ["arco", "engolida"] and falta > .75 and alvo:
				c.re -= dt
				if c.re <= 0:
					c.re = .15
					var n := CH_tenta(g.tipo, alvo, g.o.yaw, v, g.marcos.fecha - g.marcos.aberto)
					if n: c.golpe = n
			if falta <= 0 and (d < 3 or falta < -1): # a obra pode ter crescido desde a escolha: confere de novo antes de abrir a areia
				if not Chefes.CH_livre(g.o.x, g.o.z, 3.2): return _novo(c, "ronda")
				_novo(c, "golpe", {"antes": 0.0})
				Chefes.CH_derruba(g.o, 27 if g.tipo == "arco" else 12)
				var y := Chefes.CH_chao(g.o.x, g.o.z)
				var p := Vector3(g.o.x, y, g.o.z)
				Chefes.CH_jorra(p.x, y, p.z, 70, {"forca": 9.0, "abre": 1.8, "tam": .5, "chao": y})
				Chefes.CH_nuvem(p.x, y, p.z, 16, {"r": 2.0, "tam": 2.0})
				Chefes.CH_som.areia(Chefes.CH_alto(p))
				Chefes.CH_treme(1, p)
				if g.tipo != "jorro": Chefes.CH_som.urro(.5 * Chefes.CH_alto(p))
		"golpe":
			if _golpe(m, c, j, fase, dt): return
		"morre":
			if _morre(m, c): return
		"foge":
			var a := atan2(c.toca[1] - jp.z, c.toca[0] - jp.x)
			CH_anda(c, jp.x + cos(a) * 60, jp.z + sin(a) * 60, 12, dt)
			Chefes.CH_som.ronco(dt, .5 * Chefes.CH_alto(chefeP))
			if c.t > 3: return Chefes.CH_some(m)
	if c.estado != "golpe" and c.estado != "morre":
		for q in c.corpo.a: q.y = -60.0 # enterrado
	CH_vermeCaixas(m)
# Devolve true quando a luta mudou de mãos neste quadro: quem chamou não mexe mais nas caixas.
static func _golpe(m: Dictionary, c: Dictionary, j: Dictionary, fase: int, dt: float) -> bool:
	var g: Golpe = c.golpe
	var M_ := g.marcos
	var antes: float = c.antes
	var passou := func(k: float) -> bool: return antes < k and c.t >= k
	c.antes = c.t
	var e := g.em(c.t, c.corpo)
	c.aberto = e.aberto and not c.emenda
	c.bate = e.bate
	var A: Array = c.corpo.a
	var q: Dictionary = A[0]
	var qp := Vector3(q.x, q.y, q.z)
	for b in g.buracos:
		if passou.call(b[1]) or b[1] == 0 and antes == 0:
			var l := _na_linha(g.o, b[0])
			Chefes.CH_borda(l.x, l.y, 2.1, b[2] - b[1])
	# Areia que cai e espirra enquanto o corpo corre pelo buraco.
	var v0: float = (qp - c.ant).length() / maxf(dt, 1e-3) if c.ant != null else 0.0
	c.ant = qp
	if v0 > 3 and v0 < 90:
		for b in g.buracos:
			if c.t >= b[1] and c.t < b[2] and Ve.rnd() < dt * 34:
				var l := _na_linha(g.o, b[0])
				var y := Chefes.CH_chao(l.x, l.y)
				Chefes.CH_jorra(l.x, y, l.y, 3, {"forca": 5.0, "abre": 1.9, "tam": .36, "chao": y})
				if Ve.rnd() < .25: Chefes.CH_nuvem(l.x, y, l.y, 1, {"r": 2.0})
	if v0 > 3 and Ve.rnd() < dt * 40: # escorre do lombo
		var s: Dictionary = Ve.pega(A)
		var y := Chefes.CH_chao(s.x, s.z)
		if s.y > y: Chefes.CH_jorra(s.x, s.y, s.z, 1, {"forca": 1.5, "abre": 1.2, "tam": .28, "chao": y})
	if g.tipo == "entrada":
		if passou.call(1.25):
			Chefes.CH_som.urro(1)
			Chefes.CH_treme(1.2)
	else:
		if passou.call(M_.cai):
			var p := Vector3(q.x, Chefes.CH_chao(q.x, q.z), q.z)
			Chefes.CH_som.baque(Chefes.CH_alto(p))
			Chefes.CH_treme(1.3, p)
			for i in 7:
				var s: Dictionary = A[i]
				var Y := Chefes.CH_chao(s.x, s.z)
				if s.y < Y + 4:
					Chefes.CH_jorra(s.x, Y, s.z, 9, {"forca": 5.5, "abre": 1.7, "tam": .4, "chao": Y})
					Chefes.CH_nuvem(s.x, Y, s.z, 3, {"r": 2.0, "tam": 1.8})
		if c.aberto:
			c.arfa -= dt
			if c.arfa <= 0:
				c.arfa = 1.2
				Chefes.CH_som.arfa(Chefes.CH_alto(qp))
		if passou.call(M_.fecha) and not c.emenda:
			Chefes.CH_som.areia(.7 * Chefes.CH_alto(qp))
			Chefes.CH_treme(.6, qp)
		for s in g.tiros:
			if passou.call(s): CH_cospe(q, j, fase)
		if c.fatal and e.aberto:
			_novo(c, "morre", {"fixo": antes, "antesM": 0.0})
			Chefes.CH_som.urro(1)
			Chefes.CH.deve = {"t": m.t, "p": Vector3(q.x, Chefes.CH_chao(q.x, q.z), q.z)}
			Ve.recado("O Sandworm tombou")
			return true
	if c.t >= M_.fim:
		c.toca = [q.x, q.z]
		c.vel = [0.0, 0.0]
		c.ant = null
		_novo(c, "ronda", {"golpe": null})
	return false
static func _morre(m: Dictionary, c: Dictionary) -> bool:
	var s := CH_morrer(c.t)
	var q: Array = c.corpo.a
	c.golpe.em(c.fixo, c.corpo, s.ergue, s.agita)
	CH_desfaz(c.corpo, c.t)
	Chefes.CH_treme(s.agita, Vector3(q[0].x, q[0].y, q[0].z))
	var antes: float = c.antesM
	if antes < CH_MORTE.tomba and c.t >= CH_MORTE.tomba:
		Chefes.CH_som.baque(1)
		Chefes.CH_treme(1.2)
		for i in 6: Chefes.CH_nuvem(q[i].x, Chefes.CH_chao(q[i].x, q[i].z), q[i].z, 3, {"r": 2.0, "tam": 1.8})
	for i in CH_NA:
		var k := CH_desfezEm(i) + .08
		if not (antes < k and c.t >= k): continue
		var y := Chefes.CH_chao(q[i].x, q[i].z)
		if q[i].y > y - 1.6:
			Chefes.CH_jorra(q[i].x, maxf(y, q[i].y), q[i].z, 26, {"forca": 4.0, "abre": 1.4, "tam": .5, "chao": y})
			Chefes.CH_nuvem(q[i].x, y + .5, q[i].z, 4, {"r": 1.4, "tam": 1.9})
			Chefes.CH_monte(q[i].x, q[i].z, 1.5, .8, 2.5, .2, 4)
			Chefes.CH_som.chiado(700, .4, .3, .7)
	c.antesM = c.t
	if c.t >= CH_desfezEm(0) + .3:
		CH_vermePaga(m)
		return true
	return false
static func CH_vermePaga(m: Dictionary, alvo = null) -> void:
	var deve = Chefes.CH.deve
	var p: Vector3 = deve.p if deve else Vector3(alvo[0], Chefes.CH_chao(alvo[0], alvo[1]), alvo[1]) if alvo else J.j.p
	Chefes.CH_some(m)
	Chefes.CH_paga("sandworm", p, 5)
	Ve.recado("O Sandworm virou areia. O sino só canta de novo daqui a cinco dias")
	Ve.salvar()
# Leva as caixas para onde o corpo está. Aro enterrado não tem caixa: fica logo abaixo do rastro, porque o motor tira do mundo quem passa de 78 blocos.
static func CH_vermeCaixas(m: Dictionary) -> void:
	var c: Dictionary = m.ch
	var fundo := Chefes.CH_chao(c.toca[0], c.toca[1]) - 5
	for i in CH_NA:
		var q: Dictionary = c.corpo.a[i]
		var o: Dictionary = c.partes[i - 1] if i else m
		var R_: float = CH_RAIO * q.e
		q.fora = q.y > Chefes.CH_chao(q.x, q.z) - R_ * .7 and q.e > .1
		o.l = R_ * .92 if q.fora else 0.0
		o.h = R_ * 1.9 if q.fora else 0.0
		o.p = Vector3(q.x, q.y - R_ * .95, q.z) if q.fora else Vector3(c.toca[0], fundo, c.toca[1])
	m.yaw = c.corpo.a[0].yaw
	m.v = Vector3.ZERO
# ---------- contato: cada aro empurra, e machuca se estiver no meio do golpe ----------
static func CH_vermeToca(m: Dictionary, _dt := 0.0) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	if c.estado != "golpe" and c.estado != "morre" or J.estado == "morto" or j.get("barco") != null: return
	for i in CH_NA:
		var q: Dictionary = c.corpo.a[i]
		if not q.fora: continue
		var R_: float = CH_RAIO * q.e + .3
		var py := Ve.trava(q.y, j.p[1], j.p[1] + j.h)
		var nx: float = j.p[0] - q.x
		var ny: float = py - q.y
		var nz: float = j.p[2] - q.z
		var d := Ve.hip(nx, ny, nz)
		if d >= R_: continue
		var h := Ve.hip(nx, nz)
		if h < .05:
			nx = cos(q.yaw)
			nz = -sin(q.yaw)
		else:
			nx /= h
			nz /= h
		ny = ny / d if d > .01 else 0.0
		var engole: bool = c.golpe.tipo == "engolida"
		if c.estado == "golpe" and c.bate and not c.pegou:
			c.pegou = true
			Ve.ferir(CH_DANO.engole if engole else CH_DANO.boca if i < 2 else CH_DANO.corpo, "foi engolido pela areia" if engole else "foi atropelado pelo Sandworm", nx * 9, nz * 9)
		var f := minf(.5, R_ - d)
		if ny > .6 and not (engole and c.bate): # dá para subir no lombo dele; na engolida, ele joga para o lado
			Ve.eixo(j, 1, f)
			if j.v[1] <= 0:
				j.v[1] = 0.0
				j.chao = true
				j.pico = j.p[1]
		else:
			Ve.eixo(j, 0, nx * f)
			Ve.eixo(j, 2, nz * f)
# ---------- jorro ----------
static func CH_cospe(q: Dictionary, j: Dictionary, fase: int) -> void: # um torrão no alvo e os outros em volta; a sombra de cada um já fica marcada no chão
	var T := 1.15
	var de := Vector3(q.x - sin(q.yaw) * cos(q.pit) * 2, q.y + sin(q.pit) * 2, q.z - cos(q.yaw) * cos(q.pit) * 2)
	Chefes.CH_som.areia(.8 * Chefes.CH_alto(de))
	Chefes.CH_som.sopro(500, 160, .5, .5 * Chefes.CH_alto(de))
	Chefes.CH_nuvem(de.x, de.y, de.z, 5, {"r": 1.0, "tam": 1.5, "sobe": 2.0})
	for i in 7 if fase > 2 else 5:
		var a := i * 2.4 + Ve.sorte(1)
		var r := Ve.sorte(2, 4.6) if i else 0.0
		var x: float = j.p[0] + j.v[0] * .35 + cos(a) * r
		var z: float = j.p[2] + j.v[2] * .35 + sin(a) * r
		var y := Chefes.CH_chao(x, z)
		Chefes.CH.tiros.append({"p": de, "v": Vector3((x - de.x) / T, (y - de.y) / T + 7 * T, (z - de.z) / T), "t": 0.0, "T": T, "x": x, "z": z})
static func CH_vermeTiros(dt: float) -> void:
	if not Chefes.CH.tiros: return
	var j: Dictionary = J.j
	var fica := []
	for q in Chefes.CH.tiros:
		q.t += dt
		q.v.y -= 14 * dt
		q.p += q.v * dt
		var p: Vector3 = q.p
		var id := Ve.bloco(p.x, p.y, p.z)
		var perto := Ve.hip(p.x - j.p[0], p.y - j.p[1] - .9, p.z - j.p[2])
		if Ve.rnd() < dt * 26: Chefes.CH_jorra(p.x, p.y, p.z, 1, {"forca": 1.0, "abre": .3, "tam": .22, "chao": Chefes.CH_chao(p.x, p.z)})
		if perto > 1.25 and not (Blocos.SOLIDO[id] and id != Blocos.num.espinheiro) and q.t < 3:
			fica.append(q)
			continue
		if perto < 1.7: Ve.ferir(CH_DANO.areia, "foi soterrado pelo Sandworm", q.v.x * .4, q.v.z * .4)
		var y := maxf(p.y, Chefes.CH_chao(p.x, p.z) - 1)
		Chefes.CH_jorra(p.x, y + .3, p.z, 12, {"forca": 4.5, "abre": .8, "tam": .32, "chao": y})
		Chefes.CH_nuvem(p.x, y + .3, p.z, 2, {"r": .7, "tam": 1.3})
		Chefes.CH_som.chiado(500, .3, .35 * Chefes.CH_alto(p))
	Chefes.CH.tiros = fica

# ---------- desenho ----------
static func CH_desenhaLuta(m: Dictionary, t: float) -> void:
	var c: Dictionary = m.ch
	var g: Golpe = c.golpe
	if c.estado == "golpe" or c.estado == "morre":
		CH_poseVerme(c.corpo, t, _M)
		for i in CH_NA:
			var q: Dictionary = c.corpo.a[i]
			var y := Chefes.CH_chao(q.x, q.z)
			if not q.fora and q.y < y - 2.4 or q.e < .02: continue
			var L := Ve.luz(q.x, maxf(q.y, y) + 1.7, q.z)
			var dor: bool = c.dor[i] > 0
			for k in CH_PECAS[i]: Desenho.parte("sandworm", CH_JUNTAS[k], _M[k], L, 1 if dor else 0, Ve.DOR if dor else null)
	if g and g.perigo:
		var p := -1.0
		if c.estado == "aviso": p = Ve.trava(c.t / CH_AVISO[g.tipo])
		elif c.estado == "golpe" and c.t < g.marcos.cai * .9 and g.tipo == "arco": p = 1
		var l := _na_linha(g.o, g.perigo[0])
		if p >= 0: Chefes.CH_circulo(l.x, l.y, g.perigo[1], p, t)
	for q in Chefes.CH.tiros: Chefes.CH_circulo(q.x, q.z, 1.2, Ve.trava(q.t / q.T), t)
static func liga() -> void:
	Chefes.CH_LUTA.sandworm = {"fases": CH_FASES, "pensa": CH_vermePensa, "monta": CH_montaVerme, "acorda": CH_acordaVerme, "toca": CH_vermeToca, "desenha": CH_desenhaLuta}
