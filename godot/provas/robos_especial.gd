extends SceneTree
# O que cada especialização ganha e perde, no mesmo cenário de teste-oficina.mjs e contra o número medido no jogo; os modos salvos no meio do trabalho; e o replantio. node godot/ferramentas/vez.mjs leve provas/robos_especial.gd -- pescador guarda
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
const PARTES := ["semeador", "pescador", "lenhador", "carregador", "construtor", "escavador", "explorador", "guarda", "replanta"]
func _init() -> void: P.roda(self, PARTES)
# O mesmo cenário com o robô comum e com cada opção.
func lado(t: String, f: Callable) -> Dictionary:
	var o := {}
	for q in [null] + OfRegras.OF_ESP[t].keys():
		P.limpa()
		o[q if q else "comum"] = f.call(q)
	return o
# jogo: o número medido no original; folga: quanto pode variar, porque o robô pensa em intervalos sorteados.
func mede(oque: String, daqui: float, jogo: float, folga := .001) -> void: P.confere("%s: %.2f, no jogo %.2f" % [oque, daqui, jogo], absf(daqui - jogo) <= folga)
func robo(t: String, x: int, z: int, e, o := {}) -> Dictionary: return P.robo(t, x, z, o.merged({"esp": e}) if e else o)
func bica(x: int, z: int) -> void: P.fonte(x, z, 9e4)

func semeador() -> void:
	var r := lado("semeador", func(e):
		var s := robo("semeador", 5, 0, e, {"agua": 1})
		P.horta(81, 0, false)
		P.por(0, 0, 0, "grao0")
		J.fluxo.clear()
		P.anda(12, func(): return P.quantos(["arada_umida"]) > 0)
		var regou := P.quantos(["arada_umida"])
		P.limpa()
		s = robo("semeador", 5, 0, e, {"agua": 0})
		P.horta(9, "grao0", false)
		P.por(8, -1, 6, "agua")
		J.fluxo.clear()
		P.anda(25, func(): return s.agua > 0)
		var cheio: int = s.agua
		var est: String = s.est
		P.limpa()
		robo("semeador", 5, 0, e)
		P.fonte(7, 2)
		P.horta(81)
		P.anda(60)
		return {"regou": regou, "cheio": cheio, "est": est, "colheu": P.fez.get("colher", 0)})
	for q in [["comum", 9, 12, 37], ["irrigador", 25, 24, 21], ["colhedor", 0, 0, 53]]:
		mede("%s: canteiros por rega" % q[0], r[q[0]].regou, q[1])
		mede("%s: regas por tanque" % q[0], r[q[0]].cheio, q[2])
		mede("%s: pés colhidos por minuto" % q[0], r[q[0]].colheu, q[3], 4)
	var soma := lado("semeador", func(e): # a mesma sorte para os três: em 200 colheitas iguais, a mesma conta
		var s := robo("semeador", 5, 0, e)
		var o := {}
		seed(7)
		for i in 200:
			s.slots.fill(null)
			P.por(0, -1, 0, "arada_umida")
			P.por(0, 0, 0, "grao3")
			seed(1000 + i)
			RoTarefas.fim(s, {"a": "colher", "p": [X0, Y, Z0]})
			for q in s.slots:
				if q: o[q.k] = o.get(q.k, 0) + q.n
		return o)
	P.confere("Os três rendem o mesmo por pé: em 200 colheitas iguais, a mesma conta", soma.comum.size() >= 2 and soma.irrigador == soma.comum and soma.colhedor == soma.comum, soma)
	P.confere("Colhedor: não fica em alerta por não regar", r.colhedor.est == "esperando", r)

func pescador() -> void:
	var r := lado("pescador", func(e):
		var s := robo("pescador", 5, 0, e)
		s.slots[0] = Itens.novo("semente", 60)
		s.slots[1] = Itens.novo("semente", 60)
		for x in range(-4, 5):
			for z in range(-4, 5):
				P.por(x, -1, z, "agua")
				P.por(x, -2, z, "agua")
				P.por(x, -3, z, "rocha")
		J.fluxo.clear()
		bica(7, 2)
		P.anda(600, null, .1)
		var n: int = P.fez.get("pescar", 0)
		var bons := 0
		for i in 4000:
			s.slots.fill(null)
			s.slots[0] = Itens.novo("semente", 2)
			RoTarefas.fim(s, {"a": "pescar", "p": [X0, Y - 1, Z0]})
			if s.slots.any(func(q): return q and q.k.begins_with("peixe_cru_")): bons += 1
		return {"n": n, "bons": bons / 40.0})
	for q in [["comum", 20, 20], ["paciente", 14, 60], ["rede", 37, 0]]:
		mede("%s: peixes em dez minutos" % q[0], r[q[0]].n, q[1], 4)
		mede("%s: %% de peixe bom ou perfeito" % q[0], r[q[0]].bons, q[2], 2.5)

func arvore(x: int, z: int, h := 5) -> void:
	for y in h: P.natural(x, y, z, "tronco_mar")
	for a in range(-2, 3):
		for b in range(-2, 3):
			for y in range(h - 2, h + 1):
				if (a or b or y >= h) and absi(a) + absi(b) < 4: P.natural(x + a, y, z + b, "folha_mar")
func lenhador() -> void:
	var r := lado("lenhador", func(e):
		var s := P.bau(6, 0)
		var q := robo("lenhador", 5, 0, e, {"bauEm": [6, 0]})
		q.slots[0] = Itens.novo("muda_fruta", 4)
		arvore(0, 0)
		var c := {"corte": 0.0, "b0": 0.0}
		P.anda(60, func():
			if q.tarefa and q.tarefa.a == "cortar" and q.tarefa.get("f"):
				c.corte += .05
				c.b0 = q.bat
			return P.pega(0, 0, 0) == "ar")
		var gasto: float = c.b0 - q.bat
		c.muda = 0.0
		P.anda(45, func():
			c.muda = maxf(c.muda, J.cresce.get(P.chave(0, 0), 0))
			return false)
		var madeira := P.conta("tronco_mar", [s, q.slots])
		var toco := P.pega(0, 0, 0)
		P.limpa()
		q = robo("lenhador", 5, 0, e)
		var n := 0
		for k in 40:
			if q._.get("recarga"): break
			arvore(0, 0)
			J.plantas.clear()
			q.falta = []
			q.slots.fill(null)
			q.slots[0] = Itens.novo("muda_fruta", 8)
			q._.erase("nao")
			P.fez.erase("cortar")
			P.anda(30, func(): return q._.get("recarga") or P.pega(0, 0, 0) != "tronco_mar")
			n += P.fez.get("cortar", 0)
			P.anda(4, func(): return q._.get("recarga"))
			for y in 8:
				for x in range(-3, 4):
					for z in range(-3, 4):
						if P.pega(x, y, z) != "ar": P.por(x, y, z, 0)
		return {"corte": c.corte, "gasto": gasto, "muda": c.muda, "madeira": madeira, "toco": toco, "carga": n})
	for q in [["comum", 6.5, 4.5, 240, 16], ["viveirista", 10.4, 0, 120, 0], ["serrador", 3.5, 9, 0, 9]]:
		var v: Dictionary = r[q[0]]
		mede("%s: segundos para cortar 5 troncos" % q[0], v.corte, q[1], .11)
		if q[2]: mede("%s: bateria por corte" % q[0], v.gasto, q[2], .1)
		if q[3]: mede("%s: segundos para a muda crescer" % q[0], v.muda, q[3], .5)
		if q[4]: mede("%s: árvores por carga de bateria" % q[0], v.carga, q[4], 1)
		P.confere("%s: 5 troncos de madeira e a muda no toco" % q[0], v.madeira == 5 and v.toco == "muda_fruta", v)

func carregador() -> void:
	var r := lado("carregador", func(e):
		var a := P.bau(-9, 0, range(20).map(func(_i): return ["pedra", 60]))
		var b := P.bau(9, 0)
		var q := robo("carregador", 0, 6, e, {"de": P.chave(-9, 0), "para": P.chave(9, 0)})
		bica(1, 8)
		var c := {"maior": 0, "t0": 0.0, "ida": 0.0}
		P.anda(100, func():
			c.maior = maxi(c.maior, P.conta("pedra", [q.slots]))
			if P.fez.get("pegar") and not c.t0: c.t0 = Robos.t
			if P.fez.get("entregar") and not c.ida: c.ida = Robos.t - c.t0
			return false)
		return {"maior": c.maior, "ida": c.ida, "viagens": P.fez.get("entregar", 0), "soma": P.conta("pedra", [a, b, q.slots])})
	for q in [["comum", 360, 6.45], ["duplo", 720, 8.75], ["expresso", 180, 4.1]]:
		mede("%s: itens por viagem" % q[0], r[q[0]].maior, q[1])
		mede("%s: segundos de um baú ao outro, a 18 blocos" % q[0], r[q[0]].ida, q[2], .4)
	P.confere("Carregador: nenhuma pedra some nem aparece", r.values().all(func(q): return q.soma == 1200), r)

func marca(r: Dictionary, a: Array, b: Array) -> bool:
	r.area = null
	Robos.RO_marcar(r, "area")
	Robos.mira.a = [X0 + a[0], Y - 1, Z0 + a[1]]
	Robos._marca(r, {"x": X0 + b[0], "y": Y - 1, "z": Z0 + b[1], "id": 1}, Robos.mira)
	Robos.mira = null
	return r.area != null
func maior(f: Callable) -> int: return range(1, 18).reduce(func(m, n): return n if f.call(n) else m, 0)
func construtor() -> void:
	var r := lado("construtor", func(e):
		P.bau(9, 0, range(10).map(func(_i): return ["tijolo", 60]))
		var q := robo("construtor", 8, 0, e, {"bauEm": [9, 0], "semArea": true})
		var o := {"quadrado": maior(func(n): return marca(q, [-8, -8], [n - 9, n - 9])), "faixa": maior(func(n): return marca(q, [-8, 2], [n - 9, 4])), "plantas": RoTela.opcoes(q)[0][2].map(func(v): return v[0])}
		q.op.planta = "piso"
		for x in 3:
			for z in 3: P.por(x, -1, z, 0)
		q.area = P.area(0, 2, 0, 2)
		o.t = P.anda(90, func(): return P.fez.get("assentar", 0) >= 9)
		return o)
	for q in [["comum", 11, 11, 14.45], ["mestre", 17, 17, 18.5], ["pontes", 5, 17, 0]]:
		mede("%s: maior área quadrada, em blocos de lado" % q[0], r[q[0]].quadrado, q[1])
		mede("%s: maior faixa de 3 de largura, em blocos" % q[0], r[q[0]].faixa, q[2])
		if q[3]: mede("%s: segundos para 9 blocos" % q[0], r[q[0]].t, q[3], .8)
	P.confere("Pontes não monta cabana, e só ele monta ponte", r.pontes.plantas == ["ponte", "piso", "muro"] and "cabana" in r.comum.plantas and not "ponte" in r.comum.plantas, r)
	P.limpa()
	var s := P.bau(9, 1, range(4).map(func(_i): return ["tijolo", 60]))
	var p := P.robo("construtor", 8, 0, {"esp": "pontes", "bauEm": [9, 1], "semArea": true})
	p.op.planta = "ponte"
	for x in range(-6, 6):
		for z in range(-13, 14):
			for y in range(-6, 0): P.natural(x, y, z, "ar")
	p.area = P.area(-6, 5, -1, 1)
	bica(9, -2)
	var t := P.anda(400, func(): return p.est == "pronto")
	var certo := true
	for x in range(-6, 6):
		for z in range(-1, 2): certo = certo and P.pega(x, -1, z) == "tijolo" and P.pega(x, 0, z) == ("tijolo" if z else "ar")
	P.confere("Pontes: cruza sozinho um vão de 12 blocos, com piso, mureta dos dois lados e passagem livre", t > 0 and certo and 240 - P.conta("tijolo", [s, p.slots]) == 60, [t, certo, P.livre(p)])

func escavador() -> void:
	var r := lado("escavador", func(e):
		var q := robo("escavador", 5, 0, e, {"semArea": true, "op": {"fundo": "4"}, "area": P.area(1)})
		for x in range(-1, 2):
			for z in range(-1, 2):
				for y in range(1, 6): P.natural(x, -y, z, "rocha")
		for c in [[-1, -1], [0, 0], [1, 1], [-1, 1]]: P.natural(c[0], -2, c[1], "v_ferro")
		bica(7, 2)
		var c := {"gasto": 0.0, "ult": 100.0, "n": 0}
		var foi := P.anda(240, func():
			if P.fez.get("minerar", 0) > c.n: # parado, a diferença é só a do bloco
				c.n = P.fez.minerar
				c.gasto += c.ult - q.bat
			c.ult = q.bat
			return q.est in ["pronto", "sem_bau", "bloqueado"])
		var pedra := P.conta("pedra", [q.slots])
		return {"foi": foi, "n": c.n, "bat": c.gasto / maxi(1, c.n), "pedra": pedra, "ferro": P.conta("ferro_bruto", [q.slots]), "lado": maior(func(n): return n % 2 and n > 2 and marca(q, [-4, -4], [n - 5, n - 5]))})
	for q in [["comum", 107.8, 9, 29, 1.03], ["perfurador", 60.3, 3, 29, 0], ["peneira", 144.95, 9, 0, .51]]:
		var v: Dictionary = r[q[0]]
		mede("%s: segundos para o mesmo poço" % q[0], v.foi, q[1], q[1] * .03)
		mede("%s: maior área, em blocos de lado" % q[0], v.lado, q[2])
		mede("%s: pedras na bagagem" % q[0], v.pedra, q[3])
		if q[4]: mede("%s: bateria por bloco" % q[0], v.bat, q[4], .02)
	P.confere("Peneira: o mesmo minério e os mesmos blocos do comum", r.peneira.ferro == r.comum.ferro and r.comum.ferro > 0 and r.peneira.n == r.comum.n, r)

func explorador() -> void:
	var r := lado("explorador", func(e):
		var q := robo("explorador", 5, 0, e)
		P.eu(0, 0)
		P.anda(6)
		var b0: float = q.bat
		P.anda(20)
		var gasto: float = b0 - q.bat
		J.g.h = 200
		var c := Robos.piso(q.p)
		var longe := 0
		for d in range(3, 13):
			Blocar.por(c[0] - d, c[1], c[2], Robos.B.v_ferro, false)
			RoTarefas.RO_sondar(q)
			if q._.ecos.size(): longe = d
			Blocar.por(c[0] - d, c[1], c[2], 0, false)
		return {"gasto": gasto, "longe": longe})
	for q in [["comum", 2.6, 6], ["farol", 1.3, 0], ["prospector", 0, 10]]:
		if q[1]: mede("%s: bateria em 20 s" % q[0], r[q[0]].gasto, q[1], .1)
		mede("%s: alcance do sonar, em blocos" % q[0], r[q[0]].longe, q[2])

# A escolha sobrevive a salvar e abrir no meio do trabalho.
func obra(t: String, e) -> Dictionary:
	P.limpa()
	bica(9, 2)
	var o := {"nome": "Zeca"}
	var r: Dictionary
	match t:
		"semeador":
			r = robo(t, 5, 0, e, o.merged({"agua": 6}))
			P.horta(40)
		"pescador":
			r = robo(t, 5, 0, e, o)
			r.slots[0] = Itens.novo("semente", 40)
			for x in range(-3, 4):
				for z in range(-3, 4):
					for y in [1, 2]: P.por(x, -y, z, "agua")
			J.fluxo.clear()
		"lenhador":
			r = robo(t, 5, 0, e, o)
			r.slots[0] = Itens.novo("muda_fruta", 4)
			arvore(0, 0)
			arvore(-4, 3)
		"carregador":
			P.bau(-4, 0, range(20).map(func(_i): return ["pedra", 60]))
			P.bau(4, 0)
			r = robo(t, 0, 4, e, o.merged({"de": P.chave(-4, 0), "para": P.chave(4, 0)}))
		"construtor":
			P.bau(7, 0, range(6).map(func(_i): return ["tijolo", 60]))
			r = robo(t, 6, 0, e, o.merged({"bauEm": [7, 0], "area": P.area(-4, 3, -1, 1)}))
			if e != "pontes": r.op.planta = "piso"
			for x in range(-4, 4):
				for z in range(-1, 2): P.por(x, -1, z, 0)
		"escavador":
			r = robo(t, 5, 0, e, o.merged({"area": P.area(1), "op": {"fundo": "4"}}))
			for x in range(-1, 2):
				for z in range(-1, 2):
					for y in range(1, 6): P.natural(x, -y, z, "rocha")
		_:
			P.eu(0, 0)
			r = robo(t, 3, 0, e, o)
	return r
func guarda() -> void:
	var ruins := []
	var n := 0
	for t in OfRegras.OF_ESP:
		if t == "cuidador": continue # precisa dos animais da frente vida: robos_vivos.gd
		for e in [null] + OfRegras.OF_ESP[t].keys():
			n += 1
			var r := obra(t, e)
			var vai: bool = t in ["explorador", "sentinela"]
			var a := P.anda(40, func(): return r.est == "seguindo" if vai else r.tarefa and r.tarefa.get("f") and r.tarefa.t > .3 and r.tarefa.a != "abastecer")
			var era := P.livre(r).merged({"esp": r.get("esp"), "nome": r.nome, "op": r.op.duplicate(true), "vagas": r.slots.size()})
			var q = P.reabre()
			var abriu := P.livre(q).merged({"esp": q.get("esp"), "nome": q.nome, "op": q.op.duplicate(true), "vagas": q.slots.size()})
			var antes: int = P.fez.values().reduce(func(s, v): return s + v, 0)
			var fim := P.anda(60, func(): return vai or P.fez.values().reduce(func(s, v): return s + v, 0) > antes)
			if a < 0 or fim < 0 or not P.igual(era, abriu) or not is_same(Robos.RO_T(q), Robos.RO_T(r)): ruins.append([t, e, a, fim, era, abriu])
	P.confere("Salvar e abrir no meio do trabalho: %d modos voltam com a escolha, o ritmo e a bagagem, e terminam a tarefa" % n, ruins.is_empty(), ruins)
	P.limpa()
	var l := []
	for t in OfRegras.OF_ESP:
		for e in [null] + OfRegras.OF_ESP[t].keys():
			var s := {"k": "robo_" + t, "n": 1, "c": 10 + l.size()}
			if e: s.esp = e
			if l.size() % 2: s.nome = "R%d" % l.size()
			l.append(s)
	var b := P.bau(5, 0, [], 48)
	for i in l.size(): b[i] = l[i].duplicate()
	P.reabre()
	P.confere("No baú, os %d robôs voltam com escolha, nome e carga" % l.size(), P.igual(P.baude(5, 0).slice(0, l.size()), l), P.baude(5, 0))

# O Lenhador sempre replanta a mesma espécie, em qualquer modo. Tábua é escolha do jogador, na conta da receita.
func replanta() -> void:
	var especies := [["", 5, "tronco_mar"]] + Robos.blocos.filter(func(b): return b.get("arvore") and b.get("tronco") and Itens.itens.has("muda_" + str(b.arvore))).map(func(b): return [b.arvore, int(b.alto), b.drop])
	for modo in [["comum", null, ""], ["viveirista", "viveirista", ""], ["serrador, em tronco", "serrador", ""], ["serrador, em tábuas", "serrador", "1"]]:
		var ruins := []
		for q in especies:
			var muda: String = "muda_" + q[0] if q[0] else "muda_fruta"
			P.limpa()
			P.bau(6, 0)
			var r := robo("lenhador", 5, 0, modo[1], {"bauEm": [6, 0]})
			r.op.replanta = "" # a chave antiga em "Não": robô salvo assim também replanta
			r.op.tabua = modo[2]
			bica(7, 2)
			if not q[0]:
				r.slots[0] = Itens.novo("muda_fruta", 1)
				arvore(0, 0)
			else:
				P.por(0, -1, 0, "areia" if q[0] == "bulbeira" else "relva")
				P.natural(0, 0, 0, "arv_" + q[0])
				for h in range(1, q[1]): P.natural(0, h, 0, Robos.blocos.filter(func(b): return b.get("oca") and b.get("tronco") == q[0])[0].k)
			var conta := func(o: Dictionary) -> Dictionary:
				var l := [o.slots, P.baude(6, 0)]
				return {"mudas": P.conta(muda, l) + P.quantos([muda]), "tronco": P.conta(q[2], l), "tabua": P.conta("tabua", l)}
			var a := P.anda(60, func(): return r.falta.size() == 1 and not r.tarefa and P.pega(0, 0, 0) == "ar")
			var era: Dictionary = conta.call(r)
			r = P.reabre()
			var t := P.anda(60, func(): return not r.tarefa and P.pega(0, 0, 0) == muda)
			P.anda(6)
			var agora: Dictionary = conta.call(r)
			var certo: bool = agora.tronco == 0 and agora.tabua == q[1] * 4 if modo[2] else agora.tabua == 0 and agora.tronco == q[1]
			if a < 0 or t < 0 or not P.igual(era, agora) or not certo or r.falta.size() or J.solto.size() or P.pega(0, 0, 0) != muda: ruins.append([q, a, t, era, agora, P.livre(r)])
		P.confere("Lenhador %s: nas %d espécies, salva e abre entre o corte e o replantio, replanta a mesma, e mudas e madeira fecham" % [modo[0], especies.size()], ruins.is_empty(), ruins)
	var espera := {}
	for modo in [["comum", null, ""], ["viveirista", "viveirista", ""], ["tronco", "serrador", ""], ["tabua", "serrador", "1"]]:
		P.limpa()
		P.bau(6, 0)
		var q := robo("lenhador", 5, 0, modo[1], {"bauEm": [6, 0]})
		q.op.merge({"replanta": "", "tabua": modo[2]}, true)
		bica(7, 2)
		arvore(0, 0)
		P.anda(60, func(): # tira toda muda que a árvore soltar
			for i in q.slots.size():
				if q.slots[i] and q.slots[i].k == "muda_fruta": q.slots[i] = null
			return q.est == "sem_muda")
		var v := [q.est, q.falta.size()]
		q.slots[0] = Itens.novo("muda_fruta", 1)
		P.anda(25, func(): return P.pega(0, 0, 0) == "muda_fruta")
		espera[modo[0]] = v + [P.pega(0, 0, 0)]
	P.confere("Nos quatro modos, sem muda ele avisa, espera e replanta quando ela chega", espera.values().all(func(v): return v == ["sem_muda", 1, "muda_fruta"]), espera)
	P.limpa()
	var r := robo("lenhador", 5, 0, "serrador")
	P.confere("A chave das tábuas só existe no Serrador, e começa desligada", RoTela.opcoes(r).map(func(o): return o[0]) == ["tabua"] and not r.op.get("tabua") and RoTela.opcoes(P.robo("lenhador", -5, 0)).is_empty(), RoTela.opcoes(r))
	P.limpa()
	r = P.robo("lenhador", 5, 0)
	P.natural(0, 0, 0, "arv_lume")
	P.anda(25)
	P.confere("O Lume-gigante, que não tem muda, fica de pé", P.pega(0, 0, 0) == "arv_lume", r.est)
