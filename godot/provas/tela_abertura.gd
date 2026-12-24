extends "res://provas/tela_jogo.gd"
# Abertura inteira, sem atalho de teste; teclado nos menus; morte; volta ao menu; som medido em cada barramento, com a saída geral muda.
func pico(b: String, seg := .6) -> float:
	var i := AudioServer.get_bus_index(b)
	var m := -200.0
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < seg * 1000:
		await get_tree().process_frame
		m = maxf(m, AudioServer.get_bus_peak_volume_left_db(i, 0))
	return snappedf(m, .1)
func diz(certo: bool, o: String) -> void: print("  certo  " if certo else "  ERRO   ", o)
func _vai() -> void:
	pasta = "res://gerado/provas/tela/abertura/"
	DirAccess.make_dir_recursive_absolute(pasta)
	var p := Tela_.pagina
	await quadros(20)
	diz(p.q("#estudio") != null, "logo da desenvolvedora no começo")
	await foto("1-estudio")
	await tecla(KEY_SPACE)
	for i in 60:
		await get_tree().process_frame
		if not p.q("#estudio"): break
	diz(p.q("#estudio") == null, "tecla pula o logo")
	diz(p.q("#carregando") != null, "carregamento atrás dele")
	await foto("2-carregando")
	for i in 600:
		await get_tree().process_frame
		if p.q("#carregando") and p.q("#carregando").tem("fora"): break
	await quadros(8)
	await foto("3-logo-no-caminho")
	for i in 200:
		await get_tree().process_frame
		if not p.q("#carregando"): break
	await quadros(3) # o estilo do logo é refeito no quadro seguinte
	diz(p.q("#carregando") == null and p.q("#logo").cs.get("visibility", "visible") == "visible", "logo pousou e o menu ficou")
	await foto("4-menu")
	print("  tema do menu: ", await pico("Musica", 1.5), " dB")
	# Teclado: Tab até Opções, Enter abre, Tab até a barra, seta muda.
	for i in 12:
		await tecla(KEY_TAB)
		if p.focado and p.focado.dado("ir") == "opcoes": break
	diz(p.focado and p.focado.dado("ir") == "opcoes" and p.focado.foco, "Tab chega a Opções, com contorno")
	await foto("5-foco")
	await tecla(KEY_ENTER)
	await quadros(3)
	diz(not p.q("#opcoes").oculto, "Enter abre Opções")
	for i in 30:
		await tecla(KEY_TAB)
		if p.focado and p.focado.dado("op") == "fov": break
	var antes: int = J.OP.fov
	await tecla(KEY_RIGHT)
	diz(J.OP.fov == antes + 1, "seta muda o campo de visão: %d → %d" % [antes, J.OP.fov])
	Tela_.mostrar("inicio")
	Salvar.criarMundo("Prova", "100", 1)
	for i in 1500:
		await get_tree().process_frame
		if J.pronto: break
	await quadros(90)
	diz(p.q("#carga").oculto, "carga saiu da frente")
	for n in ["pegar", "trovao", "_pedra1", "golpe_pic"]:
		Som.efeito(n)
		var d: float = await pico("Efeitos", .4)
		diz(d > -50, "efeito %s: %.1f dB" % [n, d])
	Som.tom(300, 500, .2, .3, "triangle")
	diz(await pico("Efeitos", .5) > -50, "Som.tom")
	print("  música no jogo: ", await pico("Musica", 3), " dB · faixa ", Som._faixa, " · ambiente: ", await pico("Ambiente", 1), " dB · brisa: ", await pico("Brisa", 1), " dB em ", roundi(Som._filtros.Brisa.cutoff_hz), " Hz")
	Tela_.abrirTela("mao")
	await quadros(5)
	await clica("#busca")
	for c in "tocha": # texto digitado de verdade
		var e := InputEventKey.new()
		e.unicode = c.unicode_at(0)
		e.keycode = c.to_upper().unicode_at(0) as Key
		e.physical_keycode = e.keycode
		e.pressed = true
		Input.parse_input_event(e)
		await get_tree().process_frame
	await quadros(2)
	diz(Tela_.busca == "tocha" and J.estado == "tela", "digitar na busca não fecha a tela: \"%s\"" % Tela_.busca)
	await foto("6-busca")
	Tela_.fecharTela()
	J.cont["1,1,1"] = {"t": "placa", "texto": ""}
	Tela_.abrirTela("placa", "1,1,1")
	await quadros(5)
	for c in "mina":
		var e := InputEventKey.new()
		e.unicode = c.unicode_at(0)
		e.keycode = c.to_upper().unicode_at(0) as Key
		e.physical_keycode = e.keycode
		e.pressed = true
		Input.parse_input_event(e)
		await get_tree().process_frame
	await quadros(2)
	await tecla(KEY_ENTER)
	await quadros(2)
	diz(J.cont["1,1,1"].texto == "mina" and J.estado == "jogo", "placa: campo nasce com foco, Enter grava \"%s\" e fecha" % J.cont["1,1,1"].texto)
	J.cont.erase("1,1,1")
	Jogador_.morrer("caiu")
	await quadros(30)
	diz(J.estado == "morto", "morte")
	await foto("7-morte")
	await clica("#renascer")
	for i in 900:
		await get_tree().process_frame
		if J.pronto: break
	await quadros(80)
	diz(J.estado == "jogo" and J.pronto and p.q("#carga").oculto, "renasceu e a carga saiu da frente")
	J.criativo = true # viagem livre
	Oficios.viajar([int(J.j.p.x) + 400, 60, int(J.j.p.z)], 0)
	J.criativo = false
	await quadros(3)
	diz(not J.pronto and not p.q("#carga").oculto, "viagem mostra a carga")
	for i in 900:
		await get_tree().process_frame
		if J.pronto: break
	await quadros(80)
	diz(J.pronto and p.q("#carga").oculto and not J.chegada, "chegou, e a carga saiu da frente")
	var velho := func(x: int, z: int) -> Array: # como src/jogo.js lê: um bloco por vez, do alto
		for y in range(Mundo.H - 2, 0, -1):
			var id: int = J.m.pegar(x, y, z)
			if id and Blocos.TIPO[id] != 2: return [id, y]
		return [J.m.pegar(x, 1, z), 0]
	var iguais := 0
	var pontos := 0
	for k: Vector2i in J.m.c.keys().slice(0, 40):
		Cartografia.amostrar(k.x, k.y)
		var u := Marshalls.base64_to_raw(J.mapa["%d,%d" % [k.x, k.y]])
		for i in 64:
			pontos += 1
			iguais += int(velho.call(k.x * 16 + i % 8 * 2 + 1, k.y * 16 + i / 8 * 2 + 1) == [u[i], u[64 + i]])
	diz(iguais == pontos, "mapa lido direto do pedaço: %d de %d pontos iguais" % [iguais, pontos])
	Tela_.pausar()
	await quadros(3)
	await clica("#pausa [data-faz=sair]")
	await quadros(4)
	diz(J.estado == "menu" and not p.q("#veu").oculto, "saiu para o menu, com a última imagem segurando a tela")
	await foto("8-volta")
	for i in 600:
		await get_tree().process_frame
		if p.q("#veu").tem("fora"): break
	await quadros(50)
	await foto("9-menu-de-novo")
	await clica("#inicio [data-ir=mundos]")
	await quadros(5)
	diz(p.q("#lista [data-abrir]") != null, "o mundo está na lista")
	await clica("#lista [data-abrir]")
	for i in 1500:
		await get_tree().process_frame
		if J.pronto: break
	diz(J.estado == "jogo" and J.pronto, "reabriu o mundo pela lista (%s, pronto %s, carga %s)" % [J.estado, J.pronto, J.cargaV])
	await quadros(80) # a cortina da carga sai da frente
	await foto("10-reaberto")
	Tela_.pausar()
	await quadros(3)
	await clica("#pausa [data-faz=sair]")
	var vistas := {}
	for k in 8: # os cenários se revezam sozinhos: aqui a hora da troca é adiantada
		for i in 900:
			await get_tree().process_frame
			if not CenaMenu.falta and not CenaMenu.c.is_empty(): break
		await quadros(45)
		vistas[CenaMenu.c.get("nome", str(CenaMenu.c.cam))] = true
		await foto("menu-%d" % k)
		if k: # o sorteio cai sempre no vizinho, para passar pelas sete
			for s in 500:
				seed(s)
				if randi() % 6 == 0:
					seed(s)
					break
			CenaMenu.trocarCena()
		else:
			CenaMenu.t = 37.0
			await quadros(3)
			diz(not p.q("#veu").oculto and not p.q("#veu").tem("fora") and CenaMenu.falta > 0, "troca de cenário: a imagem do antigo segura a tela")
			await foto("menu-troca")
	diz(vistas.size() == 7, "%d regiões diferentes no menu" % vistas.size())
	print("FALTAS: ", ", ".join(Falta.vistas.keys()))
	get_tree().quit()
