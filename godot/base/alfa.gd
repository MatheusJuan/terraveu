extends Control
# A cena do porte: junta a Tela, o terreno e o laço. As regras estão nas classes das frentes; aqui só se liga uma à outra.
#   -- --direto[=semente]  cria um mundo e entra sem passar pelo menu    --qualidade=baixa|media    --teste  sem som    --quadros=N  sai depois de N quadros prontos e conta o que falta    --foto=<png>  guarda o último quadro
const QUALIDADES := preload("res://nucleo/jogo.gd").QUALIDADES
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
	get_tree().auto_accept_quit = false
	if op.has("teste"): AudioServer.set_bus_mute(0, true)
	Blocos.carregar()
	add_child(tela)
	if op.has("qualidade"): J.OP.qual = op.qualidade
	if J.OP.qual == null or not QUALIDADES.has(J.OP.qual): J.OP.qual = "media"
	Malhas.preparar(QUALIDADES[J.OP.qual].relevo)
	Partes.cam = tela.camera
	Laco.liga()
	tela.mundo.add_child(MagiasDesenho.new())
	Laco.tente(Desenho, "monta", [tela.mundo])
	Laco.tente(Tela_, "monta", [self])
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
	terreno.pronto.connect(func(): J.pronto = true, CONNECT_ONE_SHOT)
	aplicar_qualidade()

func aplicar_qualidade() -> void:
	var q: Dictionary = QUALIDADES[J.OP.qual]
	Malhas.preparar(q.relevo, q.ssr)
	RenderingServer.directional_shadow_atlas_set_size(q.sombra, false)
	tela.escala = q.escala
	tela.alisa = q.fxaa
	tela.passos_nuvem = q.nuvens
	tela.passos_raio = q.raios
	tela.sol.directional_shadow_max_distance = q.dist * 16
	if tela.is_node_ready(): tela.ajustar()
	if terreno: terreno.mudar_qualidade(q.dist, q.mato, q.longe)

func _process(dt: float) -> void:
	if J.epoca != _epoca: _troca_mundo()
	if op.has("direto") and J.j and J.estado == "menu": J.estado = "jogo" # enquanto a frente tela não entrega entrarJogo()
	Laco.quadro(dt)
	if terreno and J.j: terreno.atualizar(tela.camera.global_position if J.pronto else J.j.p)
	if op.has("quadros") and J.pronto:
		_n += 1
		if _n >= int(op.quadros):
			if op.has("foto"): get_viewport().get_texture().get_image().save_png(op.foto)
			print("quadros %d, fps %d, criaturas %d, faltas %d: %s" % [_n, Engine.get_frames_per_second(), J.mobs.size(), Falta.vistas.size(), ", ".join(Falta.vistas.keys())])
			sair()

func _unhandled_input(e: InputEvent) -> void:
	if Entrada.evento(e): get_viewport().set_input_as_handled()

func _notification(q: int) -> void:
	if q == NOTIFICATION_WM_CLOSE_REQUEST: sair()
	elif q == NOTIFICATION_APPLICATION_FOCUS_OUT: Entrada.perdeu_foco()

func sair() -> void:
	if J.id: Salvar.salvar()
	get_tree().quit()

func _exit_tree() -> void:
	Malhas.materiais.clear()
	Texturas.soltar()
