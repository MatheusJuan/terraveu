class_name Entrada
# Teclado e mouse, como os addEventListener de src/jogo.js. J.tecla usa os códigos do navegador: KeyW, Space, ShiftLeft.
const ESPECIAIS := {KEY_SPACE: "Space", KEY_SHIFT: "ShiftLeft", KEY_CTRL: "ControlLeft", KEY_ALT: "AltLeft", KEY_TAB: "Tab", KEY_ESCAPE: "Escape", KEY_ENTER: "Enter", KEY_EQUAL: "Equal", KEY_MINUS: "Minus", KEY_KP_ADD: "NumpadAdd", KEY_KP_SUBTRACT: "NumpadSubtract", KEY_UP: "ArrowUp", KEY_DOWN: "ArrowDown", KEY_LEFT: "ArrowLeft", KEY_RIGHT: "ArrowRight", KEY_F2: "F2", KEY_F3: "F3", KEY_F5: "F5"}
static var ult_espaco := 0
static func codigo(k: int) -> String:
	if k >= KEY_A and k <= KEY_Z: return "Key" + char(k)
	if k >= KEY_0 and k <= KEY_9: return "Digit" + char(k)
	return ESPECIAIS.get(k, "")
static var solto := false # só na prova do executável: o mouse de mensagens não funciona preso
static func prender(sim: bool) -> void: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if sim and not solto else Input.MOUSE_MODE_VISIBLE

static func evento(e: InputEvent) -> bool:
	if e is InputEventKey: return _tecla(e) if e.pressed else _solta(e)
	if e is InputEventMouseMotion:
		if J.estado == "jogo" and J.j and not J.dorme and (solto or Input.mouse_mode == Input.MOUSE_MODE_CAPTURED):
			if J.roda: Tela_.moverRoda(e.relative.x, e.relative.y)
			else: Laco.tente(Jogador_, "virar", [e.relative])
			return true
	if e is InputEventMouseButton: return _botao(e)
	return false

static func _solta(e: InputEventKey) -> bool:
	var k := codigo(e.physical_keycode)
	J.tecla[k] = false
	if k == "Tab": Tela_.fecharRoda(true)
	return false

static func _tecla(e: InputEventKey) -> bool:
	var k := codigo(e.physical_keycode)
	if k == "": return false
	var nova: bool = not e.echo and not J.tecla.get(k, false) # duas teclas no mesmo instante: o Godot entrega a segunda em dobro, e dois Espaços ligam o jetpack
	if J.estado == "tela":
		var atalho = {"KeyJ": "diario", "KeyM": "mapa"}.get(k)
		if k in ["KeyE", "Escape"] or atalho and J.tela.t == atalho:
			Tela_.fecharTela()
			prender(true)
		elif atalho:
			Tela_.fecharTela()
			Tela_.abrirTela(atalho)
		return true
	if J.estado == "pausa" and k == "Escape":
		Tela_.estado("jogo")
		prender(true)
		return true
	if J.estado != "jogo" or J.dorme and k != "Escape": return false
	if k in ["KeyV", "F5"] and nova:
		Corpo_.trocarVista()
		return true
	if k == "Tab": return _abre_roda(nova)
	if k == "KeyR" and J.lz and J.lz.get("travado") and not J.criativo and nova:
		Ar.ventilar()
		return true
	if k == "Escape":
		Tela_.pausar()
		return true
	if k == "Space" and nova:
		var agora := Time.get_ticks_msec()
		if agora - ult_espaco < 300:
			ult_espaco = 0
			if J.criativo:
				J.voa = not J.voa
				J.j.v.y = 0
				Tela_.recado("Voando: Espaço sobe, Shift desce, R acelera" if J.voa else "Voo desligado")
			else: Jogador_.ligarJato()
		else: ult_espaco = agora
	J.tecla[k] = true
	if k.begins_with("Digit") and k != "Digit0": J.j.sel = int(k[5]) - 1
	elif nova:
		match k:
			"KeyE": Tela_.abrirTela("criativo" if J.criativo else "mao")
			"KeyQ": Jogador_.largar(e.shift_pressed)
			"KeyF": Jogador_.trocarEsquerda()
			"KeyJ": Tela_.abrirTela("diario")
			"KeyM": Tela_.abrirTela("mapa")
			"KeyN", "Equal", "NumpadAdd", "Minus", "NumpadSubtract": Laco.tente(Tela_, "teclaMini", [k])
			"F3", "KeyI": J.info = not J.info
			"F2": Laco.tente(Tela_, "foto")
	return true
static func _abre_roda(nova: bool) -> bool:
	if nova: Tela_.abrirRoda()
	return true

static func _botao(e: InputEventMouseButton) -> bool:
	var b: int = {MOUSE_BUTTON_LEFT: 0, MOUSE_BUTTON_MIDDLE: 1, MOUSE_BUTTON_RIGHT: 2}.get(e.button_index, -1)
	if J.estado != "jogo" or not J.j: return false
	if e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
		J.j.sel = (int(J.j.sel) + (1 if e.button_index == MOUSE_BUTTON_WHEEL_DOWN else 8)) % 9
		return true
	if b < 0: return false
	if not e.pressed:
		J.rato[b] = false
		return true
	if J.roda or J.dorme: return true
	if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED: prender(true)
	if b == 1:
		if J.criativo: Laco.tente(Oficios, "copiarBloco")
		return true
	J.rato[b] = true
	if b == 0:
		if Jogador_.noLaser(): Jogador_.atirarLaser()
		elif J.alvoMob: Jogador_.atacar()
		elif not Laco.tente(Oficios, "recolherBarco"):
			if J.alvo or J.pesca: J.golpe = 1.0
			else: Jogador_.atacar() # no ar também golpeia
	if b == 2:
		J.usou = 0.0
		Jogador_.usar()
	return true

static func perdeu_foco() -> void:
	Tela_.fecharRoda(false)
	J.tecla = {}
	J.rato = [false, false, false]
