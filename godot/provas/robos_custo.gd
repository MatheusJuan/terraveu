extends SceneTree
# O que cada robô custa ao processador, sem janela: simular, posar e pedir o desenho. node godot/ferramentas/vez.mjs leve provas/robos_custo.gd
const P := preload("res://provas/robos_bancada.gd")
func _init() -> void: P.roda(self, ["custo", "picos"])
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
# O pior quadro de cada ofício trabalhando um minuto, a 60 por segundo: é o pico que engasga, não a média.
func picos() -> void:
	for t in ["semeador", "lenhador", "escavador", "carregador", "pescador", "construtor", "cuidador", "sentinela", "explorador"]:
		P.limpa()
		P.eu(0, 4)
		P.fonte(9, 2, 9e4)
		var r: Dictionary
		match t:
			"semeador":
				r = P.robo(t, 5, 0)
				P.horta(81)
			"lenhador":
				r = P.robo(t, 5, 0)
				r.slots[0] = Itens.novo("muda_fruta", 8)
				for q in [[0, 0], [-3, 3], [3, 3]]:
					for y in 5: P.natural(q[0], y, q[1], "tronco_mar")
					for a in range(-2, 3):
						for b in range(-2, 3):
							for y in [3, 4, 5]:
								if (a or b or y == 5) and absi(a) + absi(b) < 4: P.natural(q[0] + a, y, q[1] + b, "folha_mar")
			"escavador":
				r = P.robo(t, 6, 0, {"area": P.area(4), "op": {"fundo": "24"}})
				for x in range(-5, 6):
					for z in range(-5, 6):
						for y in range(1, 26): P.natural(x, -y, z, "rocha")
			"carregador":
				P.bau(-9, 0, range(20).map(func(_i): return ["pedra", 60]))
				P.bau(8, 0)
				r = P.robo(t, 0, 6, {"de": P.chave(-9, 0), "para": P.chave(8, 0)})
			"pescador":
				r = P.robo(t, 5, 0)
				r.slots[0] = Itens.novo("semente", 60)
				for x in range(-4, 5):
					for z in range(-4, 5):
						for y in [1, 2]: P.por(x, -y, z, "agua")
			"construtor":
				P.bau(7, 2, range(6).map(func(_i): return ["tijolo", 60]))
				r = P.robo(t, 7, 0, {"bauEm": [7, 2], "area": P.area(5)})
				r.op = {"planta": "cabana", "bloco": "tijolo"}
			"cuidador":
				r = P.robo(t, 5, 0)
				r.slots[0] = Itens.novo("racao", 40)
				for i in 8: P.bicho("bolim", -2 + i % 4, i / 4, {"manso": true})
			_: r = P.robo(t, 3, 0)
		J.fluxo.clear()
		J.fluxoLava.clear()
		var l := []
		for i in 3600:
			if t in ["sentinela", "explorador"]: P.eu(sin(i / 200.0) * 9, cos(i / 260.0) * 9)
			var a := Time.get_ticks_usec()
			Robos.tick(1 / 60.0)
			l.append((Time.get_ticks_usec() - a) / 1000.0)
			if i % 15 == 0 and J.mobs: Vida.mobs(.25)
		var ordem := l.duplicate()
		ordem.sort()
		print("       %-10s média %.3f ms, P99 %.2f ms, pior %.2f ms" % [t, l.reduce(func(n, v): return n + v, 0.0) / l.size(), ordem[3564], ordem[-1]])
