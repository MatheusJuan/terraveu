class_name Pessoa
# A tela Personagem do menu (src/personagem.js). O perfil vale em todos os mundos e mora em J.OP.pessoa: sete cores "#rrggbb" e o nome do corte.
# O corpo, as poses e a validação são de Gente, da frente dos ofícios.

static var rascunho = null # a aparência em edição; null com a tela fechada
static var PREVIA := {"a": 0.0, "solta": true, "zoom": 0.0}
static var _parada := {}
static var _arrasta := false
static func S(s: String) -> Elem: return Tela_.S(s)
static func _campos() -> Array[Elem]: return S("#aparencia").achar_todos("input")

static func monta() -> void:
	var p := Tela_.pagina
	p.ouvir(S("#aparencia"), "input", _escolhe)
	p.ouvir(S("#personagem"), "click", _botao)
	p.ouvir(S("#girar"), "mousedown", _pega)
	p.ouvir(S("#girar"), "focus", func(_ev): PREVIA.solta = false)
	p.ouvir(p.raiz, "mouseup", func(_ev): _arrasta = false)
	p.ouvir(p.raiz, "mousemove", func(ev): if _arrasta and rascunho: girar(ev.dx * .012))
	Frentes.nova({"nome": "pessoa", "desenhar": func(t): if not J.j: desenharPrevia(t, minf(.1, p.get_process_delta_time()))})
static func _escolhe(ev: Dictionary) -> void:
	var n: String = ev.alvo.atr.get("name", "")
	if n != "traje": return trajar({n: ev.alvo.valor})
	for t in Tela_.T.TRAJES: if t.n == ev.alvo.valor: trajar(t.cores)
static func _pega(ev: Dictionary) -> void:
	_arrasta = ev.botao == 0
	PREVIA.solta = false
static func _botao(ev: Dictionary) -> void:
	var b: Elem = ev.alvo.perto("button")
	if not b: return
	if b.dado("pessoa") == "padrao": return trajar(Gente.aparenciaValida())
	if b.dado("pessoa") != "salvar": return
	var antes = J.OP.get("pessoa")
	J.OP.pessoa = rascunho
	if not Salvar.gravar("opcoes", J.OP):
		J.OP.pessoa = antes
		return Tela_.aviso("Não foi possível salvar. Confira o espaço em disco.")
	Gente.usarAparencia(rascunho)
	Tela_.mostrar("inicio")
# Marca no lugar, sem refazer a tela: o foco do teclado não se perde.
static func trajar(p = null) -> void:
	rascunho = (rascunho if rascunho else {}).merged(p, true)
	var traje := ""
	for t in Tela_.T.TRAJES: if t.cores.keys().all(func(k): return t.cores[k] == rascunho[k]): traje = t.n
	for i in _campos():
		var n: String = i.atr.get("name", "")
		if i.atr.get("type") == "radio": Tela_.pagina.marca(i, i.valor == (traje if n == "traje" else rascunho[n]))
		elif i.valor != rascunho[n]:
			i.valor = rascunho[n]
			Tela_.pagina.repintar(i)
# Chamada por mostrar(): abre a tela ou, saindo dela por qualquer caminho, desfaz o que não foi salvo.
static func telaPessoa(id: String) -> void:
	if id == "personagem":
		PREVIA.solta = true
		PREVIA.a = -.45
		_parada = {"p": Vector3.ZERO, "v": Vector3.ZERO, "yaw": 0.0, "pit": 0.0, "chao": true}
		trajar(Gente.aparenciaValida(J.OP.get("pessoa")))
	else: rascunho = null
static func girar(da: float) -> void: PREVIA.a += da
static func tecla(k: Key) -> bool: # ← e → giram com o foco na prévia
	if not rascunho or not Tela_.pagina.focado or Tela_.pagina.focado.id != "girar" or not k in [KEY_LEFT, KEY_RIGHT]: return false
	PREVIA.solta = false
	girar((-1 if k == KEY_LEFT else 1) * PI / 12)
	return true
# Desenhada à frente de tudo, presa à câmera, com luz constante: a cor na prévia é a da amostra.
static var _ultimo := -1
static func desenharPrevia(t: float, dt: float) -> void:
	if _ultimo == Engine.get_process_frames(): return # Personagem.desenharPrevia pode chamar no mesmo quadro
	_ultimo = Engine.get_process_frames()
	var c := Partes.camera()
	if not c or not rascunho and not PREVIA.zoom: return
	# O campo de visão aperta como numa foto: no do jogo, de perto, a cabeça ficaria deformada.
	PREVIA.zoom += ((1.0 if rascunho else 0.0) - PREVIA.zoom) * minf(1, dt * 7)
	if PREVIA.zoom < .003: PREVIA.zoom = 0.0
	c.fov = lerpf(c.fov, 34, PREVIA.zoom)
	if not rascunho: return
	if PREVIA.solta: PREVIA.a += dt * .5
	var r := Tela_.pagina.retangulo(S("#girar"))
	if r.size.x < 100: return # janela estreita: só o painel
	var tg := tan(deg_to_rad(c.fov) / 2)
	var alto := minf(r.size.y * .62, r.size.x * .95)
	var d := 1.72 * Css.vh / (alto * 2 * tg)
	var x := ((r.position.x + r.end.x) / Css.vw - 1) * d * tg * Css.vw / Css.vh
	# A inclinação em x desfaz a perspectiva de quem está no canto da tela: de frente é de frente.
	var inclina := Transform3D(Basis(Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(-x / d, 0, 1)), Vector3.ZERO)
	var base := c.global_transform * Transform3D(Basis(), Vector3(x, -.86, -d)) * inclina * Mat.monta(0, 0, 0, 0, PI + PREVIA.a)
	var luz := Vector3(0, 0, 12.5)
	var e := Gente.estadoPessoa(_parada, dt)
	var fora := Gente.posePessoa(e, _parada, t)
	var mats := Gente.materiais(rascunho)
	for j in Partes.info.JUNTAS:
		if not fora.get(j): Partes.por(Gente.parteDe(j, rascunho), base * Gente.M[j], luz, Partes.NA_MAO, null, mats)
	Corpo_.pecaItem("relva", base * Mat.monta(0, -.08, 0, 0, 0, 0, 1.05, .2, 1.05), luz, true)
