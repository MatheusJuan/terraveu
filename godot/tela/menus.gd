class_name Menus
# Menu inicial, mundos, novo mundo, opções, pausa e histórico (src/jogo.js, "menus").

static var versoes := []
static func S(s: String) -> Elem: return Tela_.S(s)

static func liga(mudancas: String) -> void:
	_historico(mudancas)
	montarHistorico()
	var p := Tela_.pagina
	p.ouvir(S("#menu"), "click", _clique)
	p.ouvir(S("#menu"), "change", func(ev): if ev.alvo.atr.get("type") in ["radio", "checkbox"]: Som.efeito("botao"))
	p.ouvir(S("#campos"), "input", _opcao)
	p.ouvir(S("#campos"), "change", func(_ev): Salvar.gravar("opcoes", J.OP)) # soltou a barra ou trocou a escolha: aí grava
	p.ouvir(S("#novo form"), "submit", func(_ev):
		var valor := func(n: String) -> String:
			for i in S("#novo").achar_todos("input"): if i.atr.get("name") == n and (i.atr.get("type") != "radio" or i.marcado): return i.valor
			return ""
		var nome: String = valor.call("nome").strip_edges()
		Salvar.criarMundo(nome if nome else "Mundo novo", valor.call("semente"), int(valor.call("dif")), valor.call("modo") == "1", true))

static func _clique(ev: Dictionary) -> void:
	var b: Elem = ev.alvo.perto("button,a")
	if not b: return
	Som.efeito("botao")
	if b.id == "github" or b.tag == "a":
		OS.shell_open(Tela_.T.GITHUB if b.id == "github" else str(b.atr.get("href", "")))
		return
	var ir = b.dado("ir")
	if b.dado("faz") == "dado": digita(S("#semente"), str(1 + randi() % 999999))
	elif ir: mostrar(ir)
	elif b.dado("abrir"): Salvar.carregar(b.dado("abrir"))
	elif b.dado("apagar"):
		if b.tem("certeza"):
			Salvar.apagar(b.dado("apagar"))
			listarMundos()
		else:
			b.classe("certeza", true)
			b.texto = "Apagar de vez?"
	else:
		match b.dado("faz"):
			"voltar": mostrar("pausa" if J.id else "inicio")
			"seguir":
				Tela_.estado("jogo")
				Tela_.travar()
			"foto":
				Tela_.estado("jogo")
				Foto.entrar()
			"diario", "mapa": Tela_.abrirTela(b.dado("faz"))
			"sair":
				Salvar.salvar()
				Tela_.menuInicial()
			"importar": importar()
			"exportar": exportar()
			"fechar": Tela_.alfa.sair()
			"cheia": cheia()
static func cheia() -> void: DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN else DisplayServer.WINDOW_MODE_FULLSCREEN)
# O que o programa oficial faz por fora da página (desktop/principal.cjs): escolher o arquivo é com o Windows.
static func _dizer(t: String) -> void:
	mostrar("mundos")
	S("#mundos [role=status]").texto = t
static func _escolhe(titulo: String, nome: String, modo: int, faz: Callable) -> void:
	DisplayServer.file_dialog_show(titulo, OS.get_system_dir(OS.SYSTEM_DIR_DOCUMENTS), nome, false, modo, ["*.json;Mundos do Terravéu"], func(ok: bool, l: PackedStringArray, _f: int): if ok and l: faz.call(l[0]))
static func exportar() -> void:
	if Salvar.exportar().mundos.is_empty(): return _dizer("Nenhum mundo para exportar.")
	_escolhe("Exportar mundos", "terraveu-mundos.json", DisplayServer.FILE_DIALOG_MODE_SAVE_FILE, exportou)
static func exportou(a: String) -> void:
	if a.get_extension() == "": a += ".json"
	_dizer("%d mundo(s) exportado(s)." % Salvar.exportar().mundos.size() if Salvar.exportarPara(a) else "Não deu certo: não foi possível gravar o arquivo.")
static func importar() -> void: _escolhe("Importar mundos", "", DisplayServer.FILE_DIALOG_MODE_OPEN_FILE, importou)
static func importou(a: String) -> void:
	var r := Salvar.importarDe(a)
	_dizer("Não deu certo: " + r.erro if r.erro else "%d mundo(s) importado(s). Os que já existiam continuam aqui." % r.n)
static func digita(e: Elem, t: String) -> void:
	e.valor = t
	Tela_.pagina.retracar(e)

static func mostrar(id: String) -> void:
	for s in S("#menu").criancas: if s.tag == "section": s.oculto = s.id != id
	Tela_.aviso("")
	if id == "mundos": listarMundos()
	if id == "opcoes": opcoes()
	Tela_.pagina.teclado = false
	Tela_.pagina.focar(S("#" + id).achar("button, input"))
	Personagem.telaPessoa(id)

static func listarMundos() -> void:
	var l: Array = Salvar.ler("mundos", [])
	var h := ""
	for w in l:
		var d := Time.get_datetime_dict_from_unix_time(int(w.get("em", 0) / 1000.0) + Time.get_time_zone_from_system().bias * 60)
		h += '<li><button data-abrir="%s"><strong>%s</strong><span>Dia %d · nível %d · %s · %02d/%02d/%d</span></button><button class="apagar" data-apagar="%s">Apagar</button></li>' % [Tela_.esc(w.id), Tela_.esc(w.nome), int(w.dia), int(w.get("nivel", 0)), "Construtor" if w.get("criativo") else ["Calmo", "Normal", "Duro"][int(w.get("dif", 1))], d.day, d.month, d.year, Tela_.esc(w.id)]
	S("#lista").html = h if h else '<li class="vazio">Nenhum mundo ainda. Crie o primeiro.</li>'

# ---------- opções ----------
static func _mostra(k: String, v: float) -> String:
	match k:
		"fov": return "%d°" % int(v)
		"sens": return ("%.1f×" % v).replace(".", ",")
	return "%d%%" % roundi(v * 100)
static func opcoes() -> void:
	var O: Dictionary = J.OP
	var Q: Dictionary = Tela_.T.QUAL
	var dist: int = O.dist if O.dist else Q[O.qual].dist
	var h := '<fieldset><legend class="rotulo">Qualidade gráfica</legend><div class="seg">'
	for k in Q: h += '<label><input type="radio" name="qual" data-op="qual" value="%s" %s><span>%s</span></label>' % [k, "checked" if k == O.qual else "", Q[k].nome]
	h += '</div></fieldset><div class="chaves">'
	for q in [["guia", "Guia inicial"], ["relevo", "Relevo 3D"], ["volume", "Luz volumétrica"], ["particulas", "Partículas no ar"], ["bussola", "Bússola"]]: h += '<label><input type="checkbox" data-op="%s" %s><span><b>%s</b><small></small></span></label>' % [q[0], "checked" if O[q[0]] else "", q[1]]
	h += '</div><label class="faixa"><span>Distância de visão<b>%d blocos</b></span><input type="range" data-op="dist" min="5" max="18" step="1" value="%d"></label>' % [dist * 16, dist]
	for f in Tela_.T.FAIXAS: h += '<label class="faixa"><span>%s<b>%s</b></span><input type="range" data-op="%s" min="%s" max="%s" step="%s" value="%s"></label>' % [f[1], _mostra(f[0], float(O[f[0]])), f[0], Tela_.num(f[2]), Tela_.num(f[3]), Tela_.num(f[4]), Tela_.num(O[f[0]])]
	S("#campos").html = h
static func _opcao(ev: Dictionary) -> void:
	var e: Elem = ev.alvo
	var k: String = e.dado("op")
	var O: Dictionary = J.OP
	match e.atr.get("type"):
		"checkbox": O[k] = int(e.marcado)
		"range":
			O[k] = int(e.valor) if k in ["dist", "fov"] else e.valor.to_float()
			e.pai.achar("b").texto = "%d blocos" % (O.dist * 16) if k == "dist" else _mostra(k, O[k])
		_:
			O[k] = e.valor
			O.dist = 0
			S("#campos").achar("[data-op=dist]").valor = str(Tela_.T.QUAL[O.qual].dist)
			opcoes()
	aplicarOpcoes()
static func aplicarOpcoes() -> void:
	J.R.brilho = float(J.OP.brilho)
	Corpo_.fov = float(J.OP.fov)
	if Tela_.alfa and Tela_.alfa.has_method("aplicar_qualidade"): Tela_.alfa.aplicar_qualidade()
	Som.volumes()

# ---------- histórico de atualizações (vem do CHANGELOG.md) ----------
static func _historico(t: String) -> void:
	var v := RegEx.create_from_string("^## ([\\d.]+) \\|([^|]*)\\|(.*)$")
	versoes = []
	for linha in t.split("\n"):
		linha = linha.trim_suffix("\r")
		var m := v.search(linha)
		if m: versoes.append({"n": m.get_string(1), "data": m.get_string(2).strip_edges(), "titulo": m.get_string(3).strip_edges(), "secoes": []})
		elif linha.begins_with("### ") and versoes: versoes[-1].secoes.append([linha.substr(4).strip_edges(), []])
		elif linha.begins_with("- ") and versoes and versoes[-1].secoes: versoes[-1].secoes[-1][1].append(linha.substr(2))
static func montarHistorico() -> void:
	S("#versao small").texto = "Versão Alpha " + versoes[0].n if versoes else ""
	var h := ""
	for i in versoes.size():
		var v: Dictionary = versoes[i]
		h += "<details %s><summary><b>Alpha %s</b>%s<small>%s</small></summary>" % ["" if i else "open", Tela_.esc(v.n), Tela_.esc(v.titulo), Tela_.esc(v.data)]
		for s in v.secoes: h += '<h3 class="%s">%s</h3><ul>%s</ul>' % [Tela_.semAcento(s[0]), Tela_.esc(s[0]), "".join(s[1].map(func(x): return "<li>%s</li>" % Tela_.esc(x)))]
		h += "</details>"
	S("#historico").html = h
	S("#github").oculto = false
