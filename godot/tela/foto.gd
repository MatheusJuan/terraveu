class_name Foto
# Modo fotografia (src/foto.js): F2 ou o botão da pausa. Câmera livre, mundo congelado ou ao vivo, trajeto, foco, ajustes de imagem e foto.

const CAMPOS := ["x", "y", "z", "yaw", "pit", "rol", "fov", "foc", "abr", "ev"]
static var ativo := false
static var pasta := "" # vazio: Imagens\\Terraveu. As provas põem outra
static var parado := true
static var semPessoa := false
static var hora = null
static var res = 2
static var barra := 0.0
static var cam := {}
static var alvo := {}
static var pontos := []
static var voo = null
static var teclas := {}
static var ceu := 1.0
static var _vista = 0
static var _voltando := false
static var _longe := false
static var _mundo = null
static var _salvando := false
static var _preso = null
static var grav: Gravador
static var _clique = null
static var _pano: ColorRect
static var _cam_antes: CameraAttributes
static func S(s: String) -> Elem: return Tela_.S(s)

static func monta() -> void:
	var p := Tela_.pagina
	p.raiz.juntar(Tela_.T.foto.html)
	p.ouvir(p.raiz, "click", _botao)
	p.ouvir(p.raiz, "input", _ajuste)
	p.ouvir(p.raiz, "mousedown", _aperta)
	p.ouvir(p.raiz, "mousemove", _move)
	p.ouvir(p.raiz, "mouseup", _solta)
	Frentes.nova({"nome": "foto", "desenhar": camera})
	var camada := CanvasLayer.new() # entre o mundo e a página
	camada.layer = 5
	_pano = ColorRect.new()
	_pano.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pano.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_pano.material = ShaderMaterial.new()
	_pano.material.shader = load("res://tela/foto.gdshader")
	_pano.visible = false
	camada.add_child(_pano)
	Tela_.alfa.add_child(camada)
static func valor(n: String) -> float: return S("#fa-" + n).valor.to_float()
static func _poe(id: String, v: float) -> void:
	var e := S("#" + id)
	e.valor = String.num(v, 3)
	Tela_.pagina.repintar(e)
static func _rotulo() -> void:
	var d := pow(10, S("#ffoc").valor.to_float())
	S("#fdist").texto = "Foco %s m" % (("%.1f" % d).replace(".", ",") if d < 10 else str(roundi(d)))
static func focar(d: float) -> void:
	alvo.foc = clampf(log(d) / log(10), 0, 2.4)
	_poe("ffoc", alvo.foc)
	_rotulo()
# Põe o foco no que está sob o ponto clicado: o raio anda pelos blocos.
static func focarEm(x: float, y: float) -> void:
	var c := Partes.camera()
	var t := Vector2(c.get_viewport().get_visible_rect().size)
	var q := Vector2(x / Css.vw * t.x, y / Css.vh * t.y)
	var o := c.project_ray_origin(q)
	var f := c.project_ray_normal(q)
	var h = Jogador_.mirar(o, f, 160)
	focar(maxf(1, h.t * absf(f.dot(-c.global_basis.z))) if h else 200.0)
	var m := S("#fmira")
	m.est("left", "%dpx" % int(x))
	m.est("top", "%dpx" % int(y))
	m.est("opacity", 1)
	Tela_.daqui(.7, func(): m.est("opacity", 0))
static func _conta() -> void: S("#fn").texto = "%d ponto%s" % [pontos.size(), "" if pontos.size() == 1 else "s"]

static func entrar() -> void:
	if ativo or not J.j or J.estado != "jogo" or not J.pronto or J.dorme: return
	Tela_.fecharRoda(false)
	if _mundo != J.id: # o trajeto de um mundo não vale em outro
		_mundo = J.id
		pontos.clear()
		_conta()
	# Em primeira pessoa a câmera está nos olhos, dentro do boneco: o modo abre atrás dele, parando antes de paredes.
	var c := Partes.camera()
	if not J.vista: Corpo_.cameraTerceira(c, 1)
	cam = {"x": c.position.x, "y": c.position.y, "z": c.position.z, "yaw": c.rotation.y, "pit": c.rotation.x, "rol": 0.0, "fov": float(J.OP.fov), "foc": S("#ffoc").valor.to_float(), "abr": S("#fabr").valor.to_float(), "ev": valor("exposicao")}
	alvo = cam.duplicate()
	ativo = true
	J.foto = true
	J.R.hora = hora
	_voltando = false
	ceu = Corpo_.ceu
	teclas = {}
	J.tecla = {}
	J.rato = [false, false, false]
	J.tiro = null
	J.minera = null
	_vista = J.vista if J.vista else 0
	J.vista = 1
	_poe("ffov", J.OP.fov)
	_poe("frol", 0)
	Entrada.prender(false)
	Tela_.pagina.raiz.classe("foto", true)
	Tela_.pagina.mouse_filter = Control.MOUSE_FILTER_STOP
	S("#fgrade").est("display", "block" if S("[data-f=grade]").tem("ligado") else "none")
	_pano.visible = true
	_cam_antes = c.attributes
	c.attributes = CameraAttributesPractical.new()
static func sair(prender := true) -> void:
	if not ativo: return
	if grav: gravar()
	ativo = false
	J.foto = false
	voo = null
	_voltando = true
	J.vista = _vista
	J.R.hora = null
	var c := Partes.camera()
	c.fov = J.OP.fov
	c.attributes = _cam_antes
	c.rotation.z = 0
	_pano.visible = false
	Tela_.pagina.raiz.classe("foto", false)
	Tela_.pagina.raiz.classe("limpo", false)
	S("#fgrade").est("display", "none")
	if J.estado == "jogo": Tela_.pagina.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if prender: Tela_.travar()
static func alternar() -> void:
	if ativo: sair()
	else: entrar()

# ---------- foto ----------
static var _some := 0
static func avisar(texto: String, fim := false) -> void:
	var s := S("#fsalva")
	s.achar("span").texto = texto
	s.classe("ver", true)
	s.classe("fim", fim)
	_some += 1
	var vez := _some
	if fim: Tela_.daqui(2.2, func(): if vez == _some: s.classe("ver", false))
static func _nome(tipo: String) -> String:
	var d := Time.get_datetime_dict_from_system()
	var onde := pasta if pasta else OS.get_system_dir(OS.SYSTEM_DIR_PICTURES).path_join("Terraveu")
	DirAccess.make_dir_recursive_absolute(onde)
	return ProjectSettings.globalize_path(onde).path_join("terraveu-%d-%02d-%02d_%02d%02d%02d.%s" % [d.year, d.month, d.day, d.hour, d.minute, d.second, tipo])
static func gravar() -> void:
	var b := S("[data-f=gravar]")
	if grav:
		var g := grav
		grav = null
		b.texto = "● Gravar"
		b.classe("ligado", false)
		g.para()
		while not g.pronto: await Tela_.alfa.get_tree().process_frame
		g.espera()
		if ativo: avisar("Vídeo salvo em Imagens\\Terraveu", true)
		else: Tela_.recado("Vídeo salvo em Imagens\\Terraveu")
		return
	var g := Gravador.new()
	if not g.comeca(_nome("avi"), Tela_.alfa, Tela_.alfa.tela.texture, Vector2i(Tela_.pagina.size), _pano.material): return avisar("Este computador não conseguiu gravar", true)
	grav = g
	b.texto = "■ Parar"
	b.classe("ligado", true)
static func foto() -> void:
	if not ativo or _salvando: return
	_salvando = true
	avisar("Salvando foto…")
	var arv := Tela_.pagina.get_tree()
	for i in 3: await arv.process_frame # deixa o aviso aparecer antes do trabalho pesado
	var tela = Tela_.alfa.tela
	var base := Vector2i(Tela_.pagina.size)
	var L: int = 3840 if res is String else int(base.x * res)
	var tam := Vector2i(L, roundi(float(L) * base.y / base.x))
	# A mesma cena no tamanho pedido, e os ajustes por cima, numa janela só para isso.
	tela.mundo.size = tam
	tela._ldr.size = tam
	tela._nuvens.size = Vector2i((Vector2(tam) / 3.0).ceil())
	var v := SubViewport.new()
	v.size = tam
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var t := TextureRect.new()
	t.texture = tela.texture
	t.size = tam
	v.add_child(t)
	var p := ColorRect.new()
	p.material = _pano.material
	p.size = tam
	v.add_child(p)
	Tela_.alfa.add_child(v)
	for i in 3: await arv.process_frame
	await RenderingServer.frame_post_draw
	var i := v.get_texture().get_image()
	v.queue_free()
	tela.ajustar()
	var ok := i != null and i.save_png(_nome("png")) == OK
	_salvando = false
	avisar("Foto salva em Imagens\\Terraveu · %d × %d" % [tam.x, tam.y] if ok else "Não deu para salvar a foto", true)

# ---------- botões e faixas ----------
static func _zerar() -> void:
	for a in Tela_.T.foto.ajustes: _poe("fa-" + a[0], a[1])
	alvo.ev = 0.0
static func _botao(ev: Dictionary) -> void:
	var b: Elem = ev.alvo.perto(".fui button")
	if not b or not ativo: return
	var g = b.pai.dado("g")
	if g:
		for x in b.pai.criancas: x.classe("ligado", x == b)
		var v: String = b.dado("v")
		match g:
			"mundo": parado = v == "parado"
			"hora":
				hora = v.to_float() if v else null
				J.R.hora = hora
			"res": res = v if v == "4k" else int(v)
			"barras": barra = v.to_float()
			"filtro":
				_zerar()
				for n in Tela_.T.foto.filtros[v]: _poe("fa-" + n, Tela_.T.foto.filtros[v][n])
		return
	match b.dado("f"):
		"sair": sair()
		"foto": foto()
		"gravar": gravar()
		"nopers": focar(maxf(1, Vector3(cam.x, cam.y, cam.z).distance_to(Vector3(J.j.p[0], J.j.p[1] + 1.1, J.j.p[2]))))
		"grade":
			b.classe("ligado")
			S("#fgrade").est("display", "block" if b.tem("ligado") else "none")
		"zerar": _zerar()
		"pessoa":
			b.classe("ligado")
			semPessoa = not b.tem("ligado")
		"ponto":
			pontos.append(alvo.duplicate())
			_conta()
		"apagar":
			pontos.clear()
			voo = null
			_conta()
		"voar": _voar()
static func _voar() -> void: if pontos.size() > 1: voo = {"t": 0.0, "dur": S("#fdur").valor.to_float()}
static func _ajuste(ev: Dictionary) -> void:
	if not ativo: return
	var v: float = ev.alvo.valor.to_float()
	match ev.alvo.id:
		"ffov": alvo.fov = v
		"frol": alvo.rol = deg_to_rad(v)
		"fabr": alvo.abr = v
		"ffoc":
			alvo.foc = v
			_rotulo()
		"fa-exposicao": alvo.ev = v
		"fdur": S("#fs").texto = "%d s" % int(v)

# ---------- mouse e teclado ----------
static func _limpo() -> bool: return Tela_.pagina.raiz.tem("limpo")
static func _esconder(sim: bool) -> void:
	Tela_.pagina.raiz.classe("limpo", sim)
	_preso = null
	Entrada.prender(sim)
static func _olhar(dx: float, dy: float) -> void:
	var s: float = .005 * alvo.fov / 75
	alvo.yaw -= dx * s
	alvo.pit = clampf(alvo.pit - dy * s, -1.55, 1.55)
static func _aperta(ev: Dictionary) -> void:
	if not ativo or ev.alvo.perto(".fui"): return
	if _limpo():
		if ev.botao == 0: focarEm(Css.vw / 2, Css.vh / 2)
		return
	_preso = true
	_clique = Vector2(ev.x, ev.y) if ev.botao == 0 else null
	voo = null
static func _move(ev: Dictionary) -> void:
	if not ativo: return
	if _limpo(): _olhar(ev.dx * .6, ev.dy * .6)
	elif _preso: _olhar(ev.dx, ev.dy)
static func _solta(ev: Dictionary) -> void:
	_preso = null
	if ativo and _clique != null and _clique.distance_to(Vector2(ev.x, ev.y)) < 5: focarEm(ev.x, ev.y)
	_clique = null
static func roda(d: float) -> void:
	alvo.fov = clampf(alvo.fov + signf(d) * 4, 15, 110)
	_poe("ffov", alvo.fov)
	voo = null
# Enquanto o modo está ligado, o jogo não recebe teclado.
static func tecla(e: InputEventKey) -> bool:
	if not ativo: return false
	var k := Entrada.codigo(e.physical_keycode)
	teclas[k] = e.pressed
	if not e.pressed or e.echo or e.keycode in [KEY_F11, KEY_F12]: return true
	match k:
		"F2": sair()
		"Escape":
			if _limpo(): _esconder(false)
			else: sair()
		"KeyH": _esconder(not _limpo())
		"Space": foto()
		"KeyP": _voar()
		"KeyG": gravar()
	return true

# ---------- a cada quadro ----------
# O chão em volta do jogador está carregado? A câmera livre leva os pedaços com ela, e sem chão a física não pode andar.
static func _perto() -> bool:
	var x := floori(J.j.p[0]) >> 4
	var z := floori(J.j.p[2]) >> 4
	for a in range(-1, 2): for b in range(-1, 2): if not J.m.chunk(x + a, z + b): return false
	return true
# Verdadeiro quando o mundo não deve andar.
static func segura() -> bool:
	if ativo and (not J.j or J.estado != "jogo"): sair(false)
	if not ativo and not _voltando: return false
	if not J.j:
		_voltando = false
		return false
	var ok := _perto()
	if ativo:
		if _longe == ok:
			_longe = not ok
			S("#flonge").est("display", "none" if ok else "block")
		return parado or not ok
	if ok: _voltando = false
	return not ok
static func _eixo(a: String, b: String) -> float: return float(teclas.get(a, false)) - float(teclas.get(b, false))
static func camera(_t = null) -> void:
	if not ativo: return
	var passou := minf(.5, Tela_.pagina.get_process_delta_time())
	var dt := minf(.05, passou)
	var v: float = S("#fvel").valor.to_float() * dt * (3.5 if teclas.get("ShiftLeft") else .25 if teclas.get("KeyX") else 1.0)
	var frente := _eixo("KeyW", "KeyS")
	var lado := _eixo("KeyD", "KeyA")
	var sobe := _eixo("KeyE", "KeyQ")
	var gira := _eixo("KeyZ", "KeyC")
	if frente or lado or sobe or gira: voo = null
	alvo.x += (-sin(alvo.yaw) * cos(alvo.pit) * frente + cos(alvo.yaw) * lado) * v
	alvo.z += (-cos(alvo.yaw) * cos(alvo.pit) * frente - sin(alvo.yaw) * lado) * v
	alvo.y += (sin(alvo.pit) * frente + sobe) * v
	if gira:
		alvo.rol += gira * dt * .9
		_poe("frol", rad_to_deg(alvo.rol))
	if voo: _percorre(passou)
	var m := 1 - exp(-dt * (22 - 19 * S("#fsua").valor.to_float()))
	for k in CAMPOS: cam[k] += (alvo[k] - cam[k]) * m
	var c := Partes.camera()
	c.position = Vector3(cam.x, cam.y, cam.z)
	c.rotation = Vector3(cam.pit, cam.yaw, cam.rol)
	c.fov = cam.fov
	var a: CameraAttributesPractical = c.attributes
	var d := pow(10, cam.foc)
	a.dof_blur_far_enabled = cam.abr > .01
	a.dof_blur_near_enabled = cam.abr > .01
	a.dof_blur_amount = cam.abr * .35
	a.dof_blur_far_distance = d * 1.08
	a.dof_blur_far_transition = maxf(.5, d * 1.2)
	a.dof_blur_near_distance = d * .92
	a.dof_blur_near_transition = maxf(.1, d * .5)
	# A luz do céu passa a valer para onde a câmera está, não o personagem.
	var x := floori(cam.x)
	var y := floori(cam.y)
	var z := floori(cam.z)
	if J.m and not Blocos.SOLIDO[J.m.pegar(x, y, z)]:
		var l: float = J.m.luz(x, y, z, 0) / 15.0
		ceu += (l * l - ceu) * minf(1, dt * 2.2)
	Corpo_.ceu = ceu
	Corpo_.dano = 0.0
	J.recuo = 0.0 if esconde() else 4.0 # é por aqui que Corpo_ decide desenhar o personagem
	Tela_.pagina.raiz.classe("vistaFrente", false)
	var mt: ShaderMaterial = _pano.material
	for q in [["uBri", valor("brilho")], ["uCon", valor("contraste")], ["uSat", valor("saturacao")], ["uTemp", valor("temperatura")], ["uMat", valor("matiz")], ["uNit", valor("nitidez")], ["uVin", valor("vinheta")], ["uGrao", valor("grao")], ["uSep", valor("sepia")], ["uBarra", barra], ["uT", 0.0 if parado else float(Time.get_ticks_msec() % 997)]]: mt.set_shader_parameter(q[0], q[1])
# Exposição e bloom entram no passe final do jogo, antes da curva de cor. Chamada depois de Ar.fecha(), que escreve os do jogo.
static func imagem() -> void:
	var tela = Tela_.alfa.tela
	tela.exposicao = J.R.expAlvo * pow(2, cam.ev)
	tela._fim.set_shader_parameter("uExp", tela.exposicao)
	tela._fim.set_shader_parameter("uBrilho", float(J.OP.brilho) * valor("bloom"))
	if grav:
		grav.quadro()
		if grav.cheio: gravar()
# Curva que passa pelos pontos sem quina.
static func _percorre(passou: float) -> void:
	var n := pontos.size()
	voo.t += passou
	var p := minf(1, voo.t / voo.dur)
	var s := p * p * (3 - 2 * p) * (n - 1)
	var i := mini(n - 2, int(s))
	var u := s - i
	for k in CAMPOS:
		var p0: float = pontos[clampi(i - 1, 0, n - 1)][k]
		var p1: float = pontos[i][k]
		var p2: float = pontos[i + 1][k]
		var p3: float = pontos[clampi(i + 2, 0, n - 1)][k]
		alvo[k] = .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u)
		cam[k] = alvo[k]
	for q in [alvo, cam]:
		q.abr = clampf(q.abr, 0, 1)
		q.foc = clampf(q.foc, 0, 2.4)
	_poe("ffoc", cam.foc)
	_poe("fabr", cam.abr)
	_poe("fa-exposicao", cam.ev)
	_rotulo()
	if p == 1: voo = null
# Câmera colada no personagem (parede atrás, ou voando através dele): o corpo some em vez de tapar a imagem.
static func esconde() -> bool:
	if not ativo: return false
	if semPessoa: return true
	var p = J.j.p
	return Vector2(cam.x - p[0], cam.z - p[2]).length() < .9 and cam.y > p[1] - .2 and cam.y < p[1] + 2.3
