class_name FenixModelo
# Porte da pose e da brasa de src/frentes/60-fenix-a-modelo.js. A luta escreve intenções em m.ch.pose; aqui elas viram movimento, suavizadas no estado visual (e), que não é do jogo.
# As malhas são as aprovadas, exportadas do original; só a pose e a cor são contas daqui.
const M := preload("res://magia/magias.gd")
const FX_PRIM := 7
const FX_SEC := 6
const FX_TER := 3
const FX_LADOS := [[1, "D"], [-1, "E"]]
const FX_TAM := 1.2
const FX_POSE := ["voa", "bate", "abre", "mergulha", "sopra", "boca", "crista", "cansa", "cai", "rabo", "arfa", "rola", "olha", "mira"]
const FX_PRESSA := {"boca": 12.0, "mergulha": 7.0, "abre": 7.0, "voa": 6.0, "cai": 3.5, "arfa": 9.0, "rola": 5.0, "olha": 6.0, "crista": 8.0}
const FX_RETRATO := {"abre": .45, "crista": .7}
static var FX_JUNTAS := _juntas() # junta → parte
static func _juntas() -> Dictionary:
	var j := {"bCorpo": "bCorpo", "corpo": "corpo"}
	for i in [1, 2, 3, 4]:
		j["bCo%d" % i] = "bColo"
		j["co%d" % i] = "colo"
	j.merge({"cabeca": "cabeca", "bOlhos": "bOlhos", "crista": "crista", "mandibula": "mandibula", "bBoca": "bBoca"})
	for q in FX_LADOS:
		var L: String = q[1]
		for a in [["um", "umero"], ["ul", "ulna"], ["ma", "mao"], ["bUm", "bUm"], ["bUl", "bUl"], ["bMa", "bMa"]]: j[a[0] + L] = a[1] + L
		for a in [["p", FX_PRIM, "remP", "bRemP"], ["s", FX_SEC, "remS", "bRemS"], ["t", FX_TER, "remS", "bRemS"]]:
			for i in a[1]:
				j["%s%d%s" % [a[0], i, L]] = a[2]
				j["b%s%d%s" % [a[0], i, L]] = a[3]
		j["cx" + L] = "coxa"
		j["ta" + L] = "tarso"
		j["pe" + L] = "pe"
	for i in 3:
		for k in 3:
			j["ra%d%d" % [i, k]] = "cauda"
			j["bra%d%d" % [i, k]] = "bCauda"
		j["ol%d" % i] = "olho"
		j["bol%d" % i] = "bOlho"
	return j
static var _colada := RegEx.create_from_string("^b(p|s|t|ra|ol)\\d")
static var _coladas := FX_JUNTAS.keys().filter(func(j): return _colada.search(j) != null)
static var _brasas := FX_JUNTAS.keys().filter(func(j): return j[0] == "b")

# Cor da brasa pelo calor: 0 apagada, .6 em voo, 1 acordada, 1,6 antes do sopro. [r, g, b, luz].
static func FX_cor(c: float) -> Array:
	var k := M.trava(c / .6)
	var q := M.trava((c - .6) / .5)
	var b := M.trava((c - 1.05) / .6)
	return [M.mistura(.02, .72, k) + q * .28, M.mistura(.012, .1, k) + q * .2 + b * .4, M.mistura(.016, .018, k) + q * .03 + b * .22, k * .5 + q * .4 + b * .5]
static func FX_ehBrasa(j: String) -> bool: return j[0] == "b"
# Os fios ardem um pouco mais que o corpo, e os olhos, bem mais. Sem calor, tudo vira pedra.
static func FX_corDe(j: String, c: float) -> Array: return FX_cor(minf(1.5, c * 1.9) if j == "bOlhos" else c * 1.4 if j in _coladas else c)

# estadoVisual() do jogo, só com o que a ave usa.
static func FX_visual(m: Dictionary, dt: float) -> Dictionary:
	if not m.get("fx_e"): m.fx_e = {"dor": 0.0, "s": float(m.get("fase", 0.0)), "bat": 0.0, "t0": null, "q": {}}
	var e: Dictionary = m.fx_e
	e.dor += ((1.0 if m.dor > 0 else 0.0) - e.dor) * (1 - exp(-maxf(0, dt) * 18))
	return e
static func _seguir(q: Dictionary, k: String, alvo: float, pressa: float, dt: float) -> float:
	q[k] += (alvo - q[k]) * (1 - exp(-dt * pressa))
	return q[k]
static func _dobrar(hy: float, hz: float, ay: float, az: float, l1: float, l2: float, joelho: float) -> Array:
	var f := hz - az
	var d := hy - ay
	var L := M.trava(M.hip(f, d), absf(l1 - l2) + .003, l1 + l2 - .003)
	var th := atan2(f, d)
	var a := th + joelho * acos(M.trava((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
	return [a, atan2(sin(th) * L - sin(a) * l1, cos(th) * L - cos(a) * l1)]
static func _m(x: float, y: float, z: float, rx: float, ry: float, rz: float, e := 1.0) -> Transform3D: return Transform3D(Basis.from_euler(Vector3(rx, ry, rz), EULER_ORDER_YXZ).scaled_local(Vector3(e, e, e)), Vector3(x, y, z))

# voa: 1 no ar. bate: força da batida de asa. abre: asas em leque, para cima. mergulha: asas recolhidas. sopra: pescoço à frente. boca, crista: abertas. cansa: cabeça e asas caídas. cai: tombada. rabo: cauda erguida, por cima da borda. arfa: bico para cima (+) ou para baixo. rola: inclina na curva. olha, mira: giro e altura da cabeça.
# Devolve junta → matriz no espaço da ave.
static func FX_poseAve(e: Dictionary, m: Dictionary, t: float) -> Dictionary:
	var W := {}
	var dt := M.trava(t - (e.t0 if e.t0 != null else t), 0, .1)
	var alvo: Dictionary = m.ch.pose if m.get("ch") and m.ch.get("pose") != null else FX_RETRATO
	e.t0 = t
	var v: Dictionary = e.q
	for k in FX_POSE:
		if not v.has(k): v[k] = float(alvo.get(k, 0))
		_seguir(v, k, float(alvo.get(k, 0)), FX_PRESSA.get(k, 5.0), dt)
	var s: float = e.s
	var voa: float = v.voa
	var chao := 1 - voa
	var cai: float = v.cai
	var cansa: float = v.cansa * (1 - cai)
	var mer: float = v.mergulha * voa
	var bate: float = v.bate * (1 - mer)
	var abre: float = v.abre
	var sopra: float = v.sopra
	var boca: float = v.boca
	var rola: float = v.rola
	e.bat += dt * (4.6 + bate * 2.6)
	var f: float = e.bat
	var folego := sin(t * M.mistura(1.5, 2.9, cansa) + s)
	var dor: float = e.dor
	# Corpo: no ar sobe e desce contra a batida; pousada, peito erguido e respirando.
	var arfa := M.mistura(.6 - cansa * .34 + folego * .02 + abre * .2 - sopra * .3, v.arfa + abre * .55, voa) * (1 - cai) + cai * -.08
	var y := M.mistura(M.mistura(2.86, 2.5, cansa) + folego * .035 - sopra * .3 * chao, 2.86, voa) * (1 - cai) + cai * 1.15 - sin(f + .5) * .32 * bate * voa
	var corpo := _m(0, y, M.mistura(-.25, 0, voa), arfa, 0, rola * voa + cai * .5 + dor * sin(t * 44) * .03)
	W.corpo = corpo
	W.bCorpo = corpo * _m(0, 0, 0, 0, 0, 0, 1 + folego * .008)
	# Pescoço em S quando pousada, esticado no voo. Cada gomo guarda o ângulo que quer no mundo e desconta o do anterior.
	var recuo := boca * (1 - sopra)
	var ant := arfa
	var pai := corpo
	var vira: float = v.olha / 5
	for i in 4:
		var q: Array = [[-.62, -1.35], [.02, -1.42], [.3, -1.3], [-.12, -1.1]][i]
		var a := M.mistura(M.mistura(q[0] - cansa * (.5 + i * .16) - sopra * (.5 + i * .12) + recuo * .16 * (i - 1) + folego * .02 * i, q[1] + arfa * .55 + abre * .55, voa), -1.5 - i * .06, cai)
		pai = pai * _m(0, .8 * (1 - i * .07) if i else .34, 0.0 if i else -2.3, a - ant, vira, 0.0 if i else -rola * voa * .3, .93 if i else 1.12)
		ant = a
		W["co%d" % (i + 1)] = pai
		W["bCo%d" % (i + 1)] = pai
	var rosto := M.mistura(v.mira - cansa * .5 + boca * .12 * (1 - sopra) + sin(t * .7 + s) * .03, v.mira + arfa * .5, voa) * (1 - cai) - cai * .1 + dor * .2
	var cabeca := pai * _m(0, .78, -.02, rosto - ant, vira + (chao * (1 - cansa) * (1 - sopra) * sin(t * .5 + s) * .1), cansa * sin(t * 2.2) * .05 - rola * voa * .4, 1.22)
	W.cabeca = cabeca
	W.crista = cabeca * _m(0, .04, .1, M.mistura(-.42, .3, v.crista) + dor * .3 - cansa * .2 + sin(f) * .05 * voa, 0, 0)
	var abreB := boca * .62 + cansa * (.16 + folego * .06) + cai * .3
	W.mandibula = cabeca * _m(0, -.2, -.42, -abreB, 0, 0)
	W.bBoca = cabeca * _m(0, -.04, -.42, -abreB * .5, 0, 0)
	W.bOlhos = cabeca
	# Asas: o plano da asa gira no ombro; dentro dele, três ossos e as penas. fecha: 0 aberta, 1 dobrada no flanco.
	var fecha := M.trava(chao * (1 - abre) * (1 - cansa * .72) * (1 - cai) + cai * .3)
	var G := PI / 180
	for ld in FX_LADOS:
		var l: int = ld[0]
		var L: String = ld[1]
		var at := func(i: float) -> float: return sin(f - i) * bate
		var ang := []
		for q in [[16, -26, 10, -72], [-6, -10, -14, 66], [-22, -66, -4, -76]]: ang.append(M.mistura(M.mistura(M.mistura(q[0], q[2], abre), q[1], mer), q[3], fecha) * G)
		var a1: float = ang[0]
		var a2: float = ang[1]
		var a3: float = ang[2]
		# Cansada, ela se apoia nas asas: o ombro desce até o punho encostar na pedra, e a mão se deita.
		var apoio := -asin(M.trava(((corpo * Vector3(l, .5, -1.5)).y - .85) / (2.1 * cos(a1) + 2.6 * cos(a2)), 0, .98))
		var plano := M.mistura(M.mistura(M.mistura(.1 + at.call(0.0) * .62 + abre * .62 + mer * .12, -1.22, fecha * fecha), apoio, cansa), -.12 if l > 0 else .05, cai * .8)
		var omb := corpo * _m(l * 1.0, .5, -1.5, 0, 0, l * plano)
		var um := omb * _m(0, 0, 0, 0, l * a1, 0)
		var ul := um * _m(l * 2.1, 0, 0, 0, l * (a2 - a1), l * (at.call(.9) * .34 - abre * .08 + (1 - fecha) * -.06 * (1 - cansa)))
		var ma := ul * _m(l * 2.6, 0, 0, 0, l * (a3 - a2), l * (at.call(1.6) * .34 + abre * .1 - (1 - fecha) * .05 * (1 - cansa) - apoio * cansa))
		for q in [["um", um, "bUm"], ["ul", ul, "bUl"], ["ma", ma, "bMa"]]:
			W[q[0] + L] = q[1]
			W[q[2] + L] = q[1]
		var bat: float = -at.call(2.1) * .1 - abre * .06
		var pena := func(nome: String, osso: Transform3D, x: float, base: float, ab: float, me: float, fe: float, sobe: float, es: float) -> void: W[nome + L] = osso * _m(l * x, .02, .1, bat + sobe, l * (M.mistura(M.mistura(ab, me, mer), fe, fecha) * G - base), 0, es)
		for i in FX_PRIM:
			var k := i / (FX_PRIM - 1.0)
			pena.call("p%d" % i, ma, .1 + k * 1.35, a3, M.mistura(30, 92, k) + abre * M.mistura(-2, 6, k), M.mistura(6, 24, k), M.mistura(12, 2, k), k * .03 * (1 - fecha) - fecha * k * .012, (.82 + sin(k * 2.6) * .2) * M.mistura(1, .86, fecha))
		for i in FX_SEC:
			var k := i / (FX_SEC - 1.0)
			pena.call("s%d" % i, ul, .2 + k * 2.25, a2, M.mistura(4, 27, k), M.mistura(0, 8, k), M.mistura(8, 14, k), -.02 * fecha, .92 + k * .16)
		for i in FX_TER:
			var k := i / (FX_TER - 1.0)
			pena.call("t%d" % i, um, .35 + k * 1.4, a1, M.mistura(-8, 3, k), -4.0, 4.0, 0.0, .74 + k * .12)
		# Pernas: no chão, o pé fica onde está e a canela dobra para trás; no ar, recolhidas; antes do pouso, esticadas à frente.
		var H := corpo * Vector3(l * .78, -.42, .1)
		var c := _dobrar(H.y, H.z, .3, -.35 + l * .12, 1.35, 1.45, -1)
		var freia := abre * voa
		var v1 := M.mistura(1.15, -.35 + freia * -.9, freia)
		var v2 := M.mistura(1.55, .55, freia)
		var cx := _m(H.x, H.y, H.z, M.mistura(c[0], -v1 + arfa * .5, voa) + cai * 1.0, 0, l * M.mistura(atan2(1.15 - absf(H.x), H.y) * .9, .08, voa) + cai * .6)
		var ta := cx * _m(0, -1.35, 0, M.mistura(c[1] - c[0], v1 - v2, voa), 0, 0)
		W["cx" + L] = cx
		W["ta" + L] = ta
		W["pe" + L] = ta * _m(0, -1.45, 0, M.mistura(-c[1], M.mistura(-1.1, .75, freia), voa), l * -.12, 0)
	# Cauda: três correntes de lâminas que atrasam em relação ao corpo; pousada, desce até o chão e arrasta.
	var raiz := (corpo * Vector3(0, .06, 1.15)).y
	for i in 3:
		var lado := i - 1
		var tam := 1.12 if lado else 1.3
		var cai_ := asin(M.trava((raiz - .14) / (3.4 * tam), 0, .9))
		var P := corpo
		ant = arfa
		for k in 4:
			var onda := sin(t * 1.9 + s - k * .8 + i * .7) * (.04 + k * .03)
			var quer := M.mistura(M.mistura(cai_ * [1.0, .8, .5, .03][k], [-.5, -.22, .05, .2][k], v.rabo), arfa * (.75 - k * .2) + sin(f - 1.2 - k * .7) * .1 * bate + abre * .25, voa) * (1 - cai) + onda * M.mistura(.15 if k > 1 else .4, 1, voa) * (1 - cai)
			var q := P * _m(0.0 if k else lado * .24, 0.0 if k else .06, 1.55 if k else 1.15, quer - ant, (lado * M.mistura(-.03, .05, voa) if k else lado * .32) + onda * .8 - rola * .12 * voa, 0, .97 if k else tam)
			W["ra%d%d" % [i, k] if k < 3 else "ol%d" % i] = q
			ant = quer
			if k < 3: P = q
	# Fios de brasa andam colados na peça deles. A ave é esculpida menor e ampliada inteira no fim da pose.
	for j in _coladas: W[j] = W[j.substr(1)]
	var grande := Transform3D(Basis.from_scale(Vector3.ONE * FX_TAM), Vector3.ZERO)
	for j in FX_JUNTAS: W[j] = grande * W[j]
	return W
