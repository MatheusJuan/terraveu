extends SceneTree
# Carrega todo script do porte: erro de sintaxe ou de nome aparece aqui.  node godot/ferramentas/vez.mjs leve provas/compila.gd
func _init() -> void:
	var ruins := 0
	var total := 0
	var fila := ["res://"]
	while fila:
		var p: String = fila.pop_back()
		for d in DirAccess.get_directories_at(p):
			if not d in [".godot", "gerado", "saida", "ferramentas", "nativo"]: fila.append(p.path_join(d))
		for f in DirAccess.get_files_at(p):
			if f.ends_with(".gd"):
				total += 1
				var s = load(p.path_join(f))
				if s == null or not s.can_instantiate():
					ruins += 1
					print("FALHOU ", p.path_join(f))
	print("%d scripts, %d com erro" % [total, ruins])
	quit(1 if ruins else 0)
