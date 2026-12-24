class_name Elem
extends RefCounted
# Um elemento da página. Tem o que as telas do jogo usam do DOM, com os nomes em português:
#   achar(sel) querySelector · achar_todos(sel) · perto(sel) closest · html innerHTML · texto textContent · oculto hidden
#   classe("on", sim) classList.toggle · tem("on") · dado("l") dataset.l · est("--v", .5) style · atributo(nome)

var tag := "div"
var id := ""
var classes := {}
var atr := {}
var linha := {} # style=""
var pai: Elem
var filhos: Array[Elem] = []
var pseudo := false
var cru := "" # texto de um nó de texto, ou o SVG inteiro
var valor := "" # de input
var sobre := false
var preso := false
var foco := false
var marcado := false
var pag: Pagina
var cs := {}
var pintor: Callable # <canvas>: recebe (item: RID, tamanho: Vector2)
# traçado: caixa de borda, em relação à caixa do pai
var x := 0.0
var y := 0.0
var w := 0.0
var h := 0.0
var base := 0.0 # linha de base da primeira linha
var xe := 0.0 # onde ficaria se não fosse absoluto
var ye := 0.0
var frags := [] # nó de texto: [texto, x, linha de base, largura, topo da linha]
var solto := false # nó de texto que é item de flex ou grid
var rola := 0.0
var cheio := 0.0 # altura do conteúdo que rola
var _max := -1.0
var _min := -1.0
# guardados do traçado
var _ew := NAN
var _eh := NAN
var _barra := false
var _feito := false # o traçado guardado vale para o pedido (_pw_, _ph_)
var _pw_ := NAN
var _ph_ := NAN
var _pct := false # algum filho tem altura em %
var _mt := 0.0
var _mb := 0.0
var _ant := Vector2(-1, -1) # larguras próprias antes da última mudança
var _pal := []
var _pal_k := ""
# guardados da pintura
var _pw := -1.0
var _ph := -1.0
var _pcs = null
var _ordem := 0
var _sig := 0 # assinatura para o CSS
var regras := [[], ""] # do CSS, da última vez que o elemento foi casado
var ouvidos := {} # {"click": [Callable]}
var ci := {} # itens de desenho
var anim := {}
var guarda = null # de quem montou a tela, para não procurar de novo
var campo: Control # LineEdit de um input de texto
var fonte = null # o html que montou os filhos, enquanto eles ainda servem para ele

func irmao(d: int) -> Elem:
	if not pai: return null
	var i := pai.filhos.find(self) + d
	while i >= 0 and i < pai.filhos.size():
		var e := pai.filhos[i]
		if not e.pseudo and e.tag != "#t": return e
		i += d
	return null

var oculto: bool:
	get: return atr.has("hidden")
	set(v):
		if v == atr.has("hidden"): return
		if v: atr["hidden"] = ""
		else: atr.erase("hidden")
		mudou()

func mudou() -> void: if pag: pag.sujar(self)
func _filhos_mudaram() -> void: # entrou ou saiu alguém: estilo (:empty, :last-child) e tamanho
	if not pag: return
	pag.sujar(self)
	pag.retracar(self)

func tem(c: String) -> bool: return classes.has(c)
func classe(c: String, sim = null) -> void:
	var quer: bool = not classes.has(c) if sim == null else bool(sim)
	if quer == classes.has(c): return
	if quer: classes[c] = true
	else: classes.erase(c)
	mudou()
func dado(k: String, v = null):
	if v == null: return atr.get("data-" + k)
	if str(atr.get("data-" + k, "\u0001")) == str(v): return v
	atr["data-" + k] = str(v)
	mudou()
	return v
func atributo(k: String, v = null):
	if v == null: return atr.get(k)
	if v is bool:
		if v == atr.has(k): return
		if v: atr[k] = ""
		else: atr.erase(k)
	else:
		if atr.get(k) == str(v): return
		atr[k] = str(v)
	mudou()
const RAPIDAS := {"left": 1, "top": 1, "transform": 1, "opacity": 1}
# As que a HUD muda a cada quadro vão direto ao item de desenho: nem o CSS nem o traçado precisam saber.
func _rapida(p: String, v: String) -> bool:
	if not pag or not ci.has("r") or v.contains("var(") or not cs.has("position") or pag._sujos.has(self) or cs.has("transition"): return false
	if (p == "left" or p == "top") and (cs.position == "static" or cs.position == "relative" or cs.get(p) == null or Pagina._depende(self)): return false
	linha[p] = v
	if cs.get("_dono") != get_instance_id(): # este estilo é dividido com os iguais: daqui em diante, um só dele
		cs = cs.duplicate()
		cs._dono = get_instance_id()
		cs._puro = false
		_pcs = cs
	cs[p] = v
	if p == "opacity": Pintura.opacidade(self)
	else:
		if p != "transform": Tracado.poe_absoluto(self, false)
		Pintura.lugar(self)
	return true
func est(p: String, v) -> void:
	if RAPIDAS.has(p):
		if linha.get(p) == str(v): return
		if _rapida(p, str(v)): return
	var o := {}
	Css.abre(p, str(v), o)
	var muda := false
	for k in o:
		if linha.get(k) != o[k]:
			linha[k] = o[k]
			muda = true
	if muda and pag: pag.sujar(self, 1)

var texto: String:
	get:
		if tag == "#t": return cru
		var s := ""
		for f in filhos: if not f.pseudo: s += f.texto
		return s
	set(v):
		var so: Elem = null # o único filho de verdade, se for texto: ::before e ::after não contam
		for f in filhos:
			if f.pseudo: continue
			if so or f.tag != "#t":
				so = null
				break
			so = f
		if v != "" and so:
			if so.cru == v: return
			so.cru = v
			so._max = -1 # a largura guardada era a do texto velho
			if pag: pag.retracar(self)
			return
		if v == "" and filhos.is_empty(): return
		esvaziar()
		if v != "":
			var t := Elem.new()
			t.tag = "#t"
			t.cru = v
			entrar(t)
		_filhos_mudaram()

var html: String:
	get: return ""
	set(v):
		esvaziar()
		for f in ler(v): entrar(f)
		_filhos_mudaram()

# Como html =, mas fica com os filhos que a mesma origem já montou. Devolve se montou de novo.
func refaz(v: String) -> bool:
	if fonte == v: return false
	html = v
	fonte = v
	return true
func esvaziar() -> void:
	fonte = null
	for f in filhos: f.soltar()
	filhos.clear()
func soltar() -> void:
	for f in filhos: f.soltar()
	filhos.clear()
	ouvidos.clear() # um ouvinte costuma guardar o próprio elemento: sem isto, os dois ficam presos
	if pag: pag.solta_ci(self)
	pai = null
	pag = null
func entrar(f: Elem, onde := -1) -> void:
	f.pai = self
	if onde < 0: filhos.append(f)
	else: filhos.insert(onde, f)
	f._pagina(pag)
func _pagina(p: Pagina) -> void:
	pag = p
	for f in filhos: f._pagina(p)
func juntar(texto_html: String, no_comeco := false) -> void: # insertAdjacentHTML
	var i := 0
	fonte = null
	for f in ler(texto_html):
		entrar(f, i if no_comeco else -1)
		i += 1
	_filhos_mudaram()
func sair() -> void:
	if not pai: return
	var p := pai
	p.filhos.erase(self)
	soltar()
	p._filhos_mudaram()

var criancas: Array[Elem]:
	get: return filhos.filter(func(f): return not f.pseudo and f.tag != "#t")

static var _sel := {}
static func _comp(s: String) -> Array:
	if not _sel.has(s):
		var c := Css.new()
		_sel[s] = Array(Css.separa(s, ",")).map(func(x): return c.seletor(x.strip_edges()).partes)
	return _sel[s]
func casa(s: String) -> bool:
	for p in _comp(s): if Css.casa(self, p): return true
	return false
func achar(s: String) -> Elem:
	var l := _comp(s)
	return _busca(l)
func _busca(l: Array) -> Elem:
	for f in filhos:
		if f.pseudo or f.tag == "#t": continue
		for p in l: if Css.casa(f, p): return f
		var r := f._busca(l)
		if r: return r
	return null
func achar_todos(s: String) -> Array[Elem]:
	var r: Array[Elem] = []
	_todos(_comp(s), r)
	return r
func _todos(l: Array, r: Array[Elem]) -> void:
	for f in filhos:
		if f.pseudo or f.tag == "#t": continue
		for p in l:
			if Css.casa(f, p):
				r.append(f)
				break
		f._todos(l, r)
func perto(s: String) -> Elem:
	var e := self
	while e:
		if e.tag != "#t" and not e.pseudo and e.casa(s): return e
		e = e.pai
	return null

# ---------- leitura do HTML ----------
const VAZIAS := ["img", "input", "br", "hr", "meta", "link"]
static func esc(t) -> String: return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")
static func _ent(t: String) -> String:
	if not t.contains("&"): return t
	t = t.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&nbsp;", "\u00a0")
	for m in RegEx.create_from_string("&#(\\d+);").search_all(t): t = t.replace(m.get_string(0), String.chr(m.get_string(1).to_int()))
	return t.replace("&amp;", "&")
static var _re_atr: RegEx
static func ler(t: String) -> Array[Elem]:
	if not _re_atr: _re_atr = RegEx.create_from_string("([\\w:-]+)(?:\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s\"'>]+)))?")
	var r: Array[Elem] = []
	var pilha: Array[Elem] = []
	var i := 0
	var n := t.length()
	while i < n:
		var a := t.find("<", i)
		if a < 0: a = n
		if a > i:
			var s := t.substr(i, a - i)
			var e := Elem.new()
			e.tag = "#t"
			e.cru = _ent(s)
			if pilha: pilha[-1].entrar(e)
			else: r.append(e)
		if a >= n: break
		if t.substr(a, 4) == "<!--":
			i = t.find("-->", a) + 3
			continue
		var f := a + 1
		var asp := ""
		while f < n and (asp or t[f] != ">"):
			if asp:
				if t[f] == asp: asp = ""
			elif t[f] == "\"" or t[f] == "'": asp = t[f]
			f += 1
		var dentro := t.substr(a + 1, f - a - 1)
		i = f + 1
		if dentro.begins_with("/"):
			var nome := dentro.substr(1).strip_edges()
			for k in range(pilha.size() - 1, -1, -1):
				if pilha[k].tag == nome:
					pilha.resize(k)
					break
			continue
		var e := Elem.new()
		var q := 0
		while q < dentro.length() and not dentro[q] in " \n\t/": q += 1
		e.tag = dentro.substr(0, q).to_lower()
		for m in _re_atr.search_all(dentro.substr(q)):
			var k := m.get_string(1)
			var v := _ent(m.get_string(2) + m.get_string(3) + m.get_string(4))
			match k:
				"class": for c in v.split(" ", false): e.classes[c] = true
				"id": e.id = v
				"style": e.linha = Css.declara(v)[0]
				"checked": e.marcado = true
				_: e.atr[k] = v
		if e.tag == "input": e.valor = e.atr.get("value", "")
		if e.tag == "svg":
			var g := t.find("</svg>", i)
			e.cru = t.substr(a, g + 6 - a)
			i = g + 6
		if e.tag == "script" or e.tag == "style": # não roda nem aparece
			i = t.find("</" + e.tag, i)
			i = t.find(">", i) + 1
			continue
		if pilha: pilha[-1].entrar(e)
		else: r.append(e)
		if e.tag != "svg" and not e.tag in VAZIAS and not dentro.ends_with("/"): pilha.append(e)
	return r
