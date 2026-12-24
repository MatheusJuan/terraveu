extends Node
# Conduz a POC para fotos e medidas iguais às do jogo. O roteiro é um JSON: { saida, fotos: [...], ritmo: [...] }.
# Cada cena: { nome, p: [x, y, z] do pé, giro, olhar, hora, tempo, campo?, camera?: { p, giro, olhar }, bichos?: [{ tipo, p, giro, clipe, t }] }.

var jogo
var trava := 0.0

func _ready() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(jogo.op.bancada))
	DirAccess.make_dir_recursive_absolute(r.saida)
	trava = r.get("trava", 0.0) if r.get("trava") else 0.0
	if r.has("janela"): get_window().size = Vector2i(r.janela[0], r.janela[1])
	jogo.parado = true
	jogo.hora = .2
	await jogo.terreno.pronto
	var saida := {"placa": RenderingServer.get_video_adapter_name(), "motor": RenderingServer.get_current_rendering_method() + " / " + RenderingServer.get_current_rendering_driver_name(), "pronto_ms": Time.get_ticks_msec(), "ritmo": {}}
	jogo._hud.visible = false
	jogo.estado = "pausa"
	for c in r.get("fotos", []):
		await _ir(c)
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		print("foto ", c.nome)
	for c in r.get("ritmo", []):
		await _ir(c)
		saida.ritmo[c.nome] = await _mede(int(r.get("quadros", 600)))
		print(c.nome, " ", JSON.stringify(saida.ritmo[c.nome]))
	saida.memoria_mb = OS.get_static_memory_usage() / 1048576.0
	saida.video_mb = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0
	saida.medidas = jogo.terreno.medidas
	var f := FileAccess.open(r.saida + "/medidas.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(saida, "\t"))
	f.close()
	print("bancada: feita")
	if r.get("espera"): await get_tree().create_timer(r.espera).timeout
	get_tree().quit()

func _ir(c: Dictionary) -> void:
	var j: Jogador = jogo.j
	for b in jogo.bichos: b.queue_free()
	jogo.bichos.clear()
	j.corpo.p = Vector3(c.p[0], c.p[1], c.p[2])
	j.giro = c.giro
	j.olhar = c.olhar
	j.vista = int(c.get("vista", 0))
	j.ritmo = 0
	jogo.hora = c.hora
	var cam: Camera3D = jogo.tela.camera
	for i in 3000:
		j._y = INF
		j._fov = c.get("campo", 74.0)
		j.camera(1.0, jogo.terreno.mundo, cam, c.get("campo", 74.0))
		if c.has("camera"):
			cam.position = Vector3(c.camera.p[0], c.camera.p[1], c.camera.p[2])
			cam.rotation = Vector3(c.camera.olhar, c.camera.giro, 0)
		if i == 0 and jogo.terreno.cheio: jogo.terreno.cheio = false
		await get_tree().process_frame
		if jogo.terreno.cheio and i > 12: break
	if c.has("blocos") and not has_meta("blocos"):
		set_meta("blocos", true)
		for b in c.blocos:
			for x in range(int(b.de[0]), int(b.ate[0]) + 1):
				for y in range(int(b.de[1]), int(b.ate[1]) + 1):
					for z in range(int(b.de[2]), int(b.ate[2]) + 1): jogo.terreno.por(x, y, z, Blocos.num[b.k])
		for i in 90: await get_tree().process_frame
		j.ceu = 1
	for b in c.get("bichos", []):
		var q: Criatura = jogo.criar(b.tipo, Vector3(b.p[0], b.p[1], b.p[2]))
		q.position = Vector3(b.p[0], b.p[1], b.p[2])
		q.fixo = true
		q.rotation.y = b.giro
		q.anim.play(b.clipe, 0)
		q.anim.seek(b.t, true)
		if c.get("para", true): q.anim.pause()
		q._luz = 0
		q.passo(.01, jogo.terreno.mundo, j.corpo.p)
	for i in 4:
		jogo.tempo = c.tempo
		jogo.tela.exposicao = 1.05 * j.ceu + 1.9 * (1 - j.ceu) + jogo.tela.ceu.noite * .85 * j.ceu
		await get_tree().process_frame

func _mede(n: int) -> Dictionary:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = int(trava) # 0: sem trava
	var l := PackedFloat32Array()
	for i in 30: await get_tree().process_frame
	var ant := Time.get_ticks_usec()
	for i in n:
		await get_tree().process_frame
		var t := Time.get_ticks_usec()
		l.append((t - ant) / 1000.0)
		ant = t
	var soma := 0.0
	for v in l: soma += v
	l.sort()
	return {"quadros": n, "fps": 1000.0 * n / soma, "media": soma / n, "p50": l[n / 2], "p95": l[int(n * .95)], "p99": l[int(n * .99)], "pior": l[n - 1]}
