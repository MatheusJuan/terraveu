extends SceneTree
# Fotos da jogada pela cena da alfa, com placa de vídeo e fora da tela de quem usa o computador:
#   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/na-mesa.mjs <godot_console.exe> --path <pasta godot> -s res://provas/jogador_fotos.gd -- <pasta das fotos>"
var pasta := ""
var n := 0

func _initialize() -> void:
	pasta = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(pasta)
	Salvar.pasta = "user://prova-fotos"
	AudioServer.set_bus_mute(0, true)
	roda()

func seg(s: float) -> void:
	var ate := Time.get_ticks_msec() + s * 1000
	while Time.get_ticks_msec() < ate: await process_frame

func foto(nome: String) -> void:
	await RenderingServer.frame_post_draw
	n += 1
	root.get_texture().get_image().save_png(pasta.path_join("%02d-%s.png" % [n, nome]))
	print("foto %02d-%s | jogador %s | %d fps | faltas %d" % [n, nome, J.j.p if J.j else null, Engine.get_frames_per_second(), Falta.vistas.size()])

func botao(b: MouseButton, apertado: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = b
	e.pressed = apertado
	Entrada.evento(e)

func olha(p: Vector3) -> void:
	var d := (p - Jogador_.olho()).normalized()
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = asin(d.y)

func chao(x: int, z: int) -> int:
	for y in range(Mundo.H - 2, 1, -1):
		var id: int = J.m.pegar(x, y, z)
		if Blocos.SOLIDO[id] and not Itens.blocos[id].get("folha") and not Itens.blocos[id].get("tronco"): return y + 1
	return 64

func roda() -> void:
	var cena = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Fotos", "100", 0)
	for i in 4000:
		if J.pronto: break
		await process_frame
	if J.estado != "jogo": Tela_.estado("jogo")
	J.t = .2
	for k in J.j.mod: J.j.mod[k] = 5
	J.j.fab = 3
	await seg(3)
	await foto("inicio")
	# Uma árvore de tronco inteiro perto daqui.
	var c := Vector3i(J.j.p.floor())
	var arvore = null
	for r in range(3, 46):
		for x in range(c.x - r, c.x + r + 1):
			for z in ([c.z - r, c.z + r] if absi(x - c.x) < r else range(c.z - r, c.z + r + 1)):
				if arvore or not J.m.chunk(x >> 4, z >> 4): continue
				for y in range(c.y - 8, c.y + 14):
					var b: Dictionary = Itens.blocos[J.m.pegar(x, y, z)]
					if b.k.begins_with("tronco_") or b.get("tronco"):
						arvore = Vector3i(x, y, z)
						break
		if arvore: break
	print("árvore: ", arvore)
	if arvore:
		var lado := Vector3i(arvore.x + 3, 0, arvore.z)
		J.j.p = Vector3(lado.x + .5, chao(lado.x, lado.z) + .01, lado.z + .5)
		J.j.pico = J.j.p.y
		await seg(1.5)
		olha(Vector3(arvore) + Vector3(.5, 1.5, .5))
		await seg(.3)
		botao(MOUSE_BUTTON_LEFT, true)
		await seg(.25)
		await foto("minerando")
		for i in 600:
			if J.quedas: break
			await process_frame
		botao(MOUSE_BUTTON_LEFT, false)
		J.j.pit = .35
		await seg(.75)
		await foto("arvore-tombando")
		await seg(1.2)
		J.j.pit = -.2
		await seg(.2)
		await foto("madeira-no-chao")
	# Baú: coloca, abre e fotografa a tampa e a tela.
	J.j.inv[1] = Itens.novo("bau", 1)
	J.j.sel = 1
	J.j.pit = -.75
	for i in 16:
		await seg(.05)
		if J.alvo and J.alvo.n.y == 1 and Itens.blocos[J.alvo.id].tipo == 1: break
		J.j.yaw += TAU / 16
	botao(MOUSE_BUTTON_RIGHT, true)
	botao(MOUSE_BUTTON_RIGHT, false)
	await seg(.5)
	J.j.sel = 0
	for k in J.cont: if J.cont[k].t == "bau": J.cont[k].slots[3] = Itens.novo("prisma", 7)
	botao(MOUSE_BUTTON_RIGHT, true)
	botao(MOUSE_BUTTON_RIGHT, false)
	await seg(.2)
	await foto("bau-abrindo")
	await seg(.6)
	await foto("tela-do-bau")
	print("tela: ", J.tela, " bau: ", J.bau != null)
	if J.tela: Tela_.fecharTela()
	await seg(.6)
	# Laser.
	J.j.fixo = "las"
	J.j.pit = -.05
	J.j.bat = 100
	await seg(.2)
	botao(MOUSE_BUTTON_LEFT, true) # o raio vive 0,09 s: a foto é do primeiro quadro
	await foto("laser")
	botao(MOUSE_BUTTON_LEFT, false)
	J.j.fixo = null
	# Jetpack em terceira pessoa.
	Corpo_.trocarVista()
	Jogador_.ligarJato()
	J.tecla.Space = true
	await seg(.8)
	await foto("jetpack")
	J.tecla.Space = false
	J.j.jato = false
	Corpo_.trocarVista()
	Corpo_.trocarVista()
	await seg(2)
	for q in [["tabua", 40], ["pic_ferro", 1], ["elmo_ferro", 1], ["pao", 5], ["lanterna", 9]]: Itens.guardar(J.j.inv, Itens.novo(q[0], q[1]))
	Tela_.abrirTela("mao")
	await seg(.6)
	await foto("mochila")
	Tela_.fecharTela()
	await seg(.3)
	J.j.fogo = 4.0
	J.j.vida = 9.0
	await seg(.4)
	await foto("fogo")
	J.j.fogo = 0
	J.j.inv0 = 0
	Jogador_.ferir(99, "caiu de muito alto", 0, 0, true)
	await seg(.6)
	await foto("morte")
	Jogador_.renascer()
	for i in 2000:
		if J.pronto: break
		await process_frame
	await seg(1.5)
	await foto("renasceu")
	print("faltas: ", ", ".join(Falta.vistas.keys()))
	Salvar.apagar(J.id)
	J.id = null
	cena.sair()
