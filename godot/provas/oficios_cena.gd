extends SceneTree
# Joga pela cena principal, com teclado e mouse de verdade: aparência no menu, corpo com V, placa, mercador e construtor.
#   node godot/ferramentas/vez.mjs leve provas/oficios_cena.gd
#   node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs '' oficios_cena"   com imagens em godot/saida/oficios/cena-*.png
var saida := ""
var ruins := 0
func confere(o_que: String, certo: bool, extra = "") -> void:
	print("  ", "certo  " if certo else "ERRADO ", o_que, " ", extra)
	if not certo: ruins += 1
func espera(seg: float) -> void:
	await create_timer(seg).timeout
	await process_frame
func foto(nome: String) -> void:
	if not saida: return
	await espera(.7)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/cena-%s.png" % [saida, nome])

# ---------- teclado e mouse, pela entrada do Godot ----------
func tecla(k: Key, letra := "", solta := true) -> void:
	for ap in ([true, false] if solta else [true]):
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.unicode = letra.unicode_at(0) if letra and ap else 0
		e.pressed = ap
		Input.parse_input_event(e)
		for i in 2: await process_frame
func escreve(t: String) -> void:
	for c in t: await tecla(OS.find_keycode_from_string(c.to_upper()) if c != " " else KEY_SPACE, c)
func mouse(p: Vector2, b := 0, ap := false, dx := Vector2.ZERO) -> void:
	var e: InputEventMouse = InputEventMouseButton.new() if b else InputEventMouseMotion.new()
	e.position = p
	e.global_position = p
	if b:
		e.button_index = b
		e.pressed = ap
		e.button_mask = 1 if ap else 0
	else:
		e.relative = dx
		e.button_mask = 1 if dx != Vector2.ZERO else 0
	Input.parse_input_event(e)
	for i in 2: await process_frame
func acha(onde: String) -> Elem: return Tela_.S(onde)
func clica(onde: String) -> void:
	var e := acha(onde)
	if not e: return confere("achar " + onde, false)
	if e.tag == "input" and e.perto("label"): e = e.perto("label") # o rádio é invisível; quem se clica é o rótulo
	var p := Tela_.pagina.get_global_transform_with_canvas() * Tela_.pagina.retangulo(e).get_center()
	await mouse(p)
	await mouse(p, MOUSE_BUTTON_LEFT, true)
	await mouse(p, MOUSE_BUTTON_LEFT, false)
func direito() -> void: # no jogo o clique vai para a mira
	for ap in [true, false]: await mouse(root.get_visible_rect().size / 2, MOUSE_BUTTON_RIGHT, ap)
	await espera(.3)

func pronto() -> bool:
	for i in 3000:
		if J.pronto and J.chegada == null: return true
		await process_frame
	return false

func _initialize() -> void:
	for a in OS.get_cmdline_user_args(): if a.begins_with("--saida="): saida = a.trim_prefix("--saida=")
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-oficios-%d" % OS.get_process_id())
	AudioServer.set_bus_mute(0, true)
	await process_frame # sem janela, o tamanho pedido antes do primeiro quadro não vale
	if not saida: root.size = Vector2i(1280, 720)
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await espera(3)
	await menu()
	Salvar.criarMundo("Ofícios", "100", 1)
	confere("o mundo abre", await pronto())
	Tela_.estado("jogo")
	await espera(1.5)
	await corpo()
	await placa()
	await mercador()
	await construtor()
	print("ofícios pela cena: ", "TUDO CERTO" if not ruins else "%d ERRADOS" % ruins)
	J.id = null
	cena.queue_free()
	await process_frame
	quit(1 if ruins else 0)

func menu() -> void:
	await clica('#menu [data-ir="personagem"]')
	confere("abre a tela Personagem", Personagem.rascunho != null)
	await clica('#aparencia [value="Campina"]')
	await clica('#aparencia [value="moicano"]')
	await clica('#aparencia [name="cabelo"][value="#4f8fe8"]')
	var r: Dictionary = Personagem.rascunho
	confere("trocar traje, corte e cor do cabelo", r.escuro == "#2f5246" and r.corte == "moicano" and r.cabelo == "#4f8fe8", [r.escuro, r.corte, r.cabelo])
	await clica('#aparencia [name="acento"]')
	var j: Array = Tela_.pagina.get_children().filter(func(c): return c is PopupPanel)
	confere("a cor livre abre o seletor", j.size() == 1)
	if j:
		j[0].get_child(0).color_changed.emit(Color.html("#b98cff"))
		j[0].hide()
	confere("a cor livre muda o detalhe", Personagem.rascunho.acento == "#b98cff", Personagem.rascunho.acento)
	var g := Tela_.pagina.retangulo(acha("#girar")).get_center()
	await mouse(g)
	await mouse(g, MOUSE_BUTTON_LEFT, true)
	var a: float = Personagem.PREVIA.a
	await mouse(g + Vector2(50, 0), 0, false, Vector2(50, 0))
	confere("arrastar gira a prévia", is_equal_approx(Personagem.PREVIA.a - a, .6), Personagem.PREVIA.a - a)
	await mouse(g + Vector2(50, 0), MOUSE_BUTTON_LEFT, false)
	await mouse(g, 0, false, Vector2.ZERO)
	a = Personagem.PREVIA.a
	await espera(.4)
	confere("depois de girar ela fica parada", Personagem.PREVIA.a == a)
	await tecla(KEY_RIGHT)
	await tecla(KEY_RIGHT)
	await tecla(KEY_LEFT)
	confere("as setas giram quinze graus", is_equal_approx(Personagem.PREVIA.a - a, PI / 12), Personagem.PREVIA.a - a)
	await foto("menu")
	await clica('#personagem [data-pessoa="salvar"]')
	confere("salvar grava e volta ao início", J.OP.pessoa.corte == "moicano" and Salvar.ler("opcoes").pessoa.acento == "#b98cff" and Personagem.rascunho == null)

func corpo() -> void:
	J.t = .2
	await tecla(KEY_V)
	await espera(.5)
	Partes.anota = []
	await process_frame
	await process_frame
	var l: Array = Partes.anota.map(func(p): return p[0])
	Partes.anota = null
	confere("V mostra o corpo com o corte escolhido", J.vista == 1 and l.any(func(n): return n.begins_with("gente/") and n.ends_with("/moicano")), J.vista)
	confere("o corpo usa a aparência salva", Gente.minha == J.OP.pessoa)
	await foto("corpo-costas")
	await tecla(KEY_V)
	await foto("corpo-frente")
	await tecla(KEY_V)
	confere("a terceira vez volta à primeira pessoa", J.vista == 0)

func placa() -> void:
	J.j.inv[J.j.sel] = Itens.novo("letreiro", 2)
	J.j.pit = -.75
	await espera(.3)
	for i in 8: # procura um lado livre para pôr
		J.j.yaw = i * PI / 4
		await espera(.15)
		if J.alvo and Fazenda.bl(J.alvo.id).get("solido", true): await direito()
		if J.cont.values().any(func(c): return c.get("t") == "placa"): break
	var k = null
	for q in J.cont: if J.cont[q].get("t") == "placa": k = q
	confere("pôr a placa", k != null, k)
	if k == null: return
	if not J.tela: await direito()
	confere("a placa abre para escrever", J.tela != null and J.tela.t == "placa" and Tela_.S("#textoPlaca").campo != null and Tela_.S("#textoPlaca").campo.has_focus())
	await escreve("jardim e mina")
	confere("escrever j, e e m não fecha a tela nem abre outra", J.tela != null and J.tela.t == "placa" and Tela_.S("#textoPlaca").valor == "jardim e mina", Tela_.S("#textoPlaca").valor if Tela_.S("#textoPlaca") else "")
	await foto("placa-escrita")
	await tecla(KEY_ENTER)
	confere("Enter grava e volta ao jogo", J.cont[k].texto == "jardim e mina" and J.estado == "jogo", [J.cont[k].texto, J.estado])
	var l := Tela_.S("#letreiros").criancas.filter(func(e): return not e.oculto).map(func(e): return e.texto)
	confere("o texto aparece sobre a placa", "jardim e mina" in l, l)
	await foto("placa-mundo")
	Salvar.salvar()
	var id: String = J.id
	Tela_.menuInicial()
	await espera(.5)
	confere("o mundo reabre", Salvar.carregar(id) and await pronto())
	Tela_.estado("jogo")
	confere("a placa continua escrita", J.cont.has(k) and J.cont[k].texto == "jardim e mina")
	await espera(1)

func mercador() -> void:
	J.criativo = true
	var e = null
	for r in range(0, 4000, 160): # o posto mais perto
		for n in maxi(1, r / 80):
			var a := TAU * n / maxi(1, r / 80)
			for q in J.g.estruturasPerto(cos(a) * r, sin(a) * r): if q.tipo in ["fazendeiro", "minerador"]: e = q
			if e: break
		if e: break
	confere("há um posto no mundo", e != null, e.tipo if e else "")
	if not e: return
	J.t = .2
	Oficios.viajar([e.x, e.h + 1, e.z + 2], 0)
	confere("a viagem até ele chega", await pronto())
	J.estado = "jogo"
	J.voa = true
	J.j.p = Vector3(e.x + .5, e.h + 1.01, e.z + 3)
	J.j.v = Vector3.ZERO
	J.j.yaw = 0.0
	J.j.pit = 0.0
	J.j.inv[J.j.sel] = null
	J.mobs = []
	await espera(.5)
	await direito()
	confere("o clique abre a conversa", J.tela != null and J.tela.t == "troca", J.tela.t if J.tela else "")
	if not J.tela: return
	var l: Array = J.tela.lista
	await tecla(KEY_2)
	confere("2 faz a segunda pergunta", J.tela.get("falou") is int and J.tela.falou == l[1], J.tela.get("falou"))
	await tecla(KEY_KP_1)
	confere("1 do teclado numérico faz a primeira", J.tela.get("falou") is int and J.tela.falou == l[0], J.tela.get("falou"))
	await tecla(KEY_9)
	confere("9 não tem resposta e não faz nada", J.tela.falou == l[0])
	var n := Tela_.todos(".opcao").size()
	await tecla(KEY_1 + n - 2)
	confere("a penúltima abre a negociação", J.tela.get("aba") == "trocas", n)
	await foto("mercador")
	await tecla(KEY_1)
	confere("1 volta à conversa", J.tela.get("aba") == "conversa")
	await tecla(KEY_1 + Tela_.todos(".opcao").size() - 1)
	confere("a última se despede", J.tela == null and J.estado == "jogo", J.estado)

func construtor() -> void:
	Oficios.kitConstrutor()
	J.j.sel = 0
	await tecla(KEY_4)
	confere("no jogo, 4 escolhe a quarta vaga", J.j.sel == 3, J.j.sel)
	await tecla(KEY_E)
	confere("E abre o construtor", J.tela != null and J.tela.t == "criativo")
	await tecla(KEY_7)
	confere("com ele aberto, 7 não muda nada, como no original", J.j.sel == 3 and J.tela != null)
	await clica("#buscaCat")
	await escreve("ped 3")
	confere("na busca, letra e número são texto", Oficios.catBusca == "ped 3" and J.tela != null, Oficios.catBusca)
	for i in 2: await tecla(KEY_BACKSPACE)
	confere("a busca filtra o catálogo", Tela_.todos("[data-dar]").size() > 0 and Tela_.todos("[data-dar]").all(func(b): return "ped" in Oficios.semAcento(b.dado("dar") + Itens.itens[b.dado("dar")].n)), Tela_.todos("[data-dar]").size())
	var vistos := func() -> bool: return Tela_.todos("[data-dar]").all(func(b): return Tela_.pagina.retangulo(b).size.x > 50)
	confere("o que a busca achou aparece na lista", vistos.call(), Tela_.pagina.retangulo(Tela_.todos("[data-dar]")[0]))
	await foto("construtor")
	await clica('#tela [data-cat="Comida"]')
	confere("trocar de aba mostra os itens dela", vistos.call() and Oficios.catBusca == "" and Tela_.todos("[data-dar]").size() > 10, Tela_.todos("[data-dar]").size())
	await foto("construtor-comida")
	await clica('#tela [data-acao="fechar"]')
	confere("o X fecha", J.tela == null)
