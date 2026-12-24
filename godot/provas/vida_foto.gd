extends SceneTree
# Fotos de cada criatura no terreno da alfa, em saida/vida/godot. Quem chama é godot/vida/lado.mjs, que faz as mesmas no jogo. As cenas estão em vida/cenas-foto.json.
const PONTO := Vector3(598.5, 54, 192.5) # o mesmo de vida/lado.mjs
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
	for i in 900: # o chão do ponto da foto entra aos poucos
		J.j.p = PONTO
		J.j.v = Vector3.ZERO
		if i > 120 and Vida.solido(floori(PONTO.x), int(PONTO.y) - 1, floori(PONTO.z)): break
		await process_frame
	J.j.inv.fill(null)
	J.estado = "morto" # sem a mão na frente
	for i in 60: await process_frame
	print("chão no ponto: ", Vida.solido(floori(PONTO.x), int(PONTO.y) - 1, floori(PONTO.z)))
	cena.set_process(false)
	for c in cena.get_children():
		if c != cena.tela and "visible" in c: c.visible = false
	J.estado = "jogo"
	J.t = .16
	print("antes de igualar: ", J.OP, " ", J.clima)
	J.OP.merge({"qual": "media", "brilho": 1.0, "relevo": 1, "dist": 0}, true) # o mesmo que vida/lado.mjs fixa no jogo
	cena.tela.qualidade("media")
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	DirAccess.make_dir_recursive_absolute("res://saida/vida/godot")
	var so := OS.get_cmdline_user_args()
	var t := 0.0
	for q in JSON.parse_string(FileAccess.get_file_as_string("res://vida/cenas-foto.json")):
		if so and not q[0] in so: continue
		J.mobs = []
		var m := Vida.criarMob(q[1], PONTO + Vector3(0, q[6], 0))
		m.merge({"chao": true, "yaw": 0.0, "alvoYaw": 0.0, "espera": 0.0, "fase": 1.3 + 1 / 60.0}, true)
		m.merge(q[3], true)
		if q[1] == "serpente": m.trilha = range(50).map(func(i): return m.p + Vector3(sin(i * .12) * 1.2, 0, i * .25))
		var alvo: Vector3 = m.p + Vector3(0, q[5], 0)
		var cam: Camera3D = cena.tela.camera
		cam.fov = 46
		cam.look_at_from_position(alvo + Vector3(-.62, .28, -.78).normalized() * q[4], alvo)
		J.j.p = cam.global_position - Vector3(0, 1.6, 0)
		J.R.dano = 0.0
		var ficha := "res://gerado/modelos/%s.json" % q[1]
		var fim := 101.3 # o relógio do jogo na foto: começo do clipe mais 1,3 s, para a piscada e os tiques caírem no mesmo instante
		if q[2]: fim = JSON.parse_string(FileAccess.get_file_as_string(ficha)).clipes.filter(func(c): return c.nome == q[2])[0].relogio + 1.3
		VidaDesenho._antes = -1.0
		for i in 40:
			t = fim - (39 - i) / 30.0
			Laco.tempo = t
			RenderingServer.global_shader_parameter_set("uTempo", t)
			Desenho.fim_do_quadro()
			VidaDesenho.desenhar(t)
			for c in cena.get_children():
				if c != cena.tela and "visible" in c: c.visible = false
			Ar.arBiomas() # refaz o céu na hora de J.t
			Ar.fecha(1 / 30.0)
			await process_frame
		Desenho.fim_do_quadro()
		VidaDesenho.desenhar(t)
		Desenho.fim_do_quadro()
		await process_frame
		await process_frame
		if q[0] == "bolim": print("na foto: exposição %.3f, alvo %.3f, céu da câmera %.3f, brilho %s, clima %s" % [cena.tela.exposicao, J.R.expAlvo, cena.tela.ceu_da_camera, cena.tela.brilho, J.clima.i])
		root.get_texture().get_image().save_png("res://saida/vida/godot/%s.png" % q[0])
		print("foto ", q[0], " ", m.boneco.clipe if m.has("boneco") else "em peças")
	Frentes.lista.clear()
	Vida.solta()
	J.mobs = []
	quit()
