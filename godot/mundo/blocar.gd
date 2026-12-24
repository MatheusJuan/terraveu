class_name Blocar
# Porte de src/jogo.js. Cada função leva o nome do original e a linha de onde vem. Função ainda vazia chama Falta.em().

# PROVISÓRIO, até a frente mundo entregar: troca simples e o recorte exportado da POC (semente 100) no lugar do gerador.
static func por(x: int, y: int, z: int, id: int, sinc := true) -> bool:
	var era: int = J.m.pegar(x, y, z)
	if era == id or not J.m.mudar(x, y, z, id): return false
	var k := ((x >> 4) + 32768) * 65536 + ((z >> 4) + 32768)
	if not J.ed.has(k): J.ed[k] = {}
	J.ed[k][x & 15 | (z & 15) << 4 | y << 8] = id
	J.mudou = true
	for f in Frentes.lista:
		if f.has("aoMudar"): f.aoMudar.call(x, y, z, era, id)
	return true

static func gerador(_semente: int, _gen: int, _protege) -> RefCounted: return Recorte.new()

class Recorte extends RefCounted:
	func _init() -> void: Regiao.carregar()
	func nascer() -> Array: return Regiao.info.inicio
	func coluna(x, z) -> Dictionary:
		var h := 40
		if J.m:
			for y in range(Mundo.H - 2, 1, -1):
				if Blocos.SOLIDO[J.m.pegar(floori(x), y, floori(z))]:
					h = y
					break
		return {"h": h, "bio": Regiao.bioma(x, z), "serra": 0.0, "mis": 0.0}
	func cavernasPerto(_x = 0, _z = 0, _r = 0) -> Array: return []
	func minasPerto(_x = 0, _z = 0, _r = 0) -> Array: return []
	func estruturasPerto(_x = 0, _z = 0, _r = 0) -> Array: return []
	func sumidouro(_x = 0, _z = 0): return null

static func agua():
	return Falta.em("Blocar.agua") # src/jogo.js:595

static func petrificar(x = null, y = null, z = null):
	return Falta.em("Blocar.petrificar") # src/jogo.js:602

static func lava():
	return Falta.em("Blocar.lava") # src/jogo.js:604

static func ceuAberto(x = null, y = null, z = null):
	return Falta.em("Blocar.ceuAberto") # src/jogo.js:1083

static func ehMisto(id = null):
	return Falta.em("Blocar.ehMisto") # src/jogo.js:1305
