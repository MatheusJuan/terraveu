extends SceneTree
# Fechar sem cair: o código de saída tem de ser 0.   ... provas/tela_sai.gd -- menu | botao | mundo | troca | tom
func _init() -> void:
	(func():
		var q: String = OS.get_cmdline_user_args()[0]
		Salvar.pasta = "user://prova-sai"
		AudioServer.set_bus_mute(0, true)
		var a = load("res://cenas/alfa.tscn").instantiate()
		root.add_child(a)
		for i in 60: await process_frame
		if q == "mundo":
			Salvar.criarMundo("Sai", "100", 1)
			for i in 1500:
				await process_frame
				if J.pronto: break
			Som.tom(300, 500, .2, .3)
			Tela_.abrirTela("mao")
			for i in 20: await process_frame
			Tela_.fecharTela()
			for i in 20: await process_frame
			Tela_.pausar()
			Tela_.menuInicial()
			for i in 60: await process_frame
		if q in ["busca", "placa", "morte", "viagem"]:
			Salvar.criarMundo("Sai", "100", 1)
			for i in 1500:
				await process_frame
				if J.pronto: break
			for i in 20: await process_frame
			J.cont["1,1,1"] = {"t": "placa", "texto": ""}
			match q:
				"busca":
					Tela_.abrirTela("mao")
					for i in 5: await process_frame
					Tela_.pagina.focar(Tela_.S("#busca"))
				"placa": Tela_.abrirTela("placa", "1,1,1")
				"morte": Jogador_.morrer("caiu")
				"viagem": Oficios.viajar([400, 60, 0], 0)
			for i in 20: await process_frame
		if q == "importa":
			Menus.exportou(ProjectSettings.globalize_path("user://prova-sai/x.json"))
			Menus.importou(ProjectSettings.globalize_path("user://prova-sai/x.json"))
			for i in 5: await process_frame
		if q == "filtro":
			Tela_.pagina.raiz.juntar('<div id="pf" style="position:fixed;left:0;top:0"><img src="icone:tabua" style="width:64px;height:64px;filter:saturate(.25)"></div>')
			for i in 5: await process_frame
			Tela_.S("#pf").sair()
		if q == "troca": CenaMenu.trocarCena() # sai com o cenário ainda sendo lido
		if q == "tom": for i in 6: Som.tom(200 + i * 37, 500, .5, .1) # e com sons ainda sendo calculados
		if q != "botao" and q != "mundo": a.sair()
		else: Tela_.pagina.clicar(Tela_.S("#inicio [data-faz=fechar]"))).call_deferred()
