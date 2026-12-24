extends SceneTree
# Quanto custaria gerar o mundo em GDScript: o ruído do jogo (ruido(), em src/nucleo.js), portado e cronometrado. O resultado tem de bater com o do Node. Ver ferramentas/custo-ruido.mjs.

var p := PackedByteArray()

func _sorteio(a: int) -> Array: # o próximo estado e o número de 0 a 1
	a = (a + 0x6D2B79F5) & 0xFFFFFFFF
	var t := ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
	t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
	return [a, (t ^ (t >> 14)) / 4294967296.0]

func _g2(h: int, x: float, y: float) -> float: return (-x if h & 1 else x) + (-y if h & 2 else y) + (x * .4 if h & 4 else y * .4)

func n2(x: float, y: float) -> float:
	var X := floori(x)
	var Y := floori(y)
	var a := X & 255
	var b := Y & 255
	x -= X
	y -= Y
	var u := x * x * x * (x * (x * 6 - 15) + 10)
	var v := y * y * y * (y * (y * 6 - 15) + 10)
	var A := p[a] + b
	var C := p[a + 1] + b
	return .75 * lerpf(lerpf(_g2(p[A], x, y), _g2(p[C], x - 1, y), u), lerpf(_g2(p[A + 1], x, y - 1), _g2(p[C + 1], x - 1, y - 1), u), v)

func _initialize() -> void:
	var q := PackedByteArray()
	for i in 256: q.append(i)
	var s := 100
	for i in range(255, 0, -1):
		var r := _sorteio(s)
		s = r[0]
		var j := int(r[1] * (i + 1))
		var t := q[i]
		q[i] = q[j]
		q[j] = t
	p.resize(512)
	for i in 512: p[i] = q[i & 255]
	var n := 200000
	var soma := 0.0
	var t0 := Time.get_ticks_usec()
	for i in n: soma += n2(i * .37, i * .11 - 900.0)
	print(JSON.stringify({"ns": (Time.get_ticks_usec() - t0) * 1000.0 / n, "soma": soma}))
	quit()
