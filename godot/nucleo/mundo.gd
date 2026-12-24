class_name Mundo
extends RefCounted
# Blocos e luz em memória, como a classe Mundo de src/nucleo.js. A luz é da biblioteca nativa, com as mesmas contas (godot/provas/mundo-malha.mjs).

const H := 144

class Chunk:
	var cx: int
	var cz: int
	var topo: int
	var b = PackedInt32Array(): # blocos: um número cada, porque os de lote passam de 255. Quem ainda entrega bytes é convertido aqui
		set(v): b = v if v is PackedInt32Array else PackedInt32Array(Array(v))
	var l: Array[PackedByteArray] # luz do céu, quente e fria
	var suja := false # a malha não mostra mais o que há nele
	var refazendo := false
	var no: Node3D
	var lim := PackedFloat32Array([INF, -INF, INF, -INF, INF, -INF]) # até onde vai o chão de cada direção: ver Terreno._vira()

var c := {} # Vector2i → Chunk
var sujos := {} # chunks que mudar() tocou e que o Terreno ainda não olhou
const DX := [1, -1, 0, 0, 0, 0]
const DZ := [0, 0, 0, 0, 1, -1]
static var _escuro := _apaga()
var _ult: Chunk

static func _apaga() -> PackedByteArray:
	var u := PackedByteArray()
	u.resize(36864)
	return u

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
	return q.b[x & 15 | (z & 15) << 4 | y << 8] if q and y >= 0 else Blocos.num.matriz # chunk ausente é rocha-mãe, como no jogo

func luz(x: int, y: int, z: int, k: int) -> int:
	var q := chunk(x >> 4, z >> 4)
	if y >= H or not q: return 0 if k else 15
	return q.l[k][x & 15 | (z & 15) << 4 | y << 8] if y >= 0 else 0

# O chunk e os oito em volta, como a biblioteca os lê: blocos, três luzes e topo de cada um. Os bytes não são copiados.
func volta(cx: int, cz: int) -> Array:
	var r := []
	r.resize(45)
	var i := 0
	for a in range(-1, 2):
		for b in range(-1, 2):
			var q: Chunk = c.get(Vector2i(cx + a, cz + b))
			if q:
				r[i] = q.b
				r[i + 1] = q.l[0]
				r[i + 2] = q.l[1]
				r[i + 3] = q.l[2]
				r[i + 4] = q.topo
			i += 5
	return r

func _acende(cx: int, cz: int, r: Array) -> void:
	for i in 27:
		if r[i] != null: c[Vector2i(cx + i / 9 - 1, cz + i / 3 % 3 - 1)].l[i % 3] = r[i]

# Recebe um chunk recém-gerado e acende a luz dele e a que atravessa as bordas.
func entrar(cx: int, cz: int, b, topo: int) -> Chunk:
	Blocos.carregar()
	var r := Chunk.new()
	r.cx = cx
	r.cz = cz
	r.b = b
	r.topo = topo
	r.l = [_escuro, _escuro, _escuro]
	c[Vector2i(cx, cz)] = r
	_ult = r
	_acende(cx, cz, Nativo.n.entrar(volta(cx, cz)))
	return r

func mudar(x: int, y: int, z: int, id: int) -> bool:
	if y < 1 or y >= H - 1 or id < 0 or id >= Blocos.lista.size(): return false
	var cx := x >> 4
	var cz := z >> 4
	var q := chunk(cx, cz)
	if not q: return false
	var i := x & 15 | (z & 15) << 4 | y << 8
	var era: int = q.b[i]
	if era == id: return false
	q.b[i] = id
	if id and y > q.topo: q.topo = y
	var r: Array = Nativo.n.mudar(volta(cx, cz), x & 15, y, z & 15, era, id)
	_acende(cx, cz, r)
	for v in 9:
		if r[27] >> v & 1: sujos[Vector2i(cx + v / 3 - 1, cz + v % 3 - 1)] = true
	return true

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
