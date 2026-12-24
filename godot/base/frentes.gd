class_name Frentes
# novaFrente() do jogo. Uma frente é um Dictionary com nome e, se precisar, os Callables: tick(dt), desenhar(t), usar(alvo, item) -> bool, tela(tipo, k) -> bool, aoMudar(x, y, z, era, id), guardar() -> Variant, abrir(dados).
static var lista: Array[Dictionary] = []
static func nova(f: Dictionary) -> void:
	for i in lista.size():
		if lista[i].nome == f.nome:
			lista[i] = f
			return
	lista.append(f)
static func em(gancho: String, args := []) -> bool:
	for f in lista:
		if f.has(gancho) and f[gancho].callv(args): return true
	return false
static func abrir() -> void:
	for f in lista:
		if f.has("abrir"): f.abrir.call(J.frentes.get(f.nome))
static func guardar() -> void:
	for f in lista:
		if f.has("guardar"): J.frentes[f.nome] = f.guardar.call()
