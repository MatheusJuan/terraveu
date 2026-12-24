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
	Salvar.apagar(J.id)
	J.id = null
	cena.sair()
