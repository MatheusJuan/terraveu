extends SceneTree
func _init() -> void:
	(func():
		var c = load("res://cenas/alfa.tscn").instantiate()
		root.add_child(c)
		var p = load("res://provas/tela_jogo.gd").new()
		root.add_child(p)).call_deferred()
