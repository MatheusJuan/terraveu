class_name RoTela
# Porte de src/frentes/30-robos-d-tela.js: a tela do robô. O HTML é o do jogo; quem desenha é a página da frente tela.
static var _ligou := 0 # a página já ligada, pelo número: objeto da página preso aqui derruba o Godot ao fechar

# ---------- a página ----------
static func pagina(): return Tela_.pagina
# Procura só dentro de #tela e guarda o achado enquanto ele estiver na página: varrer a página toda a cada quadro custa caro.
static var _achados := {}
static func q(s: String):
	if not Tela_.pagina: return null
	if s.begins_with("#"): return Tela_.pagina.q(s)
	var e = _achados[s].get_ref() if _achados.has(s) else null
	if e == null or not e.pag:
		e = Tela_.pagina.q("#tela").achar(s)
		if e: _achados[s] = weakref(e)
	return e
static func todos(s: String) -> Array: return Tela_.pagina.q("#tela").achar_todos(s) if Tela_.pagina else []
static func esc(t) -> String: return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")
static func icone(k: String) -> String: return "icone:" + k
# Liga os cliques das três telas uma vez em cada página.
static func liga() -> void:
	var t = q("#tela")
	if t == null or _ligou == t.get_instance_id(): return
	_ligou = t.get_instance_id()
	pagina().ouvir(t, "click", _clique)
	pagina().ouvir(t, "click", OfTela.clique)
	# Antes do tratamento comum: o que não pode entrar no robô e o Shift + clique da mochila para ele.
	if not t.ouvidos.has("mousedown"): t.ouvidos["mousedown"] = []
	t.ouvidos["mousedown"].push_front(_aperta)
	Tela_.LISTAS["robo"] = _bagagem
	Tela_.LISTAS["robocel"] = _celula
static func poe(e, h: String) -> void: # só toca no que mudou
	if e != null and e.dado("h") != h:
		e.dado("h", h)
		e.html = h
static func _aberto(): return Robos.RO_em(J.tela.k) if J.tela and J.tela.t == "robo" else null
static func _bagagem() -> Array: return _aberto().slots if _aberto() else []
static func _celula() -> Array: return _aberto().cel if _aberto() else [null]
static func item(ev: Dictionary, sel: String): return ev.alvo.perto(sel) if ev.get("alvo") else null

# ---------- robô ----------
static func RO_tela(k) -> void:
	var r = Robos.RO_em(k)
	if not r: return Tela_.fecharTela()
	liga()
	if r.get("com") and r.com.f == "nome": return OfTela.OF_telaNome(r)
	var T := Robos.RO_T(r)
	var ESPACOS: int = Dados.ler("ESPACOS")
	var BARRA: int = Dados.ler("BARRA")
	var marcas := ""
	for m in Robos.RO_marcasDe(T): marcas += '<div class="robo-linha" data-linha="%s"><span></span><button class="mini" data-ro="%s">Escolher %s</button></div>' % [m, m, {"bau": "baú", "de": "origem", "para": "destino"}[m]]
	q("#tela").html = ('<div class="painel robo"><header class="topo-tela"><h2>' + esc(r.nome if r.get("nome") else T.n) + '</h2><span><kbd>Shift</kbd> + clique move rápido · <kbd>E</kbd> fecha</span><button class="mini" data-ro="lig"></button><button class="mini" data-ro="recolher">Recolher</button><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>'
		+ '<section class="mochila"><div class="perfil"><div class="equip">' + str(Tela_.espacos("veste", 0, 3, "contents")) + str(Tela_.espacos("mao2", 0, 1, "contents")) + '</div><div class="ficha"></div></div><h3>Itens <small id="ocupado"></small><button class="mini" data-acao="organizar">Organizar</button></h3>' + str(Tela_.espacos("inv", BARRA, ESPACOS)) + '<h3>Barra rápida</h3>' + str(Tela_.espacos("inv", 0, BARRA, "barra")) + '</section>'
		+ '<section class="lado"><div class="robo-topo"><img src="' + OF_retrato(r.t, r.get("esp")) + '" alt=""><div><b role="status"><i></i><span></span></b><p></p>' + ("<p><strong>%s.</strong> %s. %s.</p>" % [T.esp.n, T.esp.mais, T.esp.menos] if T.get("esp") else "") + '</div></div><div class="robo-med"></div>'
		+ ("<h3>Bagagem</h3>" if T.slots else "<h3>Estação</h3>") + '<div class="robo-bag">' + (str(Tela_.espacos("robo", 0, T.slots, "c6")) if T.slots else "") + '<div class="vaga">' + str(Tela_.espacos("robocel", 0, 1)) + '<small>Célula da estação</small></div></div><div class="robo-escolhas"></div>'
		+ ('<div class="robo-linha" data-linha="area"><span></span><button class="mini" data-ro="area">Marcar área</button></div>' if T.get("precisaArea") else "") + marcas + '</section></div>')
	if r.area or r.de or r.para: Robos.mostra = {"r": r, "ate": Robos.t + 6}
	Tela_.atualizarTela()
	RO_atualizar()
static func OF_retrato(tipo: String, esp) -> String:
	var l: Dictionary = Dados.ler("OF_RETRATOS")
	return l[tipo + str(esp)] if esp and l.has(tipo + str(esp)) else icone("robo_" + tipo)
# As barras de cada ofício: [nome, quanto, texto].
static func ficha(r: Dictionary) -> Array:
	var T := Robos.RO_T(r)
	match r.t:
		"semeador":
			var tq: int = T.get("tanque", RoTarefas.RO_TANQUE)
			return [["Tanque", r.agua / float(tq), "%d de %d regas%s" % [r.agua, tq, "" if r.agua or RoTarefas.RO_agua(r) else " · sem água por perto"]]] if tq else []
		"lenhador": return [["Tocos para replantar", 0, str(r.falta.size())]]
		"sentinela": return [["Carcaça", r.vida / float(T.vida), "%d de %d" % [ceili(r.vida), T.vida]]]
		"escavador":
			var fundo := int(r.op.fundo)
			var n := maxi(0, mini(fundo, fundo if r.est == "pronto" else r.camada if r.get("camada") != null else 0))
			return [["Profundidade", n / float(fundo), "%d de %d" % [n, fundo]]]
		"construtor":
			if not r.area: return []
			var l := RoTarefas.RO_planta(r)
			var n := l.filter(func(p): return not RoTarefas.RO_vazio(p[0], p[1], p[2])).size()
			return [["Obra", n / float(l.size()), "%d de %d blocos" % [n, l.size()]]]
		"cuidador": return [["No cercado", RoTarefas.RO_noCercado(r).size() / 12.0 if r.area else 0.0, "%d animais" % RoTarefas.RO_noCercado(r).size() if r.area else ""]]
	return []
# As escolhas de cada ofício: [opção, título, [[valor, nome], ...]].
static func opcoes(r: Dictionary) -> Array:
	var T := Robos.RO_T(r)
	var l := []
	var sn := [["1", "Sim"], ["", "Não"]]
	match r.t:
		"semeador": l = [["cultura", "Plantar", [["", "O que tiver"]] + RoTarefas.CULTURAS.keys().map(func(c): return [c, RoTarefas.CULTURAS[c].n])]]
		"lenhador": l = [["tabua", "Entregar em tábuas", [["", "Não"], ["1", "Sim"]]]] if T.get("serra") else []
		"sentinela": l = [["modo", "Tarefa", [["seguir", "Acompanhar"], ["guardar", "Guardar a estação"]]]]
		"escavador": l = [["fundo", "Cavar até", [["4", "4 blocos"], ["8", "8 blocos"], ["16", "16 blocos"], ["24", "24 blocos"]]]]
		"carregador":
			var de = RoTarefas.RO_rec(r.de)
			var ks: Array = r.op.leva.duplicate()
			if de:
				for i in RoTarefas.RO_saidas(de):
					if de.slots[i] and not de.slots[i].k in ks: ks.append(de.slots[i].k)
			l = [["leva", "O que levar", [["", "Tudo"]] + ks.slice(0, 9).map(func(k): return [k, Itens.itens[k].n])]]
			var para = RoTarefas.RO_rec(r.para)
			if para and para.tipo == "forno": l.append(["volta", "Trazer o que ficar pronto", sn])
		"explorador":
			var v := Robos.blocos.filter(func(b): return b.k.begins_with("v_") and b.get("nivel", 0) <= RoTarefas.RO_NIVEL).map(func(b): return [b.k, Itens.itens[b.drop].n])
			l = [["modo", "Tarefa", [["seguir", "Acompanhar"], ["ficar", "Ficar na estação"]]], ["luz", "Farol", [["1", "Aceso"], ["", "Apagado"]]], ["veio", "Sonar procura", [["", "Todos"]] + v], ["poe", "Deixar lanternas da bagagem no escuro", sn]]
		"construtor":
			var ks := []
			var b = Robos.RO_bau(r)
			for s in r.slots + (b if b != null else []):
				if s and RoTarefas.RO_ehTijolo(s.k) and not s.k in ks: ks.append(s.k)
			var P: Dictionary = T.get("plantas", RoTarefas.RO_PLANTAS)
			l = [["planta", "O que montar", P.keys().map(func(k): return [k, P[k]])], ["bloco", "Com qual bloco", [["", "O que tiver"]] + ks.slice(0, 8).map(func(k): return [k, Itens.itens[k].n])]]
		"cuidador": l = [["cria", "Criar filhotes", sn], ["lote", "Até quantos de cada", [4, 6, 8, 12].map(func(n): return [str(n), str(n * T.get("lote", 1))])]]
	return l.filter(func(o): return not o[0] in T.get("sem", []))
# O que muda enquanto a tela está aberta. Só toca no que mudou.
static func RO_atualizar() -> void:
	var r = _aberto()
	if not r or q(".painel.robo") == null: return
	var T := Robos.RO_T(r)
	var E: Array = Robos.RO_ESTADOS[r.est]
	q(".robo-topo i").est("--c", E[2] if E[2] else T.cor)
	poe(q(".robo-topo b span"), E[0])
	var h := ""
	for o in opcoes(r):
		h += '<h3>%s</h3><div class="robo-ops" data-op-robo="%s">' % [o[1], o[0]]
		for v in o[2]: h += '<button data-ro="op" data-v="%s">%s</button>' % v
		h += "</div>"
	poe(q(".robo-escolhas"), h)
	var fr = T.get("frases", {}).get(r.est)
	poe(q(".robo-topo p"), fr if fr else E[1] if E[1] else Itens.itens["robo_" + r.t].info.split(". ")[0] + ".")
	h = ""
	for m in [["Bateria", r.bat / Robos.RO_BAT, "%d%%" % floori(r.bat)]] + ficha(r): h += '<span>%s</span><div class="barra-ger"><i style="width:%d%%"></i></div><b>%s</b>' % [m[0], roundi(clampf(m[1], 0, 1) * 100), m[2]]
	poe(q(".robo-med"), h)
	poe(q("[data-ro=lig]"), "Desligar" if r.lig else "Ligar")
	var a = r.area
	poe(q("[data-linha=area] span"), "Área de %d × %d<small>Marcada no chão quando a tela fecha</small>" % [a.x1 - a.x0 + 1, a.z1 - a.z0 + 1] if a else "Sem área<small>Marque dois cantos no chão</small>")
	var marcas := Robos.RO_marcasDe(T)
	for m in ["de", "para"]:
		if not m in marcas: continue
		var c = RoTarefas.RO_rec(r[m])
		var onde := "nada ainda"
		if c:
			var e := Robos.deChave(r[m])
			onde = "%s, a %d blocos" % [c.nome, roundi(Robos.RO_dist(e[0], e[1], e[2], r.e))]
		poe(q("[data-linha=%s] span" % m), "%s: %s<small>%s</small>" % ["Tira de" if m == "de" else "Leva para", onde, "Baú ou processador" if m == "de" else "Baú, processador, fogueira ou gerador"])
	if "bau" in marcas:
		var b = Robos.RO_bau(r)
		var e := Robos.deChave(r.bau) if b != null else []
		poe(q("[data-linha=bau] span"), "Baú a %d blocos<small>%d de %d espaços livres</small>" % [roundi(Robos.RO_dist(e[0], e[1], e[2], r.e)), b.count(null), b.size()] if b != null else "Sem baú<small>Ele para quando a bagagem enche</small>")
	for g in todos("[data-op-robo]"):
		var op = r.op.get(g.dado("op-robo"), "")
		for x in g.criancas:
			var v: String = str(x.dado("v"))
			x.classe("on", (v in op if op.size() else v == "") if op is Array else v == str(op))
static func _clique(ev: Dictionary) -> void:
	var r = _aberto()
	var b = item(ev, "[data-ro]")
	if not r or b == null: return
	var f: String = b.dado("ro")
	J.mudou = true
	if Robos.RO_MARCAS.has(f): return Robos.RO_marcar(r, f)
	if f == "recolher":
		Robos.RO_recolher(r)
		return Tela_.travar()
	if f == "lig":
		if not r.lig and Robos.RO_ligados(r.dono) >= Robos.RO_MAX: return Tela_.recado("Limite de %d robôs ligados" % Robos.RO_MAX)
		r.lig = not r.lig
		_recomeca(r)
	if f == "op": escolhe(r, b.pai.dado("op-robo"), str(b.dado("v")))
	Som.tom(420, 640, .07, .14)
	RO_atualizar()
static func _recomeca(r: Dictionary) -> void:
	r.tarefa = null
	r._.rota = null
	r._.busca = null
	r._.pensa = 0.0
static func escolhe(r: Dictionary, g: String, x: String) -> void:
	var era = r.op.get(g)
	if era is Array:
		r.op[g] = [] if not x else era.filter(func(k): return k != x) if x in era else era + [x]
		_recomeca(r)
	elif str(era) != x:
		r.op[g] = x
		_recomeca(r)
static func _aperta(ev: Dictionary) -> void:
	var r = _aberto()
	var b = item(ev, ".esp")
	if not r or b == null or not b.dado("l"): return
	var l: String = b.dado("l")
	var c = J.cursor
	var i := int(b.dado("i"))
	if l in ["robo", "robocel"]: # o trato comum da página só cuida das listas do jogador e do recipiente aberto
		ev.para = true
		var L: Array = r.slots if l == "robo" else r.cel
		if c and (l == "robocel" and c.k != "celula" or c.k == "multi"): return
		if ev.get("shift") and L[i] and not c:
			var sobra: int = Itens.guardar(J.j.inv, L[i])
			if sobra: L[i].n = sobra
			else: L[i] = null
		else: J.cursor = Itens.clicar(L, i, c, ev.get("botao") == 2, func(k): return k == "celula" if l == "robocel" else k != "multi")
		Som.efeito("mover")
	else:
		var s = J.j.inv[i] if l == "inv" else null
		if not ev.get("shift") or c or not s or s.k == "multi": return
		ev.para = true
		var n: int = Itens.guardar(r.cel if s.k == "celula" and not r.cel[0] else r.slots, s)
		if n: s.n = n
		else: J.j.inv[i] = null
		Som.tom(380, 460, .04, .1)
	J.mudou = true
	Tela_.atualizarTela()
	RO_atualizar()
