extends SceneTree
# Carrega os scripts da vida um a um e diz quanto levou: node godot/ferramentas/vez.mjs leve provas/vida_carrega.gd
func _init() -> void:
	for f in ["fora", "boneco", "criacao", "peixes", "vida", "fauna", "biomas", "desenho"]:
		var t := Time.get_ticks_msec()
		print("abrindo ", f)
		var s = load("res://vida/%s.gd" % f)
		print("  %s em %d ms" % ["ok" if s and s.can_instantiate() else "ERRO", Time.get_ticks_msec() - t])
	quit()
