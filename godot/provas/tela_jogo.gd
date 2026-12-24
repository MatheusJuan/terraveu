extends Node
# Percurso pelas telas dentro da cena de verdade, com foto de cada passo.  Roda com a cena:  node godot/ferramentas/telas-jogo.mjs [passos]
# Entra na cena principal como filho e aperta as mesmas teclas e botões de quem joga.
var pasta := "res://gerado/provas/tela/jogo/"
var tempos := []
func _ready() -> void: _vai.call_deferred()
func foto(n: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(pasta + n + ".png")
	print("foto ", n, " · estado ", J.estado, " · ", Engine.get_frames_per_second(), " fps")
func quadros(n: int) -> void: for i in n: await get_tree().process_frame
func tecla(k: Key, segura := false) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.keycode = k
	e.pressed = true
	Input.parse_input_event(e)
	if segura: return
	await get_tree().process_frame
	solta(k)
func solta(k: Key) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.keycode = k
	Input.parse_input_event(e)
func clica(s: String) -> void:
	var p := Tela_.pagina
	var e := p.q(s)
	if not e or Pagina._some(e):
		print("NÃO ACHEI ", s)
		return
	p._mostra(e) # rola até aparecer, como quem usa a roda do mouse
	var r := p.retangulo(e)
	for a in [true, false]:
		var m := InputEventMouseButton.new()
		m.button_index = MOUSE_BUTTON_LEFT
		m.pressed = a
		m.position = r.get_center()
		m.global_position = m.position
		Input.parse_input_event(m)
		await get_tree().process_frame
func mede(n: String, f: Callable) -> void:
	var t := Time.get_ticks_usec()
	f.call()
	Tela_.pagina.atualizar()
	print("%s abriu em %.0f ms" % [n, (Time.get_ticks_usec() - t) / 1000.0])
	Tela_.fecharTela()
	Tela_.pagina.atualizar()
func _vai() -> void:
	DirAccess.make_dir_recursive_absolute(pasta)
	for i in 400:
		await get_tree().process_frame
		if not CenaMenu.falta and not CenaMenu.c.is_empty(): break
	await quadros(30)
	await foto("01-menu")
	await clica("#inicio [data-ir=opcoes]")
	await quadros(20)
	await foto("02-opcoes")
	await clica("#opcoes [data-faz=voltar]")
	await quadros(5)
	await clica("#inicio [data-ir=personagem]")
	await quadros(60)
	await foto("02b-personagem")
	await clica("#aparencia [value=Brasa]")
	await quadros(10)
	await foto("02c-personagem-brasa")
	await clica("#personagem [data-ir=inicio]")
	await quadros(5)
	await clica("#inicio [data-ir=mundos]")
	await quadros(5)
	await clica("#mundos [data-ir=novo]")
	await quadros(20)
	await foto("03-novo")
	await clica("#novo form .forte")
	await quadros(10)
	await foto("04-carga")
	for i in 1500:
		await get_tree().process_frame
		if J.pronto: break
	print("mundo pronto: ", J.pronto, " estado ", J.estado)
	await quadros(60)
	await foto("05-abertura")
	await clica("#acordar")
	await quadros(90)
	await foto("06-jogo")
	J.recarga = 0.0
	Jogador_.atacar()
	await quadros(9)
	await foto("06b-recarga")
	print("  %s  arco da recarga no jogo: %s" % ["certo" if not Pagina._some(Tela_.S("#recarga")) else "ERRO ", Tela_.S("#recarga").linha.get("--p")])
	for k in [["tabua", 32], ["pedra", 40], ["carvao", 12], ["ferro_bruto", 5], ["lanterna", 3], ["carne_assada", 4]]: Itens.guardar(J.j.inv, Itens.novo(k[0], k[1]))
	var ritmo := [] # quanto dura cada quadro, antes e depois da tecla
	for i in 40:
		var t := Time.get_ticks_usec()
		if i == 30:
			var e := InputEventKey.new()
			e.physical_keycode = KEY_E
			e.keycode = KEY_E
			e.pressed = true
			Input.parse_input_event(e)
		await get_tree().process_frame
		ritmo.append((Time.get_ticks_usec() - t) / 1000.0)
	solta(KEY_E)
	print("primeira mochila do mundo: quadros de %.0f ms, o pior antes; %.0f ms, o pior com ela abrindo · %s" % [ritmo.slice(5, 30).max(), ritmo.slice(30).max(), J.estado])
	await quadros(40)
	await foto("07-mochila")
	await clica("#tela [data-aba=talentos]")
	await quadros(20)
	await foto("08-talentos")
	await tecla(KEY_E)
	await quadros(10)
	await tecla(KEY_M)
	await quadros(40)
	await foto("09-mapa")
	await tecla(KEY_J)
	await quadros(40)
	await foto("10-diario")
	await tecla(KEY_ESCAPE)
	await quadros(10)
	await tecla(KEY_F2)
	await quadros(40)
	await foto("13-fotografia")
	await clica("#fpainel [data-v=veu]")
	await clica("#fpainel [data-g=barras] [data-v='2.39']")
	await quadros(20)
	await foto("14-fotografia-veu")
	await clica("#fpainel [data-v=normal]")
	var claro := func() -> float:
		await quadros(40)
		var i: Image = Tela_.alfa.tela.texture.get_image()
		i.resize(1, 1, Image.INTERPOLATE_TRILINEAR)
		return i.get_pixel(0, 0).get_luminance()
	var l0: float = await claro.call()
	Foto._poe("fa-bloom", .5)
	var l1: float = await claro.call()
	Foto._poe("fa-bloom", 1)
	Foto.alvo.ev = -1.0
	var l2: float = await claro.call()
	Foto.alvo.ev = 0.0
	print("  %s  bloom pela metade escurece e exposição -1 também: %.3f, %.3f, %.3f" % ["certo" if l1 < l0 * .9 and l2 < l0 * .9 else "ERRO ", l0, l1, l2])
	# Desfoque: foco no personagem, abertura toda. O ponto clicado nele tem de dar a mesma distância.
	await clica("#fpainel [data-f=nopers]")
	var ate: float = pow(10, Foto.alvo.foc)
	Foto.alvo.abr = 1.0
	await quadros(60)
	var ms := []
	for i in 30:
		var t := Time.get_ticks_usec()
		await get_tree().process_frame
		ms.append((Time.get_ticks_usec() - t) / 1000.0)
	ms.sort()
	await foto("14b-desfoque")
	var cam := Partes.camera()
	var alvo_: Vector2 = cam.unproject_position(Vector3(J.j.p[0], J.j.p[1] + 1.1, J.j.p[2])) / cam.get_viewport().get_visible_rect().size * Vector2(Css.vw, Css.vh)
	Foto.focarEm(alvo_.x, alvo_.y)
	print("  %s  foco: personagem a %.2f m; clicando nele, %.2f m; quadro com desfoque: %.0f ms" % ["certo" if absf(pow(10, Foto.alvo.foc) - ate) < .8 else "ERRO ", ate, pow(10, Foto.alvo.foc), ms[15]])
	Foto.alvo.abr = 0.0
	await quadros(40)
	Foto.pasta = pasta + "salvas"
	await tecla(KEY_G)
	var qps := []
	for i in 90:
		var t := Time.get_ticks_usec()
		await get_tree().process_frame
		qps.append((Time.get_ticks_usec() - t) / 1000.0)
	var g := Foto.grav
	qps.sort()
	await tecla(KEY_G)
	for i in 300:
		await get_tree().process_frame
		if g.pronto: break
	print("  %s  vídeo: %d quadros em %s, %.1f MB; quadro do jogo gravando: meio %.0f ms, pior %.0f ms" % ["certo" if g.pronto and g.quadros > 20 else "ERRO ", g.quadros, g.arquivo.get_file(), FileAccess.open(g.arquivo, FileAccess.READ).get_length() / 1e6, qps[45], qps[-1]])
	Gravador.teto = 2000000
	Foto.gravar()
	g = Foto.grav
	for i in 400:
		await get_tree().process_frame
		if not Foto.grav and g.pronto: break
	Gravador.teto = 1900000000
	var tem := FileAccess.open(g.arquivo, FileAccess.READ).get_length() / 1e6
	print("  %s  vídeo para sozinho no teto de 2 MB: %s com %.1f MB" % ["certo" if not Foto.grav and g.pronto and tem < 6 else "ERRO ", g.arquivo.get_file(), tem])
	Foto.res = 2
	await clica("#fpainel [data-g=hora] [data-v='.48']")
	await clica("#fpainel [data-f=nopers]")
	await quadros(30)
	await Foto.foto()
	print("foto em arquivo: ", DirAccess.get_files_at(Foto.pasta))
	await tecla(KEY_F2)
	await quadros(5)
	await tecla(KEY_TAB, true)
	await quadros(20)
	await foto("11-roda")
	solta(KEY_TAB)
	await quadros(10)
	await tecla(KEY_ESCAPE)
	await quadros(20)
	await foto("12-pausa")
	Tela_.estado("jogo")
	for i in 2:
		mede("mochila", func(): Tela_.abrirTela("mao"))
		mede("diário", func(): Tela_.abrirTela("diario"))
	var soma := {"hud": 0, "bussola": 0, "minimapa": 0, "pagina": 0}
	for i in 60:
		J.j.yaw += .03
		var t := Time.get_ticks_usec()
		Tela_.hud()
		soma.hud += Time.get_ticks_usec() - t
		t = Time.get_ticks_usec()
		Tela_.bussola()
		soma.bussola += Time.get_ticks_usec() - t
		t = Time.get_ticks_usec()
		Tela_.minimapa()
		soma.minimapa += Time.get_ticks_usec() - t
		t = Time.get_ticks_usec()
		Tela_.pagina.atualizar()
		soma.pagina += Time.get_ticks_usec() - t
	for k in soma: print("%s: %.2f ms por quadro" % [k, soma[k] / 60000.0])
	print("FALTAS: ", ", ".join(Falta.vistas.keys()))
	Foto.entrar()
	await quadros(10)
	Foto.gravar()
	await quadros(40)
	print("sai no meio da gravação: ", Foto.grav.arquivo) # o arquivo tem de abrir depois: confira com ffprobe
	get_tree().quit()
