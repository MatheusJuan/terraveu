class_name GuardiaoModelo
# Porte de poseGuardiao, estadoVisual e linhaDoVeu, de src/modelos.js: a manopla que sobe antes do soco, a agulha que junta os estilhaços e a linha que costura os dois.
const F := preload("res://magia/fora.gd")
const M := preload("res://magia/magias.gd")
const JUNTAS := {"quadril": "quadril", "tronco": "tronco", "cabeca": "cabeca", "ombreiraD": "ombreiraD", "ombreiraE": "ombreiraE", "bracoD": "bracoD", "anteD": "anteD", "bracoE": "bracoE", "anteE": "anteE", "agulha": "agulha", "coxaD": "coxa", "coxaE": "coxa", "canelaD": "canela", "canelaE": "canela", "peD": "pe", "peE": "pe", "capaCima": "capaCima", "capaBaixo": "capaBaixo", "avental": "avental", "caco0": "estilhaco", "caco1": "estilhaco", "caco2": "estilhaco", "caco3": "estilhaco", "caco4": "estilhaco"}
static func _m(x: float, y: float, z: float, rx: float, ry: float, rz: float) -> Transform3D: return Transform3D(Basis.from_euler(Vector3(rx, ry, rz), EULER_ORDER_YXZ), Vector3(x, y, z))

# Avança passo e transições. O passo anda pela distância real: parou ou pausou, a perna para junto.
static func estadoVisual(m: Dictionary, dt: float) -> Dictionary:
	var e = m.get("gu_e")
	if not e:
		e = {"x": m.p[0], "z": m.p[2], "v": float(m.anda), "fase": 0.0, "bote": 0.0, "dor": 0.0, "passada": 0.0, "s": float(m.fase), "aD": 0.0, "aE": 0.0}
		m.gu_e = e
	var d := M.hip(m.p[0] - e.x, m.p[2] - e.z)
	e.x = m.p[0]
	e.z = m.p[2]
	dt = maxf(0, dt)
	e.v += (m.anda - e.v) * (1 - exp(-dt * 10))
	e.passada = e.v / (.6 + e.v * .32)
	if d < 1.5 and e.passada > .02: e.fase = fmod(e.fase + d / e.passada, 1.0)
	e.bote += (m.bote - e.bote) * (1 - exp(-dt * 34))
	e.dor += ((1.0 if m.dor > 0 else 0.0) - e.dor) * (1 - exp(-dt * 18))
	return e
# Um ciclo de passo. No apoio o pé recua exatamente o que o corpo avança, então não desliza.
static func _passo(fase: float, apoio: float, S: float) -> Dictionary:
	var p := fase - floorf(fase)
	if p < apoio:
		var a := p / apoio
		return {"z": S * (a - .5), "y": 0.0, "k": a, "chao": true}
	var k := (p - apoio) / (1 - apoio)
	return {"z": S * (.5 - M.suave(0, 1, k)), "y": sin(k * PI), "k": k, "chao": false}
static func pose(e: Dictionary, m: Dictionary, t: float) -> Dictionary:
	var W := {}
	var anda := M.suave(.1, 1, e.v)
	var b: float = e.bote
	var dor: float = e.dor
	var s: float = e.s
	var ph: float = e.fase
	var onda := sin(TAU * ph)
	var folego := sin(t * 1.3 + s)
	var gT: float = m.get("golpeT", 9.0)
	var cheio := 3.2 if m.get("chamou") else 4.5
	# Anúncio dos dois ataques: a manopla sobe antes do soco; a agulha sobe e junta os estilhaços antes da rajada.
	var arma := (1 - b) * (M.suave(.5, .1, m.espera) if m.espera > 0 else 0.0)
	var carga := M.suave(1, .15, gT) if gT > -.1 else 0.0
	var solta := M.suave(cheio - .45, cheio - .02, gT) if gT <= cheio else 0.0
	var magia := maxf(carga, solta)
	var apoio := .6
	var S: float = e.passada * apoio
	var quadril := _m(onda * .05 * anda, 1.3 - .03 * anda - .035 * anda * cos(TAU * ph * 2) - .06 * b + folego * .006, 0, -.05 * anda, onda * -.1 * anda, onda * .035 * anda)
	var curva := -.1 - .05 * anda + arma * .16 - b * .42 + carga * .14 - solta * .12 + dor * .2 + folego * .014
	var gira := onda * .14 * anda + arma * -.3 + b * .34 + carga * .18
	var tronco := quadril * _m(0, .14, 0, curva, gira, onda * -.03 * anda)
	W.quadril = quadril
	W.tronco = tronco
	W.cabeca = tronco * _m(0, 1.12, -.2, -curva * .75 - .06 + sin(t * .8 + s) * .03 + dor * .2, -gira * .7 + (1 - anda) * sin(t * .45 + s) * .22, dor * .15)
	# Braço da manopla: pesado, atrasado em relação à perna.
	var bD := M.mistura(M.mistura(.12 - onda * .3 * anda + folego * .02, 2.75, arma), 1.3, b)
	var cD := M.mistura(M.mistura(.4 + .12 * anda, .95, arma), .18, b)
	W.bracoD = tronco * _m(.74, .9, 0, bD, 0, .1 + .12 * (1 - arma) * (1 - b))
	W.anteD = W.bracoD * _m(0, -.58, 0, cD, 0, -.1)
	W.ombreiraD = tronco * _m(.68, .96, 0, bD * .28, 0, arma * .3)
	# Braço da agulha: segura como cajado; na rajada ergue o olho da agulha para o céu.
	var bE := M.mistura(.42 + onda * .1 * anda + folego * .02, 2.1, magia) - solta * .5
	var cE := M.mistura(1.02, .55, magia)
	W.bracoE = tronco * _m(-.68, .9, 0, bE, 0, -.16 - magia * .12)
	W.anteE = W.bracoE * _m(0, -.56, 0, cE, 0, .06)
	W.ombreiraE = tronco * _m(-.64, .94, 0, bE * .25, 0, -magia * .2)
	W.agulha = W.anteE * _m(0, -.52, -.07, -(bE + cE + curva) + onda * .05 * anda - solta * .7 + carga * .15, 0, .1)
	for l in [[1, "D", 0.0], [-1, "E", .5]]:
		var lado: int = l[0]
		var nome: String = l[1]
		var q := _passo(ph + l[2], apoio, S)
		var sai := M.suave(.62, 1, q.k) if q.chao else 1 - M.suave(0, .45, q.k)
		var chega := 1 - M.suave(0, .16, q.k) if q.chao else M.suave(.6, 1, q.k)
		var pe := anda * (-.62 * sai + .3 * chega)
		# O calcanhar levanta na saída: o pé gira pela ponta, e na chegada pelo calcanhar.
		var pivo := -.38 if pe < 0 else .18
		var ay: float = .14 * cos(pe) + absf(sin(pe)) * absf(pivo) + q.y * .13 * anda
		var az: float = q.z + pivo * (1 - cos(pe)) + .14 * sin(pe) + (1 - anda) * lado * -.1
		var H := quadril * Vector3(lado * .27, -.03, 0)
		var a := FenixModelo._dobrar(H.y, H.z, ay, az, .6, .56, 1)
		W["coxa" + nome] = _m(H.x + lado * .03, H.y, H.z, a[0], 0, 0)
		W["canela" + nome] = W["coxa" + nome] * _m(0, -.6, 0, a[1] - a[0], 0, 0)
		W["pe" + nome] = W["canela" + nome] * _m(0, -.56, 0, pe - a[1], 0, 0)
		e["a" + nome] = a[0]
	# Pano: cai na vertical apesar da inclinação do tronco, atrasa na marcha e abre no golpe.
	var vento := sin(t * 1.1 + s) * .03
	var recua := minf(0, -curva * .4 - .1 * anda - .1 * magia + vento + onda * .03 * anda) - .02
	W.capaCima = tronco * _m(0, 1.0, .34, recua, 0, sin(t * .9 + s) * .012)
	W.capaBaixo = W.capaCima * _m(0, -.98, .05, -.05 - .16 * anda - .22 * b + sin(t * 1.4 + s - .8) * .05 + sin(TAU * (ph * 2 - .2)) * .05 * anda, 0, onda * .03 * anda)
	W.avental = quadril * _m(0, .0, -.33, .04 + maxf(0, maxf(e.aD, e.aE)) * .75 + sin(t * 1.6 + s) * .02, 0, 0)
	# Estilhaços: giram em volta, sobem para a agulha na carga e abrem na rajada.
	var topo: Vector3 = W.agulha * Vector3(0, 1.35, 0)
	for i in 5:
		var a := M.mistura(PI * (.13 + i * .185) + sin(t * .5 + s) * .1, t * 5 + i * TAU / 5, magia)
		var r := M.mistura(1.42 - absi(i - 2) * .06, .42, carga) + solta * .9
		W["caco%d" % i] = _m(cos(a) * r + topo.x * carga, M.mistura(2.05 + .5 * sin(PI * i / 4) + sin(t * 1.3 + i * 2.1) * .12, topo.y, magia), sin(a) * r + topo.z * carga, .25 * sin(t + i), -a, .32 + carga * .9 + solta * .8)
	return W
static var _relogio := 0.0
static func desenha(m: Dictionary, t: float) -> void:
	var dt := M.trava(t - _relogio, 0, .1)
	_relogio = t
	var W := pose(estadoVisual(m, dt), m, t)
	var luz := F.luzEm(Vector3(m.p[0], m.p[1] + m.h * .6, m.p[2]))
	var base := Mat.monta(m.p[0], m.p[1], m.p[2], 0, m.yaw, 0)
	var dor: bool = m.dor > 0
	for j in JUNTAS: F.parte("guardiao", JUNTAS[j], base * W[j], luz, [1, .22, .18, .4] if dor else null)
	linha(W, base, luz)
# A linha do Véu, do olho da agulha ao peito, em nove pedaços.
static func linha(W: Dictionary, base: Transform3D, luz: Vector3) -> void:
	var a: Vector3 = base * (W.agulha * Vector3(0, 1.35, 0))
	var c: Vector3 = base * (W.tronco * Vector3(-.02, .7, -.4))
	var em := func(k: float) -> Vector3:
		var p := a.lerp(c, k)
		p.y = M.mistura(a.y, c.y, k) - sin(k * PI) * .42
		return p
	for i in 9:
		var p: Vector3 = em.call(i / 9.0)
		var d: Vector3 = em.call((i + 1) / 9.0) - p
		var L := d.length()
		if L > 1e-5: F.peca(Transform3D(Basis(Quaternion(Vector3(1, 0, 0), d / L)) * Basis.from_scale(Vector3(L * 1.05, .02, .02)), p + d * .5), VEU_COR, luz, {"redondo": .3, "brilho": .6})
const VEU_COR := Vector3(0.2069357939254133, 0.044844290657439445, 1)
