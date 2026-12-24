class_name Tracado
# Posição e tamanho de cada elemento, pelas regras do navegador que o jogo usa: bloco, linha de texto, flex, grid e absoluto.
# e.x, e.y, e.w, e.h são a caixa de borda, em relação à caixa de borda do pai. Largura entra pronta em traca(); altura entra pronta ou NAN.

static func barra_rola(e: Elem) -> float: return 10.0 if e.cs.get("scrollbar-width", "") == "thin" else 15.0 # medidas do navegador no Windows
const LINHA := ["inline", "inline-block", "inline-flex", "inline-grid"]

static func disp(e: Elem) -> String: return e.cs.get("display", "inline")
static func fora(e: Elem) -> bool: return e.tag != "#t" and e.cs.get("position", "static") in ["absolute", "fixed"]
static func some(e: Elem) -> bool: return e.tag != "#t" and e.cs.get("display", "inline") == "none"
static func em_linha(e: Elem) -> bool: return e.tag == "#t" or disp(e) in LINHA
static func fs(e: Elem) -> float: return e.cs.get("font-size", 15.0)

static func lado(e: Elem, p: String, base: float) -> float:
	var v = e.cs.get(p)
	if v == null: return 0.0
	var m := Css.medida(v, base, fs(e))
	return 0.0 if is_nan(m) else m
static func borda(e: Elem, l: String) -> float: # borda de 1,5 px vira 1: o navegador corta no pixel
	var v := lado(e, "border-" + l + "-width", 0)
	return floorf(v) if v > 1 else v

# Bordas e enchimento: [cima, direita, baixo, esquerda]. Fica no próprio estilo, que é dividido entre os iguais; com % depende do bloco de fora.
static func moldura(e: Elem, base := 0.0) -> Array:
	var cs := e.cs
	if cs.has("_mold"): return cs._mold
	var m := [borda(e, "top") + lado(e, "padding-top", base), borda(e, "right") + lado(e, "padding-right", base), borda(e, "bottom") + lado(e, "padding-bottom", base), borda(e, "left") + lado(e, "padding-left", base)]
	if e.tag != "#t": cs["_mold"] = m
	return m
const _MARGEM := {"top": "margin-top", "right": "margin-right", "bottom": "margin-bottom", "left": "margin-left"}
static func margem(e: Elem, l: String, base := 0.0) -> float:
	var v = e.cs.get(_MARGEM[l])
	return 0.0 if v == null or v == "0" else lado(e, _MARGEM[l], base)
static func auto(e: Elem, l: String) -> bool: return e.tag != "#t" and e.cs.get("margin-" + l) == "auto"

# Medida pedida no estilo, já em caixa de borda; NAN se automática. pct_ok: a base serve para %.
static func pedida(e: Elem, p: String, base: float, pct_ok := true) -> float:
	var v = e.cs.get(p)
	if v == null or v == "auto" or v == "none": return NAN
	if not pct_ok and str(v).contains("%"): return NAN
	var m := Css.medida(v, base, fs(e))
	if e.cs.get("box-sizing", "content-box") == "content-box" and not is_nan(m): # o * da página não alcança ::before e ::after
		var q := moldura(e)
		m += q[1] + q[3] if p.contains("width") else q[0] + q[2]
	return m
static func prende(e: Elem, eixo: String, v: float, base: float, pct_ok := true) -> float:
	var mx := pedida(e, "max-" + eixo, base, pct_ok)
	var mn := pedida(e, "min-" + eixo, base, pct_ok)
	if not is_nan(mx): v = minf(v, mx)
	if not is_nan(mn): v = maxf(v, mn)
	return v

# Tamanho natural de imagem, svg, canvas e campos.
static func natural(e: Elem) -> Vector2:
	match e.tag:
		"img":
			if e.atr.has("width") and e.atr.has("height"): return Vector2(float(e.atr.width), float(e.atr.height))
			var t := Pintura.imagem(str(e.atr.get("src", "")))
			return t.get_size() if t else Vector2.ZERO
		"canvas": return Vector2(float(e.atr.get("width", 300)), float(e.atr.get("height", 150)))
		"svg": return Vector2(float(e.atr.get("width", 300)), float(e.atr.get("height", 150)))
		"input":
			match e.atr.get("type", "text"):
				"range": return Vector2(129, 16)
				"radio", "checkbox": return Vector2(13, 13)
				"color": return Vector2(50, 27)
			var a := entrelinha(e)
			var q := moldura(e)
			return Vector2(20 * fs(e) * .55 + q[1] + q[3], a.x + a.y + q[0] + q[2])
	return Vector2.ZERO
static func trocado(e: Elem) -> bool: return e.tag in ["img", "svg", "canvas", "input"]
static func razao(e: Elem) -> float:
	var r = e.cs.get("aspect-ratio")
	if r != null and r != "auto": return float(r)
	if e.tag in ["img", "canvas"] or e.tag == "svg" and e.atr.has("viewBox") and not e.atr.has("width"):
		if e.tag == "svg":
			var v := str(e.atr.viewBox).split(" ")
			return v[2].to_float() / v[3].to_float()
		var n := natural(e)
		return n.x / n.y if n.y > 0 else 0.0
	return 0.0

# ---------- larguras próprias: [mínima, máxima], em caixa de borda ----------
static func larguras(e: Elem) -> Vector2:
	if e._max >= 0: return Vector2(e._min, e._max)
	var r := _larguras(e)
	e._min = r.x
	e._max = r.y
	return r
static func _larguras(e: Elem) -> Vector2:
	if e.tag == "#t": return _larg_texto(e)
	var q := moldura(e)
	var m: float = q[1] + q[3]
	var w := pedida(e, "width", 0, false)
	if not is_nan(w):
		w = maxf(prende(e, "width", w, 0, false), m)
		return Vector2(w, w)
	if trocado(e):
		var n := natural(e)
		var h := pedida(e, "height", 0, false)
		var k := razao(e)
		if not is_nan(h) and k > 0: n.x = h * k
		if e.cs.has("width") and str(e.cs.width).contains("%"): return Vector2(prende(e, "width", 0, 0, false), n.x)
		n.x = prende(e, "width", n.x, 0, false)
		return Vector2(n.x, n.x)
	var r := Vector2.ZERO
	var d := disp(e)
	var col: float = lado(e, "column-gap", 0)
	if d == "flex":
		var coluna: bool = str(e.cs.get("flex-direction", "row")).begins_with("column")
		var quebra: bool = e.cs.get("flex-wrap", "nowrap") == "wrap"
		var n := 0
		for f in itens(e):
			var c := _com_margem(f)
			var base := pedida(f, "flex-basis", 0, false) if f.tag != "#t" else NAN
			if not coluna and not is_nan(base) and f.cs.get("flex-basis") != "0px": c.y = maxf(base, c.x)
			if coluna: r = Vector2(maxf(r.x, c.x), maxf(r.y, c.y))
			else:
				if quebra: r.x = maxf(r.x, c.x)
				else: r.x += c.x
				r.y += c.y
			n += 1
		if not coluna and n > 1:
			if not quebra: r.x += col * (n - 1)
			r.y += col * (n - 1)
	elif d == "grid":
		var g := Grade.new(e, NAN, NAN)
		r = g.proprias()
	else:
		var linha := Vector2.ZERO # x: maior palavra, y: soma
		var tem_linha := false
		var solta_ := false # espaço à espera do próximo pedaço
		for f in e.filhos:
			if some(f) or fora(f): continue
			if em_linha(f):
				tem_linha = true
				if f.tag == "br":
					r.y = maxf(r.y, linha.y)
					linha = Vector2.ZERO
					solta_ = false
					continue
				var c := _com_margem(f)
				var pt := pontas(f)
				if (solta_ or pt[0]) and linha.y > 0 and c.y > 0: linha.y += espaco(e)
				solta_ = pt[1] or c.y == 0 and solta_
				r.x = maxf(r.x, c.x)
				linha.y += c.y
				if e.cs.get("white-space", "normal") == "nowrap": r.x = maxf(r.x, linha.y)
			else:
				r.y = maxf(r.y, linha.y)
				linha = Vector2.ZERO
				var c := _com_margem(f)
				r = Vector2(maxf(r.x, c.x), maxf(r.y, c.y))
		if tem_linha: r.y = maxf(r.y, linha.y)
	r += Vector2(m, m)
	r.x = prende(e, "width", r.x, 0, false)
	r.y = prende(e, "width", r.y, 0, false)
	r.y = maxf(r.x, r.y)
	return r
# O pedaço começa com espaço? Termina com espaço?
static func pontas(e: Elem) -> Array:
	if e.tag == "#t":
		var l := palavras(e)
		return [l.size() > 0 and l[0][2], l.size() > 0 and l[-1][0] == "" and l[-1][2]]
	if trocado(e) or disp(e) != "inline" or e.filhos.is_empty(): return [false, false]
	return [pontas(e.filhos[0])[0], pontas(e.filhos[-1])[1]]
static func _com_margem(f: Elem) -> Vector2:
	var c := larguras(f)
	if f.tag == "#t": return c
	var g := margem(f, "left") + margem(f, "right")
	return c + Vector2(g, g)

# ---------- texto ----------
static func transforma(e: Elem, t: String) -> String:
	match e.cs.get("text-transform", "none"):
		"uppercase": return t.to_upper()
	return t
# Palavras de um texto: [texto, largura, espaço antes?, quebra obrigatória?]. O espaço à esquerda é só uma marca.
static func palavras(t: Elem) -> Array:
	var p := t.pai
	var cs := p.cs
	var ch := "%s|%s|%s|%s|%s" % [t.cru, cs.get("font-size"), cs.get("font-weight", 400), cs.get("letter-spacing", 0.0), cs.get("text-transform", "")]
	if t._pal_k == ch: return t._pal
	t._pal_k = ch
	var l := []
	var s := transforma(p, t.cru)
	var pre: bool = str(cs.get("white-space", "normal")).begins_with("pre")
	var a := ""
	var esp := false
	for i in s.length():
		var c := s.unicode_at(i)
		if c == 32 or c == 10 or c == 9 or c == 13:
			if a != "":
				l.append([a, 0.0, esp, false])
				a = ""
				esp = false
			if c == 10 and pre:
				l.append(["", 0.0, false, true])
				esp = false
			else: esp = true
		else:
			a += s[i]
			if c == 45 and a.length() > 1 and i + 1 < s.length() and s.unicode_at(i + 1) > 57: # depois do hífen pode quebrar
				l.append([a, 0.0, esp, false, true])
				a = ""
				esp = false
	if a != "": l.append([a, 0.0, esp, false])
	elif esp: l.append(["", 0.0, true, false])
	for q in l: if q[0] != "": q[1] = _med(p, q[0]).w
	t._pal = l
	return l
static func _med(p: Elem, s: String) -> Dictionary: return Letra.mede(s, p.cs.get("font-weight", 400), fs(p), p.cs.get("font-style", "normal") == "italic", p.cs.get("letter-spacing", 0.0), p.cs.has("font-variant-numeric"))
static func espaco(p: Elem) -> float: return _med(p, " ").w
static func _larg_texto(t: Elem) -> Vector2:
	var r := Vector2.ZERO
	var linha := 0.0
	var sp := espaco(t.pai)
	var solto: bool = t.pai.cs.get("overflow-wrap", "") == "anywhere"
	for q in palavras(t):
		if q[3]:
			r.y = maxf(r.y, linha)
			linha = 0
			continue
		if q[0] == "": continue
		r.x = maxf(r.x, fs(t.pai) if solto else q[1])
		linha += q[1] + (sp if q[2] and linha > 0 else 0.0)
	r.y = maxf(r.y, linha)
	if t.pai.cs.get("white-space", "normal") == "nowrap": r.x = r.y
	return r
# Altura da linha: [acima da base, abaixo da base].
static func entrelinha(e: Elem) -> Vector2:
	var a := Letra.altura(fs(e))
	var l: Vector2 = e.cs.get("line-height", Vector2(-1, 0))
	var h: float = a.x + a.y + Letra.vao(fs(e)) if l.x < 0 else l.x * fs(e) + l.y
	var sobra := h - a.x - a.y
	var cima := floorf(sobra / 2.0)
	return Vector2(a.x + cima, h - a.x - cima)

# ---------- traçado ----------
# Filhos que contam no fluxo de flex e grid; texto solto entre eles vira um item.
static func itens(e: Elem) -> Array[Elem]:
	var r: Array[Elem] = []
	for f in e.filhos:
		if f.tag == "#t":
			if f.cru.strip_edges() == "": continue
		elif some(f) or fora(f): continue
		elif disp(f) == "contents": # a caixa some, os filhos valem como filhos do pai
			f.x = 0
			f.y = 0
			f.w = 0
			f.h = 0
			r.append_array(itens(f))
			continue
		r.append(f)
	return r

static func traca(e: Elem, w: float, h := NAN) -> void:
	# Nada mudou aqui dentro e o pedido é o mesmo: o que está feito serve. Grid, flex e rolagem medem o mesmo trecho mais de uma vez.
	if e._feito and e._pw_ == w and (e._ph_ == h or is_nan(h) and is_nan(e._ph_)): return
	if e._feito and e._pw_ == w and is_nan(e._ph_) and not e._pct and not trocado(e) and e.tag != "#t" and e.tag != "button" and disp(e) in ["block", "list-item"] and e.cs.get("overflow", "visible") == "visible":
		e._ph_ = h # bloco comum só esticado: o conteúdo não sai do lugar
		e._eh = h
		e.h = h
		return
	e._feito = true
	e._pw_ = w
	e._ph_ = h
	e._pct = false
	e._ew = w
	e._eh = h
	if e.tag == "#t": # item solto de flex ou grid: uma caixa de texto só
		_linhas_soltas(e, w)
		return
	e.w = w
	var q := moldura(e)
	var bh: float = borda(e, "top") + borda(e, "bottom")
	if trocado(e):
		if is_nan(h):
			h = pedida(e, "height", 0, false)
			var k := razao(e)
			if is_nan(h): h = w / k if k > 0 else natural(e).y
		e.h = h
		e.base = h
		return
	if is_nan(h):
		var r := str(e.cs.get("aspect-ratio", "auto"))
		if r != "auto": h = w / float(r)
		e._eh = h
	var rola_: bool = e.cs.get("overflow", "visible") == "auto"
	# Lista comprida com limite de altura: quase sempre rola, então já começa com a barra.
	var teto := h if not is_nan(h) else pedida(e, "max-height", _altura_cb(e), not is_nan(_altura_cb(e))) if rola_ else NAN
	var aposta: bool = rola_ and not is_nan(teto) and (e._barra or e.filhos.size() > 8)
	var c: float = _conteudo(e, w - q[1] - q[3] - (barra_rola(e) if aposta else 0.0), h - q[0] - q[2])
	if aposta and c + q[0] + q[2] <= teto + .5:
		aposta = false
		c = _conteudo(e, w - q[1] - q[3], h - q[0] - q[2])
	var pede: float = c + q[0] + q[2]
	var fim: float = h if not is_nan(h) else prende(e, "height", pede, _altura_cb(e), not is_nan(_altura_cb(e)))
	e._barra = rola_ and pede > fim + .5
	if e._barra and not aposta: # a barra ocupa lugar: mede de novo mais estreito
		c = _conteudo(e, w - q[1] - q[3] - barra_rola(e), h - q[0] - q[2])
		pede = c + q[0] + q[2]
	elif e.tag == "button" and not disp(e) in ["flex", "grid"] and fim > pede + .01: # botão centra o que tem dentro
		var d: float = (fim - pede) / 2
		for f in e.filhos: if f.tag == "#t" or not some(f) and not fora(f): f.y += d
		if e.base >= 0: e.base += d
	e.h = maxf(fim, bh)
	e.cheio = pede - bh
	if rola_: e.rola = clampf(e.rola, 0, maxf(0, e.cheio - (e.h - bh)))
# Altura definida do bloco de fora, para % e vh; NAN se ela depende do conteúdo.
static func _altura_cb(e: Elem) -> float:
	var p := e.pai
	if not p: return Css.vh
	if e.cs.get("position") == "fixed": return Css.vh
	if fora(e):
		var c := bloco_de(e)
		return c.h - borda(c, "top") - borda(c, "bottom") if c else Css.vh
	var q := moldura(p)
	if not is_nan(p._eh): return p._eh - q[0] - q[2]
	var h := pedida(p, "height", 0, false)
	return h - q[0] - q[2] if not is_nan(h) else NAN

static func _conteudo(e: Elem, w: float, h: float) -> float:
	match disp(e):
		"flex", "inline-flex": return Flexivel.traca(e, w, h)
		"grid", "inline-grid": return Grade.new(e, w, h).traca()
	return _bloco(e, w, h)

# Largura de um bloco comum dentro de `disponivel`.
static func largura_em(e: Elem, disponivel: float, estica := true) -> float:
	if e.tag == "#t": return minf(maxf(larguras(e).x, disponivel), larguras(e).y)
	var w := pedida(e, "width", disponivel)
	if is_nan(w):
		if trocado(e): w = larguras(e).y
		else:
			var livre := disponivel - margem(e, "left", disponivel) - margem(e, "right", disponivel)
			if estica and str(e.cs.get("width", "auto")) == "auto": w = livre
			else:
				var l := larguras(e)
				w = minf(maxf(l.x, livre), l.y)
			var k := razao(e)
			if not estica and k > 0:
				var h := pedida(e, "height", 0, false)
				if not is_nan(h): w = h * k
	return maxf(prende(e, "width", w, disponivel), moldura(e)[1] + moldura(e)[3])
static func altura_em(e: Elem, base: float) -> float:
	if e.tag == "#t": return NAN
	var h := pedida(e, "height", base, not is_nan(base))
	if is_nan(h): return NAN
	return prende(e, "height", h, base, not is_nan(base))

static func _bloco(e: Elem, w: float, h: float) -> float:
	var q := moldura(e)
	var y := 0.0
	var m_ant := 0.0 # margem de baixo pendente
	var primeiro := true
	var bfc: bool = e.tag == "fieldset" or e.cs.get("overflow", "visible") != "visible" or fora(e) or not e.pai or not disp(e) in ["block", "list-item"] or disp(e.pai) in ["flex", "grid"]
	var cola_cima: bool = not bfc and q[0] == 0
	var cola_baixo: bool = not bfc and q[2] == 0 and is_nan(h)
	e._mt = 0.0
	e._mb = 0.0
	e.base = -1
	var i := 0
	var l := e.filhos
	while i < l.size():
		var f := l[i]
		if some(f):
			i += 1
			continue
		if em_linha(f) or fora(f):
			var grupo: Array[Elem] = []
			var util := false
			while i < l.size() and (some(l[i]) or em_linha(l[i]) or fora(l[i])):
				if not some(l[i]):
					grupo.append(l[i])
					if not fora(l[i]) and (l[i].tag != "#t" or l[i].cru.strip_edges() != ""): util = true
				i += 1
			if not util: # só espaço ou só absolutos
				for g in grupo:
					g.ye = q[0] + y + m_ant
					g.xe = q[3]
					if g.tag == "#t": g.frags = []
				continue
			y += m_ant
			m_ant = 0
			primeiro = false
			var r := Corrida.new(e, w)
			for g in grupo: r.entra(g)
			var a := r.fecha(q[3], q[0] + y)
			if e.base < 0: e.base = r.base
			y += a
			continue
		i += 1
		if str(f.cs.get("height", "")).contains("%"): e._pct = true
		var fw := largura_em(f, w, not f.tag in ["button", "legend"])
		traca(f, fw, altura_em(f, h))
		var mt := _junta(margem(f, "top", w), f._mt)
		var mb := _junta(margem(f, "bottom", w), f._mb)
		if not primeiro and f.h == 0 and disp(f) in ["block", "list-item"] and f.cs.get("overflow", "visible") == "visible" and moldura(f, w)[0] + moldura(f, w)[2] == 0: # bloco vazio: as margens dele somem nas dos vizinhos
			f.x = q[3] + margem(f, "left", w)
			f.y = q[0] + y + _junta(m_ant, mt)
			m_ant = _junta(m_ant, _junta(mt, mb))
			continue
		if primeiro and cola_cima: e._mt = mt
		else: y += _junta(m_ant, mt)
		primeiro = false
		f.x = q[3] + margem(f, "left", w)
		if auto(f, "left"): f.x = q[3] + maxf(0, w - fw - margem(f, "right", w)) / (2.0 if auto(f, "right") else 1.0)
		f.y = q[0] + y
		if e.base < 0 and f.base >= 0: e.base = f.y + f.base
		y += f.h
		m_ant = mb
	if cola_baixo: e._mb = m_ant
	else: y += m_ant
	return y

# Margens vizinhas viram uma só: a maior; negativa desconta.
static func _junta(a: float, b: float) -> float: return maxf(maxf(a, b), 0) + minf(minf(a, b), 0)

static func _linhas_soltas(t: Elem, w: float) -> void:
	var r := Corrida.new(t.pai, w)
	r.entra(t)
	t.h = r.fecha(0, 0)
	t.base = r.base
	t.w = 0.0
	for f in t.frags: t.w = maxf(t.w, f[1] + f[3])
	t.w = maxf(t.w, 0)
	t.solto = true

# ---------- absolutos ----------
static func bloco_de(e: Elem) -> Elem:
	if e.cs.get("position") == "fixed": return null
	var p := e.pai
	while p and p.cs.get("position", "static") == "static" and not p.cs.has("_bloco"): p = p.pai
	return p
# Põe um absoluto no lugar, com tudo o que há fora dele já traçado.
static func poe_absoluto(e: Elem, retraca := true) -> void:
	var c := bloco_de(e)
	var cw := Css.vw
	var chh := Css.vh
	var ox := 0.0 # canto do bloco, na caixa do pai
	var oy := 0.0
	var p := e.pai
	if c:
		cw = c.w - borda(c, "left") - borda(c, "right")
		chh = c.h - borda(c, "top") - borda(c, "bottom")
		ox = borda(c, "left")
		oy = borda(c, "top")
	while p and p != c:
		ox -= p.x
		oy -= p.y
		p = p.pai
	var cs := e.cs
	var f := fs(e)
	var esq := Css.medida(cs.get("left"), cw, f)
	var dir := Css.medida(cs.get("right"), cw, f)
	var cima := Css.medida(cs.get("top"), chh, f)
	var baixo := Css.medida(cs.get("bottom"), chh, f)
	var ml := margem(e, "left", cw)
	var mr := margem(e, "right", cw)
	var mt := margem(e, "top", cw)
	var mb := margem(e, "bottom", cw)
	if retraca:
		var h := pedida(e, "height", chh)
		if is_nan(h) and not is_nan(cima) and not is_nan(baixo) and not trocado(e): h = chh - cima - baixo - mt - mb
		if not is_nan(h): h = prende(e, "height", h, chh)
		var w := pedida(e, "width", cw)
		if is_nan(w):
			var k := razao(e)
			if trocado(e): w = larguras(e).y
			elif not is_nan(esq) and not is_nan(dir): w = cw - esq - dir - ml - mr
			elif k > 0 and not is_nan(h): w = h * k
			else:
				var l := larguras(e)
				var livre := cw - (0.0 if is_nan(esq) else esq) - (0.0 if is_nan(dir) else dir) - ml - mr
				w = minf(maxf(l.x, livre), l.y)
		w = maxf(prende(e, "width", w, cw), 0)
		traca(e, w, h)
	if not is_nan(esq): e.x = ox + esq + ml
	elif not is_nan(dir): e.x = ox + cw - dir - mr - e.w
	else: e.x = _parado(e, "x", e.xe) + ml
	if not is_nan(cima): e.y = oy + cima + mt
	elif not is_nan(baixo): e.y = oy + chh - baixo - mb - e.h
	else: e.y = _parado(e, "y", e.ye) + mt
# Sem lugar pedido, o absoluto fica onde o alinhamento do pai flex ou grid o poria sozinho.
static func _parado(e: Elem, eixo: String, v: float) -> float:
	var p := e.pai
	var d := disp(p)
	if not d in ["flex", "grid"]: return v
	var q := moldura(p)
	var a: String = p.cs.get("align-items", "normal") if (eixo == "y") else p.cs.get("justify-content" if d == "flex" else "justify-items", "normal")
	var ini: float = q[0] if eixo == "y" else q[3]
	var livre: float = p.h - q[0] - q[2] - e.h if eixo == "y" else p.w - q[1] - q[3] - e.w
	return ini + (livre / 2 if a == "center" else livre if a in ["end", "flex-end"] else 0.0)

# ---------- uma corrida de texto e caixas em linha ----------
class Corrida:
	var dono: Elem
	var w: float
	var pecas := [] # [tipo, elem, largura, espaço antes, dados]: "p" palavra, "c" caixa, "(" abre, ")" fecha, "n" quebra, "a" absoluto
	var base := -1.0
	func _init(d: Elem, l: float) -> void:
		dono = d
		w = l
	func entra(e: Elem) -> void:
		if Tracado.some(e): return
		if e.tag == "#t":
			e.frags = []
			e.solto = false
			e.x = 0
			e.y = 0
			for q in Tracado.palavras(e):
				if q[3]: pecas.append(["n", e, 0.0, false, null])
				else: pecas.append(["p", e, q[1], q[2], q[0], q.size() > 4])
			return
		if e.tag == "br": pecas.append(["n", e, 0.0, false, null])
		elif Tracado.fora(e): pecas.append(["a", e, 0.0, false, null])
		elif Tracado.disp(e) == "inline" and not Tracado.trocado(e):
			var q := Tracado.moldura(e)
			pecas.append(["(", e, q[3] + Tracado.margem(e, "left"), false, null])
			for f in e.filhos: entra(f)
			pecas.append([")", e, q[1] + Tracado.margem(e, "right"), false, null])
		else:
			var l := Tracado.largura_em(e, w, false)
			Tracado.traca(e, l, Tracado.altura_em(e, NAN))
			pecas.append(["c", e, e.w + Tracado.margem(e, "left") + Tracado.margem(e, "right"), false, null])
	# Quebra em linhas e põe tudo no lugar, a partir de (x0, y0) na caixa do dono. Devolve a altura.
	func fecha(x0: float, y0: float) -> float:
		if dono.tag == "summary" and Tracado.disp(dono) == "list-item": pecas.push_front(["m", dono, Tracado.fs(dono) * 1.0593, false, null]) # o triângulo
		var reto: bool = dono.cs.get("white-space", "normal") == "nowrap"
		var linhas := [[]]
		var x := 0.0
		var i := 0
		var esp := false # há espaço pendente, colapsado
		var antes := false # o espaço ficou antes de uma caixa que abriu: ainda dá para quebrar ali
		while i < pecas.size():
			var p: Array = pecas[i]
			var linha: Array = linhas[-1]
			match p[0]:
				"n":
					linhas.append([])
					x = 0
					esp = false
				"a": linha.append([p, x])
				"p", "c":
					if p[3]: esp = true
					if p[0] == "p" and p[4] == "":
						i += 1
						continue
					var s := Tracado.espaco(p[1].pai) if esp and x > 0 else 0.0
					# quem está colado sem espaço vai junto
					var junto: float = p[2]
					var j := i + 1
					while j < pecas.size() and pecas[j][0] != "n" and pecas[j][0] != "c" and p[0] != "c" and not (p.size() > 5 and p[5]):
						if pecas[j][0] == "p" and pecas[j][3]: break
						if pecas[j][0] == "p" or pecas[j][0] == ")": junto += pecas[j][2]
						if pecas[j][0] == "(": break
						j += 1
					var hifen: bool = linha.size() > 0 and linha[-1][0].size() > 5 and linha[-1][0][5]
					var cola: bool = p[0] == "p" and not esp and not antes and x > 0 and _ultimo(linha) == "p" and not hifen
					if not reto and x > 0 and x + s + junto > w + .02 and not cola and (esp or antes or hifen or p[0] == "c" or _ultimo(linha) == "c"):
						var abre := []
						while linha and linha[-1][0][0] == "(": abre.push_front(linha.pop_back())
						linhas.append([])
						linha = linhas[-1]
						x = 0
						s = 0
						for a in abre:
							linha.append([a[0], x])
							x += a[0][2]
					elif p[0] == "p" and p[2] > w and p[1].pai.cs.get("overflow-wrap", "") == "anywhere" and p[4].length() > 1:
						var n: int = p[4].length() - 1
						while n > 1 and Tracado._med(p[1].pai, p[4].left(n)).w > w - x - s: n -= 1
						pecas[i] = ["p", p[1], Tracado._med(p[1].pai, p[4].left(n)).w, p[3], p[4].left(n)]
						pecas.insert(i + 1, ["p", p[1], Tracado._med(p[1].pai, p[4].substr(n)).w, true, p[4].substr(n)])
						continue
					x += s
					linha.append([p, x, s])
					x += p[2]
					esp = false
					antes = false
				_:
					if p[0] == "(" and esp and x > 0: # o espaço fica fora da caixa
						x += Tracado.espaco(p[1].pai)
						esp = false
						antes = true
					linha.append([p, x])
					x += p[2]
			i += 1
		if linhas.size() > 1 and linhas[-1].is_empty(): linhas.pop_back()
		var alinha: String = dono.cs.get("text-align", "left")
		var y := y0
		var forro := Tracado.entrelinha(dono)
		var abertos := {} # elemento em linha aberto → a caixa que já ocupou: [esquerda, topo, direita, base]
		for l: Array in linhas:
			var a := forro.x
			var d := forro.y
			var larg := 0.0
			for t in l:
				var p: Array = t[0]
				if p[0] != "a": larg = t[1] + p[2]
				if p[0] == "p" or p[0] == "(":
					var eu: Elem = p[1].pai if p[0] == "p" else p[1]
					var en := Tracado.entrelinha(eu)
					var s := _sobe(eu)
					a = maxf(a, en.x + s)
					d = maxf(d, en.y - s)
				elif p[0] == "c":
					var c: Elem = p[1]
					var mt := Tracado.margem(c, "top")
					var mb := Tracado.margem(c, "bottom")
					var b := _base_de(c)
					a = maxf(a, mt + b)
					d = maxf(d, c.h - b + mb)
			var dx := x0
			if alinha == "center": dx += maxf(0, (w - larg) / 2.0)
			elif alinha == "right": dx += maxf(0, w - larg)
			var by := y + a
			if base < 0: base = by
			for t in l:
				var p: Array = t[0]
				var e: Elem = p[1]
				var px: float = dx + t[1]
				match p[0]:
					"p":
						var s := _sobe(e.pai)
						var esq: float = t[2] if t.size() > 2 and p[3] else 0.0
						if e.frags and e.frags[-1][2] == by - s and e.frags[-1][4] == y: # mesma linha: um pedaço só, com o espaço no meio
							var u: Array = e.frags[-1]
							u[0] += (" " if px - u[1] - u[3] > .01 else "") + p[4]
							u[3] = px + p[2] - u[1]
						else: e.frags.append([(" " if esq else "") + p[4], px - esq, by - s, p[2] + esq, y])
					"c":
						e.x = px + Tracado.margem(e, "left")
						e.y = by - _base_de(e)
					"a":
						e.xe = x0
						e.ye = y
					"(":
						var h := Letra.altura(Tracado.fs(e))
						var q := Tracado.moldura(e)
						e.x = px + Tracado.margem(e, "left")
						e.y = by - _sobe(e) - h.x - q[0]
						e.h = h.x + h.y + q[0] + q[2]
						e.w = 0
						e.base = h.x + q[0]
						abertos[e] = [e.x, e.y, e.x, e.y + e.h]
					")":
						var c: Array = abertos[e]
						var h := Letra.altura(Tracado.fs(e))
						c[2] = maxf(c[2], px + p[2] - Tracado.margem(e, "right"))
						c[3] = maxf(c[3], by - _sobe(e) + h.y + Tracado.moldura(e)[2])
						e.x = c[0]
						e.w = c[2] - c[0]
						e.h = c[3] - e.y
						abertos.erase(e)
			for e in abertos: # continua na linha de baixo
				abertos[e][0] = minf(abertos[e][0], x0)
				abertos[e][2] = maxf(abertos[e][2], dx + larg)
			y += a + d
		# De coordenada da caixa do dono para a do pai de cada um.
		var canto := {}
		for p in pecas: if p[0] == "(": canto[p[1]] = Vector2(p[1].x, p[1].y)
		if canto:
			var feitos := {}
			for p in pecas:
				var e: Elem = p[1]
				if p[0] == ")" or p[0] == "n" and e.tag != "#t" or not canto.has(e.pai) or feitos.has(e): continue
				feitos[e] = true
				var o: Vector2 = canto[e.pai]
				if e.tag == "#t":
					for g in e.frags:
						g[1] -= o.x
						g[2] -= o.y
				elif p[0] == "a":
					e.xe -= o.x
					e.ye -= o.y
				else:
					e.x -= o.x
					e.y -= o.y
		return y - y0
	func _ultimo(l: Array) -> String:
		for k in range(l.size() - 1, -1, -1): if l[k][0][0] in ["p", "c"]: return l[k][0][0]
		return ""
	func _base_de(c: Elem) -> float:
		if Tracado.trocado(c) and c.tag != "input" or c.base < 0 or c.cs.get("overflow", "visible") != "visible": return c.h + Tracado.margem(c, "bottom")
		return c.base
	func _sobe(e: Elem) -> float:
		var s := 0.0
		while e and e != dono:
			if e.cs.get("vertical-align", "") == "super": s += Tracado.fs(e.pai) / 3.0
			e = e.pai
		return roundf(s)


# ---------- flex ----------
class Flexivel:
	static func traca(e: Elem, w: float, h: float) -> float:
		var col: bool = str(e.cs.get("flex-direction", "row")).begins_with("column")
		var quebra: bool = e.cs.get("flex-wrap", "nowrap") == "wrap"
		var q := Tracado.moldura(e)
		var gp := Tracado.lado(e, "row-gap" if col else "column-gap", w)
		var gs := Tracado.lado(e, "column-gap" if col else "row-gap", w)
		var just: String = e.cs.get("justify-content", "flex-start")
		var ali: String = e.cs.get("align-items", "stretch")
		var l := Tracado.itens(e)
		var principal := h if col else w
		var its := []
		for f in l:
			var t: bool = f.tag == "#t"
			var m0 := Tracado.margem(f, "top" if col else "left", w)
			var m1 := Tracado.margem(f, "bottom" if col else "right", w)
			var b := NAN
			var mn := 0.0
			var pede: String = f.cs.get("flex-basis", "auto") if not t else "auto"
			if pede != "auto" and not (pede.contains("%") and is_nan(principal)): b = Css.medida(pede, principal, Tracado.fs(f) if not t else 15.0)
			if col:
				var fw := _larg_col(f, w, ali)
				if is_nan(b) or is_nan(principal):
					Tracado.traca(f, fw, Tracado.altura_em(f, h))
					b = f.h
				if f.cs.get("overflow", "visible") == "visible" and not t:
					if f._ew != fw or not f._feito: Tracado.traca(f, fw)
					mn = f.h
				var pm := Tracado.pedida(f, "min-height", h, not is_nan(h)) if not t else NAN
				if not is_nan(pm): mn = pm
			else:
				var lg := Tracado.larguras(f)
				if is_nan(b):
					b = Tracado.pedida(f, "width", w) if not t else NAN
					if is_nan(b):
						b = lg.y
						var k := Tracado.razao(f) if not t else 0.0
						if k > 0 and not Tracado.trocado(f):
							var fh := Tracado.pedida(f, "height", h, not is_nan(h))
							if not is_nan(fh): b = fh * k
				else: b = maxf(b, Tracado.moldura(f)[1] + Tracado.moldura(f)[3])
				mn = lg.x if not t and f.cs.get("overflow", "visible") == "visible" or t else 0.0
				if not t:
					var pw := Tracado.pedida(f, "width", w)
					if not is_nan(pw): mn = minf(mn, pw)
					var pm := Tracado.pedida(f, "min-width", w)
					if not is_nan(pm): mn = pm
			var mx := INF
			if not t:
				var x := Tracado.pedida(f, "max-height" if col else "max-width", principal, not is_nan(principal))
				if not is_nan(x): mx = x
			its.append({"f": f, "b": b, "hip": clampf(b, mn, maxf(mn, mx)), "mn": mn, "mx": mx, "m": m0 + m1, "m0": m0, "g": float(f.cs.get("flex-grow", "0")) if not t else 0.0, "s": float(f.cs.get("flex-shrink", "1")) if not t else 1.0, "t": 0.0})
		var linhas := [[]]
		var soma := 0.0
		for it in its:
			var tam: float = it.hip + it.m
			if quebra and linhas[-1] and soma + gp + tam > principal + .02:
				linhas.append([])
				soma = 0
			soma += tam + (gp if linhas[-1] else 0.0)
			linhas[-1].append(it)
		if its.is_empty(): return 0.0
		var alt := []
		for ln: Array in linhas:
			_reparte(ln, principal, gp)
			var maior := 0.0
			var ba := 0.0
			var bd := 0.0
			for it in ln:
				var f: Elem = it.f
				if col:
					if f._ew != _larg_col(f, w, ali) or absf(f.h - it.t) > .01 or is_nan(f._eh) or not f._feito: Tracado.traca(f, _larg_col(f, w, ali), it.t)
					maior = maxf(maior, f.w + Tracado.margem(f, "left", w) + Tracado.margem(f, "right", w))
				else:
					Tracado.traca(f, it.t, Tracado.altura_em(f, h))
					var mt := Tracado.margem(f, "top", w)
					var mb := Tracado.margem(f, "bottom", w)
					if _alinha(f, ali) == "baseline" and f.base >= 0:
						ba = maxf(ba, f.base + mt)
						bd = maxf(bd, f.h - f.base + mb)
					else: maior = maxf(maior, f.h + mt + mb)
			alt.append([maxf(maior, ba + bd), ba])
		var cruz := w if col else h
		if linhas.size() == 1 and not quebra and not is_nan(cruz): alt[0][0] = cruz
		var tot := 0.0
		for a in alt: tot += a[0]
		tot += gs * (alt.size() - 1)
		var c := 0.0
		if quebra and not is_nan(cruz) and cruz > tot:
			var ac: String = e.cs.get("align-content", "stretch")
			if ac in ["stretch", "normal"]: for a in alt: a[0] += (cruz - tot) / alt.size()
			elif ac == "center": c = (cruz - tot) / 2
		var fim := 0.0
		for n in linhas.size():
			var ln: Array = linhas[n]
			var usa := gp * (ln.size() - 1)
			var autos := 0
			for it in ln:
				usa += it.t + it.m
				if Tracado.auto(it.f, "top" if col else "left"): autos += 1
				if Tracado.auto(it.f, "bottom" if col else "right"): autos += 1
			var livre := maxf(-1e9, (principal if not is_nan(principal) else usa) - usa)
			var p := 0.0
			var entre := gp
			if autos == 0:
				match just:
					"center": p = livre / 2
					"flex-end", "end": p = livre
					"space-between": if ln.size() > 1 and livre > 0: entre += livre / (ln.size() - 1)
					"space-around":
						if livre > 0:
							entre += livre / ln.size()
							p = livre / ln.size() / 2
			for it in ln:
				var f: Elem = it.f
				if autos and livre > 0 and Tracado.auto(f, "top" if col else "left"): p += livre / autos
				var a := _alinha(f, ali)
				var lin: float = alt[n][0]
				if col:
					var fm := Tracado.margem(f, "left", w) + Tracado.margem(f, "right", w)
					f.y = q[0] + p + it.m0
					f.x = q[3] + c + Tracado.margem(f, "left", w) + (0.0 if a in ["stretch", "flex-start", "start", "normal"] else (lin - f.w - fm) / (2.0 if a == "center" else 1.0))
				else:
					var mt := Tracado.margem(f, "top", w)
					var fm := mt + Tracado.margem(f, "bottom", w)
					if a == "stretch" and f.tag != "#t" and not Tracado.trocado(f) and is_nan(Tracado.pedida(f, "height", h, not is_nan(h))) and absf(f.h - (lin - fm)) > .01:
						Tracado.traca(f, it.t, Tracado.prende(f, "height", lin - fm, h, not is_nan(h)))
					f.x = q[3] + p + it.m0
					f.y = q[0] + c + mt
					if a == "center": f.y += (lin - f.h - fm) / 2
					elif a in ["flex-end", "end"]: f.y += lin - f.h - fm
					elif a == "baseline" and f.base >= 0: f.y = q[0] + c + alt[n][1] - f.base
				p += it.t + it.m + entre
				if autos and livre > 0 and Tracado.auto(f, "bottom" if col else "right"): p += livre / autos
				if n == 0 and it == ln[0]: e.base = f.y + maxf(f.base, 0)
			fim = maxf(fim, p - entre)
			c += alt[n][0] + gs
		return fim if col else c - gs
	static func _alinha(f: Elem, a: String) -> String: return f.cs.get("align-self", a) if f.tag != "#t" else a
	static func _larg_col(f: Elem, w: float, ali: String) -> float: return Tracado.largura_em(f, w, _alinha(f, ali) in ["stretch", "normal"])
	static func _reparte(ln: Array, total: float, gap: float) -> void:
		for it in ln: it.t = it.hip
		if is_nan(total): return
		var livre := total - gap * (ln.size() - 1)
		for it in ln: livre -= it.hip + it.m
		var cresce := livre > 0
		var presos := {}
		for it in ln: if (it.g if cresce else it.s) == 0: presos[it.f] = true
		for volta in 12:
			var resta := total - gap * (ln.size() - 1)
			var fator := 0.0
			for it in ln:
				resta -= it.m + (it.t if presos.has(it.f) else it.b)
				if not presos.has(it.f): fator += it.g if cresce else it.s * it.b
			if fator <= 0: break
			if cresce and fator < 1: resta *= fator
			var viol := 0.0
			for it in ln:
				if presos.has(it.f): continue
				var v: float = it.b + resta * (it.g if cresce else it.s * it.b) / fator
				it.t = clampf(v, it.mn, maxf(it.mn, it.mx))
				it.v = it.t - v
				viol += it.v
			var novo := false
			for it in ln:
				if presos.has(it.f): continue
				if absf(viol) < .001 or viol > 0 and it.v > 0 or viol < 0 and it.v < 0:
					presos[it.f] = true
					novo = true
			if absf(viol) < .001 or not novo: break


# ---------- grid ----------
class Grade:
	var e: Elem
	var w: float
	var h: float
	var its := [] # {f, c, cs, r, rs}
	var cols := [] # [mín, máx] em texto
	var rows := []
	var gx: float
	var gy: float
	static var _lidas := {}
	func _init(el: Elem, larg: float, alt: float) -> void:
		e = el
		w = larg
		h = alt
		gx = Tracado.lado(e, "column-gap", 0)
		gy = Tracado.lado(e, "row-gap", 0)
		cols = _faixas(str(e.cs.get("grid-template-columns", "none")))
		rows = _faixas(str(e.cs.get("grid-template-rows", "none")))
		_poe()
	func _faixas(t: String) -> Array:
		if t in ["none", ""]: return []
		if t.contains("auto-fill"):
			var d := t.substr(t.find(",") + 1)
			d = d.substr(0, d.rfind(")")).strip_edges()
			var f: Array = _um(d)
			var m := Css.medida(f[0], 0, Tracado.fs(e))
			if is_nan(w): return [f]
			var n := maxi(1, floori((w + gx) / (m + gx)))
			var r := []
			for i in n: r.append(f)
			return r
		if not _lidas.has(t):
			var r := []
			for x in Css.separa(t, " "):
				if x.begins_with("repeat("):
					var k := x.find(",")
					for i in x.substr(7, k - 7).to_int():
						for y in Css.separa(x.substr(k + 1, x.length() - k - 2).strip_edges(), " "): r.append(_um(y))
				else: r.append(_um(x))
			_lidas[t] = r
		return _lidas[t]
	static func _um(x: String) -> Array:
		if x.begins_with("minmax("):
			var l := Css.separa(x.substr(7, x.length() - 8), ",")
			return [l[0].strip_edges(), l[1].strip_edges()]
		if x.ends_with("fr"): return ["auto", x]
		return [x, x]
	static func _linha(v: String, n: int) -> Array: # [início, extensão]; -1 = automático
		var p := v.split("/")
		var a := p[0].strip_edges()
		var ini := -1
		var ext := 1
		if a.begins_with("span"): ext = a.substr(4).to_int()
		elif a.is_valid_int(): ini = a.to_int() - 1 if a.to_int() > 0 else n + a.to_int() + 1
		if p.size() > 1:
			var b := p[1].strip_edges()
			if b.begins_with("span"): ext = b.substr(4).to_int()
			elif b.is_valid_int():
				var f := b.to_int() - 1 if b.to_int() > 0 else n + b.to_int() + 1
				ext = maxi(1, f - ini)
		return [ini, ext]
	func _poe() -> void:
		var areas := {}
		var ta := str(e.cs.get("grid-template-areas", "none"))
		if ta != "none":
			var r := 0
			for m in RegEx.create_from_string("\"([^\"]*)\"").search_all(ta):
				var c := 0
				for n in m.get_string(1).split(" ", false):
					if not areas.has(n): areas[n] = [c, r, c, r]
					areas[n][2] = maxi(areas[n][2], c)
					areas[n][3] = r
					c += 1
				r += 1
			while rows.size() < r: rows.append(["auto", "auto"])
		var flui_col: bool = e.cs.get("grid-auto-flow", "row") == "column"
		var auto_c: Array = _um(str(e.cs.get("grid-auto-columns", "auto")))
		var nc := maxi(cols.size(), 1)
		var cheio := {}
		var livres := []
		for f in Tracado.itens(e):
			var it := {"f": f, "c": -1, "cs": 1, "r": -1, "rs": 1}
			if f.tag != "#t":
				var ga := str(f.cs.get("grid-area", "auto"))
				if areas.has(ga):
					var a: Array = areas[ga]
					it.c = a[0]
					it.r = a[1]
					it.cs = a[2] - a[0] + 1
					it.rs = a[3] - a[1] + 1
				if f.cs.has("grid-column"):
					var q := _linha(str(f.cs["grid-column"]), nc)
					it.c = q[0]
					it.cs = mini(q[1], maxi(nc, 1))
				if f.cs.has("grid-row"):
					var q := _linha(str(f.cs["grid-row"]), maxi(rows.size(), 1))
					it.r = q[0]
					it.rs = q[1]
			its.append(it)
			if it.c >= 0 and it.r >= 0: _ocupa(cheio, it)
		if flui_col:
			var c := 0
			for it in its:
				if it.r < 0: it.r = 0
				if it.c < 0: it.c = c
				c = it.c + it.cs
			nc = maxi(nc if cols else 0, c)
		else:
			# Linha pedida, coluna livre.
			for it in its:
				if it.r >= 0 and it.c < 0:
					var c := 0
					while not _cabe(cheio, c, it.r, it.cs, it.rs): c += 1
					it.c = c
					nc = maxi(nc, c + it.cs)
					_ocupa(cheio, it)
			var r := 0
			var c := 0
			for it in its:
				if it.r >= 0: continue
				if it.c >= 0:
					if it.c < c: r += 1
					c = it.c
					while not _cabe(cheio, c, r, it.cs, it.rs): r += 1
				else:
					while c + it.cs > nc or not _cabe(cheio, c, r, it.cs, it.rs):
						c += 1
						if c + it.cs > nc:
							c = 0
							r += 1
					it.c = c
				it.r = r
				_ocupa(cheio, it)
				c += it.cs
		cols = cols.duplicate()
		while cols.size() < nc: cols.append(auto_c)
		var nr := rows.size()
		for it in its: nr = maxi(nr, it.r + it.rs)
		rows = rows.duplicate()
		while rows.size() < nr: rows.append(["auto", "auto"])
	func _ocupa(d: Dictionary, it: Dictionary) -> void:
		for a in it.cs: for b in it.rs: d[Vector2i(it.c + a, it.r + b)] = true
	func _cabe(d: Dictionary, c: int, r: int, cs: int, rs: int) -> bool:
		for a in cs: for b in rs: if d.has(Vector2i(c + a, r + b)): return false
		return true
	static func _fr(t: String) -> float: return t.to_float() if t.ends_with("fr") else 0.0
	# Contribuição de um item: x mínima, y máxima.
	func _contrib(f: Elem) -> Vector2:
		var c := Tracado._com_margem(f)
		if f.tag != "#t":
			var m := Tracado.pedida(f, "min-width", 0, false)
			if f.cs.get("overflow", "visible") != "visible" and is_nan(m): c.x = 0 # quem rola pode encolher
			if not is_nan(m) and not f.cs.has("width"): c.x = maxf(m, 0)
		return c
	func _colunas(total: float, modo := 0) -> PackedFloat32Array:
		var n := cols.size()
		var t := PackedFloat32Array()
		var lim := PackedFloat32Array()
		var fr := PackedFloat32Array()
		var soma_fr := 0.0
		var f0 := Tracado.fs(e)
		for c in cols:
			var a := Css.medida(c[0], total, f0) if not is_nan(total) or not str(c[0]).contains("%") else NAN
			var b := Css.medida(c[1], total, f0) if not str(c[1]).ends_with("fr") else NAN
			fr.append(_fr(c[1]))
			soma_fr += fr[-1]
			t.append(0.0 if is_nan(a) else a)
			lim.append(INF if fr[-1] > 0 else maxf(t[-1], b) if not is_nan(b) else -1.0)
		# Um item por faixa.
		for it in its:
			if it.cs != 1: continue
			var c: Array = cols[it.c]
			var q := _contrib(it.f)
			if is_nan(Css.medida(c[0], 0, f0)): t[it.c] = maxf(t[it.c], q.x if str(c[0]) != "max-content" else q.y)
			if lim[it.c] < 0 or str(c[1]) == "auto": lim[it.c] = maxf(lim[it.c], q.y)
		for i in n: lim[i] = maxf(lim[i], t[i])
		# Quem ocupa mais de uma pede a diferença às automáticas.
		for it in its:
			if it.cs < 2: continue
			var q := _contrib(it.f)
			var tem: float = gx * (it.cs - 1)
			var tl: float = tem
			var autos := []
			var tem_fr := false
			for i in range(it.c, mini(it.c + it.cs, n)):
				tem += t[i]
				tl += lim[i]
				if fr[i] > 0: tem_fr = true
				if is_nan(Css.medida(cols[i][0], 0, f0)): autos.append(i)
			if autos.is_empty() or tem_fr: continue
			if q.x > tem: for i in autos: t[i] += (q.x - tem) / autos.size()
			for i in autos: lim[i] = maxf(lim[i], t[i])
			if q.y > tl: for i in autos: lim[i] += (q.y - tl) / autos.size()
		if modo == 1: # mínima
			return _com_fr(t, fr, NAN, 1)
		if modo == 2:
			for i in n: if lim[i] < INF: t[i] = lim[i]
			return _com_fr(t, fr, NAN, 2)
		var livre := total - gx * (n - 1)
		for v in t: livre -= v
		if livre > 0: # cresce até o máximo de cada uma
			for volta in 8:
				var quem := []
				for i in n: if fr[i] == 0 and lim[i] - t[i] > .005: quem.append(i)
				if quem.is_empty() or livre < .005: break
				var cota := livre / quem.size()
				for i in quem:
					var d := minf(cota, lim[i] - t[i])
					t[i] += d
					livre -= d
		if soma_fr > 0: return _com_fr(t, fr, total, 0)
		var just: String = e.cs.get("justify-content", "normal")
		if livre > 0 and just in ["normal", "stretch"]:
			var autos := []
			for i in n: if str(cols[i][1]) == "auto": autos.append(i)
			for i in autos: t[i] += livre / autos.size()
		return t
	func _com_fr(t: PackedFloat32Array, fr: PackedFloat32Array, total: float, modo: int) -> PackedFloat32Array:
		var n := t.size()
		var um := 0.0
		if is_nan(total): # sem largura definida: a fração que atende ao item mais exigente
			for i in n: if fr[i] > 0: um = maxf(um, t[i] / fr[i])
			for it in its:
				var q: Vector2 = _contrib(it.f)
				var v: float = (q.x if modo == 1 else q.y) - gx * (it.cs - 1)
				var s := 0.0
				for i in range(it.c, mini(it.c + it.cs, n)):
					if fr[i] > 0: s += fr[i]
					else: v -= t[i]
				if s > 0: um = maxf(um, v / s)
		else:
			var presos := {}
			for volta in n + 1:
				var livre := total - gx * (n - 1)
				var s := 0.0
				for i in n:
					if fr[i] > 0 and not presos.has(i): s += fr[i]
					else: livre -= t[i]
				if s <= 0: break
				um = maxf(0, livre / maxf(s, 1))
				var de_novo := false
				for i in n:
					if fr[i] > 0 and not presos.has(i) and um * fr[i] < t[i] - .001:
						presos[i] = true
						de_novo = true
				if not de_novo: break
			for i in n: if fr[i] > 0 and not presos.has(i): t[i] = maxf(t[i], um * fr[i])
			return t
		for i in n: if fr[i] > 0: t[i] = um * fr[i]
		return t
	func proprias() -> Vector2:
		var a := _colunas(NAN, 1)
		var b := _colunas(NAN, 2)
		var r := Vector2(gx * (cols.size() - 1), gx * (cols.size() - 1))
		for v in a: r.x += v
		for v in b: r.y += v
		return r
	func traca() -> float:
		var q := Tracado.moldura(e)
		var tc := _colunas(w)
		var px := PackedFloat32Array([0.0])
		for i in tc.size(): px.append(px[-1] + tc[i] + gx)
		var usa := px[-1] - gx
		var ji: String = e.cs.get("justify-items", "normal")
		var ai: String = e.cs.get("align-items", "normal")
		var dx := 0.0
		match e.cs.get("justify-content", "normal"):
			"center": dx = (w - usa) / 2
			"end", "flex-end": dx = w - usa
		var hr := PackedFloat32Array()
		for r in rows:
			var v := Css.medida(r[0], h if not is_nan(h) else 0.0, Tracado.fs(e))
			hr.append(-1.0 if is_nan(v) else v)
		var fixa := hr.duplicate()
		for i in hr.size(): hr[i] = maxf(hr[i], 0)
		# Largura de cada item, e altura que ele pede nela.
		for it in its:
			var f: Elem = it.f
			var cel: float = px[it.c + it.cs] - gx - px[it.c]
			it.cel = cel
			var js: String = f.cs.get("justify-self", ji) if f.tag != "#t" else ji
			it.js = js
			var fw: float
			if f.tag == "#t": fw = cel if js in ["normal", "stretch"] else minf(cel, Tracado.larguras(f).y)
			elif js in ["normal", "stretch"] and not Tracado.trocado(f): fw = Tracado.largura_em(f, cel)
			else: fw = Tracado.largura_em(f, cel, false)
			it.fw = fw
			var ha := Tracado.altura_em(f, h if rows.size() == 1 else NAN)
			Tracado.traca(f, fw, ha)
			if f.tag != "#t" and f._barra and not js in ["normal", "stretch"] and fw < cel and not f.cs.has("width"): # a barra de rolagem alarga quem tem a largura do conteúdo
				it.fw = minf(fw + Tracado.barra_rola(f), cel)
				Tracado.traca(f, it.fw, ha)
			it.alto = f.h + Tracado.margem(f, "top", w) + Tracado.margem(f, "bottom", w)
			it.as = f.cs.get("align-self", ai) if f.tag != "#t" else ai
			if it.rs == 1 and fixa[it.r] < 0: hr[it.r] = maxf(hr[it.r], it.alto)
		for it in its:
			if it.rs < 2: continue
			var tem: float = gy * (it.rs - 1)
			var autos := []
			for i in range(it.r, it.r + it.rs):
				tem += hr[i]
				if fixa[i] < 0: autos.append(i)
			if it.alto > tem and autos: for i in autos: hr[i] += (it.alto - tem) / autos.size()
		var alto := gy * (hr.size() - 1)
		for v in hr: alto += v
		var dy := 0.0
		if not is_nan(h) and h > alto:
			var sobra := h - alto
			match e.cs.get("align-content", "normal"):
				"center": dy = sobra / 2
				"end", "flex-end": dy = sobra
				"normal", "stretch":
					var autos := []
					for i in hr.size(): if fixa[i] < 0: autos.append(i)
					for i in autos: hr[i] += sobra / autos.size()
		elif not is_nan(h):
			match e.cs.get("align-content", "normal"):
				"center": dy = (h - alto) / 2
				"end": dy = h - alto
		var py := PackedFloat32Array([0.0])
		for i in hr.size(): py.append(py[-1] + hr[i] + gy)
		e.base = -1
		for it in its:
			var f: Elem = it.f
			var cel_h: float = py[it.r + it.rs] - gy - py[it.r]
			var ml := Tracado.margem(f, "left", w)
			var mr := Tracado.margem(f, "right", w)
			var mt := Tracado.margem(f, "top", w)
			var mb := Tracado.margem(f, "bottom", w)
			var a: String = it.as
			if a in ["normal", "stretch"] and f.tag != "#t" and not Tracado.trocado(f) and not (f.cs.has("aspect-ratio") and f.cs["aspect-ratio"] != "auto") and is_nan(Tracado.altura_em(f, cel_h)):
				var fh := Tracado.prende(f, "height", cel_h - mt - mb, cel_h)
				if absf(fh - f.h) > .01: Tracado.traca(f, it.fw, fh)
			elif f.tag != "#t" and str(f.cs.get("height", "")).contains("%"):
				Tracado.traca(f, it.fw, Tracado.altura_em(f, cel_h))
			f.x = q[3] + dx + px[it.c] + ml
			f.y = q[0] + dy + py[it.r] + mt
			var sx: float = it.cel - f.w - ml - mr
			var sy := cel_h - f.h - mt - mb
			if it.js == "center": f.x += sx / 2
			elif it.js in ["end", "flex-end", "right"]: f.x += sx
			if Tracado.auto(f, "left"): f.x += maxf(0, sx) / (2.0 if Tracado.auto(f, "right") else 1.0)
			if a == "center": f.y += sy / 2
			elif a in ["end", "flex-end"]: f.y += sy
			if e.base < 0 and f.base >= 0: e.base = f.y + f.base
		# Absolutos sem lugar pedido: ficam onde o alinhamento os poria.
		for f in e.filhos:
			if f.tag != "#t" and not Tracado.some(f) and Tracado.fora(f):
				f.xe = q[3]
				f.ye = q[0]
		return alto if is_nan(h) else maxf(alto, 0)
