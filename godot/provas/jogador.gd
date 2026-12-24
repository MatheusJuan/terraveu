extends SceneTree
# Repete no Godot as entradas de godot/jogador/gabarito.mjs e compara com o que o jogo original respondeu.
#   node godot/jogador/dados.mjs && node godot/jogador/gabarito.mjs && node godot/ferramentas/vez.mjs leve provas/jogador.gd [-- partes] && node godot/jogador/gabarito.mjs volta
# A página da tela não é montada: redesenhá-la a cada um dos 2.400 cliques levaria minutos. Por isso Tela_ reclama de página nula, e as regras seguem.
const PASTA := "res://gerado/provas/jogador/"
const L := 36864
var G: Dictionary
var bytes: PackedByteArray
var molde: Mundo
const Erros := preload("res://provas/jogador_erros.gd")
var ruins := 0
var daParte := 0
var contas := 0
var maior := 0.0

func _initialize() -> void:
	Erros.semPagina = not "pagina" in OS.get_cmdline_user_args() # "-- pagina golpes": contraprova do contador
	OS.add_logger(Erros.new())
	G = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(PASTA + "gabarito.json")))
	bytes = FileAccess.get_file_as_bytes(PASTA + "mundo.bin")
	Blocos.carregar()
	Texturas.carregar()
	Salvar.pasta = "user://prova-jogador"
	Itens.sorteioFixo = -1.0
	var so := OS.get_cmdline_user_args() # partes a rodar; sem nenhuma, todas
	for p in ["tabelas", "cenas", "mira", "itens", "fornos", "quebra", "dano", "arvores", "maos", "bateria", "receitas", "cliques", "maquinas", "cresce", "golpes", "sono", "mundos"]:
		if so and not p in so: continue
		daParte = 0
		contas = 0
		maior = 0.0
		var t := Time.get_ticks_msec()
		call(p)
		ruins += daParte
		print("%-9s %6d comparações, %d diferenças, maior desvio %.6f, %d ms" % [p, contas, daParte, maior, Time.get_ticks_msec() - t])
	if Erros.n:
		ruins += Erros.n
		print("ERRO DE SCRIPT fora da tela: ", Erros.n)
	print("jogador: ", "TUDO IGUAL" if not ruins else "%d DIFERENÇAS" % ruins)
	Fecho.soltar()
	quit(1 if ruins else 0)

func erro(onde: String, a, b) -> void:
	daParte += 1
	if daParte <= 12: print("  ", onde, ": aqui ", str(a).left(160), " | no jogo ", str(b).left(160))

# a: daqui; b: do original. Vetor já vem como lista.
func igual(onde: String, a, b, tol := 1e-4) -> void:
	contas += 1
	if (a is float or a is int or a is bool) and (b is float or b is int or b is bool):
		var d := absf(float(a) - float(b))
		maior = maxf(maior, d) if d <= tol else maior
		if d > tol: erro(onde, a, b)
	elif a is Array and b is Array:
		if a.size() != b.size(): erro(onde + " (tamanho)", a, b)
		else:
			for i in a.size(): igual("%s[%d]" % [onde, i], a[i], b[i], tol)
	elif a is Dictionary and b is Dictionary:
		for k in b: igual("%s.%s" % [onde, k], a.get(k), b[k], tol)
		for k in a:
			if not b.has(k) and a[k] != null: erro("%s.%s (a mais)" % [onde, k], a[k], null)
	elif typeof(a) != typeof(b) or a != b: erro(onde, a, b)

func v(p: Vector3) -> Array: return [p.x, p.y, p.z]

func lugar(p := [0, 11.0001, 0], o := {}) -> Dictionary:
	# Acender a luz de 45 chunks custa: faz uma vez, e cada cena leva uma cópia.
	if not molde:
		molde = Mundo.new()
		for n in G.ordem.size():
			var q: PackedStringArray = G.ordem[n].split(",")
			molde.entrar(int(q[0]), int(q[1]), bytes.slice(n * L, n * L + L), 40)
	J.m = Mundo.new()
	for k in molde.c:
		var de: Mundo.Chunk = molde.c[k]
		var c := Mundo.Chunk.new()
		c.cx = de.cx
		c.cz = de.cz
		c.topo = de.topo
		c.b = de.b.duplicate() # PackedByteArray vai por referência
		for l in de.l: c.l.append(l.duplicate())
		J.m.c[k] = c
	J.seed = 100
	J.dif = o.get("dif", 1)
	J.criativo = o.get("criativo", false)
	J.voa = o.get("voa", false)
	J.t = .2
	J.dia = 1
	for k in ["mobs", "solto", "proj", "quedas", "raios"]: Salvar._J.set(k, [])
	for k in ["cont", "ed", "cresce", "solo", "plantas", "mapa", "tecla", "fluxo", "fluxoLava", "frentes"]: Salvar._J.set(k, {})
	for k in ["alvo", "alvoMob", "tela", "dorme", "bau", "tiro", "comendo", "pesca", "cursor", "minera"]: Salvar._J.set(k, null)
	J.lz = Base.novaArma()
	J.rato = [false, false, false]
	J.modoAte = 0
	J.usou = 0.0
	J.recarga = 0.0
	J.estado = "jogo"
	J.pronto = true
	J.j = Base.novoJogador(p)
	J.j.merge(o.get("j", {}).duplicate(true), true)
	return J.j

# ---------- 1 ----------
func tabelas() -> void:
	for id in Blocos.lista.size():
		igual("colisão %d" % id, Blocos.lista[id].colisao, G.colisao[id])
		if id: igual("mira %d" % id, Blocos.lista[id].mira, G.mira[id])

# ---------- 2 ----------
const CAMPOS := ["x", "y", "z", "vx", "vy", "vz", "chão", "vida", "fome", "sac", "exa", "ar", "fogo", "agacha", "corre", "submerso", "bateria", "andou", "morto"]
func cenas() -> void:
	for c in G.cenas:
		var j := lugar(c.p, c.o)
		var n := 0
		var pior := 0.0
		var antes := daParte
		for r in c.roteiro:
			J.tecla = r[1] if r[1] else {}
			if r.size() > 2: Jogador_.ligarJato()
			for q in r[0]:
				if J.estado != "morto": Jogador_.jogador(1 / 60.0)
				n += 1
				if n % 5: continue
				var a := v(j.p) + v(j.v) + [j.chao, j.vida, j.fome, j.sac, j.exa, j.ar, j.get("fogo", 0), j.get("agacha"), j.get("corre"), J.subm, j.bat, j.get("anda", 0), J.estado == "morto"]
				var b: Array = c.quadros[n / 5 - 1]
				for i in 3: pior = maxf(pior, absf(a[i] - b[i]))
				if daParte == antes: # o primeiro desvio basta: os seguintes são consequência
					for i in a.size(): igual("%s, quadro %d, %s" % [c.nome, n, CAMPOS[i]], a[i], b[i], 5e-3 if absf(b[0]) < 1000 else 2e-2)
		if pior > 1e-3: print("  %s: posição desvia até %.5f" % [c.nome, pior])

# ---------- 3 ----------
func mira() -> void:
	lugar()
	for q in G.raios:
		var h = Jogador_.mirar(Jogador_.v3(q[0]), Jogador_.v3(q[1]), q[2])
		igual("raio %s" % str(q[0]), [h.x, h.y, h.z, h.id, h.n.x, h.n.y, h.n.z, h.t] + h.cx if h else null, q[3])

# ---------- 4 ----------
func itens() -> void:
	igual("novo", Itens.itens.keys().map(func(k): return Itens.novo(k)), G.novos)
	var inv := []
	inv.resize(12)
	var cur = null
	for n in G.itens.size():
		var q: Array = G.itens[n]
		var a: Array = q[1]
		var r
		match q[0]:
			"guardar": r = Itens.guardar(inv, Itens.novo(a[0], a[1]), a[2], a[3])
			"tirar": r = Itens.tirar(inv, a[0], a[1])
			"contar": r = Itens.contar(inv, a[0])
			"clicar":
				cur = Itens.clicar(inv, a[0], cur, a[1], func(k): return a[2] or k == "carvao")
				r = cur
		igual("%s %d devolve" % [q[0], n], r, q[2])
		igual("%s %d espaços" % [q[0], n], inv, q[3])
		if daParte: return
	for q in G.defesa: igual("defesa %s Mk %d" % [q[0], q[1]], Itens.defesaDe({"k": q[0], "mk": q[1]}), q[2], 1e-9)
	for q in G.ferramenta: igual("ferramenta %s %d" % [q[0], q[1]], Itens.ferramenta({q[0]: q[1]}, q[0]), q[2])
	var mod := Itens.modulosNovos()
	igual("converter", [Itens.converter(mod, G.converter[0]), mod], G.converter.slice(1))
	for q in G.aceita: igual("forno aceita " + q[0], [Itens.aceitaForno({}, q[0]), Itens.aceitaForno({"fogueira": true}, q[0])], q.slice(1))
	for q in G.saque: igual("saque %s" % str(q[0]), Itens.saque(q[0][0], q[0][1], q[0][2], q[0][3]), q[1])
	for q in G.sementes: igual("semente " + q[0], Itens.sementeDe(q[0]), q[1])

# ---------- 5 ----------
func fornos() -> void:
	for i in G.fornos.size():
		var f: Dictionary = G.fornos[i][0]
		for n in range(1, 481):
			var on := Itens.tickFornalha(f, .25)
			if n % 16 == 0: igual("forno %d, tique %d" % [i, n], [on, f], G.fornos[i][1][n / 16 - 1])
	for q in G.geradores:
		for n in range(1, 401):
			var on := Itens.tickGerador(q[1], q[0], n % 100 < 60, .25)
			if n % 10 == 0: igual("gerador %s, tique %d" % [q[0], n], [on, q[1]], q[2][n / 10 - 1])

# ---------- 6 ----------
func quebra() -> void:
	for q in G.quebra:
		var j := lugar()
		j.inv[0] = Itens.novo(q[0]) if q[0] else null
		j.merge(q[1], true)
		for id in range(1, q[2].size()):
			var b: Dictionary = Itens.blocos[id]
			igual("%s em %s" % [q[0], b.k], [-1 if b.dureza == INF else Construir.tempoDe(id), Construir.colhe(id), Construir.faltaPara(id)], q[2][id], 1e-9)

# ---------- 7 ----------
func dano() -> void:
	for q in G.dano:
		var j := lugar([0, 11.0001, 0], q[0])
		var a: Array = q[1]
		Jogador_.ferir(a[0], a[1], a[2], a[3], a[4])
		igual("ferir %s" % str(q[1]), [j.vida] + v(j.v) + [j.inv0, j.nivel, j.pontos, j.xp, J.solto.size()], q[2])
		igual("armadura %s" % str(q[1]), j.veste, q[3])
		igual("morreu %s" % str(q[1]), J.estado == "morto", q[4])
	# Pluma da Fênix acesa: fogo e lava não ferem, o resto sim.
	for q in G.pluma:
		var j := lugar()
		Fenix.FX.pluma = q[0]
		Jogador_.ferir(5, q[1])
		igual("pluma %s, %s" % [q[0], q[1]], [j.vida, j.inv0 if j.has("inv0") else 0], q[2])
	Fenix.FX.pluma = 0.0
	lugar()
	for q in G.ganhar:
		Jogador_.ganhar(q[0])
		igual("ganhar", [J.j.xp, J.j.nivel, J.j.pontos], q.slice(1))

# ---------- 8 ----------
func arvores() -> void:
	lugar()
	for q in G.pares: igual("par de %s" % str(q[0]), Construir.parDe(q[0][0], q[0][1], q[0][2], J.m.pegar(q[0][0], q[0][1], q[0][2])), q[1])
	var nomes := func(l: Array) -> Array:
		var s := l.map(func(c): return "%d,%d,%d" % [c.x, c.y, c.z])
		s.sort()
		return s
	for q in G.arvores:
		var p: Array = q[0]
		var id: int = J.m.pegar(p[0], p[1], p[2])
		var a = Construir.acharArvore(p[0], p[1], p[2], id)
		igual("árvore em %s" % str(p), [nomes.call(a.troncos), nomes.call(a.folhas)] if a else null, q[1])
		if q[2]: igual("árvore do Véu", Construir.arvoreDoVeu(p[0], p[1], p[2]), q[2])

# ---------- 9 ----------
func maos() -> void:
	for c in G.maos:
		var j := lugar([0, 11.0001, 0], c.o)
		Itens.sorteioFixo = c.sorteado
		for i in c.o.get("inv", []).size():
			var q: Array = c.o.inv[i]
			j.inv[i] = Itens.novo(q[0], q[1] if q.size() > 1 else 1) if q[0] else null
		for n in c.passos.size():
			var a: Array = c.passos[n]
			match a[0]:
				"quebrar": Construir.quebrar(a[1], a[2], a[3])
				"quedas":
					for i in a[1]: Construir.quedas(1 / 60.0)
				"usar":
					j.sel = a[1]
					j.p = Jogador_.v3(a[2])
					var d := [a[3][0] - a[2][0], a[3][1] - (a[2][1] + 1.6), a[3][2] - a[2][2]]
					j.yaw = atan2(-d[0], -d[2])
					j.pit = asin(d[1] / sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]))
					J.alvo = Jogador_.mirar(Jogador_.olho(), Jogador_.frente(), 5)
					J.usou = 0.0
					J.estado = "jogo"
					Jogador_.usar()
					if J.bau: Construir.fimDoBau()
					J.tela = null
					J.estado = "jogo"
			var ed := {}
			for k in J.ed:
				ed[str(k)] = {}
				for i in J.ed[k]: ed[str(k)][str(i)] = J.ed[k][i]
			igual("%s, %s" % [c.nome, str(a)], [ed, J.solto.map(func(o): return [o.s.k, o.s.n]), J.cont, j.inv.slice(0, 9), J.cresce, j.cama, j.xp], c.l[n])
	Itens.sorteioFixo = -1.0

# ---------- 10 ----------
func bateria() -> void:
	var j := lugar([-16, 11.0001, 17], {"j": {"bat": 12}})
	j.inv[3] = Itens.novo("celula")
	J.cont["-16,11,20"] = {"t": "ger", "slots": [null, null], "fogo": 0, "total": 0, "en": 180}
	for n in range(1, 901):
		if n == 600: j.p = Vector3(0, 11.0001, 0)
		if n == 601: j.bat = 3
		Jogador_.energia(1 / 60.0)
		if n % 20 == 0: igual("energia, quadro %d" % n, [j.bat, J.cont["-16,11,20"].en, j.inv[3].get("c", 0)], G.energia[n / 20 - 1])
	j = lugar([0, 11.0001, 0], {"j": {"bat": 60, "fixo": "las", "toxico": 3}})
	j.mod.las = 2
	J.rato[0] = true
	for n in range(1, 901):
		Jogador_.atirarLaser()
		Jogador_.energia(1 / 60.0)
		if n % 15 == 0: igual("laser, quadro %d" % n, [j.bat, J.lz.calor, J.lz.travado, j.toxico, J.raios.size()], G.laser[n / 15 - 1])
	j = lugar([0, 11.0001, 0], {"j": {"yaw": 1, "pit": .3, "tal": {"forca": 2}}})
	j.inv[0] = Itens.novo("estilingue")
	j.inv[1] = Itens.novo("lasca", 5)
	for q in G.tiros:
		J.tiro = {"t": 0.0, "cheio": false}
		J.rato[2] = true
		for n in q[0]: Jogador_.carregarTiro(1 / 60.0)
		J.rato[2] = false
		Jogador_.carregarTiro(1 / 60.0)
		igual("estilingue %d" % q[0], [Salvar.plano(J.proj[-1]), j.inv[1].n, j.inv[0].d], q.slice(1))
	for n in range(1, 241):
		Jogador_.soltos(1 / 60.0)
		if n % 10 == 0: igual("voo, quadro %d" % n, J.proj.map(func(p): return v(p.p) + v(p.v) + [p.vida]), G.voo[n / 10 - 1], 1e-3)
	j = lugar([0, 11.0001, 0], {"j": {"fome": 5, "sac": 1, "vida": 8}})
	j.inv[0] = Itens.novo("elixir", 3)
	j.inv[1] = Itens.novo("cogu_amargo", 2)
	J.rato[2] = true
	for sel in 2:
		j.sel = sel
		J.comendo = {"k": j.inv[sel].k, "t": 0.0}
		for n in 100: Jogador_.comer(1 / 60.0)
		igual("comer %d" % sel, [j.fome, j.sac, j.vida, j.get("envenenado", 0), j.inv.slice(0, 2)], G.comer[sel])
	j = lugar()
	for q in G.chao: Jogador_.soltar(Itens.novo(q[0], q[1]), q[2], q[3])
	for n in range(1, 301):
		Jogador_.soltos(1 / 60.0)
		if n % 10 == 0: igual("itens no chão, quadro %d" % n, [J.solto.map(func(o): return [o.s.k, o.s.n] + v(o.p) + [o.id]), j.inv.slice(0, 5)], G.soltos[n / 10 - 1], 1e-3)

	# O chão some debaixo de um item parado: ele tem de cair.
	j = lugar([-30, 11.0001, -30])
	Jogador_.soltar(Itens.novo("terra", 1), [2.5, 11.5, 2.5], [0, 0, 0])
	for n in 120: Jogador_.soltos(1 / 60.0)
	var parado: float = J.solto[0].p.y
	J.m.mudar(2, 10, 2, 0)
	for n in 60: Jogador_.soltos(1 / 60.0)
	igual("item cai quando o chão some", [parado, J.solto[0].p.y], [11.0001, 10.0001], 1e-3)

# ---------- 11 ----------
func receitas() -> void:
	for n in G.receitas.size():
		var q: Array = G.receitas[n]
		var j := lugar([-13, 11.0001, 18])
		j.inv = q[0][0]
		J.cont = q[0][1]
		igual("temTudo %d" % n, Receitas.receitas.map(func(r): return Receitas.temTudo(r.usa)), q[1])
		if q[2] >= 0: Receitas.consumir(Receitas.receitas[q[2]].usa)
		igual("consumir %d" % n, [j.inv, J.cont], q[3])
		Receitas.organizar()
		Receitas.organizar(J.cont["-14,11,20"].slots, 0)
		igual("organizar %d" % n, [j.inv, J.cont], q[4])
	igual("custo", Receitas.receitas.map(func(r): return Receitas.custo(r.usa)), G.custos)

func cliques() -> void:
	for t in G.cliques:
		var j := lugar([-13, 11.0001, 18])
		var k := "-16,11,20"
		j.inv = t[1][0]
		J.cont = t[1][1]
		J.tela = {"t": t[0], "k": k}
		J.estado = "tela"
		var antes := daParte
		for n in t[2].size():
			var q: Array = t[2][n]
			var c = J.cont.get(k)
			if c and c.t == "forno" and n % 10 == 0:
				c.xp = 1.5
				if not c.slots[2]: c.slots[2] = Itens.novo("cobre", 3)
			Receitas.clicarEspaco(q[0], q[1], q[2], q[3])
			if daParte == antes: igual("tela %s, clique %d (%s %d%s%s)" % [t[0], n, q[0], q[1], ", direito" if q[2] else "", ", shift" if q[3] else ""], [j.inv, j.veste, j.mao2, J.cont, J.cursor, j.xp, j.nivel], q[4])
	var j := lugar([-13, 11.0001, 18])
	J.tela = {"t": "fab", "k": "0,11,0"}
	J.estado = "tela"
	j.pontos = 7
	j.veste[1] = Itens.novo("peito_ferro")
	j.veste[1].d = 5
	for q in G.obras:
		for i in range(1, 33): j.inv[i] = null
		var i := 1
		for k in ["tabua", "pedra", "carvao", "cobre", "ferro", "prisma", "diamante", "essencia", "graveto", "couro", "fornalha"]:
			j.inv[i] = Itens.novo(k, 60)
			i += 1
		match q[0]:
			"reparar": Receitas.reparar()
			"melhorar": Receitas.melhorar(q[1])
			"blindar": Receitas.blindar(q[1])
			"melhorarRefinaria": Receitas.melhorarRefinaria()
			"talento": Receitas.talento(q[1])
			"criar": Receitas.criar(q[1], q[2])
		igual("%s %s" % [q[0], q[1]], [j.inv, j.veste, j.mod, j.fab, j.feitos, j.pontos, j.tal, j.vida, j.get("refino", 1), J.solto.map(func(o): return [o.s.k, o.s.n])], q[3])
	var mk2 = null
	for q in G.porNoForno:
		if q[0] != mk2:
			mk2 = q[0]
			j = lugar()
			for e in [[1, "cobre_bruto", 50], [2, "cobre_bruto", 40], [3, "carvao", 9], [4, "areia", 60], [5, "tronco_mar", 12]]: j.inv[e[0]] = Itens.novo(e[1], e[2])
			J.cont["0,11,20"] = {"t": "forno", "slots": Jogador_.vazios(5 if mk2 else 3), "fogo": 0, "total": 0, "prog": 0, "xp": 0}
			if mk2: J.cont["0,11,20"].merge({"mk2": true, "prog2": 0})
			J.tela = {"t": "forno", "k": "0,11,20"}
		Receitas.porNoForno(q[1], q[2])
		igual("porNoForno %s" % str(q.slice(0, 3)), [j.inv, J.cont], q[3])

func _forno(o: Dictionary, slots: Array) -> Dictionary:
	var f := {"t": "forno", "slots": slots, "fogo": 0, "total": 0, "prog": 0, "xp": 0}
	f.merge(o, true)
	return f

# plantio() e o laço de Receitas.maquinas juntos, como em simular(): a lista de acontecimentos vem do gabarito.
func cresce() -> void:
	lugar()
	J.relPlantio = 0.0
	J.g = Blocar.gerador(100, 4) # a chuva pergunta o bioma
	J.clima = {"i": 0.0}
	var c: Dictionary = G.cresce
	var fixa := func(antes: Dictionary, rel: float) -> void: # o tempo do estágio seguinte é sorteado: confere a faixa e põe o do gabarito
		for k in J.cresce:
			var p := Construir.deChave(k)
			if J.cresce[k] <= antes.get(k, 0.0) + 1 or not J.m.chunk(p[0] >> 4, p[2] >> 4) or not Itens.blocos[J.m.pegar(p[0], p[1], p[2])].get("cultura"): continue
			igual("sorteio de 45 a 80 em " + k, J.cresce[k] >= 45 - rel and J.cresce[k] <= 80 - rel, true)
			J.cresce[k] = 62.5 - rel
	for n in range(0, int(c.tiques) + 1):
		for q in c.faz.get(str(n), []):
			match q[0]:
				"por": Blocar.por(q[1], q[2], q[3], Jogador_.B[q[4]] if q[4] else 0, false)
				"plantar": Fazenda.plantar(q[1], q[2], q[3], q[4])
				"cresce": J.cresce[q[1]] = float(q[2])
				"solo": J.solo[q[1]] = float(q[2])
				"chove": J.clima.i = q[1]
				"dormir":
					var antes := {}
					for k in J.cresce: antes[k] = 0.0
					Fazenda.dormirPlantas()
					fixa.call(antes, 0.0)
		Fazenda.plantio(.25)
		var antes := J.cresce.duplicate()
		Receitas.maquinas(.25)
		fixa.call(antes, .25)
		if n % 10 == 0:
			var ed := {}
			for k in J.ed:
				ed[str(k)] = {}
				for i in J.ed[k]: ed[str(k)][str(i)] = J.ed[k][i]
			igual("crescer, tique %d" % n, [J.cresce, J.plantas, J.solo, ed], c.l[n / 10])

func maquinas() -> void:
	var B := Jogador_.B
	var S := func(k: String, n: int): return Itens.novo(k, n)
	var j := lugar()
	Blocar.por(3, 11, 20, B.ger_solar, false)
	Blocar.por(5, 11, 20, B.refinador, false)
	Blocar.por(-18, 11, 20, B.arbusto_vazio, false)
	J.cont = {"0,11,20": _forno({}, [S.call("ferro_bruto", 3), S.call("carvao", 1), null]), "5,11,20": _forno({"mk2": true, "prog2": 0}, [S.call("cobre_bruto", 2), S.call("graveto", 3), null, null, null]), "-26,11,20": _forno({"fogueira": true}, [S.call("carne_crua", 1), S.call("tabua", 2), null]), "900,11,20": _forno({}, [S.call("areia", 2), S.call("tabua", 2), null]), "3,11,20": Itens.novoGerador(), "-16,11,20": Itens.novoGerador()}
	J.cont["3,11,20"].en = 10
	J.cont["-16,11,20"].slots[0] = S.call("carvao", 1)
	J.cresce = {"-18,11,20": 20, "900,11,20": 5, "30,15,20": 9}
	for n in range(1, 201):
		if n == 120: J.t = .7
		Receitas.maquinas(.25)
		if n % 4 == 0: igual("máquinas, tique %d" % n, [J.cont, J.cresce, [J.m.pegar(0, 11, 20), J.m.pegar(5, 11, 20), J.m.pegar(-18, 11, 20)]], G.maquinas[n / 4 - 1])
	lugar([20.5, 11.0001, -20])
	var l := []
	var mede := func():
		var a = Jogador_.abrigo()
		l.append(a.size() if a != null else null)
	mede.call()
	for x in range(17, 24):
		for y in range(11, 15):
			for z in range(-23, -16):
				if x == 17 or x == 23 or z == -23 or z == -17 or y == 14: Blocar.por(x, y, z, B.tabua, false)
	mede.call()
	Blocar.por(17, 11, -20, B.porta_x, false)
	Blocar.por(17, 12, -20, B.porta_x_cima, false)
	mede.call()
	Blocar.por(17, 12, -20, 0, false)
	mede.call()
	igual("abrigo", l, G.abrigo)
	j = lugar()
	l = []
	var ve := func(): l.append([j.inv.slice(0, 4).duplicate(true), j.mao2.duplicate(true), Jogador_.naEsquerda(), J.solto.map(func(o): return [o.s.k, o.s.n] + v(o.p) + v(o.v) + [o.id])])
	Jogador_.trocarEsquerda()
	ve.call()
	j.inv[2] = Itens.novo("lanterna", 3)
	Jogador_.trocarEsquerda()
	ve.call()
	Jogador_.trocarEsquerda()
	ve.call()
	j.sel = 1
	j.inv[1] = Itens.novo("lanterna", 7)
	ve.call()
	Jogador_.trocarEsquerda()
	ve.call()
	j.inv[1] = Itens.novo("terra", 9)
	Jogador_.largar(false)
	ve.call()
	Jogador_.largar(true)
	ve.call()
	j.sel = 0
	Jogador_.largar(true)
	ve.call()
	igual("mão esquerda e largar", l, G.esquerda)

func golpes() -> void:
	for q in G.minerar:
		var j := lugar([0, 11.0001, 0], q[1])
		j.inv[0] = Itens.novo(q[0])
		if j.inv[0].get("d"): j.inv[0].d = 9
		J.modo = null
		J.relQuebra = null
		J.golpe = 0.0
		var i := 0
		for p in q[2]:
			for n in range(1, 151):
				var id: int = J.m.pegar(p[0], p[1], p[2])
				J.alvo = {"x": p[0], "y": p[1], "z": p[2], "id": id, "n": Vector3i(-1, 0, 0)} if id else null
				J.rato[0] = n != 149
				J.golpe = maxf(0, J.golpe - 3.3 / 60)
				Construir.minerar(1 / 60.0)
				if n % 5: continue
				igual("minerar com %s em %s, quadro %d" % [q[0], str(p), n], [id, J.minera.p if J.minera else null, J.golpe, J.modo, j.inv[0].get("d") if j.inv[0] else null, j.exa], q[3][i])
				i += 1
	for c in G.golpes: _luta(c)

func _luta(c: Dictionary) -> void:
	var j := lugar([0, 11.0001, 0], c.o)
	j.inv[0] = Itens.novo(c.k) if c.k else null
	J.atq = null
	J.combo = null
	J.golpeu = null
	J.recarga = 0.0
	J.recargaTot = 0.0
	J.golpe = 0.0
	J.minera = null
	Jogador_.relogioFixo = 1e6
	var d: Dictionary = Dados.ler("MOB")[c.t].duplicate()
	d.vida = 50000
	d.erase("aoFerir") # a prova é do golpe, não da reação da criatura
	var m := {"t": c.t, "d": d, "p": Vector3(0, 11.0001, -2), "v": Vector3.ZERO, "l": d.l, "h": d.h, "vida": 50000.0, "yaw": 0.0, "alvoYaw": 0.0, "pensa": 0.0, "anda": 0.0, "fase": 0.0, "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": false}
	J.mobs = [m]
	J.alvoMob = m
	var sons := 0
	var antes := daParte
	for q in c.n:
		Jogador_.relogioFixo += 1000.0 / 60
		for e in c.faz.get(str(q), []):
			match e[0]:
				"foge": m.p = Jogador_.v3(e[1])
				"mira": J.alvoMob = m if e[1] else null
				"some": J.mobs = []
				"morre": m.vida = 0.0
				"cai":
					j.chao = false
					j.v.y = e[1]
				"pisa":
					j.chao = true
					j.v.y = 0
				"espera": Jogador_.relogioFixo += e[1]
				"minera": J.minera = {"k": "x", "p": 0.0, "s": 0.0} if e[1] else null
				"mao": j.inv[0] = Itens.novo(e[1]) if e[1] else null
				"fixo": j.fixo = e[1]
				"gasta": j.inv[0].d = e[1]
		var soou: bool = J.atq != null and J.atq.soou
		if q % c.bate == 0: Jogador_.atacar()
		if J.atq and not J.atq.soou: soou = false
		J.recarga = maxf(0, J.recarga - 1 / 60.0)
		J.golpe = maxf(0, J.golpe - 3.3 / 60)
		var este = J.atq
		Jogador_.andarGolpe(1 / 60.0)
		if este and este.soou and not soou: sons += 1
		if q % 3 or daParte > antes: continue
		var a = J.atq
		igual("%s, %s em %s, quadro %d" % [c.nome, c.k, c.t, q], [[a.p, a.dur, a.antes, a.fim, a.tipo, a.ferr, a.parado, a.caindo, a.soou, a.acertou] if a else null, 50000 - m.vida] + v(m.v) + [J.recarga, J.recargaTot, J.golpe, J.combo, j.inv[0].get("d") if j.inv[0] else null, j.exa, sons], c.l[q / 3], 2e-3)
	Jogador_.relogioFixo = -1.0
	J.atq = null
	J.minera = null

func sono() -> void:
	for q in G.nascer:
		Salvar.abrirMundo(q[0], q[1])
		igual("nascer, semente %d, geração %d" % [q[0], q[1]], v(Jogador_.v3(Base.novoJogador(J.g.nascer()).nasce)), q[2], 1e-3)
	var gerador = Blocar.gerador(100, 4, Salvar.protecao())
	var bichos := {"hostil perto": ["espreita", 6], "manso perto": ["bolim", 6], "hostil longe": ["espreita", 16], "madrugada": ["espreita", 14]}
	Salvar.pasta = "user://prova-jogador"
	for q in G.sono:
		var j := lugar([.5, 11.0001, .5], {"j": {"fome": 4, "vida": 7}})
		J.g = gerador
		J.id = null
		J.R.noite = q[1]
		J.t = q[2]
		J.dia = 3
		if bichos.has(q[0]):
			var d: Dictionary = Dados.ler("MOB")[bichos[q[0]][0]]
			J.mobs.append({"t": bichos[q[0]][0], "d": d, "p": Vector3(bichos[q[0]][1], 11.0001, 0), "v": Vector3.ZERO, "l": d.l, "h": d.h, "vida": d.vida})
		Jogador_.dormir({"x": 1, "y": 11, "z": 1, "id": 0})
		var s = J.dorme
		igual("dormir, " + q[0], [s.de, s.x, s.y, s.z, s.yaw] if s else null, q[3])
		if s: Jogador_._amanhecer(J.epoca)
		igual("amanhecer, " + q[0], [j.nasce, j.cama, J.dia, J.t, j.fome, j.vida, J.mobs.map(func(m): return m.t)], q.slice(4))
	J.R.noite = 0.0
	var j := lugar([3, 11.0001, 3], {"j": {"nasce": [1.5, 12.05, 1.5], "vida": 0, "fome": 2, "ar": 1, "fogo": 3, "envenenado": 5, "tal": {"vigor": 2}}})
	J.g = null
	J.estado = "morto"
	Jogador_.renascer()
	igual("renascer", v(j.p) + v(j.v) + [j.vida, j.fome, j.sac, j.ar, j.fogo, j.envenenado, j.pico, j.inv0, J.estado], G.renascer)
	j = lugar()
	J.OP.erase("pessoa")
	j.inv[0] = Itens.novo("tinta_verde", 3)
	Jogador_.tingir(Itens.itens.tinta_verde)
	igual("tingir", [J.OP.pessoa, j.inv[0]], G.tingir[0])
	j.agacha = true
	Jogador_.tingir(Itens.itens.tinta_ciano)
	igual("tingir agachado", [J.OP.pessoa, j.inv[0]], G.tingir[1])

# ---------- 12 ----------
func mundos() -> void:
	Salvar.pasta = "user://prova-jogador"
	for d in [Salvar.pasta.path_join("saves"), Salvar.pasta]:
		if DirAccess.dir_exists_absolute(d):
			for f in DirAccess.get_files_at(d): DirAccess.remove_absolute(d.path_join(f))
	var texto := FileAccess.get_file_as_string(PASTA + "exportado.json")
	var de: Dictionary = Dados.inteiros(JSON.parse_string(texto))
	var aqui: String = Dados.ler("VERSAO")
	for q in [["{ quebrado", "O arquivo não é um JSON válido."], ["[1]", "O arquivo não tem mundos do Terravéu."], [texto.replace('"jogo":"%s"' % aqui, '"jogo":"9.0.0"'), "Estes mundos são da versão 9.0.0 do jogo original, mais nova que a %s, que esta edição acompanha." % aqui], [texto.replace('"cont":[', '"cont_":['), "Há um mundo incompleto no arquivo. Nada foi importado."]]:
		igual("recusa", Salvar.importar(q[0]), {"n": 0, "erro": q[1]})
	igual("recusado não grava", Salvar.ler("mundos", []), [])
	igual("importar", Salvar.importar(texto), {"n": de.mundos.size(), "erro": ""})
	var lista: Array = Salvar.ler("mundos", [])
	# Primeiro sem frente nenhuma ligada; depois com todas, que leem o que é delas em abrir() e o regravam em guardar().
	for com in ["sem frentes", "com frentes"]:
		if com == "com frentes": Laco.liga()
		for n in lista.size():
			igual("abrir", Salvar.carregar(lista[n].id), true)
			J.estado = "jogo"
			Salvar.salvar()
			if lista[n].nome != "Mundo antigo": # os outros são da versão atual: abrir e salvar não muda nada
				igual("%s, %s" % [lista[n].nome, com], Salvar.ler("m:" + lista[n].id), de.mundos[n].dados, 1e-4)
	# Salvar em segundo plano grava o mesmo arquivo, com o retrato do instante em que foi pedido.
	Salvar.salvar()
	var antes = Salvar.ler("m:" + J.id)
	Salvar.salvar(true)
	J.j.vida = 1
	J.ed.clear()
	igual("salvar em segundo plano", Salvar.ler("m:" + J.id), antes)
	igual("exportar", Salvar.exportarPara(PASTA + "volta.json"), true)
	# O mundo da 1.57, feito pelo jogo da 1.57: aberto e regravado aqui, dá o mesmo arquivo que a 1.61 original grava.
	Salvar.pasta = "user://prova-jogador-157"
	if DirAccess.dir_exists_absolute(Salvar.pasta.path_join("saves")):
		for f in DirAccess.get_files_at(Salvar.pasta.path_join("saves")): DirAccess.remove_absolute(Salvar.pasta.path_join("saves").path_join(f))
	igual("importar 1.57", Salvar.importar(FileAccess.get_file_as_string(PASTA + "mundo157.json")), {"n": 1, "erro": ""})
	var velho: String = Salvar.ler("mundos", [])[0].id
	igual("abrir 1.57", Salvar.carregar(velho), true)
	J.estado = "jogo"
	Salvar.salvar()
	igual("mundo da 1.57 regravado", Salvar.ler("m:" + velho), Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(PASTA + "regravado157.json"))), 1e-4)
	igual("exportar 1.57", Salvar.exportarPara(PASTA + "volta157.json"), true)
	Salvar.pasta = "user://prova-jogador"
	# Arquivo estragado: a cópia anterior assume, e o estragado fica guardado ao lado.
	var a := Salvar.arquivo("m:" + lista[0].id)
	FileAccess.open(a, FileAccess.WRITE).store_string("{ caiu a luz")
	igual("volta a cópia", Salvar.ler("m:" + lista[0].id).seed, 100)
	igual("guarda o estragado", Array(DirAccess.get_files_at(a.get_base_dir())).any(func(f): return ".ilegivel-" in f), true)
