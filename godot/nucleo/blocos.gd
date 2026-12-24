class_name Blocos
# A tabela de blocos do jogo, com os mesmos números dos mundos salvos. De 0 a 255 não mudam nunca mais; bloco novo vem depois, por lote.

static var lista: Array = []
static var num := {} # nome curto → número
static var TIPO := PackedByteArray()
static var VEDA := PackedByteArray()
static var OPAC := PackedByteArray()
static var SOLIDO := PackedByteArray()
static var FOLHA := PackedByteArray()
static var OCULTA := PackedByteArray() # caule ou árvore: ocupa a célula, mas quem desenha é outro
static var NIVEL := PackedByteArray()
static var LAVA := PackedByteArray()
static var EMITE: Array[PackedByteArray] = []
static var TEX := PackedByteArray() # três por bloco: cima, lado, baixo

static func carregar() -> void:
	if lista: return
	lista = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/mundo/blocos.json"))
	for t in [TIPO, VEDA, OPAC, SOLIDO, FOLHA, OCULTA, NIVEL, LAVA]: t.resize(lista.size())
	TEX.resize(lista.size() * 3)
	for k in 3:
		var e := PackedByteArray()
		e.resize(lista.size())
		EMITE.append(e)
	for i in lista.size():
		var b: Dictionary = lista[i]
		num[b.k] = i
		TIPO[i] = b.tipo
		VEDA[i] = b.veda
		OPAC[i] = b.opac
		SOLIDO[i] = b.solido
		FOLHA[i] = b.folha
		OCULTA[i] = 1 if b.oca or b.arvore else 0
		NIVEL[i] = b.nivel
		LAVA[i] = b.lava
		EMITE[1][i] = b.luz[0]
		EMITE[2][i] = b.luz[1]
		for k in 3: TEX[i * 3 + k] = maxi(0, int(b.tex[k]))

# O sorteio do jogo: mesma conta de 32 bits, mesmo resultado.
static func acaso(s: int, x: int, z: int) -> float:
	var h := (s ^ (x * 374761393) ^ (z * 668265263)) & 0xFFFFFFFF
	h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
	return (h ^ (h >> 16)) / 4294967296.0
