extends Node
# Mede a alfa em jogo: simulação, HUD e criaturas ligados. O roteiro vem de ferramentas/medir-alfa.mjs, que faz o mesmo no jogo original.
var cena
var _partes := {} # nome da parte → [janelas de desenho dela]
var _ultimo := {} # janela → último tempo de placa: repetido quer dizer que ela não foi desenhada neste quadro
var _script := 0.0 # ms de regras e telas do quadro, do começo dele até o motor começar a desenhar
var _comeco := 0

# Liga a medida de cada passe. As janelas que não estão nas listas (retratos, fotos) somam em "outras".
func _medir_partes() -> void:
	var t: Tela = cena.tela
	_partes = {"cena": [t.mundo], "nuvens": [t._nuvens], "raios": [t._passes.raios[0]], "luz_no_ar": [t.sol_no_mapa, t._passes.volume[0]], "bloom": [], "fim": [t._ldr], "janela": [get_window()], "outras": []}
	for n in t._passes: if n.begins_with("desce") or n.begins_with("sobe"): _partes.bloom.append(t._passes[n][0])
	var sabidas := []
	for l in _partes.values(): sabidas.append_array(l)
	for v in get_window().find_children("*", "Viewport", true, false): if not v in sabidas: _partes.outras.append(v)
	for l in _partes.values(): for v in l: RenderingServer.viewport_set_measure_render_time(v.get_viewport_rid(), true)
	get_tree().process_frame.connect(func(): _comeco = Time.get_ticks_usec())
	RenderingServer.frame_pre_draw.connect(func(): _script = (Time.get_ticks_usec() - _comeco) / 1000.0)

# Um quadro: [ms de regras, ms do processador no desenho, ms da placa, {parte: ms da placa}]
func _quadro() -> Array:
	var cpu := RenderingServer.get_frame_setup_time_cpu()
	var placa := 0.0
	var por := {}
	for n in _partes:
		var soma := 0.0
		for v in _partes[n]:
			var id: RID = v.get_viewport_rid()
			var g := RenderingServer.viewport_get_measured_render_time_gpu(id)
			if g == _ultimo.get(id): continue
			_ultimo[id] = g
			soma += g
			cpu += RenderingServer.viewport_get_measured_render_time_cpu(id)
		por[n] = soma
		placa += soma
	return [_script, cpu, placa, por]

# Tira uma parte da cena, para a diferença dizer quanto ela custa.
func _tira(o: String) -> void:
	var t: Tela = cena.tela
	t.sol.shadow_enabled = o != "sombra"
	t.escala = Tela.QUAL[J.OP.qual].escala * (.5 if o == "metade" else 1.0)
	t.ajustar()
	for m in ["terreno", "terreno_opaco", "planta"]: Malhas.materiais[m].set_shader_parameter("uRelevo", 0.0 if o == "relevo" else 1.0)
	cena.terreno._longe.visible = o != "longe"
	for q in cena.terreno.mundo.c.values():
		if not q.no: continue
		if o in ["plantas", "agua"]: for n in (["agu"] if o == "agua" else Terreno.PLANTAS): q.no.get_node(n).visible = false
		else:
			q.no.get_node("agu").visible = true
			cena.terreno._mostra(q)

static func _resumo(l: Array) -> Dictionary:
	l.sort()
	return {"media": l.reduce(func(a, b): return a + b, 0.0) / l.size(), "p50": l[l.size() / 2], "p95": l[int(l.size() * .95)], "p99": l[int(l.size() * .99)]}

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
	cena.tela._escala_cheia = 0.0 # resolução fixa, como no original medido: com a dinâmica ligada, uma queda na carga ficava para as cenas seguintes
	cena.tela.escala = Tela.QUAL[J.OP.qual].escala
	cena.tela.ajustar()
	_medir_partes()
	var casa: Vector3 = J.j.p
	for c in r.cenas:
		J.mobs = []
		J.t = c.hora
		J.clima = {"chove": c.chuva > 0, "i": 1.0 if c.chuva else 0.0, "n": maxi(1, c.chuva), "t": 1e9, "fixo": true, "tipo": "chuva"}
		var onde: Vector3 = Vector3(c.p[0], c.p[1], c.p[2]) if c.get("p") else casa
		J.j.p = onde
		J.j.v = Vector3.ZERO
		J.j.yaw = c.giro
		J.j.pit = c.olhar
		J.voa = c.voo > 0 or c.get("p") != null
		_tira(c.get("sem", ""))
		if c.get("p"): # lugar longe: espera o terreno de lá
			J.pronto = false
			await get_tree().process_frame
			var limite := Time.get_ticks_msec() + 60000
			while not J.pronto and Time.get_ticks_msec() < limite:
				J.j.p = onde
				await get_tree().process_frame
		for i in c.bichos.size():
			var f := Vector3(-sin(c.giro), 0, -cos(c.giro))
			Vida.criarMob(c.bichos[i], casa + f * (5 + i / 4 * 3) + f.cross(Vector3.UP) * (i % 4 - 1.5) * 2.5 + Vector3.UP)
		var ate := Time.get_ticks_msec() + 4000
		while Time.get_ticks_msec() < ate:
			if c.get("p"): J.j.p = onde
			await get_tree().process_frame
		var l := PackedFloat32Array()
		var regras := []
		var desenho := []
		var placa := []
		var partes := {}
		var x := casa.x
		var ant := Time.get_ticks_usec()
		var fim := ant + int(r.segundos * 1e6)
		while ant < fim:
			await get_tree().process_frame
			var t := Time.get_ticks_usec()
			l.append((t - ant) / 1000.0)
			var q := _quadro()
			regras.append(q[0])
			desenho.append(q[1])
			placa.append(q[2])
			for n in q[3]: partes[n] = partes.get(n, 0.0) + q[3][n]
			if c.get("p"):
				J.j.p = onde
				J.j.v = Vector3.ZERO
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
		s.ritmo[c.nome] = {"quadros": n, "fps": 1000.0 * n / soma, "p50": l[n / 2], "p95": l[int(n * .95)], "p99": l[int(n * .99)], "pior": l[n - 1], "criaturas": J.mobs.size(), "x": J.j.p.x,
			"escala": cena.tela.escala, "imagem": [cena.tela.mundo.size.x, cena.tela.mundo.size.y], "regras": _resumo(regras), "desenho": _resumo(desenho), "placa": _resumo(placa), "partes": partes.keys().reduce(func(d, k): d[k] = partes[k] / n; return d, {}), "chamadas": RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), "triangulos": RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)}
	s.video_mb = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0
	var f := FileAccess.open(r.saida + "/medidas.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(s, "\t"))
	f.close()
	print("bancada: feita")
	await get_tree().create_timer(r.espera).timeout # tempo de medir a memória por fora
	J.id = null
	cena.sair()
