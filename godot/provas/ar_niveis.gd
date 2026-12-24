extends SceneTree
# A cena da alfa num nível de qualidade, com a distância dele: abre, fotografa as cenas do roteiro sem a mão e sem a HUD, mede e fecha. Quem chama é godot/ar/lado.mjs.
var alfa: Control
func _init() -> void: _roda.call_deferred()
func _roda() -> void:
	var op := {}
	for a in OS.get_cmdline_user_args():
		var p := a.trim_prefix("--").split("=", true, 1)
		op[p[0]] = p[1] if p.size() > 1 else "1"
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(op.roteiro))
	alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	for i in 4000:
		await process_frame
		if J.pronto and J.j: break
	root.size = Vector2i(r.janela[0], r.janela[1])
	var tela: Tela = alfa.tela
	print("nível %s: %d chunks à vista, sombra das plantas %s" % [J.OP.qual, alfa.terreno.dist, _sombra()])
	for c in r.cenas:
		if not c.has("alfa") or c.qual != op.qualidade: continue
		alfa.set_process(false)
		tela._escala_cheia = 0.0 # sem resolução dinâmica: a foto do jogo também sai inteira
		tela.escala = 1.0
		tela.ajustar()
		J.estado = "foto"
		J.criativo = true
		J.j.p = Vector3(c.pe[0], c.pe[1], c.pe[2])
		J.j.v = Vector3.ZERO
		J.j.yaw = c.giro
		J.j.pit = c.olhar
		J.j.ritmo = 0.0
		J.j.anda = 0.0
		J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
		J.tela = {"t": "troca"} # como no jogo: durante uma troca a mão não é desenhada
		for n in alfa.get_children(): if (n is CanvasItem or n is CanvasLayer) and n != tela: n.visible = false
		for i in 6000:
			alfa.terreno.atualizar(J.j.p)
			await process_frame
			if alfa.terreno.cheio and i > 20: break
		if not alfa.terreno.cheio: print("FALHOU terreno incompleto em ", c.nome)
		Clima.molha = 0.0
		Laco.tempo = c.tempo - 6
		for i in 60:
			for k in ["mobs", "peixes", "solto", "proj", "quedas", "raios", "barcos", "rebanho", "part"]: (J as Script).get(k).clear()
			J.aveC = null
			J.t = c.hora
			Laco.quadro(.1)
			alfa.terreno.atualizar(J.j.p)
			await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		print("foto ", c.nome)
	# Jogando de verdade, na janela e na escala do nível.
	J.tela = null
	J.estado = "jogo"
	root.size = Vector2i(1280, 720)
	tela.qualidade(J.OP.qual, J.OP.dist)
	tela._escala_cheia = 0.0
	alfa.set_process(true)
	var l := []
	var antes := 0
	for i in 200:
		await process_frame
		var t := Time.get_ticks_usec()
		if i > 60: l.append((t - antes) / 1000.0)
		antes = t
	l.sort()
	print("nível %s em jogo, 1280 × 720: mediana %.1f ms, 5%% piores %.1f ms; %.0f MB de vídeo; faltas: %s" % [J.OP.qual, l[l.size() / 2], l[int(l.size() * .95)], RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0, Falta.vistas.keys()])
	if op.has("custo"):
		var t2 := {true: [], false: []}
		for volta in 8:
			var liga := volta % 2 == 0
			for q in alfa.terreno.mundo.c.values(): if q.no: for n in ["planta", "arv", "arvL"]: q.no.get_node(n).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if liga else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			for i in 70:
				await process_frame
				var t := Time.get_ticks_usec()
				if i > 15: t2[liga].append((t - antes) / 1000.0)
				antes = t
		for k in t2: t2[k].sort()
		print("custo da sombra das plantas na %s: com %.2f ms, sem %.2f ms (medianas de %d quadros)" % [J.OP.qual, t2[true][t2[true].size() / 2], t2[false][t2[false].size() / 2], t2[true].size()])
	alfa.queue_free()
	await process_frame
	await process_frame
	Fecho.soltar()
	quit()

func _sombra() -> bool:
	for q in alfa.terreno.mundo.c.values(): if q.no: return q.no.get_node("arv").cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return false
