extends SceneTree
# Fotos das telas do gabarito, pintadas pelo Godot. Pede placa:   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs mochila-1280 hud-1280"
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var pag: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/pagina.json"))
	DirAccess.make_dir_recursive_absolute("res://gerado/provas/tela/meu")
	for n in OS.get_cmdline_user_args():
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/tela/%s.json" % n))
		var v := SubViewport.new()
		v.size = Vector2i(g.L, g.A)
		v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		root.add_child(v)
		var f := ColorRect.new()
		f.color = Color("5f86a8")
		f.size = v.size
		v.add_child(f)
		var p := Pagina.new()
		p.set_anchors_preset(Control.PRESET_TOP_LEFT)
		p.size = Vector2(g.L, g.A)
		v.add_child(p)
		p.abrir(pag.css, g.corpo)
		p.raiz.est("background", "none") # no jogo, o mundo aparece atrás
		for i in 4: await process_frame
		p.relogio += 5 # as animações de entrada já terminaram
		for i in 3: await process_frame
		await RenderingServer.frame_post_draw
		v.get_texture().get_image().save_png("res://gerado/provas/tela/meu/%s.png" % n)
		print("foto ", n)
		v.free()
	quit()
