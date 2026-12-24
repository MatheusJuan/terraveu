extends Control
# A cena do porte: junta a Tela, o terreno e o laço. As regras estão nas classes das frentes; aqui só se liga uma à outra.
#   -- --direto[=semente]  cria um mundo e entra sem passar pelo menu    --qualidade=baixa|media    --teste  sem som    --quadros=N  sai depois de N quadros prontos e conta o que falta    --foto=<png>  guarda o último quadro
var op := {}
var tela := Tela.new()
var terreno: Terreno
var _epoca := -1
var _n := 0

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	for a in OS.get_cmdline_user_args():
		var p := a.trim_prefix("--").split("=", true, 1)
		op[p[0]] = p[1] if p.size() > 1 else "1"
	if op.has("pasta"): Salvar.pasta = op.pasta
	elif op.has("teste") or op.has("direto"): Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-alfa-teste") # teste não escreve onde se joga
	get_tree().auto_accept_quit = false
	if op.has("teste"): AudioServer.set_bus_mute(0, true)
	Blocos.carregar()
	add_child(tela)
	if op.has("qualidade"): J.OP.qual = op.qualidade
	if not Tela.QUAL.has(J.OP.qual): # primeira vez: pelo tipo de placa, como no original
		J.OP.qual = "alta" if RegEx.create_from_string("(?i)NVIDIA|GeForce|Radeon RX|Arc|Apple M").search(RenderingServer.get_video_adapter_name()) else "media"
	Malhas.preparar(Tela.QUAL[J.OP.qual].relevo)
	Partes.cam = tela.camera
	Boneco.raiz = tela.mundo
	Laco.liga()
	tela.mundo.add_child(MagiasDesenho.new())
	Laco.tente(Tela_, "monta", [self])
	if op.has("qualidade"): J.OP.qual = op.qualidade # vale mais que a opção salva
	if op.has("relato"):
		Entrada.solto = true
		add_child(load("res://roteiros/relato.gd").new())
	if op.has("sol"):
		var l: Node = load("res://roteiros/lado_sol.gd").new()
		l.cena = self
		return add_child(l)
	if op.has("bancada"):
		var b: Node = load("res://roteiros/bancada_alfa.gd").new()
		b.cena = self
		return add_child(b)
	if op.has("direto"): Salvar.criarMundo("Alfa", "100" if op.direto == "1" else op.direto, 1)
	else: Tela_.menuInicial()

# Mundo novo ou carregado: o terreno antigo sai, o novo mostra J.m.
func _troca_mundo() -> void:
	_epoca = J.epoca
	if terreno: terreno.queue_free()
	terreno = null
	if J.m == null: return
	terreno = Terreno.new()
	terreno.mundo = J.m
	tela.mundo.add_child(terreno)
	terreno.pronto.connect(func(): J.pronto = true)
	aplicar_qualidade()

func aplicar_qualidade() -> void:
	var q: Dictionary = tela.qualidade(J.OP.qual, J.OP.dist)
	Malhas.preparar(q.relevo, q.ssr)
	if terreno: terreno.mudar_qualidade(q.dist, q.mato, q.longe)

func _process(dt: float) -> void:
	if J.epoca != _epoca: _troca_mundo()
	Laco.quadro(dt)
	if terreno and J.j and not J.pronto and terreno.aberto(): terreno.recarregar()
	if terreno and J.j: terreno.atualizar(tela.camera.global_position if J.pronto else J.j.p)
	if op.has("quadros") and (J.pronto or not op.has("direto")):
		_n += 1
		if _n == 2: _arruma()
		if _n >= int(op.quadros):
			if op.has("foto"): get_viewport().get_texture().get_image().save_png(op.foto)
			print("quadros %d, fps %d, criaturas %d, faltas %d: %s" % [_n, Engine.get_frames_per_second(), J.mobs.size(), Falta.vistas.size(), ", ".join(Falta.vistas.keys())])
			sair()

# Situação para foto: --hora=0.8 (0 a 1)  --chuva=1|2|3  --mostra=lobo,golem (em fila, à frente)  --tela=mochila
func _arruma() -> void:
	if op.has("hora"): J.t = float(op.hora)
	if op.has("chuva"): J.clima = {"chove": true, "i": 1.0, "n": int(op.chuva), "t": 1e9}
	if op.has("tela"): Tela_.abrirTela(op.tela)
	if op.has("mostra"):
		var q: PackedStringArray = op.mostra.split(",")
		for i in q.size():
			var f := Vector3(-sin(J.j.yaw), 0, -cos(J.j.yaw))
			Vida.criarMob(q[i], J.j.p + f * 6 + f.cross(Vector3.UP) * (i - (q.size() - 1) / 2.0) * 2.5 + Vector3.UP)

func _unhandled_input(e: InputEvent) -> void:
	if Entrada.evento(e): get_viewport().set_input_as_handled()

func _notification(q: int) -> void:
	if q == NOTIFICATION_WM_CLOSE_REQUEST: sair()
	elif q == NOTIFICATION_APPLICATION_FOCUS_OUT: Entrada.perdeu_foco()

func sair() -> void:
	if J.id: Salvar.salvar()
	J.mobs = []
	get_tree().quit()

func _exit_tree() -> void:
	Malhas.materiais.clear()
	Texturas.soltar()
	Fecho.soltar() # por último: sem isto o Godot cai depois de fechar
