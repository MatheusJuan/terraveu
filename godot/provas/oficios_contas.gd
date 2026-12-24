extends SceneTree
# Segue o roteiro de godot/oficios/gabarito.mjs e compara, passo a passo, o que cada função devolve e como o estado fica.
#   node godot/oficios/gabarito.mjs && node godot/ferramentas/vez.mjs leve provas/oficios_contas.gd [-- parte do nome da cena]
const PASTA := "res://gerado/provas/oficios/"
const L := 36864
var G: Dictionary
var bytes: PackedByteArray
var ruins := 0
var daCena := 0
var contas := 0
var maior := 0.0
var ondeEsta := {}

class Gerador:
	var postos: Array
	func coluna(x: int, z: int) -> Dictionary: return {"bio": posmod(floori(x / 40.0) + 3 * floori(z / 40.0), 9), "h": Dados.ler("MAR") + posmod(x, 5), "brasa": posmod(x, 7) == 0}
	func sumidouro(_x, _z): return null
	func estruturasPerto(_x, _z) -> Array: return postos
	func cavernasPerto(_x, _z) -> Array: return []

# O sorteio de Base passa a ser o do roteiro.
func dubles() -> void:
	var b: GDScript = load("res://base/base.gd")
	b.source_code = b.source_code.replace("randf()", "_r.call()") + "\nstatic var _r := Callable()\n"
	b.reload(true)
func sorteia(n: int) -> void:
	VidaFora.azar = Itens.sorteio(n)
	load("res://base/base.gd").set("_r", VidaFora.azar)

func _initialize() -> void:
	G = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(PASTA + "contas.json")))
	bytes = FileAccess.get_file_as_bytes(PASTA + "mundo.bin")
	Blocos.carregar()
	if not Texturas.info: Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json")) # a cor dos estilhaços
	Partes.carregar()
	dubles()
	Salvar.pasta = "user://prova-oficios" # nunca nas opções nem nos mundos de quem joga
	J.OP.merge({"qual": "media"}, true)
	await process_frame
	var no := Node.new()
	root.add_child(no)
	Tela_.monta(no)
	Tela_.pagina.parado = true
	J.OP.merge({"velCorre": 1, "velVoo": 1}, true) # a rodada anterior deixou as dela gravadas
	for q in [Oficios, Fazenda, Mercado]:
		for m in q.get_script_method_list(): ondeEsta[m.name] = q
	var so := " ".join(OS.get_cmdline_user_args())
	var cenasRuins := 0
	for c in G.cenas:
		if so and not c.nome.contains(so): continue
		daCena = 0
		cena(c)
		if daCena: cenasRuins += 1
	if not so:
		catalogo()
		construtor()
		await placa()
		chefe()
		await personagem()
		desenho()
	print("%d cenas, %d com diferença; %d comparações, %d diferenças, maior desvio aceito %.6f" % [G.cenas.size(), cenasRuins, contas, ruins, maior])
	print("oficios: ", "TUDO IGUAL" if not ruins else "HÁ DIFERENÇAS")
	Partes.soltar()
	load("res://base/base.gd").set("_r", Callable())
	Fecho.soltar()
	quit(1 if ruins else 0)

func erro(onde: String, a, b) -> void:
	ruins += 1
	daCena += 1
	if daCena <= 4: print("  ", onde, ": aqui ", str(a).left(230), " | no jogo ", str(b).left(230))
func num(v) -> bool: return v is float or v is int or v is bool
# a: daqui; b: do original.
func igual(onde: String, a, b, tol := 2e-3) -> void:
	contas += 1
	if num(a) and num(b):
		var d := absf(float(a) - float(b))
		if d > tol: erro(onde, a, b)
		else: maior = maxf(maior, d)
	elif a is Array and b is Array:
		if a.size() != b.size(): erro(onde + " (tamanho)", a, b)
		else:
			for i in a.size(): igual("%s[%d]" % [onde, i], a[i], b[i], tol)
	elif a is Dictionary and b is Dictionary:
		for k in b: igual("%s.%s" % [onde, k], a.get(k, a.get(int(k)) if str(k).is_valid_int() else null), b[k], tol)
		if a.size() > b.size(): erro(onde + " (a mais)", a, b)
	elif a is Vector3 or a is Vector3i: igual(onde, [a.x, a.y, a.z], b, tol)
	elif a is String and b is String and b.begins_with("<"): arvore(onde, Elem.ler(a), Elem.ler(b))
	elif typeof(a) != typeof(b) or a != b: erro(onde, a, b)
# HTML comparado como árvore. Não contam: o espaço entre etiquetas, o endereço das imagens, o número das respostas e a fala, que é escrita aos poucos.
func ramos(l: Array) -> Array: return l.filter(func(e): return not e.pseudo and (e.tag != "#t" or e.cru.strip_edges() != ""))
func arvore(onde: String, a: Array, b: Array) -> void:
	a = ramos(a)
	b = ramos(b)
	contas += 1
	if a.size() != b.size(): return erro(onde + " (quantos)", a.map(func(e): return e.tag + e.cru), b.map(func(e): return e.tag + e.cru))
	for i in a.size():
		var x: Elem = a[i]
		var y: Elem = b[i]
		var qual := "%s > %s%d" % [onde, y.tag, i]
		contas += 1
		if x.tag != y.tag or x.id != y.id or x.cru.strip_edges() != y.cru.strip_edges() or x.linha != y.linha: return erro(qual, [x.tag, x.id, x.cru, x.linha], [y.tag, y.id, y.cru, y.linha])
		var c: Array = [x, y].map(func(e):
			var k: Array = e.classes.keys()
			k.sort()
			return k)
		if c[0] != c[1]: return erro(qual + " classes", c[0], c[1])
		for k in y.atr: if k != "src" and str(x.atr.get(k)) != str(y.atr[k]): return erro(qual + " " + k, x.atr.get(k), y.atr[k])
		for k in x.atr: if not y.atr.has(k): return erro(qual + " a mais", k, x.atr[k])
		if x.tem("fala") or x.tag == "kbd" and x.pai and x.pai.tem("opcao"): continue
		arvore(qual, x.filhos, y.filhos)

func estado() -> Dictionary:
	var j: Dictionary = J.j
	var pesca = null
	if J.pesca:
		var g = J.pesca.get("jogo")
		pesca = {"p": J.pesca.p, "t": J.pesca.t, "janela": J.pesca.janela, "e": J.pesca.e.nome if J.pesca.get("e") else null, "jogo": ["tipo", "zona", "vz", "f", "alvo", "troca", "prog", "dentro", "total"].map(func(k): return g[k]) if g else null}
	return {
		"p": j.p, "v": j.v, "yaw": j.yaw, "pit": j.pit, "pico": j.pico, "golpe": J.golpe, "stats": j.stats if j.get("stats") else {}, "inv": j.inv.map(func(s): return [s.k, s.n, s.get("d")] if s else null), "pontos": j.pontos, "xp": j.xp, "nivel": j.nivel, "sel": j.sel, "barco": j.get("barco"), "ar": j.ar, "feitas": [j.missoes.keys() if j.get("missoes") else [], j.metas.keys() if j.get("metas") else []],
		"solto": J.solto.map(func(o): return [o.s.k, o.s.n, o.p.x, o.p.y, o.p.z]), "cresce": J.cresce, "plantas": J.plantas, "solo": J.solo, "clima": [J.clima.chove, J.clima.i, J.clima.n, J.clima.t], "cont": J.cont, "ed": J.ed,
		"pesca": pesca, "peixes": J.peixes.map(func(f): return [f.p.x, f.p.y, f.p.z, f.yaw, f.fase, f.tam, f.vira, f.e.nome]), "barcos": J.barcos.map(func(b): return [b.p.x, b.p.y, b.p.z, b.yaw, b.v]),
		"mobs": J.mobs.map(func(m): return [m.t, m.p.x, m.p.y, m.p.z, m.l, m.h, m.vida, true if m.get("manso") else false] + ["amor", "cria", "pelado", "filhote"].map(func(k): return m[k] if m.get(k) != null and m[k] > 0 else 0)), "rebanho": J.rebanho.map(func(m): return [m.t, m.p[0], m.p[1], m.p[2]]),
		"postos": j.postos if j.get("postos") else [], "fav": j.get("postoFav"), "trocas": j.get("trocas"), "tela": ["t", "k", "lista", "pagina", "confianca", "ola", "dica", "falou", "aba"].map(func(k): return J.tela.get(k)) if J.tela else null, "dito": J.tela.get("dito") if J.tela else null, "t": J.t, "estado": J.estado, "chegada": J.chegada, "recado": Tela_.S("#recado").texto, "html": Tela_.S("#tela").filhos if J.tela else []}
# O mesmo formato em que o gabarito guarda o que cada função devolve.
func feitio(f: String, v):
	match f:
		"mercadorNaMira", "postoDe", "favorito": return v.tipo if v else null
		"fogoPerto", "especiePara": return v.nome if v else null
		"tempoEm": return v if v else null
	return null if v is Dictionary else v

func lugar(ini: Dictionary) -> void:
	var m := Mundo.new()
	J.m = m
	for n in G.ordem.size():
		var q: PackedStringArray = G.ordem[n].split(",")
		var c := Mundo.Chunk.new()
		c.cx = int(q[0])
		c.cz = int(q[1])
		c.topo = Dados.ler("MAR") + 7
		c.b = bytes.slice(n * L, n * L + L)
		for k in 3:
			var l := PackedByteArray()
			l.resize(L)
			c.l.append(l)
		m.c[Vector2i(c.cx, c.cz)] = c
	J.g = Gerador.new()
	J.g.postos = G.postos
	J.j = Base.novoJogador(ini.get("p", [.5, Dados.ler("MAR") + 1, .5]))
	J.criativo = ini.get("criativo", false)
	J.t = .2
	J.dia = 1
	J.livre = true
	J.estado = "jogo"
	J.pronto = true
	J.golpe = 0.0
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 400.0}
	J.tecla = {}
	J.rato = [false, false, false]
	for k in ["relFogo", "relPlantio", "relRemo"]: Salvar._J.set(k, 0.0)
	for k in ["alvo", "alvoMob", "tela", "pesca", "chegada", "cursor", "bau", "lista"]: Salvar._J.set(k, null)
	for k in ["mobs", "solto", "barcos", "rebanho", "peixes"]: Salvar._J.set(k, [])
	for k in ["cont", "ed", "cresce", "plantas", "solo", "fluxo", "fluxoLava"]: Salvar._J.set(k, {})
	Mercado._noPosto = {}
	Tela_.S("#recado").texto = ""
	Tela_.S("#tela").html = ""
	Tela_.estado("jogo")
	sorteia(7)

func escreve(onde: String, v) -> void:
	var q := onde.split(".")
	if q.size() == 1: Salvar._J.set(q[0], v)
	else:
		var o = Salvar._J.get(q[0])
		for i in range(1, q.size() - 1): o = o[int(q[i])] if o is Array else o[q[i]]
		o[q[-1]] = Vector3(v[0], v[1], v[2]) if q[-1] == "p" else v

func cena(c: Dictionary) -> void:
	lugar(c.ini)
	var quer := {}
	for n in c.passos.size():
		var f: String = c.passos[n][0]
		var a: Array = c.passos[n][1].duplicate(true) if c.passos[n].size() > 1 else []
		var volta = null
		match f:
			"sorte": sorteia(a[0])
			"mao": J.j.inv[J.j.sel] = Itens.novo(a[0], a[1] if a.size() > 1 else 1) if a[0] else null
			"alvo": J.alvo = {"x": a[0], "y": a[1], "z": a[2], "id": J.m.pegar(a[0], a[1], a[2]), "n": a[3] if a.size() > 3 else [0, 1, 0], "t": 2.0}
			"mob": Vida.criarMob(a[0], Vector3(a[1][0], a[1][1], a[1][2]))
			"abrir": Tela_.abrirTela(a[0])
			"bloco": Blocar.por(a[0], a[1], a[2], Fazenda.B(a[3]))
			"fogueira":
				Blocar.por(a[0][0], a[0][1], a[0][2], Fazenda.B("fogueira"))
				J.j.fogueiras.append({"p": a[0], "nome": a[1], "cor": 0, "icone": 0})
			"clique": volta = clica(a[0])
			"texto": # o original roda um trecho; aqui, o clique que leva ao mesmo lugar
				if a[1] != "fim":
					clica('[data-vista="%s"]' % (a[1] if a[1] in ["mov", "clima"] else "itens"))
					if not a[1] in ["mov", "clima"]: clica('[data-cat="%s"]' % a[1])
					volta = [Oficios.htmlCorpo(), Oficios.htmlPecas() if not a[1] in ["mov", "clima"] else "", Oficios.htmlVagas()]
				else:
					Oficios.vistaCri = "itens"
					Oficios.catAtual = "Blocos"
			"pescador":
				for q in a[0]:
					if not J.pesca: break
					var g: Dictionary = J.pesca.jogo
					if q % a[1] == 0: J.rato[2] = g.f > g.zona + .14
					Oficios.linha(1 / 64.0)
			_:
				if f.begins_with("="): escreve(f.substr(1), a[0])
				else:
					a = a.map(func(x): return J.mobs[int(x.substr(4))] if x is String and x.begins_with("@mob") else x)
					for q in c.passos[n][2] if c.passos[n].size() > 2 else 1: volta = ondeEsta[f].callv(f, a)
					volta = feitio(f, volta)
		var foto: Dictionary = c.fotos[n]
		var onde := "%s, passo %d (%s)" % [c.nome, n, f]
		if foto.volta != null or volta != null: igual(onde + " devolve", volta, foto.volta)
		quer.merge(foto.muda, true)
		var tem := estado()
		for k in quer:
			if k == "html" and J.tela and J.tela.t == "criativo": continue # comparado nos passos "texto"
			if k == "html": arvore(onde + ", tela", tem.html, Elem.ler(quer.html))
			else: igual("%s, %s" % [onde, k], tem[k], quer[k])
		if daCena: # o resto da cena só repetiria o mesmo erro
			return

# Um clique de verdade, pelo caminho do mouse. Devolve null, ou o que faltou.
func clica(onde: String):
	var e := Tela_.S("#tela").achar(onde)
	if not e: return "não achei " + onde
	Tela_.pagina.clicar(e, {"shift": false})
	return null

func catalogo() -> void:
	for q in G.catalogo:
		Oficios.catAtual = q[0]
		Oficios.catBusca = q[1]
		daCena = 0
		igual("catálogo %s '%s'" % [q[0], q[1]], Elem.ler(Oficios.htmlPecas()).filter(func(e): return e.tag == "button").map(func(e): return e.dado("dar")), q[2])

# Os cliques e o arrasto do construtor, contra o que os ouvintes de src/vida.js fazem.
func construtor() -> void:
	daCena = 0
	lugar({"criativo": true})
	Tela_.abrirTela("criativo")
	var c: Dictionary = J.clima
	var barra := func() -> Array: return J.j.inv.slice(0, 9).map(func(s): return [s.k, s.n] if s else null)
	clica('[data-quantos="10"]')
	clica('[data-dar="rocha"]')
	igual("dar 10 de rocha", [barra.call()[1], J.j.sel], [["rocha", 10], 1])
	Tela_.pagina.clicar(Tela_.S("#tela").achar('[data-dar="vidro"]'), {"shift": true})
	igual("Shift pega a pilha", barra.call()[2], ["vidro", Itens.itens.vidro.max])
	clica('[data-vaga="0"]')
	igual("escolher a vaga", J.j.sel, 0)
	clica("[data-limpar]")
	igual("esvaziar", barra.call()[0], null)
	Tela_.pagina.clicar(Tela_.S("#tela").achar('[data-vaga="2"]'), {"shift": true})
	igual("Shift remove da barra", barra.call()[2], null)
	var arrasta := func(de: String, ate: String) -> void:
		var p := Tela_.pagina
		var t := Tela_.S("#tela")
		p.avisar("mousedown", t.achar(de), {"botao": 0, "shift": false, "x": 0.0, "y": 0.0})
		p.avisar("mousemove", t, {"x": 30.0, "y": 0.0})
		p.avisar("mouseup", t.achar(ate) if ate else t, {"botao": 0, "x": 30.0, "y": 0.0})
		p.clicar(t) # o clique que o navegador manda junto
	arrasta.call('[data-dar="tijolo"]', '[data-vaga="4"]')
	igual("arrastar do catálogo", [barra.call()[4], J.j.sel], [["tijolo", 10], 4])
	Oficios.semClique = false
	arrasta.call('[data-vaga="4"]', '[data-vaga="1"]')
	igual("trocar de lugar", [barra.call()[1], barra.call()[4]], [["tijolo", 10], ["rocha", 10]])
	Oficios.semClique = false
	arrasta.call('[data-vaga="4"]', "")
	igual("tirar arrastando para fora", barra.call()[4], null)
	Oficios.semClique = false
	clica('[data-vista="mov"]')
	Tela_.pagina.por_faixa(Tela_.S('#tela [data-cri="velVoo"]'), 2.25)
	igual("velocidade do voo", [J.OP.velVoo, Tela_.S('#tela [data-cri="velVoo"]').pai.achar("b").texto], [2.25, "2,25×"])
	clica('[data-vista="clima"]')
	Clima.dono = PackedInt32Array([3, 4])
	for q in [["hora", ".62"], ["ritmo", "20"], ["forca", "3"], ["queda", "neve"], ["fixo", "1"]]: clica('[data-%s="%s"]' % [q[0], "0.62" if q[0] == "hora" else q[1]])
	igual("clima escolhido", [J.t, c.ritmo, c.chove, c.n, c.t, c.tipo, c.fixo, Clima.dono[0], Tela_.S('#tela [data-queda="neve"]').tem("on"), Tela_.S('#tela [data-queda=""]').tem("on")], [.62, 20, true, 3, 600, "neve", true, 1 << 30, true, false])
	Tela_.pagina.por_faixa(Tela_.S('#tela [data-cri="relogio"]'), .25)
	igual("relógio", [J.t, Tela_.S('#tela [data-cri="relogio"]').pai.achar("b").texto], [.25, "12:00"])
	clica('[data-forca="0"]')
	igual("limpar o tempo", c.chove, false)
	Oficios.vistaCri = "itens"
	Oficios.quantos = 1
	Tela_.fecharTela()
	# Viajar pede dois cliques, e o favorito alterna no mapa.
	lugar({})
	for q in [[-3, 37, 3], [-29, 37, 12]]: J.j.fogueiras.append({"p": q, "nome": "F", "cor": 0, "icone": 0})
	J.j.pontos = 3
	Tela_.S("#tela").html = Oficios.botaoViagem([-29, 37, 12], 2)
	clica("[data-viajar]")
	igual("primeiro clique só pergunta", [Tela_.S("#tela [data-viajar]").texto, J.j.pontos], ["Confirmar viagem", 3])
	clica("[data-viajar]")
	igual("segundo clique viaja", [J.j.pontos, J.chegada, J.pronto], [1, [-29, 37, 12], false])

# A tela Personagem: a prévia contra o original, os cliques, salvar, restaurar e voltar sem salvar.
func personagem() -> void:
	daCena = 0
	lugar({})
	J.j = null
	Tela_.estado("menu")
	Partes.carregar()
	var cam := Camera3D.new()
	root.add_child(cam)
	cam.rotation_order = EULER_ORDER_YXZ
	cam.position = Vector3(3, 51.6, 4)
	cam.rotation = Vector3(-.1, .4, 0)
	Partes.cam = cam
	Css.vw = 1280.0
	Css.vh = 720.0
	var P := Personagem.PREVIA
	for c in JSON.parse_string(FileAccess.get_file_as_string(PASTA + "corpo.json")).previas:
		J.OP.pessoa = c.pessoa
		cam.fov = 74
		P.merge({"a": 0.0, "zoom": 0.0, "campo": 0.0, "posto": 0.0}, true)
		Personagem.PARADA.erase("_e")
		Tela_.mostrar("personagem")
		for i in 3: await process_frame
		var onde := Tela_.pagina.retangulo(Tela_.S("#girar"))
		igual("lugar da prévia", [onde.position.x, onde.position.y, onde.end.x, onde.end.y], [576.8, 0, 1280, 720])
		var esperados := {}
		for q in c.quadros: esperados[int(q[0])] = q
		var t := 2.0
		for i in 40:
			t += .025
			if i == 15 and c.muda: Personagem.trajar(c.muda)
			if i == 25:
				P.solta = false
				Personagem.girar(PI / 12)
			Partes.anota = []
			Personagem.desenharPrevia(t, .025)
			if not esperados.has(i): continue
			var q: Array = esperados[i]
			igual("prévia, quadro %d" % i, [cam.fov, P.a, Partes.anota.size()], [q[1], q[2], q[3].size()])
			for n in mini(Partes.anota.size(), q[3].size()):
				var a: Array = Partes.anota[n]
				var m: Transform3D = a[1]
				igual("prévia, quadro %d, %s" % [i, q[3][n][0]], [a[0], [m.basis.x.x, m.basis.x.y, m.basis.x.z, m.basis.y.x, m.basis.y.y, m.basis.y.z, m.basis.z.x, m.basis.z.y, m.basis.z.z, m.origin.x, m.origin.y, m.origin.z], a[2], a[3]], [q[3][n][0], q[3][n][1], q[3][n][2], q[3][n][3]])
		igual("rascunho", Personagem.rascunho, c.rascunho)
		Tela_.mostrar("inicio")
		for i in 80: Personagem.desenharPrevia(t, .025)
		igual("campo de visão devolvido", [cam.fov, Personagem.rascunho], [c.fim, null])
	Partes.anota = null
	var A := func(s: String) -> Elem: return Tela_.S("#personagem").achar(s)
	J.OP.erase("pessoa")
	Tela_.mostrar("personagem")
	var pad := Gente.aparenciaValida()
	igual("abre no padrão", [Personagem.rascunho, A.call('[value="Cápsula 07"]').marcado, A.call('[value="curto"]').marcado], [pad, true, true])
	Tela_.pagina.clicar(A.call('[value="Campina"]'))
	Tela_.pagina.clicar(A.call('[value="moicano"]'))
	igual("escolhe traje e corte", [Personagem.rascunho.escuro, Personagem.rascunho.corte, A.call('[value="Cápsula 07"]').marcado, A.call('[name="claro"]').valor], ["#2f5246", "moicano", false, "#ece4cf"])
	Tela_.pagina.clicar(A.call('[data-ir="inicio"]'))
	igual("voltar descarta", [J.OP.get("pessoa"), Personagem.rascunho, Tela_.S("#personagem").oculto], [null, null, true])
	Tela_.mostrar("personagem")
	Tela_.pagina.clicar(A.call('[value="moicano"]'))
	var cor: Elem = A.call('[name="acento"]')
	cor.valor = "#123456"
	Tela_.pagina.avisar("input", cor)
	Tela_.pagina.clicar(A.call('[data-pessoa="salvar"]'))
	var quer := pad.merged({"corte": "moicano", "acento": "#123456"}, true)
	igual("salvar", [J.OP.pessoa, Gente.minha, Salvar.ler("opcoes").pessoa, Tela_.S("#personagem").oculto], [quer, quer, quer, true])
	Gente.minha = {}
	Gente.usarAparencia(J.OP.get("pessoa"))
	Tela_.mostrar("personagem")
	igual("reabre com a gravada", Personagem.rascunho, quer)
	Tela_.pagina.clicar(A.call('[data-pessoa="padrao"]'))
	igual("restaurar padrão", Personagem.rascunho, pad)
	Tela_.mostrar("inicio")
	J.OP.erase("pessoa")
	Salvar.gravar("opcoes", J.OP)
	Gente.usarAparencia()

# A barra é da cabeça, mesmo com os pedaços antes dela em J.mobs, e some quando a luta acaba.
func chefe() -> void:
	daCena = 0
	lugar({})
	var d: Dictionary = Dados.ler("MOB").sandworm
	var cabeca := {"t": "sandworm", "d": d, "vida": d.vida / 4.0}
	for i in 14: J.mobs.append({"t": "sandworm", "d": d, "vida": d.vida, "de": cabeca, "i": i})
	J.mobs.append(cabeca)
	Oficios.chefe()
	var barra := Tela_.S("#chefe")
	igual("barra do chefe", [barra.oculto, barra.achar("span").texto, float(barra.linha.get("--v", "-1"))], [false, d.n, .25])
	J.mobs.pop_back()
	Oficios.chefe()
	igual("só pedaços, sem barra", barra.oculto, true)
	J.mobs = []

# Abrir a placa já deixa escrever; a tecla Enter e o botão gravam.
func placa() -> void:
	daCena = 0
	lugar({})
	J.cont["1,1,1"] = {"t": "placa", "texto": "Baú de minérios"}
	Tela_.pagina.set_anchors_preset(Control.PRESET_TOP_LEFT)
	Tela_.pagina.size = Vector2(1280, 720)
	Tela_.abrirTela("placa", "1,1,1")
	for i in 3: await process_frame
	var e := Tela_.S("#textoPlaca")
	igual("campo da placa", [e.campo != null, e.campo.has_focus() if e.campo else false, e.campo.text if e.campo else ""], [true, true, "Baú de minérios"])
	if not e.campo: return
	e.campo.text = "  Ferro  "
	e.campo.text_changed.emit(e.campo.text)
	clica("#escrever button")
	igual("gravar a placa", [J.cont["1,1,1"].texto, J.tela, J.estado], ["Ferro", null, "jogo"])

func pecas(f: Callable) -> Array:
	Partes.anota = []
	f.call()
	var l: Array = Partes.anota.map(func(p): return [[p[1].basis.x.x, p[1].basis.x.y, p[1].basis.x.z, p[1].basis.y.x, p[1].basis.y.y, p[1].basis.y.z, p[1].basis.z.x, p[1].basis.z.y, p[1].basis.z.z, p[1].origin.x, p[1].origin.y, p[1].origin.z], [p[3].x, p[3].y, p[3].z], p[4].get("redondo"), p[4].get("brilho")])
	Partes.anota = null
	return l
func desenho() -> void:
	daCena = 0
	lugar({})
	var MAR: int = Dados.ler("MAR")
	J.barcos = [{"p": Vector3(12.5, MAR + .86, 3.25), "yaw": .7, "v": 0.0}, {"p": Vector3(20, MAR + .86, -8), "yaw": -2.2, "v": 1.0}]
	J.pesca = {"p": Vector3(10.5, MAR + .9, .5), "janela": 0.0}
	for q in G.desenho:
		igual("barcos em %s" % q[0], pecas(Oficios.desenharBarcos.bind(q[0])), q[1])
		J.pesca.janela = float(q[2])
		igual("linha em %s" % q[0], pecas(Oficios.desenharLinha.bind(q[0])), q[3])
