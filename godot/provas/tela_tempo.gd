extends SceneTree
# Quanto custa abrir cada tela e cada mudança pequena, sem janela: o menor de seis medidas.   node godot/ferramentas/vez.mjs leve provas/tela_tempo.gd
func _init() -> void: _v.call_deferred()
func _v() -> void:
	var f = load("res://provas/tela_funcoes.gd")
	Salvar.pasta = "user://prova-tempo"
	Blocos.carregar()
	Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
	var no := Node.new()
	root.add_child(no)
	Tela_.monta(no)
	var p := Tela_.pagina
	p.parado = false # como no jogo: a lista comprida entra aos poucos
	p.set_anchors_preset(Control.PRESET_TOP_LEFT)
	p.size = Vector2(1280, 720)
	f._estado.call()
	Tela_.estado("jogo")
	Tela_.hud()
	p.atualizar()
	var regua := 1e9 # a mesma conta simples, para saber se a máquina está livre: perto de 20 ms, livre; 40 ou mais, ocupada
	for k in 5:
		var r0 := Time.get_ticks_usec()
		var x := 0
		for i in 1000000: x += i & 3
		regua = minf(regua, Time.get_ticks_usec() - r0)
	print("régua: um milhão de voltas em %.0f ms" % (regua / 1000))
	for q in [["mochila", func(): Tela_.abrirTela("mao")], ["bau", func(): Tela_.abrirTela("bau", "1,1,1")], ["fab", func(): Tela_.abrirTela("fab", "5,1,1")], ["mapa", func(): Tela_.abrirTela("mapa")], ["diario", func(): Tela_.abrirTela("diario")]]:
		var ini := Time.get_ticks_usec()
		q[1].call()
		p.atualizar()
		print("%-8s 1ª vez %.0f ms" % [q[0], (Time.get_ticks_usec() - ini) / 1000.0])
		for i in 60: # a lista comprida termina de entrar
			await process_frame
			Tela_._completa()
		Tela_.fecharTela()
		p.atualizar()
		var m := [1e9, 1e9, 1e9, 1e9, 1e9]
		for i in 6:
			var t := Time.get_ticks_usec()
			q[1].call()
			var a := Time.get_ticks_usec() - t
			p.atualizar()
			var tudo := Time.get_ticks_usec() - t
			m = [minf(m[0], a), minf(m[1], p.medido.estilo), minf(m[2], p.medido.traca - p.medido.pinta), minf(m[3], tudo), minf(m[4], p.medido.pinta)]
			t = Time.get_ticks_usec()
			Tela_.fecharTela()
			p.atualizar()
		print("%-8s montar %.0f  estilo %.0f  traçar %.0f  pintar %.0f  tudo %.0f ms" % [q[0], m[0] / 1000, m[1] / 1000, m[2] / 1000, m[4] / 1000, m[3] / 1000])
	Tela_.abrirTela("mao")
	p.atualizar()
	for q in [["clicar num espaço", func(i): Tela_.LISTAS.inv.call()[20] = Itens.novo("tabua", 2 + i)], ["nada mudou", func(_i): pass]]:
		var m := 1e9
		for i in 6:
			q[1].call(i)
			var t := Time.get_ticks_usec()
			Tela_.atualizarTela()
			p.atualizar()
			m = minf(m, Time.get_ticks_usec() - t)
		print("%-20s %.1f ms" % [q[0], m / 1000])
	Tela_.fecharTela()
	p.atualizar()
	for q in [["hud", Tela_.hud], ["bussola", Tela_.bussola], ["perigo", Tela_.perigo], ["pagina", p.atualizar]]:
		var m := 1e9
		for i in 12:
			J.j.yaw += .03
			if q[0] == "pagina":
				Tela_.hud()
				Tela_.bussola()
			var t := Time.get_ticks_usec()
			q[1].call()
			m = minf(m, Time.get_ticks_usec() - t)
			p.atualizar()
		print("girando, %-10s %.2f ms" % [q[0], m / 1000])
	quit()
