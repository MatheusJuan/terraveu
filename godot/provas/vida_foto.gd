extends SceneTree
# Fotos de cada criatura no terreno da alfa, em saida/vida/godot. Quem chama é godot/vida/lado.mjs, que faz as mesmas no jogo. As cenas estão em vida/cenas-foto.json.
func _initialize() -> void:
	Salvar.pasta = "user://prova-vida"
	root.size = Vector2i(960, 540)
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	cena.op = {"teste": "1"}
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Vida", "100", 1)
	for i in 3000:
		if J.pronto: break
		await process_frame
	print("mundo pronto: ", J.pronto)
	for i in 60: await process_frame
	cena.set_process(false)
	for c in cena.get_children():
		if c != cena.tela and "visible" in c: c.visible = false
	J.estado = "jogo"
	J.t = .16
	DirAccess.make_dir_recursive_absolute("res://saida/vida/godot")
	var so := OS.get_cmdline_user_args()
	var casa: Vector3 = J.j.p
	var t := 20.0
	for q in JSON.parse_string(FileAccess.get_file_as_string("res://vida/cenas-foto.json")):
		if so and not q[0] in so: continue
		var chao := casa + Vector3(4, 0, 4)
		for y in range(int(casa.y) + 12, int(casa.y) - 20, -1):
			if Vida.solido(floori(chao.x), y - 1, floori(chao.z)):
				chao.y = y
				break
		J.mobs = []
		var m := Vida.criarMob(q[1], chao + Vector3(0, q[6], 0))
		m.merge({"chao": true, "yaw": 0.0, "alvoYaw": 0.0, "espera": 0.0, "fase": 1.3}, true)
		m.merge(q[3], true)
		if q[1] == "serpente": m.trilha = range(50).map(func(i): return m.p + Vector3(sin(i * .12) * 1.2, 0, i * .25))
		var alvo: Vector3 = m.p + Vector3(0, q[5], 0)
		var cam: Camera3D = cena.tela.camera
		cam.fov = 46
		cam.look_at_from_position(alvo + Vector3(-.62, .28, -.78).normalized() * q[4], alvo)
		J.j.p = cam.global_position - Vector3(0, 1.6, 0)
		J.R.dano = 0.0
		for i in 40: # 1,3 s de clipe: o jogo é fotografado no mesmo instante
			t += 1 / 30.0
			Laco.tempo = t
			RenderingServer.global_shader_parameter_set("uTempo", t)
			Desenho.fim_do_quadro()
			VidaDesenho.desenhar(t)
			for c in cena.get_children():
				if c != cena.tela and "visible" in c: c.visible = false
			Ar.fecha(1 / 30.0)
			await process_frame
		Desenho.fim_do_quadro()
		VidaDesenho.desenhar(t)
		Desenho.fim_do_quadro()
		await process_frame
		await process_frame
		root.get_texture().get_image().save_png("res://saida/vida/godot/%s.png" % q[0])
		print("foto ", q[0], " ", m.boneco.clipe if m.has("boneco") else "em peças")
	Frentes.lista.clear()
	Vida.solta()
	J.mobs = []
	quit()
