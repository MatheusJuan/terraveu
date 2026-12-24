extends Node
# Mede a alfa em jogo: simulação, HUD e criaturas ligados. O roteiro vem de ferramentas/medir-alfa.mjs, que faz o mesmo no jogo original.
var cena

func _ready() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(cena.op.bancada))
	var s := {"placa": RenderingServer.get_video_adapter_name(), "motor": RenderingServer.get_current_rendering_method(), "menu_ms": Time.get_ticks_msec(), "ritmo": {}}
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = 0
	if r.get("tela"): get_window().size = Vector2i(r.tela[0], r.tela[1])
	var t0 := Time.get_ticks_msec()
	Salvar.criarMundo("Medida", "100", 1, true)
	while not J.pronto: await get_tree().process_frame
	s.mundo_ms = Time.get_ticks_msec() - t0
	J.dif = 0
	J.estado = "jogo"
	var casa: Vector3 = J.j.p
	for c in r.cenas:
		J.mobs = []
		J.t = c.hora
		J.clima = {"chove": c.chuva > 0, "i": 1.0 if c.chuva else 0.0, "n": maxi(1, c.chuva), "t": 1e9, "fixo": true, "tipo": "chuva"}
		J.j.p = casa
		J.j.v = Vector3.ZERO
		J.j.yaw = c.giro
		J.j.pit = c.olhar
		J.voa = c.voo > 0
		for i in c.bichos.size():
			var f := Vector3(-sin(c.giro), 0, -cos(c.giro))
			Vida.criarMob(c.bichos[i], casa + f * (5 + i / 4 * 3) + f.cross(Vector3.UP) * (i % 4 - 1.5) * 2.5 + Vector3.UP)
		var ate := Time.get_ticks_msec() + 4000
		while Time.get_ticks_msec() < ate: await get_tree().process_frame
		var l := PackedFloat32Array()
		var x := casa.x
		var ant := Time.get_ticks_usec()
		var fim := ant + int(r.segundos * 1e6)
		while ant < fim:
			await get_tree().process_frame
			var t := Time.get_ticks_usec()
			l.append((t - ant) / 1000.0)
			if c.voo:
				x += c.voo * minf(.1, (t - ant) / 1e6)
				J.j.p = Vector3(x, 100, casa.z)
				J.j.v = Vector3.ZERO
			ant = t
		if r.fotos:
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		var n := l.size()
		var soma := 0.0
		for v in l: soma += v
		l.sort()
		s.ritmo[c.nome] = {"quadros": n, "fps": 1000.0 * n / soma, "p50": l[n / 2], "p95": l[int(n * .95)], "p99": l[int(n * .99)], "pior": l[n - 1], "criaturas": J.mobs.size(), "x": J.j.p.x}
	s.video_mb = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0
	var f := FileAccess.open(r.saida + "/medidas.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(s, "\t"))
	f.close()
	print("bancada: feita")
	await get_tree().create_timer(r.espera).timeout # tempo de medir a memória por fora
	J.id = null
	cena.sair()
