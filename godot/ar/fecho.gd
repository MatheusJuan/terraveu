class_name Fecho
# Para fechar o programa sem cair. O Godot desliga a linguagem antes de destruir as variáveis estáticas, e uma função guardada nelas (func(...), Callable) derruba o processo.
# Chamar por último, quando a cena principal sai da árvore e o programa vai fechar.
static func soltar() -> void:
	for c in ProjectSettings.get_global_class_list():
		if not ResourceLoader.exists(c.path): continue # no executável, as provas ficam de fora
		var s = load(c.path)
		for p in s.get_property_list():
			var v = s.get(p.name)
			if not _guarda(v, 0): continue
			if v is Callable: s.set(p.name, Callable())
			elif not v.is_read_only(): v.clear()

static func _guarda(v, fundo: int) -> bool:
	if v is Callable: return v.is_valid()
	if fundo > 5: return false
	if v is Dictionary: v = v.values()
	return v is Array and v.any(func(x): return _guarda(x, fundo + 1))
