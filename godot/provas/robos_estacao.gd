extends SceneTree
# Energia, bloqueio, mão do jogador, estação e salvamento: os cenários de teste-robos.mjs. node godot/ferramentas/vez.mjs leve provas/robos_estacao.gd -- energia fases
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
const PARTES := ["energia", "preso", "mao", "marcar", "estacao", "fases", "colheita", "longe", "antigos"]
func _init() -> void: P.roda(self, PARTES)
func _pronto(r: Dictionary) -> bool: return r.est == "pronto" and not r.tarefa

func energia() -> void:
	P.limpa()
	P.horta(4)
	var r := P.robo("semeador", 5, 0, {"bat": 4.0})
	var t := P.anda(30, func(): return r.est == "sem_energia")
	var doca := Robos.RO_naDoca(r)
	P.anda(10)
	P.confere("Estado: estação sem energia, e ele não trabalha", t > 0 and doca and P.quantos(["grao3"]) == 4, P.livre(r))
	var g := P.fonte(7, 2, 200)
	var b0: float = r.bat
	t = P.anda(30, func(): return r.bat >= 90)
	P.confere("Recarga: tira do gerador o mesmo que entra no robô", t > 0 and absf(200 - g.en - (r.bat - b0)) < 1.5, [t, g.en, r.bat - b0])
	P.limpa()
	r = P.robo("semeador", 5, 0, {"bat": 6.0})
	r.cel[0] = {"k": "celula", "n": 1, "c": 60}
	P.anda(15)
	P.confere("Recarga: a célula da estação também serve, e esvazia", r.cel[0].c < 1 and r.bat > 60 and r.bat < 67, [r.cel, r.bat])
	P.limpa()
	r = P.robo("semeador", 5, 0, {"semArea": true})
	P.anda(4)
	var a: String = r.est
	r.lig = false
	P.anda(4)
	P.confere("Estados: sem área e desligado", a == "sem_area" and r.est == "desligado", [a, r.est])

func preso() -> void:
	P.limpa()
	var r := P.robo("lenhador", 8, 8)
	for y in 5: P.natural(0, y, 0, "tronco_mar")
	P.natural(0, 5, 0, "folha_mar")
	P.natural(1, 4, 0, "folha_mar")
	for x in range(7, 10):
		for z in range(7, 10):
			for y in 4:
				if x != 8 or z != 8 or y > 2: P.por(x, y, z, "tijolo")
	var f := P.foto()
	var t := P.anda(40, func(): return r.est == "bloqueado")
	P.anda(20)
	var muro := P.mudou(f, func(_x, _y, _z, k): return k == "tijolo")
	P.por(7, 0, 8, 0)
	var t2 := P.anda(60, func(): return P.conta("tronco_mar", [r.slots]) > 0)
	P.confere("Estado: bloqueado por muro do jogador, que fica intacto, e segue quando a passagem abre", t > 0 and muro.is_empty() and t2 > 0, [t, muro, t2, P.livre(r)])
	var l := []
	for tipo in ["semeador", "escavador", "cuidador"]:
		P.limpa()
		var q := P.robo(tipo, 6, 0)
		q.p = Vector3(X0 + .5, Y + .02, Z0 + .5)
		q.slots[0] = Itens.novo("pedra", 7)
		for y in 3:
			for x in range(-1, 2):
				for z in range(-1, 2): P.por(x, y, z, "areia")
		l.append([tipo, P.anda(8, func(): return Robos.RO_naDoca(q)), P.conta("pedra", [q.slots])])
	P.confere("Soterrado: a estação puxa de volta, com a bagagem inteira", l.all(func(q): return q[1] > 0 and q[2] == 7), l)
	l = []
	for caso in [[.02, "rocha"], [.45, "rocha"], [.7, "rocha"], [.95, "rocha"], [.02, "robo_estacao"]]:
		P.limpa()
		var q := P.robo("escavador", 6, 0)
		P.fonte(8, 2)
		q.area = P.area(1)
		for x in range(-1, 2):
			for z in range(-1, 2):
				for y in 2:
					if x or z or not y: P.natural(x, y, z, "rocha")
		q.op.fundo = "4"
		q.p = Vector3(X0 + .5, Y + caso[0], Z0 + .5)
		q.slots[0] = Itens.novo("pedra", 1)
		P.por(0, 0, 0, caso[1])
		var n0 := P.conta("pedra", [q.slots])
		l.append([caso, P.anda(60, func(): return P.conta("pedra", [q.slots]) > n0 + 3)])
	P.confere("Bloco que surge nos pés dele, em qualquer altura, não o trava", l.all(func(q): return q[1] > 0), l)

# ---------- a mão do jogador ----------
func eu(x: float, z: float) -> void: P.eu(x, z)
func mira(x: float, y: float, z: float) -> void: P.mira(x, y, z)
func usa(x: float, y: float, z: float) -> void: P.usa(x, y, z)
func naMao(k = null, n := 1) -> void: P.naMao(k, n)
func mao() -> void:
	P.limpa()
	eu(5, 5)
	P.bau(5, 2)
	naMao("robo_estacao")
	usa(4, 0, 3)
	naMao("robo_semeador")
	usa(4, .1, 3)
	var r = Robos.lista[0] if Robos.lista else null
	P.confere("Coloca a estação e o robô com o botão direito; o baú vizinho já vem escolhido", P.pega(4, 0, 3) == "robo_estacao" and Robos.lista.size() == 1 and J.j.inv[1] == null and r.bau == P.chave(5, 2) and r.area and r.bat == 50, [P.pega(4, 0, 3), Robos.lista, J.j.inv[1]])
	P.limpa()
	eu(0, 0)
	naMao("robo_estacao")
	usa(2, 0, 2)
	naMao("bau")
	usa(-2, 0, 2)
	naMao("fornalha")
	usa(2, 0, -2)
	P.fonte(4, 3)
	naMao("robo_carregador")
	usa(2, .1, 2)
	r = Robos.lista[0] if Robos.lista else null
	if not r: return P.confere("Carregador pela mão: estação e robô", false, [P.pega(2, 0, 2), P.pega(-2, 0, 2), P.pega(2, 0, -2)])
	var gastou: bool = J.j.inv[1] == null
	P.anda(20)
	var antes: String = r.est
	naMao()
	Robos.RO_marcar(r, "de")
	usa(-2, .4, 2)
	var dentro = J.cont.get(P.chave(-2, 2))
	var vazio: bool = dentro != null and dentro.slots.all(func(s): return s == null)
	P.anda(20)
	var meio: String = r.est
	Robos.RO_marcar(r, "para")
	usa(2, .4, -2)
	var s := P.baude(-2, 2)
	s[0] = Itens.novo("cobre_bruto", 6)
	s[1] = Itens.novo("carvao", 3)
	var t := P.anda(260, func(): return P.conta("cobre", [s]) == 6)
	P.confere("Carregador pela mão: estação, robô, origem e destino clicados no mundo, e ele trabalha", gastou and antes == "sem_origem" and r.de == P.chave(-2, 2) and meio == "sem_destino" and r.para == P.chave(2, -2) and t > 0 and P.conta("cobre_bruto", [s, r.slots]) == 0, [gastou, antes, r.de, meio, r.para, t, P.livre(r)])
	P.confere("Baú posto pelo jogador e nunca aberto entra como origem vazio; o processador nunca aberto é preparado", vazio and J.cont.get(P.chave(2, -2), {}).get("t") == "forno", [dentro, J.cont.keys()])
	P.limpa()
	eu(0, 0)
	r = P.robo("carregador", 0, 4)
	naMao("bau")
	usa(-2, 0, 2)
	P.fonte(3, 0)
	P.por(2, 0, -2, "fogueira")
	P.por(-3, 0, 0, "pedra")
	naMao("bau_grande")
	usa(0, 0, -3)
	var par := []
	for x in range(-2, 3):
		for z in range(-4, 0):
			if P.pega(x, 0, z).begins_with("bau_g"): par.append([x, z])
	naMao()
	var marca := func(q: String, x: float, y: float, z: float) -> Array:
		Robos.RO_marcar(r, q)
		usa(x, y, z)
		var fim: bool = Robos.mira == null
		Robos.mira = null
		return [r[q], fim]
	var ger: bool = marca.call("para", 3, .4, 0)[0] == P.chave(3, 0)
	var fogo: bool = marca.call("para", 2, .2, -2)[0] == P.chave(2, -2)
	var pedra: Array = marca.call("para", -3, .5, 0)
	var gerDe: Array = marca.call("de", 3, .4, 0)
	var de: Array = marca.call("de", -2, .4, 2)
	var mesmo: Array = marca.call("para", -2, .4, 2)
	var g := par.map(func(q): return marca.call("para", q[0], .4, q[1])[0])
	P.confere("Destino: gerador, fogueira e baú grande por qualquer metade", ger and fogo and par.size() == 2 and g[0] == g[1] and J.cont[g[0]].slots.size() == 48, [ger, fogo, par, g])
	var o := P.robo("carregador", -13, -13)
	eu(11, 11)
	P.bau(13, 12)
	Robos.RO_marcar(o, "de")
	usa(13, .4, 12)
	P.confere("Recusa: bloco comum, gerador como origem, o mesmo dos dois lados e longe demais", pedra == [P.chave(2, -2), false] and gerDe == [null, false] and de[0] == P.chave(-2, 2) and mesmo == [P.chave(2, -2), false] and o.de == null, [pedra, gerDe, de, mesmo, o.de])

func marcar() -> void:
	P.limpa()
	eu(5, 5)
	var r := P.robo("semeador", 4, 3)
	Robos.RO_marcar(r, "area")
	usa(3, 0, 6)
	var canto: bool = Robos.mira != null and Robos.mira.a != null
	usa(7, 0, 8)
	var a: Dictionary = r.area
	P.confere("Marcar área: dois cantos no chão", canto and a.x1 - a.x0 == 4 and a.z1 - a.z0 == 2, a)
	Robos.RO_marcar(r, "area")
	usa(6, 0, 6)
	eu(-13, -13)
	usa(-13, 0, -14)
	P.confere("Marcar área: grande ou longe demais é recusada", r.area == a and Robos.mira != null, r.area)
	Robos.mira = null
	eu(5, 5)
	Robos.RO_marcar(r, "area")
	J.rato[2] = true
	mira(5, 0, 7)
	Jogador_.usar()
	for i in 10:
		P.passo(.06)
		Jogador_.usar()
	P.confere("Marcar área: segurar o botão vale um canto só", Robos.mira and Robos.mira.a and r.area == a, r.area)
	Robos.mira = null
	J.rato[2] = false
	var o := P.robo("semeador", 9, 9, {"semArea": true})
	Robos.RO_marcar(o, "area")
	usa(5, 0, 7)
	usa(7, 0, 8)
	var igual = o.area
	o.dono = "outra pessoa"
	var l := P.robo("lenhador", 10, 5, {"semArea": true})
	o.area = P.area(1, 4, 1, 4)
	Robos.RO_marcar(l, "area")
	usa(4, 0, 4)
	usa(6, 0, 4)
	P.confere("Área de robô do mesmo tipo e área de outra pessoa são recusadas", igual == null and l.area == null, [igual, l.area])
	for caso in [["escavador", 9], ["construtor", 11]]:
		P.limpa()
		eu(0, 0)
		P.bau(5, 5, [["tijolo", 60]])
		naMao("robo_estacao")
		usa(2, 0, 3)
		naMao("robo_" + caso[0])
		usa(2, .1, 3)
		var q = Robos.lista[0]
		var nasce = q.area
		var relva := P.quantos(["relva"])
		P.anda(6)
		var quieto: bool = q.est == "sem_area" and P.quantos(["relva"]) == relva
		naMao()
		Robos.RO_marcar(q, "area")
		usa(-1, 0, -1)
		usa(0, 0, -1)
		var dois = q.area
		var x: int = -(caso[1] >> 1) - 1
		eu(x + 1, -2)
		usa(x, 0, -4)
		eu(x + caso[1] - 1, -2)
		usa(x + caso[1], 0, -1)
		var grande = q.area
		eu(0, 0)
		usa(-2, 0, -3)
		usa(0, 0, -1)
		P.confere("%s pela mão: nasce sem área e parado, recusa 2 × 2 e maior que %d, aceita 3 × 3" % caso, nasce == null and quieto and dois == null and grande == null and q.area and q.area.x1 - q.area.x0 == 2 and q.area.z1 - q.area.z0 == 2 and Robos.mira == null, [nasce, quieto, dois, grande, q.area])

func estacao() -> void:
	P.limpa()
	for i in 7: P.por(i * 2 - 6, 0, -8, "robo_estacao")
	for i in 7: Robos.RO_colocar("semeador", [X0 + i * 2 - 6, Y, Z0 - 8], {"c": 80})
	P.confere("Limite de 6 robôs ligados; o sétimo fica desligado", Robos.RO_ligados("local") == 6 and Robos.lista.size() == 7, Robos.lista.size())
	P.limpa()
	var r := P.robo("semeador", 5, 0, {"bat": 33.0})
	r.slots[0] = Itens.novo("semente", 12)
	r.slots[1] = Itens.novo("espiga_boa", 5)
	r.cel[0] = {"k": "celula", "n": 1, "c": 21}
	r.lig = false
	var diz := func(s): return "%s:%d:%d" % [s.k, s.n, roundi(s.get("c", -1))]
	Construir.quebrar(X0 + 5, Y, Z0, true)
	var l := P.soltos().map(diz)
	l.sort()
	P.confere("Estação quebrada devolve robô (com a carga), bagagem, célula e a estação", Robos.lista.is_empty() and l == ["celula:1:21", "espiga_boa:5:-1", "robo_estacao:1:-1", "robo_semeador:1:33", "semente:12:-1"], l)
	r = P.robo("semeador", 5, 0, {"bat": 44.0})
	r.slots[0] = Itens.novo("batata", 9)
	Robos.RO_recolher(r)
	l = J.j.inv.filter(func(s): return s != null).map(diz)
	P.confere("Recolher devolve tudo para a mochila", "robo_semeador:1:44" in l and "batata:9:-1" in l and Robos.lista.is_empty(), l)

# ---------- salvar e abrir ----------
func _rocha(guarda := true) -> void:
	for x in range(-3, 4):
		for z in range(-3, 4):
			for y in range(1, 7):
				if not guarda or not Construir.posto(X0 + x, Y - y, Z0 + z): P.natural(x, -y, z, "rocha")
func _chorao(cheio := false) -> void:
	P.por(0, 0, 0, "arv_chorao")
	for h in range(1, 6): P.por(0, h, 0, "caule_rubro")
	Robos.mudas[P.chave(0, 0)] = true
	if cheio:
		for i in 24: P.baude(9, 0)[i] = {"k": "pedra", "n": 60}
func _forno() -> void:
	P.por(-4, 0, 0, "fornalha")
	J.cont[P.chave(-4, 0)] = {"t": "forno", "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
# Salva no meio de cada trabalho e reabre: o total de itens não muda a cada quadro, e ele termina.
func fases() -> void:
	var s := func() -> Array: return P.baude(9, 0)
	var la := func() -> Array: return P.baude(-4, 0)
	var toras := func(r): return P.conta("tronco_rubro", [r.slots, s.call()]) + P.quantos(["arv_chorao", "caule_rubro"])
	var veu := func(r): return P.pega(0, 0, 0) == "muda_chorao" and P.conta("tronco_rubro", [s.call()]) == 6
	var cenas := {
		"escavador": [func(r):
			_rocha()
			r.op.fundo = "4"
			r.area = P.area(1), func(r): return r.tarefa and r.tarefa.a == "minerar" and r.tarefa.get("t", 0) > .5 and P.conta("pedra", [r.slots]) > 2, func(r): return P.conta("pedra", [r.slots, s.call()]) + P.quantos(["rocha"]), _pronto],
		"carregador": [func(r):
			P.bau(-4, 0)
			s.call()[0] = Itens.novo("pedra", 50)
			s.call()[1] = Itens.novo("cobre", 9)
			r.merge({"bau": null, "de": P.chave(9, 0), "para": P.chave(-4, 0)}, true), func(r): return r.slots.any(func(q): return q != null), func(r): return P.conta("pedra", [r.slots, s.call(), la.call()]) + P.conta("cobre", [r.slots, s.call(), la.call()]), func(r): return (s.call() + r.slots).all(func(q): return q == null)],
		"carregador, na volta": [func(r):
			_forno()
			s.call()[0] = Itens.novo("cobre_bruto", 4)
			s.call()[1] = Itens.novo("carvao", 1)
			r.merge({"bau": null, "de": P.chave(9, 0), "para": P.chave(-4, 0)}, true)
			r.op.leva = ["cobre_bruto", "carvao"], func(r): return r.get("rumo") == "volta" and P.conta("cobre", [r.slots]) > 0, func(r): return P.conta("cobre", [r.slots, s.call(), la.call()]) + P.conta("cobre_bruto", [r.slots, s.call(), la.call()]), func(_r): return P.conta("cobre", [s.call()]) == 4],
		"pescador": [func(r):
			for x in range(-3, 2):
				for z in range(-2, 3):
					for y in range(1, 4): P.por(x, -y, z, "agua")
			J.fluxo.clear()
			r.slots[0] = Itens.novo("semente", 3), func(r): return r.tarefa and r.tarefa.a == "pescar" and r.tarefa.get("t", 0) > 8 and P.conta("peixe_cru", [r.slots]) > 0, func(r): return P.conta("peixe_cru", [r.slots, s.call()]) + P.conta("semente", [r.slots, s.call()]), func(_r): return P.conta("peixe_cru", [s.call()]) == 3],
		"construtor": [func(r):
			r.op = {"planta": "muro", "bloco": ""}
			r.area = P.area(1)
			r.slots[0] = Itens.novo("tijolo", 30), func(r): return r.tarefa and r.tarefa.a == "assentar" and r.tarefa.get("f") and P.conta("tijolo", [r.slots]) < 25, func(r): return P.conta("tijolo", [r.slots, s.call()]) + P.quantos(["tijolo"]), func(r): return r.est == "pronto"],
		"lenhador, árvore de pé": [func(_r): _chorao(), func(r): return r.tarefa and r.tarefa.a == "cortar" and not r.tarefa.get("f"), toras, veu],
		"lenhador, no meio do corte": [func(_r): _chorao(), func(r): return r.tarefa and r.tarefa.a == "cortar" and r.tarefa.get("t", 0) > 2, toras, veu],
		"lenhador, muda plantada": [func(_r): _chorao(), func(_r): return P.pega(0, 0, 0) == "muda_chorao", toras, veu],
		"lenhador, baú cheio": [func(_r): _chorao(true), func(r): return P.pega(0, 0, 0) == "muda_chorao" and r.est == "bau_cheio", toras, func(r): return r.est == "bau_cheio" and P.pega(0, 0, 0) == "muda_chorao" and P.conta("tronco_rubro", [r.slots]) == 6],
	}
	for nome in cenas:
		var c: Array = cenas[nome]
		P.limpa()
		P.bau(9, 0)
		var r := P.robo(nome.split(",")[0], 8, 0, {"bauEm": [9, 0]})
		P.fonte(10, 2)
		c[0].call(r)
		var a := P.anda(200, func(): return c[1].call(r))
		var total = c[2].call(r)
		var era := P.livre(r)
		var n = P.reabre()
		var abriu := P.livre(n)
		var certo := [true]
		var t := P.anda(400, func():
			if c[2].call(n) != total: certo[0] = false
			return c[3].call(n))
		P.confere("Salvar e reabrir no meio: %s" % nome, a > 0 and t > 0 and certo[0] and P.igual(era, abriu), {"a": a, "t": t, "total": total, "agora": c[2].call(n), "era": era, "abriu": abriu, "r": P.livre(n)})

# Salvar no meio da colheita, e terminar depois sem semente a mais nem a menos.
const PES := ["grao0", "grao1", "grao2", "grao3"]
func _colhendo() -> Dictionary:
	P.limpa()
	P.bau(6, 0, [["semente", 9]])
	var r := P.robo("semeador", 5, 0, {"bauEm": [6, 0], "agua": 7, "op": {"cultura": "trigo"}})
	P.fonte(7, 2)
	P.horta(30)
	P.anda(60, func(): return r.tarefa and r.tarefa.a == "colher" and r.tarefa.get("f") and r.tarefa.t > .5 and P.conta("espiga", [r.slots]) > 2)
	return r
func colheita() -> void:
	var r := _colhendo()
	var antes := P.livre(r).merged({"agua": r.agua, "op": r.op.duplicate(), "bau": P.baude(6, 0).duplicate(true), "pes": P.quantos(["grao3"])})
	r = P.reabre()
	var depois := P.livre(r).merged({"agua": r.agua, "op": r.op, "bau": P.baude(6, 0), "pes": P.quantos(["grao3"])})
	P.confere("Salvar e reabrir no meio da colheita: tudo volta como estava", antes.tarefa and P.igual(antes, depois), [antes, depois])
	var tudo := func() -> int: return P.conta("semente", [r.slots, P.baude(6, 0)]) + P.quantos(PES)
	var a: int = tudo.call()
	var t := P.anda(200, func(): return P.quantos(["grao3"]) < 10)
	P.confere("Depois de reabrir ele termina o serviço, sem semente a mais nem a menos", t > 0 and absi(a - tudo.call()) <= 1, [a, tudo.call(), t])

# O pedaço do mundo sai da memória com o jogador longe, e volta com ele.
func longe() -> void:
	var r := _colhendo()
	var casa: Vector3 = J.j.p
	J.solto.clear()
	var ida := P.retrato(r)
	J.j.p = Vector3(X0 + 900.5, 80, Z0 + .5)
	var g := P.descarrega(func(_x, _z): return true)
	P.anda(60)
	P.confere("Longe, com o mundo descarregado: robô parado, nada muda em 60 s", Robos.lista.size() == 1 and P.retrato(r) == ida, [ida, P.retrato(r)])
	P.volta(g)
	J.j.p = casa
	var n := P.quantos(["grao3"])
	P.confere("De volta, ele retoma o trabalho", n > 0 and P.anda(120, func(): return P.quantos(["grao3"]) < n) > 0, [n, P.livre(r)])
	# Só o destino fora da memória: a rocha que aparece no lugar não pode virar "destino quebrado".
	P.limpa()
	P.bau(4, 0, [["pedra", 60], ["cobre", 60], ["tabua", 60], ["ferro", 60], ["carvao", 60], ["terra", 60], ["semente", 60], ["vidro", 60]])
	P.bau(-16, 0)
	r = P.robo("carregador", 2, 3, {"de": P.chave(4, 0), "para": P.chave(-16, 0)})
	P.anda(30, func(): return r.slots.any(func(q): return q != null) and r.tarefa)
	var tinha := P.livre(r)
	g = P.descarrega(func(x, _z): return x == floori((X0 - 16) / 16.0))
	P.anda(20)
	var parado := P.livre(r)
	P.volta(g)
	P.confere("Só o destino longe: o Carregador espera com a carga, sem perder o destino", g.size() > 0 and P.igual(tinha, parado) and r.para == P.chave(-16, 0), [g.size(), tinha, parado])
	P.confere("Destino de volta à memória: ele entrega", P.anda(60, func(): return P.conta("pedra", [P.baude(-16, 0)]) == 60) > 0, P.livre(r))

func antigos() -> void:
	P.limpa()
	var f := P.foto()
	J.frentes = {}
	Frentes.abrir()
	P.anda(3)
	P.confere("Mundo de antes dos robôs: nenhum bloco muda e nenhum robô aparece", Robos.lista.is_empty() and P.mudou(f, func(_x, _y, _z, _k): return true).is_empty() and Robos.guardar().robos.is_empty(), Robos.lista)
	P.bau(6, 0)
	P.robo("lenhador", 5, 0, {"bauEm": [6, 0]})
	var d = JSON.parse_string(JSON.stringify(Salvar.plano(Robos.guardar())))
	var r: Dictionary = d.robos[0]
	for k in ["de", "para", "camada", "rumo"]: r.erase(k)
	r.falta = [[X0, Y, Z0]]
	r.slots[0] = {"k": "muda_fruta", "n": 2}
	var o: Dictionary = r.duplicate(true)
	o.t = "semeador"
	o.e = [X0 - 5, Y, Z0]
	o.k = P.chave(-5, 0)
	o.p = [X0 - 4.5, Y + .5, Z0 + .5]
	o.slots[0] = {"k": "semente", "n": 7}
	d.robos.append(o)
	d.robos.append({"t": "inexistente", "k": "0,0,0", "e": [0, 0, 0], "p": [0, 0, 0], "slots": []})
	Robos.abrir(d)
	P.confere("Robô de um tipo desconhecido no arquivo não derruba o mundo", Robos.lista.size() == 2, Robos.lista.size())
	P.anda(30, func(): return P.pega(0, 0, 0) == "muda_fruta")
	P.confere("Mundo da 1ª leva: o robô segue e replanta o toco antigo", Robos.lista.size() == 1 and P.pega(0, 0, 0) == "muda_fruta", [Robos.lista.size(), P.pega(0, 0, 0)])
	var l := P.soltos().map(func(s): return "%s:%d" % [s.k, s.n])
	l.sort()
	P.confere("Estação que sumiu devolve robô e bagagem no chão, sem perder nada", l == ["robo_semeador:1", "semente:7"], l)
