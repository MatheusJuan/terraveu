class_name Tela_
# Porte das telas de src/jogo.js. Cada função leva o nome do original; o HTML é o do jogo, e quem desenha é a Pagina.
# Para outra frente:  Tela_.pagina.q("#tela").html = "<div class=\"painel\">…"   ·   <img src="icone:tabua">, "retrato:bolim"   ·   Tela_.pagina.ouvir(elemento, "click", func(ev): …)
#   ev = {alvo: Elem, shift, botao, x, y}; ev.alvo.perto("[data-x]") é o closest().   Tela_.LISTAS["robo"] = func(): return a lista de espaços

static var pagina: Pagina
static var alfa # a cena principal: aplicar_qualidade(), terreno, tela
static var T: Dictionary # gerado/tela/tabelas.json
static var itens: Dictionary
static var receitas: Array
static var blocos: Array
static var ESPACOS := 33
static var BARRA := 9
static var grupo := "Básico"
static var busca := ""
static var soPosso := false
static var LISTAS := {
	"inv": func(): return J.j.inv, "mao2": func(): return J.j.mao2, "veste": func(): return J.j.veste,
	"cont": func(): return J.cont[J.tela.k].slots if J.tela and J.tela.k != null and J.cont.has(J.tela.k) else []}
const MINHAS := ["inv", "mao2", "veste", "cont"] # as outras listas são da frente que as pôs, que também trata o clique
const SEM_ATUALIZAR := ["diario", "mapa", "placa", "criativo", "troca"]

# ---------- miudezas ----------
static func S(s: String) -> Elem: return pagina.q(s) if pagina else null
static func todos(s: String) -> Array[Elem]: # os de dentro de #tela, que é onde as telas moram
	return S("#tela").achar_todos(s)
# Espaços e receitas, procurados uma vez por tela montada: atualizarTela() passa por eles quatro vezes por segundo.
static var _achados := {}
static func _guardados(s: String) -> Array:
	var g = _achados.get(s) # [lista, versão da página quando não havia nenhum]
	if g and (g[0].is_empty() and g[1] == pagina.versao or g[0] and g[0][0].pag and g[0][-1].pag): return g[0]
	var l := todos(s)
	_achados[s] = [l, pagina.versao]
	return l
static func esc(t) -> String: return Elem.esc(t)
static func num(v) -> String: # número como o JavaScript escreve
	if v is float: return str(int(v)) if v == floorf(v) and absf(v) < 1e15 else String.num(v)
	return str(v)
static func txt(v) -> String: return "" if v == null else str(v) # resposta de frente que ainda não chegou
static func ico(k: String) -> String: return "retrato:" + k.substr(4) if k.begins_with("ovo_") else "icone:" + k
static func agora() -> float: return float(Time.get_ticks_msec())
static func trava(v: float, a := 0.0, b := 1.0) -> float: return clampf(v, a, b)
static func daqui(seg: float, f: Callable) -> void: # setTimeout
	if pagina and pagina.is_inside_tree(): pagina.get_tree().create_timer(seg).timeout.connect(f)
static func pos_de(k: String) -> Array: return Array(k.split(",")).map(func(v): return int(v))
static func _poe(e: Elem, h: String) -> void: # só toca no que mudou
	if e and e.dado("h") != h:
		e.dado("h", h)
		e.html = h

# Lista comprida: o que aparece entra já, o resto nos quadros seguintes. Montar tudo de uma vez engasga a abertura.
static var _restos := [] # [elemento, partes que faltam, quantas por quadro, o que fazer com cada leva]
static func _aos_poucos(e: Elem, partes: Array, ja: int, cada: int, depois := Callable()) -> void:
	_restos = _restos.filter(func(r): return r[0] != e and r[0].pag)
	if pagina.parado or _ensaio: ja = partes.size() # nas provas e no ensaio, tudo de uma vez
	e.juntar("".join(partes.slice(0, ja)))
	if partes.size() > ja: _restos.append([e, partes.slice(ja), cada, depois])
	elif depois.is_valid(): depois.call()
static func _completa() -> void:
	if _restos.is_empty(): return
	var r: Array = _restos[0]
	if not r[0].pag:
		_restos.pop_front()
		return
	r[0].juntar("".join(r[1].slice(0, r[2])))
	r[1] = r[1].slice(r[2])
	if r[3].is_valid(): r[3].call()
	if r[1].is_empty(): _restos.pop_front()

# Chamado uma vez pela cena principal, antes do menu.
static func monta(cena: Node) -> void:
	alfa = cena
	itens = Dados.ler("itens")
	receitas = Dados.ler("receitas")
	blocos = Dados.ler("blocos")
	ESPACOS = Dados.ler("ESPACOS")
	BARRA = Dados.ler("BARRA")
	T = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/tabelas.json")))
	var fonte: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/pagina.json"))
	var op = Salvar.ler("opcoes", {})
	if op is Dictionary: J.OP.merge(op, true)
	var camada := CanvasLayer.new()
	camada.layer = 10
	pagina = Pagina.new()
	camada.add_child(pagina)
	cena.add_child(camada)
	pagina.abrir(fonte.css, fonte.corpo)
	pagina.raiz.est("background", "none") # o mundo aparece atrás
	S("#barra").html = "".join(range(BARRA).map(func(i): return '<div class="esp" data-n="%d"></div>' % (i + 1)))
	S("#aparencia").html = fonte.get("aparencia", "")
	for g in 24: S("#rumos").juntar('<b class="%s">%s</b>' % ["menor" if g % 6 else "" if g else "norte", T.RUMOS[g / 3]] if g % 3 == 0 else "<i></i>")
	marcas = S("#rumos").criancas
	S("#menu").atributo("inert", false)
	var direto: bool = "op" in cena and (cena.op.has("teste") or cena.op.has("direto")) # as provas não esperam a abertura
	if direto or not "tela" in cena: for s in ["#estudio", "#carregando"]: if S(s): S(s).sair()
	CenaMenu.estudio()
	for k in ["texturas", "luzes"]: CenaMenu.progresso(k, 1)
	Som.monta(cena)
	Menus.liga(fonte.mudancas)
	_ouve()
	Foto.monta()
	aplicarOpcoes()

# ---------- carga ----------
static func cobrirCarga():
	var c := S("#carga")
	J.cortina = null
	c.classe("fora", false)
	c.oculto = false
	J.cheio = true
	J.cargaV = 0.0
	J.quadrosProntos = 0
	J.cargaEm = agora()
	porCarga(0)
static func porCarga(v: float) -> void:
	S("#carga i").est("width", "%d%%" % int(v * 100))
	S("#carga b").texto = "%d%%" % int(v * 100)
static func abrirCortina():
	var c := S("#carga")
	if c.oculto or J.cortina: return
	porCarga(1)
	c.classe("fora", true)
	var vez := Time.get_ticks_usec()
	J.cortina = vez
	daqui(1.1, func():
		if J.cortina != vez: return
		J.cortina = null
		c.oculto = true
		c.classe("fora", false))

# ---------- mira ----------
static func mostrarFalta():
	var t: String = Construir.faltaPara(J.alvo.id) if J.alvo and not J.alvoMob and not Jogador_.noLaser() else ""
	var e := S("#mira")
	if txt(e.dado("falta")) != t:
		e.dado("falta", t)
		e.classe("falta", t != "")
# Arco em volta da mira: quanto falta para o próximo golpe. Tela, pausa, morte e vista de frente quem esconde é o CSS.
static func mostrarRecarga() -> void:
	if not pagina: return
	var e := S("#recarga")
	var tot = (J as Script).get("recargaTot")
	var v: float = 1 - J.recarga / tot if J.recarga > 0 and tot and not J.criativo else 0.0
	e.oculto = not v
	if v: e.est("--p", "%.1f%%" % (v * 100))
static func faltaLibera(n: int) -> String: # escadaBroca: o que cada nível da broca colhe
	return '<span class="libera">' + "".join(T.VEIOS.map(func(v): return '<span class="%s">%s %s%s</span>' % ["tem" if n >= v[1] else "sem", "✓" if n >= v[1] else "✕", v[0], "" if n >= v[1] else " · Mk " + Itens.MK[v[1]]])) + "</span>"

# ---------- estado e avisos ----------
static func estado(e = null):
	if _ensaio: return pagina.raiz.dado("estado", e)
	J.estado = e
	if not pagina: return
	pagina.raiz.dado("estado", e)
	if e != "jogo":
		fecharRoda(false)
		J.tiro = null
		J.tecla = {}
		J.rato = [false, false, false]
		Entrada.prender(false)
	pagina.mouse_filter = Control.MOUSE_FILTER_IGNORE if e == "jogo" else Control.MOUSE_FILTER_STOP
	pagina._cursor_em(null)
static var _tRec := 0
static func recado(t = null):
	if not pagina: return
	var r := S("#recado")
	r.texto = txt(t)
	r.classe("on", true)
	_tRec += 1
	var vez := _tRec
	daqui(3.2, func(): if vez == _tRec: r.classe("on", false))
static func aviso(t = null): S("#erroMenu").texto = txt(t)
static func sinal(s = null, vazio = "") -> String:
	return "%s|%s|%s|%s|%d" % [s.k, num(s.n), num(s.get("d", "")), txt(s.get("mk")), roundi(s.c if s.get("c") != null else -1)] if s else vazio
static func pintarEspaco(e = null, s = null, vazio = ""):
	if not e: return
	var g := sinal(s, vazio)
	if e.dado("g") == g: return
	e.dado("g", g)
	e.dado("rotulo", vazio)
	var h := ""
	var gasta := false
	if s:
		var it: Dictionary = itens[s.k]
		var tem_d: bool = s.get("d") != null and it.get("dur") != null
		h = '<img src="%s" alt="">' % ico(s.k)
		if s.n > 1: h += "<b>%s</b>" % num(s.n)
		if s.get("mk"): h += "<u>%s</u>" % Itens.MK[s.mk]
		if tem_d and s.d < it.dur: h += '<i style="--d:%f"></i>' % (float(s.d) / it.dur)
		if s.k == "celula": h += '<i style="--d:%f"></i>' % (float(s.c if s.get("c") else 0) / T.BAT)
		gasta = tem_d and s.d <= it.dur * .12
	elif T.EQUIP_ICO.has(vazio): h = '<svg viewBox="0 0 24 24">%s</svg>' % T.EQUIP_ICO[vazio]
	elif vazio: h = "<em>%s</em>" % vazio
	e.html = h
	e.classe("gasta", gasta)

# ---------- telas ----------
static func espacos(l = null, a = null, b = null, c = "") -> String:
	return '<div class="grade %s">' % c + "".join(range(a, b).map(func(i): return '<button class="esp" data-l="%s" data-i="%d"></button>' % [l, i])) + "</div>"
static func abrirTela(t = null, k = null):
	pagina.raiz.classe("emDialogo", false)
	J.tela = {"t": t, "k": k}
	estado("tela")
	grupo = "Básico"
	busca = ""
	soPosso = false
	if Frentes.em("tela", [t, k]): return
	match t:
		"diario": return telaDiario()
		"mapa": return telaMapa()
		"placa": return Oficios.telaPlaca(k)
		"criativo": return Oficios.telaConstrutor()
		"troca": return Mercado.telaTroca(k)
	var c: Dictionary = J.cont.get(k, {}) if k != null else {}
	var vagas: int = c.slots.size() if t == "bau" else 0
	var fogueira: bool = t == "forno" and c.get("fogueira", false)
	var lado := ""
	var titulo := "Mochila"
	match t:
		"bau":
			titulo = "Baú"
			lado = "<h3>%s <small>%d espaços</small></h3>" % ["Baú grande" if vagas > 24 else "Baú pequeno", vagas] + espacos("cont", 0, vagas, "" if vagas > 24 else "c6") + '<div class="acoes"><button class="mini" data-acao="pegar">Pegar tudo</button><button class="mini" data-acao="guardar">Guardar a mochila</button><button class="mini" data-acao="arrumar">Organizar baú</button></div>'
		"forno":
			titulo = "Fogueira" if fogueira else "Fabricador" if c.get("fab") else "Refinador Mk II" if c.get("mk2") else "Processador"
			lado = (abasFab("refinar") if c.get("fab") else "") + telaForno(Corpo_.marcaDe(pos_de(k)) if fogueira else null, c.get("mk2"))
		"fab":
			titulo = "Fabricador"
			lado = abasFab("criar") + '<div id="aba"></div>'
		"ger":
			titulo = itens["ger_" + str(Jogador_.tipoGerador(k))].n
			lado = telaGerador(k)
		_:
			if t == "bancada": titulo = "Bancada de criação"
			lado = '<nav class="abas"><button data-aba="criar" class="on">%s</button><button data-aba="talentos">Talentos<sup hidden></sup></button></nav><div id="aba"></div>' % ("Fabricar" if t == "bancada" else "Criar")
	var h := '<div class="painel%s"><header class="topo-tela"><h2><svg viewBox="0 0 24 24"><path d="M9 5a3 3 0 0 1 6 0M6 21V10a6 6 0 0 1 12 0v11zM9 14h6v4H9zM6 12H4v6h2M18 12h2v6h-2"/></svg>' % (" largo" if vagas > 24 else "") + titulo + '</h2><span><kbd>Shift</kbd> + clique move rápido · <kbd>E</kbd> fecha</span><button class="mini" data-acao="mapa">Mapa</button><button class="mini" data-acao="diario">Diário</button><button class="fechar" data-acao="fechar">✕</button></header><section class="mochila"><div class="perfil"><div class="equip">' + espacos("veste", 0, 3, "contents") + espacos("mao2", 0, 1, "contents") + '</div><div class="ficha"></div></div><h3>Itens <small id="ocupado"></small><button class="mini" data-acao="organizar">Organizar</button></h3>' + espacos("inv", BARRA, ESPACOS) + "<h3>Barra rápida</h3>" + espacos("inv", 0, BARRA, "barra") + '</section><section class="lado">' + lado + "</section></div>"
	if not pagina.tirar(S("#tela"), h):
		S("#tela").html = h
		S("#tela").fonte = h
	_achados.clear()
	_montando = true # aba() e listarReceitas() também atualizam: aqui basta uma vez, no fim
	if S("#aba"): aba("traje" if t == "fab" and not Base.estagio() else "criar")
	_montando = false
	atualizarTela()
static var _montando := false
# A primeira montagem da mochila é a cara. Abre e fecha uma vez atrás da cortina da carga, num quadro só: fica na gaveta, e o jogo não sai do estado em que está.
static var _ensaio := false
static func ensaiar() -> void:
	if J.tela: return
	var foco := pagina.focado # guardar o painel solta o foco, e na abertura ele está no botão de acordar
	_ensaio = true
	abrirTela("mao")
	fecharTela()
	_ensaio = false
	pagina.raiz.dado("estado", J.estado)
	pagina.focar(foco)

static func svgIcone(i = 0) -> String: return '<svg viewBox="0 0 24 24"><path d="%s" fill="currentColor"/></svg>' % (i if i is String else T.ICONES[i] if i != null and i < T.ICONES.size() else T.ICONES[0])
static func telaForno(marca = null, mk2 = null) -> String:
	var linha := func(a: int, b: int) -> String: return '<div class="vaga">' + espacos("cont", a, a + 1) + '<small>Entrada</small></div><div class="medidor"><div class="anel">' + svgIcone(0) + '<b></b></div></div><div class="vaga">' + espacos("cont", b, b + 1, "saida") + "<small>Pronto</small></div>"
	var h: String = '<div class="forja%s">' % (" mk2" if mk2 else "") + linha.call(0, 2) + (linha.call(3, 4) if mk2 else "") + '<div class="seta"><i></i></div><p class="estado"></p><div class="combustivel">' + espacos("cont", 1, 2) + '<div><small>Combustível</small><div class="brasa"><i></i></div><small class="resta"></small></div></div></div><h3>Fundir da mochila</h3><div class="fichas" data-vaga="0"></div><h3>Acender com</h3><div class="fichas" data-vaga="1"></div>'
	if not marca: return h + '<p class="dica">Continua funcionando com a tela fechada.</p>'
	h += '<h3>Marcação na bússola e no mapa</h3><div class="marcacao"><input id="nomeFogo" maxlength="24" value="%s"><div class="cores">' % esc(marca.nome)
	for i in T.CORES.size(): h += '<button data-cor="%d" style="--c:%s" class="%s"></button>' % [i, T.CORES[i], "on" if marca.cor == i else ""]
	h += '</div><div class="simbolos" style="color:%s">' % T.CORES[marca.cor]
	for i in T.ICONES.size(): h += '<button data-icone="%d" class="%s">%s</button>' % [i, "on" if marca.icone == i else "", svgIcone(i)]
	return h + "</div></div>"
static func atualizarForno():
	var c: Dictionary = J.cont[J.tela.k]
	var comb = c.slots[1]
	var aceso: bool = c.fogo > 0
	var vel: float = T.VEL_MK2 if c.get("mk2") else 1.0
	var linhas := []
	for q in [[0, 2, c.get("prog")], [3, 4, c.get("prog2")]].slice(0, 2 if c.get("mk2") else 1):
		var e = c.slots[q[0]]
		var s = c.slots[q[1]]
		var r = Itens.FUSAO[e.k] if e and Itens.FUSAO.has(e.k) and Itens.aceitaForno(c, e.k) else null
		var p := float(q[2] if q[2] else 0)
		linhas.append({"e": e, "r": r, "p": p, "pct": p / T.T_FUSAO, "travado": r and s and (s.k != r[0] or s.n >= itens[s.k].max)})
	S("#tela .brasa i").est("width", "%.1f%%" % (float(c.fogo) / c.total * 100 if c.total else 0.0))
	S("#tela .forja").classe("aceso", aceso)
	var aneis := todos(".anel")
	for i in aneis.size():
		aneis[i].est("--v", snappedf(linhas[i].pct, .001))
		aneis[i].achar("b").texto = "%d%%" % floori(linhas[i].pct * 100) if linhas[i].pct else ""
	S("#tela .seta i").est("width", "%.1f%%" % (linhas[0].pct * 100))
	S("#tela .resta").texto = "queima por mais %d s" % ceili(c.fogo) if aceso else "pronto para acender" if comb else "vazio"
	var frase := func(l: Dictionary) -> String:
		if l.travado: return "Retire o que está pronto para continuar."
		if not l.e: return "Escolha o que fundir."
		if not l.r: return "A fogueira não refina isso: use a refinaria." if c.get("fogueira") and Itens.FUSAO.has(l.e.k) else "Isso não funde."
		if not aceso and not comb: return "Falta combustível."
		return "Virando %s · %s na fila, cerca de %d s" % [itens[l.r[0]].n.to_lower(), num(l.e.n), ceili((l.e.n * T.T_FUSAO - l.p) / vel)]
	var ocupadas := linhas.filter(func(l): return l.e)
	S("#tela .estado").texto = " | ".join((ocupadas if ocupadas else linhas.slice(0, 1)).map(frase))
	for d in todos(".fichas"):
		var v := int(d.dado("vaga"))
		var tab: Dictionary = Itens.QUEIMA if v else Itens.FUSAO
		var h := ""
		for k in tab:
			var n: int = Itens.contar(J.j.inv, k)
			if n and (v or Itens.aceitaForno(c, k)): h += '<button data-poe="%d|%s"><img src="%s" alt=""><span>%s<small>%s</small></span><b>%d</b></button>' % [v, k, ico(k), itens[k].n, num(tab[k]) + " s" if v else "→ " + itens[tab[k][0]].n, n]
		_poe(d, h if h else '<p class="dica">%s</p>' % ("Sem carvite nem madeira na mochila." if v else "Nada para fundir na mochila."))

static func telaGerador(k = null) -> String:
	var comb = Itens.GERADOR[Jogador_.tipoGerador(k)].get("item")
	return '<div class="gerador"><div class="carga"><small>Energia guardada</small><b class="pct"></b><div class="barra-ger"><i></i></div></div><div class="carga traje-ger"><small>Bateria do traje</small><b class="pct-traje"></b><div class="barra-ger"><i></i></div></div><div class="vagas-ger">' + ('<div class="vaga">' + espacos("cont", 0, 1) + "<small>%s</small></div>" % itens[comb].n if comb else "") + '<div class="vaga">' + espacos("cont", 1, 2) + '<small>Célula reserva</small></div></div><p class="estado"></p></div>' + ('<h3>Abastecer da mochila</h3><div class="fichas" data-vaga="0"></div>' if comb else "") + '<p class="dica">Fique a até 4 blocos para carregar o traje. Continua funcionando com a tela fechada.</p>'
static func atualizarGerador():
	var k: String = J.tela.k
	var c: Dictionary = Jogador_.geradorEm(k)
	var tipo = Jogador_.tipoGerador(k)
	if not tipo: return fecharTela()
	var d: Dictionary = Itens.GERADOR[tipo]
	var v: float = float(c.en) / T.CAP_GERADOR
	var t: float = float(J.j.bat) / T.BAT
	var p := pos_de(k)
	S("#tela .pct").texto = "%d%%" % floori(v * 100)
	S("#tela .carga .barra-ger i").est("width", "%.1f%%" % (v * 100))
	S("#tela .pct-traje").texto = "%d%%" % floori(t * 100)
	S("#tela .traje-ger .barra-ger i").est("width", "%.1f%%" % (t * 100))
	var item = d.get("item")
	var f := ""
	if c.en >= T.CAP_GERADOR: f = "Cheio: parado até gastar."
	elif not item: f = "Sem sol: só carrega de dia." if J.t >= .5 else "Carregando · %s por segundo" % num(d.taxa) if Blocar.ceuAberto(p[0], p[1], p[2]) else "O painel precisa ver o céu."
	elif c.fogo > 0: f = "Queimando · %d s restantes" % ceili(c.fogo)
	else: f = "Pronto para queimar." if c.slots[0] else "Sem %s." % itens[item].n.to_lower()
	S("#tela .gerador .estado").texto = f
	var l := S("#tela .fichas")
	if not l or not item: return
	var n: int = Itens.contar(J.j.inv, item)
	_poe(l, '<button data-poe="0|%s"><img src="%s" alt=""><span>%s<small>%s s</small></span><b>%d</b></button>' % [item, ico(item), itens[item].n, num(d.seg), n] if n else '<p class="dica">Sem %s na mochila.</p>' % itens[item].n.to_lower())

# ---------- traje, abas e receitas ----------
static func usaHtml(usa: Dictionary) -> String: return "".join(usa.keys().map(func(k): return '<span data-k="%s" data-q="%s"><img src="%s" alt="">%s <b></b></span>' % [k, num(usa[k]), ico(k), itens[k].n]))
static func htmlTraje() -> String:
	var j: Dictionary = J.j
	var f := Base.estagio()
	var h := '<div class="traje">'
	if f < Receitas.REPAROS.size():
		var r: Dictionary = Receitas.REPAROS[f]
		h += '<div class="obra"><small>Reparo %d de %d</small><strong>%s</strong><p>%s</p><span class="usa">%s</span><button data-reparo>Consertar</button></div>' % [f + 1, Receitas.REPAROS.size(), r.n, r.libera, usaHtml(r.usa)]
	else: h += '<div class="obra pronta"><strong>Fabricador consertado</strong><p>Tudo liberado. Quebre-o para levar à sua base.</p></div>'
	var q: Dictionary = Receitas.REFINO
	var mk2: bool = j.get("refino", 1) > 1
	h += '<h4>Refinaria</h4><div class="modulo"><strong>Refinaria<em>Mk %s</em></strong>' % ("II" if mk2 else "I")
	if mk2: h += '<span class="usa"><span>Duas linhas, 20% mais rápida</span></span>'
	elif f < q.estagio: h += '<span class="usa"><span>Pede o reparo %d</span></span>' % q.estagio
	else: h += '<span class="usa">%s</span><button data-refino>Mk II</button>' % usaHtml(q.usa)
	h += "</div><h4>Multiferramenta</h4>"
	for m in Itens.MODULOS:
		var nome: String = Itens.MODULOS[m]
		if m == "las" and f < 2:
			h += '<div class="modulo"><strong>%s</strong><span class="usa"><span>Pede o reparo 2</span></span></div>' % nome
			continue
		var n: int = j.mod[m]
		h += '<div class="modulo"><strong>%s<em>Mk %s</em></strong>' % [nome, Itens.MK[n]] + _melhora(Receitas.MELHORIA.get(str(n + 1)), f, 'data-mod="%s"' % m, n) + (faltaLibera(n) if m == "pic" else "") + '<span class="ganho">%s</span></div>' % T.GANHO[m]
	h += "<h4>Armadura vestida</h4>"
	var pecas := ""
	for i in j.veste.size():
		var v = j.veste[i]
		if not v: continue
		var n: int = v.mk if v.get("mk") else 1
		pecas += '<div class="modulo"><strong>%s<em>Mk %s</em></strong>' % [itens[v.k].n, Itens.MK[n]] + _melhora(Receitas.BLINDAGEM.get(str(n + 1)), f, 'data-armadura="%d"' % i, n) + "</div>"
	return h + (pecas if pecas else '<p class="dica">Vista uma peça de armadura para reforçá-la.</p>') + "</div>"
static func _melhora(p, f: int, dado: String, n: int) -> String:
	if not p: return '<span class="usa"><span>No máximo</span></span>'
	var falta: bool = p.estagio > f
	return '<span class="usa">%s</span><button %s %s>Mk %s</button>' % ["<span>Pede o reparo %d</span>" % p.estagio if falta else usaHtml(p.usa), dado, "data-preso" if falta else "", Itens.MK[n + 1]]
static func abasFab(on = null) -> String: return '<nav class="abas">' + "".join([["criar", "Fabricar"], ["refinar", "Refinar"], ["traje", "Traje"], ["talentos", "Talentos<sup hidden></sup>"]].map(func(q): return '<button data-aba="%s" class="%s">%s</button>' % [q[0], "on" if q[0] == on else "", q[1]])) + "</nav>"
# A refinaria é a tela de forno do fabricador, com as mesmas abas em cima.
static func trocarAba(n = null):
	var t: String = J.tela.t
	var k = J.tela.k
	if n == "refinar" and Base.estagio() >= 2:
		if t == "forno": return
		Receitas.refinaria(k)
		fecharTela()
		Jogador_.som("forja")
		return abrirTela("forno", k)
	if t == "forno":
		fecharTela()
		abrirTela("fab", k)
	aba(n)
static func aba(n = null):
	for b in todos(".abas button"): b.classe("on", b.dado("aba") == n)
	var a := S("#aba")
	if not a: return
	J.tela.aba = n
	_achados.clear()
	match n:
		"refinar": a.html = '<p class="dica">Religue a refinaria na aba Traje (reparo 2) para fundir minérios.</p>'
		"traje": a.html = htmlTraje()
		"talentos": a.html = '<div class="pontos"></div><div class="tal">' + "".join(T.TAL.keys().map(func(k): return '<div class="cartao" data-cartao="%s"><img src="%s" alt=""><strong>%s</strong><small>%s</small><div class="valor"></div><div class="pips">%s</div><button data-tal="%s"></button></div>' % [k, "jato" if k == "jato" else ico(T.TAL[k].ic), T.TAL[k].nome, T.TAL[k].d, "<i></i>".repeat(5), k])) + "</div>"
		_:
			var fim := ""
			if J.tela.t == "fab": fim = "" if Base.estagio() >= 3 else '<p class="dica">A aba Traje conserta o fabricador e libera mais receitas.</p>'
			elif J.tela.t != "bancada": fim = '<p class="dica">Faça a bancada de criação (4 tábuas) ou use o fabricador da cápsula.</p>'
			if a.refaz('<div class="busca"><input id="busca" type="search" placeholder="Buscar receita"><button data-acao="filtro">Só o que posso fazer</button></div><div class="grupos"></div><div class="receitas"></div>' + fim):
				pagina.ouvir(S("#busca"), "input", func(ev):
					busca = ev.alvo.valor
					listarReceitas())
			S("#busca").valor = busca
			if S("#busca").campo: S("#busca").campo.text = busca
			listarReceitas()
	atualizarTela()
static func semAcento(t: String) -> String:
	var s := t.to_lower()
	for q in [["áàâãä", "a"], ["éèêë", "e"], ["íìîï", "i"], ["óòôõö", "o"], ["úùûü", "u"], ["ç", "c"], ["ñ", "n"]]:
		for c in q[0]: s = s.replace(c, q[1])
	return s
# Com busca preenchida, procura em todos os grupos; sem busca, mostra o grupo escolhido.
static func listarReceitas():
	var gs := []
	for r in receitas: if Receitas.pode(r) and not r.get("oculta") and not gs.has(r.grupo): gs.append(r.grupo)
	if not gs.has(grupo): grupo = gs[0]
	S("#tela .grupos").refaz("".join(gs.map(func(g): return '<button data-grupo="%s" class="%s">%s</button>' % [g, "on" if g == grupo and busca == "" else "", g])))
	var b := semAcento(busca.strip_edges())
	var h := []
	var baus := Receitas.bausPerto()
	for i in receitas.size():
		var r: Dictionary = receitas[i]
		if not Receitas.pode(r) or r.get("oculta") and not Receitas.temTudo(r.usa, baus): continue
		if not (semAcento(itens[r.k].n).contains(b) if b else r.grupo == grupo): continue
		h.append('<button class="rec" data-r="%d"><img src="%s" alt=""><span><strong>%s%s</strong><span class="usa">%s</span></span><i>Criar</i></button>' % [i, ico(r.k), itens[r.k].n, " <small>× %s</small>" % num(r.n) if r.n > 1 else "", usaHtml(r.usa)])
	var n := baus.size()
	var lista := S("#tela .receitas")
	var antes := ('<p class="dica estoque">Contando %d baú%s por perto.</p>' % [n, "s" if n > 1 else ""] if n else "") + ("" if h else '<p class="dica">Nenhuma receita com esse nome.</p>')
	var tudo := antes + "".join(h)
	if lista.fonte != tudo:
		_achados.erase(".rec")
		lista.html = antes
		_aos_poucos(lista, h, 6, 3, func():
			_achados.erase(".rec")
			if _guardados(".rec").size() == h.size(): lista.fonte = tudo # chegou inteira: serve para a próxima vez
			atualizarTela())
	atualizarTela()

static func acaoTela(a = null):
	match a:
		"fechar":
			fecharTela()
			travar()
		"diario", "mapa":
			fecharTela()
			abrirTela(a)
		"organizar": Receitas.organizarMochila()
		"arrumar": Receitas.arrumarBau()
		"pegar": Receitas.pegarTudo()
		"guardar": Receitas.guardarTudo()
		"filtro":
			soPosso = not soPosso
			Som.efeito("mover")
			atualizarTela()
static func _estoque() -> Dictionary: # quanto há de cada item, na mochila e nos baús por perto
	var d := {}
	for l in [J.j.inv] + Receitas.bausPerto(): for s in l: if s: d[s.k] = d.get(s.k, 0) + int(s.n)
	return d
static func _conta(e: Elem, ha: Dictionary) -> bool: # escreve quanto há de cada material; devolve se dá
	var ok := true
	var g = e.guarda # [elemento, item, quanto pede, onde escrever]
	if g == null:
		g = e.achar_todos("[data-k]").map(func(q): return [q, q.dado("k"), int(q.dado("q")), q.achar("b")])
		e.guarda = g
	for x in g:
		var q: Elem = x[0]
		var pede: int = x[2]
		var n: int = ha.get(x[1], 0)
		q.classe("falta", n < pede)
		if n < pede: ok = false
		x[3].texto = "%d/%d" % [mini(n, 999), pede]
	return ok
static func atualizarTela():
	if not J.tela or J.tela.t in SEM_ATUALIZAR or not J.j or _montando: return
	var j: Dictionary = J.j
	var t: String = J.tela.t
	for e: Elem in _guardados(".esp"):
		var l = e.dado("l")
		if l == null or not LISTAS.has(l): continue
		var i := int(e.dado("i"))
		var lista: Array = LISTAS[l].call()
		var r: Array = T.ROTULO[l] if l in ["veste", "mao2"] else T.ROTULO[t] if l == "cont" and t in ["forno", "ger"] else []
		pintarEspaco(e, lista[i] if i < lista.size() else null, r[i] if i < r.size() else "")
	pintarEspaco(S("#cursor"), J.cursor)
	var f := S("#tela .ficha")
	if f:
		var def := 0.0
		for v in j.veste: def += Itens.defesaDe(v)
		var m = Jogador_.mao()
		var it = null
		if m: it = Itens.ferramenta(j.mod, "esp") if m.k == "multi" else itens[m.k]
		var dano: float = (float(it.dano) if it and it.get("ferr") else 1.0) * (1 + Construir.bonus("forca", .06))
		var linha := func(n: String, v) -> String:
			var q: Array = T.ICO_FICHA.get(n, ["", ""])
			return '<span><i style="color:%s">%s</i>%s<b>%s</b></span>' % [q[1], q[0], n, v]
		_poe(f, '<span class="nivel" style="--v:%.2f">Nível %d<b>%d de %d XP</b></span>' % [float(j.xp) / Base.xpPara(j.nivel), j.nivel, floori(j.xp), Base.xpPara(j.nivel)] + linha.call("Vida", "%d/%d" % [ceili(j.vida), Base.vidaMax()]) + linha.call("Fome", "%d/20" % ceili(j.fome)) + linha.call("Proteção", "%d%%" % roundi(minf(.75, def * .055) * 100)) + linha.call("Dano", num(snappedf(dano, .1))) + linha.call("Vencidas", num(j.abates)) + linha.call("Talentos", "<mark>%d livre%s</mark>" % [j.pontos, "s" if j.pontos > 1 else ""] if j.pontos else "em dia"))
		S("#ocupado").texto = "%d de %d" % [j.inv.slice(BARRA).filter(func(s): return s != null).size(), ESPACOS - BARRA]
	var recs := _guardados(".rec")
	var tr := S("#tela .traje")
	if recs or tr:
		var ha := _estoque()
		for e: Elem in recs:
			var ok := _conta(e, ha)
			e.atributo("disabled", not ok)
			e.oculto = soPosso and not ok
		if tr:
			for e in tr.achar_todos(".obra, .modulo"):
				var ok := _conta(e, ha)
				var b := e.achar("button")
				if b: b.atributo("disabled", not ok or b.dado("preso") != null)
	var fi := S("#tela [data-acao=filtro]")
	if fi: fi.classe("on", soPosso)
	var sup := S("#tela .abas sup")
	if sup:
		sup.oculto = not j.pontos
		sup.texto = num(j.pontos)
	var pt := S("#tela .pontos")
	if pt: _poe(pt, "<b>%d</b>%s · cada nível dá 1" % [j.pontos, "ponto disponível" if j.pontos == 1 else "pontos disponíveis"])
	for e: Elem in _guardados(".cartao"):
		var k: String = e.dado("cartao")
		var n := Base.tal(k)
		var q: Dictionary = T.TAL[k]
		e.classe("ativo", n > 0)
		_poe(e.achar(".valor"), "%s<small>%s</small>" % [q.pct[n], q.extra[n]])
		var pips := e.achar_todos(".pips i")
		for i in pips.size(): pips[i].classe("on", i < n)
		var b := e.achar("button")
		b.atributo("disabled", not j.pontos or n >= 5)
		b.texto = "Nível máximo" if n >= 5 else "Melhorar para " + q.pct[n + 1]
	if t == "forno":
		if not J.cont.has(J.tela.k): return fecharTela()
		atualizarForno()
	elif t == "ger": atualizarGerador()
	elif t == "bau" and not J.cont.has(J.tela.k): fecharTela()
static func fecharTela():
	Receitas.devolverCursor()
	J.tela = null
	if not pagina: return
	pagina.raiz.classe("emDialogo", false)
	if J.bau: J.bau.alvo = 0
	pagina.guardar(S("#tela"))
	S("#dica").oculto = true
	pintarEspaco(S("#cursor"), null)
	estado("jogo")

# ---------- cliques das telas ----------
static func _ouve() -> void:
	var t := S("#tela")
	pagina.ouvir(t, "mousedown", func(ev):
		var b: Elem = ev.alvo.perto(".esp")
		if not b or not b.dado("l") in MINHAS or J.tela.t in SEM_ATUALIZAR: return
		Receitas.clicarEspaco(b.dado("l"), int(b.dado("i")), ev.botao == 2, ev.shift)
		_dica(ev))
	pagina.ouvir(t, "click", _clique)
	pagina.ouvir(t, "input", func(ev):
		if ev.alvo.id != "nomeFogo": return
		var n: String = ev.alvo.valor.strip_edges()
		Corpo_.marcaDe(pos_de(J.tela.k)).nome = n if n else "Fogueira"
		J.mudou = true)
	pagina.ouvir(pagina.raiz, "mousemove", _dica)
	pagina.ouvir(S("#acordar"), "click", func(_ev):
		S("#abertura").oculto = true
		estado("jogo")
		travar())
	pagina.ouvir(S("#renascer"), "click", func(_ev): Jogador_.renascer())
static func _clique(ev: Dictionary) -> void:
	var a: Elem = ev.alvo
	var e := a.perto("[data-mini]")
	if e:
		var p: PackedStringArray = e.dado("mini").split(":")
		return ajustarMini(p[0], int(p[1]))
	e = a.perto("[data-poe]")
	if e:
		var p: PackedStringArray = e.dado("poe").split("|")
		return Receitas.porNoForno(int(p[0]), p[1])
	var cr := a.perto("[data-cor]")
	var ic := a.perto("[data-icone]")
	if cr or ic:
		var f: Dictionary = Corpo_.marcaDe(pos_de(J.tela.k))
		if cr: f.cor = int(cr.dado("cor"))
		else: f.icone = int(ic.dado("icone"))
		J.mudou = true
		Som.efeito("opcao")
		for b in todos("[data-cor]"): b.classe("on", int(b.dado("cor")) == f.cor)
		for b in todos("[data-icone]"): b.classe("on", int(b.dado("icone")) == f.icone)
		S("#tela .simbolos").est("color", T.CORES[f.cor])
		return
	e = a.perto("[data-foco]")
	if e:
		var p: PackedStringArray = e.dado("foco").split(",")
		J.tela.centro = [p[0].to_float(), p[1].to_float()]
		return desenharMapa()
	e = a.perto("[data-zoom]")
	if e:
		var z := int(e.dado("zoom"))
		if z: J.tela.zoom = clampi(J.tela.zoom + z, 0, 2)
		else: J.tela.centro = [J.j.p[0], J.j.p[2]]
		return desenharMapa()
	if a.perto("[data-refino]"):
		Receitas.melhorarRefinaria()
		return
	e = a.perto("[data-armadura]")
	if e:
		Receitas.blindar(int(e.dado("armadura")))
		return
	e = a.perto("[data-mod]")
	if e:
		Receitas.melhorar(e.dado("mod"))
		return
	if a.perto("[data-reparo]"):
		Receitas.reparar()
		return
	e = a.perto("[data-acao]")
	if e: return acaoTela(e.dado("acao"))
	e = a.perto("[data-aba]")
	if e: return trocarAba(e.dado("aba"))
	e = a.perto("[data-grupo]")
	if e:
		grupo = e.dado("grupo")
		busca = ""
		S("#busca").valor = ""
		pagina.retracar(S("#busca"))
		return listarReceitas()
	e = a.perto("[data-tal]")
	if e:
		Receitas.talento(e.dado("tal"))
		return
	e = a.perto(".rec")
	if e:
		Receitas.criar(int(e.dado("r")), ev.get("shift", false))
		if e.pag and J.tela and J.tela.t in ["bancada", "fab"]: # a piscada recomeça a cada clique
			e.classe("feito", false)
			pagina.atualizar()
			e.classe("feito", true)
		return
	if a.id == "tela": Receitas.largarCursor()
# O item preso ao mouse e a plaquinha do item embaixo dele.
static func _dica(ev: Dictionary) -> void:
	S("#cursor").est("transform", "translate(%.0fpx,%.0fpx)" % [ev.x - 24, ev.y - 24])
	var d := S("#dica")
	var b: Elem = ev.alvo.perto(".esp") if J.tela and ev.alvo and ev.alvo.pag else null
	var s = null
	if b and LISTAS.has(b.dado("l")):
		var l: Array = LISTAS[b.dado("l")].call()
		if int(b.dado("i")) < l.size(): s = l[int(b.dado("i"))]
	d.oculto = not s or J.cursor != null
	if not s or J.cursor: return
	var it: Dictionary = itens[s.k]
	var i := []
	if it.get("info"): i.append(it.info)
	if it.get("ferr"): i.append("Dano %s · velocidade %s" % [num(it.dano), num(it.vel)])
	if it.get("def"): i.append("Proteção %s%s" % [num(Itens.defesaDe(s)), " · Mk " + Itens.MK[s.mk] if s.get("mk") else ""])
	if it.get("come"): i.append("Fome +%s%s" % [num(it.come), " · vida +" + num(it.cura) if it.get("cura") else ""])
	if s.get("d"): i.append("Durabilidade %s/%s" % [num(s.d), num(it.dur)])
	if s.k == "multi": for m in Itens.MODULOS: i.append("%s Mk %s" % [Itens.MODULOS[m], Itens.MK[J.j.mod[m]]])
	_poe(d, "<strong>%s</strong>%s" % [it.n, "<br>".join(i)])
	d.est("transform", "translate(%.0fpx,%.0fpx)" % [minf(ev.x + 16, Css.vw - 230), minf(ev.y + 14, Css.vh - 90)])

# ---------- HUD ----------
# Um medidor cheio e parado some da tela; volta quando cai, sobe ou acaba de mudar.
static var _med := {}
static func recolher(e = null, v = null, cheio = null):
	var m: Dictionary = _med.get_or_add(e.id, {"v": null, "ate": 0.0})
	if m.v != null and m.v != v: m.ate = agora() + 2500
	m.v = v
	e.classe("oculto", cheio and agora() > m.ate)
static func teclas(t = null) -> String: return RegEx.create_from_string("\\((Tab|[A-Z])\\)").sub(t, "<kbd>$1</kbd>", true)
static func _barra(id: String, v: float, m: float) -> void:
	var e := S(id)
	e.est("--v", snappedf(trava(v / m), .001))
	e.achar("b").texto = "%d / %s" % [maxi(0, ceili(v)), num(m)]
static func hud():
	if not J.j or not pagina: return
	var j: Dictionary = J.j
	_barra("#vida", j.vida, Base.vidaMax())
	_barra("#fome", j.fome, 20)
	S("#vida").classe("mal", j.vida <= 6)
	S("#fome").classe("mal", j.fome <= 5)
	S("#ar").oculto = j.ar >= Base.arMax() - .1
	S("#ar").est("--v", snappedf(trava(j.ar / Base.arMax()), .001))
	recolher(S("#vida"), ceili(j.vida), j.vida >= Base.vidaMax())
	recolher(S("#fome"), ceili(j.fome), j.fome >= 20)
	recolher(S("#xp"), j.nivel * 1000 + floori(j.xp), true)
	var v := trava(float(j.bat) / T.BAT)
	var e := S("#jato")
	e.oculto = false
	recolher(e, "%.2f" % v, v >= .999 and not j.get("jato") and not Jogador_.noLaser())
	e.est("--v", snappedf(v, .001))
	e.classe("medio", v <= .6 and v > .3)
	e.classe("baixo", v <= .3)
	e.achar("b").texto = "Bateria %s: %d%%" % ["baixa" if v <= .3 else "média" if v <= .6 else "alta", floori(v * 100)]
	var z = J.lz
	e = S("#calor")
	e.oculto = not z or not Jogador_.noLaser() or z.calor < .01 and not z.travado
	if not e.oculto:
		e.classe("travado", z.travado > 0)
		e.classe("tentou", z.tentou)
		e.est("--v", snappedf(z.calor, .001))
		e.est("--p", snappedf(1 - z.travado / z.tot if z.travado else 0.0, .001))
	S("#xp").est("--v", snappedf(float(j.xp) / Base.xpPara(j.nivel), .001))
	S("#xp b").texto = num(j.nivel)
	var barra := S("#barra").criancas
	for i in barra.size():
		pintarEspaco(barra[i], j.inv[i])
		barra[i].classe("on", i == j.sel)
	pintarEspaco(S("#mao2"), j.mao2[0])
	S("#mao2").oculto = not j.mao2[0]
	S("#jatofx").classe("on", j.get("jato") and J.estado in ["jogo", "tela"])
	pagina.raiz.classe("vistaFrente", J.vista == 2)
	pagina.raiz.classe("sonho", J.dorme != null)
	S("#queima").oculto = not j.get("fogo")
	if not J.g or not J.g.has_method("coluna"): return
	var bio: int = J.g.coluna(floori(j.p[0]), floori(j.p[2])).bio
	var lugar: String = T.NOME_BIOMA[bio] if J.livre else "Subterrâneo"
	S("#lugar").texto = "Dia %d · %s" % [J.dia, lugar]
	S("#relogio").est("--t", snappedf(J.t, .001))
	S("#relogio").classe("noite", J.R.noite > .5)
	var tipo := "folha"
	if not J.livre: tipo = "gruta"
	elif bio in [3, 4]: tipo = "neve"
	elif J.clima and J.clima.get("i", 0) > .2: tipo = "areia" if bio == 2 else "chuva"
	elif bio in [2, 5]: tipo = "sol"
	var cl := S("#clima")
	if cl.dado("t") != tipo:
		cl.dado("t", tipo)
		cl.html = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">%s</svg>' % T.CLIMA_ICO[tipo]
	var co := S("#coords")
	co.oculto = not J.OP.mini
	if J.OP.mini:
		co.est("--t", "%dpx" % T.TAMANHOS[J.OP.miniTam])
		var bs := co.achar_todos("b")
		for i in 3: bs[i].texto = "%s: %d" % ["XYZ"[i], floori(j.p[i])]
		co.achar("i").texto = lugar
		co.achar("i").est("font-style", "normal")
	Passos.anda()
	S("#nome").texto = "%s · %d" % [J.alvoMob.d.n, ceili(J.alvoMob.vida)] if J.alvoMob else txt(Fazenda.textoAlvo())
	S("#info").oculto = not J.info
	var tam: Vector2i = alfa.tela.mundo.size if "tela" in alfa else Vector2i(Css.vw, Css.vh) # o tamanho em que a cena é desenhada
	if J.info: S("#info").texto = "%d qps · %d×%d · %d desenhos · %d mil triângulos\nx %.1f  y %.1f  z %.1f · %d chunks · %d criaturas\nsemente %d" % [Engine.get_frames_per_second(), tam.x, tam.y, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME) / 1000, j.p[0], j.p[1], j.p[2], J.m.c.size() if J.m and "c" in J.m else 0, J.mobs.size(), J.seed]
# A cada quadro: a força do estilingue e a cortina da carga. O resto da HUD anda em hud(), 12 vezes por segundo.
static func quadro() -> void:
	if not pagina: return
	_completa()
	if not J.j: CenaMenu.quadro()
	CenaMenu.anima()
	var fo := S("#forca")
	fo.oculto = not J.tiro
	if J.tiro:
		var f: float = Laco.tente(Jogador_, "forcaTiro")
		fo.est("--v", snappedf(f, .01))
		fo.classe("cheio", f >= 1)
	if Foto.ativo: Foto.imagem()
	if J.j and not J.pronto and not S("#carga").oculto: porCarga(clampf(float(J.cargaV) if J.cargaV else 0.0, 0, 1))
	if not J.pronto: J.quadrosProntos = 0 # também na viagem, que volta à carga sem passar por cobrirCarga
	if J.j and J.pronto and J.cheio:
		J.quadrosProntos += 1 # alguns quadros desenhados atrás da tela: shaders e sombras ficam prontos antes de ela sair
		if J.j.get("capPend"): cairCapsula() # tenta até haver chão carregado em volta
		if J.quadrosProntos == 4: ensaiar()
		if J.quadrosProntos == 12: abrirCortina()

# ---------- bússola ----------
# +x é o leste (onde o sol nasce), então o norte é -z. Ângulos em graus, no sentido horário.
static var marcas: Array[Elem] = []
static func volta(g: float) -> float: return fmod(fmod(g, 360) + 540, 360) - 180
static func _rumo(dx: float, dz: float, rumo: float) -> float: return volta(rad_to_deg(atan2(dx, -dz)) - rumo)
static func hostisPerto() -> Array:
	var j: Dictionary = J.j
	var rumo: float = -rad_to_deg(j.yaw)
	var l := []
	for m in J.mobs:
		if not m.d.get("mau") or m.get("oculto"): continue
		var dx: float = m.p[0] - j.p[0]
		var dy: float = m.p[1] - j.p[1]
		var dz: float = m.p[2] - j.p[2]
		var d := sqrt(dx * dx + dz * dz)
		if d < T.PERIGO and absf(dy) < 9: l.append({"d": d, "dy": dy, "r": _rumo(dx, dz, rumo)})
	l.sort_custom(func(a, b): return a.d < b.d)
	return l.slice(0, 4)
static func perigo():
	if not pagina: return
	var l: Array = hostisPerto() if J.j and J.estado == "jogo" and not J.criativo else []
	var a := S("#perigo")
	var b := S("#rumoMobs")
	while a.filhos.size() > l.size():
		a.filhos[-1].sair()
		b.filhos[-1].sair()
	while a.filhos.size() < l.size():
		a.juntar("<i></i>")
		b.juntar("<i></i>")
	for i in l.size():
		var h: Dictionary = l[i]
		a.filhos[i].est("transform", "rotate(%.1fdeg) translateY(-96px)" % h.r)
		a.filhos[i].est("opacity", "%.2f" % (1 - h.d / T.PERIGO * .55))
		b.filhos[i].est("left", "%.1f%%" % (50 + trava(h.r / 90, -.96, .96) * 50))
static func bussola():
	if not pagina: return
	var b := S("#bussola")
	b.oculto = not J.j or not J.OP.bussola
	if b.oculto: return
	var j: Dictionary = J.j
	var rumo: float = -rad_to_deg(j.yaw)
	for i in marcas.size():
		var r := volta(i * 15 - rumo)
		marcas[i].est("left", "%.2f%%" % (50 + r / 90 * 50) if absf(r) <= 95 else "-50%") # fora da faixa, o recorte esconde
	var fg := S("#rumoFogos")
	var marcadas: Array = j.fogueiras.duplicate()
	var fav = Mercado.favorito()
	if fav:
		var m: Dictionary = T.MERCADORES[fav.tipo]
		marcadas.append({"p": fav.p, "cor": -1, "icone": m.icone, "tom": m.cor, "nome": m.n})
	var sig := ",".join(marcadas.map(func(f): return "%s:%s" % [f.cor, f.icone]))
	if txt(fg.dado("s")) != sig:
		fg.dado("s", sig)
		fg.html = "".join(marcadas.map(func(f): return '<span style="color:%s">%s<b></b></span>' % [f.tom if f.get("tom") else T.CORES[f.cor], svgIcone(f.icone)]))
	# Só a fogueira mais à frente mostra nome e distância, para os textos não se atropelarem.
	var na_frente := -1
	var menor := 16.0
	var giro := []
	for i in marcadas.size():
		var g := _para(marcadas[i].p, rumo)
		if absf(g[0]) < menor:
			menor = absf(g[0])
			na_frente = i
		giro.append(g)
	for i in giro.size():
		var e := fg.filhos[i]
		e.est("left", "%.2f%%" % (50 + trava(giro[i][0] / 90, -.9, .9) * 50))
		e.filhos[-1].texto = "%s · %d m" % [marcadas[i].nome, roundi(giro[i][1])] if i == na_frente else ""
	b.classe("alta", marcadas.size() > 0 or j.get("cama") != null)
	var m := S("#rumoCama")
	m.oculto = j.get("cama") == null
	if m.oculto: return
	var g := _para(j.cama, rumo)
	m.est("left", "%.2f%%" % (50 + trava(g[0] / 90, -.82, .82) * 50))
	m.achar("span").texto = ("‹ " if g[0] < -74 else "") + "%d m" % roundi(g[1]) + (" ›" if g[0] > 74 else "")
static func _para(p, rumo: float) -> Array: # [giro até lá, distância]
	var dx: float = p[0] + .5 - J.j.p[0]
	var dz: float = p[2] + .5 - J.j.p[2]
	var d := sqrt(dx * dx + dz * dz)
	return [0.0 if d < 1.5 else _rumo(dx, dz, rumo), d]

# ---------- mapa e minimapa (o desenho está em cartografia.gd) ----------
static func amostrar(cx = null, cz = null): Cartografia.amostrar(cx, cz)
static func mapear(): Cartografia.mapear()
static func ladrilho(_k = null, v = null): return Cartografia.ladrilho(v)
static func terreno(c = null, ox = null, oz = null, escala = null, alcance = null): Cartografia.terreno(c, ox, oz, escala, alcance)
static func minimapa(): if pagina: Cartografia.minimapa()
static func desenharMapa(): Cartografia.desenharMapa()
static func ajustarMini(chave_ = null, valor = null):
	J.OP[chave_] = clampi(int(valor), 0, T.ZOOMS.size() - 1) if chave_ == "miniZoom" else int(valor)
	Salvar.gravar("opcoes", J.OP)
	Som.efeito("opcao")
	if J.tela and J.tela.t == "mapa": opcoesMini()
static func teclaMini(k: String) -> void:
	match k:
		"KeyN": ajustarMini("mini", 0 if J.OP.mini else 1)
		"Equal", "NumpadAdd": ajustarMini("miniZoom", J.OP.miniZoom + 1)
		_: ajustarMini("miniZoom", J.OP.miniZoom - 1)
static func opcoesMini():
	var linha := func(nome: String, k: String, l: Array) -> String: return "<span>%s</span><div>%s</div>" % [nome, "".join(l.map(func(q): return '<button data-mini="%s:%d" class="%s">%s</button>' % [k, q[0], "on" if int(J.OP[k]) == q[0] else "", q[1]]))]
	var z := int(J.OP.miniZoom)
	var n: int = T.ZOOMS.size()
	S("#tela .minicfg").html = linha.call("Mostrar", "mini", [[1, "Fixo na tela"], [0, "Escondido"]]) + '<span>Zoom</span><div><button data-mini="miniZoom:%d" %s>−</button><b>%d de %d</b><button data-mini="miniZoom:%d" %s>+</button></div>' % [z - 1, "" if z else "disabled", z + 1, n, z + 1, "" if z < n - 1 else "disabled"] + linha.call("Direção", "miniGira", [[1, "Gira comigo"], [0, "Norte fixo"]]) + linha.call("Formato", "miniForma", [[0, "Redondo"], [1, "Quadrado"]]) + linha.call("Tamanho", "miniTam", [[0, "P"], [1, "M"], [2, "G"]]) + linha.call("Bússola do topo", "bussola", [[1, "Ligada"], [0, "Desligada"]])
static func telaMapa():
	var j: Dictionary = J.j
	J.tela.zoom = 1
	J.tela.centro = [j.p[0], j.p[2]]
	var item := func(x: float, z: float, cor: String, icone: String, nome: String) -> String: return '<button data-foco="%f,%f" style="color:%s">%s<span>%s<small>%d m</small></span></button>' % [x, z, cor, icone, esc(nome), roundi(sqrt((x - j.p[0]) ** 2 + (z - j.p[2]) ** 2))]
	var l: String = item.call(j.p[0], j.p[2], "#fff", '<svg viewBox="0 0 24 24"><path d="M12 2l8 19-8-4-8 4z" fill="currentColor"/></svg>', "Você")
	if j.get("cama"): l += item.call(j.cama[0], j.cama[2], "#7ff0cf", svgIcone(1), "Cama") + txt(Oficios.botaoViagem(j.cama, 2))
	var postos = Mercado.meusPostos()
	for p in postos if postos else []:
		var m: Dictionary = T.MERCADORES[p.tipo]
		l += item.call(p.p[0], p.p[2], m.cor, svgIcone(m.icone), m.n + (" · amigo" if p.get("trocas", 0) >= T.AMIGO else "")) + txt(Mercado.botaoFavorito(Mercado.chavePosto(p)))
	for f in j.fogueiras: l += item.call(f.p[0], f.p[2], T.CORES[f.cor], svgIcone(f.icone), f.nome) + txt(Oficios.botaoViagem(f.p, 1))
	S("#tela").html = '<div class="painel mapa"><header class="topo-tela"><h2>Mapa</h2><span><kbd>M</kbd> fecha · norte para cima</span><button class="fechar" data-acao="fechar">✕</button></header><div class="quadro"><canvas id="cartografia" width="640" height="640"></canvas><div class="zoom"><button data-zoom="1">+</button><button data-zoom="-1">−</button><button data-zoom="0">Eu</button></div></div><section class="lado"><h3>Mapa no canto</h3><div class="minicfg"></div><p class="dica"><kbd>N</kbd> mostra ou esconde · <kbd>+</kbd> <kbd>−</kbd> zoom</p><h3>Marcações</h3><div class="marcas">' + l + '</div><p class="dica">' + txt(Oficios.dicaViagem()) + '</p><p class="dica">Acenda fogueiras para marcar lugares. Só aparece o que você já explorou.</p></section></div>'
	opcoesMini()
	desenharMapa()

# ---------- diário ----------
static func retrato(t = null, oculto = null) -> String: return "retrato:" + str(t) + ("?" if oculto else "")
static func registrar(t = null):
	var j: Dictionary = J.j
	if j.diario.has(t): return j.diario[t]
	var lugar: String = T.NOME_BIOMA[J.g.coluna(floori(j.p[0]), floori(j.p[2])).bio] if J.livre else "Subterrâneo"
	recado("Novo no diário: %s (tecla J)" % Dados.ler("MOB")[t].n)
	Som.efeito("diario")
	J.mudou = true
	j.diario[t] = {"dia": J.dia, "lugar": lugar, "vencidos": 0}
	return j.diario[t]
# Entra no diário o que chega a 9 blocos e não está atrás de parede.
static func observar():
	if not J.mobs or not J.m: return
	var o = Jogador_.olho()
	for m in J.mobs:
		if J.j.diario.has(m.t) or m.get("oculto"): continue
		var d := Vector3(m.p[0] - o[0], m.p[1] + m.h * .6 - o[1], m.p[2] - o[2])
		var n := d.length()
		if n > 9: continue
		var tapado := false
		var s := .4
		while s < n - .4 and not tapado:
			tapado = T.OPACO[J.m.pegar(floori(o[0] + d.x / n * s), floori(o[1] + d.y / n * s), floori(o[2] + d.z / n * s))] != 0
			s += .3
		if not tapado: registrar(m.t)
static func telaManual() -> String: return T.manual
static func telaDiario():
	var MOB: Dictionary = Dados.ler("MOB")
	var vistos := MOB.keys().filter(func(k): return J.j.diario.has(k)).size()
	var cartao := func(k: String) -> String:
		var m: Dictionary = MOB[k]
		var b: Array = T.BICHOS.get(k, ["", ""])
		if not J.j.diario.has(k): return '<article class="bicho oculto" data-bicho="%s"><img src="%s" alt=""><div><strong>???</strong><small>Ainda não encontrado</small></div><p>Onde procurar: %s.</p></article>' % [k, retrato(k, true), b[1].to_lower()]
		var d: Dictionary = J.j.diario[k]
		return '<article class="bicho" data-bicho="%s"><img src="%s" alt=""><div><strong>%s</strong><small>Visto no dia %s · %s</small><small>Vida %s%s · vencidos %s</small></div><p>%s <span style="color:var(--fraco)">%s.</span></p><div class="usa">%s</div></article>' % [k, retrato(k), m.n, num(d.dia), d.lugar, num(m.vida), " · dano " + num(m.dano) if m.get("dano") else "", num(d.vencidos), b[0], b[1], "".join(m.cai.map(func(c): return '<span><img src="%s" alt="">%s</span>' % [ico(c[0]), itens[c[0]].n]))]
	var bloco := func(titulo: String, mau: bool) -> Array: return ["<h3>%s</h3>" % titulo] + MOB.keys().filter(func(k): return (true if MOB[k].get("mau") else false) == mau).map(cartao)
	S("#tela").html = '<div class="painel diario"><header class="topo-tela"><h2>Diário</h2><span>%d de %d encontrados · <kbd>J</kbd> fecha</span><button class="fechar" data-acao="fechar">✕</button></header>' % [vistos, MOB.size()] + telaManual() + txt(Oficios.telaMissoes()) + "</div>"
	_aos_poucos(S("#tela .painel"), [txt(Fazenda.telaPlantio())] + bloco.call("Animais", false) + bloco.call("Criaturas do véu", true), 0, 3)

# ---------- menus (menus.gd) ----------
static func montarHistorico(): Menus.montarHistorico()
static func mostrar(id = null): Menus.mostrar(id)
static func listarMundos(): Menus.listarMundos()
static func opcoes(): Menus.opcoes()
static func aplicarOpcoes(): Menus.aplicarOpcoes()
static func pausar():
	if J.estado != "jogo": return
	estado("pausa")
	mostrar("pausa")
	Salvar.salvar()
static func menuInicial():
	var veu: bool = J.m != null and CenaMenu.segurarQuadro()
	J.id = null
	J.j = null
	J.tela = null
	pagina.raiz.classe("criativo", false)
	S("#carga").oculto = true
	S("#abertura").oculto = true
	estado("menu")
	mostrar("inicio")
	if "tela" in alfa: CenaMenu.abrirCena()
	if veu: CenaMenu.cobre()
# Com a abertura na frente, o cursor fica solto: quem prende é o botão dela.
static func entrarJogo(nome = null, morto = false, comAbertura = false):
	CenaMenu.fecharCena()
	pagina.raiz.classe("criativo", J.criativo)
	J.cursor = null
	J.pronto = false
	cobrirCarga()
	S("#carga p").texto = txt(nome)
	_med.clear()
	if morto:
		estado("morto")
		S("#morte p").texto = "Você tinha sido vencido. Seus itens ficaram no local, e o nível caiu pela metade."
	else:
		estado("jogo")
		if not comAbertura: travar()
static func abertura():
	S("#abertura").oculto = false
	estado("historia")
	pagina.focar(S("#acordar"))

# A cápsula em que o jogador caiu, alguns passos à frente de onde ele acorda.
static func cairCapsula():
	var j: Dictionary = J.j
	var x := floori(j.nasce[0] - sin(j.yaw) * 8)
	var z := floori(j.nasce[2] - cos(j.yaw) * 8)
	for a in range(-4, 5): for b in range(-4, 5): if not J.m.chunk((x + a) >> 4, (z + b) >> 4): return
	j.erase("capPend")
	var B: Dictionary = Dados.ler("B")
	var y := maxi(_chao(x, z), T.MAR)
	var grava := func(a: int, h: int, b: int, k: String): Blocar.por(x + a, y + h, z + b, B[k] if k else 0, false)
	# Cratera: clareira queimada ao redor, com pedaços do casco espalhados.
	for a in range(-4, 5):
		for b in range(-4, 5):
			var d := Vector2(a, b).length()
			if d > 4.3: continue
			for h in range(1, 8): grava.call(a, h, b, "")
			var s := Blocos.acaso(J.seed + 61, x + a, z + b)
			grava.call(a, 0, b, "casco" if d < 2 else "basalto" if s < .45 else "cascalho" if s < .75 else "barro")
			grava.call(a, -1, b, "rocha")
			if d > 2.6 and s > .9: grava.call(a, 1, b, "casco")
	# Frente aberta para quem acorda.
	var f := [int(signf(sin(j.yaw))), 0] if absf(sin(j.yaw)) > absf(cos(j.yaw)) else [0, int(signf(cos(j.yaw)))]
	for a in range(-1, 2):
		for b in range(-1, 2):
			if not a and not b:
				grava.call(0, 4, 0, "casco")
				grava.call(0, 5, 0, "casco_luz")
				continue
			var porta: bool = a == f[0] and b == f[1]
			var janela: bool = a == -f[0] and b == -f[1]
			for h in range(1, 4):
				if not porta or h == 3: grava.call(a, h, b, "vidro" if janela and h == 2 else "casco_luz" if not porta and h == 3 and a and b else "casco")
			if not (a and b): grava.call(a, 4, b, "casco")
	Blocar.por(x, y + 1, z, 0, false)
	for i in T.CAMA.size(): if T.CAMA[i][0] == f[0] and T.CAMA[i][1] == f[1]: grava.call(-f[0], 1, -f[1], T.BAU_LADOS[i])
	var slots := []
	slots.resize(24)
	slots[0] = Itens.novo("lanterna", 2)
	slots[1] = Itens.novo("carne_assada", 4)
	slots[2] = Itens.novo("tabua", 8)
	J.cont["%d,%d,%d" % [x - f[0], y + 1, z - f[1]]] = {"t": "bau", "slots": slots}
	# O console fica do lado de fora, ao lado da porta, à vista de quem acorda.
	grava.call(2 * f[0] - f[1], 1, 2 * f[1] + f[0], "fabricador")
	j.capsula = [x, y + 1, z]
	Salvar.salvar()
static func _chao(X: int, Z: int) -> int:
	var y: int = T.H - 2
	while y > 2:
		var id: int = J.m.pegar(X, y, Z)
		var b: Dictionary = blocos[id]
		if Blocos.SOLIDO[id] and not b.get("folha") and not b.get("tronco") and not b.k.contains("tronco"): break
		y -= 1
	return y

static func travar(): Entrada.prender(true)

# ---------- roda de módulos (segurar Tab) ----------
static func preso(m = null) -> bool: return m == "las" and Base.estagio() < 2
static func nomeModo(m = null) -> String: return Itens.MODULOS[m] if m else "Automático"
static func abrirRoda():
	if J.roda or not J.j.inv.slice(0, BARRA).any(func(s): return s and s.k == "multi"): return
	J.roda = {"x": 0.0, "y": 0.0, "i": maxi(0, T.RODA.find(J.j.get("fixo")))}
	J.rato = [false, false, false]
	var h := ""
	for i in T.RODA.size():
		var m = T.RODA[i]
		var a: float = i * TAU / T.RODA.size()
		h += '<div%s style="--x:%dpx;--y:%dpx"><strong>%s</strong><small>%s</small></div>' % [" data-preso" if preso(m) else "", roundi(sin(a) * 148), roundi(-cos(a) * 148), nomeModo(m), "Pede o reparo 2" if preso(m) else "Mk " + Itens.MK[J.j.mod[m]] if m else "pelo alvo"]
	S("#roda").html = h + "<p></p>"
	S("#roda").oculto = false
	marcarRoda()
static func marcarRoda():
	var l := S("#roda").achar_todos("div")
	for i in l.size(): l[i].classe("on", i == J.roda.i)
	S("#roda p").texto = nomeModo(T.RODA[J.roda.i])
static func moverRoda(dx = null, dy = null):
	var q: Dictionary = J.roda
	q.x += dx
	q.y += dy
	var d := Vector2(q.x, q.y).length()
	if d > 90:
		q.x *= 90 / d
		q.y *= 90 / d
	if d < 28: return
	var n: int = T.RODA.size()
	var i := posmod(roundi(atan2(q.x, -q.y) / (TAU / n)), n)
	if i != q.i:
		q.i = i
		Som.efeito("roda")
		marcarRoda()
static func fecharRoda(escolhe = null):
	if not J.roda: return
	var m = T.RODA[J.roda.i]
	J.roda = null
	S("#roda").oculto = true
	if not escolhe: return
	if preso(m): return recado("O laser é liberado no segundo reparo do fabricador")
	Som.efeito({"pic": "mPic", "mac": "mMac", "pa": "mPa", "esp": "mEsp", "enx": "mEnx", "las": "mLas"}[m] if m else "mAuto")
	J.j.usouRoda = true
	J.j.fixo = m
	for i in J.j.inv.size():
		if J.j.inv[i] and J.j.inv[i].k == "multi":
			J.j.sel = i
			break
	if m: J.modo = m
	J.modoAte = 0
	J.mudou = true
	recado("Multiferramenta: " + nomeModo(m))

# ---------- modo fotografia (src/foto.js) ----------
static func foto(): Foto.alternar()
static func fotoSegura() -> bool: return Foto.segura()
static func fotoEsconde() -> bool: return Foto.esconde()
