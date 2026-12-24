extends "res://provas/vida.gd"
# Quanto custa a IA: 26 criaturas (10 hostis e 16 mansas) vivas por 10 s de jogo, em cada lugar.   node godot/ferramentas/vez.mjs leve provas/vida_custo.gd
func _initialize() -> void:
	var pasta := "res://gerado/provas-vida/"
	var lugares: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(pasta + "lugares.json")))
	Vida.carregar()
	for k in ["efeito", "soltar", "ganhar", "part", "estilhaco", "tom", "bloco", "conta", "recado", "ferir", "atraido", "mao", "naEsquerda", "mirar"]: VidaFora.troca[k] = func(_a = null, _b = null, _c = null, _d = null, _e = null): return null
	for onde in ["campina", "cristal", "vulcao"]:
		var w := _mundo(pasta, onde, lugares[onde])
		J.m = w[0]
		J.g = w[1]
		J.mobs = []
		J.dif = 1
		J.gen = 4
		J.estado = "jogo"
		J.livre = false
		J.t = .72
		var l: Dictionary = lugares[onde]
		J.j = {"p": Vector3(l.x + .5, l.y + .01, l.z + .5), "v": Vector3.ZERO, "vida": 20.0, "agacha": false, "barco": null, "chao": true, "yaw": 0.0, "h": 1.75, "abates": 0, "diario": {}}
		for i in 80:
			J.t = .25 if i % 2 else .72
			Vida.povoar()
			VidaBiomas.BI_nascer()
		J.t = .72
		var n: int = J.mobs.size()
		var tempos := []
		for i in 600:
			J.j.p = Vector3(l.x + .5 + sin(i * .01) * 3, l.y + .01, l.z + .5)
			var a := Time.get_ticks_usec()
			Vida.mobs(1 / 60.0)
			tempos.append((Time.get_ticks_usec() - a) / 1000.0)
		tempos.sort()
		print("%s: %d criaturas no começo e %d no fim; IA %.2f ms por passo no meio, %.2f no P95, %.2f no pior" % [onde, n, J.mobs.size(), tempos[300], tempos[570], tempos[599]])
	Vida.solta()
	quit()
