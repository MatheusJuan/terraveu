extends SceneTree
# As funções portadas, com o estado de prova do jogo, têm de montar a mesma tela: compara cada caixa e cada texto com o que o navegador mediu.
#   node godot/ferramentas/vez.mjs leve provas/tela_funcoes.gd [-- mochila bau ... tudo]
const PASTA := "res://gerado/provas/tela/"
const FOLGA := 1.6
class Gerador:
	func coluna(_x, _z): return {"bio": 0, "h": 40}
	func minasPerto(_x, _z): return []
class Mundo_:
	var c := {}
	func pegar(x, y, z): return Dados.ler("B").ger_carvite if [x, y, z] == [3, 45, 3] else 0
	func chunk(_x, _z): return null
var CENAS := {
	"mundos": func(): Menus.mostrar("mundos"), "opcoes": func(): Menus.mostrar("opcoes"), "atualizacoes": func(): Menus.mostrar("atualizacoes"), "novo": func(): Menus.mostrar("novo"),
	"hud": func():
		J.j.xp -= 1
		Tela_.hud()
		J.j.xp += 1 # acabou de mudar: a bolha do XP aparece por 2,5 s
		_hud(), "mochila": func(): Tela_.abrirTela("mochila"), "bancada": func(): Tela_.abrirTela("bancada", "9,1,1"), "bau": func(): Tela_.abrirTela("bau", "1,1,1"), "bau_grande": func(): Tela_.abrirTela("bau", "2,1,1"),
	"forno": func(): Tela_.abrirTela("forno", "3,1,1"), "refinador": func(): Tela_.abrirTela("forno", "4,1,1"), "fab": func(): Tela_.abrirTela("fab", "5,1,1"),
	"traje": func():
		Tela_.abrirTela("fab", "5,1,1")
		Tela_.aba("traje"),
	"talentos": func():
		Tela_.abrirTela("mochila")
		Tela_.aba("talentos"),
	"ger": func():
		J.cont["3,45,3"] = {"t": "ger", "slots": [Itens.novo("carvao", 4), Itens.novo("celula", 1).merged({"c": 30}, true)], "fogo": 7.4, "total": 20, "en": 63}
		Tela_.abrirTela("ger", "3,45,3"),
	"hud_luta": func():
		Tela_._med.clear() # sem a mudança de XP da cena anterior
		J.j.sel = 0
		J.j.fixo = "las"
		J.j.ar = 5
		J.j.vida = 4
		J.lz.merge({"calor": .62, "travado": .8, "tot": 2.0, "tentou": false}, true)
		var d: Dictionary = Dados.ler("MOB").espreita
		J.mobs = [{"t": "espreita", "d": d, "p": Vector3(6.5, 42, -3.5), "vida": 9, "h": 1.6, "l": .4}, {"t": "espreita", "d": d, "p": Vector3(-4.5, 43, 8.5), "vida": 9, "h": 1.6, "l": .4}]
		J.alvoMob = J.mobs[0]
		_hud(),
	"hud_chefe": func():
		Tela_._med.clear()
		var d: Dictionary = Dados.ler("MOB").guardiao
		J.mobs = [{"t": "guardiao", "d": d, "p": Vector3(6.5, 42, -3.5), "vida": d.vida * .4, "h": 3.0, "l": .8}]
		_hud()
		Oficios.chefe(),
	"hud_criativo": func():
		Tela_._med.clear()
		J.criativo = true
		Tela_.pagina.raiz.classe("criativo", true)
		_hud(),
	"fogueira": func():
		J.cont["30,60,-40"] = {"t": "forno", "fogueira": true, "slots": [null, Itens.novo("tabua", 3), Itens.novo("carne_assada", 1)], "fogo": 6.0, "total": 20.0, "prog": 0.0, "xp": 0}
		Tela_.abrirTela("forno", "30,60,-40"),
	"fab_refinar": func():
		J.cont["7,1,1"] = {"t": "forno", "fab": true, "slots": [Itens.novo("ferro_bruto", 4), Itens.novo("carvao", 3), null], "fogo": 5.0, "total": 20.0, "prog": 1.0, "xp": 0}
		Tela_.abrirTela("forno", "7,1,1"),
	"placa": func():
		J.cont["6,1,1"] = {"t": "placa", "texto": "Mina <norte>"}
		Tela_.abrirTela("placa", "6,1,1"),
	"dica_multi": func(): _dica(0, 500, 300), "dica_comida": func(): _dica(25, 1200, 700),
	"hud_recarga0": func(): _recarga(.1), "hud_recarga1": func(): _recarga(.35), "hud_recarga2": func(): _recarga(.65), "hud_recarga3": func(): _recarga(.95),
	"hud_dados": func(): # as linhas têm de ser as mesmas; qps, desenhos, triângulos e chunks são medidas de cada motor
		Tela_._med.clear()
		J.info = true
		_hud()
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PASTA + "hud_dados-1280.json"))
		var deles: String = RegEx.create_from_string("(?s)<div id=\"info\"[^>]*>(.*?)</div>").search(g.corpo).get_string(1)
		var meu := Tela_.S("#info").texto
		var igual := func(t: String) -> String: return RegEx.create_from_string("^\\d+ qps|\\d+×\\d+|\\d+ desenhos|\\d+ mil triângulos|\\d+ chunks").sub(t, "N", true)
		if igual.call(meu) != igual.call(deles): print("    dados técnicos: meu ", [meu], " jogo ", [deles])
		else: print("dados técnicos: mesmas linhas do jogo")
		Tela_.S("#info").texto = deles, # daqui em diante, a caixa com o mesmo texto
	"hud_tiro": func():
		Tela_._med.clear()
		J.j.sel = 4
		J.tiro = {"t": .5}
		_hud()
		Tela_.quadro(),
	"mapa": func(): Tela_.abrirTela("mapa"), "diario": func(): Tela_.abrirTela("diario"),
	"roda": func():
		_hud()
		Tela_.abrirRoda(),
	"pausa": func():
		Tela_.estado("pausa")
		Tela_.mostrar("pausa")}
func _recarga(v: float) -> void:
	Tela_._med.clear()
	(J as Script).set("recargaTot", .9)
	J.recarga = .9 * (1 - v)
	_hud()
	Tela_.mostrarRecarga()
func _dica(i: int, x: float, y: float) -> void:
	Tela_.abrirTela("mochila")
	Tela_.pagina.atualizar()
	Tela_.pagina.avisar("mousemove", Tela_.S("#tela .esp[data-l=inv][data-i=\"%d\"]" % i), {"x": x, "y": y, "dx": 0.0, "dy": 0.0, "botoes": 0, "shift": false})
func _hud() -> void:
	Tela_.estado("jogo")
	Tela_.hud()
	Tela_.bussola()
	Tela_.perigo()
	Tela_.minimapa()
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var args := Array(OS.get_cmdline_user_args())
	var detalha := args.has("tudo")
	args.erase("tudo")
	Salvar.pasta = "user://prova-funcoes" # nunca a pasta de quem joga
	Blocos.carregar()
	Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
	J.OP.merge({"mini": 1, "miniZoom": 2, "miniGira": 1, "miniForma": 0, "miniTam": 1, "guia": 1, "bussola": 1, "dist": 0, "qual": "media"}, true)
	var no := Node.new()
	root.add_child(no)
	Tela_.monta(no)
	J.OP.qual = "media"
	var p: Pagina = Tela_.pagina
	p.parado = true
	p.set_anchors_preset(Control.PRESET_TOP_LEFT)
	p.size = Vector2(1280, 720)
	var bons := 0
	var tot := 0
	for n in CENAS:
		if args and not n in args: continue
		var de_tela: bool = not n in ["mundos", "opcoes", "atualizacoes", "novo", "pausa", "roda", "hud", "hud_luta", "hud_tiro", "hud_chefe", "hud_criativo", "hud_recarga0", "hud_recarga1", "hud_recarga2", "hud_recarga3", "hud_dados"]
		for vez in 2 if de_tela else 1: # a segunda vez vem da gaveta, depois de mexer em tudo
			if vez: _bagunca()
			var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PASTA + n + "-1280.json"))
			_estado()
			if J.tela: Tela_.fecharTela()
			Tela_.fecharRoda(false)
			if n in ["mundos", "opcoes", "atualizacoes", "novo"]: Tela_.estado("menu")
			var t0 := Time.get_ticks_usec()
			CENAS[n].call()
			var mc := (Time.get_ticks_usec() - t0) / 1000.0
			t0 = Time.get_ticks_usec()
			p.atualizar()
			var ms := (Time.get_ticks_usec() - t0) / 1000.0
			# Só a parte que esta cena monta: a tela, o menu ou a HUD.
			var raiz: String = "#menu" if n in ["mundos", "opcoes", "atualizacoes", "novo", "pausa"] else "#roda" if n == "roda" else "#dica" if n.begins_with("dica") else "#hud" if n.begins_with("hud") else "#tela"
			var meu := []
			var o := p.retangulo(p.q(raiz)).position
			_mede(p.q(raiz), o - Vector2(p.q(raiz).x, p.q(raiz).y), meu)
			var deles := _parte(g.caixas, raiz)
			var ruins := []
			var i := 0
			for b in meu:
				var a = null
				var k := i
				while k < mini(i + 160, deles.size()):
					if deles[k][0] == b[0]:
						a = deles[k]
						break
					k += 1
				tot += 1
				if a == null:
					ruins.append("SOBRA %s" % [b])
					continue
				for x in range(i, k): if not deles[x][0].begins_with("\"") or true: if deles[x][3] > 0: ruins.append("FALTA %s" % [deles[x]])
				i = k + 1
				var d := 0.0
				for e in range(1, 5): d = maxf(d, absf(a[e] - b[e]))
				if d > FOLGA and a[3] > 0: ruins.append("%s  certo %s  meu %s" % [a[0], a.slice(1), b.slice(1).map(func(v): return snappedf(v, .1))])
				else: bons += 1
			print("%s%s: %d diferenças em %d (chamar %.0f ms, estilo %.0f, traçado %.0f, tudo %.0f)" % [n, " de novo" if vez else "", ruins.size(), meu.size(), mc, p.medido.get("estilo", 0) / 1000.0, p.medido.get("traca", 0) / 1000.0, ms])
			for r in ruins.slice(0, 40 if detalha else 5): print("    ", r)
	if not args or args.any(func(x): return x.contains("recarga")): # onde o arco aparece, e quanto dele
		_estado()
		(J as Script).set("recargaTot", .9)
		var errou := []
		for q in JSON.parse_string(FileAccess.get_file_as_string(PASTA + "recarga.json")):
			Tela_.estado(q[0] if q[0] in ["tela", "pausa", "morto"] else "jogo")
			J.criativo = q[0] == "criativo"
			p.raiz.classe("vistaFrente", q[0] == "vistaFrente")
			J.recarga = 0.0 if q[0] == "pronto" else .2997 if q[2] == "66.7%" else .45
			Tela_.mostrarRecarga()
			p.atualizar()
			var e := Tela_.S("#recarga")
			if Pagina._some(e) == q[1] or q[1] and str(e.linha.get("--p")) != q[2]: errou.append("%s: %s %s" % [q, not Pagina._some(e), e.linha.get("--p")])
		J.criativo = false
		p.raiz.classe("vistaFrente", false)
		print("recarga: ", "aparece e some como no jogo, em 8 casos" if errou.is_empty() else errou)
		if errou: tot += 1
	if not args: # as coordenadas mudam de largura andando, e cada uma continua numa linha
		var quebrou := []
		_estado()
		for x in [9, 91, 96, 100, -1204, 7]:
			J.j.p = Vector3(x, 100 if x > 90 else 42, -x * 3)
			_hud()
			p.atualizar()
			for b in p.todos("#coords b"):
				var t: Elem = b.filhos.filter(func(f): return f.tag == "#t")[0]
				if t.frags.size() != 1 or b.w + .1 < t.frags[0][3]: quebrou.append("%s em %d linhas" % [t.cru, t.frags.size()])
		print("coordenadas: ", "numa linha só" if quebrou.is_empty() else quebrou)
		if quebrou: tot += 1
	if not args: # cada ladrilho do mapa, ponto a ponto
		var iguais := 0
		var pontos := 0
		for q in JSON.parse_string(FileAccess.get_file_as_string(PASTA + "ladrilhos.json")):
			var b := Cartografia.ladrilho(q[0]).get_data()
			for i in 64:
				pontos += 1
				var d := 0
				for k in 4: d = maxi(d, absi(b[i * 4 + k] - int(q[1][i * 4 + k])))
				iguais += int(d <= 1)
		print("mapa: %d de %d pontos com a cor do jogo" % [iguais, pontos])
		if iguais != pontos: tot += 1
	print("%d de %d caixas iguais às do jogo" % [bons, tot])
	print("FALTAS: ", ", ".join(Falta.vistas.keys()))
	quit(0 if bons == tot else 1)
static func _bagunca() -> void:
	var p := Tela_.pagina
	Tela_.fecharTela()
	p.atualizar()
	J.j.vida = 3
	J.j.pontos = 0
	J.j.inv.reverse()
	Tela_.abrirTela("mochila")
	p.atualizar()
	p._cursor_em(p.q("#tela .esp"))
	Tela_.acaoTela("filtro")
	Tela_.busca = "pedra"
	Tela_.listarReceitas()
	p.atualizar()
	Tela_.aba("talentos")
	p.atualizar()
	Tela_.fecharTela()
	p.atualizar()
static func _estado() -> void:
	var e: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(PASTA + "estado.json")))
	J.m = Mundo_.new()
	J.g = Gerador.new()
	J.seed = e.seed
	J.j = e.j
	J.j.p = Vector3(e.j.p[0], e.j.p[1], e.j.p[2])
	J.cont = {}
	for q in e.cont: J.cont[q[0]] = q[1]
	J.dia = e.dia
	J.t = e.t
	J.clima = {"i": 0}
	J.livre = true
	J.mobs = []
	J.alvoMob = null
	J.tiro = null
	J.recarga = 0.0
	J.info = false
	Tela_.S("#info").oculto = true
	Tela_.S("#recarga").oculto = true
	J.criativo = false
	Tela_.pagina.raiz.classe("criativo", false)
	Tela_.S("#chefe").oculto = true
	Tela_.S("#dica").oculto = true
	J.lz = Base.novaArma()
	Salvar.gravar("mundos", [{"id": "a", "nome": "Mundo novo", "dia": 3, "nivel": 4, "dif": 1, "em": 1766500000000}, {"id": "b", "nome": "Vale das <luzes>", "dia": 12, "nivel": 0, "criativo": true, "dif": 0, "em": 1766000000000}])
func _parte(l: Array, raiz: String) -> Array:
	var i := 0
	while i < l.size() and not l[i][0].contains(raiz): i += 1
	var f := i + 1
	while f < l.size() and not (l[f][0].begins_with("div#") and l[f][0].get_slice(".", 0) in ["div#hud", "div#tela", "div#menu", "div#morte", "div#sono", "div#carga", "div#abertura", "div#dica", "div#cursor"]): f += 1
	return l.slice(i, f)
func _mede(e: Elem, o: Vector2, l: Array) -> void:
	if Tracado.some(e) or e.pseudo or e.linha.get("left") == "-50%": return # marca da bússola fora da faixa: lá é display:none, aqui o recorte esconde
	o += Vector2(e.x, e.y)
	l.append([e.tag + ("#" + e.id if e.id else "") + "".join(e.classes.keys().map(func(c): return "." + c)), o.x, o.y, e.w, e.h])
	if Tracado.disp(e) == "contents": l[-1] = [l[-1][0], 0, 0, 0, 0]
	if e.tag == "svg": return
	o.y -= e.rola
	for f in e.filhos:
		if f.tag != "#t": _mede(f, o, l)
		elif f.cru.strip_edges() != "" and f.frags:
			var a := INF
			var b := INF
			var c := -INF
			var d := -INF
			var al := Letra.altura(Tracado.fs(e))
			for g in f.frags:
				a = minf(a, g[1])
				b = minf(b, g[2] - al.x)
				c = maxf(c, g[1] + g[3])
				d = maxf(d, g[2] + al.y)
			if f.cru.ends_with(" ") and e.filhos[-1] != f and not f.solto and (e.filhos[e.filhos.find(f) + 1].tag == "#t" or e.filhos[e.filhos.find(f) + 1].y < d): c += Tracado.espaco(e) # o espaço antes do vizinho, se ele não desceu de linha
			l.append(["\"" + f.cru.strip_edges().left(40), o.x + f.x + a, o.y + f.y + b, c - a, d - b])
