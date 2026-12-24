extends SceneTree
# A tela Personagem pela cena principal, com o cenário do menu atrás: node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs '' oficios_menu"  → godot/saida/oficios/menu-*.png
var saida := ""
func espera(seg: float) -> void: await create_timer(seg).timeout
func foto(nome: String) -> void:
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/menu-%s.png" % [saida, nome])
	print("foto ", nome, " | fov %.1f" % Partes.camera().fov)
func clica(onde: String) -> void: Tela_.pagina.clicar(Tela_.S("#menu").achar(onde))
func _initialize() -> void:
	for a in OS.get_cmdline_user_args(): if a.begins_with("--saida="): saida = a.trim_prefix("--saida=")
	Salvar.pasta = "user://prova-oficios"
	AudioServer.set_bus_mute(0, true)
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await espera(6)
	await foto("antes")
	clica('[data-ir="personagem"]')
	await espera(2.5)
	await foto("padrao")
	for q in ['[value="Campina"]', '[value="coque"]', '[name="pele"][value="#8a5a3e"]']: clica("#personagem " + q)
	Personagem.PREVIA.solta = false
	Personagem.girar(.3 - Personagem.PREVIA.a)
	await espera(1)
	await foto("campina")
	clica('#personagem [data-ir="inicio"]')
	await espera(2)
	await foto("depois")
	cena.queue_free()
	await process_frame
	quit()
