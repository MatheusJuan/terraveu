extends SceneTree
# Os robôs pela cena principal, sem janela, só com teclado, mouse e os botões da página: pôr, configurar, trabalhar no terreno, salvar em disco, reabrir e continuar.
#   LIMITE=150 node godot/ferramentas/vez.mjs leve provas/robos_alfa.gd
var ruins := 0
var cena: Node
var C := [0, 0, 0] # um chão plano: a altura é a do bloco de ar logo acima
func confere(o_que: String, certo, extra = "") -> void:
	print("  ", "certo " if certo else "ERRADO ", o_que, "" if certo else " " + str(extra).left(700))
	if not certo: ruins += 1
func _initialize() -> void:
	Salvar.pasta = "user://prova-robos-alfa"
	var dir := Salvar.pasta.path_join("saves")
	if DirAccess.dir_exists_absolute(dir):
		for f in DirAccess.get_files_at(dir): DirAccess.remove_absolute(dir.path_join(f))
	roda()
func espera(quadros: int) -> void:
	for i in quadros:
		J.mobs.clear()
		J.j.vida = 20
		await process_frame
func ate(seg: float, f: Callable) -> bool: # em segundos de jogo
	var t0 := Robos.t
	while Robos.t - t0 < seg:
		await espera(1)
		if f.call(): return true
	return false
func pronto() -> bool:
	for i in 3000:
		if J.pronto: return true
		await process_frame
	return false
func tecla(k: Key) -> void:
	for ap in [true, false]:
		var e := InputEventKey.new()
		e.physical_keycode = k
		e.pressed = ap
		Entrada.evento(e)
func direito() -> void:
	for ap in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_RIGHT
		e.pressed = ap
		Entrada.evento(e)
	await espera(2)
func usa(x: float, y: float, z: float) -> void: # olha para o ponto, relativo a C, e clica com o direito
	var d: Vector3 = Vector3(C[0] + x + .5, C[1] + y, C[2] + z + .5) - J.j.p - Vector3(0, 1.6, 0)
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = atan2(d.y, Vector2(d.x, d.z).length())
	await espera(3)
	await direito()
func botao(s: String) -> void:
	var e: Elem = Tela_.pagina.q(s)
	if e: Tela_.pagina.clicar(e, {"botao": 0, "shift": false})
	else: confere("há o botão " + s, false)
	await espera(1)
func topo(x: int, z: int) -> int:
	var y := 110
	while y > 1 and not J.m.pegar(x, y, z): y -= 1
	return y + 1
func plano() -> bool: # 9 × 9 de relva na mesma altura, sem mato nem árvore, o mais perto possível
	var h := {}
	var x0 := floori(J.j.p.x)
	var z0 := floori(J.j.p.z)
	for x in range(-44, 45):
		for z in range(-44, 45): h[Vector2i(x, z)] = topo(x0 + x, z0 + z) if J.m.chunk((x0 + x) >> 4, (z0 + z) >> 4) else -1
	var l := h.keys()
	l.sort_custom(func(a, b): return a.length_squared() < b.length_squared())
	for c in l:
		if absi(c.x) > 39 or absi(c.y) > 39 or h[c] < 0: continue
		var bom := true
		for x in range(-4, 5):
			for z in range(-4, 5):
				var id: int = J.m.pegar(x0 + c.x + x, h[c] - 1, z0 + c.y + z)
				if h[c + Vector2i(x, z)] != h[c] or not RoTarefas.RO_solo(id): bom = false
				if not bom: break
			if not bom: break
		if bom:
			C = [x0 + c.x, h[c], z0 + c.y]
			return true
	return false
func livre(r) -> Dictionary: return {"t": r.t, "e": r.e, "area": r.area, "nome": r.get("nome"), "esp": r.get("esp"), "op": r.op, "itens": r.slots.filter(func(s): return s != null).map(func(s): return "%s:%d" % [s.k, s.n]), "camada": r.get("camada")}
func total(r) -> int: return r.slots.reduce(func(n, s): return n + (s.n if s else 0), 0)

func roda() -> void:
	cena = load("res://cenas/alfa.tscn").instantiate()
	cena.op = {"qualidade": "baixa"} # sem "teste": calar o canal principal derruba o Godot ao fechar
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Prova dos robôs", "100", 1)
	confere("o mundo abre", await pronto())
	J.estado = "jogo"
	await espera(20)
	var achou := plano()
	if not achou: # terreno acidentado: aplaina um pedaço, sem registro de edição, como se tivesse nascido assim
		var y := topo(floori(J.j.p.x), floori(J.j.p.z))
		C = [floori(J.j.p.x), y, floori(J.j.p.z)]
		for x in range(-5, 6):
			for z in range(-5, 6):
				for h in range(-7, 9): J.m.mudar(C[0] + x, C[1] + h, C[2] + z, 0 if h >= 0 else Robos.B.relva if h == -1 else Robos.B.terra)
	print("  chão ", "natural" if achou else "aplainado", " em ", C)
	J.j.merge({"p": Vector3(C[0] + .5, C[1] + .02, C[2] + .5), "v": Vector3.ZERO, "pico": C[1]}, true)
	J.t = .2
	await espera(10)
	J.j.inv[1] = Itens.novo("robo_estacao")
	J.j.inv[2] = Itens.novo("robo_escavador")
	J.j.inv[2].merge({"c": 100, "nome": "Tatu", "esp": "perfurador"}, true)
	tecla(KEY_2)
	await usa(2, 0, -2)
	confere("a estação vai para o chão com o botão direito", J.m.pegar(C[0] + 2, C[1], C[2] - 2) == Robos.ESTACAO and J.j.inv[1] == null, [J.alvo, J.j.inv[1]])
	tecla(KEY_3)
	await usa(2, .1, -2)
	var r = Robos.lista[0] if Robos.lista else null
	confere("o robô entra na estação, com nome e especialização", r and r.nome == "Tatu" and r.esp == "perfurador" and J.j.inv[2] == null, Robos.lista)
	if not r: return fim()
	tecla(KEY_1)
	await usa(2, .3, -2)
	confere("botão direito nele abre a tela", J.tela and J.tela.t == "robo" and J.estado == "tela", J.tela)
	await botao('[data-op-robo=fundo] [data-v="4"]')
	await botao("[data-ro=area]")
	confere("marcar área fecha a tela", J.tela == null and J.estado == "jogo" and Robos.mira, J.tela)
	await usa(-3, 0, -3)
	await usa(-1, 0, -1)
	confere("dois cliques no chão marcam 3 × 3", r.area and r.area.x1 - r.area.x0 == 2 and r.area.z1 - r.area.z0 == 2, r.area)
	Engine.time_scale = 5
	confere("ele cava sozinho e guarda o que tirou", await ate(120, func(): return total(r) >= 4), livre(r))
	Engine.time_scale = 1
	var cavou := [r.area.x0, r.area.x1, r.area.z0, r.area.z1]
	var buracos := func() -> int:
		var n := 0
		for x in range(cavou[0], cavou[1] + 1):
			for z in range(cavou[2], cavou[3] + 1):
				for y in range(1, 5): n += 1 if not J.m.pegar(x, C[1] - y, z) else 0
		return n
	confere("o terreno abriu, um bloco para cada item", buracos.call() >= 4 and J.ed.size() > 0, buracos.call())
	# A 200 blocos o pedaço dele sai da memória: parado, sem ganhar nem perder; de volta, continua.
	var casa: Vector3 = J.j.p
	var fora := false
	for i in 600:
		J.j.merge({"p": Vector3(casa.x + 200, 100, casa.z), "v": Vector3.ZERO, "pico": 100}, true)
		await espera(1)
		fora = J.m.chunk(r.e[0] >> 4, r.e[2] >> 4) == null
		if fora: break
	confere("longe, o pedaço da estação sai da memória", fora)
	var ida := JSON.stringify([livre(r), snappedf(r.bat, .001), r.p])
	Engine.time_scale = 5
	await ate(30, func():
		J.j.merge({"p": Vector3(casa.x + 200, 100, casa.z), "v": Vector3.ZERO, "pico": 100}, true)
		return false)
	Engine.time_scale = 1
	confere("e o robô para: em 30 s nada muda", JSON.stringify([livre(r), snappedf(r.bat, .001), r.p]) == ida, [ida, livre(r), r.bat])
	for i in 900:
		J.j.merge({"p": casa, "v": Vector3.ZERO, "pico": casa.y}, true)
		await espera(1)
		if J.m.chunk(r.e[0] >> 4, r.e[2] >> 4) and Robos.RO_ativo(r): break
	confere("de volta, a estação e o robô continuam lá", Robos.lista.size() == 1 and J.m.pegar(r.e[0], r.e[1], r.e[2]) == Robos.ESTACAO, Robos.lista.size())
	Engine.time_scale = 5
	var havia := total(r)
	confere("e ele volta a cavar", await ate(60, func(): return total(r) > havia), livre(r))
	Engine.time_scale = 1
	confere("salva em disco", Salvar.salvar())
	var antes := livre(r)
	var id: String = J.id
	var furos: int = buracos.call()
	Robos.abrir(null)
	confere("reabre do disco", Salvar.carregar(id) and await pronto())
	J.estado = "jogo"
	r = Robos.lista[0] if Robos.lista else null
	confere("o robô volta igual: lugar, nome, especialização, área, opções e bagagem", r and JSON.stringify(livre(r)) == JSON.stringify(antes), [antes, livre(r) if r else null])
	if not r: return fim()
	await espera(20)
	confere("e o buraco também", buracos.call() == furos, [furos, buracos.call()])
	Engine.time_scale = 5
	var tinha := total(r)
	confere("ele continua de onde parou", await ate(120, func(): return total(r) >= tinha + 3), livre(r))
	Engine.time_scale = 1
	J.j.merge({"p": Vector3(C[0] + .5, C[1] + .02, C[2] + .5), "v": Vector3.ZERO, "pico": C[1]}, true)
	r.lig = false
	r.tarefa = null
	await ate(30, func(): return Robos.RO_naDoca(r))
	await usa(2, .3, -2)
	await botao("[data-ro=recolher]")
	confere("recolher pela tela devolve o robô e a carga à mochila", Robos.lista.is_empty() and J.j.inv.any(func(s): return s and s.k == "robo_escavador" and s.nome == "Tatu" and s.esp == "perfurador"), J.j.inv)
	J.j.inv[1] = Itens.novo("modulo_pesquisa")
	tecla(KEY_2)
	await usa(2, .1, -2)
	tecla(KEY_1)
	await usa(2, .8, -2)
	confere("o terminal de pesquisa entra na mesma estação e abre", J.tela and J.tela.t == "pesquisa" and Tela_.pagina.q("#tela").achar_todos(".of-proj").size() == 9, J.tela)
	tecla(KEY_E)
	await espera(2)
	confere("E fecha a tela", J.tela == null and J.estado == "jogo", J.estado)
	fim()
func fim() -> void:
	print("robôs na alfa: ", "tudo certo" if not ruins else "%d erros" % ruins, " | falta: ", ", ".join(Falta.vistas.keys()))
	J.id = null
	cena.sair()
	quit(1 if ruins else 0)
