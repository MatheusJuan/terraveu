extends Node
# Fotos da alfa de verdade em cenas de sol, para ferramentas/lado-sol.mjs comparar com o original: mesmo mundo, lugar, câmera, hora e qualidade.
var cena

func _ready() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(cena.op.sol))
	if r.tela: get_window().size = Vector2i(r.tela[0], r.tela[1])
	if not r.real: # real: sincronismo e resolução dinâmica como em quem joga
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
		Engine.max_fps = 60
	Salvar.criarMundo("Sol", "100", 1, true)
	while not J.pronto: await get_tree().process_frame
	J.dif = 0
	J.estado = "jogo"
	Tela_.pagina.visible = false
	var casa: Vector3 = J.j.p
	for c in r.cenas:
		J.OP.qual = c.qual
		cena.aplicar_qualidade()
		if not r.real: cena.tela._escala_cheia = 0.0 # sem resolução dinâmica: a foto é na escala da qualidade
		J.t = c.hora
		J.clima = {"chove": c.chuva > 0, "i": 1.0 if c.chuva else 0.0, "n": maxi(1, c.chuva), "t": 1e9, "fixo": true, "tipo": "chuva", "ritmo": 0.0}
		J.voa = true
		J.j.p = Vector3(c.p[0], c.p[1], c.p[2]) if c.get("p") else casa
		J.j.v = Vector3.ZERO
		J.j.yaw = c.giro
		J.j.pit = c.olhar
		var onde: Vector3 = J.j.p
		J.pronto = false
		await get_tree().process_frame
		var ate := Time.get_ticks_msec() + 60000
		while not J.pronto and Time.get_ticks_msec() < ate: await get_tree().process_frame
		ate = Time.get_ticks_msec() + int(r.assenta)
		while Time.get_ticks_msec() < ate:
			J.mobs = []
			J.j.p = onde
			J.j.v = Vector3.ZERO
			await get_tree().process_frame
		for i in int(c.get("quadros", 1)): # câmera em movimento: gira um pouco entre uma foto e outra
			if i:
				for k in 6:
					J.j.yaw += c.gira / 6.0
					J.j.p = onde
					await get_tree().process_frame
			if not r.real: await _para(c.get("tempo", r.tempo), 6, onde)
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%s%s.png" % [r.saida, c.nome, "-%d" % i if i else ""])
		var t: Tela = cena.tela
		for s in ["raios", "volume", "bloom"] if r.isola else []:
			t.sem = s
			await _para(c.get("tempo", r.tempo), 4, onde)
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%s.sem-%s.png" % [r.saida, c.nome, s])
		t.sem = ""
		print("sol: %s qual %s, janela %s, escala %.2f, imagem %s, fps %d, raios %s força %.2f, volume %s força %.2f, volume ligado %s, exposição %.2f, olho %s" % [c.nome, J.OP.qual, get_viewport().get_visible_rect().size, t.escala, t.mundo.size, Engine.get_frames_per_second(), t._fim.get_shader_parameter("raia"), t._passes.raios[1].get_shader_parameter("uTela").z if t._passes.raios[1].get_shader_parameter("uTela") else 0.0, t._fim.get_shader_parameter("uVol"), t._passes.volume[1].get_shader_parameter("uForca"), t.volume, t.exposicao, t.camera.global_position])
	J.id = null
	cena.sair()

# O vento parado no instante pedido, por tempo de o mapa do sol ser refeito com ele.
func _para(tempo: float, n: int, onde: Vector3) -> void:
	for k in n:
		Laco.tempo = tempo
		J.j.p = onde
		J.j.v = Vector3.ZERO
		await get_tree().process_frame
	Laco.tempo = tempo
