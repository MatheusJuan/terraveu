extends SceneTree
# Um jogador solto na cena da alfa, sem janela: anda, pula, quebra, coloca, usa, troca de item, abre e fecha a mochila, joga fora, morre e renasce, tudo ao acaso.
# Procura erro de script e estado impossível.   node godot/ferramentas/vez.mjs leve provas/jogador_solto.gd [-- semente quadros]
const TECLAS := [KEY_W, KEY_W, KEY_W, KEY_A, KEY_S, KEY_D, KEY_SPACE, KEY_SHIFT, KEY_C]
const UMA := [KEY_1, KEY_2, KEY_3, KEY_4, KEY_5, KEY_6, KEY_7, KEY_8, KEY_9, KEY_Q, KEY_F, KEY_E, KEY_J, KEY_M, KEY_R, KEY_V]
const Erros := preload("res://provas/jogador_erros.gd")
var ruins := 0

func erro(t: String) -> void:
	ruins += 1
	if ruins < 15: print("  ERRADO ", t)

func tecla(k: Key, apertada: bool) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.pressed = apertada
	Entrada.evento(e)

func botao(b: MouseButton, apertado: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = b
	e.pressed = apertado
	Entrada.evento(e)

func confere(q: int) -> void:
	var j: Dictionary = J.j
	if not (j.p as Vector3).is_finite() or not (j.v as Vector3).is_finite(): erro("quadro %d: posição %s, velocidade %s" % [q, j.p, j.v])
	if j.p.y < -25 or j.p.y > 200: erro("quadro %d: altura %s" % [q, j.p.y])
	if not is_finite(j.vida) or not is_finite(j.fome) or j.fome < 0 or j.fome > 20 or j.bat < 0 or j.bat > 100: erro("quadro %d: vida %s, fome %s, bateria %s" % [q, j.vida, j.fome, j.bat])
	if j.inv.size() != 33: erro("quadro %d: mochila com %d espaços" % [q, j.inv.size()])
	for l in [j.inv, j.veste, j.mao2] + J.cont.values().map(func(c): return c.get("slots", [])):
		for s in l:
			if s and (not Itens.itens.has(s.k) or s.n < 1 or s.n > Itens.itens[s.k].max): erro("quadro %d: item %s" % [q, s])

func _initialize() -> void:
	OS.add_logger(Erros.new())
	var a := OS.get_cmdline_user_args()
	seed(int(a[0]) if a else 1)
	Salvar.pasta = "user://prova-solto"
	roda(int(a[1]) if a.size() > 1 else 900)

func roda(quadros: int) -> void:
	var cena = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Solto", "100", 2)
	for i in 1500:
		if J.pronto: break
		await process_frame
	J.estado = "jogo"
	var nomes := Itens.itens.keys().filter(func(k): return not Itens.itens[k].get("so"))
	for i in range(1, 33): J.j.inv[i] = Itens.novo(nomes.pick_random(), 1)
	for k in J.j.mod: J.j.mod[k] = 5
	var mortes := 0
	var telas := 0
	var tarefa := ""
	var ini := Time.get_ticks_msec()
	for q in quadros:
		if q % 100 == 0: print("  quadro %d, %.1f s, %s" % [q, (Time.get_ticks_msec() - ini) / 1e3, J.estado])
		if q % 90 == 0: # uma tarefa sorteada por vez
			for k in TECLAS: tecla(k, false)
			botao(MOUSE_BUTTON_LEFT, false)
			botao(MOUSE_BUTTON_RIGHT, false)
			tarefa = ["minerar", "minerar", "colocar", "correr", "mexer"].pick_random()
			if J.j and J.estado == "jogo":
				J.j.pit = randf_range(-1.4, -.5) if tarefa in ["minerar", "colocar"] else randf_range(-.4, .6)
				J.j.sel = J.j.inv.slice(0, 9).find_custom(func(s): return s and s.k == "multi") if tarefa == "minerar" else randi() % 9
				J.j.sel = maxi(0, J.j.sel)
				if tarefa == "colocar": J.j.inv[J.j.sel] = Itens.novo(["tabua", "pedra", "bau", "bancada", "fornalha", "lanterna", "catre", "porta", "bau_grande", "fogueira", "escada_pedra", "vidro"].pick_random(), 1) if not J.j.inv[J.j.sel] or J.j.inv[J.j.sel].k != "multi" else J.j.inv[J.j.sel]
				if tarefa == "minerar": botao(MOUSE_BUTTON_LEFT, true)
				if tarefa == "correr":
					tecla(KEY_W, true)
					tecla(KEY_SHIFT, true)
		if tarefa == "colocar" and q % 6 == 0:
			botao(MOUSE_BUTTON_RIGHT, q % 12 == 0)
			if J.j and J.estado == "jogo": J.j.yaw += .5
		if tarefa == "correr" and randf() < .05: tecla(KEY_SPACE, randf() < .6)
		if tarefa == "mexer":
			if randf() < .2: tecla(UMA.pick_random(), true)
			if randf() < .2: tecla(TECLAS.pick_random(), randf() < .7)
			if randf() < .1: botao([MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT].pick_random(), randf() < .7)
			if J.j and J.estado == "jogo": Jogador_.virar(Vector2(randf_range(-60, 60), randf_range(-40, 40)))
		if q % 200 == 199 and J.estado == "jogo": Jogador_.ferir(200, "foi vencido pela prova", 3, 3, true)
		if J.estado == "tela":
			telas += 1
			if randf() < .3 and J.tela and J.tela.t in ["mao", "bancada", "bau", "forno", "ger"]:
				var l: String = ["inv", "inv", "veste", "mao2", "cont"].pick_random()
				var n := Receitas.lista(l).size()
				if n: Receitas.clicarEspaco(l, randi() % n, randf() < .3, randf() < .3)
			if randf() < .1: Tela_.fecharTela()
		if J.estado == "pausa" or J.estado == "menu": J.estado = "jogo"
		if J.estado == "morto":
			mortes += 1
			Jogador_.renascer()
			for i in 600:
				if J.pronto: break
				await process_frame
			if not J.pronto: erro("quadro %d: renasceu e o mundo não abriu" % q)
			J.estado = "jogo"
			for i in range(1, 20): J.j.inv[i] = Itens.novo(nomes.pick_random(), 1)
		await process_frame
		if q % 10 == 0: confere(q)
	Salvar.salvar()
	var d = Salvar.ler("m:" + J.id)
	if not d is Dictionary or d.j.inv.size() != 33: erro("o mundo salvo não abre")
	if Erros.n: erro("%d erros de script" % Erros.n)
	print("jogador solto: %s em %d quadros | %d mortes, %d quadros de tela, %d trocas de bloco, %d itens no chão, %d criaturas" % ["nada impossível" if not ruins else "%d ERROS" % ruins, quadros, mortes, telas, J.ed.values().reduce(func(n, m): return n + m.size(), 0), J.solto.size(), J.mobs.size()])
	Salvar.apagar(J.id)
	J.id = null
	cena.sair()
	quit(1 if ruins else 0)
