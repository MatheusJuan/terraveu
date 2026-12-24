extends SceneTree
# JANELA=1280x720 PROVA=tela_abertura_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs"
func _init() -> void:
	(func():
		Salvar.pasta = "user://prova-tela"
		AudioServer.set_bus_mute(0, true)
		root.add_child(load("res://cenas/alfa.tscn").instantiate())
		root.add_child(load("res://provas/tela_abertura.gd").new())).call_deferred()
