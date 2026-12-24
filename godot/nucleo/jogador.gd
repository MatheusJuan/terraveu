class_name Jogador
extends RefCounted
# O viajante: andar, correr, agachar, pular, nadar, subir em corda e a câmera. Os números são os de jogador() e camera(), em src/jogo.js. Sem fome, vida, jato ou talentos.

var corpo := Fisica.Corpo.new()
var giro := 0.0
var olhar := 0.0
var agacha := false
var corre := false
var nada := false
var submerso := false
var anda := 0.0 # metros andados, para o balanço da câmera
var ritmo := 0.0
var golpe := 0.0
var vista := 0 # 0 primeira pessoa, 1 de costas, 2 de frente
var ceu := 1.0 # quanto do céu chega aos olhos
var _y := INF
var _bateu := false
var _fov := 74.0

func olho() -> Vector3: return corpo.p + Vector3(0, 1.32 if agacha else 1.6, 0)
func frente() -> Vector3: return Vector3(-sin(giro) * cos(olhar), sin(olhar), -cos(giro) * cos(olhar))

func virar(d: Vector2) -> void:
	giro -= d.x * .0022
	olhar = clampf(olhar - d.y * .0022, -1.55, 1.55)

func passo(dt: float, m: Mundo, quer: Vector2, pula: bool, abaixa: bool, apressa: bool) -> void:
	var p := corpo.p
	var em := func(h: float) -> int: return m.pegar(floori(p.x), floori(p.y + h), floori(p.z))
	nada = Blocos.NIVEL[em.call(.35)] > 0
	submerso = Blocos.NIVEL[em.call(1.32 if agacha else 1.6)] > 0
	var quente: bool = Blocos.LAVA[em.call(.2)] or Blocos.LAVA[em.call(1.0)]
	var corda: bool = Blocos.lista[em.call(.4)].sobe or Blocos.lista[em.call(1.2)].sobe
	agacha = abaixa and not corda
	corre = apressa and quer.y < 0 and not agacha
	quer = quer.normalized()
	var vel := 1.9 if quente else 2.7 if nada else 1.6 if agacha else 6.1 if corre else 4.3
	var s := sin(giro)
	var c := cos(giro)
	var r := minf(1, dt * (13.0 if corpo.chao else 5.0 if nada else 3.2))
	corpo.v.x += ((quer.x * c + quer.y * s) * vel - corpo.v.x) * r
	corpo.v.z += ((-quer.x * s + quer.y * c) * vel - corpo.v.z) * r
	if corda: corpo.v.y = 3.6 if pula else -3.8 if abaixa else clampf(corpo.v.y, -.9, 0)
	elif nada or quente:
		corpo.v.y += (15.0 if pula else -14.0 if abaixa else -5.0) * dt
		corpo.v.y *= 1 - 2.6 * dt
		if pula and _bateu: corpo.v.y = 6.2
	else:
		corpo.v.y = maxf(-46, corpo.v.y - 26 * dt)
		if pula and corpo.chao:
			corpo.v.y = 8.3
			corpo.chao = false
	_bateu = false
	for a in [0, 2]:
		var guarda := corpo.p[a]
		if Fisica.eixo(m, corpo, a, corpo.v[a] * dt) and not (corpo.chao and Fisica.degrau(m, corpo, a, guarda, corpo.v[a] * dt)):
			corpo.v[a] = 0
			_bateu = true
		if agacha and corpo.chao: # agachado não cai da beirada
			var t := Fisica.Corpo.new()
			t.p = corpo.p
			if not Fisica.eixo(m, t, 1, -.6):
				corpo.p[a] = guarda
				corpo.v[a] = 0
	corpo.chao = false
	var cai := corpo.v.y
	if Fisica.eixo(m, corpo, 1, cai * dt):
		corpo.chao = cai < 0
		corpo.v.y = 0
	var andou := Vector2(corpo.p.x - p.x, corpo.p.z - p.z).length()
	anda += andou
	ritmo += ((minf(1, andou / dt / 5) if corpo.chao else 0.0) - ritmo) * minf(1, dt * 9)
	golpe = maxf(0, golpe - dt * 3.3)

func camera(dt: float, m: Mundo, c: Camera3D, campo: float) -> void:
	var o := olho()
	_y = o.y if absf(_y - o.y) > 1.5 or _y == INF else _y + (o.y - _y) * minf(1, dt * 24)
	c.position = Vector3(o.x, _y + absf(sin(anda * 1.5)) * .045 * ritmo, o.z)
	c.rotation = Vector3(olhar, giro, sin(anda * 1.5) * .0035 * ritmo)
	if vista: _terceira(m, c, o)
	var l := m.luz(floori(o.x), floori(o.y), floori(o.z), 0) / 15.0
	ceu += (l * l - ceu) * minf(1, dt * 2.2)
	_fov += (campo * (1.07 if corre and ritmo > .6 else 1.0) * (.94 if submerso else 1.0) - _fov) * minf(1, dt * 8)
	c.fov = _fov

func _terceira(m: Mundo, c: Camera3D, o: Vector3) -> void:
	var s := -1.0 if vista == 1 else 1.0
	var d := frente() * s * 4 + Vector3(0, .5, 0)
	var n := d.length()
	d /= n
	var longe := n
	var k := .1
	while k <= n and longe == n: # recua até a parede
		for v: Vector3 in [Vector3.ZERO, Vector3(.2, 0, 0), Vector3(-.2, 0, 0), Vector3(0, .2, 0), Vector3(0, -.2, 0), Vector3(0, 0, .2), Vector3(0, 0, -.2)]:
			var q := Vector3i((o + d * k + v).floor())
			if Blocos.SOLIDO[m.pegar(q.x, q.y, q.z)]: longe = k - .1
		k += .1
	c.position = o + d * longe
	c.look_at(o + frente() * 8 if vista == 1 else o - Vector3(0, .35, 0))
