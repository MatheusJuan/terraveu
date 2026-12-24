class_name Fisica
# Colisão, mira e luz do jogo (eixo, degrau, raioCaixa e mirar, em src/jogo.js e src/vida.js), sobre as caixas de cada bloco.

class Corpo:
	var p := Vector3.ZERO # no chão, entre os pés
	var v := Vector3.ZERO
	var l := .3 # meia largura
	var h := 1.75
	var chao := false

# Anda d no eixo a. Devolve true se bateu. `e` é qualquer coisa com p, l e h: o Dictionary do jogador, de uma criatura ou de um item no chão, ou um Corpo.
static func eixo(m: Mundo, e, a: int, d: float) -> bool:
	if d == 0: return false
	var p: Vector3 = e.p
	p[a] += d
	e.p = p
	# Contas em float solto: em Vector3, de 32 bits, a folga de 0,0001 some longe da origem.
	var l: float = e.l
	var h: float = e.h
	var x0 := p.x - l
	var x1 := p.x + l
	var y0: float = p.y
	var y1 := p.y + h
	var z0 := p.z - l
	var z1 := p.z + l
	var lim := INF
	for y in range(floori(y0) - 1, floori(y1) + 1):
		for x in range(floori(x0), floori(x1) + 1):
			for z in range(floori(z0), floori(z1) + 1):
				var id := m.pegar(x, y, z)
				if not Blocos.SOLIDO[id]: continue
				for c in Blocos.lista[id].colisao:
					if x0 >= x + c[3] or x1 <= x + c[0] or y0 >= y + c[4] or y1 <= y + c[1] or z0 >= z + c[5] or z1 <= z + c[2]: continue
					var v: float = (x if a == 0 else y if a == 1 else z) + c[a if d > 0 else a + 3]
					lim = v if lim == INF else minf(lim, v) if d > 0 else maxf(lim, v)
	if lim == INF: return false
	var folga := maxf(1e-4, absf(lim) * 1.2e-7) # a segunda parte só vale além de 833 blocos, onde 1e-4 já não cabe em 32 bits
	p[a] = lim - (h if a == 1 else l) - folga if d > 0 else lim + (0.0 if a == 1 else l) + folga
	e.p = p
	return true

# Sobe sozinho em meio bloco e escada.
static func degrau(m: Mundo, e, a: int, antes: float, d: float) -> bool:
	var t := {"p": e.p, "l": e.l, "h": e.h}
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
