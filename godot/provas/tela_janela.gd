extends SceneTree
# Importar e exportar mundos pelos botões do menu, com a janela de arquivo do Windows de verdade. Quem responde a ela é ferramentas/janela.ps1.
#   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-janela.mjs"
func _init() -> void: _vai.call_deferred()
func espera(f: Callable) -> bool:
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < 25000:
		await process_frame
		if f.call(): return true
	return false
func _vai() -> void:
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-janela-%d" % OS.get_process_id())
	AudioServer.set_bus_mute(0, true)
	var alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	for i in 30: await process_frame
	var dados := {"seed": 7, "ed": {}, "cont": [], "j": {"p": [0, 60, 0]}}
	Salvar.gravar("m:um", dados)
	Salvar.gravar("mundos", [{"id": "um", "nome": "Vale da janela", "dia": 4, "nivel": 2, "dif": 1, "em": 1766500000000, "seed": 7}])
	Menus.mostrar("mundos")
	var p := Tela_.pagina
	var fala := func() -> String: return p.q("#mundos [role=status]").texto
	var arq: String = OS.get_cmdline_user_args()[0]
	p.clicar(p.q("#mundos [data-faz=exportar]"))
	var foi: bool = await espera(func(): return fala.call() != "")
	print("  %s  exportar pela janela do Windows: \"%s\", arquivo de %d bytes" % ["certo" if foi and FileAccess.file_exists(arq) else "ERRO ", fala.call(), FileAccess.get_file_as_bytes(arq).size()])
	p.q("#mundos [role=status]").texto = ""
	p.clicar(p.q("#mundos [data-faz=importar]"))
	foi = await espera(func(): return fala.call() != "")
	for i in 3: await process_frame
	var nomes := p.todos("#lista [data-abrir] strong").map(func(e): return e.texto)
	print("  %s  importar pela janela do Windows: \"%s\", lista: %s" % ["certo" if foi and nomes == ["Vale da janela", "Vale da janela"] else "ERRO ", fala.call(), nomes])
	alfa.sair()
