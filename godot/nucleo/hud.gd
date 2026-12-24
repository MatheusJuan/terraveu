class_name Hud
extends CanvasLayer
# Mira, barra de nove espaços, mochila, avisos, dados de desempenho e a tela de pausa. Cores do jogo; sem os medidores de vida, fome e energia, que não foram portados.

const NOITE := Color("1a2330")
const VIDRO := Color(.13, .176, .243, .82)
const AMBAR := Color("ffb648")
const FRACO := Color("b9c8d8")
var jogo
var dados := false
var _espacos: Array[Button] = []
var _bolsa: Array[Button] = []
var _mochila := PanelContainer.new()
var _pausa := ColorRect.new()
var _mira := Label.new()
var _recado := Label.new()
var _dados := Label.new()
var _carga := Label.new()
var _resta := 0.0
var _icones := {}
var _fps: PackedFloat32Array = []
var _continua: Button
var _qual: Button

func _ready() -> void:
	var t := Theme.new()
	t.default_font_size = 16
	for e in ["normal", "hover", "pressed", "focus"]:
		var s := StyleBoxFlat.new()
		s.bg_color = VIDRO if e != "hover" else VIDRO.lightened(.12)
		s.set_corner_radius_all(12)
		s.set_content_margin_all(10)
		s.set_border_width_all(2 if e == "focus" else 1)
		s.border_color = AMBAR if e == "focus" else Color(.8, .87, .94, .18)
		if e == "focus": s.draw_center = false
		t.set_stylebox(e, "Button", s)
	var raiz := Control.new()
	raiz.theme = t
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(raiz)
	_mira.text = "◎"
	_mira.add_theme_font_size_override("font_size", 22)
	_no_lugar(raiz, _mira, Control.PRESET_CENTER)
	_recado.add_theme_stylebox_override("normal", _placa())
	_no_lugar(raiz, _recado, Control.PRESET_CENTER_TOP, Vector2(0, 90))
	_dados.add_theme_stylebox_override("normal", _placa())
	_dados.add_theme_font_size_override("font_size", 13)
	_no_lugar(raiz, _dados, Control.PRESET_TOP_LEFT, Vector2(16, 16))
	var barra := HBoxContainer.new()
	barra.add_theme_constant_override("separation", 6)
	barra.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in 9:
		_espacos.append(_espaco(barra))
		_espacos[i].mouse_filter = Control.MOUSE_FILTER_IGNORE
	_no_lugar(raiz, barra, Control.PRESET_CENTER_BOTTOM, Vector2(0, -18))
	var grade := GridContainer.new()
	grade.columns = 9
	for i in 27:
		_bolsa.append(_espaco(grade))
		_bolsa[i].pressed.connect(_troca.bind(i))
	var caixa := VBoxContainer.new()
	var ti := Label.new()
	ti.text = "Mochila: clique num item para trocar com o espaço escolhido da barra"
	caixa.add_child(ti)
	caixa.add_child(grade)
	_mochila.add_theme_stylebox_override("panel", _placa())
	_mochila.add_child(caixa)
	_mochila.visible = false
	_no_lugar(raiz, _mochila, Control.PRESET_CENTER)
	_pausa.color = Color(NOITE, .72)
	_pausa.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pausa.visible = false
	raiz.add_child(_pausa)
	_menu()
	_carga.text = "Abrindo o mundo…"
	_carga.add_theme_font_size_override("font_size", 24)
	_no_lugar(raiz, _carga, Control.PRESET_CENTER, Vector2(0, 60))

func _placa() -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = VIDRO
	s.set_corner_radius_all(12)
	s.set_content_margin_all(12)
	return s

func _no_lugar(pai: Control, c: Control, onde: int, d := Vector2.ZERO) -> void:
	pai.add_child(c)
	c.grow_horizontal = Control.GROW_DIRECTION_BOTH if onde != Control.PRESET_TOP_LEFT else Control.GROW_DIRECTION_END
	c.grow_vertical = Control.GROW_DIRECTION_BEGIN if onde == Control.PRESET_CENTER_BOTTOM else Control.GROW_DIRECTION_BOTH if onde == Control.PRESET_CENTER else Control.GROW_DIRECTION_END
	c.set_anchors_and_offsets_preset(onde)
	c.position += d

func _espaco(pai: Control) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(56, 56)
	b.focus_mode = Control.FOCUS_NONE
	b.expand_icon = true
	b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var n := Label.new()
	n.name = "n"
	n.add_theme_font_size_override("font_size", 13)
	n.add_theme_constant_override("outline_size", 5)
	n.add_theme_color_override("font_outline_color", Color.BLACK)
	n.position = Vector2(32, 34)
	b.add_child(n)
	pai.add_child(b)
	return b

func _menu() -> void:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	var titulo := Label.new()
	titulo.text = "Terravéu no Godot"
	titulo.add_theme_font_size_override("font_size", 40)
	titulo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var sub := Label.new()
	sub.text = "Prova de conceito, não é uma versão do jogo.\nUm pedaço do mundo da semente 100: a campina e o vulcão."
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_color", FRACO)
	v.add_child(titulo)
	v.add_child(sub)
	_continua = _botao(v, "Jogar", func(): jogo.jogar())
	_qual = _botao(v, "", func():
		jogo.qual = "baixa" if jogo.qual == "media" else "media"
		jogo.aplicar_qualidade())
	_botao(v, "Recomeçar o mundo (o atual fica guardado de lado)", func(): jogo.recomecar())
	_botao(v, "Salvar e sair", func(): jogo.sair())
	var ajuda := Label.new()
	ajuda.text = "WASD anda · Shift corre · Espaço pula ou nada · C agacha · mouse olha\nbotão esquerdo quebra · botão direito põe · 1 a 9 ou roda escolhe · E mochila\nV troca a câmera · F3 dados · F11 tela cheia · Esc pausa"
	ajuda.add_theme_font_size_override("font_size", 14)
	ajuda.add_theme_color_override("font_color", FRACO)
	ajuda.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(ajuda)
	_no_lugar(_pausa, v, Control.PRESET_CENTER)

func _botao(pai: Control, texto: String, faz: Callable) -> Button:
	var b := Button.new()
	b.text = texto
	b.pressed.connect(faz)
	pai.add_child(b)
	return b

func mostrar_pausa(sim: bool) -> void:
	_pausa.visible = sim
	if sim: _continua.grab_focus()

func mochila_aberta() -> bool: return _mochila.visible

func abrir_mochila(sim: bool) -> void:
	_mochila.visible = sim
	if not jogo.op.has("teste"): Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if sim else Input.MOUSE_MODE_CAPTURED

func _troca(i: int) -> void:
	while jogo.inv.size() < 27: jogo.inv.append(null)
	var s = jogo.inv[i]
	jogo.inv[i] = jogo.inv[jogo.sel]
	jogo.inv[jogo.sel] = s

func recado(t: String, seg := 2.2) -> void:
	_recado.text = t
	_resta = seg

func icone(k: String) -> Texture2D:
	if not _icones.has(k):
		var id := int(jogo.itens[k].bloco)
		_icones[k] = ImageTexture.create_from_image(Texturas.cor.get_layer_data(int(Blocos.lista[id].tex[1]))) if id else null
	return _icones[k]

func _preenche(b: Button, s, escolhido: bool) -> void:
	b.icon = icone(s.k) if s else null
	b.text = "" if not s or b.icon else jogo.itens[s.k].n.left(5)
	b.tooltip_text = jogo.itens[s.k].n if s else ""
	b.get_node("n").text = str(int(s.n)) if s else ""
	b.modulate = Color.WHITE if escolhido else Color(.82, .82, .82)
	b.scale = Vector2.ONE * (1.1 if escolhido else 1.0)
	b.pivot_offset = b.size / 2

func atualizar(dt: float) -> void:
	_carga.visible = jogo.estado == "carregando"
	_mira.visible = jogo.estado == "jogo" and jogo.j.vista != 2
	_resta -= dt
	_recado.visible = _resta > 0
	for i in 9: _preenche(_espacos[i], jogo.inv[i], i == jogo.sel)
	if _mochila.visible:
		for i in 27: _preenche(_bolsa[i], jogo.inv[i] if i < jogo.inv.size() else null, i == jogo.sel)
	if _pausa.visible: _qual.text = "Qualidade: " + jogo.QUALIDADES[jogo.qual].nome
	_fps.append(dt)
	if _fps.size() > 60: _fps.remove_at(0)
	_dados.visible = dados
	if dados:
		var p: Vector3 = jogo.j.corpo.p
		var soma := 0.0
		for f in _fps: soma += f
		_dados.text = "%d FPS · %.1f ms\n%s · %s\n%.1f, %.1f, %.1f\nchunks à vista: %d · trocas: %d\nmalha refeita em %.0f ms (média), %.0f ms até aparecer (pior)" % [_fps.size() / soma, soma / _fps.size() * 1000, jogo.QUALIDADES[jogo.qual].nome, RenderingServer.get_video_adapter_name(), p.x, p.y, p.z, jogo.terreno.mundo.c.size(), jogo.terreno.ed.size(), jogo.terreno.medidas.refazer / maxi(1, jogo.terreno.medidas.refeitos), jogo.terreno.medidas.espera]
