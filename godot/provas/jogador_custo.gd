extends SceneTree
# Quanto custa por quadro cada função do jogador, na cena da alfa parada em J.pronto. Só processador: não mede imagem.
func mede(nome: String, f: Callable, n := 200) -> void:
	var t := Time.get_ticks_usec()
	for i in n: f.call()
	print("  %-22s %.3f ms" % [nome, (Time.get_ticks_usec() - t) / 1000.0 / n])
func _initialize() -> void:
	Salvar.pasta = "user://prova-custo"
	roda()
func roda() -> void:
	var cena = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Custo", "100", 0)
	for i in 1500:
		if J.pronto: break
		await process_frame
	J.estado = "jogo"
	for i in 20: Jogador_.soltar(Itens.novo("terra", 1), J.j.p + Vector3(3 + i % 4, 1, 3), Vector3.ZERO)
	for i in 240: Jogador_.soltos(1 / 60.0) # assentam no chão
	J.tecla.KeyW = true
	var o := Jogador_.olho()
	var f := Jogador_.frente()
	mede("jogador", Jogador_.jogador.bind(1 / 60.0))
	mede("mirar", Jogador_.mirar.bind(o, f, 5.0))
	mede("minerar", Construir.minerar.bind(1 / 60.0))
	mede("soltos, 20 itens", Jogador_.soltos.bind(1 / 60.0))
	mede("energia", Jogador_.energia.bind(1 / 60.0))
	mede("maquinas", Receitas.maquinas.bind(.25))
	mede("Laco.simular", Laco.simular.bind(1 / 60.0), 60)
	mede("Laco.quadro", Laco.quadro.bind(1 / 60.0), 30)
	# Telas: o tempo de abrir mais o do quadro seguinte, que é o que se sente. A primeira vez e a mediana das outras quatro.
	J.tecla = {}
	for i in range(1, 25): J.j.inv[i] = Itens.novo(["tabua", "pedra", "cobre", "pao", "pic_ferro", "lanterna"][i % 6], 1)
	J.j.fab = 3
	for q in [["mao", ""], ["bancada", ""], ["fab", "fabricador"], ["bau", "bau"], ["forno", "fornalha"], ["ger", "ger_carvite"], ["diario", ""], ["mapa", ""]]:
		var c := Vector3i((J.j.p as Vector3).floor()) + Vector3i(2, 1, 0)
		var k = null
		if q[1]:
			k = Construir.chaveDe(c.x, c.y, c.z)
			Blocar.por(c.x, c.y, c.z, Jogador_.B[q[1]])
			if q[0] == "bau": J.cont[k] = {"t": "bau", "slots": Jogador_.vazios(24)}
			elif q[0] == "forno": J.cont[k] = {"t": "forno", "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
			elif q[0] == "ger": Jogador_.geradorEm(k)
		var l := []
		for i in 5:
			await process_frame
			var t := Time.get_ticks_usec()
			Tela_.abrirTela(q[0], k)
			await process_frame
			await process_frame
			l.append((Time.get_ticks_usec() - t) / 1000.0)
			Tela_.fecharTela()
			await process_frame
		var outras := l.slice(1)
		outras.sort()
		print("  abrir %-16s primeira %.0f ms, depois %.0f ms" % [q[0], l[0], outras[2]])
	Salvar.apagar(J.id)
	J.id = null
	cena.sair()
