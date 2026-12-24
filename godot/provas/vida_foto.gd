extends SceneTree
# Fotos de cada criatura no terreno da alfa, em saida/vida/.
#   FRENTE=vida node godot/ferramentas/vez.mjs tela "node godot/ferramentas/na-mesa.mjs --path godot --resolution 960x540 -s res://provas/vida_foto.gd -- [criatura ...]"
const CENAS := [ # criatura, campos, distância, altura do olhar, altura do chão
	["bolim", {"anda": 1.5}, 3.0, .5], ["bolim", {"pelado": 9.0}, 3.0, .5, 0.0, "tosado"], ["pipoco", {}, 2.2, .35], ["galhudo", {"anda": 1.3}, 5.0, 1.2], ["espreita", {"anda": 4.5}, 3.6, .5], ["lascado", {"chao": false, "espera": -1.0}, 3.4, .8], ["cascudo", {}, 4.6, .6], ["lumia", {"chao": false}, 2.6, .4, 1.0],
	["fujao", {"solta": true, "tipo": "cogumelo"}, 2.8, .45], ["raposa", {"senta": true}, 2.8, .4], ["escorpiao", {"golpe": "ferrao", "golpeT": .8, "raiva": 5.0}, 5.0, .9], ["aranha", {}, 4.2, .6], ["tatu", {}, 2.4, .3], ["cabra", {}, 3.8, .7], ["caranguejo", {"ameaca": 1.0, "lado": 1}, 2.6, .3], ["mariposa", {"chao": false}, 2.2, .2, 1.0], ["coruja", {}, 2.4, .45], ["lobo", {"raiva": 5.0, "golpe": "mordida", "golpeT": .35}, 3.8, .7], ["cipo", {"desperto": 1}, 4.6, 1.1],
	["ra", {"canta": 9.0}, 2.2, .3], ["salamandra", {}, 2.6, .25], ["eremita", {}, 2.4, .4], ["morcego", {"chao": false}, 2.6, .3, 1.0], ["sanguessuga", {"nadando": true, "golpe": "bote", "golpeT": .6}, 2.4, .3, .3], ["golem", {"dorme": false, "golpe": "pancada", "golpeT": 1.0}, 6.4, 1.4], ["serpente", {"golpe": "bote", "golpeT": 1.0}, 8.0, 1.6, .2],
]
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
		if c is CanvasItem and c != cena.tela: c.visible = false
	J.estado = "jogo"
	J.t = .16
	DirAccess.make_dir_recursive_absolute("res://saida/vida")
	var so := OS.get_cmdline_user_args()
	var casa: Vector3 = J.j.p
	var t := 20.0
	for q in CENAS:
		if so and not q[0] in so: continue
		var chao := casa + Vector3(4, 0, 4)
		for y in range(int(casa.y) + 12, int(casa.y) - 20, -1):
			if Vida.solido(floori(chao.x), y - 1, floori(chao.z)):
				chao.y = y
				break
		J.mobs = []
		var m := Vida.criarMob(q[0], chao + Vector3(0, q[4] if q.size() > 4 else 0.0, 0))
		m.merge({"chao": true, "yaw": 0.0, "espera": 0.0}, true)
		m.merge(q[1], true)
		if q[0] == "serpente": m.trilha = range(50).map(func(i): return m.p + Vector3(sin(i * .12) * 1.2, 0, i * .25))
		var alvo: Vector3 = m.p + Vector3(0, q[3], 0)
		var cam: Camera3D = cena.tela.camera
		cam.fov = 46
		cam.look_at_from_position(alvo + Vector3(-.62, .28, -.78).normalized() * q[2], alvo)
		J.j.p = cam.global_position - Vector3(0, 1.6, 0)
		for i in 40:
			t += 1 / 30.0
			Laco.tempo = t
			RenderingServer.global_shader_parameter_set("uTempo", t)
			if m.anda and i: m.p += Vector3(0, 0, -m.anda / 30.0) * 0.0 # o lugar fica; só a pose anda
			VidaDesenho.desenhar(t)
			Desenho.fim_do_quadro()
			Ar.fecha(1 / 30.0)
			await process_frame
		root.get_texture().get_image().save_png("res://saida/vida/%s.png" % (q[5] if q.size() > 5 else q[0]))
		print("foto ", q[0])
	Frentes.lista.clear()
	Vida.solta()
	J.mobs = []
	quit()
