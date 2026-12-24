extends SceneTree
# O que cada robô custa ao processador, sem janela: simular, posar e pedir o desenho. node godot/ferramentas/vez.mjs leve provas/robos_custo.gd
const P := preload("res://provas/robos_bancada.gd")
func _init() -> void: P.roda(self, ["custo"])
static func mede(vezes: int, f: Callable) -> float:
	var t := Time.get_ticks_usec()
	for i in vezes: f.call(i)
	return (Time.get_ticks_usec() - t) / 1000.0 / vezes
func custo() -> void:
	var no := Node3D.new()
	root.add_child(no)
	Texturas.carregar()
	Desenho.abrir(no)
	for t in Robos.RO_TIPOS:
		P.limpa()
		P.eu(0, 4)
		var r := P.robo(t, 0, 0)
		r.est = "trabalhando"
		Robos.desenhar(0.0)
		Desenho.fim_do_quadro()
		var pose := mede(400, func(i): RoPoses.pose(r, i / 60.0, 1 / 60.0))
		var tudo := mede(400, func(i):
			RoDesenho.RO_desenhar(r, i / 60.0, 1 / 60.0)
			Desenho.fim_do_quadro())
		print("       %-10s pose %.3f ms, com o desenho %.3f ms, %d juntas" % [t, pose, tudo, RoDesenho.JUNTAS["robo_" + t].size()])
