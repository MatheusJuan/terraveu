class_name Nativo
# A biblioteca em C++ (godot/nativo). Sem ela não há mundo: refaça com  node godot/ferramentas/nativo.mjs
static var n = novo() # para luz e malha, que não dependem da semente

static func novo():
	if ClassDB.class_exists("NucleoNativo"): return ClassDB.instantiate("NucleoNativo")
	push_error("falta nativo/bin/nucleo.dll: rode node godot/ferramentas/nativo.mjs")
	return null
