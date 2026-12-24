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
		var i := v.get_texture().get_image()
		i.save_png("res://gerado/provas/tela/meu/%s.png" % n)
		print("foto ", n)
		if n.begins_with("hud_recarga"): _arco(i, Image.load_from_file(ProjectSettings.globalize_path("res://gerado/provas/tela/%s.png" % n)), Vector2(g.L, g.A) / 2)
		v.free()
	quit()
# O arco da recarga contra a foto do Edge: quanto do anel está dourado, e a maior diferença de cor fora da beirada dele (0 a 255).
func _arco(meu: Image, jogo: Image, meio: Vector2) -> void:
	var dourado := [0, 0]
	var anel := 0
	var pior := 0.0
	for y in range(-25, 25): for x in range(-25, 25):
		var d := Vector2(x + .5, y + .5).length()
		var c := [jogo.get_pixel(meio.x + x, meio.y + y), meu.get_pixel(meio.x + x, meio.y + y)]
		if d > 14.2 and d < 16.2:
			anel += 1
			for k in 2: dourado[k] += int(c[k].r - c[k].b > .157)
		if d > 18.5 or d < 11.5: for k in 3: pior = maxf(pior, absf(c[0][k] - c[1][k]) * 255)
	print("  %s  dourado no jogo %.1f%%, no Godot %.1f%%; fora do anel, pior diferença %.0f" % ["certo" if absi(dourado[0] - dourado[1]) <= 1 and pior < 4 else "ERRO ", 100.0 * dourado[0] / anel, 100.0 * dourado[1] / anel, pior])
