extends SceneTree
# Os cenários de teste-robos.mjs no Godot, com os mesmos números: node godot/ferramentas/vez.mjs leve provas/robos_oficios.gd -- escavador carregador
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
const PARTES := ["escavador", "escavador2", "escavador3", "carregador", "pescador", "construtor", "lenhador"]
func _init() -> void: P.roda(self, PARTES)

func fundo(a: int, b: int, c: int, d: int, n := 12) -> void:
	for x in range(a, b + 1):
		for z in range(c, d + 1):
			for y in range(1, n + 1): P.natural(x, -y, z, "relva" if y == 1 else "terra" if y == 2 else "rocha")
func _pronto(r: Dictionary) -> bool: return r.est == "pronto" and not r.tarefa

func escavador() -> void:
	P.limpa()
	fundo(-6, 6, -6, 6)
	var s := P.bau(6, 2)
	var r := P.robo("escavador", 6, 0, {"bauEm": [6, 2], "semArea": true})
	P.fonte(8, 2).slots[0] = {"k": "carvao", "n": 30}
	r.op.fundo = "4"
	P.anda(3)
	P.confere("Escavador: espera a área ser marcada, não cava sozinho", r.est == "sem_area", r.est)
	r.area = P.area(2)
	var f := P.foto()
	var c := {"pulos": 0}
	var t := P.anda(900, func():
		if r._.get("salto"): c.pulos += 1
		return _pronto(r) and Robos.RO_naDoca(r))
	var camada := []
	for y in range(1, 6):
		var n := 0
		for x in range(-2, 3):
			for z in range(-2, 3):
				if P.pega(x, -y, z) != "ar": n += 1
		camada.append(n)
	P.confere("Escavador: 4 camadas, um degrau em cada, e volta para a estação", t > 0 and camada == [1, 1, 1, 1, 25], [t, camada, P.livre(r)])
	P.confere("Escavador: desce e sobe andando pela escada que deixou, sem resgate", t > 0 and c.pulos == 0, c)
	var l := [r.slots, s]
	P.confere("Escavador: cada bloco tirado virou um item (48 de terra e 48 de pedra)", P.conta("terra", l) == 48 and P.conta("pedra", l) == 48 and J.solto.is_empty(), [P.conta("terra", l), P.conta("pedra", l), P.soltos()])
	var fora := P.mudou(f, func(x, y, z, _k): return (maxi(absi(x), absi(z)) > 2 or y < -4) and x != 8)
	P.confere("Escavador: nada fora da área nem abaixo do limite muda", fora.is_empty(), fora)
	P.confere("Escavador: mais lento que a Broca Mk I (mais de 2 s por bloco)", t / 96 > 2, t / 96)
	print("       ritmo: %.2f s por bloco" % (t / 96))

func escavador2() -> void:
	P.limpa()
	fundo(-6, 6, -6, 6)
	var s := P.bau(6, 2)
	var r := P.robo("escavador", 6, 0, {"bauEm": [6, 2]})
	P.fonte(8, 2).slots[0] = {"k": "carvao", "n": 30}
	r.op.fundo = "4"
	r.area = P.area(3)
	P.por(-3, -1, -3, "tijolo")
	P.por(0, 0, -3, "bancada")
	P.natural(2, -2, -2, "agua")
	P.natural(-2, -3, 2, "v_diamante")
	P.natural(-1, -3, 2, "v_ferro")
	P.natural(3, -2, 3, "caixote")
	P.natural(-3, 0, 3, "arv_lumeira")
	for h in range(1, 4): P.natural(-3, h, 3, "caule_mar")
	var f := P.foto()
	var perto := [[3, -2, -2], [1, -2, -2], [2, -2, -1], [2, -2, -3], [2, -3, -2], [2, -1, -2]]
	var t := P.anda(1500, _pronto.bind(r))
	var guarda := P.mudou(f, func(x, _y, _z, k): return x < 5 and k in ["tijolo", "bancada", "agua", "v_diamante", "caixote", "arv_lumeira", "caule_mar"])
	P.confere("Escavador: bloco do jogador, caixote, adamante, árvore e água ficam", t > 0 and guarda.is_empty(), [t, guarda, P.livre(r)])
	var parede := P.mudou(f, func(x, y, z, _k): return [x, y, z] in perto)
	P.confere("Escavador: não abre a parede da água nem tira o chão de árvore e bancada", parede.is_empty() and P.pega(0, -1, -3) == "relva" and P.pega(-3, -1, 3) == "relva", parede)
	P.confere("Escavador: leva a ferrite, deixa o adamante", P.conta("ferro_bruto", [r.slots, s]) == 1 and P.conta("diamante", [r.slots, s]) == 0, P.livre(r))
func escavador3() -> void:
	P.limpa()
	fundo(-6, 6, -6, 6)
	P.bau(6, 2)
	var r := P.robo("escavador", 6, 0, {"bauEm": [6, 2]})
	P.fonte(8, 2).slots[0] = {"k": "carvao", "n": 30}
	r.op.fundo = "4"
	r.area = P.area(3)
	P.natural(0, 0, 0, "trilho_x")
	P.natural(1, 0, 0, "vagonete")
	P.natural(0, 0, 2, "flor_ambar")
	P.natural(-1, 0, -1, "rocha")
	P.por(-2, 0, -1, "tocha_w0")
	var t := P.anda(1500, _pronto.bind(r))
	var v := [P.pega(0, 0, 0), P.pega(0, -1, 0), P.pega(1, 0, 0), P.pega(1, -1, 0), P.pega(-2, 0, -1), P.pega(-1, 0, -1), P.pega(0, 0, 2)]
	P.confere("Escavador: trilho, vagonete e tocha de parede não perdem o apoio; planta sai com o chão", t > 0 and v == ["trilho_x", "relva", "vagonete", "relva", "tocha_w0", "rocha", "ar"], [t, v, P.livre(r)])
	P.limpa()
	fundo(-6, 6, -6, 6)
	r = P.robo("escavador", 6, 0)
	r.area = P.area(2)
	P.anda(40, func(): return r.tarefa and r.tarefa.get("f") and r.p.x < X0 + 3)
	var c := Robos.piso(r.p)
	for a in range(-1, 2):
		for b in range(-1, 2):
			for y in range(1, 8): P.por(c[0] - X0 + a, -y, c[2] - Z0 + b, 0)
	var y0: float = r.p.y
	P.anda(2)
	var caiu: float = y0 - r.p.y
	r.bat = 5.0
	t = P.anda(90, func(): return Robos.RO_naDoca(r))
	P.confere("Escavador: sem chão ele cai de verdade, e de um buraco sem saída a estação o puxa", caiu > 4 and t > 0, [caiu, t, P.livre(r)])

func carregador() -> void:
	P.limpa()
	var a := P.bau(4, 0, [["pedra", 60], ["cobre", 20], ["pic_ferro", 1], ["espiga_boa", 7]])
	var b := P.bau(-4, 0)
	var r := P.robo("carregador", 0, 4)
	P.anda(3)
	var nd: String = r.est
	a[2].d = 111
	r.de = P.chave(4, 0)
	P.anda(3)
	P.confere("Carregador: avisa que falta origem e destino", nd == "sem_origem" and r.est == "sem_destino", [nd, r.est])
	r.para = P.chave(-4, 0)
	var vazio := func(l: Array) -> bool: return l.all(func(s): return s == null)
	var t := P.anda(120, func(): return vazio.call(a) and vazio.call(r.slots))
	var esp := b.filter(func(s): return s and s.k == "espiga_boa")
	var pic := b.filter(func(s): return s and s.k == "pic_ferro")
	P.anda(3)
	P.confere("Carregador: leva qualquer item, com qualidade e durabilidade", t > 0 and P.conta("pedra", [b]) == 60 and P.conta("cobre", [b]) == 20 and esp and esp[0].n == 7 and pic and pic[0].d == 111 and r.est == "esperando", [t, b, P.livre(r)])
	P.limpa()
	a = P.bau(4, 0, [["pedra", 60], ["cobre", 20]])
	b = P.bau(-4, 0)
	r = P.robo("carregador", 0, 4, {"de": P.chave(4, 0), "para": P.chave(-4, 0)})
	r.op.leva = ["cobre"]
	P.anda(60)
	var filtro := [P.conta("pedra", [a]), P.conta("cobre", [b]), r.est]
	r.op.leva = []
	for i in 24:
		if b[i] == null or i == 0: b[i] = {"k": "tabua", "n": 60}
	r.slots[0] = {"k": "pedra", "n": 5}
	r.rumo = "ida"
	t = P.anda(20, func(): return r.est == "destino_cheio")
	P.confere("Carregador: o filtro vale, e destino cheio segura a carga", filtro == [60, 20, "esperando"] and t > 0 and P.conta("pedra", [a, r.slots]) == 65, [filtro, t, P.livre(r)])
	P.limpa()
	a = P.bau(4, 0, [["cobre_bruto", 12], ["carvao", 6], ["tabua", 9]])
	r = P.robo("carregador", 0, 4, {"de": P.chave(4, 0), "para": P.chave(-4, 0)})
	P.por(-4, 0, 0, "fornalha")
	var c := {"t": "forno", "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
	J.cont[P.chave(-4, 0)] = c
	r.op.leva = ["cobre_bruto", "carvao"]
	t = P.anda(260, func(): return P.conta("cobre", [a]) == 12)
	var carvao := P.conta("carvao", [a, r.slots, c.slots])
	P.confere("Carregador: abastece o processador, cada coisa no lugar, e traz a barra pronta", t > 0 and P.conta("cobre_bruto", [a, r.slots, c.slots]) == 0 and P.conta("tabua", [a]) == 9 and carvao >= 3 and carvao <= 5, [t, a, c, P.livre(r)])
	P.limpa()
	a = P.bau(4, 0, [["carvao", 30], ["pedra", 9]])
	r = P.robo("carregador", 0, 4, {"de": P.chave(4, 0), "para": P.chave(-4, 0)})
	var g := P.fonte(-4, 0, 0)
	P.anda(60)
	var ger = g.slots[0].k if g.slots[0] else null
	var pedra := P.conta("pedra", [a])
	Construir.quebrar(X0 + 4, Y, Z0, true)
	P.anda(4)
	P.confere("Carregador: no gerador só entra o combustível dele; origem quebrada vira aviso", ger == "carvao" and pedra == 9 and r.est == "sem_origem", [ger, pedra, r.est, r.de])

func lago(n := 3) -> void:
	for x in range(-3, 2):
		for z in range(-2, 3):
			for y in range(1, n + 1): P.por(x, -y, z, "agua")
	J.fluxo.clear()
func pescador() -> void:
	P.limpa()
	var s := P.bau(5, 2, [["bagas", 2]])
	var r := P.robo("pescador", 4, 0, {"bauEm": [5, 2]})
	P.fonte(6, 0)
	P.anda(4)
	P.confere("Pescador: sem água funda ele avisa", r.est == "sem_agua", r.est)
	lago()
	var agua := P.quantos(["agua"])
	r.slots[0] = Itens.novo("semente", 3)
	r.bat = 100.0
	var t := P.anda(500, func(): return r.est == "sem_material")
	P.confere("Pescador: uma isca por peixe, busca isca no baú, e para quando acaba", t > 0 and P.conta("peixe_cru", [s, r.slots]) == 5 and P.conta("semente", [s, r.slots]) + P.conta("bagas", [s, r.slots]) == 0 and P.conta("peixe_cru", [s]) == 5 and J.solto.is_empty(), [t, s, P.livre(r)])
	P.confere("Pescador: mais lento que o jogador (mais de 20 s por peixe) e a água fica", t / 5 > 20 and P.quantos(["agua"]) == agua, t / 5)
	P.limpa()
	lago(1)
	r = P.robo("pescador", 4, 0)
	r.slots[0] = Itens.novo("semente", 3)
	P.anda(6)
	P.confere("Pescador: poça rasa não vale", r.est == "sem_agua", r.est)

func construtor() -> void:
	P.limpa()
	var s := P.bau(7, 2, [["tijolo", 60], ["tijolo", 20], ["pedra", 5], ["semente", 9]])
	var r := P.robo("construtor", 7, 0, {"bauEm": [7, 2], "semArea": true})
	P.fonte(9, 2)
	P.anda(3)
	P.confere("Construtor: espera a área e não mexe no baú sozinho", r.est == "sem_area", r.est)
	r.op = {"planta": "cabana", "bloco": "tijolo"}
	r.area = P.area(2)
	P.por(-2, 1, -2, "pedra")
	P.por(0, 0, 0, "lanterna")
	var t := P.anda(700, _pronto.bind(r))
	var n := P.quantos(["tijolo"])
	P.confere("Construtor: cabana 5 × 5 completa, cada bloco saiu do baú (70 de 80)", t > 0 and n == 70 and P.conta("tijolo", [s, r.slots]) == 10 and J.solto.is_empty(), [t, n, RoTarefas.RO_planta(r).size(), P.livre(r)])
	var porta := [P.pega(2, 0, 0), P.pega(2, 1, 0), P.pega(2, 2, 0)]
	P.confere("Construtor: o que já estava lá fica, e a porta é um vão de dois", P.pega(-2, 1, -2) == "pedra" and P.pega(0, 0, 0) == "lanterna" and porta == ["ar", "ar", "tijolo"], porta)
	P.anda(20)
	P.confere("Construtor: só gasta o bloco escolhido e volta para a estação", P.conta("pedra", [s]) == 5 and P.conta("semente", [s]) == 9 and Robos.RO_naDoca(r), P.livre(r))
	P.confere("Construtor: mais lento que o jogador (mais de 1 s por bloco)", t / 70 > 1, t / 70)
	P.limpa()
	r = P.robo("construtor", 7, 0)
	r.op = {"planta": "muro", "bloco": ""}
	r.area = P.area(2)
	r.slots[0] = Itens.novo("pedra", 7)
	J.j.p = Vector3(X0 - 1.5, Y + .01, Z0 - 1.5)
	t = P.anda(90, func(): return r.est == "sem_material")
	P.confere("Construtor: sem bloco ele avisa, com os 7 no lugar", t > 0 and P.quantos(["pedra"]) == 7, [t, P.quantos(["pedra"]), P.livre(r)])

func arvore(x: int, z: int, h := 5) -> void:
	for y in h: P.natural(x, y, z, "tronco_mar")
	for a in range(-2, 3):
		for b in range(-2, 3):
			for y in range(h - 2, h + 1):
				if (a or b or y >= h) and absi(a) + absi(b) < 4: P.natural(x + a, y, z + b, "folha_mar")
func lenhador() -> void:
	P.limpa()
	var s := P.bau(9, 0)
	var r := P.robo("lenhador", 8, 0, {"bauEm": [9, 0]})
	P.fonte(10, 2)
	r.slots[0] = Itens.novo("muda_fruta", 2)
	arvore(0, 0, 5)
	arvore(-4, 4, 6)
	for y in 4:
		for q in [[3, -4], [4, -4], [3, -3], [4, -3]]: P.por(q[0], y, q[1], "tronco_mar")
	P.natural(3, 4, -4, "folha_mar")
	var f := P.foto()
	var t := P.anda(200, func(): return P.conta("tronco_mar", [s, r.slots]) >= 11 and not r.tarefa and P.quantos(["muda_fruta"]) == 2)
	P.anda(20)
	P.confere("Lenhador: corta as duas árvores e a madeira é a dos troncos (5 + 6)", t > 0 and P.conta("tronco_mar", [s, r.slots]) == 11 and P.conta("tronco_mar", [s]) == 11, [t, s, P.livre(r)])
	P.confere("Lenhador: replanta nos dois tocos", P.quantos(["muda_fruta"]) == 2 and Robos.mudas.size() == 2, [P.quantos(["muda_fruta"]), Robos.mudas])
	var casa := P.mudou(f, func(x, y, z, _k): return x >= 3 and x <= 4 and z <= -3 and z >= -4 and y >= 0 and y < 4)
	P.confere("Lenhador: troncos postos pelo jogador ficam intactos", casa.is_empty() and P.quantos(["tronco_mar"]) == 16, casa)
	P.confere("Lenhador: nada fica no chão", J.solto.is_empty(), P.soltos())
	P.limpa()
	r = P.robo("lenhador", 8, 0)
	r.area = P.area(1)
	arvore(-6, -6, 5)
	P.anda(40)
	P.confere("Lenhador: árvore fora da área não é tocada", P.quantos(["tronco_mar"]) == 5, r.est)
	P.limpa()
	s = P.bau(9, 0)
	r = P.robo("lenhador", 8, 0, {"bauEm": [9, 0]})
	P.fonte(10, 2)
	arvore(0, 0, 5)
	t = P.anda(120, func(): return r.est == "sem_muda" or not r.tarefa and P.quantos(["muda_fruta"]) > 0)
	P.confere("Estado: sem muda quando sobra toco para replantar", t > 0 and (r.est == "sem_muda" or P.quantos(["muda_fruta"]) == 1), [t, P.livre(r)])
	for q in Robos.blocos.filter(func(b): return b.get("arvore") and b.get("tronco") and Itens.itens.has("muda_" + str(b.arvore))): _veu(q.arvore, int(q.alto), q.drop)
func _veu(tipo: String, alto: int, madeira: String) -> void:
	P.limpa()
	var s := P.bau(9, 0)
	var r := P.robo("lenhador", 8, 0, {"bauEm": [9, 0]})
	var caule: String = Robos.blocos.filter(func(b): return b.get("oca") and b.get("tronco") == tipo)[0].k
	P.fonte(10, 2)
	for q in [[0, 0, P.natural], [-3, 3, P.por]]:
		P.por(q[0], -1, q[1], "areia" if tipo == "bulbeira" else "relva")
		q[2].call(q[0], 0, q[1], "arv_" + tipo)
		for h in range(1, alto): q[2].call(q[0], h, q[1], caule)
	var f := P.foto()
	var minha := func(x, y, z, _k): return x == -3 and z == 3 and y >= 0 and y < alto
	var t := P.anda(120, func(): return not r.tarefa and P.pega(0, 0, 0) == "muda_" + tipo)
	P.confere("Véu, %s: corta inteira (%d de madeira), sem deixar caule invisível, replanta a mesma e deixa de pé a do jogador" % [tipo, alto], t > 0 and P.conta(madeira, [s, r.slots]) == alto and P.quantos(["arv_" + tipo, caule]) == alto and P.mudou(f, minha).is_empty() and J.solto.is_empty(), [t, P.conta(madeira, [s, r.slots]), P.pega(0, 0, 0), P.livre(r)])
