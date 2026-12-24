class_name Mundo
extends RefCounted
# Blocos e luz em memória, como a classe Mundo de src/nucleo.js: mesmas contas, mesma ordem, mesmo resultado (roteiros/conferir_mundo.gd).

const H := 144
const FATIAS := 9

class Chunk:
	var cx: int
	var cz: int
	var topo: int
	var b: PackedByteArray # blocos
	var l: Array[PackedByteArray] # luz do céu, quente e fria
	var partes := {} # nome → Parte: a malha que veio do jogo ou que uma edição refez
	var arvores: Array[PackedInt32Array] = [] # [célula, é tronco, começo e fim em arv, em arvL e em solta]
	var sujas := 0 # um bit por fatia a refazer
	var no: Node3D
	var refazendo := false

class Parte:
	var p: PackedVector3Array
	var d: PackedByteArray
	var l: PackedByteArray
	var corte: PackedInt32Array # onde cada fatia de 16 blocos começa

var c := {} # Vector2i → Chunk
var sujos := {} # chunks que mudaram desde a última olhada
const DX := [1, -1, 0, 0, 0, 0]
const DY := [0, 0, 1, -1, 0, 0]
const DZ := [0, 0, 0, 0, 1, -1]
var _ult: Chunk
var _fx := PackedInt32Array()
var _fy := PackedInt32Array()
var _fz := PackedInt32Array()

static func ler(cx: int, cz: int) -> Chunk:
	var reg: Dictionary = Regiao.info
	var u := Texturas.abre("mundo/%d_%d.gz" % [cx, cz], int(reg.tamanhos["%d_%d" % [cx, cz]]))
	var r := Chunk.new()
	r.cx = cx
	r.cz = cz
	var n := u.decode_s32(0)
	var cab := u.slice(4, 4 + n * 4).to_int32_array()
	var i := 4 + n * 4
	r.topo = cab[0]
	r.b = u.slice(i, i + 36864)
	i += 36864
	for k in 3:
		r.l.append(u.slice(i, i + 36864))
		i += 36864
	var nomes := ["sol", "pla", "plaS", "agu", "vid", "arv", "arvL", "solta"]
	for k in 8:
		var q := cab[1 + k]
		var p := Parte.new()
		p.p = u.slice(i, i + q * 12).to_vector3_array()
		p.d = u.slice(i + q * 12, i + q * 16)
		p.l = u.slice(i + q * 16, i + q * 20)
		if k < 5: p.corte = cab.slice(10 + k * 10, 20 + k * 10)
		i += q * 20
		r.partes[nomes[k]] = p
	var a := 0
	var b := 0
	var s := 0
	for k in cab[9]:
		var t := 60 + k * 5
		r.arvores.append(PackedInt32Array([cab[t], cab[t + 1], a, a + cab[t + 2], b, b + cab[t + 3], s, s + cab[t + 4]]))
		a += cab[t + 2]
		b += cab[t + 3]
		s += cab[t + 4]
	return r

func chunk(cx: int, cz: int) -> Chunk:
	if _ult and _ult.cx == cx and _ult.cz == cz: return _ult
	var r: Chunk = c.get(Vector2i(cx, cz))
	if r: _ult = r
	return r

func tirar(k: Vector2i) -> void:
	c.erase(k)
	_ult = null

func pegar(x: int, y: int, z: int) -> int:
	if y >= H: return 0
	var q := chunk(x >> 4, z >> 4)
	return q.b[x & 15 | (z & 15) << 4 | y << 8] if q and y >= 0 else Blocos.num.matriz # fora do recorte é rocha-mãe, como no jogo

func luz(x: int, y: int, z: int, k: int) -> int:
	var q := chunk(x >> 4, z >> 4)
	if y >= H or not q: return 0 if k else 15
	return q.l[k][x & 15 | (z & 15) << 4 | y << 8] if y >= 0 else 0

# A célula mudou: suja a fatia dela, as de cima e de baixo se encostam, e o chunk vizinho se está na borda.
func _marca(x: int, y: int, z: int) -> void:
	var bits := 1 << (y >> 4)
	if y & 15 == 0 and y: bits |= 1 << ((y >> 4) - 1)
	elif y & 15 == 15 and y < H - 1: bits |= 1 << ((y >> 4) + 1)
	var lx := x & 15
	var lz := z & 15
	for i in range(0 if lx else -1, 2 if lx == 15 else 1):
		for j in range(0 if lz else -1, 2 if lz == 15 else 1):
			var q := chunk((x >> 4) + i, (z >> 4) + j)
			if q:
				q.sujas |= bits
				sujos[Vector2i(q.cx, q.cz)] = true

func _por(x: int, y: int, z: int) -> void:
	_fx.append(x)
	_fy.append(y)
	_fz.append(z)

func _espalhar(k: int) -> void:
	var qi := 0
	var opac := Blocos.OPAC
	while qi < _fx.size():
		var x := _fx[qi]
		var y := _fy[qi]
		var z := _fz[qi]
		qi += 1
		var q := chunk(x >> 4, z >> 4)
		if not q: continue
		var l: int = q.l[k][x & 15 | (z & 15) << 4 | y << 8]
		if l < 2: continue
		for d in 6:
			var X: int = x + DX[d]
			var Y: int = y + DY[d]
			var Z: int = z + DZ[d]
			if Y < 0 or Y >= H: continue
			var n := chunk(X >> 4, Z >> 4)
			if not n: continue
			var i := X & 15 | (Z & 15) << 4 | Y << 8
			var op := opac[n.b[i]]
			if op > 14: continue
			var v := 15 if k == 0 and d == 3 and l == 15 and op == 0 else l - maxi(1, op)
			if v > n.l[k][i]:
				n.l[k][i] = v
				_marca(X, Y, Z)
				_por(X, Y, Z)
	_fx.clear()
	_fy.clear()
	_fz.clear()

func mudar(x: int, y: int, z: int, id: int) -> bool:
	if y < 1 or y >= H - 1: return false
	var q := chunk(x >> 4, z >> 4)
	if not q: return false
	var i0 := x & 15 | (z & 15) << 4 | y << 8
	var era := q.b[i0]
	if era == id: return false
	q.b[i0] = id
	if id and y > q.topo: q.topo = y
	_marca(x, y, z)
	for k in 3:
		var E := Blocos.EMITE[k]
		if k and not q.l[k][i0] and not E[id] and Blocos.OPAC[era] == Blocos.OPAC[id]: continue
		var fila := PackedInt32Array([x, y, z, q.l[k][i0]])
		var volta := PackedInt32Array()
		q.l[k][i0] = 0
		if E[id]: volta.append_array([x, y, z, E[id]])
		var f := 0
		while f < fila.size():
			var l := fila[f + 3]
			for d in 6:
				var X: int = fila[f] + DX[d]
				var Y: int = fila[f + 1] + DY[d]
				var Z: int = fila[f + 2] + DZ[d]
				if Y < 0 or Y >= H: continue
				var n := chunk(X >> 4, Z >> 4)
				if not n: continue
				var i := X & 15 | (Z & 15) << 4 | Y << 8
				var v: int = n.l[k][i]
				if not v: continue
				if v < l or (k == 0 and d == 3 and l == 15 and v == 15):
					n.l[k][i] = 0
					_marca(X, Y, Z)
					fila.append_array([X, Y, Z, v])
					var e := E[n.b[i]]
					if e: volta.append_array([X, Y, Z, e])
				else: _por(X, Y, Z)
			f += 4
		for w in range(0, volta.size(), 4):
			var n := chunk(volta[w] >> 4, volta[w + 2] >> 4)
			var i := volta[w] & 15 | (volta[w + 2] & 15) << 4 | volta[w + 1] << 8
			if n.l[k][i] < volta[w + 3]: n.l[k][i] = volta[w + 3]
			_por(volta[w], volta[w + 1], volta[w + 2])
		_espalhar(k)
	return true

# Recebe um chunk recém-gerado e acende a luz dele e a que atravessa as bordas.
func entrar(cx: int, cz: int, b: PackedByteArray, topo: int) -> Chunk:
	Blocos.carregar()
	var r := Chunk.new()
	r.cx = cx
	r.cz = cz
	r.b = b
	r.topo = topo
	for k in 3:
		var l := PackedByteArray()
		l.resize(b.size())
		r.l.append(l)
	c[Vector2i(cx, cz)] = r
	_ult = r
	var S := PackedByteArray()
	S.resize(b.size())
	S.fill(15)
	var opac := Blocos.OPAC
	for i in 256:
		var l := 15
		for y in range(topo, -1, -1):
			if l > 0: l = maxi(0, l - opac[b[i | y << 8]])
			S[i | y << 8] = l
	r.l[0] = S
	var x0 := cx * 16
	var z0 := cz * 16
	var viz := [chunk(cx + 1, cz), chunk(cx - 1, cz), chunk(cx, cz + 1), chunk(cx, cz - 1)]
	_ult = r
	for k in 3:
		var lim := topo + 1
		if k:
			var E := Blocos.EMITE[k]
			for i in b.size():
				if E[b[i]]:
					r.l[k][i] = E[b[i]]
					_por(x0 + (i & 15), i >> 8, z0 + (i >> 4 & 15))
		else:
			for i in (topo + 1) * 256:
				var l := S[i] - 1
				if l < 1: continue
				var x := i & 15
				var z := i >> 4 & 15
				if (x < 15 and S[i + 1] < l) or (x and S[i - 1] < l) or (z < 15 and S[i + 16] < l) or (z and S[i - 16] < l) or (i > 255 and S[i - 256] < l): _por(x0 + x, i >> 8, z0 + z)
		for d in 4:
			var v: Chunk = viz[d]
			if not v: continue
			var ate := mini(H - 1, maxi(lim, v.topo + 1) + (15 if k else 0)) # luz de bloco passa da altura do terreno
			for y in ate + 1:
				for t in 16:
					var a := (0 if d else 15) | t << 4 if d < 2 else t | (15 if d == 2 else 0) << 4
					var e := (15 if d else 0) | t << 4 if d < 2 else t | (0 if d == 2 else 15) << 4
					var la: int = r.l[k][a | y << 8]
					var le: int = v.l[k][e | y << 8]
					if la > le + 1: _por(x0 + (a & 15), y, z0 + (a >> 4))
					elif le > la + 1: _por(v.cx * 16 + (e & 15), y, v.cz * 16 + (e >> 4))
		_espalhar(k)
	sujos.clear()
	return r

# Água: devolve o bloco que a célula deve ter agora, ou -1 se nada muda.
func fluir(x: int, y: int, z: int) -> int:
	var id := pegar(x, y, z)
	var fonte: int = Blocos.num.agua
	if id == fonte or Blocos.LAVA[id] or Blocos.NIVEL[id] == 8 or (id and Blocos.TIPO[id] != 3 and Blocos.TIPO[id] != 2): return -1 # nível 8 fora da fonte é planta submersa
	var q := 7 if Blocos.NIVEL[pegar(x, y + 1, z)] else 0
	var fontes := 0
	if not q:
		for d in [0, 1, 4, 5]:
			var X: int = x + DX[d]
			var Z: int = z + DZ[d]
			var n := Blocos.NIVEL[pegar(X, y, Z)]
			if n < 2: continue
			if n == 8: fontes += 1
			if n == 8 or Blocos.SOLIDO[pegar(X, y - 1, Z)]: q = maxi(q, n - 1)
	var baixo := pegar(x, y - 1, z)
	if fontes > 1 and (Blocos.SOLIDO[baixo] or baixo == fonte): q = 8
	var alvo := fonte + 8 - q if q else 0
	return -1 if alvo == id or (not q and Blocos.TIPO[id] == 2) else alvo

# A lava anda menos que a água e nunca vira fonte.
func fluirLava(x: int, y: int, z: int) -> int:
	var id := pegar(x, y, z)
	if id == Blocos.num.magma or Blocos.NIVEL[id] or (id and not Blocos.LAVA[id] and Blocos.TIPO[id] != 2): return -1
	var q := 6 if Blocos.LAVA[pegar(x, y + 1, z)] else 0
	if not q:
		for d in [0, 1, 4, 5]:
			var X: int = x + DX[d]
			var Z: int = z + DZ[d]
			var n := Blocos.LAVA[pegar(X, y, Z)]
			if n < 3: continue
			if n == 8 or Blocos.SOLIDO[pegar(X, y - 1, Z)]: q = maxi(q, n - 2)
	var alvo: int = Blocos.num.magma1 + 7 - q if q else 0
	return -1 if alvo == id or (not q and not Blocos.LAVA[id]) else alvo

# O que há além do recorte exportado: rocha-mãe sem luz, a mesma parede em que o jogador esbarra.
var _fora: Chunk
func _alem() -> Chunk:
	if not _fora:
		_fora = Chunk.new()
		_fora.b.resize(36864)
		_fora.b.fill(Blocos.num.matriz)
		for k in 3:
			var escuro := PackedByteArray()
			escuro.resize(36864)
			_fora.l.append(escuro)
	return _fora

# Cópia do chunk com uma borda de 1, só das alturas pedidas, para montar a malha em outra linha de execução.
func recorte(q: Chunk, y0: int, y1: int) -> Dictionary:
	var max_y := mini(H - 1, q.topo + 1)
	y1 = mini(y1, max_y)
	var n := 324 * (y1 - y0 + 3)
	var r := {"cx": q.cx, "cz": q.cz, "y0": y0, "y1": y1, "b": PackedByteArray(), "l": [PackedByteArray(), PackedByteArray(), PackedByteArray()]}
	var de := []
	for i in range(-1, 2):
		for j in range(-1, 2):
			var viz := chunk(q.cx + i, q.cz + j)
			de.append(viz if viz else _alem())
	for k in 4:
		var o := PackedByteArray()
		for y in range(y0 - 1, y1 + 2):
			if y < 0 or y >= H:
				var cheio := PackedByteArray()
				cheio.resize(324)
				if y < 0 and k == 0: cheio.fill(Blocos.num.matriz)
				elif y >= H and k == 1: cheio.fill(15)
				o.append_array(cheio)
				continue
			for z in range(-1, 17):
				var j := (0 if z < 0 else 2 if z > 15 else 1)
				var a := (z & 15) << 4 | y << 8
				var e: Chunk = de[j]
				var m: Chunk = de[3 + j]
				var w: Chunk = de[6 + j]
				o.append((e.b if k == 0 else e.l[k - 1])[a + 15])
				o.append_array((m.b if k == 0 else m.l[k - 1]).slice(a, a + 16))
				o.append((w.b if k == 0 else w.l[k - 1])[a])
		if k == 0: r.b = o
		else: r.l[k - 1] = o
	return r
