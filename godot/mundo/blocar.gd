class_name Blocar
# Porte de src/jogo.js: toda mudança de bloco do jogo passa por por(). Cada função leva o nome do original e a linha de onde vem.
const DIR := [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
const EU_E_DIR := [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
static var _bl: Array
static var B: Dictionary
static var _OP := PackedByteArray()

static func _carrega() -> void:
	if _bl: return
	Blocos.carregar()
	B = Dados.ler("B")
	_bl = Dados.ler("blocos")
	_OP.resize(_bl.size())
	for i in _bl.size(): _OP[i] = 1 if _bl[i].get("op") else 0

# O J.g de um mundo. protege: { frente: [chaves de chunk] }, como no jogo.
static func gerador(semente: int, geracao := 4, protege := {}) -> GeradorMundo: return GeradorMundo.new(semente, geracao, protege)

# src/jogo.js:573. A malha não é refeita aqui: J.m.mudar() anota os chunks tocados, e o Terreno os refaz no quadro seguinte.
static func por(x: int, y: int, z: int, id: int, sinc := true) -> bool:
	_carrega()
	var m: Mundo = J.m
	var era := m.pegar(x, y, z)
	if not m.mudar(x, y, z, id): return false
	for f in Frentes.lista:
		if f.has("aoMudar"): f.aoMudar.call(x, y, z, era, id)
	var k := Construir.chave(x >> 4, z >> 4)
	if not J.ed.has(k): J.ed[k] = {}
	J.ed[k][x & 15 | (z & 15) << 4 | y << 8] = id
	J.mudou = true
	for d in EU_E_DIR:
		var X: int = x + d[0]
		var Y: int = y + d[1]
		var Z: int = z + d[2]
		var q := m.pegar(X, Y, Z)
		var eu: bool = not d[0] and not d[1] and not d[2]
		if not (Blocos.NIVEL[q] or Blocos.LAVA[q] or eu): continue
		for e in EU_E_DIR:
			var c := "%d,%d,%d" % [X + e[0], Y + e[1], Z + e[2]]
			if Blocos.NIVEL[q] or eu: J.fluxo[c] = true
			if Blocos.LAVA[q] or eu: J.fluxoLava[c] = true
	var cima := m.pegar(x, y + 1, z)
	if Blocos.TIPO[cima] == 2 and cima != B.corda and not Blocos.SOLIDO[id]: Construir.quebrar(x, y + 1, z, true)
	# Espinheiro sem apoio desaba inteiro: cada gomo derruba o de cima.
	if cima == B.espinheiro and id != B.espinheiro and (not Blocos.SOLIDO[id] or era == B.espinheiro): Construir.quebrar(x, y + 1, z, true)
	# Árvore do Véu que perde o chão tomba (no modo construtor, some inteira).
	if _bl[cima].get("arvore") and _bl[cima].get("tronco") and not Blocos.SOLIDO[id]:
		if J.criativo or not J.j: Construir.quebrar(x, y + 1, z, true)
		else: Construir.derrubarDoVeu(x, y + 1, z)
	var apagou := _fogo(era) and not _fogo(id)
	if apagou and J.j: J.j.fogueiras = J.j.fogueiras.filter(func(f): return floori(f.p[0]) != x or floori(f.p[1]) != y or floori(f.p[2]) != z)
	# Baú de mina nunca aberto ainda não tem conteúdo: sorteia agora para não perder o saque.
	var ch := "%d,%d,%d" % [x, y, z]
	var bau := Construir.ehBau(era)
	if bau and not J.cont.has(ch): J.cont[ch] = {"t": "bau", "slots": Itens.saque(J.seed, x, y, z)}
	# Baú grande: o conteúdo cai quando a metade que o guarda é removida.
	var g = _bl[era].get("bauG")
	if Base.ehProcessador(_bl[era].k) != Base.ehProcessador(_bl[id].k) or bau or era == B.fabricador or _bl[era].get("gerador") or apagou or (g and not g.get("cabeca")):
		var c = J.cont.get(ch)
		if c:
			for s in c.get("slots", []):
				if s: Jogador_.soltar(s, Vector3(x + .5, y + .5, z + .5))
			J.cont.erase(ch)
	if _bl[era].get("letreiro") and not _bl[id].get("letreiro"): J.cont.erase(ch)
	if sinc: Oficios.vizinhanca(x, y, z)
	return true

static func _fogo(id: int) -> bool: return id == B.fogueira or id == B.fogueira_apagada
static func _celula(k: String) -> Vector3i:
	var p := k.split(",")
	return Vector3i(int(p[0]), int(p[1]), int(p[2]))

static func agua() -> void: # src/jogo.js:595
	_carrega()
	for k: String in J.fluxo.keys().slice(0, 160):
		J.fluxo.erase(k)
		var c := _celula(k)
		if not J.m.chunk(c.x >> 4, c.z >> 4): continue
		var n: int = J.m.fluir(c.x, c.y, c.z)
		if n >= 0: por(c.x, c.y, c.z, n, false)
		if Blocos.NIVEL[J.m.pegar(c.x, c.y, c.z)]:
			for d in DIR:
				if Blocos.LAVA[J.m.pegar(c.x + d[0], c.y + d[1], c.z + d[2])]: petrificar(c.x + d[0], c.y + d[1], c.z + d[2])

static func petrificar(x: int, y: int, z: int) -> void: # src/jogo.js:602
	_carrega()
	por(x, y, z, B.basalto, false)
	Som.efeito("lava")
	for i in 4: Ar.part(x + randf(), y + 1.1, z + randf(), Vector3(.8, .8, .85), {"v": Vector3(0, 1.2, 0), "g": 0, "vida": .9, "tam": .12})

# Mais grossa que a água: anda em passos mais lentos e vira basalto ao se encontrarem. src/jogo.js:604
static func lava() -> void:
	_carrega()
	for k: String in J.fluxoLava.keys().slice(0, 120):
		J.fluxoLava.erase(k)
		var c := _celula(k)
		if not J.m.chunk(c.x >> 4, c.z >> 4): continue
		var n: int = J.m.fluirLava(c.x, c.y, c.z)
		if n >= 0: por(c.x, c.y, c.z, n, false)
		if not Blocos.LAVA[J.m.pegar(c.x, c.y, c.z)]: continue
		for d in DIR:
			if Blocos.NIVEL[J.m.pegar(c.x + d[0], c.y + d[1], c.z + d[2])]:
				petrificar(c.x, c.y, c.z)
				break

static func ceuAberto(x: int, y: int, z: int) -> bool: # src/jogo.js:1083
	_carrega()
	for h in range(y + 1, Mundo.H):
		if _OP[J.m.pegar(x, h, z)]: return false
	return true

static func ehMisto(id: int) -> bool: # src/jogo.js:1305
	_carrega()
	var k: String = _bl[id].k
	return k.begins_with("mix") and k.substr(3, 1).is_valid_int()
