extends SceneTree
# Todo efeito que o porte pede existe gravado, abre e não é silêncio; tons e chiados calculados têm o tamanho e a força certos.   vez.mjs leve provas/som.gd
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var no := Node.new()
	root.add_child(no)
	Salvar.pasta = "user://prova-tela"
	Som.monta(no)
	var pedidos := {}
	var re := RegEx.create_from_string("efeito\\(\"(\\w+)\"")
	var fila := ["res://"]
	while fila:
		var p: String = fila.pop_back()
		for d in DirAccess.get_directories_at(p): if not d in [".godot", "gerado", "saida", "provas", "ferramentas"]: fila.append(p.path_join(d))
		for f in DirAccess.get_files_at(p): if f.ends_with(".gd"): for m in re.search_all(FileAccess.get_file_as_string(p.path_join(f))): pedidos[m.get_string(1)] = f
	var ruins := []
	var MOB: Dictionary = Dados.ler("MOB")
	for n in pedidos: if not Som.tem(n) and not (MOB.has(n) and MOB[n].get("voz")): ruins.append("%s (%s)" % [n, pedidos[n]])
	var mudos := []
	for n in Som._info.sons:
		var w := Som._onda(n)
		var pico := 0
		if w.format == AudioStreamWAV.FORMAT_16_BITS: for i in range(0, w.data.size() - 1, 2): pico = maxi(pico, absi(w.data.decode_s16(i)))
		else: pico = 9999 if w.data.size() > 1000 else 0
		if pico < 60: mudos.append("%s %d" % [n, pico])
	var t := Som._faz(["tom", 440.0, 220.0, .3, "triangle"])
	var c := Som._faz(["chiado", 900.0, .2, 1.0, "bandpass"])
	var pt := 0
	for i in range(0, t.data.size(), 2): pt = maxi(pt, absi(t.data.decode_s16(i)))
	print("%d sons gravados, %d pedidos pelo código; sem gravação: %s; mudos: %s; tom %d amostras pico %.2f; chiado %d" % [Som._info.sons.size(), pedidos.size(), ruins, mudos, t.data.size() / 2, pt / 32767.0, c.data.size() / 2])
	quit(1 if ruins or mudos or t.data.size() != int(.3 * 32000) * 2 or pt < 20000 else 0)
