extends SceneTree
# O lado do Godot de godot/corpo/golpe-lado.mjs: os mesmos golpes, na mesma câmera e luz.
class Chao:
	func pegar(_x, y, _z) -> int: return Blocos.num.areia if y < 100 else 0
	func luz(_x, _y, _z, k: int) -> int: return [15, 0, 0][k]
	func chunk(_x, _z): return null
func _init() -> void: _roda.call_deferred()
func _roda() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0].trim_prefix("--roteiro=")))
	var tela := Tela.new()
	tela.escala = 1.0
	root.add_child(tela)
	await process_frame
	Blocos.carregar()
	Partes.cam = tela.camera
	Partes.carregar()
	tela.volume = false
	J.m = Chao.new()
	var luz := Vector3(15, 0, 0)
	for c in r.cenas:
		J.j = Base.novoJogador([0, 100, 0])
		J.j.merge({"yaw": 0.0, "pit": -.05, "chao": true, "anda": 0.0, "ritmo": 0.0}, true)
		J.j.inv[0] = Itens.novo(c.k) if c.k else null
		J.j.sel = 0
		J.estado = "jogo"
		J.vista = int(c.vista)
		J.troca = 1.0
		J.modo = c.ferr if c.get("ferr") else "pic"
		Gente.usarAparencia()
		Gente.EU.erase("_e")
		Gente.EU.semente = 0
		tela.camera.fov = 74
		tela.camera.position = Jogador_.olho()
		tela.camera.rotation = Vector3(-.05, 0, 0)
		if J.vista: Corpo_.cameraTerceira(tela.camera, J.vista)
		tela.camera.force_update_transform()
		for i in 90:
			var t := 5 - (89 - i) / 60.0
			var q: float = c.get("p", 0) * c.get("dur", 0) - (89 - i) / 60.0
			J.atq = {"p": q / c.dur, "antes": c.antes, "fim": c.fim, "tipo": c.tipo} if c.get("tipo") and q >= 0 else null
			J.golpe = maxf(.02, 1 - q * 3.3) if J.atq else 0.0
			Laco.tempo = t
			RenderingServer.global_shader_parameter_set("uTempo", t)
			Partes.novo_quadro = true
			Desenho.peca(Mat.monta(0, 99.9, 0, 0, 0, 0, 24, .2, 24), Vector3(.32, .32, .34), luz, {"redondo": 0})
			var n := 0
			for k in c.get("chao", []):
				Corpo_.pecaItem(k, Mat.monta(n * .9 - .45, 101, -1.6, .3, .6, 0, .8, .8, .8), luz)
				n += 1
			if not n:
				if J.vista: Corpo_.desenharViajante(t, Jogador_.mao(), 1 / 60.0)
				else: Maos.desenharMaos(t, Jogador_.mao())
			Desenho.fim_do_quadro()
			if i < 80: continue
			tela.ceu.conta(c.hora, .0043)
			tela.ceu.u.merge({"uMao": 0.0, "uMaoP": tela.camera.position, "uMgN": 0}, true)
			tela.ceu.publica()
			tela.exposicao = 1.05 + tela.ceu.noite * .85
			tela.atualizar(0, tela.exposicao)
			await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		print("foto ", c.nome)
	Partes.soltar()
	tela.queue_free()
	await process_frame
	Texturas.soltar()
	Fecho.soltar()
	quit()
