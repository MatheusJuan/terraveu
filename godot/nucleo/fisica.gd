class_name Fisica
# Colisão, mira e luz do jogo (eixo, degrau, raioCaixa e mirar, em src/jogo.js e src/vida.js), sobre as caixas de cada bloco.

class Corpo:
	var p := Vector3.ZERO # no chão, entre os pés
	var v := Vector3.ZERO
	var l := .3 # meia largura
	var h := 1.75
	var chao := false

# Anda d no eixo a. Devolve true se bateu.
static func eixo(m: Mundo, e: Corpo, a: int, d: float) -> bool:
	if d == 0: return false
	e.p[a] += d
	var lo := Vector3(e.p.x - e.l, e.p.y, e.p.z - e.l)
	var hi := Vector3(e.p.x + e.l, e.p.y + e.h, e.p.z + e.l)
	var lim := INF
	for y in range(floori(lo.y) - 1, floori(hi.y) + 1):
		for x in range(floori(lo.x), floori(hi.x) + 1):
			for z in range(floori(lo.z), floori(hi.z) + 1):
				for c in Blocos.lista[m.pegar(x, y, z)].colisao:
					var b0 := Vector3(x + c[0], y + c[1], z + c[2])
					var b1 := Vector3(x + c[3], y + c[4], z + c[5])
					if lo.x >= b1.x or hi.x <= b0.x or lo.y >= b1.y or hi.y <= b0.y or lo.z >= b1.z or hi.z <= b0.z: continue
					var v := b0[a] if d > 0 else b1[a]
					lim = v if lim == INF else minf(lim, v) if d > 0 else maxf(lim, v)
	if lim == INF: return false
	e.p[a] = lim - (e.h if a == 1 else e.l) - 1e-4 if d > 0 else lim + (0.0 if a == 1 else e.l) + 1e-4
	return true

# Sobe sozinho em meio bloco e escada.
static func degrau(m: Mundo, e: Corpo, a: int, antes: float, d: float) -> bool:
	var t := Corpo.new()
	t.p = e.p
	t.l = e.l
	t.h = e.h
	t.p[a] = antes
	if eixo(m, t, 1, .55) or eixo(m, t, a, d): return false
	eixo(m, t, 1, -.55)
	e.p = t.p
	return true

static func raio_caixa(o: Vector3, d: Vector3, b0: Vector3, b1: Vector3) -> Array:
	var t0 := 0.0
	var t1 := 1e9
	var f := 0
	for a in 3:
		var i := 1.0 / d[a] if d[a] else INF
		var n := (b0[a] - o[a]) * i
		var g := (b1[a] - o[a]) * i
		if n > g:
			var w := n
			n = g
			g = w
		if n > t0:
			t0 = n
			f = a
		t1 = minf(t1, g)
		if t0 > t1: return []
	return [t0, f]

# O bloco na mira: { x, y, z, id, n: face, t: distância, b0 e b1: a caixa }, ou vazio.
static func mirar(m: Mundo, o: Vector3, d: Vector3, longe: float) -> Dictionary:
	var c := Vector3i(o.floor())
	var s := Vector3i(d.sign())
	var dt := Vector3(absf(1 / d.x) if d.x else INF, absf(1 / d.y) if d.y else INF, absf(1 / d.z) if d.z else INF)
	var t := Vector3.ZERO
	for a in 3: t[a] = (c[a] + 1 - o[a] if d[a] > 0 else o[a] - c[a]) * dt[a] if d[a] else INF
	for i in 40:
		var id := m.pegar(c.x, c.y, c.z)
		if id and Blocos.TIPO[id] != 3:
			for q in Blocos.lista[id].mira:
				var b0 := Vector3(c) + Vector3(q[0], q[1], q[2])
				var b1 := Vector3(c) + Vector3(q[3], q[4], q[5])
				var h := raio_caixa(o, d, b0, b1)
				if h and h[0] <= longe:
					var n := Vector3i.ZERO
					n[h[1]] = -s[h[1]]
					return {"x": c.x, "y": c.y, "z": c.z, "id": id, "n": n, "t": h[0], "b0": b0, "b1": b1}
		var a := (0 if t.x < t.z else 2) if t.x < t.y else (1 if t.y < t.z else 2)
		if t[a] > longe: return {}
		c[a] += s[a]
		t[a] += dt[a]
	return {}

static func luz_em(m: Mundo, p: Vector3) -> Vector3:
	var c := Vector3i(p.floor())
	return Vector3(m.luz(c.x, c.y, c.z, 0), m.luz(c.x, c.y, c.z, 1), m.luz(c.x, c.y, c.z, 2)) / 15.0
