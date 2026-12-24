extends SceneTree
# Cuidador, Sentinela, Explorador e o registro de autômato: os cenários de teste-robos.mjs e teste-oficina.mjs que pedem criatura ou subsolo. node godot/ferramentas/vez.mjs leve provas/robos_vivos.gd -- cuidador
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
const PARTES := ["cuidador", "cuidador2", "sentinela", "sentinela2", "explorador", "registros"]
func _init() -> void: P.roda(self, PARTES)

func cerca() -> void:
	for i in range(-5, 6):
		for q in [[i, -5], [i, 5], [-5, i], [5, i]]:
			P.por(q[0], 0, q[1], "cerca0")
			P.por(q[0], 1, q[1], "cerca0") # dupla: do baú e do gerador, encostados nela, os bichos pulavam a simples
func inventa() -> void: # um bicho que ele nunca viu
	var d: Dictionary = Vida.MOB.bolim.duplicate()
	d.merge({"n": "Prova", "cai": [["felpa", 0, 2], ["couro", 1, 1]]}, true)
	Vida.MOB.provas = d
	RoTarefas.COMIDA.provas = ["maca"]
func cuidador() -> void:
	P.limpa()
	cerca()
	inventa()
	var s := P.bau(4, 4, [["racao", 10], ["maca", 3]])
	var r := P.robo("cuidador", 3, 4, {"bauEm": [4, 4]})
	P.fonte(4, 2)
	for q in [["bolim", -2, -2], ["bolim", -1, 2], ["provas", 2, -2], ["provas", 1, 1]]: P.bicho(q[0], q[1], q[2], {"manso": true})
	P.bicho("espreita", 0, 3, {"vida": 999.0})
	Jogador_.soltar(Itens.novo("couro", 3), Vector3(X0 + 1.5, Y + .3, Z0 - 2.5), Vector3.ZERO)
	J.solto[0].id = 6.0
	const TRES := ["bolim", "provas", "espreita"]
	var tem := func(k: String) -> int: return P.conta(k, [r.slots, s])
	var t := P.anda(70, func():
		P.so(TRES)
		return tem.call("felpa") >= 4 and J.mobs.filter(func(m): return m.pelado > 0).size() >= 4)
	var felpa: int = tem.call("felpa")
	P.confere("Cuidador: tosa quem dá felpa, inclusive um bicho que ele nunca viu", t > 0 and felpa >= 4 and felpa <= 12, [t, felpa, P.livre(r)])
	t = P.anda(90, func():
		P.so(TRES)
		return J.mobs.filter(func(m): return m.filhote > 0).size() >= 2)
	var filhos := J.mobs.filter(func(m): return m.filhote > 0).map(func(m): return m.t)
	filhos.sort()
	P.confere("Cuidador: alimenta cada um com o que come, e nascem filhotes", t > 0 and filhos == ["bolim", "provas"], [t, filhos, P.livre(r)])
	P.anda(12, func():
		P.so(TRES)
		return false)
	P.confere("Cuidador: uma comida por animal (2 rações e 2 pomalvas)", tem.call("racao") == 8 and tem.call("maca") == 1, [tem.call("racao"), tem.call("maca")])
	P.confere("Cuidador: recolhe o que caiu no cercado", tem.call("couro") == 3 and J.solto.is_empty(), [tem.call("couro"), P.soltos()])
	for m in J.mobs: m.merge({"cria": 0.0, "filhote": 0.0, "amor": 0.0, "pelado": 100.0}, true)
	for l in [s, r.slots]:
		for i in l.size():
			if l[i] and l[i].k in ["racao", "maca"]: l[i] = null
	t = P.anda(30, func():
		J.j.vida = 20
		return r.est == "sem_comida")
	r.op.lote = "4"
	s[0] = Itens.novo("racao", 20)
	for i in 2: P.bicho("bolim", 0, i, {"manso": true, "pelado": 100.0})
	r.area = P.area(4)
	for m in J.mobs: m.amor = 0.0
	var eram := J.mobs.duplicate()
	var n0 := RoTarefas.RO_noCercado(r).filter(func(m): return m.t == "bolim").size()
	var antes: int = tem.call("racao")
	P.anda(40, func():
		P.so(["bolim", "provas"])
		return false)
	var nasceu := J.mobs.filter(func(m): return not Lista.tem(eram, m) and m.filhote > 0).size()
	P.confere("Cuidador: sem ração ele avisa; no limite do lote ele para de criar", t > 0 and n0 >= 4 and nasceu == 0 and antes == tem.call("racao"), [t, n0, nasceu, antes, P.livre(r)])

func cuidador2() -> void:
	var o := {}
	for e in [null, "criador", "tosador"]:
		var v := {}
		for n in [7, 4]:
			P.limpa()
			cerca()
			var r := P.robo("cuidador", 4, 0, {"esp": e} if e else {})
			r.slots[0] = Itens.novo(RoTarefas.COMIDA.bolim[0], 40)
			for i in n: P.bicho("bolim", -2 + i % 4, -2 + i / 4, {"manso": true})
			var c := {"felpa": 0.0}
			P.anda(40 if n == 7 else 30, func():
				J.j.vida = 20
				for m in J.mobs: c.felpa = maxf(c.felpa, m.pelado)
				return false)
			v[n] = {"tosou": P.fez.get("tosar", 0), "tratou": P.fez.get("tratar", 0), "felpa": c.felpa}
		o[e if e else "comum"] = v
	P.confere("Criador: com 7 bolins e lote 6 ainda trata; o comum não. Não tosa", o.comum[7].tosou > 3 and o.comum[7].tratou == 0 and o.criador[7].tratou >= 2 and o.criador[7].tosou == 0, o)
	P.confere("Tosador: tosa, a felpa volta antes (120 s contra 200), e não cria", o.tosador[7].tosou > 3 and o.tosador[4].tratou == 0 and roundi(o.comum[7].felpa) == 200 and roundi(o.tosador[7].felpa) == 120, o)
	P.confere("Com 4 no cercado, o comum trata os 4 (no jogo, 4)", o.comum[4].tratou == 4, o)
	for caso in [["tosando", "tosar", null], ["alimentando", "tratar", null], ["Tosador", "tosar", "tosador"], ["Criador", "tratar", "criador"]]:
		P.limpa()
		P.bau(9, 0)
		var r := P.robo("cuidador", 8, 0, {"bauEm": [9, 0]}.merged({"esp": caso[2]} if caso[2] else {}))
		P.fonte(10, 2)
		P.bicho("bolim", -1, 0, {"manso": true, "pelado": 0.0 if caso[1] == "tosar" else 900.0})
		if caso[1] == "tosar": r.op.cria = ""
		else: P.bicho("bolim", 1, 1, {"manso": true, "pelado": 900.0})
		r.slots[0] = Itens.novo("racao", 4)
		var junto := func() -> void: # sem cerca, um animal que passeia para fora da área deixaria o robô esperando
			P.so(["bolim"])
			for m in J.mobs:
				if Vector2(m.p.x - X0 - .5, m.p.z - Z0 - .5).length() > 3: m.p = Vector3(X0 + .5, Y + .05, Z0 + .5)
		var a := P.anda(200, func():
			junto.call()
			return r.tarefa and r.tarefa.a == caso[1] and r.tarefa.get("f") and r.tarefa.t > .4)
		var racao := func() -> int: return P.conta("racao", [r.slots, P.baude(9, 0)]) + J.mobs.filter(func(m): return m.amor > 0).size() + 2 * J.mobs.filter(func(m): return m.filhote > 0).size()
		var total: int = racao.call()
		r = P.reabre()
		var certo := [true]
		var t := P.anda(400, func():
			junto.call()
			var n: int = P.conta("racao", [r.slots, P.baude(9, 0)]) + J.mobs.filter(func(m): return m.amor > 0).size() + 2 * J.mobs.filter(func(m): return m.filhote > 0).size()
			if n != total: certo[0] = false
			return P.conta("felpa", [r.slots, P.baude(9, 0)]) >= 1 if caso[1] == "tosar" else J.mobs.filter(func(m): return m.filhote > 0).size() == 1)
		P.confere("Salvar e reabrir no meio: cuidador, %s" % caso[0], a > 0 and t > 0 and certo[0] and r.get("esp") == caso[2], [a, t, total, P.livre(r)])

func longe(r: Dictionary) -> float: return Vector2(r.p.x - J.j.p.x, r.p.z - J.j.p.z).length()
func sentinela() -> void:
	P.limpa()
	P.noite()
	var r := P.robo("sentinela", 8, 8)
	P.eu(6, 6)
	var t := P.anda(8, func(): return r.est == "seguindo")
	P.eu(-10, -10)
	var t2 := P.anda(20, func(): return longe(r) < 4)
	P.confere("Sentinela: sai da estação e acompanha o dono", t > 0 and t2 > 0, P.livre(r))
	P.limpa()
	P.eu(0, 11)
	J.j.yaw = 0.0
	r = P.robo("sentinela", 1, 12)
	P.anda(1)
	J.j.bat = 0
	J.tecla.KeyW = true
	var c := {"perto": 0, "n": 0}
	P.anda(4.6, func():
		c.n += 1
		if absf(r.p.x - J.j.p.x) > .9 and longe(r) < 4: c.perto += 1
		return false, 1 / 30.0)
	J.tecla.KeyW = false
	P.anda(1.5, null, 1 / 30.0)
	var andou: float = Z0 + 11.5 - J.j.p.z
	P.confere("Sentinela: anda ao lado do dono, sem ficar para trás", andou > 14 and c.perto / float(c.n) > .6 and longe(r) < 3 and absf(r.p.x - J.j.p.x) > .9, [andou, c, longe(r), P.livre(r)])
	J.tecla.clear()
	P.limpa()
	P.noite()
	P.eu(0, 0)
	r = P.robo("sentinela", 1, 2)
	P.anda(1)
	var xp0: float = J.j.xp + J.j.nivel * 1000
	var m := P.bicho("espreita", 6, 0)
	var v0: float = m.vida
	c = {"t": 0.0, "t0": -1.0}
	t = P.anda(40, func():
		c.t += .05
		J.j.vida = 20
		if c.t0 < 0 and m.vida < v0: c.t0 = c.t
		return not Lista.tem(J.mobs, m))
	var dps: float = v0 / maxf(.1, t - c.t0)
	P.confere("Sentinela: vence uma Espreita, devagar (menos de um terço do dano da lâmina Mk I)", t > 0 and dps < 13 / 3.0, [t, dps, P.livre(r)])
	P.confere("Sentinela: metade do XP (3 de 6) e gasta bateria", J.j.xp + J.j.nivel * 1000 - xp0 == 3 and r.bat < 97, [J.j.xp + J.j.nivel * 1000 - xp0, r.bat])
	P.limpa()
	P.eu(0, 0)
	r = P.robo("sentinela", 1, 2)
	P.anda(.5)
	m = P.bicho("guardiao", 5, 0, {"golpeT": 1e9})
	v0 = m.vida
	c = {"n": 0, "era": v0}
	P.anda(9, func():
		J.j.vida = 20
		m.golpeT = 1e9
		if m.vida < c.era - .01:
			c.n += 1
			c.era = m.vida
		return false)
	P.confere("Sentinela: contra chefe tira 1 por tiro em vez de 2,5", c.n > 1 and absf((v0 - m.vida) / c.n - 1) < .05, [c, v0 - m.vida])
	P.limpa()
	P.noite()
	P.eu(0, 0)
	r = P.robo("sentinela", 1, 2)
	P.anda(.5)
	m = P.bicho("cascudo", 5, 0, {"oculto": true})
	v0 = m.vida
	c = {"luta": false}
	P.anda(3, func():
		m.p = Vector3(X0 + 5.5, Y + .05, Z0 + .5)
		m.oculto = true
		if r.est == "lutando": c.luta = true
		return false)
	P.confere("Sentinela: não denuncia nem atira em criatura camuflada", m.vida == v0 and not c.luta, [m.vida, v0, c])
func sentinela2() -> void:
	P.limpa()
	P.noite()
	P.eu(0, 0)
	var r := P.robo("sentinela", 3, 3)
	P.fonte(5, 5)
	r.op.modo = "guardar"
	r.vida = 3.0
	r._.caida = false
	r.p = Vector3(X0 + 1.5, Y, Z0 + 1.5)
	P.bicho("espreita", 1.7, 1)
	var t := P.anda(6, func():
		J.j.vida = 20
		return r.est == "reparando", .02)
	var doca := Robos.RO_naDoca(r)
	var v: float = r.vida
	J.mobs.clear()
	var t2 := P.anda(60, func(): return not r.est in ["reparando", "carregando"])
	P.confere("Sentinela: cai, volta para a estação e se conserta", t > 0 and doca and v < 3 and t2 > 0 and r.vida >= 16, [t, doca, v, t2, r.vida, r.est])
	P.limpa()
	r = P.robo("sentinela", 8, 8)
	P.eu(6, 6)
	P.anda(2)
	for x in range(-12, -7):
		for z in range(-12, -7): P.por(x, 4, z, "tijolo")
	J.j.p = Vector3(X0 - 9.5, Y + 5.01, Z0 - 9.5)
	t = P.anda(20, func(): return r.p.y > Y + 4.5 and not r._.get("salto"))
	r.bat = 11.0
	t2 = P.anda(30, func(): return Robos.RO_naDoca(r))
	P.confere("Sentinela: sem caminho, pula a jato até o dono; com pouca bateria volta sozinha", t > 0 and t2 > 0, [t, t2, P.livre(r)])
	P.limpa()
	r = P.robo("sentinela", 8, 8)
	P.eu(-5, -5)
	P.anda(3, func(): return not Robos.RO_naDoca(r) and not r._.get("salto") and Vector2(r.p.x - X0 - 8, r.p.z - Z0 - 8).length() > 4)
	r.bat = 0.0
	t = P.anda(3, func(): return r.est == "sem_bateria" and not r._.get("salto"))
	var p: Vector3 = r.p
	P.anda(6)
	P.confere("Sentinela: sem bateria no caminho, para onde está", t > 0 and Vector2(r.p.x - p.x, r.p.z - p.z).length() < .01 and r.est == "sem_bateria" and not Robos.RO_naDoca(r), [t, P.livre(r)])
	var o := {}
	for e in [null, "escudo", "vigia"]:
		P.limpa()
		P.noite()
		r = P.robo("sentinela", 0, 0, {"op": {"modo": "guardar"}}.merged({"esp": e} if e else {}))
		J.j.p = Vector3(X0 + 12.5, Y + 6, Z0 + 12.5)
		var m := P.bicho(Vida.MOB.keys().filter(func(k): return Vida.MOB[k].get("mau") and not Vida.MOB[k].get("voa") and not Vida.MOB[k].get("chefe"))[0], 0, 0, {"vida": 9999.0})
		var c := {"viu": false, "tiros": 0, "dist": 0.0, "era": 0.0, "vida": r.vida}
		var fica := func(z: float) -> void:
			m.merge({"p": Vector3(X0 + .5, Y + .1, Z0 + z), "v": Vector3.ZERO, "espera": 9.0}, true)
			J.j.vida = 20
			J.j.p = Vector3(X0 + 12.5, Y + 6, Z0 + 12.5)
		fica.call(-13.5)
		P.anda(14, func():
			fica.call(-13.5)
			if r.est == "lutando" or r._.get("mob"): c.viu = true
			return false)
		r.p = Robos.RO_doca(r)
		r._.merge({"mob": null, "rota": null}, true)
		fica.call(-10.0)
		P.anda(12, func():
			fica.call(-10.0)
			r.bat = 100.0
			var a: float = r._.get("tiroT", 0.0)
			if a > c.era + .5:
				c.tiros += 1
				c.dist = maxf(c.dist, Vector2(r.p.x - m.p.x, r.p.z - m.p.z).length())
			c.era = a
			return false)
		o[e if e else "comum"] = c
	P.confere("Escudo: carcaça 48 contra 24, e 6 tiros em 12 s contra 10", o.comum.vida == 24 and o.escudo.vida == 48 and absi(o.escudo.tiros - 6) <= 1 and absi(o.comum.tiros - 10) <= 1, o)
	P.confere("Vigia: vê a 14 blocos quem o comum não vê, atira a 10,5 contra 7,3, com carcaça 14", not o.comum.viu and o.vigia.viu and absf(o.vigia.dist - 10.5) < .4 and absf(o.comum.dist - 7.3) < .4 and o.vigia.vida == 14, o)

# Sala no subsolo, a 20 de altura.
func explorador() -> void:
	P.limpa()
	const D := 20 - Y
	for x in range(-14, 10):
		for z in range(-9, 10):
			for y in range(-4, 8): P.natural(x, D + y, z, "ar" if y >= 0 and y < 4 and absi(z) < 4 and x < 4 and (x > -4 or x > -13 and absi(z) < 2) else "rocha")
	P.natural(5, D + 1, 0, "v_ferro")
	P.natural(4, D + 1, -2, "v_diamante")
	P.natural(0, D + 1, -5, "v_cobre")
	J.j.p = Vector3(X0 + .5, 20.01, Z0 + .5)
	P.por(2, D, 2, "robo_estacao")
	var r := Robos.RO_criar("explorador", [X0 + 2, 20, Z0 + 2], {"bat": 100.0})
	r.slots[0] = Itens.novo("lanterna", 3)
	var t := P.anda(6, func(): return r.est == "seguindo" and not Robos.RO_naDoca(r))
	P.anda(9, func(): return r._.get("ecos", []).size() > 0)
	var nomes := func() -> Array:
		var l: Array = r._.get("ecos", []).map(func(e): return Robos.blocos[e.id].k)
		l.sort()
		return l
	P.confere("Explorador: aponta ferrite e cuprel perto; o adamante não aparece", nomes.call() == ["v_cobre", "v_ferro"], nomes.call())
	var b0: float = r.bat
	P.anda(10)
	var antes := P.conta("lanterna", [r.slots])
	r.op.poe = "1"
	J.m.chunk((X0) >> 4, Z0 >> 4)
	for k in J.m.c.values(): k.l[1].fill(12) # claro: nenhuma lanterna sai
	P.anda(4)
	var claro := P.conta("lanterna", [r.slots])
	for k in J.m.c.values(): k.l[1].fill(0)
	J.j.p = Vector3(X0 - 9.5, 20.01, Z0 + .5)
	P.anda(9)
	var luz := P.quantos(["lanterna"])
	P.confere("Explorador: lanterna só com a ordem, só no escuro, e tirada da bagagem", antes == 3 and claro == 3 and luz >= 1 and luz + P.conta("lanterna", [r.slots]) == 3, [antes, claro, luz, P.livre(r)])
	P.confere("Explorador: gasta bateria", b0 - r.bat > .8, b0 - r.bat)
	J.R.uMao = 0.0
	RoDesenho.RO_farol()
	P.confere("Explorador: acompanha no subsolo e o farol ilumina de onde ele está", t > 0 and longe(r) < 3 and J.R.uMao > .9 and absf(J.R.uMaoP.x - r.p.x) < .1, [t, longe(r), J.R.get("uMao"), J.R.get("uMaoP"), r.p])
	J.j.p = Vector3(X0 + .5, 20.01, Z0 + .5)
	P.anda(8, func(): return longe(r) < 2)
	r.op.veio = "v_cobre"
	r._.ecoT = 0.0
	P.anda(.3)
	var so: Array = nomes.call()
	P.eu(0, 0)
	r.p = Vector3(X0 + 1.5, Y + 1.5, Z0 + .5)
	r._.ecoT = 0.0
	r.op.veio = ""
	P.anda(.3)
	var fora: Array = nomes.call()
	r.op.modo = "ficar"
	t = P.anda(30, func(): return Robos.RO_naDoca(r))
	P.confere("Explorador: filtro do sonar; na superfície ele não prospecta; manda ficar e ele volta", so == ["v_cobre"] and fora.is_empty() and t > 0, [so, fora, t])
	P.limpa()
	r = P.robo("explorador", 8, 0)
	r.slots[0] = Itens.novo("lanterna", 3)
	J.j.p = Vector3(X0 - 8.5, Y + .01, Z0 + .5)
	var a := P.anda(200, func(): return r.est == "seguindo" and Vector2(r.p.x - r.e[0], r.p.z - r.e[2]).length() > 8)
	r = P.reabre()
	t = P.anda(60, func(): return r.est == "seguindo" and longe(r) < 3)
	P.confere("Salvar e reabrir no meio: explorador, longe da estação", a > 0 and t > 0 and P.conta("lanterna", [r.slots]) == 3, [a, t, P.livre(r)])

class Lugares extends P.Gerador:
	var q: Dictionary
	func estruturasPerto(_x, _z) -> Array: return q.e
	func minasPerto(_x, _z) -> Array: return q.m
	func cavernasPerto(_x, _z) -> Array: return q.c
func registros() -> void:
	var G: Array = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/robos/lugares.json")))
	P.limpa()
	var g := Lugares.new()
	var ruins := []
	var um := {}
	for q in G:
		g.q = q
		var r = OfRegras.OF_lugarDe(g, q.p[0], q.p[1], q.p[2])
		if r != q.r: ruins.append([q.p, r, q.r])
		if q.r and not um.has(q.r): um[q.r] = [q]
		elif q.r and um[q.r].size() < 2 and str(um[q.r][0].p) != str(q.p): um[q.r].append(q)
	P.confere("Onde há registro: a mesma resposta do jogo em %d pontos do gerador" % G.size(), ruins.is_empty() and um.size() == 3, ruins.slice(0, 5))
	# O baú de cada lugar, trazido para a mesa: o primeiro de cada tipo traz um registro junto do saque; o segundo, não.
	var vi := {}
	for k in ["ruina", "mina", "vila"]:
		P.natural(3, 0, 0, "bau")
		var p: Array = um[k][0].p
		var desloca := func(q: Dictionary) -> Dictionary: # põe o lugar inteiro onde a mesa está
			var o: Dictionary = q.duplicate(true)
			var dx: int = X0 + 3 - q.p[0]
			var dy: int = Y - q.p[1]
			var dz: int = Z0 - q.p[2]
			for s in o.e: s.merge({"x": s.x + dx, "h": s.h + dy, "z": s.z + dz}, true)
			for m in o.m:
				m.y += dy
				for s in m.seg: s.merge({"x": s.x + dx, "z": s.z + dz}, true)
			for s in o.c: s.merge({"x": s.x + dx, "y": s.y + dy, "z": s.z + dz}, true)
			return o
		for vez in 2:
			g.q = desloca.call(um[k][0])
			J.g = g
			J.cont.erase(P.chave(3, 0))
			J.solto.clear()
			P.natural(3, 0, 0, "bau")
			if k == "mina": Construir.quebrar(X0 + 3, Y, Z0, true)
			else: Oficina.OF_bauDeLugar(X0 + 3, Y, Z0)
			var l: Array = P.soltos() + J.cont.get(P.chave(3, 0), {}).get("slots", [])
			vi[k + str(vez)] = [P.conta("registro_automato", [l]), l.filter(func(s): return s and s.k != "registro_automato").size()]
		if p.is_empty(): return
	P.confere("Primeiro baú de ruína, mina (quebrado) e vila traz um registro, junto do saque; o segundo não repete", ["ruina", "mina", "vila"].all(func(k): return vi[k + "0"][0] == 1 and vi[k + "0"][1] > 0 and vi[k + "1"][0] == 0) and Oficina.o.lugares == ["ruina", "mina", "vila"], [vi, Oficina.o.lugares])
	Oficina.o.merge({"lugares": [], "feitos": OfRegras.OF_MONTA.keys()}, true)
	J.cont.erase(P.chave(3, 0))
	P.natural(3, 0, 0, "bau")
	Oficina.OF_bauDeLugar(X0 + 3, Y, Z0)
	P.confere("Com os nove prontos o baú vem normal", Oficina.o.lugares.is_empty() and not J.cont.has(P.chave(3, 0)), Oficina.o)
	P.por(4, 0, 0, "bau")
	Oficina.o.feitos = []
	Oficina.OF_bauDeLugar(X0 + 4, Y, Z0)
	P.confere("Baú posto pelo jogador nunca traz registro", Oficina.o.lugares.is_empty(), Oficina.o)
