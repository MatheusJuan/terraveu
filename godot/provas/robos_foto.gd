extends SceneTree
# Robôs, mesa, terminal e telas dentro da alfa, no mundo de verdade, e o custo por quadro. Fotos em godot/saida/robos/:
#   node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs nove,mesa robos_foto"      partes: nove mesa marcas telas custo
const TIPOS := ["semeador", "cuidador", "pescador", "lenhador", "carregador", "construtor", "explorador", "escavador", "sentinela"]
const FAZ := {"semeador": "regar", "cuidador": "tosar", "pescador": "pescar", "lenhador": "cortar", "carregador": "pegar", "construtor": "assentar", "escavador": "minerar"}
var X := 0
var Y := 0
var Z := 0
var so := []
var cena: Node
func _initialize() -> void:
	Salvar.pasta = "user://prova-robos"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--so="): so = Array(a.trim_prefix("--so=").split(","))
	roda()
func quer(n: String) -> bool: return so.is_empty() or n in so
func por(x: int, y: int, z: int, k) -> void: Blocar.por(X + x, Y + y, Z + z, Robos.B[k] if k is String else k, false)
func chave(x: int, z: int) -> String: return "%d,%d,%d" % [X + x, Y, Z + z]
func espera(n: int) -> void:
	for i in n:
		J.mobs.clear()
		J.t = .22
		J.j.vida = 20
		await process_frame
func olha(de: Vector3, para: Vector3, fov := 50.0) -> void: # relativo à mesa de provas
	var d := para - de
	J.j.p = Vector3(X + .5, Y, Z + .5) + de - Vector3(0, 1.6, 0) # meio bloco, como em teste-oficina.mjs
	J.j.v = Vector3.ZERO
	J.j.pico = J.j.p.y # posto no lugar, não caiu até ele
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = atan2(d.y, Vector2(d.x, d.z).length())
	J.OP.fov = fov
	Corpo_.fov = fov
func foto(nome: String, n := 14) -> void:
	await espera(n)
	if J.estado == "morto": print("FALHOU: o jogador morreu antes da foto ", nome)
	await RenderingServer.frame_post_draw
	DirAccess.make_dir_recursive_absolute("res://saida/robos")
	root.get_texture().get_image().save_png("res://saida/robos/%s.png" % nome)
	print("foto ", nome)
func robo(t: String, x: int, z: int, o := {}) -> Dictionary:
	por(x, 0, z, "robo_estacao")
	return Robos.RO_criar(t, [X + x, Y, Z + z], {"bat": 100.0}.merged(o))
func limpa() -> void:
	Robos.abrir(null)
	Oficina.abrir(null)
	J.solto.clear()
	J.cont.clear()
	for x in range(-13, 14):
		for z in range(-13, 14):
			for y in range(0, 9):
				if J.m.pegar(X + x, Y + y, Z + z): por(x, y, z, 0)
			if J.m.pegar(X + x, Y - 1, Z + z) != Robos.B.relva: por(x, -1, z, "relva")
	J.solto.clear()
func roda() -> void:
	cena = load("res://cenas/alfa.tscn").instantiate()
	cena.op = {"teste": "1", "qualidade": "media"} # mudo, e sem a abertura
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Robôs", "100", 1)
	for i in 3000:
		if J.pronto: break
		await process_frame
	print("mundo pronto: ", J.pronto)
	X = floori(J.j.p.x)
	Z = floori(J.j.p.z)
	for x in range(-13, 14):
		for z in range(-13, 14):
			var y := 120
			while y > 1 and not J.m.pegar(X + x, y, Z + z): y -= 1
			Y = maxi(Y, y + 1)
	J.j.merge({"p": Vector3(X + .5, Y + .5, Z + .5), "pico": Y}, true)
	limpa()
	J.j.sel = 8 # mão vazia
	await espera(30)
	if quer("nove"):
		for i in 9: robo(TIPOS[i], i * 2 - 8, -3)
		Tela_.estado("foto")
		for modo in ["parados", "trabalhando", "dormindo"]:
			for i in 9:
				var r: Dictionary = Robos.lista[i]
				var t: String = TIPOS[i]
				r.yaw = PI + .5
				r.est = "desligado" if modo == "dormindo" else "lutando" if t == "sentinela" and modo == "trabalhando" else "trabalhando"
				r.p = Robos.RO_doca(r) if modo == "dormindo" else Vector3(X + i * 2 - 7.5, Y + (.3 if Robos.RO_TIPOS[t].get("voa") else 0.0), Z - 1.5)
				r.tarefa = {"a": FAZ[t], "f": 1, "t": .6, "dur": 9, "p": [X + i * 2 - 8, Y, Z]} if modo == "trabalhando" and FAZ.has(t) else null
				if modo == "trabalhando" and r.slots: r.slots[0] = Itens.novo({"lenhador": "tronco_mar", "pescador": "peixe_cru", "construtor": "tijolo"}.get(t, "pedra"), 12)
			for metade in 2:
				olha(Vector3(-3.5 + metade * 8, 1.5, 3.4), Vector3(-3.5 + metade * 8, .4, -1.6), 50)
				await foto("nove-%s-%d" % [modo, metade + 1], 30)
	if quer("mesa"):
		limpa()
		Tela_.estado("jogo")
		Oficina.o.feitos = ["semeador", "lenhador"]
		J.j.fab = 3
		for q in OfRegras.OF_PLANTA: por(q[0], q[1], q[2] - 5, "tijolo" if q[3] == "piso" else "viga")
		por(1, 0, -4, "bau")
		J.cont[chave(1, -4)] = {"t": "bau", "slots": range(24).map(func(_i): return null)}
		por(0, 0, -5, "robo_estacao")
		por(4, 0, -5, "robo_estacao")
		Oficina.o.modulos[chave(0, -5)] = Oficina.OF_novaMesa().merged({"m": "montagem", "yaw": 0.0}, true)
		Oficina.o.modulos[chave(4, -5)] = {"m": "pesquisa", "yaw": 0.0}
		Oficina.o.estudo = {"t": "cuidador", "resta": 60.0, "pago": []}
		for q in [["ferro", 8], ["cobre", 8], ["celula", 1], ["regador", 1], ["placa_vidro", 2]]: Itens.guardar(J.j.inv, Itens.novo(q[0], q[1]))
		olha(Vector3(-1.15, 1.95, -2.35), Vector3(.05, .95, -5), 50)
		await espera(10)
		var k := chave(0, -5)
		print("oficina pronta: ", Oficina.pronta(k), " escolheu: ", Oficina.OF_escolhe(k, "semeador"))
		for passo in 4:
			if not Oficina.OF_encaixa(k): print("FALHOU encaixe ", passo, J.j.inv)
			for i in 900:
				olha(Vector3(-1.15, 1.95, -2.35), Vector3(.05, .95, -5), 50)
				await espera(1)
				if Oficina.OF_vis(k).T == null or Oficina.OF_vis(k).T > (5.3 if passo else 4.6): break
			Tela_.estado("foto")
			await foto("mesa-%d" % (passo + 1), 3)
			Tela_.estado("jogo")
			for i in 900:
				if Oficina.OF_vis(k).T == null: break
				olha(Vector3(-1.15, 1.95, -2.35), Vector3(.05, .95, -5), 50)
				await espera(1)
		Tela_.estado("foto")
		await foto("mesa-pronto", 5)
		olha(Vector3(3.2, 1.8, -3), Vector3(4.5, .8, -4.6), 50)
		await foto("terminal", 10)
		Oficina.o.modulos[chave(4, -5)].yaw = PI # de frente, para ver as luzes do painel
		olha(Vector3(4.1, 1.75, -3), Vector3(4.05, .8, -4.9), 50)
		await foto("terminal-frente", 10)
		J.OP.fov = 74
		Tela_.estado("jogo")
		olha(Vector3(0, 1.95, -2.35), Vector3(0, .6, -5), 74)
		Tela_.abrirTela("montagem", k)
		await foto("tela-montagem", 10)
		Tela_.fecharTela()
		Oficina.OF_pegaRobo(k)
		for q in [["placa_vidro", 2], ["cobre", 3], ["ferro", 1]]: Itens.guardar(J.j.inv, Itens.novo(q[0], q[1]))
		Tela_.abrirTela("montagem", k)
		await foto("tela-mesa", 10)
		Oficina.OF_poeRobo(k, J.j.inv.find_custom(func(q): return q and q.k == "robo_semeador"))
		OfTela.OF_atualizaMontagem(true)
		await foto("tela-especializacao", 10)
		Tela_.fecharTela()
	if quer("marcas"):
		limpa()
		Tela_.estado("jogo")
		var r := robo("semeador", 3, -6, {"area": {"x0": X - 3, "x1": X + 1, "z0": Z - 7, "z1": Z - 4, "y": Y}})
		por(4, 0, -6, "bau")
		r.bau = chave(4, -6)
		J.cont[r.bau] = {"t": "bau", "slots": range(24).map(func(_i): return null)}
		var g := robo("sentinela", -4, -3, {"est": "lutando"})
		g.p = Vector3(X - 2.5, Y, Z - 2.5)
		g.yaw = -PI / 2
		Robos.mostra = {"r": r, "ate": Robos.t + 99}
		Tela_.estado("foto")
		olha(Vector3(-1, 3.4, 1.5), Vector3(0, 0, -4.5), 60)
		var alvo := {"p": Vector3(X + 2.5, Y, Z - 2.5), "h": 1.2, "l": .4}
		Robos.tiros = [.2, .5, .8].map(func(t): return {"r": g, "m": alvo, "de": g.p + Vector3(0, .62, 0), "t": t})
		await foto("marcas-e-tiros", 8)
		Robos.tiros = []
		Tela_.estado("jogo")
		for caso in [["marcando-area", X - 2, 0], ["area-recusada", X - 15, 0]]: # a segunda passa do tamanho: fica vermelha
			Robos.RO_marcar(r, "area")
			Robos.mira.a = [caso[1], Y - 1, Z - 4]
			for i in 12:
				olha(Vector3(-.5, 1.6, .2), Vector3(0, 0, -2.4), 74)
				await espera(1)
			print("mira: ", J.alvo.x - X if J.alvo else "nada", " erro: ", Robos.RO_problema(r, Robos.RO_quadro(Robos.mira.a, [J.alvo.x, J.alvo.y, J.alvo.z])) if J.alvo else "")
			await foto(caso[0], 1)
		Robos.mira = null
	if quer("telas"):
		limpa()
		J.OP.fov = 74
		Tela_.estado("jogo")
		J.j.fab = 3
		var r := robo("lenhador", 2, -3, {"esp": "serrador", "nome": "Broto", "area": {"x0": X - 4, "x1": X + 4, "z0": Z - 4, "z1": Z + 4, "y": Y}})
		r.slots[0] = Itens.novo("tronco_mar", 14)
		olha(Vector3(0, 1.6, 3), Vector3(2, .5, -3), 74)
		Tela_.abrirTela("robo", r.k)
		await foto("tela-robo", 12)
		Tela_.fecharTela()
		por(-3, 0, -3, "robo_estacao")
		Oficina.o.modulos[chave(-3, -3)] = {"m": "pesquisa", "yaw": 0.0}
		Oficina.o.merge({"feitos": ["semeador"], "estudo": {"t": "lenhador", "resta": 40.0, "pago": []}}, true)
		Tela_.abrirTela("pesquisa", chave(-3, -3))
		await foto("tela-pesquisa", 12)
		Tela_.fecharTela()
	if quer("custo"):
		limpa()
		Tela_.estado("jogo")
		olha(Vector3(0, 1.6, 9), Vector3(0, .5, -2), 74)
		J.OP.fov = 74
		var gasto := {"tick": 0, "desenhar": 0, "n": 0}
		for f in Frentes.lista:
			if f.nome != "robos": continue
			for g in ["tick", "desenhar"]:
				var era: Callable = f[g]
				f[g] = func(v):
					var t := Time.get_ticks_usec()
					era.call(v)
					gasto[g] += Time.get_ticks_usec() - t
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED) # senão se mede a trava de vídeo da mesa à parte
		Engine.max_fps = 0
		for vez in 2:
			if vez:
				for i in 6: robo(["semeador", "lenhador", "escavador", "carregador", "construtor", "sentinela"][i], i * 3 - 8, -4, {"area": {"x0": X + i * 3 - 9, "x1": X + i * 3 - 7, "z0": Z - 1, "z1": Z + 1, "y": Y}} if i in [0, 1, 2, 4] else {})
				Robos.lista[4].slots[0] = Itens.novo("tijolo", 60)
				Robos.lista[4].op.planta = "muro"
				await espera(200)
			gasto.merge({"tick": 0, "desenhar": 0}, true)
			var l := []
			for i in 600:
				var t := Time.get_ticks_usec()
				await espera(1)
				l.append((Time.get_ticks_usec() - t) / 1000.0)
			l.sort()
			print("custo com %d robôs: quadro mediano %.1f ms, P95 %.1f ms; robôs: simular %.2f ms, desenhar %.2f ms por quadro; estados %s" % [Robos.lista.size(), l[300], l[570], gasto.tick / 600000.0, gasto.desenhar / 600000.0, Robos.lista.map(func(r): return r.est)])
		await foto("seis-trabalhando", 2)
	J.id = null
	cena.sair()
