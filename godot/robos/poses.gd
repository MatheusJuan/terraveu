class_name RoPoses
# Porte das poses de src/frentes/30-robos-a-modelos.js e 30-robos-a2-modelos.js, e das contas de src/modelos.js que elas usam.
# pose(r, t, dt) devolve as matrizes de todas as juntas e as que ficam escondidas. As poses só leem o robô; o estado delas mora em r._vis.
const VOLTA := TAU

static func trava(x: float, a := 0.0, b := 1.0) -> float: return minf(b, maxf(a, x))
static func suave(a: float, b: float, x: float) -> float:
	x = trava((x - a) / (b - a))
	return x * x * (3 - 2 * x)
static func mistura(a: float, b: float, t: float) -> float: return a + (b - a) * t
static func seguir(e: Dictionary, n: String, alvo: float, vel: float, dt: float) -> float:
	var q: float = e.get(n, 0.0)
	e[n] = q + (alvo - q) * (1 - exp(-dt * vel))
	return e[n]
static func passo(fase: float, apoio: float, S: float) -> Dictionary:
	var p := fase - floorf(fase)
	if p < apoio:
		var a := p / apoio
		return {"z": S * (a - .5), "y": 0.0, "k": a, "chao": true}
	var k := (p - apoio) / (1 - apoio)
	return {"z": S * (.5 - suave(0, 1, k)), "y": sin(k * PI), "k": k, "chao": false}
# Perna de dois ossos no plano do corpo: ângulos de cima e de baixo para o pé cair no alvo.
static func dobrar(hy: float, hz: float, ay: float, az: float, l1: float, l2: float, joelho: float) -> Array:
	var f := hz - az
	var d := hy - ay
	var L := trava(sqrt(f * f + d * d), absf(l1 - l2) + .003, l1 + l2 - .003)
	var th := atan2(f, d)
	var a := th + joelho * acos(trava((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
	return [a, atan2(sin(th) * L - sin(a) * l1, cos(th) * L - cos(a) * l1)]
static func tique(t: float, s: float, per: float, semente := 71) -> float:
	var q := t / per + s * 3.7
	var i := floori(q)
	var a := floori(s * 97)
	return mistura(Blocos.acaso(semente, i - 1, a) * 2 - 1, Blocos.acaso(semente, i, a) * 2 - 1, suave(0, .16, q - i))

# Avança passo e transições pela distância andada de verdade.
static func estadoVisual(m: Dictionary, dt: float, escala := 1.0) -> Dictionary:
	if not m.has("_vis"): m._vis = {"p": m.p, "v": float(m.get("anda", 0)), "fase": 0.0, "ar": 0.0, "bote": 0.0, "dor": 0.0, "pouso": 0.0, "passada": 0.0, "s": float(m.get("fase", 0))}
	var e: Dictionary = m._vis
	var d := Vector2(m.p.x - e.p.x, m.p.z - e.p.z).length() / escala
	var k := func(v: float) -> float: return 1 - exp(-maxf(0, dt) * v)
	e.p = m.p
	e.v += (m.get("anda", 0) / escala - e.v) * k.call(10)
	e.passada = e.v / ritmo(m.t, e.v)
	if d < 1.5 and e.passada > .02: e.fase = fmod(e.fase + d / e.passada, 1)
	var voando := 1.0 if m.get("chao") == false else 0.0
	if not voando and e.ar > .5: e.pouso = 1.0
	e.ar += (voando - e.ar) * k.call(12 if voando else 20)
	e.pouso *= 1 - k.call(7)
	e.bote += (m.get("bote", 0) - e.bote) * k.call(34)
	e.dor += ((1.0 if m.get("dor", 0) > 0 else 0.0) - e.dor) * k.call(18)
	return e
static func ritmo(t: String, v: float) -> float:
	match t:
		"lenhador": return 1.3 + v * .9
		"sentinela": return 1.4 + v * .55
		"construtor": return 1.3 + v * .7
		"cuidador": return 1.3 + v * .8
	return 1.0

static func _por(M: Dictionary, nome: String, pai, x: float, y: float, z: float, rx := 0.0, ry := 0.0, rz := 0.0, e = 1.0) -> void:
	var m := Mat.monta(x, y, z, rx, ry, rz, e[0], e[1], e[2]) if e is Array else Mat.monta(x, y, z, rx, ry, rz, e, e, e)
	M[nome] = M[pai] * m if pai else m
static func _tempo(e: Dictionary, t: float) -> float:
	var dt := trava(t - e.get("t0", t), 0, .1)
	e.t0 = t
	return dt
static func _naDoca(r: Dictionary) -> bool: return r.has("_") and Robos.RO_naDoca(r)
static func _dorme(r: Dictionary) -> float: return 1.0 if _naDoca(r) and r.est in ["carregando", "desligado", "sem_energia"] or r.est == "sem_bateria" else 0.0
static func _problema(r: Dictionary) -> float: return 1.0 if Robos.problema(r.est) else 0.0
static func _faz(r: Dictionary) -> String: return r.tarefa.a if r.get("tarefa") and r.tarefa.get("f") else ""
static func _quanto(r: Dictionary, comeco := "") -> int:
	var n := 0
	for s in r.get("slots", []):
		if s != null and (comeco == "" or s.k.begins_with(comeco)): n += s.n
	return n

# Devolve { M: matrizes, fora: juntas escondidas }.
static func pose(r: Dictionary, t: float, dt: float) -> Dictionary:
	var M := {}
	var e := estadoVisual(r, dt)
	var fora: Dictionary = {}
	match r.t:
		"semeador": _semeador(e, r, t, M)
		"lenhador": fora = _lenhador(e, r, t, M)
		"sentinela": _sentinela(e, r, t, M)
		"escavador": fora = _escavador(e, r, t, M)
		"carregador": fora = _carregador(e, r, t, M)
		"explorador": _explorador(e, r, t, M)
		"pescador": fora = _pescador(e, r, t, M)
		"construtor": fora = _construtor(e, r, t, M)
		"cuidador": _cuidador(e, r, t, M)
	return {"M": M, "fora": fora}

static func _semeador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> void:
	var dt := _tempo(e, t)
	var a := _faz(r)
	var no: bool = r.has("_") and (Robos.RO_naDoca(r) or r.est == "sem_bateria")
	var s: float = e.s
	var pousa := seguir(e, "pousa", 1 if no else 0, 5, dt)
	var voo := 1 - pousa
	var trab := seguir(e, "trab", 1 if a else 0, 8, dt)
	var rega := seguir(e, "rega", 1 if a in ["regar", "encher"] else 0, 8, dt)
	var murcho := seguir(e, "murcho", _problema(r), 4, dt)
	var pulso := sin(t * 9) * trab
	e.giro = e.get("giro", 0.0) + dt * (4 + 34 * voo) * (.05 if r.est == "sem_bateria" else 1.0)
	var bob := (sin(t * 2.3 + s) * .025 + sin(t * 5.1 + s) * .008) * voo
	_por(M, "corpo", null, 0, mistura(.47 + bob - trab * .07 + pulso * .012, .345, pousa), 0, trava(e.v * -.11, -.34, 0) - rega * .16 + pulso * .02, sin(t * .9 + s) * .12 * voo * (1 - trab), sin(t * 1.7 + s) * .05 * voo)
	_por(M, "visor", "corpo", 0, .005, -.243, 0, 0, 0, .15)
	for q in [[1, "D"], [-1, "E"]]:
		var l: int = q[0]
		var L: String = q[1]
		_por(M, "duto" + L, "corpo", l * .345, .075, .02, 0, 0, l * (-.1 - sin(t * 3 + s) * .03 * voo + pousa * -.12))
		_por(M, "helice" + L, "duto" + L, 0, 0, 0, 0, e.giro * l, 0)
		_por(M, "perna" + L, "corpo", l * .1, -.17, .05, voo * 1.1, 0, l * voo * -.25)
	_por(M, "broto", "corpo", 0, .215, -.03, e.v * .08, 0, sin(t * 2 + s) * .06)
	for q in [[1, "D"], [-1, "E"]]:
		var l: int = q[0]
		_por(M, "folha" + q[1], "broto", 0, .1, .018, 0, l * -.35, l * (.3 + sin(t * (4 + voo * 5) + s) * (.08 + .1 * voo) - murcho * .95))
	_por(M, "bico", "corpo", 0, -.185, -.05, rega * .35, 0, rega * sin(t * 6) * .25, [1, 1 + rega * .35 - pousa * .3, 1])

static func _lenhador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var s: float = e.s
	var dt := _tempo(e, t)
	var anda := suave(.08, .8, e.v)
	var a := _faz(r)
	var dorme := seguir(e, "dorme", _dorme(r), 4, dt)
	var corta := seguir(e, "corta", 1 if a == "cortar" else 0, 6, dt)
	var planta := seguir(e, "planta", 1 if a == "mudar" else 0, 8, dt)
	var ph: float = e.fase
	var onda := sin(VOLTA * ph * 2)
	var treme := sin(t * 52) * .006 if corta > .8 else 0.0
	var contente := 1.0 if r.est == "trabalhando" or not r.est else 0.0
	e.giro = e.get("giro", 0.0) + dt * (30.0 if corta > .3 else 0.0)
	var baixo := dorme * .115
	_por(M, "corpo", null, treme, .395 - baixo - planta * .05 + absf(onda) * .012 * anda + sin(t * 1.9 + s) * .004, corta * .15, planta * -.16 + corta * .03, 0, sin(VOLTA * ph) * .035 * anda)
	_por(M, "cabeca", "corpo", 0, .06 - dorme * .05, -.31, -planta * .25 - dorme * .12 + corta * -.08, (1 - corta) * (1 - anda) * (1 - dorme) * sin(t * .7 + s) * .3, (1 - corta) * sin(t * .9 + s * 2) * .06)
	_por(M, "visor", "cabeca", 0, .01, -.143, 0, 0, 0, .165)
	var vai := corta * (1 + sin(t * 2.2) * .06)
	_por(M, "braco1", "corpo", 0, .19, -.12, mistura(.35, -.85, vai))
	_por(M, "braco2", "braco1", 0, .235, 0, mistura(-1.5, -.8, vai))
	_por(M, "punho", "braco2", 0, .295, 0, vai * 1.65, 0, corta * PI / 2)
	_por(M, "serra", "punho", 0, 0, 0, e.giro)
	_por(M, "capa", "punho", 0, 0, 0, mistura(-.4, -1.9, corta))
	_por(M, "cauda", "corpo", 0, -.02, .32, .12 - dorme * .3 + contente * (1 - anda) * maxf(0, sin(t * 2.6 + s)) * .35 + anda * onda * .08, anda * sin(VOLTA * ph) * .22 + (1 - anda) * sin(t * 1.1 + s) * .1, 0)
	var apoio := .56
	for w in [[1, 0, 0.0], [-1, 0, .5], [1, 1, .5], [-1, 1, 0.0]]:
		var l: int = w[0]
		var tras: int = w[1]
		var q := passo(ph + w[2], apoio, e.passada * apoio)
		var n := ("t" if tras else "f") + ("D" if l > 0 else "E")
		var H: Vector3 = M.corpo * Vector3(l * .2, -.075, .19 if tras else -.17)
		var y: float = q.y * .075 * anda
		var z: float = (.205 if tras else -.185) + q.z * anda + corta * .13
		var g := dobrar(H.y, H.z, y + .055, z, .165, .15, 1 if tras else -1)
		_por(M, "c" + n, null, H.x, H.y, H.z, g[0])
		_por(M, "b" + n, "c" + n, l * .008, -.165, 0, g[1] - g[0])
		_por(M, "p" + n, null, H.x + l * .008, y, z, 0.0 if q.chao else -anda * sin(q.k * PI) * .3)
	for w in [[0, 0, .262], [1, 0, .262], [2, 0, .358]]: _por(M, "lenha%d" % w[0], "corpo", w[1], w[2], .16 if w[0] == 2 else .222 if w[0] else .1)
	var n := _quanto(r, "tronco")
	return {"lenha0": n < 1, "lenha1": n < 8, "lenha2": n < 20}

const TRES := [[2.62, 0.0], [-2.62, 1.0 / 3], [0.0, 2.0 / 3]] # ângulo de cada perna em volta do corpo e fase do passo
static func _sentinela(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> void:
	var dt := _tempo(e, t)
	var s: float = e.s
	var anda := suave(.1, 1.2, e.v)
	var v: Dictionary = r.get("_", {})
	var luta := seguir(e, "luta", 1 if r.est == "lutando" else 0, 9, dt)
	var no: bool = v.has("pensa") and Robos.RO_naDoca(r)
	var dorme := seguir(e, "dorme", 1 if no and r.est in ["carregando", "reparando", "desligado", "sem_energia"] or r.est == "sem_bateria" else 0, 4, dt)
	var ar: float = e.ar
	if v.get("coice"):
		e.coice = 1.0
		v.coice = 0
	e.coice = e.get("coice", 0.0) * exp(-dt * 9)
	var ph: float = e.fase
	var onda := sin(VOLTA * ph * 3)
	var dor: float = e.dor
	_por(M, "miolo", null, 0, .475 - dorme * .1 - luta * .03 + absf(onda) * .012 * anda + sin(t * 2.1 + s) * .008 * (1 - dorme) + ar * .05, e.coice * .05, -anda * .08 + e.coice * .16 - dorme * .1 + dor * .2, (1 - luta) * (1 - anda) * (1 - dorme) * sin(t * .8 + s) * .4, sin(t * 1.3 + s) * .04 + dor * sin(t * 40) * .1)
	_por(M, "visor", "miolo", 0, 0, -.198, 0, 0, 0, .125)
	var abre: float = .06 + luta * .62 + sin(t * 2.1 + s) * .02 - dorme * .06 + e.coice * .15
	for i in 5:
		_por(M, "eixo%d" % i, "miolo", 0, 0, .16, 0, 0, i * VOLTA / 5)
		_por(M, "petala%d" % i, "eixo%d" % i, 0, .055, 0, abre * (.55 if i == 2 or i == 3 else 1.0))
	_por(M, "canhao", "miolo", 0, -.165, -.12 + e.coice * .05, luta * .05, 0, 0, .4 + luta * .75)
	_por(M, "antena", "miolo", 0, .06, .19, .5 + anda * .3 + sin(t * 3 + s) * .06)
	for i in 3:
		var g: float = TRES[i][0]
		var q := passo(ph + TRES[i][1], .62, e.passada * .62)
		var H: Vector3 = M.miolo * Vector3(sin(g) * .085, -.185, cos(g) * .085)
		var R_ := .27 + luta * .05 + dorme * .05
		var x := sin(g) * R_
		var z: float = cos(g) * R_ + q.z * anda
		var y: float = q.y * .1 * anda + ar * .06
		var dx := x - H.x
		var dz := z - H.z
		var w := dobrar(H.y, 0, y, -sqrt(dx * dx + dz * dz), .17, .262, 1)
		_por(M, "q%d" % i, null, H.x, H.y, H.z, 0, atan2(-dx, -dz))
		_por(M, "f%d" % i, "q%d" % i, 0, 0, 0, w[0])
		_por(M, "t%d" % i, "f%d" % i, 0, -.17, 0, w[1] - w[0])

static func _escavador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _tempo(e, t)
	var s: float = e.s
	var cava := seguir(e, "cava", 1 if _faz(r) == "minerar" else 0, 9, dt)
	var dorme := seguir(e, "dorme", _dorme(r), 4, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	var anda := suave(.05, .6, e.v)
	var treme := cava * sin(t * 61) * .005
	e.roda = e.get("roda", 0.0) - e.v * dt / .05
	e.giro = e.get("giro", 0.0) + dt * (2 + cava * 34) * (1 - dorme)
	var alto := trava(r.tarefa.p[1] + .5 - r.p.y, -1, 1) if r.get("tarefa") and r.tarefa.get("p") else 0.0
	e.mira = mistura(e.get("mira", 0.0), alto if cava else 0.0, 1 - exp(-dt * 8))
	_por(M, "corpo", null, treme, .315 - dorme * .03 + sin(t * 2 + s) * .004 + absf(sin(t * 17)) * .006 * anda, cava * .05, cava * -.05 * (1.0 if e.mira < 0 else -.4) + anda * sin(t * 9) * .008, 0, sin(t * 15) * .006 * anda)
	for q in [[1, "D"], [-1, "E"]]:
		_por(M, "est" + q[1], null, q[0] * .2, 0, 0)
		for i in 3: _por(M, "ro%s%d" % [q[1], i], "est" + q[1], 0, .1 if i == 1 else .115, [-.19, 0.0, .19][i], e.roda)
	_por(M, "cabeca", "corpo", 0, .27 - dorme * .05, -.09, dorme * -.2 - trist * .18 + cava * -.1, (1 - cava) * (1 - anda) * (1 - dorme) * sin(t * .7 + s) * .4, (1 - cava) * sin(t * .9 + s) * .05)
	_por(M, "visor", "cabeca", 0, .005, -.143, 0, 0, 0, .13)
	_por(M, "braco", "corpo", 0, -.02, -.25 - cava * (.05 + sin(t * 9) * .02), -.12 + e.mira * .55 - dorme * .25)
	_por(M, "broca", "braco", 0, 0, -.12, 0, 0, e.giro)
	_por(M, "carga", "corpo", 0, .19, .17)
	return {"carga": _quanto(r) < 4}

static func _carregador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _tempo(e, t)
	var s: float = e.s
	var anda := suave(.05, .8, e.v)
	var mexe := seguir(e, "mexe", 1 if _faz(r) in ["pegar", "entregar"] else 0, 9, dt)
	var dorme := seguir(e, "dorme", _dorme(r), 4, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	e.roda = e.get("roda", 0.0) - e.v * dt / .115
	e.arr = mistura(e.get("arr", 0.0), trava((e.v - e.get("vAnt", e.v)) / maxf(dt, .01) * .05, -.12, .12), 1 - exp(-dt * 6))
	e.vAnt = e.v
	_por(M, "chassi", null, 0, .185 + absf(sin(t * 13)) * .008 * anda - dorme * .02, 0, e.arr + mexe * -.05, 0, sin(t * 11) * .012 * anda)
	for q in [[1, "D"], [-1, "E"]]:
		for i in 2: _por(M, "r%s%d" % [q[1], i], null, q[0] * .235, .115, [-.2, .19][i], e.roda)
	_por(M, "cabeca", "chassi", 0, .28 - dorme * .05, -.17, -trist * .2 - dorme * .2 + anda * .04, (1 - anda) * (1 - dorme) * (1 - mexe) * sin(t * .8 + s) * .5, sin(t * 1.1 + s) * .06 * (1 - mexe))
	_por(M, "visor", "cabeca", 0, .005, -.138, 0, 0, 0, .13)
	_por(M, "garfo", "chassi", 0, -.06 + mexe * (.02 + sin(t * 5) * .04), -.33)
	_por(M, "mastro", "chassi", .15, .22, .29, -e.arr * 1.5 - anda * .12, 0, sin(t * 2.3 + s) * .04)
	_por(M, "bandeira", "mastro", 0, .335, .02, 0, sin(t * (3 + anda * 9) + s) * .3 * (.4 + anda), 0)
	var n := _quanto(r)
	for w in [[0, -.085, .165, .04, .1], [1, .08, .165, .21, -.15], [2, .02, .285, .12, .35]]: _por(M, "p%d" % w[0], "chassi", w[1], w[2], w[3], 0, w[4], 0)
	return {"p0": n < 1, "p1": n < 40, "p2": n < 120}

static func _explorador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> void:
	var dt := _tempo(e, t)
	var s: float = e.s
	var no: bool = r.has("_") and (Robos.RO_naDoca(r) or r.est == "sem_bateria")
	var pousa := seguir(e, "pousa", 1 if no else 0, 5, dt)
	var voo := 1 - pousa
	var sonda := seguir(e, "sonda", 1 if r.get("_", {}).get("eco", 0) > 0 else 0, 6, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	e.giro = e.get("giro", 0.0) + dt * (.7 + voo * 1.6 + sonda * 7)
	_por(M, "corpo", null, 0, mistura(.5 + sin(t * 2.1 + s) * .03 * voo, .31, pousa), 0, trava(e.v * -.09, -.32, 0) - trist * .15, sin(t * .8 + s) * .2 * voo * (1 - sonda), sin(t * 1.5 + s) * .06 * voo)
	_por(M, "visor", "corpo", 0, .01, -.218, 0, 0, 0, .13)
	_por(M, "lente", "corpo", 0, -.178, -.158)
	_por(M, "aro", "corpo", 0, 0, -.03, .16 + sin(t * .9 + s) * .08, cos(t * .7 + s) * .08 + sonda * sin(t * 7) * .1, e.giro)
	var bate := sin(t * 46) * .55 * voo
	for q in [[1, "D"], [-1, "E"]]:
		for w in [[0, .02, -.12], [1, .1, .5]]: _por(M, "asa%s%d" % [q[1], w[0]], "corpo", q[0] * .05, .2, w[1], 0, -w[2] if q[0] > 0 else PI + w[2], .35 + (-bate if w[0] else bate) - pousa * .5 - trist * .2)
	_por(M, "cauda", "corpo", 0, .02, .2, .2 + sin(t * 1.7 + s) * .08 * voo - pousa * .15, sin(t * 1.3 + s) * .15 * voo, 0)
	_por(M, "prato", "cauda", 0, .04, .16, sonda * sin(t * 5) * .5, sonda * cos(t * 5) * .5 + sin(t * .6 + s) * .2, 0)

static func _pescador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _tempo(e, t)
	var s: float = e.s
	var no: bool = r.has("_") and (Robos.RO_naDoca(r) or r.est == "sem_bateria")
	var pousa := seguir(e, "pousa", 1 if no else 0, 5, dt)
	var f = r.get("tarefa")
	var lanca := _faz(r) == "pescar"
	var pesca := seguir(e, "pesca", 1 if lanca else 0, 5, dt)
	var fisga := seguir(e, "fisga", 1 if lanca and f.dur - f.t < 1.6 else 0, 9, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	var anda := suave(.1, 1, e.v)
	e.giro = e.get("giro", 0.0) + dt * (2 + anda * 26)
	var onda := sin(t * 1.9 + s) * .022 * (1 - pousa)
	_por(M, "boia", null, 0, mistura(.1 + onda - pesca * .15, .085, pousa), 0, sin(t * 1.6 + s) * .04 * (1 - pousa) - anda * .08 + fisga * -.16, 0, sin(t * 1.2 + s) * .05 * (1 - pousa))
	_por(M, "helice", "boia", 0, -.03, .37, 0, 0, e.giro)
	_por(M, "corpo", "boia", 0, .13, 0, trist * -.12 + fisga * .1, (1 - pesca) * (1 - anda) * sin(t * .7 + s) * .35, 0)
	_por(M, "visor", "corpo", 0, .13, -.218, 0, 0, 0, .13)
	var puxa := fisga * (.55 + sin(t * 16) * .14)
	_por(M, "braco", "corpo", .24, .15, -.02, mistura(.75, .1, pesca) + puxa, mistura(.3, .12, pesca), 0)
	_por(M, "vara", "braco", 0, .01, -.13)
	_por(M, "peixe", "corpo", .03, .1, .24, 0, .4, sin(t * 9) * .1)
	return {"peixe": _quanto(r, "peixe") < 1}

static func _construtor(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _tempo(e, t)
	var s: float = e.s
	var anda := suave(.08, .8, e.v)
	var a := _faz(r)
	var poe := seguir(e, "poe", 1 if a == "assentar" else 0, 9, dt)
	var dorme := seguir(e, "dorme", _dorme(r), 4, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	var ph: float = e.fase
	var onda := sin(VOLTA * ph)
	var alto := trava(r.tarefa.p[1] + .5 - r.p.y - .5, -.6, 3) if a == "assentar" and r.tarefa.get("p") else 0.0
	e.alto = mistura(e.get("alto", 0.0), alto, 1 - exp(-dt * 7))
	var golpe := poe * maxf(0, sin(t * 9))
	var pula := poe * trava(e.alto - .6, 0, 2.4) # para o alto ele sobe na ponta dos pés, no jato das solas
	_por(M, "bacia", null, onda * .02 * anda, .275 - dorme * .09 - .012 * anda * cos(VOLTA * ph * 2) + pula * .5 + sin(t * 1.8 + s) * .004, 0, -.03 * anda, 0, onda * .05 * anda)
	_por(M, "tronco", "bacia", 0, .215, 0, -anda * .06 - trist * .14 - dorme * .12 + poe * -.05, onda * -.12 * anda + (1 - anda) * (1 - poe) * (1 - dorme) * sin(t * .7 + s) * .25, (1 - poe) * sin(t * 1.1 + s) * .02)
	_por(M, "visor", "tronco", 0, .03, -.218, 0, 0, 0, .145)
	var sobe := mistura(.35, 1.5, trava(e.alto * .5 + .4))
	for q in [[1, "D"], [-1, "E"]]:
		var l: int = q[0]
		var L: String = q[1]
		var lev := poe * (sobe + golpe * .35) if l > 0 else poe * (sobe - .1)
		_por(M, "braco" + L, "tronco", l * .285, .07, 0, -l * onda * .55 * anda + lev, 0, l * (.14 + dorme * -.06))
		_por(M, "ante" + L, "braco" + L, 0, -.15, 0, .28 + poe * .4 + anda * .2)
		_por(M, "mao" + L, "ante" + L, 0, -.165, 0, -.3 + golpe * .5 if l > 0 else 0.0)
	_por(M, "tijolo", "maoE", 0, -.1, 0)
	for w in [[1, "D", 0.0], [-1, "E", .5]]:
		var l: int = w[0]
		var L: String = w[1]
		var q := passo(ph + w[2], .58, e.passada * .58)
		var H: Vector3 = M.bacia * Vector3(l * .095, -.03, 0)
		var y: float = q.y * .07 * anda + pula * .5
		var z: float = q.z * anda
		var g := dobrar(H.y, H.z, y + .075, z, .13, .13, 1)
		_por(M, "coxa" + L, null, H.x, H.y, H.z, g[0])
		_por(M, "canela" + L, "coxa" + L, 0, -.13, 0, g[1] - g[0])
		_por(M, "pe" + L, null, H.x, y, z, 0.0 if q.chao else -anda * sin(q.k * PI) * .35)
	if pula > .1 and r.has("_") and randf() < .5: Ar.part(r.p.x + randf_range(-.12, .12), r.p.y + pula * .5, r.p.z + randf_range(-.12, .12), Vector3(2.4, 1.2, .3), {"v": Vector3(0, -1.6, 0), "g": 0, "vida": .25, "tam": .07, "brilho": 1.1})
	return {"tijolo": _quanto(r) < 1}

static func _cuidador(e: Dictionary, r: Dictionary, t: float, M: Dictionary) -> void:
	var dt := _tempo(e, t)
	var s: float = e.s
	var anda := suave(.08, .8, e.v)
	var trata := seguir(e, "trata", 1 if _faz(r) in ["tratar", "tosar", "juntar"] else 0, 7, dt)
	var dorme := seguir(e, "dorme", _dorme(r), 4, dt)
	var trist := seguir(e, "trist", _problema(r), 4, dt)
	var ph: float = e.fase
	var onda := sin(VOLTA * ph * 2)
	_por(M, "corpo", null, 0, .43 - dorme * .13 + absf(onda) * .014 * anda + sin(t * 1.8 + s) * .004, 0, trata * -.05, 0, sin(VOLTA * ph) * .03 * anda)
	_por(M, "pescoco", "corpo", 0, .1, -.2, -.1 - anda * .12 - trata * .75 - dorme * 1.0 - trist * .25 + sin(VOLTA * ph * 2) * .06 * anda, (1 - trata) * (1 - anda) * (1 - dorme) * sin(t * .6 + s) * .35, 0)
	_por(M, "cabeca", "pescoco", 0, .32, -.045, .1 + anda * .12 + trata * (.55 + sin(t * 8) * .12) + dorme * .95 + trist * .1, 0, sin(t * .9 + s) * .07 * (1 - trata))
	_por(M, "visor", "cabeca", 0, .005, -.137, 0, 0, 0, .125)
	var abana := sin(t * 2.4 + s) * .1 + tique(t, s, 1.3) * .2
	for q in [[1, "D"], [-1, "E"]]: _por(M, "orelha" + q[1], "cabeca", q[0] * .12, .1, .03, 0, 0, q[0] * (abana - trist * .8 - dorme * .6))
	_por(M, "cauda", "corpo", 0, .06, .25, -.3, sin(t * (3 + 8 * trata) + s) * (.25 + .4 * trata), 0)
	for w in [[1, 0, 0.0], [-1, 0, .5], [1, 1, .5], [-1, 1, 0.0]]:
		var l: int = w[0]
		var tras: int = w[1]
		var q := passo(ph + w[2], .56, e.passada * .56)
		var n := ("t" if tras else "f") + ("D" if l > 0 else "E")
		var H: Vector3 = M.corpo * Vector3(l * .125, -.09, .17 if tras else -.17)
		var y: float = q.y * .08 * anda
		var z: float = (.18 if tras else -.18) + q.z * anda
		var g := dobrar(H.y, H.z, y + .06, z, .165, .155, 1 if tras else -1)
		_por(M, "c" + n, null, H.x, H.y, H.z, g[0])
		_por(M, "b" + n, "c" + n, l * .008, -.165, 0, g[1] - g[0])
		_por(M, "p" + n, null, H.x + l * .008, y, z, 0.0 if q.chao else -anda * sin(q.k * PI) * .3)
