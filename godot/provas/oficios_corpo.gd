extends SceneTree
# O corpo no Godot manda desenhar o mesmo que o jogo: cada parte e peça, com a mesma matriz, luz e cor (godot/corpo/gabarito.mjs).
#   node godot/ferramentas/vez.mjs leve provas/oficios_corpo.gd
const TOL := 2e-4
var ruins := {}
var pedidos := 0
var pior := 0.0
func mat(m: Transform3D) -> Array: return [m.basis.x.x, m.basis.x.y, m.basis.x.z, m.basis.y.x, m.basis.y.y, m.basis.y.z, m.basis.z.x, m.basis.z.y, m.basis.z.z, m.origin.x, m.origin.y, m.origin.z]
func erra(caso: String, o_que: String) -> void:
	if not ruins.has(caso): ruins[caso] = o_que
func compara(caso: String, quadro, quer: Array, tem: Array) -> void:
	if quer.size() != tem.size():
		erra(caso, "quadro %s: %d pedidos, o jogo faz %d" % [quadro, tem.size(), quer.size()])
		return
	for i in quer.size():
		var a: Array = quer[i]
		var b: Array = tem[i]
		pedidos += 1
		if a[0] != b[0]:
			erra(caso, "quadro %s, pedido %d: %s, o jogo desenha %s" % [quadro, i, b[0], a[0]])
			return
		var mb := mat(b[1])
		for e in 12:
			var d := absf(a[1][e] - mb[e])
			pior = maxf(pior, d)
			if d > TOL:
				erra(caso, "quadro %s, %s: matriz %s no lugar de %s" % [quadro, a[0], mb, a[1]])
				return
		if Vector3(a[2][0], a[2][1], a[2][2]).distance_to(b[2]) > .001: erra(caso, "%s: luz %s no lugar de %s" % [a[0], b[2], a[2]])
		if a[0] != "peca":
			if int(a[3]) != b[3]: erra(caso, a[0] + ": jeito diferente")
			continue
		if Vector3(a[3][0], a[3][1], a[3][2]).distance_to(b[3]) > .001: erra(caso, "peça %d: cor %s no lugar de %s" % [i, b[3], a[3]])
		var o: Dictionary = b[4]
		var tem_o := {"redondo": o.get("redondo", .3), "brilho": o.get("brilho", 0), "lado": o.get("lado", -1), "topo": o.get("topo", o.get("lado", -1)), "mao": 1 if o.get("mao") else 0}
		for k in tem_o:
			if absf(float(tem_o[k]) - float(a[4][k] if k != "mao" else (1 if a[4][k] else 0))) > .001: erra(caso, "peça %d: %s %s no lugar de %s" % [i, k, tem_o[k], a[4][k]])
# Mundo de mentira: ar em toda parte e a mesma luz.
class Vazio:
	func pegar(_x, _y, _z) -> int: return 0
	func luz(_x, _y, _z, k: int) -> int: return [12, 3, 5][k]
# O que é de outra frente e ainda não chegou ganha aqui a conta do original, só para esta prova.
func dubles() -> void:
	for q in [["res://jogador/jogador.gd", {"olho": "Vector3(J.j.p) + Vector3(0, 1.6, 0)", "forcaTiro": "clampf(J.tiro.t / .8, 0, 1) if J.tiro else 0.0", "naEsquerda": "J.j.mao2[0] if J.j.mao2[0] else J.j.inv[J.j.sel] if J.j.inv[J.j.sel] and J.j.inv[J.j.sel].k == \"lanterna\" else null"}], ["res://ar/ar.gd", {"luzEm": "Vector3(12, 3, 5)"}]]:
		var s: GDScript = load(q[0])
		var fonte := s.source_code
		for f in q[1]: fonte = fonte.replace('Falta.em("%s.%s")' % [s.get_global_name(), f], q[1][f])
		if fonte != s.source_code:
			s.source_code = fonte
			s.reload(true)
	var l: GDScript = load("res://base/laco.gd")
	if not "static var tempo" in l.source_code:
		l.source_code += "\nstatic var tempo := 0.0\n"
		l.reload(true)
func jogador(inv: Array, peito) -> Dictionary: return {"mod": {"pic": 3, "mac": 2, "pa": 1, "esp": 4, "enx": 1, "las": 5}, "inv": inv, "sel": 0, "mao2": [null], "veste": [null, peito, null], "yaw": .4, "pit": -.1, "p": Vector3(3, 50, 4), "v": Vector3.ZERO, "anda": 2.2, "ritmo": .8, "agacha": false}
func roda(f: Callable) -> Array:
	Partes.anota = []
	f.call()
	return Partes.anota
func _initialize() -> void:
	await process_frame # só depois do primeiro quadro a câmera está numa janela
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/oficios/corpo.json"))
	var luz := Vector3(g.luz[0], g.luz[1], g.luz[2])
	Blocos.carregar()
	Partes.carregar()
	Gente.usarAparencia()
	var cam := Camera3D.new()
	root.add_child(cam)
	root.size = Vector2i(1280, 720)
	cam.rotation_order = EULER_ORDER_YXZ
	cam.position = Vector3(3, 51.6, 4)
	cam.rotation = Vector3(-.1, .4, 0)
	cam.fov = 74
	cam.force_update_transform()
	Partes.cam = cam
	var laco = load("res://base/laco.gd")
	var base := Mat.monta(3, 50, 4, .2, .9, -.3, .36, .36, .36)
	var so := OS.get_cmdline_user_args()
	dubles()
	J.m = Vazio.new()
	J.estado = "jogo"
	for c in g.casos:
		if so and not so[0] in c.nome: continue
		J.golpe = 0.0
		J.solta = 0.0
		J.minera = null
		J.modo = "pic"
		if c.tipo == "pessoa":
			var m: Dictionary = c.m
			m.p = Gente.v3(m.p)
			m.v = Gente.v3(m.v)
			J.modo = c.modo
			J.j = jogador([{"k": "lasca", "n": 1}], null)
			J.tiro = null
			var esperados := {}
			for q in c.quadros: esperados[int(q[0])] = q[1]
			var t := 5.0
			for i in int(c.passos):
				t += .025
				m.p += m.v * .025
				var muda = c.muda.get(str(i))
				if muda:
					for k in muda: m[k] = Gente.v3(muda[k]) if muda[k] is Array and k == "v" else muda[k]
				laco.set("tempo", t)
				var l := roda(func(): Gente.desenharPessoa(m, c.a, t, .025, luz))
				if esperados.has(i): compara(c.nome, i, esperados[i], l)
		elif c.tipo == "item":
			laco.set("tempo", 8.0)
			J.j = jogador([{"k": "lasca", "n": 1}], null)
			J.tiro = null
			compara(c.nome, 0, c.quadros[0][1], roda(func(): Corpo_.pecaItem(c.k, base, luz, c.naMao)))
		elif c.tipo == "mao":
			laco.set("tempo", 9.3)
			var s = {"k": c.k, "n": 1} if c.k else null
			J.j = jogador([s, {"k": "lasca", "n": 1}], {"k": "peito_cobre", "n": 1, "mk": 2} if c.get("peito") else null)
			J.golpe = c.golpe
			J.comendo = 1.0 if c.get("comendo") else null
			J.tiro = {"t": c.tiro} if c.get("tiro") else null
			J.troca = .9
			J.modo = c.modo
			J.atq = c.get("atq")
			J.minera = {"p": 0.0} if c.get("minera") else null
			J.alvo = {"x": 2, "y": 50, "z": 1, "n": [0, 1, 0]} if c.get("minera") else null
			J.pesca = null
			compara(c.nome, 0, c.quadros[0][1], roda(func(): Maos.desenharMaos(9.3, s)))
			J.atq = null
		elif c.tipo == "viajante":
			var s = {"k": c.k, "n": 1} if c.k else null
			J.j = jogador([s, {"k": "lasca", "n": 1}], null)
			J.j.merge({"chao": true, "v": Vector3.ZERO, "barco": null}, true)
			J.modo = c.modo
			J.atq = c.atq
			J.golpe = 1.0
			J.recuo = 4.0
			J.tiro = null
			Gente.EU.erase("_e")
			var esperados := {}
			for q in c.quadros: esperados[int(q[0])] = q[1]
			var t := 6.0
			for i in 28:
				t += .025
				J.atq.p = i / 27.0
				J.golpe = maxf(.02, J.golpe - .025 * 3.3)
				laco.set("tempo", t)
				var l := roda(func(): Corpo_.desenharViajante(t, s, .025))
				if esperados.has(i): compara(c.nome, i, esperados[i], l)
			J.atq = null
		elif c.tipo == "mercador":
			var m := {"tipo": c.mercador, "falando": false, "semente": 2.1}
			var esperados := {}
			for q in c.quadros: esperados[int(q[0])] = q[1]
			for i in 60:
				if i == 20: m.falando = true
				var l := roda(func(): Gente.desenharMercador(m, Vector3(5, 44, 6), .9 + (1 if i > 30 else 0), 3 + i * .05, luz))
				if esperados.has(i): compara(c.nome, i, esperados[i], l)
	for f in g.golpes:
		for i in 21:
			var o := Corpo_.poseGolpe(f, i / 20.0)
			for e in o:
				if absf(o[e] - g.golpes[f][i][e]) > 1e-5: erra("poseGolpe " + f, "%s em %d" % [e, i])
	for f in g.ataques:
		for q in g.ataques[f]:
			for i in 41:
				var o := Corpo_.poseAtaque({"tipo": f, "antes": q[0], "fim": q[0] + .2}, i / 40.0)
				for e in o:
					if absf(o[e] - q[1][i][e]) > 1e-5: erra("poseAtaque " + f, "%s em %d" % [e, i])
	for k in Dados.ler("itens"): # todo item tem ícone; o de criatura é o retrato
		if not Partes.icone("retrato/" + k.substr(4) if k.begins_with("ovo_") else k): erra("ícone", k)
	for v in g.validas:
		if JSON.stringify(Gente.aparenciaValida(v[0]), "", true) != JSON.stringify(v[1], "", true): erra("aparenciaValida", str(v[0]))
	for k in ruins: print("FALHOU ", k, ": ", ruins[k])
	print("%d casos, %d com diferença; %d pedidos comparados, maior desvio %.6f" % [g.casos.size(), ruins.size(), pedidos, pior])
	quit(1 if ruins else 0)
