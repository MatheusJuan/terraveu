extends SceneTree
# O ar dentro da cena de verdade: entra num mundo, chove, ergue um teto, troca de mundo e fecha.
#   node godot/ferramentas/vez.mjs tela "node godot/ar/abre.mjs provas/ar_alfa.gd --direto --teste --qualidade=media"
var ruins := 0
var alfa: Control
func ve(nome: String, certo: bool, mais = "") -> void:
	if not certo: ruins += 1
	print("ok     " if certo else "FALHOU ", nome, " ", mais)
func _init() -> void: _roda.call_deferred()

func quadros(n: int) -> Array: # tempo de cada um, em ms
	var l := []
	var antes := Time.get_ticks_usec()
	for i in n:
		await process_frame
		var t := Time.get_ticks_usec()
		l.append((t - antes) / 1000.0)
		antes = t
	return l
func mediana(l: Array) -> float:
	var o := l.duplicate()
	o.sort()
	return o[o.size() / 2]
func foto(nome: String) -> void:
	if DisplayServer.get_name() == "headless": return
	await RenderingServer.frame_post_draw
	DirAccess.make_dir_recursive_absolute("res://saida/ar/alfa")
	root.get_texture().get_image().save_png("res://saida/ar/alfa/%s.png" % nome)

func _roda() -> void:
	alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	if "--frio" in OS.get_cmdline_user_args(): Ar._frios = 0 # para comparar: sem aquecer
	for i in 3000:
		await process_frame
		if J.pronto and J.estado == "jogo" and alfa.terreno and alfa.terreno.cheio: break
	ve("entrou no mundo", J.pronto and J.estado == "jogo" and J.m != null and J.g != null)
	if not J.m: return quit(1)
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	var seco := await quadros(90)
	seco = seco.slice(30)
	var normal := mediana(seco)
	print("seco: mediana %.1f ms, pior %.1f ms" % [normal, seco.max()])
	print("faltas: ", ", ".join(Falta.vistas.keys()))
	await foto("seco")
	var c = J.g.coluna(638, 364)
	ve("a coluna da cratera diz centro e brasa", c.bio == 7 and c.centro and c.brasa)

	J.criativo = true
	var controle := await quadros(40) # a foto e a troca para o construtor custam um quadro longo, que não é da chuva
	print("controle, sem chuva: pior dos oito primeiros %.1f ms, pior dos seguintes %.1f ms" % [controle.slice(0, 8).max(), controle.slice(8).max()])
	J.clima = {"chove": true, "i": 1.0, "n": 3, "t": 1e9, "tipo": "chuva", "fixo": true}
	Clima.refazer()
	var chuva := await quadros(120)
	print("primeira chuva: pior dos oito primeiros %.1f ms, mediana %.1f ms, pior %.1f ms" % [chuva.slice(0, 8).max(), mediana(chuva), chuva.max()])
	ve("a primeira chuva não engasga mais que o tempo seco", chuva.slice(0, 8).max() < maxf(normal * 3 + 25, controle.max() * 1.2))
	ve("chove", Clima.no.visible and Clima.no.multimesh.visible_instance_count > 1000, Clima.no.multimesh.visible_instance_count)
	await foto("chuva")
	var toca := func(nome: String) -> float: return Som._lacos[nome].volume_db if Som._lacos.has(nome) and Som._lacos[nome].playing else -99.0
	ve("a chuva e o vento tocam", toca.call("laco:chuva") > -30 and toca.call("tempestade") > -45, "%.0f e %.0f dB" % [toca.call("laco:chuva"), toca.call("tempestade")])
	ve("o trovão existe", Som.tem("trovao"))

	# Um modelo que ninguém viu ainda, inteiro, na frente da câmera.
	var base := Transform3D(Basis(), alfa.tela.camera.global_position - alfa.tela.camera.global_basis.z * 5)
	var pinta := func(m: String) -> void: for q in Desenho._indice[m].partes: Desenho.parte(m, q, base, Vector3(15, 0, 0))
	for m in ["golem", "urso", "sandworm"]:
		var novo := []
		for i in 6:
			pinta.call(m)
			novo.append_array(await quadros(1))
		print("primeira vez de %s: pior %.1f ms" % [m, novo.max()])

	# Teto de pedra em volta do jogador: nada pode cair dentro.
	var p := Vector3i(Vector3(J.j.p[0], J.j.p[1], J.j.p[2]).floor())
	for x in range(-3, 4): for z in range(-3, 4): Blocar.por(p.x + x, p.y + 4, p.z + z, Blocos.num.pedra, true)
	await quadros(2)
	var dentro := true
	for x in range(-3, 4): for z in range(-3, 4): if absf(Clima.no_mapa(p.x + x, p.z + z)) < p.y + 5: dentro = false
	ve("o teto entra no mapa do céu na hora", dentro)
	await quadros(30)
	await foto("teto")
	var o := Clima.ouvida()
	var ini := Time.get_ticks_msec()
	while Time.get_ticks_msec() - ini < 1800: await process_frame # o filtro desce em um quarto de segundo por vez
	var corte: float = (AudioServer.get_bus_effect(AudioServer.get_bus_index("Chuva"), 0) as AudioEffectFilter).cutoff_hz
	ve("debaixo do teto a chuva abafa", absf(corte - 620) < 60, "%.0f Hz no barramento, %.0f pedidos" % [corte, o[1]])
	# Só Alta e Ultra põem planta e árvore no mapa de sombra.
	for q in Tela.QUAL:
		J.OP.qual = q
		alfa.aplicar_qualidade()
		var com := 0
		var nos := 0
		for u in alfa.terreno.mundo.c.values(): if u.no: for n in ["planta", "arv", "arvL"]:
			nos += 1
			com += int(u.no.get_node(n).cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
		ve("sombra das plantas na %s" % q, nos > 0 and com == (nos if q in ["alta", "ultra"] else 0), "%d de %d" % [com, nos])
	J.OP.qual = "media"
	alfa.aplicar_qualidade()

	var era = J.m
	Salvar.criarMundo("Outro", "100", 1)
	ve("troca de mundo esvazia o ar", J.m != era)
	for i in 2000:
		await process_frame
		if J.pronto and alfa.terreno and alfa.terreno.cheio: break
	J.estado = "jogo"
	await quadros(20)
	ve("o ar segue o mundo novo", is_same(Clima.mundo, J.m))
	print("memória de vídeo %.0f MB" % (RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0))
	print("%d falhas" % ruins)
	alfa.queue_free()
	await process_frame
	await process_frame
	if not "--cai" in OS.get_cmdline_user_args(): Fecho.soltar()
	quit(1 if ruins else 0)
