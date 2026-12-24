extends SceneTree
# O lado do Godot de godot/mundo/lado.mjs: a cena da alfa parada em cada lugar do roteiro, sem criaturas, telas nem mão.
var alfa: Control

func _init() -> void: _roda.call_deferred()

# O jogo não desenha a mão durante uma troca, mas fecha a troca ao desenhar os mercadores se não há posto aberto. Esta lista vazia, no lugar de J.raios, é percorrida entre uma coisa e outra: é ali que a troca abre.
class Esconde:
	func clear() -> void: pass
	func _iter_init(_a) -> bool:
		J.tela = {"t": "troca"}
		return false
	func _iter_next(_a) -> bool: return false
	func _iter_get(_a): return null

func _limpa() -> void:
	for l in [J.mobs, J.part, J.peixes, J.solto, J.proj, J.quedas, J.raios, J.barcos]: l.clear()
	J.rebanho = []
	J.aveC = null

func _roda() -> void:
	var r: Dictionary
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--roteiro="): r = JSON.parse_string(FileAccess.get_file_as_string(a.trim_prefix("--roteiro=")))
	Salvar.pasta = "user://prova-lado"
	alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	await process_frame
	J.OP.merge({"dist": 0, "fov": 74, "brilho": 1, "volume": 1, "particulas": 0, "relevo": 1}, true)
	var semente := ""
	for c in r.lugares:
		if c.semente != semente:
			semente = c.semente
			alfa.set_process(true) # é no quadro dela que o terreno troca
			Salvar.criarMundo("Lado", semente, 1)
			await process_frame
			for i in 3000: # a entrada tem de acabar: no fim dela a tela de carga põe o jogo para andar
				await process_frame
				if J.pronto and J.estado == "jogo" and J.quadrosProntos > 12: break
			for i in 30: await process_frame
			alfa.set_process(false) # daqui em diante o relógio anda por aqui
		for n in root.find_children("*", "", true, false): # HUD, cortina de carga e o mais que estiver por cima
			if n is CanvasLayer and not alfa.tela.is_ancestor_of(n) or n.get_parent() == alfa and n is CanvasItem and n != alfa.tela: n.visible = false
		J.estado = "foto"
		J.criativo = true
		J.vista = 0
		J.t = c.hora
		J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
		J.j.merge({"p": Vector3(c.pe[0], c.pe[1], c.pe[2]), "v": Vector3.ZERO, "yaw": c.giro, "pit": c.olhar, "anda": 0.0, "ritmo": 0.0, "vida": 20.0, "agacha": false, "corre": false}, true)
		alfa.aplicar_qualidade()
		alfa.tela._escala_cheia = 0.0
		alfa.tela.escala = 1.0
		alfa.tela.ajustar()
		alfa.terreno.cheio = false
		var ini := Time.get_ticks_msec()
		for i in 6000:
			alfa.terreno.atualizar(J.j.p)
			await process_frame
			if alfa.terreno.cheio and i > 12: break
		var ms := Time.get_ticks_msec() - ini
		Laco.tempo = c.tempo - 6
		for i in 60:
			_limpa()
			J.raios = Esconde.new()
			J.t = c.hora
			J.tela = null
			Laco.quadro(.1)
			alfa.terreno.atualizar(alfa.tela.camera.global_position)
			await process_frame
		if J.estado != "foto" or not J.tela: print("FALHOU a cena não ficou parada em ", c.nome)
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		var o: Vector3 = alfa.tela.camera.global_position
		var g: Dictionary = J.g.coluna(floori(o.x), floori(o.z))
		print("godot %s olho %.2f,%.2f,%.2f coluna h %d bio %d; terreno em %d ms" % [c.nome, o.x, o.y, o.z, g.h, g.bio, ms])
	J.raios = []
	J.id = null
	alfa.sair()
