extends SceneTree
# A recusa de mundo mais novo cabe no menu de mundos? Na janela de 1280 x 720, de nenhum a oito mundos na lista. Uma foto de cada.
#   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/na-mesa.mjs <godot_console.exe> --path <pasta godot> --resolution 1280x720 -s res://provas/jogador_recusa.gd -- <pasta das fotos>"
var ruins := 0

func _initialize() -> void: roda()

func confere(o_que: String, certo: bool, extra = "") -> void:
	print("  ", "certo " if certo else "ERRADO ", o_que, " ", extra)
	if not certo: ruins += 1

func roda() -> void:
	var fotos: String = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(fotos)
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-recusa-%d" % OS.get_process_id())
	AudioServer.set_bus_mute(0, true)
	var cena = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	for i in 30: await process_frame
	var p := Tela_.pagina
	var novo := fotos.path_join("mundo-mais-novo.json")
	FileAccess.open(novo, FileAccess.WRITE).store_string(JSON.stringify({"formato": Salvar.FORMATO, "versao": 1, "jogo": "9.10.11", "mundos": [{}]}))
	for n in [0, 1, 3, 5, 6, 8]:
		var l := []
		for i in n: l.append({"id": "m%d" % i, "nome": "Mundo de nome bem comprido %d" % i, "dia": 40 + i, "nivel": 12, "dif": 1, "em": 1766500000000, "seed": 7})
		Salvar.gravar("mundos", l)
		Menus.mostrar("mundos")
		for i in 90: await process_frame
		var botao := p.q("#mundos [data-faz=importar]")
		for i in 40: # como quem usa: roda do mouse até o botão de importar aparecer inteiro
			if p.retangulo(p.q("#mundos")).encloses(p.retangulo(botao)): break
			p.rolar(botao, 40)
			await process_frame
		var rolou: float = p.q("#mundos").rola
		Menus.importou(novo) # o que a janela de arquivo chama
		for i in 90: await process_frame # a entrada da tela termina
		var fala := p.q("#mundos [role=status]")
		var tela := Rect2(Vector2.ZERO, p.size)
		var s := p.retangulo(p.q("#mundos"))
		var ficou: float = p.q("#mundos").rola
		var logo := s.encloses(p.retangulo(fala)) # sem rolar mais nada
		p.rolar(botao, 9999)
		for i in 3: await process_frame
		var f := p.retangulo(fala)
		var voltar := p.retangulo(p.q("#mundos [data-ir=inicio]"))
		print("%d mundos | painel %s | frase %s | %s" % [n, s, f, "aparece na hora" if logo else "só aparece rolando até o fim, como no original"])
		confere("o texto é o novo", "9.10.11 do jogo original" in fala.texto, fala.texto)
		confere("a frase fica dentro do painel e da tela", tela.encloses(f) and s.grow(1).encloses(f))
		confere("não encosta no botão Voltar", not f.intersects(voltar))
		confere("a recusa não tira o painel do lugar", ficou >= rolou - 1, [rolou, ficou])
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(fotos.path_join("recusa-%d.png" % n))
	print("recusa: ", "tudo certo" if not ruins else "%d erros" % ruins)
	cena.sair()
	quit(1 if ruins else 0)
