extends SceneTree
# O laço roda dez quadros com as frentes vazias, sem erro, e diz o que falta.
func _init() -> void:
	Laco.liga()
	J.j = {"p": Vector3(0, 60, 0), "v": Vector3.ZERO, "sel": 0, "l": .3, "h": 1.75}
	J.pronto = true
	J.estado = "jogo"
	for i in 10: Laco.quadro(.3)
	print("dia %d, hora %.4f, frentes ligadas: %d, faltas: %d" % [J.dia, J.t, Frentes.lista.size(), Falta.vistas.size()])
	quit(0 if J.t > .06 else 1)
