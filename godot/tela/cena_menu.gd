class_name CenaMenu
# O cenário atrás do menu (src/cenarios.js) e a abertura do jogo (src/carga.js). Regiões prontas, as mesmas do jogo: só se desenham, nada é gerado nem simulado.
# Os arquivos saem de  node godot/ferramentas/cenas-menu.mjs

const MATERIAL := {"sol": "terreno", "pla": "planta", "arv": "planta", "agu": "agua", "lon": "longe"}
const ETAPAS := {"texturas": [.45, "Pintando as texturas"], "luzes": [.2, "Acendendo as luzes"], "cenario": [.35, "Abrindo o cenário"]}
static var c := {} # o cenário aberto
static var no: Node3D
static var t := 0.0
static var falta := 0 # quadros inteiros a desenhar antes de aparecer
static var _sorteada := -1
static var _fila := [] # peças que ainda não foram para a placa
static var _tarefa := -1
static var _veio = null # o que a tarefa leu
static var _feito := {}
static var _vez := 0
static func S(s: String) -> Elem: return Tela_.S(s)

# ---------- cenário ----------
static func abrirCena() -> void:
	var nomes = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/cenas.json")) if FileAccess.file_exists("res://gerado/tela/cenas.json") else []
	fecharCena()
	Salvar.abrirMundo(2024) # esvazia criaturas, itens e listas do mundo anterior
	J.m = null
	J.t = .455
	Corpo_.cameraLivre = _camera
	falta = 3
	if nomes.is_empty(): return
	_sorteada = randi() % nomes.size() if _sorteada < 0 else (_sorteada + 1 + randi() % (nomes.size() - 1)) % nomes.size() # nunca o mesmo duas vezes seguidas
	var a := "res://gerado/tela/cena-" + str(nomes[_sorteada])
	_vez += 1
	var vez := _vez
	_veio = null
	_espera()
	_tarefa = WorkerThreadPool.add_task(_ler.bind(a, vez))
# Tarefa que ninguém espera derruba o programa ao fechar.
static func _espera() -> void:
	if _tarefa >= 0: WorkerThreadPool.wait_for_task_completion(_tarefa)
	_tarefa = -1
static func larga() -> void: # a página vai fechar
	_vez += 1
	_espera()
	_veio = null
	_pula = Callable() # guardam elementos da página
	_voo = Callable()
static func _chegou(d: Dictionary, l: Array, vez: int) -> void: if vez == _vez: _veio = [d, l]
static func _ler(a: String, vez: int) -> void:
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(a + ".json"))
	var u := FileAccess.get_file_as_bytes(a + ".gz").decompress(int(d.bytes), FileAccess.COMPRESSION_GZIP)
	var l := []
	for q in d.pecas:
		var o := int(q.o)
		var n := int(q.n)
		l.append([q, u.slice(o, o + n * 12).to_vector3_array(), u.slice(o + n * 12, o + n * 16), u.slice(o + n * 16, o + n * 20)])
	_chegou.call_deferred(d, l, vez)
static func _monta(d: Dictionary, l: Array) -> void:
	c = d
	t = 0.0
	_fila = l
	no = Node3D.new()
	Tela_.alfa.tela.mundo.add_child(no)
	J.t = d.t
	J.g = Laco.tente(Blocar, "gerador", [int(d.seed), int(d.gen), Salvar.protecao()]) # o ar do vulcão e do pântano acompanha o cenário
	J.centro = [d.cam[0] - sin(d.cam[3]) * 34, d.cam[1] - 12, d.cam[2] - cos(d.cam[3]) * 34]
	Malhas.materiais.longe.set_shader_parameter("uCorte", Vector3(d.corte[0], d.corte[1], d.corte[2]))
static func _peca(p: Array) -> void:
	var q: Dictionary = p[0]
	var n := int(q.n)
	var qual: Dictionary = Tela.QUAL[J.OP.qual]
	if q.t == "pla":
		if q.d >= maxf(4, qual.dist * .62): return
		if not qual.mato: n = mini(n, int(q.base) * 4) # na Baixa ficam só as flores e o capim alto
	if n < 4: return
	var m := ArrayMesh.new()
	Malhas.juntar(m, p[1] if n == p[1].size() else p[1].slice(0, n), p[2] if n == p[1].size() else p[2].slice(0, n * 4), p[3] if n == p[1].size() else p[3].slice(0, n * 4), MATERIAL[q.t])
	var i := MeshInstance3D.new()
	i.mesh = m
	i.position = Vector3(q.cx * 16, 0, q.cz * 16)
	var planta: bool = MATERIAL[q.t] == "planta"
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED if q.t == "sol" or planta and Terreno.sombra_das_plantas() else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	i.extra_cull_margin = 8
	no.add_child(i)
	if q.t == "sol" or planta: MapaSol.espelha(i, "planta" if planta else "terreno")
static func fecharCena() -> void:
	_vez += 1
	if no: no.queue_free()
	no = null
	c = {}
	_fila = []
	falta = 0
	Corpo_.cameraLivre = Callable()
	var v := S("#veu")
	if v: v.oculto = true
# Vai e volta devagar por uma linha curta, partindo parada.
static func _camera(cam: Camera3D, dt: float) -> void:
	if c.is_empty(): return
	if not falta and t > 36 and J.estado == "menu" and not S("#inicio").oculto: return trocarCena()
	var s := -cos(t / c.volta * TAU)
	t += dt
	var v := []
	for i in 5: v.append(c.cam[i] + c.vai[i] * s)
	cam.position = Vector3(v[0], v[1], v[2])
	cam.rotation = Vector3(v[4], v[3], 0)
	# A região pronta cobre 130° na horizontal: tela muito larga estreita o campo de visão.
	var tam := cam.get_viewport().get_visible_rect().size
	cam.fov = minf(float(J.OP.fov), rad_to_deg(atan(tan(deg_to_rad(65)) / (tam.x / maxf(tam.y, 1)))) * 2)
# As malhas vão para a placa aos poucos, um punhado por quadro; só depois de tudo desenhado é que o cenário aparece.
static func quadro() -> void:
	if _tarefa >= 0 and WorkerThreadPool.is_task_completed(_tarefa): _espera()
	if _veio:
		var x: Array = _veio
		_veio = null
		progresso("cenario", .2)
		return _monta(x[0], x[1])
	if not falta: return
	if _fila:
		var ini := Time.get_ticks_usec()
		var tudo: int = c.pecas.size()
		while _fila and Time.get_ticks_usec() - ini < 7000: _peca(_fila.pop_front())
		progresso("cenario", .2 + .75 * (1 - float(_fila.size()) / tudo))
		return
	if c.is_empty() and _tarefa >= 0: return
	falta -= 1
	if falta: return
	S("#veu").classe("fora", true)
	progresso("cenario", 1)
	revelarMenu()

# ---------- volta de um mundo ao menu ----------
# A última imagem dele fica parada até o cenário estar desenhado, e então se dissolve.
static var _foto: ImageTexture
static func segurarQuadro() -> bool:
	if not Tela_.alfa or not Tela_.alfa.tela.texture or DisplayServer.get_name() == "headless": return false
	var i: Image = Tela_.alfa.tela.texture.get_image()
	if not i: return false
	_foto = ImageTexture.create_from_image(i)
	var v := S("#veu")
	v.pintor = func(it: RID, d: Rect2): if _foto: RenderingServer.canvas_item_add_texture_rect(it, d, _foto.get_rid())
	return true
static func cobre() -> void:
	var v := S("#veu")
	v.classe("fora", false)
	v.oculto = false
	Tela_.pagina.repintar(v)
static func trocarCena() -> void:
	if not segurarQuadro(): return
	abrirCena()
	cobre()

# ---------- abertura do jogo ----------
static func progresso(etapa: String, f: float) -> void:
	var b := S("#carregando .barra")
	if not b: return
	_feito[etapa] = maxf(_feito.get(etapa, 0.0), minf(1, f))
	var v := 0.0
	var texto := "Pronto"
	for k in ["cenario", "luzes", "texturas"]:
		v += ETAPAS[k][0] * _feito.get(k, 0.0)
		if _feito.get(k, 0.0) < 1: texto = ETAPAS[k][1]
	b.est("--v", snappedf(v, .001))
	S("#carregando p").texto = texto
# O logo da desenvolvedora primeiro; clique, tecla ou 2,4 s passam adiante.
static func estudio() -> void:
	var e := S("#estudio")
	if not e: return
	var sai := func():
		if not e.pag or e.tem("fora"): return
		e.classe("fora", true)
		Tela_.daqui(.45, func(): if e.pag: e.sair())
	Tela_.pagina.ouvir(e, "mousedown", func(_ev): sai.call())
	Tela_.daqui(2.4, sai)
	_pula = sai
static var _pula := Callable()
static func pula() -> bool: # qualquer tecla
	if not S("#estudio"): return false
	_pula.call()
	return true
# O cenário já está desenhado: o fundo se abre e a logo desliza do centro até o lugar dela.
static func revelarMenu() -> void:
	var k := S("#carregando")
	if not k: return
	if S("#estudio"): return Tela_.daqui(.1, revelarMenu)
	var p := Tela_.pagina
	p.atualizar()
	var logo := k.achar("img")
	var destino := S("#logo")
	var de := p.retangulo(logo)
	var ate := p.retangulo(destino)
	k.classe("fora", true)
	destino.est("visibility", "hidden")
	var ini := Time.get_ticks_msec()
	_voo = func():
		if not k.pag: return true
		var u := clampf((Time.get_ticks_msec() - ini) / 800.0, 0, 1)
		var f := Pagina._bez(u, .6, 0, .15, 1)
		var esc := lerpf(1, ate.size.x / maxf(de.size.x, 1), f)
		logo.est("transform", "translate(%.2fpx,%.2fpx) scale(%.4f)" % [(ate.position.x - de.position.x) * f, (ate.position.y - de.position.y) * f, esc])
		if u < 1 and J.estado == "menu" and not S("#inicio").oculto: return false
		destino.est("visibility", "visible")
		k.sair()
		return true
static var _voo := Callable()
static func anima() -> void: if _voo.is_valid() and _voo.call(): _voo = Callable()
