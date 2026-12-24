extends SceneTree
# O Terreno gera, acende e malha em volta de quem anda; uma edição refaz a malha, e sair e voltar traz a edição de volta.
#   node godot/ferramentas/vez.mjs leve provas/mundo_terreno.gd
var falhas := 0
func diz(ok: bool, o: String, extra = "") -> void:
	falhas += int(not ok)
	print("ok " if ok else "FALHOU ", o, " ", "" if ok else extra)

func _initialize() -> void:
	Blocos.carregar()
	Texturas.carregar()
	J.seed = 100
	J.g = Blocar.gerador(100, 4, {})
	J.m = Mundo.new()
	J.ed = {}
	Malhas.preparar(0)
	var t := Terreno.new()
	t.mundo = J.m
	t.dist = 3
	root.add_child(t)
	await process_frame
	var abriu := [false]
	t.pronto.connect(func(): abriu[0] = true)
	var p := Vector3(J.g.nascer()[0], 60, J.g.nascer()[2])
	var ini := Time.get_ticks_msec()
	while not abriu[0] and Time.get_ticks_msec() - ini < 12000:
		t.atualizar(p)
		await process_frame
	diz(abriu[0] and t.cheio and J.cargaV == 1.0, "o terreno abre", "%d chunks" % J.m.c.size())
	print("   abriu em %d ms, com 3 chunks à vista; gerar %.1f ms por chunk" % [Time.get_ticks_msec() - ini, t.medidas.ler / t.medidas.lidos])
	var x := floori(p.x)
	var z := floori(p.z)
	var q: Mundo.Chunk = J.m.chunk(x >> 4, z >> 4)
	var antes: Mesh = q.no.get_child(0).mesh
	Blocar.por(x, 80, z, Blocos.num.tijolo)
	for i in 60:
		t.atualizar(p)
		await process_frame
		if q.no.get_child(0).mesh != antes: break
	diz(q.no.get_child(0).mesh != antes and q.no.get_child(0).mesh.get_aabb().end.y >= 81, "a edição aparece na malha")
	print("   %.0f ms entre pôr e aparecer" % t.medidas.espera)
	for ir in [p + Vector3(400, 0, 0), p]:
		ini = Time.get_ticks_msec()
		t.cheio = false
		while (not t.cheio or t._centro.x != floori(ir.x / 16)) and Time.get_ticks_msec() - ini < 12000:
			t.atualizar(ir)
			await process_frame
	diz(J.m.pegar(x, 80, z) == Blocos.num.tijolo and not is_same(J.m.chunk(x >> 4, z >> 4), q), "ir longe e voltar traz a edição de volta")
	# Renascer e viajar levam o jogador para longe e põem J.pronto em falso: a cena chama recarregar(), a carga recomeça e avisa de novo.
	for ir in [p + Vector3(-600, 0, 0), p]:
		J.cargaV = 0.0
		abriu[0] = false
		t.recarregar()
		ini = Time.get_ticks_msec()
		var andou := false
		while not abriu[0] and Time.get_ticks_msec() - ini < 12000:
			t.atualizar(ir)
			andou = andou or J.cargaV > 0 and J.cargaV < 1
			await process_frame
		diz(abriu[0] and andou and t.cheio and J.m.chunk(floori(ir.x) >> 4, floori(ir.z) >> 4) != null, "renascer ou viajar: a carga recomeça do zero e abre de novo", [abriu[0], andou, t.cheio])
	diz(Terreno.arvore(Blocos.num.arv_lumeira, 3, 4, [15, 0, 0]).get_surface_count() == 1, "árvore solta tem malha")
	root.remove_child(t) # espera as outras linhas de execução
	t.free()
	# A carga que para: com o chão em volta pronto e nada mais andando, abre assim mesmo; sem o chão em volta, não.
	for falta in [0, 1]:
		J.m = Mundo.new()
		t = Terreno.new()
		t.mundo = J.m
		t.dist = 3
		t.paciencia = 400
		root.add_child(t)
		await process_frame
		abriu[0] = false
		t.pronto.connect(func(): abriu[0] = true)
		ini = Time.get_ticks_msec()
		while not abriu[0] and Time.get_ticks_msec() - ini < 2500:
			var nove := 0
			for k in J.m.c: nove += int(J.m.c[k].no != null and Vector2(k - t._centro).length() < 1.5)
			if falta or nove == 9: t._malhando = 99 # ninguém mais malha
			t.atualizar(p)
			await process_frame
		if falta: diz(not abriu[0], "sem o chão em volta, a carga parada continua esperando")
		else: diz(abriu[0] and not t.cheio and J.cargaV < 1 and Time.get_ticks_msec() - ini >= 400, "a carga que para abre com o que há em volta", J.cargaV)
		root.remove_child(t)
		t.free()
	Malhas.materiais.clear()
	Texturas.soltar()
	print("terreno: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	quit(1 if falhas else 0)
