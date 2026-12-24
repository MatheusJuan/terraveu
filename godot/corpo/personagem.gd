class_name Personagem
# Porte de src/personagem.js: a tela Personagem do menu e a prévia. O perfil vale em todos os mundos e mora em J.OP.pessoa.
# As opções (#aparencia) já vêm montadas na página da frente tela.

static var rascunho = null # a aparência em edição; null com a tela fechada
# a: giro em radianos, 0 de frente. solta: gira sozinha até o jogador girar. zoom: 0 no campo de visão do menu, 1 no do retrato; campo e posto: o do menu e o último usado.
static var PREVIA := {"a": 0.0, "solta": true, "zoom": 0.0, "campo": 0.0, "posto": 0.0}
static var PARADA := {"p": Vector3.ZERO, "v": Vector3.ZERO, "yaw": 0.0, "pit": 0.0, "chao": true}
const LUZ_PREVIA := Vector3(0, 0, 12.5)
static var _ouvida = null
static var _arrasta := false

static func _ouve() -> void:
	var p := Tela_.pagina
	if is_same(_ouvida, p): return
	_ouvida = p
	p.ouvir(p.q("#aparencia"), "input", func(ev):
		var e: Elem = ev.alvo
		if e.atr.name != "traje": trajar({e.atr.name: e.valor})
		else: trajar(Dados.ler("TRAJES").filter(func(q): return q.n == e.valor)[0].cores))
	p.ouvir(p.q("#aparencia"), "click", _cor_livre)
	p.ouvir(p.q("#personagem"), "click", _botao)
	p.ouvir(p.q("#girar"), "focus", func(_ev): # clicar também dá o foco
		PREVIA.solta = false
		girar(0))
	p.ouvir(p.q("#girar"), "mousedown", func(_ev): _arrasta = true)
	p.ouvir(p.raiz, "mousemove", func(ev):
		_arrasta = _arrasta and ev.botoes & 1
		if _arrasta: girar(ev.dx * .012))
static func _botao(ev: Dictionary) -> void:
	var b: Elem = ev.alvo.perto("button")
	var faz = b.dado("pessoa") if b else null
	if faz == "padrao": trajar(Gente.aparenciaValida())
	if faz != "salvar": return
	var antes = J.OP.get("pessoa")
	J.OP.pessoa = rascunho
	if not Salvar.gravar("opcoes", J.OP):
		J.OP.pessoa = antes
		return Tela_.aviso("Não foi possível salvar: o disco está cheio ou bloqueado.")
	Gente.usarAparencia(rascunho)
	Tela_.mostrar("inicio")
# O <input type="color"> do navegador abre um seletor do sistema; aqui abre o do Godot.
static func _cor_livre(ev: Dictionary) -> void:
	var rotulo: Elem = ev.alvo.perto("label")
	var e: Elem = ev.alvo if ev.alvo.tag == "input" else rotulo.achar("input") if rotulo else null
	if not e or e.atr.get("type") != "color": return
	var janela := PopupPanel.new()
	var seletor := ColorPicker.new()
	seletor.edit_alpha = false
	seletor.presets_visible = false
	seletor.sampler_visible = false
	seletor.color = Color.html(e.valor)
	seletor.color_changed.connect(func(c: Color):
		e.valor = "#" + c.to_html(false)
		Tela_.pagina.avisar("input", e))
	janela.add_child(seletor)
	janela.popup_hide.connect(janela.queue_free)
	Tela_.pagina.add_child(janela)
	var r := Tela_.pagina.retangulo(e)
	janela.popup(Rect2i(Vector2i(Tela_.pagina.get_screen_position() + Vector2(r.end.x + 12, r.position.y - 160)), Vector2i.ZERO))

# Marca no lugar, sem refazer a tela: o foco do teclado não se perde.
static func trajar(p: Dictionary) -> void:
	rascunho = (rascunho if rascunho else {}).merged(p, true)
	var traje := ""
	for q in Dados.ler("TRAJES"):
		if not traje and q.cores.keys().all(func(k): return q.cores[k] == rascunho[k]): traje = q.n
	for i in Tela_.S("#aparencia").achar_todos("input"):
		var quer: String = traje if i.atr.name == "traje" else rascunho[i.atr.name]
		if i.atr.type == "radio": Tela_.pagina.marca(i, i.valor == quer)
		elif i.valor != quer or i.atr.type == "color":
			i.valor = quer
			Tela_.pagina.repintar(i)

# Chamada por mostrar(): abre a tela ou, saindo dela por qualquer caminho, desfaz o que não foi salvo.
static func telaPessoa(id: String) -> void:
	if id != "personagem":
		rascunho = null
		return
	_ouve()
	PREVIA.solta = true
	girar(-.45 - PREVIA.a)
	trajar(Gente.aparenciaValida(J.OP.get("pessoa")))
	for i in Tela_.S("#aparencia").achar_todos("input"):
		if i.marcado: return Tela_.pagina.focar(i)

# ---------- prévia ----------
static func girar(da: float) -> void:
	PREVIA.a += da
	var g := posmod(roundi(fmod(rad_to_deg(PREVIA.a), 360)), 360)
	var e := Tela_.S("#girar")
	e.atributo("aria-valuenow", str(g))
	e.atributo("aria-valuetext", "%d graus" % g)
# Desenhada à frente de tudo, no jeito da mão, e não com desenharPessoa: sem árvore na frente e com luz presa à câmera.
static func desenharPrevia(t: float, dt: float) -> void:
	var c := Partes.camera()
	var q := PREVIA
	if not c or not rascunho and not q.zoom: return
	# O campo de visão aperta como numa foto: no do jogo, de perto, a cabeça ficaria deformada.
	# Parte do campo que a câmera do menu pôs neste quadro; se ninguém mexeu, vale o último.
	if not is_equal_approx(c.fov, q.posto): q.campo = c.fov
	q.zoom += ((1 if rascunho else 0) - q.zoom) * minf(1, dt * 7)
	if q.zoom < .003: q.zoom = 0.0
	q.posto = lerpf(q.campo, 34, q.zoom)
	c.fov = q.posto
	if not rascunho: return
	if Tela_.pagina.focado == Tela_.S("#girar"):
		for s in [["ui_left", -1], ["ui_right", 1]]: if Input.is_action_just_pressed(s[0]): girar(s[1] * PI / 12)
	if q.solta: q.a += dt * .5
	Corpo_.luzMao = 1.2
	Corpo_.pontoMao = c.global_position
	var r := Tela_.pagina.retangulo(Tela_.S("#girar"))
	if r.size.x < 100: return # janela estreita: só o painel
	var tela := Vector2(Css.vw, Css.vh)
	var tg := tan(c.fov * PI / 360)
	var alto := minf(r.size.y * .62, r.size.x * .95)
	var d := 1.72 * tela.y / (alto * 2 * tg)
	var x := ((r.position.x + r.end.x) / tela.x - 1) * d * tg * tela.aspect()
	# A inclinação em x desfaz a perspectiva de quem está no canto da tela: de frente é de frente.
	var m := c.global_transform * Transform3D(Basis(Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(-x / d, 0, 1)), Vector3(x, -.86, -d)) * Mat.monta(0, 0, 0, 0, PI + q.a)
	var fora := Gente.posePessoa(Gente.estadoPessoa(PARADA, dt), PARADA, t)
	var mats := Gente.materiais(rascunho)
	for j in Partes.info.JUNTAS:
		if not fora.get(j): Partes.por(Gente.parteDe(j, rascunho), m * Gente.M[j], LUZ_PREVIA, Partes.NA_MAO, null, mats)
	Corpo_.pecaItem("relva", m * Mat.monta(0, -.08, 0, 0, 0, 0, 1.05, .2, 1.05), LUZ_PREVIA, true)
