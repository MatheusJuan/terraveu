extends SceneTree
# Partida longa pela cena principal, sem janela, a 60 quadros por segundo, para achar vazamento, queda e tela presa.
#   node godot/ferramentas/vez.mjs leve provas/jogador_partida.gd -- <sorteio> <segundos> [rapido] [só estas tarefas...]      (LIMITE=115 para partes de 100 s)
# Cada parte passa por todas as tarefas em ordem sorteada, atravessa dois dias (o relógio do mundo corre mais), deixa o jogo salvar sozinho, e no fim salva, reabre e compara.
const TAREFAS := ["andar", "correr", "minerar", "colocar", "fabricar", "comer", "telas", "lutar", "laser", "voar", "viajar", "morrer", "dormir", "derrubar", "reabrir", "menu"]
var dura := 5.0 # segundos por tarefa
var bases := [] # memória, objetos e nós sempre no mesmo ponto: logo depois de reabrir o mundo. Se isto sobe sem parar, é vazamento
const Erros := preload("res://provas/jogador_erros.gd")
var ruins := 0
var tarefa := ""
var medidas := []
var pior := 0.0 # ms
var quando := ""
var feito := {}
var _mudou := 0

func erro(t: String) -> void:
	ruins += 1
	if ruins < 25: print("  ERRADO ", t)

func tecla(k: Key, sim: bool) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.pressed = sim
	Entrada.evento(e)

func botao(b: MouseButton, sim: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = b
	e.pressed = sim
	Entrada.evento(e)

func solta_tudo() -> void:
	for k in [KEY_W, KEY_A, KEY_S, KEY_D, KEY_SPACE, KEY_SHIFT, KEY_C]: tecla(k, false)
	botao(MOUSE_BUTTON_LEFT, false)
	botao(MOUSE_BUTTON_RIGHT, false)

func pega(k: String, n := 1) -> void: # na mão, no espaço 2
	J.j.inv[1] = Itens.novo(k, n)
	J.j.sel = 1

func pronto(onde: String) -> void:
	for i in 1800:
		if J.pronto: return
		await process_frame
	erro("%s: trinta segundos e o mundo não abriu" % onde)

func anota(s: float) -> void:
	var m := {"s": snappedf(s, .1), "memoria": Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, "objetos": Performance.get_monitor(Performance.OBJECT_COUNT), "recursos": Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT), "nos": Performance.get_monitor(Performance.OBJECT_NODE_COUNT), "orfaos": Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT),
		"chunks": J.m.c.size(), "bichos": J.mobs.size(), "particulas": J.part.size(), "chao": J.solto.size(), "caixas": J.cont.size(), "mapa": J.mapa.size(), "agua": J.fluxo.size() + J.fluxoLava.size(), "trocas": J.ed.values().reduce(func(n, q): return n + q.size(), 0), "pior": pior, "quando": quando}
	medidas.append(m)
	print("%6.1f s | %6.1f MB | objetos %d, recursos %d, nós %d, órfãos %d | chunks %d, criaturas %d, partículas %d, no chão %d, caixas %d, mapa %d, água %d, trocas %d | pior quadro %.0f ms (%s) | dia %d, %.2f" % [s, m.memoria, m.objetos, m.recursos, m.nos, m.orfaos, m.chunks, m.bichos, m.particulas, m.chao, m.caixas, m.mapa, m.agua, m.trocas, pior, quando, J.dia, J.t])
	pior = 0.0

# Onde estão os nós: os pais com mais descendentes diretos, e de que são feitos os do topo da cena.
func quem_tem_nos() -> void:
	var por_pai := {}
	var por_cena := {}
	var fila: Array[Node] = [root]
	while fila:
		var n: Node = fila.pop_back()
		for f in n.get_children(true):
			fila.append(f)
			var k := "%s %s" % [f.get_class(), (f.get_script().get_global_name() if f.get_script() else String(f.name).rstrip("0123456789").left(24))]
			por_cena[k] = por_cena.get(k, 0) + 1
		if n.get_child_count(true) > 12: por_pai[str(n.get_path())] = n.get_child_count(true)
	for d in [por_pai, por_cena]:
		var l: Array = d.keys()
		l.sort_custom(func(a, b): return d[a] > d[b])
		print("  nós: ", ", ".join(l.slice(0, 9).map(func(k): return "%s = %d" % [k, d[k]])))

func confere() -> void:
	var j: Dictionary = J.j
	if not (j.p as Vector3).is_finite() or j.p.y < -25 or j.p.y > 220: erro("%s: jogador em %s" % [tarefa, j.p])
	if j.fome < 0 or j.fome > 20 or j.bat < 0 or j.bat > 100 or not is_finite(j.vida): erro("%s: fome %s, bateria %s, vida %s" % [tarefa, j.fome, j.bat, j.vida])
	for l in [j.inv, j.veste, j.mao2] + J.cont.values().map(func(c): return c.get("slots", [])):
		for s in l:
			if s and (not Itens.itens.has(s.k) or s.n < 1 or s.n > Itens.itens[s.k].max): erro("%s: item %s" % [tarefa, s])
	for m in J.mobs:
		if not (m.p as Vector3).is_finite(): erro("%s: %s em %s" % [tarefa, m.t, m.p])

# ---------- tarefas ----------
func comeca(t: String) -> void:
	tarefa = t
	feito[t] = feito.get(t, 0) + 1
	solta_tudo()
	if J.tela: Tela_.fecharTela()
	if J.estado != "jogo": Tela_.estado("jogo")
	var j: Dictionary = J.j
	j.fixo = null
	j.vida = maxf(j.vida, 12)
	j.sel = 0
	if not j.inv[0] or j.inv[0].k != "multi": j.inv[0] = Itens.novo("multi")
	match t:
		"andar":
			j.pit = 0.0
			tecla(KEY_W, true)
		"correr":
			j.pit = 0.0
			tecla(KEY_SHIFT, true)
			tecla(KEY_W, true)
		"minerar":
			j.pit = randf_range(-1.3, -.5)
			botao(MOUSE_BUTTON_LEFT, true)
		"comer":
			j.fome = 6
			pega(["pao", "carne_assada", "bagas", "elixir"].pick_random(), 5)
			j.pit = 1.2 # olhando para o céu: nada no caminho
			botao(MOUSE_BUTTON_RIGHT, true)
		"voar":
			j.bat = 100
			Jogador_.ligarJato()
			tecla(KEY_SPACE, true)
			tecla(KEY_W, true)
		"laser":
			j.fixo = "las"
			j.bat = 100
		"viajar":
			var c := Vector3i((j.p as Vector3).floor())
			j.fogueiras = [{"p": [c.x, c.y, c.z], "nome": "Aqui", "cor": 0, "icone": 0}]
			j.pontos = 3
			var a := randf() * TAU
			var x := c.x + int(cos(a) * randf_range(120, 260))
			var z := c.z + int(sin(a) * randf_range(120, 260))
			Oficios.viajar([x, int(J.g.coluna(x, z).h) + 1, z], 1)
			if J.pronto: erro("viajar: não saiu do lugar")
		"morrer":
			j.inv0 = 0.0
			Jogador_.ferir(500, "foi vencido pela prova", 3, 2, true)
			if J.estado != "morto": erro("morrer: estado %s" % J.estado)
		"dormir":
			J.mobs = J.mobs.filter(func(m): return not m.d.get("mau"))
			Jogador_.adormecer()
		"derrubar": _arvore()

func _arvore() -> void:
	var c := Vector3i((J.j.p as Vector3).floor())
	for r in range(2, 24):
		for x in range(c.x - r, c.x + r + 1):
			for z in ([c.z - r, c.z + r] if absi(x - c.x) < r else range(c.z - r, c.z + r + 1)):
				if not J.m.chunk(x >> 4, z >> 4): continue
				for y in range(c.y - 6, c.y + 12):
					var b: Dictionary = Itens.blocos[J.m.pegar(x, y, z)]
					if b.get("tronco") or b.k.begins_with("tronco_"):
						Construir.quebrar(x, y, z)
						return

func faz(q: int) -> void:
	var j: Dictionary = J.j
	match tarefa:
		"andar", "correr":
			if q % 50 == 0: j.yaw += randf_range(-1.2, 1.2)
			if q % 40 == 0: tecla(KEY_SPACE, true)
			if q % 40 == 12: tecla(KEY_SPACE, false)
		"minerar":
			if q % 60 == 0: j.yaw += .7
		"colocar":
			if q % 20 == 0:
				pega(["tabua", "pedra", "bau", "bancada", "fornalha", "lanterna", "catre", "porta", "bau_grande", "fogueira", "escada_pedra", "cerca", "letreiro", "ger_carvite", "fabricador", "muda_lumeira", "barco", "vara"].pick_random(), 1)
				j.pit = randf_range(-1.0, -.5)
				j.yaw += randf_range(.3, 1.2)
			if q % 20 == 8: botao(MOUSE_BUTTON_RIGHT, true)
			if q % 20 == 11: botao(MOUSE_BUTTON_RIGHT, false)
			if q % 20 == 15 and J.tela: Tela_.fecharTela()
		"fabricar":
			if q == 0:
				for i in range(9, 30): j.inv[i] = Itens.novo(["tabua", "pedra", "cobre", "ferro", "graveto", "carvao", "felpa", "couro", "prisma", "espiga", "vidro"][i % 11], 1)
				for i in range(9, 30): j.inv[i].n = 40
				j.fab = 3
				Tela_.abrirTela("bancada")
			elif q % 12 == 0 and J.tela:
				var r := randi() % Receitas.receitas.size()
				if Receitas.pode(Receitas.receitas[r]) and Receitas.temTudo(Receitas.receitas[r].usa): Receitas.criar(r, randf() < .2)
			if q % 90 == 89: Receitas.organizarMochila()
		"telas":
			if q % 24 == 0:
				if J.tela: Tela_.fecharTela()
				var t: String = ["mao", "diario", "mapa", "bancada", "fab", "bau", "forno", "ger"].pick_random()
				var k = null
				if t in ["fab", "bau", "forno", "ger"]:
					var c := Vector3i((j.p as Vector3).floor()) + Vector3i(2, 0, 0)
					k = Construir.chaveDe(c.x, c.y, c.z)
					Blocar.por(c.x, c.y, c.z, Jogador_.B[{"fab": "fabricador", "bau": "bau", "forno": "fornalha", "ger": "ger_carvite"}[t]])
					if t == "bau" and not J.cont.has(k): J.cont[k] = {"t": "bau", "slots": Jogador_.vazios(24)}
					if t == "forno": J.cont[k] = {"t": "forno", "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
					if t == "ger": Jogador_.geradorEm(k)
				Tela_.abrirTela(t, k)
			elif q % 6 == 3 and J.tela and J.tela.t in ["mao", "bancada", "bau", "forno", "ger", "fab"]:
				var l: String = ["inv", "inv", "veste", "mao2", "cont"].pick_random()
				var n := Receitas.lista(l).size()
				if n: Receitas.clicarEspaco(l, randi() % n, randf() < .3, randf() < .3)
		"lutar", "laser":
			if q % 80 == 0:
				var t: String = Vida.MOB.keys().filter(func(k): return Vida.MOB[k].get("mau") and not Vida.MOB[k].get("chefe")).pick_random()
				var a := randf() * TAU
				Vida.criarMob(t, j.p + Vector3(cos(a) * 5, 1, sin(a) * 5))
			var perto = null
			for m in J.mobs:
				if perto == null or m.p.distance_to(j.p) < perto.p.distance_to(j.p): perto = m
			if perto:
				var d: Vector3 = (perto.p + Vector3(0, perto.h * .5, 0) - Jogador_.olho()).normalized()
				j.yaw = atan2(-d.x, -d.z)
				j.pit = asin(clampf(d.y, -1, 1))
			if tarefa == "laser": botao(MOUSE_BUTTON_LEFT, q % 100 < 80)
			else:
				if q % 24 == 0: botao(MOUSE_BUTTON_LEFT, true)
				if q % 24 == 6: botao(MOUSE_BUTTON_LEFT, false)
		"morrer":
			if q == 60:
				Jogador_.renascer()
				_mudou = 1
		"derrubar":
			if q % 100 == 99: _arvore()

# ---------- comparação ----------
func difere(onde: String, a, b) -> int:
	if (a is float or a is int) and (b is float or b is int):
		if absf(float(a) - float(b)) <= 1e-3: return 0
	elif a is Array and b is Array and a.size() == b.size():
		var n := 0
		for i in a.size(): n += difere("%s[%d]" % [onde, i], a[i], b[i])
		return n
	elif a is Dictionary and b is Dictionary:
		var n := 0
		for k in a: n += difere(onde + "." + str(k), a[k], b.get(k))
		for k in b:
			if not a.has(k): n += difere(onde + "." + str(k), null, b[k])
		return n
	elif typeof(a) == typeof(b) and a == b: return 0
	erro("reaberto %s: era %s, ficou %s" % [onde, str(a).left(90), str(b).left(90)])
	return 1

func _initialize() -> void:
	OS.add_logger(Erros.new())
	var a := OS.get_cmdline_user_args()
	seed(int(a[0]) if a else 1)
	Engine.max_fps = 60
	Salvar.pasta = "user://prova-partida-%s" % (a[0] if a else "1")
	roda("%d" % (100 + int(a[0]) if a else 100), float(a[1]) if a.size() > 1 else 100.0, Array(a.slice(2)))

func roda(semente: String, segundos: float, so: Array) -> void:
	var cena = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Partida", semente, 1)
	await pronto("abrir")
	if J.estado != "jogo": Tela_.estado("jogo")
	for k in J.j.mod: J.j.mod[k] = 4
	var id: String = J.id
	var gravado := FileAccess.get_modified_time(Salvar.arquivo("m:" + id))
	var salvou := 0
	if "rapido" in so: # tarefas de 1,5 s, sem dormir nem menu: mais voltas do mesmo ciclo no mesmo tempo
		dura = 1.5
		so.erase("rapido")
		if not so: so = TAREFAS.filter(func(t): return not t in ["dormir", "menu"])
	var lista: Array = so if so else TAREFAS.duplicate()
	var ini := Time.get_ticks_msec()
	var antes := Time.get_ticks_usec()
	var dia0: float = J.dia + J.t
	var proxima := 10.0
	var fim_tarefa := 0.0
	var q := 0
	var fila := []
	var mortes := 0
	anota(0)
	while true:
		var s := (Time.get_ticks_msec() - ini) / 1000.0
		if s >= segundos: break
		if s >= fim_tarefa and not J.dorme and J.estado != "morto":
			if not fila:
				fila = lista.duplicate()
				fila.shuffle()
			comeca(fila.pop_back())
			q = 0
			fim_tarefa = s + dura
		faz(q)
		q += 1
		J.t += 2.0 / 60 / segundos if not J.dorme else 0.0 # dois dias por parte
		await process_frame
		if J.estado == "morto" and tarefa != "morrer" or tarefa == "morrer" and q > 90 and J.estado == "morto": # morreu lutando ou caindo
			mortes += 1
			Jogador_.renascer()
		if tarefa in ["reabrir", "menu"] and q == 1:
			await reabre(id, tarefa == "menu")
			fim_tarefa = 0.0
			bases.append("%.1f MB / %d objetos / %d nós" % [Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, Performance.get_monitor(Performance.OBJECT_COUNT), Performance.get_monitor(Performance.OBJECT_NODE_COUNT)])
			antes = Time.get_ticks_usec()
		var agora := Time.get_ticks_usec()
		var ms := (agora - antes) / 1000.0
		antes = agora
		if not J.pronto:
			await pronto(tarefa)
			antes = Time.get_ticks_usec()
			fim_tarefa = maxf(fim_tarefa, (Time.get_ticks_msec() - ini) / 1000.0 + 1.5)
		elif ms > pior:
			pior = ms
			quando = tarefa + (" " + J.tela.t if J.tela else "")
		if q % 30 == 0:
			confere()
			var g := FileAccess.get_modified_time(Salvar.arquivo("m:" + id))
			if g != gravado:
				gravado = g
				salvou += 1
		if s >= proxima:
			proxima += 10
			anota(s)
	solta_tudo()
	if J.tela: Tela_.fecharTela()
	while J.dorme: await process_frame
	if J.estado == "morto": Jogador_.renascer()
	await pronto("fim")
	anota((Time.get_ticks_msec() - ini) / 1000.0)
	var dias: float = J.dia + J.t - dia0
	# Salvar, reabrir e regravar tem de dar o mesmo arquivo.
	tarefa = "fim"
	confere_salvo(id)
	await pronto("reabrir")
	for i in 120: await process_frame
	if not J.j.chao and not Blocos.NIVEL[Jogador_._em(J.j.p)]: print("  reaberto no ar: ", J.j.p)
	anota((Time.get_ticks_msec() - ini) / 1000.0)
	print("  ao reabrir: ", ", ".join(bases))
	quem_tem_nos()
	if Erros.n: erro("%d erros de script" % Erros.n)
	print("partida %s: %s | tarefas %s | %.1f dias, salvou sozinho %d vezes, morreu lutando %d | faltas: %s" % [semente, "tudo certo" if not ruins else "%d ERROS" % ruins, feito, dias, salvou, mortes, ", ".join(Falta.vistas.keys())])
	Salvar.apagar(id)
	J.id = null
	cena.sair()
	quit(1 if ruins else 0)

# No meio da partida: salva, vai (ou não) ao menu, abre o mesmo mundo e confere que nada se perdeu.
func reabre(id: String, pelo_menu: bool) -> void:
	solta_tudo()
	if J.tela: Tela_.fecharTela()
	if pelo_menu:
		Tela_.pausar()
		if J.estado != "pausa": erro("menu: a pausa não abriu, estado %s" % J.estado)
		Oficina.OF_heranca()
		Salvar.salvar()
		var a = Salvar.ler("m:" + id)
		Tela_.menuInicial()
		for i in 240: await process_frame # quatro segundos de menu, com o cenário
		if J.estado != "menu" or J.j != null: erro("menu: estado %s" % J.estado)
		if not Salvar.carregar(id): erro("menu: não reabriu")
		Salvar.salvar()
		difere("menu", a, Salvar.ler("m:" + id))
	else: confere_salvo(id)
	await pronto("reabrir")
	if J.estado != "jogo": Tela_.estado("jogo")

func confere_salvo(id: String) -> void:
	Oficina.OF_heranca() # abrir o mundo já faz isto, aqui e no original: robô na mochila dá o projeto como pronto
	if not Salvar.salvar(): erro("não salvou")
	var a = Salvar.ler("m:" + id)
	if not Salvar.carregar(id): erro("não reabriu")
	if not Salvar.salvar(): erro("não salvou de novo")
	var n := difere("mundo", a, Salvar.ler("m:" + id))
	if n or tarefa == "fim": print("  reaberto: %d diferenças" % n)
