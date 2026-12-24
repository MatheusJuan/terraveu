extends SceneTree
# Três golpes com cada arma, clicando pela cena principal: a sequência, a mão que sai e volta, e o rastro. Precisa do J.atq da frente jogador.
#   node godot/ferramentas/vez.mjs leve provas/oficios_golpe_cena.gd
var ruins := 0
func confere(o: String, certo: bool, extra = "") -> void:
	print("  ", "certo  " if certo else "ERRADO ", o, " ", extra)
	if not certo: ruins += 1
func clique(ap: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.position = root.get_visible_rect().size / 2
	e.pressed = ap
	Input.parse_input_event(e)
func mao() -> Array: # [onde a mão está em relação à câmera, pedaços de rastro]; logo depois de um timer o primeiro quadro ainda não desenhou
	for vez in 60:
		Partes.anota = []
		await process_frame
		var l: Array = Partes.anota
		Partes.anota = null
		var c := Partes.camera().global_transform.affine_inverse()
		for p in l: if p[0] in ["gente/maoD", "gente/abertaD"]: return [c * p[1].origin, l.filter(func(q): return q[0] == "peca" and q[4].get("mao") and q[4].get("redondo") == .6).size()]
	return [Vector3.ZERO, 0]
func _initialize() -> void:
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-golpe-%d" % OS.get_process_id())
	AudioServer.set_bus_mute(0, true)
	await process_frame
	root.size = Vector2i(1280, 720)
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	for i in 5: await process_frame
	Salvar.criarMundo("Golpes", "100", 1)
	for i in 3000:
		if J.pronto: break
		await process_frame
	Tela_.estado("jogo")
	await create_timer(1.5).timeout
	for q in [[null, ["soco", "gancho", "soco"]], ["pic_ferro", ["cima", "reves", "cima"]], ["esp_ferro", ["lado", "reves", "estoca"]], ["pa_cobre", ["estoca", "lado", "estoca"]], ["enx_ferro", ["cima", "lado", "cima"]], ["mac_pedra", ["cima", "lado", "cima"]], ["multi", ["lado", "reves", "estoca"]]]:
		J.mobs = []
		J.dif = 0
		J.j.inv[J.j.sel] = Itens.novo(q[0]) if q[0] else null
		J.j.pit = 1.2
		J.golpeu = 0
		await create_timer(.5).timeout
		var parada: Array = await mao()
		var tipos := []
		var longe := 0.0
		var rastro := 0
		for n in 3:
			clique(true)
			clique(false)
			for i in 600:
				var m: Array = await mao()
				if J.atq and tipos.size() == n: tipos.append(J.atq.tipo)
				longe = maxf(longe, m[0].distance_to(parada[0]))
				rastro = maxi(rastro, m[1])
				if tipos.size() > n and J.recarga <= 0 and J.atq == null: break
		await create_timer(.4).timeout
		var fim: Array = await mao()
		confere("%s: golpes %s" % [q[0] if q[0] else "mão vazia", tipos], tipos == q[1])
		confere("   a mão sai do lugar e volta", longe > .2 and fim[0].distance_to(parada[0]) < .02, [snappedf(longe, .01), snappedf(fim[0].distance_to(parada[0]), .001)])
		confere("   rastro só nas ferramentas", (rastro > 0) == (q[0] != null and q[0] != "multi"), rastro)
	print("golpe jogado: ", "TUDO CERTO" if not ruins else "%d ERRADOS" % ruins)
	J.id = null
	cena.queue_free()
	await process_frame
	quit(1 if ruins else 0)
