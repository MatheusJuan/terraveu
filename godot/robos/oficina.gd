class_name Oficina
# Porte de src/frentes/35-oficina-c-mundo.js, c2-mesa.js, c3-despertar.js e z.js: módulos na estação, pesquisa, mesa, especialização e o primeiro dia do robô.
# O que é do mundo fica em o.modulos[k]: tipo, passo e o que já foi pago. O que é só da cena (garra no ar, brilho) fica em vis e se perde ao sair: a peça ainda não saiu da mochila.
static var o: Dictionary = OfRegras.OF_novo()
static var t := 0.0
static var tela_ := 0.0
static var cenas := {}
static var OF_GESTOS: Dictionary = Dados.ler("OF_GESTOS")
const OF_DESPERTO := 25.0

static func liga() -> void:
	Frentes.nova({"nome": "oficina", "tick": OF_tique, "desenhar": OfDesenho.OF_desenha, "tela": tela, "aoMudar": aoMudar, "guardar": guardar, "abrir": abrir})
static func guardar() -> Dictionary: return o.duplicate(true)
static func tela(tipo, k = null) -> bool:
	if tipo == "pesquisa": OfTela.OF_telaPesquisa(k)
	elif tipo == "montagem": OfTela.OF_telaMontagem(k)
	else: return false
	return true
static func ehBau(id: int) -> bool: return Robos.blocos[id].k.begins_with("bau")
static func aoMudar(x, y, z, era, id) -> void:
	if ehBau(era) and not ehBau(id) and J.j: OF_bauDeLugar(x, y, z) # quebrado sem abrir: roda antes de o jogo sortear o que cai
	if era == Robos.ESTACAO: OF_tiraModulo(Robos.chaveDe(x, y, z), true)
	for k in cenas:
		var e := Robos.deChave(k)
		if absi(x - e[0]) < 3 and absi(z - e[2]) < 3 and y >= e[1] - 1 and y < e[1] + 3: cenas[k].sujo = true
static func abrir(d) -> void:
	o = OfRegras.OF_novo()
	if d: o.merge(Dados.inteiros(d.duplicate(true)), true)
	t = 0.0
	cenas.clear()
	if J.j: OF_heranca()

static func OF_reparoDe(tipo: String) -> int:
	for r in Dados.ler("receitas"):
		if r.k == "robo_" + tipo: return int(r.estagio)
	return 0
static func OF_nome(tipo: String) -> String: return Robos.RO_TIPOS[tipo].n
static func OF_sabe(tipo: String) -> bool: return J.criativo or OfRegras.OF_feito(o, tipo) # no modo Construtor tudo é liberado
# ---------- energia ----------
static func OF_gerador(k: String): return Robos.RO_gerador({"e": Robos.deChave(k), "_": {}})
static func OF_celulas() -> Array: return J.j.inv.filter(func(s): return s and s.k == "celula" and s.get("c", 0) > 0)
static func OF_energia(k: String) -> float:
	var g = OF_gerador(k)
	return (J.cont[g].en if g else 0.0) + OF_celulas().reduce(func(n, s): return n + s.c, 0.0)
# Primeiro o gerador a até 4 blocos; o que faltar sai das células da mochila.
static func OF_puxa(k: String, q: float) -> bool:
	var g = OF_gerador(k)
	if g:
		var a := minf(q, J.cont[g].en)
		J.cont[g].en -= a
		q -= a
	for s in OF_celulas():
		var p := minf(q, s.c)
		s.c -= p
		q -= p
	return q < 1e-6
# ---------- pesquisa ----------
static func OF_listas() -> Array:
	var b = Receitas.bausPerto()
	return [J.j.inv] + (b if b else [])
static func OF_ctx(k, tipo: String) -> Dictionary: return {"reparo": Base.estagio(), "pede": OF_reparoDe(tipo), "listas": OF_listas(), "energia": OF_energia(k) if k else 0.0, "livre": J.criativo}
static func OF_ver(k, tipo: String) -> Dictionary: return OfRegras.OF_situacao(o, tipo, OF_ctx(k, tipo))
static func OF_estuda(k: String, tipo: String) -> bool:
	if OF_ver(k, tipo).estado != "livre": return false
	var pago := [] if J.criativo else OfRegras.OF_paga(OF_listas(), OfRegras.OF_PROJETOS[tipo].usa)
	if not J.criativo: OF_puxa(k, OfRegras.OF_PROJETOS[tipo].en)
	OfRegras.OF_comeca(o, tipo, pago)
	J.mudou = true
	Som.efeito("diario")
	Tela_.recado("Estudo do %s começou. Ele segue sozinho, mesmo com você longe" % OF_nome(tipo))
	return true
# chao: ponto onde cair; sem ele, vai para a mochila e só o que não couber cai.
static func OF_devolve(pilhas: Array, chao = null) -> void:
	if chao == null: return Robos.devolve(pilhas, J.j.p)
	for s in pilhas: Jogador_.soltar(s.duplicate(true), chao)
static func OF_usaRegistro(tipo: String) -> bool:
	if not Itens.contar(J.j.inv, "registro_automato") or not OF_ver(null, tipo).aceitaRegistro: return false
	Itens.tirar(J.j.inv, "registro_automato", 1)
	var volta := OfRegras.OF_registra(o, tipo)
	OF_devolve(volta)
	J.mudou = true
	Som.efeito("missao")
	Tela_.recado("Registro usado: projeto do %s pronto%s" % [OF_nome(tipo), ". O material do estudo voltou" if volta.size() else ""])
	return true
# Quem já tem um robô sabe fazê-lo. Vale o que trabalha, o da mochila e o dos baús.
static func OF_heranca() -> void:
	var l := Robos.lista.map(func(r): return r.t)
	for q in [J.j.inv] + J.cont.values().map(func(c): return c.slots if c.get("slots") else []):
		for s in q:
			if s and Itens.itens[s.k].get("robo"): l.append(Itens.itens[s.k].robo)
	OF_devolve(OfRegras.OF_herda(o, l))

# ---------- módulos na estação ----------
static func OF_mod(k): return o.modulos.get(k)
# O módulo que está na mira: vale o corpo desenhado, que passa do bloco da estação.
static func OF_naMira():
	if o.modulos.is_empty(): return null
	var de = Jogador_.olho()
	var f = Jogador_.frente()
	var perto: float = minf(4.6, J.alvo.t if J.alvo else 9.0)
	var quem = null
	for k in o.modulos:
		var e := Robos.deChave(k)
		var h = Jogador_.raioCaixa(de, f, [e[0] + .12, e[1], e[2] + .12, e[0] + .88, e[1] + (1.2 if o.modulos[k].m == "pesquisa" or o.modulos[k].get("t") else .5), e[2] + .88])
		if h and h.t < perto:
			perto = h.t
			quem = k
	return quem
# Primeiro baú de ruína, mina e vila: guarda o saque de sempre mais um registro, e deixa a abertura seguir.
static func OF_bauDeLugar(x: int, y: int, z: int) -> void:
	var k := Robos.chaveDe(x, y, z)
	if J.cont.has(k) or Construir.posto(x, y, z) or not OfRegras.OF_primeiro(o, OfRegras.OF_lugarDe(J.g, x, y, z)): return
	var slots: Array = Itens.saque(J.seed, x, y, z)
	var i := slots.find(null)
	if i < 0: Jogador_.soltar(Itens.novo("registro_automato"), Vector3(x + .5, y + 1, z + .5))
	else: slots[i] = Itens.novo("registro_automato")
	J.cont[k] = {"t": "bau", "slots": slots}
	J.mudou = true
	Som.efeito("diario")
	Tela_.recado("Há um registro de autômato aqui. Leve-o ao terminal de pesquisa")
static func OF_usar(a, s) -> bool:
	if a and ehBau(a.id): OF_bauDeLugar(a.x, a.y, a.z)
	var k = OF_naMira()
	if not k and a and a.id == Robos.ESTACAO and OF_mod(Robos.chaveDe(a.x, a.y, a.z)): k = Robos.chaveDe(a.x, a.y, a.z)
	if k:
		OF_abreModulo(k)
		return true
	var m = Itens.itens[s.k].get("modulo") if s else null
	if s and s.k == "registro_automato":
		Tela_.recado("Leve o registro a um terminal de pesquisa")
		return true
	if not m: return false
	if not a or a.id != Robos.ESTACAO:
		Tela_.recado("Use o módulo numa estação de robô livre")
		return true
	var e := Robos.chaveDe(a.x, a.y, a.z)
	if Robos.RO_em(e):
		Tela_.recado("Esta estação já é de um robô")
		return true
	var q := OF_novaMesa() if m == "montagem" else {}
	q.merge({"m": m, "yaw": roundf((J.j.yaw + PI) / (PI / 2)) * (PI / 2)}, true)
	o.modulos[e] = q
	Jogador_.gastarMao()
	J.golpe = 1.0
	J.usou = 9.0
	J.mudou = true
	Som.efeito("bancada")
	RoTarefas.RO_lascas([a.x, a.y + .2, a.z], Vector3(.4, 1.8, 1.6), 10, {"brilho": 1.2})
	cenas.erase(e)
	Tela_.recado("Terminal de pesquisa pronto. Botão direito para abrir" if m == "pesquisa" else "Mesa posta. O contorno mostra o que falta para a oficina")
	return true
static func OF_abreModulo(k: String) -> void:
	J.golpe = 1.0
	J.usou = 9.0
	OF_heranca()
	if OF_mod(k).m == "pesquisa": Tela_.abrirTela("pesquisa", k)
	else: OF_mexe(k)
# Tira o módulo e devolve tudo o que estava nele. chao: a estação foi quebrada.
static func OF_tiraModulo(k: String, chao := false) -> void:
	var m = OF_mod(k)
	if not m: return
	var l := [Itens.novo("modulo_" + m.m)] + (OF_naMesa(m) if m.m == "montagem" else [])
	o.modulos.erase(k)
	cenas.erase(k)
	J.mudou = true
	if J.tela and J.tela.t in ["pesquisa", "montagem"] and J.tela.k == k: Tela_.fecharTela()
	var e := Robos.deChave(k)
	OF_devolve(l, Vector3(e[0] + .5, e[1] + .5, e[2] + .5) if chao else null)
# O corpo do módulo é maior que o bloco da estação: empurra de leve quem entra nele.
static func OF_empurra() -> void:
	var j = J.j
	for k in o.modulos:
		if o.modulos[k].m != "pesquisa": continue
		var e := Robos.deChave(k)
		var dx: float = j.p.x - e[0] - .5
		var dz: float = j.p.z - e[2] - .5
		var d := sqrt(dx * dx + dz * dz)
		var R: float = .34 + j.l
		if d >= R or j.p.y > e[1] + 1.1 or j.p.y + j.h < e[1]: continue
		var f := (R - d) / (d if d else 1.0)
		Fisica.eixo(J.m, j, 0, (dx if d else 1.0) * f)
		Fisica.eixo(J.m, j, 2, dz * f)
static func OF_tique(dt: float) -> void:
	t += dt
	var fim = OfRegras.OF_anda(o, dt)
	if fim:
		J.mudou = true
		Som.efeito("missao")
		Tela_.recado("Projeto pronto: %s" % OF_nome(fim))
	OF_empurra()
	for k in o.modulos.keys():
		if o.modulos.has(k) and o.modulos[k].m == "montagem": OF_mesaTique(k, dt)
	if J.tela and J.tela.t == "pesquisa": OfTela.OF_atualizaPesquisa()
	if J.tela and J.tela.t == "montagem": OfTela.OF_atualizaMontagem()

# ---------- montagem ----------
static func OF_vis(k: String) -> Dictionary:
	if not cenas.has(k): cenas[k] = {"of": null, "viu": false, "sujo": true, "T": null, "passo": 0, "giro": 0.0, "abre": 1.0, "nasce": 9.0, "cx": 0.0, "bal": 0.0, "topo": 0.0, "feito": false, "toque": 0}
	return cenas[k]
static func OF_novaMesa() -> Dictionary: return {"t": null, "passo": 0, "pago": [[], [], [], []], "auto": false, "acertos": 0, "pronto": false, "robo": null} # robo: o que veio da mochila para ganhar uma especialização
static func OF_carregada(e: Array) -> bool: return Robos.RO_chunk(e[0] - 2, e[2] - 2) and Robos.RO_chunk(e[0] + 2, e[2] - 2) and Robos.RO_chunk(e[0] - 2, e[2] + 2) and Robos.RO_chunk(e[0] + 2, e[2] + 2) # fora disso tudo parece rocha: a oficina não se desmonta por estar longe
static func OF_custo(m: Dictionary) -> Dictionary: return OfRegras.OF_MONTA[m.t][OfRegras.OF_PASSOS[m.passo]].usa
static func pronta(k: String) -> bool:
	var of = OF_vis(k).of
	return of != null and of.pronta
# Baú da oficina. No baú grande, vale a metade que guarda os itens.
static func OF_bauDe(k: String):
	var of = OF_vis(k).of
	if not of or not of.bau: return null
	var e := Robos.deChave(k)
	var p := {"x": of.bau[0] + e[0], "y": of.bau[1] + e[1], "z": of.bau[2] + e[2]}
	var q := Robos.inteiro(Robos.bloco(p.x, p.y, p.z), p)
	var c = J.cont.get(Robos.chaveDe(q[0], q[1], q[2]))
	return c.slots if c and c.get("slots") else null
static func OF_pecas(k: String) -> Array: # mochila, baú da oficina, outros por perto
	var b = OF_bauDe(k)
	var l := OF_listas()
	return [l[0], b] + l.slice(1) if b != null and not l.any(func(q): return is_same(q, b)) else l
static func OF_temPecas(k: String, usa: Dictionary) -> bool:
	if J.criativo: return true
	var l := OF_pecas(k)
	return usa.keys().all(func(q): return OfRegras.OF_conta(l, q) >= usa[q])
static func OF_robo(m: Dictionary) -> Dictionary: # sai dormindo: acorda na estação de energia
	var s := Itens.novo("robo_" + m.t)
	s.c = m.acertos * 8
	s.dorme = 1
	return s
# Tudo que está na mesa: o robô da mochila, o já pronto ou peça por peça.
static func OF_naMesa(m: Dictionary) -> Array:
	if m.get("robo"): return [m.robo]
	if m.pronto: return [OF_robo(m)]
	return m.pago.reduce(func(l, q): return l + q, [])
static func OF_esvazia(k: String, chao = null) -> int:
	var m = OF_mod(k)
	var l := OF_naMesa(m)
	m.merge(OF_novaMesa(), true)
	OF_vis(k).T = null
	OF_devolve(l, chao)
	J.mudou = true
	return l.size()
static func OF_escolhe(k: String, tipo: String) -> bool:
	var m = OF_mod(k)
	if m.t or not OfRegras.OF_MONTA.has(tipo) or not OF_sabe(tipo) or not pronta(k): return false
	m.merge(OF_novaMesa(), true)
	m.t = tipo
	J.mudou = true
	return true
# Põe a garra para trabalhar. Nada sai da mochila aqui.
static func OF_encaixa(k: String, auto := false) -> bool:
	var m = OF_mod(k)
	var v := OF_vis(k)
	if not m.t or m.pronto or v.T != null or not pronta(k) or not OF_temPecas(k, OF_custo(m)): return false
	m.auto = auto
	v.merge({"T": 0.0, "passo": m.passo, "feito": false, "toque": 0}, true)
	Som.efeito("molinete")
	return true
static func OF_brilha(k: String, y: float, n: int, cor = null) -> void:
	var e := Robos.deChave(k)
	for i in n:
		var a := randf() * TAU
		Ar.part(e[0] + .5 + cos(a) * .25, e[1] + y, e[2] + .5 + sin(a) * .25, cor if cor != null else [Vector3(2.6, 1.6, .3), Vector3(2.4, .9, .15), Vector3(2.8, 2.4, 1.4)][randi() % 3], {"v": Vector3(cos(a) * randf_range(.6, 2.2), randf_range(.4, 2.4), sin(a) * randf_range(.6, 2.2)), "vida": randf_range(.35, .8), "tam": .05, "g": 9, "brilho": 1.6})
static func _efeito(k: String, nome: String) -> void:
	var e := Robos.deChave(k)
	var g := Robos.RO_som(Vector3(e[0], e[1], e[2]))
	if g > 0: Som.efeito(nome, g)
# O instante do encaixe: confere outra vez, e só então o material sai.
static func OF_fixa(k: String) -> void:
	if OF_vis(k).passo == 4: return OF_fixaEsp(k)
	var m = OF_mod(k)
	var v := OF_vis(k)
	var usa := OF_custo(m)
	if not OF_temPecas(k, usa):
		m.auto = false
		Som.efeito("errou")
		return Tela_.recado("O material do encaixe não está mais com você. Nada foi gasto")
	m.pago[m.passo] = [] if J.criativo else OfRegras.OF_paga(OF_pecas(k), usa)
	m.passo += 1
	J.mudou = true
	OF_brilha(k, .334 + v.topo * .8, 26)
	_efeito(k, "martelo")
	if m.passo == 3: _efeito(k, "recarga")
	if m.passo < 4: return
	m.pronto = true
	if not m.t in o.montou: o.montou.append(m.t)
	OF_brilha(k, .9, 30, Vector3(.4, 2, 1.7))
	Som.efeito("missao")
	Tela_.recado("%s montado e dormindo. Pegue-o e leve a uma estação de robô com energia" % OF_nome(m.t))
static func OF_pegaRobo(k: String) -> void:
	var m = OF_mod(k)
	if not m.pronto: return
	var tipo: String = m.t
	OF_esvazia(k)
	Som.efeito("pegar")
	Tela_.recado("%s na mochila. Use-o numa estação de robô com energia" % OF_nome(tipo))
# Botão direito na mesa: pega o robô pronto, tenta o toque no momento do encaixe, ou abre a tela.
static func OF_mexe(k: String) -> void:
	var m = OF_mod(k)
	var v := OF_vis(k)
	if v.T == null:
		if m.pronto and not m.get("robo"): return OF_pegaRobo(k)
		v.sujo = true
		OF_reavalia(k)
		return Tela_.abrirTela("montagem", k)
	if v.toque or v.T < OfRegras.OF_T.leva: return # com a garra ainda em cena, o clique é do momento certo
	if OfRegras.OF_certo(v.T):
		v.toque = 1
		m.acertos += 1
		J.mudou = true
		Som.efeito("xp")
		OF_brilha(k, .5, 14, Vector3(.5, 2.2, 1.6))
		Tela_.recado("No momento certo: ele acorda com um pouco mais de bateria")
	else: v.toque = -1

# ---------- especializar: um robô da mochila volta à mesa, e a garra troca a peça ----------
# O próprio item fica em m.robo, com nome, carga e tudo. O passo 4 é o quinto encaixe.
static func OF_poeRobo(k: String, i: int) -> bool:
	var m = OF_mod(k)
	var s = J.j.inv[i] if i >= 0 and i < J.j.inv.size() else null
	var tipo = Itens.itens[s.k].get("robo") if s else null
	if not tipo or m.t or OF_vis(k).T != null or not pronta(k): return false
	J.j.inv[i] = null
	m.merge(OF_novaMesa(), true)
	m.merge({"t": tipo, "passo": 4, "pronto": true, "robo": s}, true)
	J.mudou = true
	return true
static func OF_especializa(k: String, q: String) -> bool:
	var m = OF_mod(k)
	var v := OF_vis(k)
	var E = OfRegras.OF_ESP.get(m.t, {}).get(q) if m.t else null
	if not E or not m.robo or m.robo.get("esp") == q or v.T != null or not pronta(k) or not OF_temPecas(k, E.usa): return false
	v.merge({"T": 0.0, "passo": 4, "esp": q, "feito": false, "toque": -1, "giro": Robos.voltas(v.giro)}, true) # a mesa volta à posição, e a garra acerta o lugar
	Som.efeito("molinete")
	return true
# Sai a peça que estava, com o material dela de volta.
static func OF_tiraEsp(k: String) -> void:
	var m = OF_mod(k)
	if not m.get("robo"): return
	var E = OfRegras.OF_ESP.get(m.t, {}).get(m.robo.get("esp"))
	m.robo.erase("esp")
	J.mudou = true
	if E and not J.criativo: OF_devolve(E.usa.keys().map(func(q): return Itens.novo(q, E.usa[q])))
static func OF_fixaEsp(k: String) -> void:
	var m = OF_mod(k)
	var v := OF_vis(k)
	var E: Dictionary = OfRegras.OF_ESP[m.t][v.esp]
	if not OF_temPecas(k, E.usa):
		Som.efeito("errou")
		return Tela_.recado("O material da peça não está mais com você. Nada foi gasto")
	if not J.criativo: OfRegras.OF_paga(OF_pecas(k), E.usa)
	OF_tiraEsp(k)
	m.robo.esp = v.esp
	J.mudou = true
	OF_brilha(k, .334 + v.topo * .8, 30, Vector3(.4, 2, 1.7))
	_efeito(k, "martelo")
	Som.efeito("missao")
	Tela_.recado("%s agora é %s. Pegue-o na mesa" % [OF_nome(m.t), E.n])
# Reconhece a oficina de novo. Só com os quatro cantos carregados.
static func OF_reavalia(k: String) -> void:
	var e := Robos.deChave(k)
	var v := OF_vis(k)
	var m = OF_mod(k)
	if not v.sujo or not OF_carregada(e): return
	v.sujo = false
	var estava: bool = v.of != null and v.of.pronta
	var viu: bool = v.viu
	v.of = OfRegras.OF_oficina(func(x, y, z): return Robos.bloco(e[0] + x, e[1] + y, e[2] + z).k)
	v.viu = true
	if not viu and v.of.pronta: return
	if v.of.pronta and not estava:
		v.nasce = 0.0
		Som.efeito("bancada")
		Tela_.recado("Oficina pronta. Use a mesa para montar")
	if not v.of.pronta and estava and m.t:
		var n := OF_esvazia(k, Vector3(e[0] + .5, e[1] + .8, e[2] + .5))
		Tela_.recado("A oficina perdeu uma peça e parou" + (". O que estava na mesa caiu ao lado" if n else ""))
static func OF_mesaTique(k: String, dt: float) -> void:
	var e := Robos.deChave(k)
	var m = OF_mod(k)
	var v := OF_vis(k)
	var q := OfRegras.OF_T
	if not OF_carregada(e): return
	OF_reavalia(k)
	v.nasce += dt
	if v.T == null: return
	var perto := Vector3(J.j.p.x - e[0] - .5, J.j.p.y - e[1], J.j.p.z - e[2] - .5).length() < 12
	var T: float = v.T + dt
	if not v.feito and T >= q.encaixa:
		if not perto: T = q.encaixa - .01 # longe, a garra espera você voltar
		else:
			v.feito = true
			OF_fixa(k)
			if OF_vis(k).T == null: return
	if v.T < q.leva and T >= q.leva: _efeito(k, "estica")
	if v.T < q.desce and T >= q.desce: _efeito(k, "pegar")
	v.T = T
	if T < q.fim: return
	v.T = null
	if m.auto and not m.pronto and not OF_encaixa(k, true):
		m.auto = false
		var usa := OF_custo(m)
		var l := OF_pecas(k)
		Tela_.recado("Montagem parada: falta " + " e ".join(usa.keys().filter(func(x): return OfRegras.OF_conta(l, x) < usa[x]).map(func(x): return Itens.itens[x].n)))

# ---------- o primeiro dia do autômato ----------
# Recém-montado, ele acorda na estação de energia: carrega, abre os olhos, testa as juntas, faz uma primeira tarefa curta e espera um nome. Só então trabalha.
static func OF_novoDespertar() -> Dictionary: return {"f": "carga", "t": 0.0}
static func OF_faseSegue(r: Dictionary, f: String) -> void:
	r.com = {"f": f, "t": 0.0}
	r.tarefa = null
	r._.rk = null
	r._.rota = null
	J.mudou = true
# Primeira tarefa: a do ofício, se já houver o que fazer; senão, um passeio curto até o lado da estação.
static func OF_primeira(r: Dictionary):
	var T := Robos.RO_T(r)
	var q = RoTarefas.decidir(r) if not T.get("semInicio") and not T.get("acompanha") and (not T.get("precisaArea") or r.area) else null
	if q is Dictionary: return q
	for d in [3, 2, 4]:
		for l in Robos.RO_LADOS:
			var p := [r.e[0] + l[0] * d, r.e[1], r.e[2] + l[1] * d]
			if Robos.RO_livre(r, p[0], p[1], p[2]) and Robos.RO_pisa(p[0], p[1], p[2]) and Robos.RO_livre(r, p[0], p[1] + 1, p[2]): return {"a": "estreia", "p": p}
	return null
static func OF_desperta(r: Dictionary, dt: float) -> void:
	var c: Dictionary = r.com
	var v: Dictionary = r._
	c.t += dt
	r.anda = 0.0
	if not r.lig: return Robos.RO_estado(r, "desligado")
	var g := Robos.RO_som(r.p)
	match c.f:
		"carga": # sem energia ele continua dormindo, sem prazo
			var veio := Robos.RO_puxar(r, minf(Robos.RO_CARGA * dt, Robos.RO_BAT - r.bat))
			r.bat += veio
			v.semT = 0.0 if veio > 0 else v.get("semT", 0.0) + dt
			if veio > 0 and r.est != "carregando" and g > 0: Som.efeito("recarga", g)
			Robos.RO_estado(r, "sem_energia" if v.semT > 1.5 else "carregando")
			if r.bat >= OF_DESPERTO and c.t > 2.2 and veio > 0: OF_faseSegue(r, "olhos") # a carga que veio da montagem não dispensa a estação
		"olhos": # abre, pisca de sono, abre de vez e sorri
			if c.t - dt < .5 and c.t >= .5 and g > 0: Som.efeito("opcao", g)
			Robos.RO_estado(r, "desligado" if c.t < .5 or c.t > .75 and c.t < .95 else "esperando" if c.t < 1.7 else "trabalhando")
			if c.t > 2.4: OF_faseSegue(r, "juntas")
		"juntas":
			var l: Array = OF_GESTOS.get(r.t, [])
			var i := floori(c.t / 1.5)
			Robos.RO_estado(r, "trabalhando")
			if i >= l.size() + 1: return OF_faseSegue(r, "estreia")
			var gesto = l[i] if i < l.size() else null
			if (r.tarefa.a if r.tarefa else null) != gesto:
				r.tarefa = {"a": gesto, "f": 1, "t": 0.0, "dur": 9} if gesto else null
				if g > 0: Som.efeito("botao", g)
			r.yaw += sin(c.t * 2.1) * dt * .9
		"estreia":
			if not c.get("foi"):
				r.tarefa = OF_primeira(r)
				c.foi = true
				if not r.tarefa: return OF_faseSegue(r, "nome")
				Robos.RO_estado(r, "trabalhando")
			if r.tarefa and c.t < 20:
				Robos.RO_executar(r, dt)
				if r.est == "bloqueado": r.tarefa = null
				return
			if not Robos.RO_naDoca(r) and c.t < 40:
				r.tarefa = {"a": "voltar"}
				c.t = maxf(c.t, 20.01)
				Robos.RO_estado(r, "voltando")
				if Robos.RO_ir(r, r.tarefa, dt) == "bloqueado": r.p = Robos.RO_doca(r)
				return
			r.p = Robos.RO_doca(r)
			OF_faseSegue(r, "nome")
		_:
			Robos.RO_estado(r, "esperando")
			if c.get("avisou"): return
			c.avisou = true
			Som.efeito("missao")
			if (r.p - J.j.p).length() < 9 and J.estado == "jogo": Tela_.abrirTela("robo", r.k)
			else: Tela_.recado("%s acordou. Vá até ele e dê um nome" % OF_nome(r.t))
# O nome, e com ele o primeiro dia de trabalho. Em branco, fica o nome do tipo.
static func OF_batiza(r: Dictionary, nome: String) -> void:
	var n := nome.strip_edges().substr(0, 16)
	var T: Dictionary = Robos.RO_TIPOS[r.t]
	if n: r.nome = n
	r.erase("com")
	r._.pensa = .3
	J.mudou = true
	Som.efeito("placa")
	Tela_.recado("%s começou a trabalhar%s" % [n if n else T.n, ". Marque a área na tela dele" if T.get("semInicio") else ". Escolha origem e destino na tela dele" if "de" in Robos.RO_marcasDe(T) else ""])
