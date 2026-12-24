extends SceneTree
# O passe do modo fotografia contra o do jogo, com a mesma imagem e a mesma profundidade.
# Sem sorteio (grão ou desfoque), ponto a ponto. Com sorteio, pela média de blocos de 8 × 8: ele é sin(x)·43758, e a última casa do ponto já muda o número.   Gabarito: node godot/ferramentas/foto-passe.mjs
#   PROVA=tela_passe.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs"
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/tela/passe.json"))
	var tam := Vector2i(g.L, g.A)
	var perto: float = g.planos[0]
	var longe: float = g.planos[1]
	var z := Marshalls.base64_to_raw(g.z).to_float32_array()
	var prof := PackedFloat32Array()
	prof.resize(z.size() * 4)
	for i in z.size(): prof[i * 4 + 3] = (perto * longe / z[i] - perto) / (longe - perto) # invertida, como a do Godot
	var v := SubViewport.new()
	v.size = tam
	v.disable_3d = true
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(v)
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(Image.create_from_data(tam.x, tam.y, false, Image.FORMAT_RGBA8, Marshalls.base64_to_raw(g.cor)))
	t.size = tam
	v.add_child(t)
	var p := ColorRect.new()
	p.size = tam
	p.material = ShaderMaterial.new()
	p.material.shader = load("res://tela/foto.gdshader")
	p.material.set_shader_parameter("uZ", ImageTexture.create_from_image(Image.create_from_data(tam.x, tam.y, false, Image.FORMAT_RGBAF, prof.to_byte_array())))
	p.material.set_shader_parameter("uPlanos", Vector2(perto, longe))
	v.add_child(p)
	for n in g.casos.size():
		var c: Dictionary = {"uFoco": 10.0, "uAbr": 0.0, "uPico": 0.0, "uBri": 0.0, "uCon": 1.0, "uSat": 1.0, "uTemp": 0.0, "uMat": 0.0, "uNit": 0.0, "uVin": 0.0, "uGrao": 0.0, "uSep": 0.0, "uBarra": 0.0, "uT": 0.0}.merged(g.casos[n], true)
		for k in c: p.material.set_shader_parameter(k, float(c[k]))
		for i in 3: await process_frame
		await RenderingServer.frame_post_draw
		var i := v.get_texture().get_image()
		i.convert(Image.FORMAT_RGBA8)
		i.save_png("res://gerado/provas/tela/meu/passe%d.png" % n)
		var a := i.get_data()
		var b := Marshalls.base64_to_raw(g.saida[n])
		Image.create_from_data(tam.x, tam.y, false, Image.FORMAT_RGBA8, b).save_png("res://gerado/provas/tela/passe%d.png" % n)
		var soma := 0
		var pior := 0
		var fora := 0
		for k in range(0, a.size(), 4):
			var d := maxi(maxi(absi(a[k] - b[k]), absi(a[k + 1] - b[k + 1])), absi(a[k + 2] - b[k + 2]))
			soma += d
			pior = maxi(pior, d)
			fora += int(d > 2)
		var pontos := tam.x * tam.y
		var bloco := 0.0
		for y in tam.y / 8: for x in tam.x / 8: for c3 in 3:
			var s := 0
			for dy in 8: for dx in 8:
				var o := ((y * 8 + dy) * tam.x + x * 8 + dx) * 4 + c3
				s += a[o] - b[o]
			bloco = maxf(bloco, absf(s) / 64.0)
		# Dois grãos independentes, na média de 64 pontos: desvio de 2,3 × uGrao. O limite fica a pouco mais de dois desvios acima do resto.
		var sorteia: bool = c.uAbr > 0 or c.uGrao > 0
		print("  %s  %s: pior bloco %.2f; ponto a ponto, média %.3f, pior %d, %.2f%% acima de 2 (de 255)" % ["certo" if bloco < 2.5 + 5 * c.uGrao and (sorteia or pior <= 2) else "ERRO ", g.casos[n], bloco, float(soma) / pontos, pior, 100.0 * fora / pontos])
	quit()
