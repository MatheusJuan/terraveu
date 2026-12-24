extends SceneTree
# Um aperto entregue em dobro não conta duas vezes; dois toques de verdade contam.
func _aperta(k: Key, sim: bool) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.pressed = sim
	Entrada.evento(e)
func _init() -> void:
	Blocos.carregar()
	J.m = Mundo.new()
	J.j = Base.novoJogador(Vector3(0, 90, 0))
	J.estado = "jogo"
	J.criativo = false
	Entrada.ult_espaco = -1000
	_aperta(KEY_SPACE, true)
	_aperta(KEY_SPACE, true)
	var dobro: bool = not J.j.get("jato")
	_aperta(KEY_SPACE, false)
	_aperta(KEY_SPACE, true)
	var dois: bool = J.j.get("jato") == true
	print("tecla: ", "certo" if dobro and dois else "ERRADO", " (aperto em dobro ignorado: %s; dois toques ligam: %s)" % [dobro, dois])
	Fecho.soltar()
	quit(0 if dobro and dois else 1)
