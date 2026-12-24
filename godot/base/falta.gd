class_name Falta
# Função do original que ainda não foi portada. Avisa uma vez por nome e devolve null; a lista vai para a matriz de paridade.
static var vistas := {}
static func em(nome: String):
	if not vistas.has(nome):
		vistas[nome] = true
		print("FALTA ", nome)
	return null
