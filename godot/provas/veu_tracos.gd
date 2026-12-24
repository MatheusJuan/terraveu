extends SceneTree
# O lado do Godot de "veu-lado.mjs tracos": as mesmas criaturas, no mesmo instante, com o corpo e o traço de verdade, sobre um chão liso.
var tela := Tela.new()
func _init() -> void: _roda.call_deferred()
func _roda() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0].trim_prefix("--roteiro=")))
	root.size = Vector2i(r.janela[0], r.janela[1])
	tela.escala = 1.0
	root.add_child(tela)
	tela.sol.directional_shadow_max_distance = 112
	RenderingServer.directional_shadow_atlas_set_size(1536, false)
	tela.mundo.add_child(MagiasDesenho.new())
	Blocos.carregar()
	Laco.frentes = ["Magias", "Vida", "Inimigos"]
	Laco.liga()
	J.m = Mundo.new()
	var b := PackedByteArray()
	b.resize(36864)
	for i in 25600: b[i] = Blocos.num.areia
	for x in range(-3, 3):
		for z in range(-3, 3):
			var q := J.m.entrar(x, z, b, 99) as Mundo.Chunk
			for k in 3:
				var l := PackedByteArray()
				l.resize(36864)
				l.fill([9, 0, 7][k])
				q.l[k] = l
	J.j = Base.novoJogador(Vector3(0, 100, 30))
	for c in r.cenas:
		J.mobs = []
		for i in c.quem.size():
			var q: Dictionary = c.quem[i]
			var m := Vida.criarMob(q.t, _v(q.p))
			for k in ["yaw", "fz", "fzT", "vida", "parte"]: if q.has(k): m[k] = int(q[k]) if k == "parte" else q[k]
			m.merge({"alvoYaw": q.yaw, "fase": i * 1.7 + .4, "chao": true}, true)
			for k in ["cai", "de"]: if q.has(k): m[k] = _v(q[k])
		for i in c.quem.size():
			var q: Dictionary = c.quem[i]
			if q.has("fios"): J.mobs[i].fios = q.fios.map(func(f): return {"a": J.mobs[int(f[0])], "k": f[1]})
			if q.has("fio"): J.mobs[i].fio = {"de": J.mobs[int(q.fio)], "d": J.mobs[i].d}
		tela.camera.position = _v(c.p)
		tela.camera.rotation = Vector3(c.olhar, c.giro, 0)
		tela.camera.fov = 74
		for i in 90:
			var t: float = c.tempo - (89 - i) / 60.0
			RenderingServer.global_shader_parameter_set("uTempo", t)
			Desenho.peca(Transform3D(Basis.from_scale(Vector3(24, .2, 24)), Vector3(0, 99.9, 0)), Vector3(.32, .32, .34), Vector3(9, 0, 7), {"redondo": 0.0})
			Magias.desenhar(t)
			Inimigos.desenhar(t)
			Desenho.fim_do_quadro()
			tela.ceu.aplicar(c.hora, .0043)
			tela.ceu.u.uMgN = Magias.MG_luzN # as luzes de magia, como em Ar.fecha()
			for k in 5:
				tela.ceu.u["uMgP%d" % k] = Magias.MG_luzP[k]
				tela.ceu.u["uMgC%d" % k] = Magias.MG_luzC[k]
			tela.ceu.publica()
			tela.exposicao = 1.05 + tela.ceu.noite * .85
			tela.atualizar(0, tela.exposicao)
			if i > 55: await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		print("foto %s: %d anéis, %d fios, %d grãos, %d luzes" % [c.nome, Magias.nAnel, Magias.nFio, Magias.nGrao, Magias.MG_luzN])
	await process_frame
	tela.free()
	Fecho.soltar()
	Malhas.materiais.clear()
	Texturas.soltar()
	quit()
func _v(l: Array) -> Vector3: return Vector3(l[0], l[1], l[2])
