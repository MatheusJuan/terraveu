class_name Pagina
extends Control
# A página do jogo, viva dentro do Godot: a mesma pagina.html, o mesmo CSS. Só refaz o que mudou:
#   sujar(e) → estilo de novo; se algo de tamanho mudou, retraça do ponto em que muda até onde o tamanho volta a ser o mesmo; senão, só repinta.
#   atualizar() faz tudo o que ficou pendente. _process já chama uma vez por quadro.

const SO_PINTA := {"color": 1, "background": 1, "background-image": 1, "background-size": 1, "background-position": 1, "background-repeat": 1, "opacity": 1, "transform": 1, "transform-origin": 1, "translate": 1, "box-shadow": 1, "text-shadow": 1, "border-top-color": 1, "border-right-color": 1, "border-bottom-color": 1, "border-left-color": 1, "border-radius": 1, "fill": 1, "stroke": 1, "filter": 1, "mask": 1, "visibility": 1, "cursor": 1, "pointer-events": 1, "outline": 1, "outline-offset": 1, "animation": 1, "animation-delay": 1, "transition": 1, "clip-path": 1, "backdrop-filter": 1, "text-decoration": 1, "z-index": 1, "accent-color": 1, "_v": 1}
const DE_CASA := {"_id": 1, "_puro": 1, "_mold": 1, "_dono": 1} # contas do porte: não mudam o que se vê
const LUGAR := {"left": 1, "right": 1, "top": 1, "bottom": 1}
var css := Css.new()
var raiz: Elem
var _sujos := {} # Elem → 1 só o style="" mudou, 2 casar as regras de novo
var _tracar := {}
var _repinta := {}
var _tudo := false
var fixos := {} # os position: fixed que moram dentro de uma área que rola
var _vivos := {} # Elem → animação em curso
var _trans := [] # transições em curso
var alvo: Elem # embaixo do cursor
var focado: Elem
var teclado := false # o último foco veio do teclado: mostra o contorno
var _cadeia: Array[Elem] = []
var _apertado: Elem
var _arrasta: Elem # range ou barra de rolagem
var cursor_px := Vector2.ZERO
var relogio := 0.0
var parado := false # sem animação nem transição, para as provas
var medido := {}

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	set_anchors_preset(Control.PRESET_FULL_RECT)
	css.ler(Css.BASE, true)

func abrir(texto_css: String, corpo: String) -> void:
	css.ler(texto_css)
	raiz = Elem.ler(corpo)[0]
	raiz._pagina(self)
	_tudo = true

# document.querySelector. O achado fica guardado e só vale enquanto ainda casar; o "não há" vale até algo mudar.
var versao := 0 # sobe quando entra, sai ou muda de classe ou atributo algum elemento
var _achados := {}
func q(s: String) -> Elem:
	var g = _achados.get(s)
	if g is Elem:
		if g.pag and g.casa(s): return g
	elif g != null and g == versao: return null
	var de := raiz
	var resto := s
	var k := s.find(" ")
	if k > 1 and s[0] == "#" and not s.contains(",") and not s[k + 1] in ">+~": # "#tela .abas": procura só dentro de #tela
		de = q(s.left(k))
		resto = s.substr(k + 1)
	var e: Elem = null
	if de: e = de if de == raiz and raiz.casa(s) else de.achar(resto)
	_achados[s] = e if e else versao
	return e
func todos(s: String) -> Array[Elem]: return raiz.achar_todos(s)

func sujar(e: Elem, nivel := 2) -> void:
	if nivel > 1: versao += 1
	if _sujos.get(e, 0) < nivel: _sujos[e] = nivel
func retracar(e: Elem) -> void:
	_tracar[e] = true
	_repinta[e] = true
func repintar(e: Elem) -> void: _repinta[e] = true
func solta_ci(e: Elem) -> void:
	fixos.erase(e)
	_sujos.erase(e)
	_tracar.erase(e)
	_repinta.erase(e)
	_vivos.erase(e)
	if e.campo:
		e.campo.queue_free()
		e.campo = null
	if alvo == e: alvo = null
	if focado == e: focado = null
	if _apertado == e: _apertado = null
	if _arrasta == e: _arrasta = null
	if e.ci: Pintura.solta(e)
# As variáveis estáticas vivem mais que o servidor de vídeo e o de som: o que é deles sai antes.
func _exit_tree() -> void:
	esvaziar_gaveta()
	if raiz: raiz.soltar()
	raiz = null
	Pintura.larga()
	if Tela_.pagina == self:
		if Foto.grav: # fechou o jogo gravando: o vídeo termina de ser escrito
			Foto.grav.para()
			Foto.grav.espera()
			Foto.grav = null
		Tela_.pagina = null
		CenaMenu._pula = Callable() # guardam elementos da página
		CenaMenu._voo = Callable()
		Tela_.marcas.clear()
		Cartografia._tex = null
		Som.desmonta()

# ---------- estilo ----------
# 0 igual, 1 pintar, 2 mudar de lugar, 3 traçar
static func _nivel(a: Dictionary, b: Dictionary) -> int:
	if is_same(a, b): return 0
	var n := 0
	for k in b:
		if a.get(k) != b[k] and not DE_CASA.has(k):
			var m := 1 if SO_PINTA.has(k) else 2 if LUGAR.has(k) else 3
			if m > n: n = m
	for k in a:
		if not b.has(k) and not DE_CASA.has(k):
			var m := 1 if SO_PINTA.has(k) else 2 if LUGAR.has(k) else 3
			if m > n: n = m
	if n == 2 and not b.get("position", "static") in ["absolute", "fixed"]: n = 3
	return n
func _estilo(e: Elem, pai: Dictionary, casar: bool) -> void:
	if e.tag == "#t": return
	if casar and not e.pseudo: e.regras = css.casar(e)
	var cs := css.resolve(e.regras, e.linha, pai)
	var antes := e.cs
	var n := 3 if antes.is_empty() else _nivel(antes, cs)
	var herda: bool = casar or antes.is_empty() or not is_same(antes.get("_v"), cs._v)
	if not herda and n: for k in Css.HERDA: if antes.get(k) != cs.get(k): herda = true
	if n == 0 and is_same(e._pcs, antes): e._pcs = cs # o desenho que está lá serve
	e.cs = cs
	if n:
		if n == 1: _repinta[e] = true
		elif n == 2: _tracar[e] = _tracar.get(e, false)
		else: _marca(e)
		if antes and not parado: _transita(e, antes, cs)
	if cs.get("display", "inline") == "none": return
	if casar and not e.pseudo and e.tag != "input" and css.tem_pseudo(e): _pseudos(e, cs)
	if not herda: return
	var fechado: bool = e.tag == "details" and not e.atr.has("open")
	for f in e.filhos:
		if f.tag == "#t":
			if n == 1 or n == 3: _repinta[e] = true
			continue
		if fechado and f.tag != "summary":
			if f.cs.get("display") != "none":
				f.cs = {"display": "none"}
				_marca(e)
			continue
		if _volta and f == _volta.p and e._sig == _volta.sig and is_same(cs, _volta.cs):
			_volta.ok = true
			continue
		_estilo(f, cs, casar)
func _pseudos(e: Elem, cs: Dictionary) -> void:
	for nome in ["before", "after"]:
		var l := css.casar(e, nome)
		var cp := css.resolve(l, {}, cs) if l[0] else {}
		var tem: bool = cp.has("content") and cp.get("display", "inline") != "none"
		var velho: Elem = null
		for f in e.filhos: if f.pseudo and f.id == nome: velho = f
		if not tem:
			if velho:
				e.filhos.erase(velho)
				velho.soltar()
				_marca(e)
			continue
		var t := str(cp.content)
		t = str(e.atr.get(t.substr(5, t.length() - 6), "")) if t.begins_with("attr(") else t.substr(1, t.length() - 2)
		if not velho:
			velho = Elem.new()
			velho.tag = "::"
			velho.id = nome
			velho.pseudo = true
			e.entrar(velho, 0 if nome == "before" else -1)
			_marca(e)
		elif nome == "after" and e.filhos[-1] != velho:
			e.filhos.erase(velho)
			e.filhos.append(velho)
		if velho.texto != t: velho.texto = t
		velho.regras = l

func _marca(e: Elem) -> void: # o tamanho pode ter mudado
	_tracar[e] = true
	_repinta[e] = true

# ---------- traçado ----------
func atualizar() -> void:
	if not raiz: return
	var t0 := Time.get_ticks_usec()
	if _tudo:
		_tudo = false
		esvaziar_gaveta()
		Css.vw = size.x
		Css.vh = size.y
		css.limpar()
		_sujos.clear()
		_tracar.clear()
		_repinta.clear()
		_estilo(raiz, {}, true)
		_limpa_larguras(raiz)
		Tracado.traca(raiz, Css.vw, Css.vh)
		_absolutos(raiz)
		_tracar.clear()
		_repinta.clear()
		_pintar(raiz, get_canvas_item(), -1, true) # atrás dos campos de texto, que são nós de verdade
		medido.tudo = Time.get_ticks_usec() - t0
		return
	if _sujos:
		var l := _sujos
		_sujos = {}
		for e: Elem in l:
			if not e.pag or _some(e.pai): continue
			if l[e] == 1:
				_estilo(e, e.pai.cs if e.pai else {}, false)
				continue
			# Um ancestral também sujo já cuida deste.
			var p := e.pai
			var coberto := false
			while p:
				if l.get(p, 0) == 2: coberto = true
				p = p.pai
			if coberto: continue
			if e.tag == "input" and e.pai: e = e.pai.pai if e.pai.pai else e.pai # :checked + span, :has(:checked)
			_estilo(e, e.pai.cs if e.pai else {}, true)
	medido.estilo = Time.get_ticks_usec() - t0
	if _tracar: _retraca()
	if medido.has("so_traca"): medido.pinta = Time.get_ticks_usec() - medido.so_traca
	medido.traca = Time.get_ticks_usec() - t0 - medido.estilo
	if _repinta:
		var l := _repinta
		_repinta = {}
		for e: Elem in l: if e.pag and e.ci.has("r") and not _some(e): _pinta_um(e)
	medido.passo = Time.get_ticks_usec() - t0
static func _some(e: Elem) -> bool:
	while e:
		if e.cs.get("display", "inline") == "none" or e.cs.is_empty(): return true
		e = e.pai
	return false
func _limpa_larguras(e: Elem) -> void:
	e._max = -1
	e._feito = false
	for f in e.filhos: _limpa_larguras(f)
func _retraca() -> void:
	var l := _tracar
	_tracar = {}
	# De onde recomeçar: o próprio, se é absoluto; senão o pai, que reparte o espaço. Quem está dentro de outro não conta.
	var ini := {}
	for e: Elem in l:
		if not e.pag or _some(e.pai): continue
		if Tracado.fora(e) and Tracado.some(e) and (e._pcs == null or e._pcs.get("position", "static") in ["absolute", "fixed"]): # sumiu, e nunca ocupou lugar: ninguém em volta muda
			_apagar(e)
			continue
		if not l[e]: # só mudou de lugar
			if not e.ci.has("r"): continue
			if _depende(e): ini[e] = true
			else:
				Tracado.poe_absoluto(e, false)
				Pintura.lugar(e)
			continue
		var p := e
		while p: # daqui para cima as larguras próprias podem ter mudado
			p._feito = false
			if p._max >= 0:
				p._ant = Vector2(p._min, p._max)
				p._max = -1
			p = p.pai
		ini[e if not e.pai or Tracado.fora(e) and not Tracado.some(e) else e.pai] = true
	var feitos := {}
	for e: Elem in ini:
		if _dentro_de(e, ini): continue
		var p := e
		while p.pai:
			if Tracado.some(p): # sumiu: só o pai muda, e nem ele se era absoluto
				p = p.pai
				continue
			if Tracado.fora(p):
				Tracado.poe_absoluto(p)
				break
			if p.tag == "#t" or is_nan(p._ew) or p.cs.get("display", "inline") in ["inline", "contents"] and not Tracado.disp(p.pai) in ["flex", "grid"]:
				p = p.pai
				continue
			var antes := [p.w, p.h, p.base, p.cheio]
			p._feito = false
			Tracado.traca(p, p._ew, p._eh)
			# O pai só precisa saber se algo que ele usa mudou: o tamanho, as larguras próprias e, quando foi ele quem esticou, a altura do conteúdo.
			var igual: bool = absf(p.w - antes[0]) < .01 and absf(p.h - antes[1]) < .01 and absf(p.base - antes[2]) < .01 and p._ant.x >= 0 and Tracado.larguras(p).is_equal_approx(p._ant)
			if igual and not is_nan(p._eh) and is_nan(Tracado.pedida(p, "height", 0, false)) and not p.cs.has("aspect-ratio"): igual = absf(p.cheio - antes[3]) < .01
			if igual: break
			p = p.pai
		if not p.pai: Tracado.traca(p, Css.vw, Css.vh)
		feitos[p] = true
	medido.so_traca = Time.get_ticks_usec()
	for p: Elem in feitos:
		if _dentro_de(p, feitos): continue
		_absolutos(p)
		if not p.pai: _pintar(p, get_canvas_item(), -1)
		else:
			while p.pai and not p.pai.ci.has("r"): p = p.pai # o pai também aparece agora
			_pintar(p, _no_de(p), _ordem_de(p))
static func _ordem_de(e: Elem) -> int:
	var i := 0
	for f in e.pai.filhos if e.pai else []:
		if f.tag != "#t": i += 1
		if f == e: break
	return _camada(e) * 10000 + i
static func _dentro_de(e: Elem, l: Dictionary) -> bool:
	var c := e.pai
	while c:
		if l.has(c): return true
		c = c.pai
	return false
# O tamanho de um absoluto depende de onde ele está? Só quando dois lados opostos mandam, ou quando a largura é a do texto.
static func _depende(e: Elem) -> bool: return not is_nan(Css.medida(e.cs.get("left"), 0)) and not is_nan(Css.medida(e.cs.get("right"), 0)) and not e.cs.has("width") or not is_nan(Css.medida(e.cs.get("top"), 0)) and not is_nan(Css.medida(e.cs.get("bottom"), 0)) and not e.cs.has("height")
func _absolutos(e: Elem) -> void:
	for f in e.filhos:
		if f.tag == "#t" or Tracado.some(f): continue
		if Tracado.fora(f): Tracado.poe_absoluto(f)
		if not _pronto(f): _absolutos(f)

# ---------- pintura ----------
func _no_de(e: Elem) -> RID:
	var p := e.pai
	if fixos.has(e): p = raiz
	return p.ci.get("s", p.ci.get("c", p.ci.r)) if p and p.ci.has("r") else get_canvas_item()
# Repinta quem mudou de tamanho ou de estilo; quem só mudou de lugar, só muda de lugar.
func _pintar(e: Elem, no: RID, ordem: int, tudo := false) -> void:
	if Tracado.some(e):
		if e.ci: _apagar(e)
		return
	var novo := not e.ci.has("r")
	if novo and e.pai and e.cs.get("position") == "fixed" and _recortado(e): # position: fixed escapa do recorte de quem rola
		fixos[e] = true
		no = _no_de(e)
		ordem += 900000
	if tudo or novo or e._pw != e.w or e._ph != e.h or not is_same(e._pcs, e.cs) or _repinta.has(e):
		e._ordem = ordem
		e._pw = e.w
		e._ph = e.h
		e._pcs = e.cs
		Pintura.pinta(e, no, ordem)
		_repinta.erase(e)
		if novo: _anima(e)
	else:
		if fixos.has(e): ordem = e._ordem
		if ordem != e._ordem:
			e._ordem = ordem
			RenderingServer.canvas_item_set_draw_index(e.ci.r, ordem)
		Pintura.lugar(e)
		if e.ci.has("s"): Pintura.rolagem(e)
		if e.filhos.any(func(f): return f.tag == "#t"): Pintura.conteudo(e)
	_por_campo(e)
	if e.filhos.is_empty() or _pronto(e): return
	var no_ := _no_de(e.filhos[0])
	var i := 0
	for f in e.filhos:
		if f.tag == "#t": continue
		i += 1
		_pintar(f, no_, _camada(f) * 10000 + i, tudo)
static func _camada(e: Elem) -> int:
	var z := str(e.cs.get("z-index", "auto"))
	if z.is_valid_int(): return 2 + z.to_int()
	return 1 if e.cs.get("position", "static") != "static" else 0
func _pinta_um(e: Elem) -> void:
	e._pcs = e.cs
	Pintura.pinta(e, _no_de(e), e._ordem)
	_anima(e)
static func _recortado(e: Elem) -> bool:
	var p := e.pai
	while p:
		if p.cs.get("overflow", "visible") != "visible" and p.pai and p.pai.pai: return true
		p = p.pai
	return false
func _apagar(e: Elem) -> void:
	fixos.erase(e)
	for f in e.filhos: if f.tag != "#t": _apagar(f)
	if e.campo:
		e.campo.queue_free()
		e.campo = null
	_vivos.erase(e)
	e.anim = {}
	if e.ci: Pintura.solta(e)

# ---------- gaveta ----------
# O painel que fecha sai da página inteiro, com estilo, traçado e desenho, e volta na hora se a mesma tela abrir de novo. A chave é o html que o montou.
var _gaveta := {} # html → {p: painel, sig, cs: do pai quando saiu, w, h}
var _volta := {} # o que está voltando agora; ok: o estilo de dentro ainda vale
func _pronto(e: Elem) -> bool: return not _volta.is_empty() and e == _volta.p and _volta.get("ok", false) and e._feito and e.w == _volta.w and e.h == _volta.h
func guardar(t: Elem) -> void:
	var v = t.fonte
	if v == null or t.filhos.size() != 1 or _tudo: return _joga(t)
	var p := t.filhos[0]
	_cursor_em(null)
	focar(null)
	_descansa(p)
	atualizar() # nada fica pendente lá dentro
	if not p.ci.has("r") or fixos.keys().any(func(f): return _dentro_de(f, {p: true})): return _joga(t)
	_destaca(p)
	_trans = _trans.filter(func(d): return d.e.pag)
	RenderingServer.canvas_item_set_parent(p.ci.r, RID())
	p.pai = null
	t.filhos.clear()
	t.fonte = null
	t._filhos_mudaram()
	_gaveta[v] = {"p": p, "sig": t._sig, "cs": t.cs, "w": p.w, "h": p.h}
	if _gaveta.size() > 3: _larga(_gaveta.keys()[0])
func _joga(t: Elem) -> void: t.html = ""
func tirar(t: Elem, v: String) -> bool:
	if _tudo or not _gaveta.has(v): return false
	_volta = _gaveta[v]
	_gaveta.erase(v)
	var p: Elem = _volta.p
	t.esvaziar()
	t.entrar(p)
	t.fonte = v
	t._filhos_mudaram()
	p._pcs = null # pendura de novo
	atualizar()
	_volta = {}
	_acorda(p)
	return true
func esvaziar_gaveta() -> void: for v in _gaveta.keys(): _larga(v)
func _larga(v: String) -> void:
	var p: Elem = _gaveta[v].p
	_gaveta.erase(v)
	p._pagina(self)
	p.soltar()
func _descansa(e: Elem) -> void: # como nasceu: sem cursor em cima, sem rolagem
	if e.sobre or e.preso or e.foco:
		e.sobre = false
		e.preso = false
		e.foco = false
		sujar(e)
	if e.rola:
		e.rola = 0
		if e.ci.has("s"): Pintura.rolagem(e)
	for f in e.filhos: _descansa(f)
func _destaca(e: Elem) -> void:
	if _vivos.has(e) or e.anim:
		var som: bool = _vivos.get(e, {}).has("som")
		_vivos.erase(e)
		e.anim = {}
		if e.ci.has("r"):
			Pintura.lugar(e)
			Pintura.opacidade(e)
			if som: Pintura.caixa(e)
	if e.campo:
		e.campo.queue_free()
		e.campo = null
	if _apertado == e: _apertado = null
	if _arrasta == e: _arrasta = null
	e.pag = null
	for f in e.filhos: _destaca(f)
func _acorda(e: Elem) -> void: # animação e campo de texto recomeçam, como num painel novo
	if not e.ci.has("r"): return
	_anima(e)
	_por_campo(e)
	for f in e.filhos: _acorda(f)

# ---------- animação ----------
static func _seg(s: String) -> float: return s.to_float() / 1000.0 if s.ends_with("ms") else s.to_float()
func _anima(e: Elem) -> void:
	var a := str(e.cs.get("animation", "none"))
	if parado or a == "none" or a == "":
		if _vivos.has(e) and not _vivos[e].has("fim"):
			_vivos.erase(e)
			e.anim = {}
			Pintura.lugar(e)
			Pintura.opacidade(e)
		return
	if _vivos.has(e) and _vivos[e].txt == a: return
	var d := {"txt": a, "ini": relogio, "dur": 0.0, "n": 1.0, "alterna": false, "q": null, "curva": "ease", "atraso": _seg(str(e.cs.get("animation-delay", "0s")))}
	for x in Css.separa(a, " "):
		if x == "infinite": d.n = INF
		elif x == "alternate": d.alterna = true
		elif css.quadros.has(x): d.q = css.quadros[x]
		elif x.begins_with("ease") or x == "linear" or x.begins_with("cubic"): d.curva = x
		elif x.ends_with("s") and x[0] in ".0123456789": d.dur = _seg(x)
	if d.q and d.dur > 0: _vivos[e] = d
static func curva(c: String, t: float) -> float:
	match c:
		"linear": return t
		"ease-in-out": return t * t * (3 - 2 * t)
		"ease-out": return 1 - (1 - t) * (1 - t)
	if c.begins_with("cubic"): # passa um pouco e volta, como o surge
		var l := c.trim_prefix("cubic-bezier(").trim_suffix(")").split(",")
		return _bez(t, l[0].to_float(), l[1].to_float(), l[2].to_float(), l[3].to_float())
	return _bez(t, .25, .1, .25, 1)
static func _bez(x: float, x1: float, y1: float, x2: float, y2: float) -> float:
	var a := 0.0
	var b := 1.0
	var t := x
	for i in 14:
		t = (a + b) / 2
		if 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t < x: a = t
		else: b = t
	return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t
func _quadro_anim() -> void:
	for e: Elem in _vivos.keys():
		var d: Dictionary = _vivos[e]
		var t: float = (relogio - d.ini - d.atraso) / d.dur
		var acabou: bool = t >= d.n
		if t < 0: t = 0
		var v := int(t)
		var f := t - v
		if d.alterna and v % 2: f = 1 - f
		if acabou:
			_vivos.erase(e)
			e.anim = {}
			Pintura.lugar(e)
			Pintura.opacidade(e)
			if d.has("som"): Pintura.caixa(e)
			continue
		var a: Array = d.q
		# Quadros que faltam nas pontas valem o estilo do próprio elemento.
		var ini := [0.0, {}]
		var fim := [1.0, {}]
		for k in a:
			if k[0] <= f: ini = k
			if k[0] >= f:
				fim = k
				break
		var u := curva(d.curva, clampf((f - ini[0]) / maxf(fim[0] - ini[0], 1e-5), 0, 1))
		if ini[1].has("opacity") or fim[1].has("opacity"):
			var base := float(e.cs.get("opacity", "1"))
			e.anim.opacity = lerpf(float(ini[1].get("opacity", base)), float(fim[1].get("opacity", base)), u)
			Pintura.opacidade(e)
		if ini[1].has("transform") or fim[1].has("transform"):
			e.anim.transform = _entre(str(ini[1].get("transform", "")), str(fim[1].get("transform", "")), u, str(e.cs.get("transform", "")))
			Pintura.lugar(e)
		if ini[1].has("box-shadow") or fim[1].has("box-shadow"):
			d.som = true
			var alto := str((fim if fim[1].has("box-shadow") else ini)[1]["box-shadow"])
			Pintura.caixa(e, _fraca(Css.com_var(alto, e.cs._v), u if fim[1].has("box-shadow") else 1 - u))
# Do transform a para o b, com a mesma lista de funções; o lado que falta é a identidade.
static func _entre(a: String, b: String, u: float, base: String) -> String:
	if a == "" and base != "none": a = base
	if b == "" and base != "none": b = base
	var la := Css.separa(a, " ") if a else PackedStringArray()
	var lb := Css.separa(b, " ") if b else PackedStringArray()
	var r := PackedStringArray()
	for i in maxi(la.size(), lb.size()):
		var x := la[i] if i < la.size() else ""
		var y := lb[i] if i < lb.size() else ""
		var nome := (x if x else y).get_slice("(", 0)
		var va := x.get_slice("(", 1).trim_suffix(")").split(",") if x else PackedStringArray()
		var vb := y.get_slice("(", 1).trim_suffix(")").split(",") if y else PackedStringArray()
		var s := PackedStringArray()
		for k in maxi(va.size(), vb.size()):
			var p := va[k] if k < va.size() else vb[k]
			var uni := RegEx.create_from_string("[a-z%]+$").search(vb[k] if k < vb.size() else p)
			var nulo := 1.0 if nome.begins_with("scale") else 0.0
			s.append(str(lerpf(va[k].to_float() if k < va.size() else nulo, vb[k].to_float() if k < vb.size() else nulo, u)) + (uni.get_string() if uni else ""))
		r.append(nome + "(" + ",".join(s) + ")")
	return " ".join(r)
static func _fraca(s: String, u: float) -> String: # a mesma sombra, com a força de u
	var r := PackedStringArray()
	for x in Css.separa(s, ","):
		var p := PackedStringArray()
		for y in Css.separa(x.strip_edges(), " "):
			if Css.eh_cor(y):
				var c := Css.cor(y)
				p.append("rgba(%d,%d,%d,%.3f)" % [c.r8, c.g8, c.b8, c.a * u])
			else: p.append(y)
		r.append(" ".join(p))
	return ",".join(r)
func _transita(e: Elem, a: Dictionary, b: Dictionary) -> void:
	var t := str(b.get("transition", "none"))
	if t == "none" or t == "" or not e.ci.has("r"): return
	for p in ["opacity", "transform"]:
		var va := str(a.get(p, "1" if p == "opacity" else ""))
		var vb := str(b.get(p, "1" if p == "opacity" else ""))
		if va == vb: continue
		for x in Css.separa(t, ","):
			var l := Css.separa(x.strip_edges(), " ")
			if l[0] == p or l[0] == "all" or l[0][0] in ".0123456789":
				var d := _seg(l[1] if l[0] == p or l[0] == "all" else l[0])
				for i in range(_trans.size() - 1, -1, -1):
					if _trans[i].e == e and _trans[i].p == p: _trans.remove_at(i)
				var de = e.anim.get(p, va)
				if d > 0: _trans.append({"e": e, "p": p, "de": str(de), "ate": vb, "ini": relogio, "dur": d})
				if d > 0: e.anim[p] = float(de) if p == "opacity" else str(de)
				break
func _quadro_trans() -> void:
	for i in range(_trans.size() - 1, -1, -1):
		var d: Dictionary = _trans[i]
		var e: Elem = d.e
		var u := clampf((relogio - d.ini) / d.dur, 0, 1)
		if u >= 1 or not e.ci.has("r"):
			e.anim.erase(d.p)
			_trans.remove_at(i)
		else: e.anim[d.p] = lerpf(float(d.de), float(d.ate), curva("ease", u)) if d.p == "opacity" else _entre(d.de, d.ate, curva("ease", u), "none")
		if e.ci.has("r"):
			if d.p == "opacity": Pintura.opacidade(e)
			else: Pintura.lugar(e)

func _process(dt: float) -> void:
	relogio += dt
	if size.x != Css.vw or size.y != Css.vh: _tudo = true
	if _tudo or _sujos or _tracar or _repinta: atualizar()
	if Tela_.pagina == self: Tela_.quadro()
	if _vivos: _quadro_anim()
	if _trans: _quadro_trans()

# ---------- cursor e eventos ----------
# O elemento embaixo do ponto, do que está por cima para o que está por baixo.
func em(p: Vector2) -> Elem:
	if not raiz: return null
	for f: Elem in fixos:
		var r := _em(f, p, retangulo(f.pai).position)
		if r: return r
	return _em(raiz, p, Vector2.ZERO)
func _em(e: Elem, p: Vector2, o: Vector2) -> Elem:
	if Tracado.some(e) or not e.ci.has("r") or e.cs.get("visibility", "visible") == "hidden": return null
	o += Vector2(e.x, e.y)
	var t := str(e.cs.get("transform", ""))
	if t != "" and t != "none" or e.cs.has("translate"):
		var g := origem_t(e, t)
		p = o + g.affine_inverse() * (p - o)
	var dentro := Rect2(o, Vector2(e.w, e.h)).has_point(p)
	if e.cs.get("overflow", "visible") != "visible" and not dentro: return null
	var l := e.filhos.duplicate()
	l.reverse()
	if l.size() > 1: l.sort_custom(func(a, b): return a._ordem > b._ordem)
	for f in l:
		if f.tag == "#t": continue
		var r := _em(f, p, o - Vector2(0, e.rola if e.ci.has("s") else 0.0))
		if r: return r
	if not dentro or e.cs.get("pointer-events", "auto") == "none": return null
	return e.pai if e.pseudo else e
static func origem_t(e: Elem, t: String) -> Transform2D:
	var o := Pintura.origem(e)
	return Transform2D(0, o) * Pintura.transforma(e, t) * Transform2D(0, -o)
# Canto do elemento na tela (getBoundingClientRect, sem transform).
func retangulo(e: Elem) -> Rect2:
	var p := Vector2(e.x, e.y)
	var c := e.pai
	while c:
		p += Vector2(c.x, c.y - (c.rola if c.ci.has("s") else 0.0))
		c = c.pai
	return Rect2(p, Vector2(e.w, e.h))

func ouvir(e: Elem, tipo: String, f: Callable) -> void:
	if not e.ouvidos.has(tipo): e.ouvidos[tipo] = []
	e.ouvidos[tipo].append(f)
# Sobe do alvo até a raiz. ev.para = true interrompe.
func avisar(tipo: String, e: Elem, ev := {}) -> void:
	ev.tipo = tipo
	ev.alvo = e
	var c := e
	var l := [] # todos de uma vez: um ouvinte pode tirar da página os que vêm depois
	while c:
		l.append_array(c.ouvidos.get(tipo, []))
		c = c.pai
	for f: Callable in l:
		f.call(ev)
		if ev.get("para", false): return

func _cursor_em(e: Elem) -> void:
	var nova: Array[Elem] = []
	var c := e
	while c:
		nova.append(c)
		c = c.pai
	for x in _cadeia:
		if x.pag and not nova.has(x):
			x.sobre = false
			if css.muda_com_cursor(x): sujar(x)
	for x in nova:
		if not x.sobre:
			x.sobre = true
			if css.muda_com_cursor(x): sujar(x)
	_cadeia = nova
	alvo = e
	var m := "auto"
	if e: m = str(e.cs.get("cursor", "auto"))
	mouse_default_cursor_shape = {"pointer": Control.CURSOR_POINTING_HAND, "grab": Control.CURSOR_DRAG, "grabbing": Control.CURSOR_CAN_DROP}.get(m, Control.CURSOR_ARROW)

func _gui_input(ev: InputEvent) -> void:
	if not raiz: return
	if ev is InputEventMouseMotion:
		cursor_px = ev.position
		if _arrasta: _arrastar(ev)
		var e := em(ev.position)
		if e != alvo: _cursor_em(e)
		avisar("mousemove", e if e else raiz, {"x": ev.position.x, "y": ev.position.y, "dx": ev.relative.x, "dy": ev.relative.y, "botoes": ev.button_mask, "shift": ev.shift_pressed})
	elif ev is InputEventMouseButton:
		cursor_px = ev.position
		var e := em(ev.position)
		if e != alvo: _cursor_em(e)
		if ev.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			if ev.pressed and Foto.ativo and not (e and e.perto(".fui")): Foto.roda(1 if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN else -1)
			elif ev.pressed: rolar(e, (-1 if ev.button_index == MOUSE_BUTTON_WHEEL_UP else 1) * 100.0 * maxf(ev.factor, 1.0))
			return
		var d := {"x": ev.position.x, "y": ev.position.y, "botao": {MOUSE_BUTTON_LEFT: 0, MOUSE_BUTTON_MIDDLE: 1, MOUSE_BUTTON_RIGHT: 2}.get(ev.button_index, 3), "shift": ev.shift_pressed}
		if ev.pressed: apertar(e, d)
		else: soltar_botao(e, d)
	accept_event()
func apertar(e: Elem, d: Dictionary) -> void:
	teclado = false
	if d.botao == 0:
		_apertado = e
		var c := e
		while c:
			if not c.preso:
				c.preso = true
				if css.muda_com_cursor(c): sujar(c)
			c = c.pai
		if e and e.tag == "input" and e.atr.get("type", "text") == "range":
			_arrasta = e
			_valor_em(e, d.x)
		var b := _na_barra(e, Vector2(d.x, d.y))
		if b: _arrasta = b
		var f := e
		while f and not focavel(f): f = f.pai
		focar(f)
	if e: avisar("mousedown", e, d.duplicate())
func soltar_botao(e: Elem, d: Dictionary) -> void:
	if d.botao == 0:
		var c := _apertado
		while c:
			if c.preso:
				c.preso = false
				if css.muda_com_cursor(c): sujar(c)
			c = c.pai
	if e: avisar("mouseup", e, d.duplicate())
	if d.botao == 0:
		var era := _apertado
		_apertado = null
		if _arrasta:
			if _arrasta.tag == "input": avisar("change", _arrasta)
			_arrasta = null
			return
		# O clique vale no ancestral comum de onde apertou e soltou.
		var c := e
		while c and era:
			var k := era
			while k and k != c: k = k.pai
			if k == c: break
			c = c.pai
		if c and era: clicar(c, d)
func clicar(e: Elem, d := {}) -> void:
	var ds := e.perto("button,input,label,summary,a")
	if ds and ds.tag == "button" and ds.atr.has("disabled"): return
	avisar("click", e, d.duplicate())
	if not ds or not ds.pag: return
	if ds.tag == "label":
		var i := ds.achar("input,select")
		if i: _marcar(i)
	elif ds.tag == "input": _marcar(ds)
	elif ds.tag == "summary":
		var p := ds.pai
		if p.atr.has("open"): p.atr.erase("open")
		else: p.atr["open"] = ""
		sujar(p)
		_marca(p)
	elif ds.tag == "button":
		var f := ds.perto("form")
		if f and ds.atr.get("type", "submit") == "submit": avisar("submit", f)
func _marcar(i: Elem) -> void:
	match i.atr.get("type", "text"):
		"radio":
			if i.marcado: return
			var f := i.perto("form,section,body")
			for x in f.achar_todos("input"):
				if x.atr.get("name") == i.atr.get("name") and x.atr.get("type") == "radio" and x.marcado: marca(x, false)
			marca(i, true)
		"checkbox": marca(i, not i.marcado)
		_:
			focar(i)
			return
	avisar("input", i)
	avisar("change", i)
func marca(i: Elem, sim: bool) -> void:
	if i.marcado == sim: return
	i.marcado = sim
	sujar(i)
func _valor_em(e: Elem, px: float) -> void:
	var r := retangulo(e)
	var a := float(e.atr.get("min", 0))
	var b := float(e.atr.get("max", 100))
	var s := float(e.atr.get("step", 1))
	por_faixa(e, a + roundf(clampf((px - r.position.x - 8) / maxf(r.size.x - 16, 1), 0, 1) * (b - a) / s) * s)
func por_faixa(e: Elem, v: float) -> void:
	var s := float(e.atr.get("step", 1))
	var t := String.num(clampf(v, float(e.atr.get("min", 0)), float(e.atr.get("max", 100))), 0 if s == floorf(s) else 3)
	if e.valor == t: return
	e.valor = t
	_repinta[e] = true
	avisar("input", e)
func _na_barra(e: Elem, p: Vector2) -> Elem:
	while e:
		if e.ci.has("s") and e.cs.get("overflow") == "auto" and e.cheio > e.h + .5 and p.x > retangulo(e).end.x - 12: return e
		e = e.pai
	return null
func _arrastar(ev: InputEventMouseMotion) -> void:
	if _arrasta.tag == "input": _valor_em(_arrasta, ev.position.x)
	else: _rola(_arrasta, _arrasta.rola + ev.relative.y * _arrasta.cheio / _arrasta.h)
func rolar(e: Elem, d: float) -> void:
	while e:
		if e.ci.has("s") and e.cs.get("overflow") == "auto" and e.cheio > e.h + .5:
			var antes := e.rola
			_rola(e, e.rola + d)
			if e.rola != antes: return
		e = e.pai
func _rola(e: Elem, v: float) -> void:
	e.rola = clampf(v, 0, maxf(0, e.cheio - (e.h - Tracado.borda(e, "top") - Tracado.borda(e, "bottom"))))
	Pintura.rolagem(e)
	_campos_de(e)

# ---------- foco e teclado ----------
static func focavel(e: Elem) -> bool: return (e.tag in ["button", "input", "a", "summary", "select"] or e.atr.has("tabindex")) and not e.atr.has("disabled")
func focar(e: Elem) -> void:
	if focado == e: return
	if focado and focado.pag:
		focado.foco = false
		sujar(focado)
		if focado.campo: focado.campo.release_focus()
	focado = e
	if e:
		e.foco = teclado
		if teclado: sujar(e)
		avisar("focus", e)
		if e.campo: e.campo.grab_focus()
func _todos_foco(e: Elem, l: Array[Elem]) -> void:
	if Tracado.some(e) or e.tag == "#t" or not e.ci.has("r"): return
	if focavel(e): l.append(e)
	for f in e.filhos: _todos_foco(f, l)
func _unhandled_key_input(ev: InputEvent) -> void:
	if Tela_.pagina == self and ev is InputEventKey and ev.pressed and not ev.echo and ev.keycode == KEY_F11: # tela cheia, em qualquer lugar do jogo
		Menus.cheia()
		return get_viewport().set_input_as_handled()
	if Tela_.pagina == self and ev is InputEventKey and Foto.tecla(ev): return get_viewport().set_input_as_handled()
	if J.estado == "jogo" or not ev is InputEventKey or not ev.pressed: return
	if Tela_.pagina == self and CenaMenu.pula(): return get_viewport().set_input_as_handled()
	if tecla(ev): get_viewport().set_input_as_handled()
# Tab, setas, Enter e Espaço, onde a página está à frente. Devolve se usou a tecla.
func tecla(ev: InputEventKey) -> bool:
	if not ev.pressed: return false
	var c := ev.keycode
	if c == KEY_TAB:
		var l: Array[Elem] = []
		_todos_foco(raiz, l)
		if l.is_empty(): return true
		var i := l.find(focado)
		teclado = true
		focar(l[posmod(i + (-1 if ev.shift_pressed else 1), l.size())])
		_mostra(focado)
		return true
	if not focado or not focado.pag: return false
	if c in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE] and not focado.campo:
		clicar(focado, {"shift": ev.shift_pressed})
		return true
	if c in [KEY_ENTER, KEY_KP_ENTER] and focado.campo:
		var f := focado.perto("form")
		if f: avisar("submit", f)
		return true
	if focado.tag == "input" and focado.atr.get("type") == "range" and c in [KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN]:
		por_faixa(focado, focado.valor.to_float() + float(focado.atr.get("step", 1)) * (1 if c in [KEY_RIGHT, KEY_UP] else -1))
		return true
	if focado.tag == "input" and focado.atr.get("type") == "radio" and c in [KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN]:
		var l: Array = focado.perto("form,section,body").achar_todos("input").filter(func(x): return x.atr.get("name") == focado.atr.get("name") and x.atr.get("type") == "radio")
		var x: Elem = l[posmod(l.find(focado) + (1 if c in [KEY_RIGHT, KEY_DOWN] else -1), l.size())]
		teclado = true
		focar(x)
		_marcar(x)
		return true
	return false
func _mostra(e: Elem) -> void: # rola até o elemento aparecer
	var p := e.pai
	while p:
		if p.ci.has("s"):
			var r := retangulo(e)
			var c := retangulo(p)
			if r.position.y < c.position.y: _rola(p, p.rola + r.position.y - c.position.y - 8)
			elif r.end.y > c.end.y: _rola(p, p.rola + r.end.y - c.end.y + 8)
		p = p.pai

# ---------- campos de texto ----------
# O texto digitado fica num LineEdit de verdade, por cima: cursor, seleção, acento e área de transferência vêm prontos.
func _por_campo(e: Elem) -> void:
	if e.tag != "input" or not e.atr.get("type", "text") in ["text", "search", "number"]: return
	if not e.campo:
		var l := LineEdit.new()
		e.campo = l
		l.flat = true
		for k in ["normal", "focus", "read_only"]: l.add_theme_stylebox_override(k, StyleBoxEmpty.new())
		l.text = e.valor
		l.placeholder_text = str(e.atr.get("placeholder", ""))
		l.max_length = int(e.atr.get("maxlength", 0))
		l.caret_blink = true
		l.text_changed.connect(func(t):
			e.valor = t
			avisar("input", e))
		l.focus_entered.connect(func(): if focado != e: focar(e))
		l.gui_input.connect(func(ev):
			if ev is InputEventKey and ev.pressed and ev.keycode in [KEY_TAB, KEY_ENTER, KEY_KP_ENTER] and tecla(ev): l.accept_event())
		add_child(l)
		if focado == e: l.grab_focus() # focar() veio antes de o campo existir
	var c: LineEdit = e.campo
	var q := Tracado.moldura(e)
	var r := retangulo(e)
	c.position = r.position + Vector2(q[3], q[0])
	c.size = r.size - Vector2(q[1] + q[3], q[0] + q[2])
	c.add_theme_constant_override("minimum_character_width", 0)
	c.add_theme_font_override("font", Letra.fonte(e.cs.get("font-weight", 400)))
	c.add_theme_font_size_override("font_size", roundi(Tracado.fs(e)))
	c.add_theme_color_override("font_color", e.cs.get("color", Color.WHITE))
	c.add_theme_color_override("caret_color", e.cs.get("color", Color.WHITE))
	c.add_theme_color_override("font_placeholder_color", Color("757575"))
	if c.text != e.valor: c.text = e.valor
func _campos_de(e: Elem) -> void:
	for f in e.filhos:
		if f.campo: _por_campo(f)
		_campos_de(f)
