extends SceneTree
# A mesma cena no Node e aqui: node godot/ferramentas/fichas-robos.mjs tarefas; node godot/ferramentas/vez.mjs leve provas/robos_tarefas.gd
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
func _init() -> void: P.roda(self, ["tarefas"])
func monta(nome: String) -> Dictionary:
	if nome.begins_with("escavador"):
		for x in range(-6, 7):
			for z in range(-6, 7):
				for y in range(1, 13): P.natural(x, -y, z, "relva" if y == 1 else "terra" if y == 2 else "rocha")
		P.bau(6, 2)
		var e := P.robo("escavador", 6, 0, {"bauEm": [6, 2], "area": P.area(3)})
		e.op.fundo = "4"
		return e
	if nome == "carregador":
		P.bau(4, 0, [["pedra", 60], ["cobre", 60], ["tabua", 60], ["espiga_boa", 7], ["carvao", 60], ["terra", 60], ["ferro", 33], ["semente", 60]])
		P.bau(-4, 0)
		return P.robo("carregador", 0, 4, {"de": P.chave(4, 0), "para": P.chave(-4, 0)})
	var planta := nome.split(", ")[1]
	P.bau(7, 2, [["tijolo", 60], ["tijolo", 60]])
	var r := P.robo("construtor", 7, 0, {"bauEm": [7, 2], "area": P.area(1 if planta == "ponte" else 2)})
	r.op = {"planta": planta, "bloco": "tijolo"}
	var n := 1 if planta == "ponte" else 2 if planta == "piso" else -1
	for x in range(-n, n + 1):
		for z in range(-n, n + 1): P.natural(x, -1, z, "ar")
	return r
func tarefas() -> void:
	var G: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/robos/tarefas.json")))
	for nome in G:
		P.limpa()
		var r := monta(nome)
		var l := []
		var c := {"era": null}
		var s: Array = P.baude(4, 0) if nome == "carregador" else []
		var t := 0.0
		while t < 1500 and not ((s + r.slots).all(func(q): return q == null) if nome == "carregador" else r.est == "pronto" and not r.tarefa):
			r.bat = 100.0
			Robos.tick(.05)
			if r.tarefa and not is_same(r.tarefa, c.era): l.append([r.tarefa.a, r.tarefa.get("p"), r.tarefa.get("k"), r.tarefa.get("n"), r.tarefa.get("dur")])
			c.era = r.tarefa
			t += .05
		var g: Dictionary = G[nome]
		var n := 0
		while n < mini(l.size(), g.l.size()) and P.igual(l[n], g.l[n]): n += 1
		P.confere("%s: %d tarefas na mesma ordem, no mesmo lugar, com o mesmo item" % [nome, g.l.size()], n == g.l.size() and n == l.size(), ["iguais até %d de %d" % [n, g.l.size()], "aqui", l.slice(n, n + 3), "no jogo", g.l.slice(n, n + 3)])
		var i := 0
		var dif := []
		for y in range(-8, 7):
			for z in range(-12, 13):
				for x in range(-12, 13):
					var id: int = J.m.pegar(X0 + x, Y + y, Z0 + z)
					if id != g.mapa[i]: dif.append([x, y, z, Robos.blocos[id].k, Robos.blocos[g.mapa[i]].k])
					i += 1
		P.confere("%s: mapa final igual em %d blocos" % [nome, i], dif.is_empty(), [dif.size(), dif.slice(0, 6)])
		P.confere("%s: baús iguais, espaço por espaço" % nome, g.baus.all(func(q): return J.cont.has(q[0]) and P.igual(J.cont[q[0]].slots, q[1])), [J.cont, g.baus])
		print("       tempo: %.1f s aqui, %.1f s no jogo" % [t, g.t])
