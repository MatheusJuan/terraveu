class_name Receitas
# Porte de src/jogo.js: fabricar, fundir, guardar e o que cada clique da mochila faz. A frente tela desenha e chama estas funções; nenhuma delas toca em Control.

static var receitas: Array = Dados.ler("receitas")
static var itens: Dictionary = Itens.itens
static var blocos: Array = Itens.blocos
static var REPAROS: Array = Dados.ler("REPAROS")
static var MELHORIA: Dictionary = Dados.ler("MELHORIA")
static var BLINDAGEM: Dictionary = Dados.ler("BLINDAGEM")
static var REFINO: Dictionary = Dados.ler("REFINO")
static var ESPACOS: int = Dados.ler("ESPACOS")
static var BARRA: int = Dados.ler("BARRA")
static var ALCANCE_BAU: float = Dados.ler("ALCANCE_BAU")

# LISTAS[l]() do original: inv, mao2, veste ou cont (o recipiente aberto).
static func lista(l: String) -> Array:
	match l:
		"inv": return J.j.inv
		"mao2": return J.j.mao2
		"veste": return J.j.veste
	return J.cont.get(J.tela.k, {}).get("slots", []) if J.tela else []

# O que cabe no espaço i da lista l: um Callable(k) -> bool.
static func aceitaEm(l: String, i: int) -> Callable:
	match l:
		"mao2": return func(k): return k == "lanterna"
		"veste": return func(k): return itens[k].get("veste", -1) == i
		"inv": return func(_k): return true
	match J.tela.t:
		"forno":
			var c: Dictionary = J.cont[J.tela.k]
			if i == 0 or i == 3: return func(k): return Itens.aceitaForno(c, k)
			if i == 1: return func(k): return Itens.QUEIMA.has(k)
			return func(_k): return false
		"ger":
			if i: return func(k): return k == "celula"
			var pede = _combustivel()
			return func(k): return k == pede
	return func(k): return k != "multi"

static func _combustivel(): # o item que o gerador aberto queima, ou null
	var tipo = Jogador_.tipoGerador(J.tela.k)
	return Itens.GERADOR[tipo].get("item") if tipo else null

static func _mudou(som_ := "mover") -> void:
	Som.efeito(som_)
	J.mudou = true
	Tela_.atualizarTela()

# Clique num espaço da mochila ou de um recipiente (o mousedown de #tela).
static func clicarEspaco(l: String, i: int, direito := false, rapido := false) -> void:
	var L := lista(l)
	var s = L[i]
	var saida: bool = l == "cont" and J.tela.t == "forno" and (i == 2 or i == 4)
	if rapido and s and not J.cursor:
		# Transferência rápida: mochila <-> recipiente, vestir, ou barra <-> mochila.
		var c := lista("cont")
		var it: Dictionary = itens[s.k]
		var troca := func() -> int: return Itens.guardar(L, s, BARRA) if i < BARRA else Itens.guardar(L, s, 0, BARRA)
		var r: int
		if l != "inv": r = Itens.guardar(J.j.inv, s)
		elif J.tela.t == "bau": r = s.n if s.k == "multi" else Itens.guardar(c, s)
		elif J.tela.t == "forno" and (Itens.FUSAO.has(s.k) or Itens.QUEIMA.has(s.k)):
			var p := 1
			if Itens.FUSAO.has(s.k) and not (s.k.begins_with("tronco") and c[0]): p = 3 if J.cont[J.tela.k].get("mk2") and c[0] and c[0].k != s.k else 0
			r = Itens.guardar(c, s, p, p + 1)
		elif J.tela.t == "ger" and (s.k == "celula" or s.k == _combustivel()):
			var p := 1 if s.k == "celula" else 0
			r = Itens.guardar(c, s, p, p + 1)
		elif J.tela.t == "ger": r = troca.call()
		elif it.get("veste") != null and not J.j.veste[it.veste]:
			J.j.veste[it.veste] = s
			r = 0
		else: r = troca.call()
		if r: s.n = r
		else: L[i] = null
		if saida and not r: colherForno(J.cont[J.tela.k])
	else:
		var antes: int = J.cursor.n if J.cursor else 0
		J.cursor = Itens.clicar(L, i, J.cursor, direito, aceitaEm(l, i))
		if saida and (J.cursor.n if J.cursor else 0) > antes: colherForno(J.cont[J.tela.k])
	_mudou()

# Clique fora do painel com um item preso ao mouse: joga no chão.
static func largarCursor() -> void:
	if not J.cursor or J.cursor.k == "multi": return
	Jogador_.soltar(J.cursor, Jogador_.olho(), Jogador_.frente() * 6)
	J.solto[-1].id = -1.0
	J.cursor = null
	Tela_.atualizarTela()

# Fechar a tela devolve o que estava no mouse; o que não couber cai no chão (parte de fecharTela).
static func devolverCursor() -> void:
	if not J.cursor: return
	var r := Itens.guardar(J.j.inv, J.cursor)
	if r: Jogador_.soltar(Itens._com(J.cursor, r), Jogador_.olho())
	J.cursor = null

# Pegar tudo, guardar a mochila, arrumar o baú e organizar a mochila (parte de acaoTela).
static func pegarTudo() -> void: _passar(lista("cont"), J.j.inv, 0)
static func guardarTudo() -> void: _passar(J.j.inv, lista("cont"), BARRA)
static func arrumarBau() -> void:
	organizar(lista("cont"), 0)
	_mudou()
static func organizarMochila() -> void:
	organizar()
	_mudou()

static func _passar(de: Array, para: Array, i0: int) -> void:
	for i in range(i0, de.size()):
		if not de[i] or de[i].k == "multi": continue
		var r := Itens.guardar(para, de[i])
		if r: de[i].n = r
		else: de[i] = null
	_mudou()

# Junta pilhas e ordena a mochila (a barra rápida fica como está) ou um baú inteiro.
static func organizar(inv = null, de = null) -> void:
	if inv == null: inv = J.j.inv
	if de == null: de = BARRA
	var ordem := itens.keys()
	var l: Array = inv.slice(de).filter(func(s): return s != null)
	# sort_custom não preserva a ordem dos iguais, e o sort do JavaScript preserva: o índice desempata.
	var com := []
	for i in l.size(): com.append([ordem.find(l[i].k), -l[i].n, i])
	com.sort()
	for i in range(de, inv.size()): inv[i] = null
	for c in com: Itens.guardar(inv, l[c[2]], de)

# ---------- estoque ----------
# Baús a até 8 blocos também servem de estoque para fabricar e melhorar.
static func bausPerto() -> Array:
	var l := []
	for k in J.cont:
		var c: Dictionary = J.cont[k]
		if c.t != "bau": continue
		var p := Construir.deChave(k)
		if J.j.p.distance_to(Vector3(p[0] + .5, p[1] + .5, p[2] + .5)) <= ALCANCE_BAU and blocos[J.m.pegar(p[0], p[1], p[2])].k.begins_with("bau"): l.append(c.slots)
	return l

static func emEstoque(k: String, baus = null) -> int:
	var n := Itens.contar(J.j.inv, k)
	for l in (bausPerto() if baus == null else baus): n += Itens.contar(l, k)
	return n

static func temTudo(usa: Dictionary, baus = null) -> bool:
	if baus == null: baus = bausPerto()
	for k in usa:
		if emEstoque(k, baus) < usa[k]: return false
	return true

# Gasta primeiro o que está na mochila e completa com os baús.
static func consumir(usa: Dictionary) -> void:
	var listas := [J.j.inv] + bausPerto()
	for k in usa:
		var falta: int = usa[k]
		for l in listas:
			if falta: falta = Itens.tirar(l, k, falta)

static func custo(usa: Dictionary) -> String: return " + ".join(usa.keys().map(func(k): return "%d× %s" % [usa[k], itens[k].n.to_lower()]))
static func receitaDe(k: String) -> String:
	for r in receitas:
		if r.k == k: return custo(r.usa)
	return ""
static func temPicareta(n: int) -> bool: return J.j.mod.pic >= n - 1 or J.j.inv.any(func(s): return s and itens[s.k].get("ferr") == "pic" and itens[s.k].nivel >= n)

# ---------- fabricar ----------
# A receita pode ser feita onde a tela foi aberta?
static func pode(r: Dictionary) -> bool: return r.em == "mao" or J.tela.t == "bancada" or (J.tela.t == "fab" and r.get("estagio", 99) <= Base.estagio())

# Faz a receita de número i uma vez, ou até vinte. Devolve quantas fez.
static func criar(i: int, vinte := false) -> int:
	var x: Dictionary = receitas[i]
	var feitas := 0
	while feitas < (20 if vinte else 1) and temTudo(x.usa):
		consumir(x.usa)
		var s := Itens.novo(x.k, x.n)
		var r := Itens.guardar(J.j.inv, s)
		if r: Jogador_.soltar(Itens._com(s, r), Jogador_.olho())
		J.j.feitos += 1
		feitas += 1
	if J.tela and J.tela.t in ["bancada", "fab"]: Jogador_.som("martelo")
	else: Jogador_.som("tom", [320, 520, .09, .22, "triangle"])
	J.mudou = true
	Tela_.atualizarTela()
	return feitas

static func _obra(texto: String) -> void:
	Tela_.recado(texto)
	Jogador_.som("martelo")
	J.mudou = true
	Tela_.aba("traje")

static func _paga(usa) -> bool:
	if not usa or not temTudo(usa): return false
	consumir(usa)
	return true

# Próximo reparo do fabricador.
static func reparar() -> bool:
	var f: int = Base.estagio()
	if f >= REPAROS.size() or not _paga(REPAROS[f].usa): return false
	J.j.fab += 1
	J.j.feitos += 1
	_obra("%s: feito" % REPAROS[J.j.fab - 1].n)
	return true

# Sobe um módulo da multiferramenta (pic, mac, pa, esp, enx ou las).
static func melhorar(m: String) -> bool:
	var p = MELHORIA.get(str(J.j.mod[m] + 1))
	if not p or p.estagio > Base.estagio() or not _paga(p.usa): return false
	J.j.mod[m] += 1
	J.j.feitos += 1
	_obra("%s agora é Mk %s" % [Itens.MODULOS[m], Itens.MK[J.j.mod[m]]])
	return true

# Reforça a armadura vestida no lugar i.
static func blindar(i: int) -> bool:
	var v = J.j.veste[i]
	if not v: return false
	var mk: int = v.mk if v.get("mk") else 1
	var p = BLINDAGEM.get(str(mk + 1))
	if not p or p.estagio > Base.estagio() or not _paga(p.usa): return false
	v.mk = mk + 1
	v.d = itens[v.k].dur # o reforço também conserta a peça
	_obra("%s agora é Mk %s" % [itens[v.k].n, Itens.MK[v.mk]])
	return true

static func melhorarRefinaria() -> bool:
	if J.j.get("refino", 1) > 1 or REFINO.estagio > Base.estagio() or not _paga(REFINO.usa): return false
	J.j.refino = 2
	_obra("A refinaria do fabricador agora é Mk II")
	return true

static func talento(k: String) -> bool:
	var j: Dictionary = J.j
	if not j.pontos or Base.tal(k) >= 5: return false
	j.pontos -= 1
	j.tal[k] = Base.tal(k) + 1
	if k == "vigor": j.vida += 2
	Som.efeito("talento")
	Tela_.atualizarTela()
	return true

# ---------- fornalha, refinador e gerador ----------
# O recipiente da refinaria do fabricador em k, criado na primeira vez. A melhoria é do traje: vale onde quer que ele seja montado (parte de trocarAba).
static func refinaria(k: String) -> Dictionary:
	if not J.cont.has(k): J.cont[k] = {"t": "forno", "fab": true, "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
	var c: Dictionary = J.cont[k]
	if J.j.get("refino", 1) > 1 and not c.get("mk2"): c.merge({"mk2": true, "prog2": 0, "slots": c.slots + [null, null]}, true)
	return c

# Leva da mochila para a vaga tudo o que couber; o que estava lá volta para a mochila.
static func porNoForno(vaga: int, k: String) -> void:
	var forno: Dictionary = J.cont[J.tela.k]
	var c: Array = forno.slots
	var inv: Array = J.j.inv
	# No Mk II o material vai para a linha que já o funde, ou para a primeira livre.
	if forno.get("mk2") and vaga == 0: vaga = 0 if c[0] and c[0].k == k else 3 if c[3] and c[3].k == k else 0 if not c[0] else 3 if not c[3] else 0
	if c[vaga] and c[vaga].k != k:
		var r := Itens.guardar(inv, c[vaga])
		if r:
			c[vaga].n = r
			return
		c[vaga] = null
	for i in inv.size():
		var s = inv[i]
		if not s or s.k != k: continue
		var r := Itens.guardar(c, s, vaga, vaga + 1)
		if r:
			s.n = r
			break
		inv[i] = null
	_mudou()

static func colherForno(c: Dictionary) -> void:
	if c.xp >= 1:
		Jogador_.ganhar(floori(c.xp))
		c.xp = 0

# Tudo o que simular() faz a cada 0,25 s com relForno: geradores, fornos e o que cresce.
static func maquinas(rel: float) -> void:
	var B := Jogador_.B
	for k in J.cont.keys():
		if not J.cont.has(k): continue
		var c: Dictionary = J.cont[k]
		if c.t != "ger" and c.t != "forno": continue
		var p := Construir.deChave(k)
		var x: int = p[0]
		var y: int = p[1]
		var z: int = p[2]
		var perto: bool = J.m.chunk(x >> 4, z >> 4) != null
		if c.t == "ger":
			if not perto: continue
			var tipo = blocos[J.m.pegar(x, y, z)].get("gerador")
			if tipo and Itens.tickGerador(Jogador_.geradorEm(k), tipo, J.t < .5 and Blocar.ceuAberto(x, y, z), rel) and randf() < .5:
				Ar.part(x + Base.sorte(.2, .8), y + .95, z + Base.sorte(.2, .8), Vector3(.5, 1.6, 2.2), {"v": Vector3(Base.sorte(-.3, .3), 1.1, Base.sorte(-.3, .3)), "g": 0, "vida": .7, "tam": .06, "brilho": 1.3})
			continue
		var on := Itens.tickFornalha(c, rel) # funde mesmo longe do jogador
		if not perto: continue
		var nome: String = blocos[J.m.pegar(x, y, z)].k
		var base := nome.replace("_on", "")
		if Base.ehProcessador(nome) and nome.ends_with("_on") != on: Blocar.por(x, y, z, B[base + "_on" if on else base])
		if on and randf() < .5: Ar.part(x + Base.sorte(.3, .7), y + 1.05, z + Base.sorte(.3, .7), Vector3(.3, .28, .32), {"v": Vector3(0, 1, 0), "g": 0, "vida": 1.2, "tam": .14})
	# Quem volta para a fila durante a volta é visto de novo nela, como no Map do original.
	var fila := J.cresce.keys()
	var i := 0
	while i < fila.size():
		var k: String = fila[i]
		i += 1
		if not J.cresce.has(k): continue
		var r: float = J.cresce[k] - rel
		if r > 0:
			J.cresce[k] = r
			continue
		var p := Construir.deChave(k)
		if not J.m.chunk(p[0] >> 4, p[2] >> 4): continue
		var id: int = J.m.pegar(p[0], p[1], p[2])
		J.cresce.erase(k)
		if id == B.arbusto_vazio: Blocar.por(p[0], p[1], p[2], B.arbusto)
		elif blocos[id].get("cultura"): Fazenda.avancar(p[0], p[1], p[2])
		elif id == B.muda_fruta: Fazenda.brotarArvore(p[0], p[1], p[2])
		elif blocos[id].get("muda"): Fazenda.brotarDoVeu(p[0], p[1], p[2], B[blocos[id].muda])
		elif id == B.folha_mar: Blocar.por(p[0], p[1], p[2], B.folha_fruta)
		if J.cresce.has(k): fila.append(k)
