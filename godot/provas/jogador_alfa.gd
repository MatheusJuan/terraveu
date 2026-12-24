extends SceneTree
# Joga pela cena principal da alfa, sem janela: cria um mundo, anda, quebra, coloca, salva, volta a abrir e confere que nada mudou.
#   node godot/ferramentas/vez.mjs leve provas/jogador_alfa.gd [-- semente]
const Erros := preload("res://provas/jogador_erros.gd")
var ruins := 0
var posto := Vector3.ZERO # centro do último lugar onde coloca() clicou
var cena: Node

func confere(o_que: String, certo: bool, extra = "") -> void:
	print("  ", "certo " if certo else "ERRADO ", o_que, " ", extra)
	if not certo: ruins += 1

func _initialize() -> void:
	OS.add_logger(Erros.new())
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-alfa-%d" % OS.get_process_id()) # as frentes rodam esta prova ao mesmo tempo
	var dir := Salvar.pasta.path_join("saves")
	if DirAccess.dir_exists_absolute(dir):
		for f in DirAccess.get_files_at(dir): DirAccess.remove_absolute(dir.path_join(f))
	roda()

# Em quadros de 1/60 s: sem janela o Godot roda bem mais rápido que isso.
func espera(quadros: int) -> void:
	var ate := Time.get_ticks_msec() + quadros * 1000 / 60.0
	for i in quadros: await process_frame
	while Time.get_ticks_msec() < ate: await process_frame

func assenta() -> void:
	for i in 60:
		await espera(3)
		if J.j.chao and absf(J.j.v.x) + absf(J.j.v.z) < .01: return

func pronto() -> bool:
	for i in 1500:
		if J.pronto: return true
		await process_frame
	return false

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

# Escolhe o espaço `i` da barra e clica com o direito no chão, até o item ser gasto.
func coloca(i: int) -> String:
	escolhe(i)
	var antes: int = J.j.inv[i].n
	var onde := ""
	J.j.pit = -.7
	for volta in 5: # numa flor, parede colada ou bicho parado, o jogo recusa: tenta outros lados
		for q in 16:
			await espera(2)
			if J.alvo and J.alvo.n.y == 1 and Itens.blocos[J.alvo.id].tipo == 1: break
			J.j.yaw += TAU / 16
		onde = "mira %s, jogador %s, bicho na mira %s, estado %s" % [J.alvo, J.j.p, J.alvoMob != null, J.estado]
		if J.alvo: posto = Vector3(J.alvo.x, J.alvo.y, J.alvo.z) + Vector3(J.alvo.n) + Vector3(.5, .5, .5)
		await direito()
		if J.j.inv[i] == null or J.j.inv[i].n < antes: break
		J.j.yaw += 1.0
	return onde

func escolhe(i: int) -> void:
	tecla(KEY_1 + i, true)
	tecla(KEY_1 + i, false)

func direito() -> void:
	botao(MOUSE_BUTTON_RIGHT, true)
	await espera(2)
	botao(MOUSE_BUTTON_RIGHT, false)

func clica() -> void:
	botao(MOUSE_BUTTON_LEFT, true)
	botao(MOUSE_BUTTON_LEFT, false)

func olha(p: Vector3) -> void:
	var d := (p - Jogador_.olho()).normalized()
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = asin(d.y)

# Golpe da 1.61: o clique arma, o dano só chega no fim da descida, e clicar antes da recarga não vale.
func golpe() -> void:
	J.j.inv[2] = Itens.novo("mac_pedra")
	escolhe(2)
	J.j.pit = 1.2 # para o céu
	await espera(3)
	clica()
	confere("golpeia o ar", J.atq != null and J.atq.m == null)
	while J.atq or J.recarga > 0: await process_frame
	var m: Dictionary = Vida.criarMob("bolim", J.j.p + Vector3(1.6, .1, 0))
	for i in 120:
		olha(m.p + Vector3(0, m.h / 2.0, 0))
		await process_frame
		if is_same(J.alvoMob, m): break
	var vida: float = m.vida
	clica()
	confere("o clique arma o golpe, sem dano ainda", J.atq != null and is_same(J.atq.m, m) and m.vida == vida, J.alvoMob != null)
	var total: float = J.recarga
	var combo = J.combo
	await process_frame
	clica()
	confere("clicar antes da recarga não golpeia de novo", J.combo == combo)
	while J.atq and m.vida == vida:
		olha(m.p + Vector3(0, m.h / 2.0, 0))
		await process_frame
	var levou: float = total - J.recarga
	confere("o machado acerta no fim da descida, a 0,64 s", m.vida < vida and absf(levou - 1.1 * .9 * .65) < .07, [vida, m.vida, levou])

func trilho() -> void:
	J.j.inv[3] = Itens.novo("trilho", 2)
	J.j.inv[4] = Itens.novo("vagonete", 1)
	var onde: String = await coloca(3)
	olha(posto) # na beirada do chão o raio passa ao lado do trilho, que ocupa de 0,15 a 0,85
	await espera(3)
	var a = J.alvo
	confere("deita o trilho", a != null and Itens.blocos[a.id].k.begins_with("trilho_"), [a, onde])
	escolhe(4)
	await espera(2)
	var soltos: int = J.solto.size()
	await direito()
	confere("o vagonete toma o lugar do trilho, que cai", a != null and J.m.pegar(a.x, a.y, a.z) == Jogador_.B.vagonete and J.j.inv[4] == null and (J.solto.size() > soltos or J.j.inv[3].n > 1), [J.j.inv[3], J.j.inv[4]])

func roda() -> void:
	cena = load("res://cenas/alfa.tscn").instantiate()
	cena.op = {}
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Prova", OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args() else "100", 1)
	confere("o mundo abre", await pronto())
	J.estado = "jogo"
	for i in 600: # sem janela os quadros são curtos: espera encostar
		await process_frame
		if J.j.chao: break
	var de: Vector3 = J.j.p
	confere("fica em pé no chão", J.j.chao, J.j.p)
	tecla(KEY_W, true)
	await espera(60)
	tecla(KEY_W, false)
	confere("anda com W", Vector2(J.j.p.x - de.x, J.j.p.z - de.z).length() > 1, J.j.p.distance_to(de))
	tecla(KEY_SPACE, true)
	var topo: float = J.j.p.y
	for i in 30:
		await process_frame
		topo = maxf(topo, J.j.p.y)
	tecla(KEY_SPACE, false)
	confere("pula com Espaço", topo > de.y + .5 or topo - J.j.p.y > .5, topo)
	await espera(60)
	# Olha para o chão à frente e quebra segurando o botão.
	J.j.pit = -1.35
	await assenta()
	await espera(3)
	for i in 16: # mato não solta nada: procura chão de verdade em volta
		if J.alvo and Itens.blocos[J.alvo.id].tipo == 1 and Itens.blocos[J.alvo.id].drop != null: break
		J.j.yaw += TAU / 16
		await espera(3)
	var a = J.alvo
	confere("tem bloco na mira", a != null, a)
	if a:
		botao(MOUSE_BUTTON_LEFT, true)
		for i in 200:
			await espera(3)
			if J.m.pegar(a.x, a.y, a.z) != a.id: break
		botao(MOUSE_BUTTON_LEFT, false)
		confere("quebra segurando o botão", J.m.pegar(a.x, a.y, a.z) != a.id)
		confere("a troca fica anotada para salvar", J.ed.size() > 0, J.ed.size())
	tecla(KEY_W, true) # o item cai no buraco: chega perto para puxar
	await espera(60)
	tecla(KEY_W, false)
	await espera(60)
	confere("recolhe o que caiu", J.j.inv.filter(func(s): return s != null).size() > 1, J.j.inv.slice(0, 4))
	J.j.inv[1] = Itens.novo("obsidiana", 5) # bloco 259: não cabe em um byte
	var onde: String = await coloca(1)
	confere("coloca bloco com o botão direito", J.j.inv[1].n == 4, [J.j.inv[1], onde])
	var novo := Vector3i(posto.floor())
	var obsidiana := func() -> bool: return J.m.pegar(novo.x, novo.y, novo.z) == Jogador_.B.obsidiana
	confere("o bloco colocado é o de número %d" % Jogador_.B.obsidiana, Jogador_.B.obsidiana > 255 and obsidiana.call(), J.m.pegar(novo.x, novo.y, novo.z))
	# Vai a 200 blocos e volta: a troca tem de continuar lá, como em chunks() do original. Hoje o Terreno prende na memória o chunk mexido.
	var casa: Vector3 = J.j.p
	for lugar in [Vector3(casa.x + 200, 100, casa.z), casa]:
		for i in 400:
			J.j.p = lugar
			J.j.v = Vector3.ZERO
			J.j.pico = lugar.y
			await process_frame
			if i > 60 and J.m.chunk(floori(lugar.x) >> 4, floori(lugar.z) >> 4) != null and (lugar == casa or J.m.chunk(a.x >> 4, a.z >> 4) == null): break
		if lugar != casa: print("  longe, o chunk mexido ", "saiu da memória" if J.m.chunk(a.x >> 4, a.z >> 4) == null else "ficou na memória")
	confere("de volta, o bloco quebrado continua quebrado", J.m.pegar(a.x, a.y, a.z) != a.id, J.m.pegar(a.x, a.y, a.z))
	confere("e a obsidiana continua lá", obsidiana.call(), J.m.pegar(novo.x, novo.y, novo.z))
	await espera(20)
	confere("salva", Salvar.salvar())
	var id: String = J.id
	var p: Vector3 = J.j.p
	var ed := J.ed.duplicate(true)
	var inv: Array = J.j.inv.duplicate(true)
	confere("está na lista de mundos", Salvar.ler("mundos", []).any(func(w): return w.id == id and w.nome == "Prova"))
	J.ed = {}
	confere("reabre", Salvar.carregar(id))
	confere("no mesmo lugar", J.j.p.distance_to(p) < .01, J.j.p)
	confere("com as mesmas trocas e a mesma mochila", J.ed == ed and J.j.inv == inv)
	confere("o mundo reaberto fica pronto", await pronto())
	J.estado = "jogo"
	await espera(30)
	if a: confere("o bloco quebrado continua quebrado", J.m.pegar(a.x, a.y, a.z) != a.id, J.m.pegar(a.x, a.y, a.z))
	confere("a obsidiana volta com o mundo reaberto", obsidiana.call(), J.m.pegar(novo.x, novo.y, novo.z))
	Blocar.por(novo.x, novo.y, novo.z, 0) # já conferida: conforme onde o jogador para, ela tapava o trilho
	confere("não cai pelo chão", absf(J.j.p.y - p.y) < 1, J.j.p)
	await golpe()
	await trilho()
	# Morrer e renascer: a tela de carga fecha e o jogo continua.
	J.j.inv0 = 0.0
	Jogador_.ferir(99, "caiu de muito alto", 0, 0, true)
	confere("morre, com o motivo na tela", J.estado == "morto" and "caiu de muito alto" in Tela_.S("#morte p").texto, Tela_.S("#morte p").texto)
	Jogador_.renascer()
	confere("renasce e o mundo volta a ficar pronto", await pronto(), [J.estado, J.j.p])
	var antes: Vector3 = J.j.p
	J.j.p.y += 1
	await espera(60)
	confere("depois de renascer o jogo anda", J.j.p.y < antes.y + .9, J.j.p)
	confere("nenhum erro de script", Erros.n == 0, Erros.n)
	print("jogador na alfa: ", "tudo certo" if not ruins else "%d erros" % ruins, " | falta: ", ", ".join(Falta.vistas.keys()))
	J.id = null
	cena.sair()
	quit(1 if ruins else 0)
