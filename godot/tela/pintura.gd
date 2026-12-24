class_name Pintura
# Desenha um elemento já traçado: caixa (caixa.gdshader), imagem, SVG, <canvas> e texto. Cada elemento tem os seus itens de desenho:
#   r = caixa, no lugar e com o transform; k = recorte arredondado (<canvas>); c = conteúdo, onde entram os filhos.

static var RS := RenderingServer
static var _sombreador: Shader
static var _dados = null
static var _img := {}
static var _svgs := {}
static var de_fora := {} # nome → Texture2D: quem desenha ícone em tempo de jogo põe aqui

static func larga() -> void:
	_filtros.clear()
	for m in _mats.values(): RS.free_rid(m[0])
	_mats.clear()
	_img.clear()
	_svgs.clear()
	de_fora.clear()
	_sombreador = null
	_embaca = null
	Letra.larga()

# ---------- imagens ----------
# src pode ser "icone:tabua", "retrato:bolim", "logo", "jato", "estudio" ou um data: inteiro.
static func imagem(nome: String) -> Texture2D:
	if nome == "": return null
	if de_fora.has(nome): return de_fora[nome]
	if _img.has(nome): return _img[nome]
	var i := _crua(nome)
	var t: Texture2D = ImageTexture.create_from_image(i) if i else null
	_img[nome] = t
	return t
static func _crua(nome: String) -> Image:
	var u := nome
	if not nome.begins_with("data:"):
		if _dados == null:
			_dados = {}
			if FileAccess.file_exists("res://gerado/tela/imagens.json"): _dados = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/imagens.json"))
		u = _dados.get(nome, "")
	if u == "": return null
	var i := Image.new()
	var v := u.find(",")
	var cab := u.left(v)
	var corpo := u.substr(v + 1)
	var b := Marshalls.base64_to_raw(corpo) if cab.contains("base64") else corpo.uri_decode().to_utf8_buffer()
	var e := ERR_FILE_UNRECOGNIZED
	if cab.contains("svg"): e = i.load_svg_from_buffer(b, 4.0)
	elif cab.contains("webp"): e = i.load_webp_from_buffer(b)
	elif cab.contains("jpeg"): e = i.load_jpg_from_buffer(b)
	else: e = i.load_png_from_buffer(b)
	return i if e == OK else null
# A imagem já no tamanho em que aparece: reduzir na hora de desenhar serrilha.
static func imagem_em(nome: String, w: int, h: int) -> Texture2D:
	var t := imagem(nome)
	if not t or w < 1 or h < 1 or t.get_width() <= w or t is not ImageTexture: return t
	var k := "%s|%d|%d" % [nome, w, h]
	if not _img.has(k):
		var i := t.get_image()
		if i.is_compressed(): i.decompress()
		i.convert(Image.FORMAT_RGBA8)
		i.premultiply_alpha()
		i.resize(w, h, Image.INTERPOLATE_LANCZOS if t.get_width() < w * 4 else Image.INTERPOLATE_TRILINEAR)
		for y in h: # volta do alfa multiplicado, que evita a franja escura
			for x in w:
				var c := i.get_pixel(x, y)
				if c.a > 0: i.set_pixel(x, y, Color(minf(c.r / c.a, 1), minf(c.g / c.a, 1), minf(c.b / c.a, 1), c.a))
		_img[k] = ImageTexture.create_from_image(i)
	return _img[k]

static func hex(c: Color) -> String: return "#" + c.to_html(false)
static func svg(e: Elem, w: float, h: float) -> Texture2D:
	var cs := e.cs
	var tom: Color = cs.get("color", Color.WHITE)
	var a := ""
	for p in ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"]:
		if cs.has(p):
			var v := str(cs[p])
			if p in ["fill", "stroke"] and v != "none": v = hex(Css.cor(v, tom))
			a += " %s=\"%s\"" % [p, v]
	var k := "%s|%s|%s|%d|%d" % [e.cru, a, hex(tom), roundi(w), roundi(h)]
	if not _svgs.has(k):
		var s := e.cru
		var f := s.find(">")
		var cab := s.left(f)
		var vb := RegEx.create_from_string("viewBox=\"([^\"]+)\"").search(cab)
		var caixa := vb.get_string(1) if vb else "0 0 %f %f" % [w, h]
		var mais := ""
		for m in RegEx.create_from_string("\\s(fill|stroke|stroke-width|stroke-linecap|stroke-linejoin)=\"([^\"]*)\"").search_all(cab): if not cs.has(m.get_string(1)): mais += " " + m.get_string(0).strip_edges()
		var texto := "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"%s\" width=\"%d\" height=\"%d\"><g%s>%s</g></svg>" % [caixa, roundi(w), roundi(h), a + mais, s.substr(f + 1, s.rfind("</svg>") - f - 1)]
		var i := Image.new()
		_svgs[k] = ImageTexture.create_from_image(i) if i.load_svg_from_string(texto.replace("currentColor", hex(tom)), 1.0) == OK and not i.is_empty() else null
	return _svgs[k]

static func svg_solto(texto: String, tom: Color, px: int) -> Texture2D: # sem elemento: ícones do mapa
	var k := "%s|%s|%d" % [texto, tom, px]
	if not _svgs.has(k):
		var i := Image.new()
		var f := texto.replace("<svg ", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"%d\" height=\"%d\" " % [px, px]).replace("currentColor", hex(tom))
		_svgs[k] = ImageTexture.create_from_image(i) if i.load_svg_from_string(f, 1.0) == OK and not i.is_empty() else null
	return _svgs[k]

# ---------- fundo ----------
static var _camadas := {}
# Cada camada: {t: tipo, a: ângulo, c: centro, r: raios, s: [[cor, posição em texto]], rep, pos, tam, nr}
static func camadas(cs: Dictionary) -> Array:
	var b := str(cs.get("background", ""))
	var bi = cs.get("background-image")
	var ch := "%s|%s|%s|%s|%s" % [b, bi, cs.get("background-size"), cs.get("background-position"), cs.get("background-repeat")]
	if _camadas.has(ch): return _camadas[ch]
	var l := []
	if bi != null:
		var tams := Css.separa(str(cs.get("background-size", "auto")), ",")
		var poss := Css.separa(str(cs.get("background-position", "0 0")), ",")
		var n := 0
		for x in Css.separa(str(bi), ","):
			var c := _camada(x.strip_edges())
			if c.is_empty(): continue
			c.tam = tams[mini(n, tams.size() - 1)].strip_edges()
			c.pos = poss[mini(n, poss.size() - 1)].strip_edges()
			l.append(c)
			n += 1
	elif b != "" and b != "none":
		for x in Css.separa(b, ","):
			var c := _camada(x.strip_edges())
			if not c.is_empty(): l.append(c)
	_camadas[ch] = l
	return l
static func _camada(x: String) -> Dictionary:
	var c := {}
	var resto := PackedStringArray()
	for p in Css.separa(x, " "):
		if p.contains("gradient("): c = _degrade(p)
		elif Css.eh_cor(p) and c.is_empty(): c = {"t": 0, "s": [[p, null]]}
		elif p == "border-box": c.inteira = true
		elif not p in ["no-repeat", "padding-box"]: resto.append(p)
	if resto and not c.is_empty():
		var r := " ".join(resto).split("/")
		c.pos = r[0].strip_edges()
		if r.size() > 1: c.tam = r[1].strip_edges()
	return c
static func _degrade(p: String) -> Dictionary:
	var i := p.find("(")
	var nome := p.left(i)
	var l := Css.separa(p.substr(i + 1, p.length() - i - 2), ",")
	var c := {"t": 1 if nome.contains("linear") else 2 if nome.contains("radial") else 3, "rep": nome.begins_with("repeating"), "a": 180.0, "s": [], "forma": ""}
	var ini := 0
	var a := l[0].strip_edges()
	if a.ends_with("deg"):
		c.a = a.to_float()
		ini = 1
	elif a.begins_with("to "):
		c.a = {"to right": 90.0, "to left": 270.0, "to top": 0.0}.get(a, 180.0)
		ini = 1
	elif c.t >= 2 and not Css.eh_cor(Css.separa(a, " ")[0]):
		c.forma = a
		ini = 1
	for k in range(ini, l.size()):
		var q := Css.separa(l[k].strip_edges(), " ")
		if q.size() == 1 and not Css.eh_cor(q[0]): continue
		c.s.append([q[0], q[1] if q.size() > 1 else null])
		if q.size() > 2: c.s.append([q[0], q[2]])
	return c
static func _posicao(t: String, livre: Vector2, f: float) -> Vector2:
	var p := Css.separa(t.strip_edges(), " ")
	var r := Vector2.ZERO
	var i := 0
	var eixo := 0
	while i < p.size():
		var x := p[i]
		var o := 0.0
		if x in ["left", "right", "top", "bottom"]:
			eixo = 0 if x in ["left", "right"] else 1
			if i + 1 < p.size() and not p[i + 1] in ["left", "right", "top", "bottom", "center"]:
				o = Css.medida(p[i + 1], livre[eixo], f)
				i += 1
			r[eixo] = o if x in ["left", "top"] else livre[eixo] - o
		elif x == "center":
			r[eixo] = livre[eixo] / 2
			eixo = 1
		else:
			r[eixo] = Css.medida(x, livre[eixo], f)
			eixo = 1
		i += 1
	return r

# Enche os vetores do sombreador com uma camada, na área (x, y, w, h).
static func _poe(c: Dictionary, area: Rect2, f: float, atual: Color, o: Dictionary) -> void:
	if o.cam.size() >= 10: return
	var r := area
	if c.get("tam", "auto") != "auto":
		var q := Css.separa(c.tam, " ")
		var tw := Css.medida(q[0], area.size.x, f)
		var th := Css.medida(q[1] if q.size() > 1 else "100%", area.size.y, f)
		r.size = Vector2(area.size.x if is_nan(tw) else tw, area.size.y if is_nan(th) else th)
		r.position += _posicao(c.get("pos", "0 0"), area.size - r.size, f)
	var ini: int = o.cor.size()
	var s: Array = c.s
	var w := r.size.x
	var h := r.size.y
	var d := Vector4.ZERO
	var comp := 1.0
	match c.t:
		1:
			var g := deg_to_rad(c.a)
			comp = absf(w * sin(g)) + absf(h * cos(g))
			d = Vector4(sin(g), -cos(g), maxf(comp, .001), 0)
		2:
			var forma: String = c.forma
			var em := forma.find("at ")
			var centro := _posicao(forma.substr(em + 3), Vector2(w, h), f) if em >= 0 else Vector2(w, h) / 2
			var tipo := (forma.left(em) if em >= 0 else forma).strip_edges()
			var raio := Vector2(maxf(centro.x, w - centro.x), maxf(centro.y, h - centro.y))
			if tipo.begins_with("circle"): raio = Vector2.ONE * raio.length()
			elif tipo.begins_with("closest-side"): raio = Vector2(minf(centro.x, w - centro.x), minf(centro.y, h - centro.y))
			elif tipo.contains("%"):
				var q := Css.separa(tipo, " ")
				raio = Vector2(Css.medida(q[0], w), Css.medida(q[1], h))
			else: raio *= sqrt(2.0)
			comp = raio.x
			d = Vector4(centro.x, centro.y, raio.x, raio.y)
		3: d = Vector4(w / 2, h / 2, 0, 0)
	# Paradas sem lugar ficam no meio das vizinhas; nenhuma volta para trás.
	var ps := []
	for x in s:
		var v := NAN
		if x[1] != null:
			var t := str(x[1])
			if t.ends_with("deg") or t.contains("deg"): v = Css.medida(t, 0, f) / TAU
			elif t.contains("%") and not t.contains("("): v = t.to_float() / 100.0
			else: v = Css.medida(t, comp, f) / comp if t != "0" else 0.0
		ps.append(v)
	if ps and is_nan(ps[0]): ps[0] = 0.0
	if ps and is_nan(ps[-1]): ps[-1] = 1.0
	var ant := -INF
	for i in ps.size():
		if is_nan(ps[i]):
			var j := i
			while is_nan(ps[j]): j += 1
			var a: float = ps[i - 1]
			for m in range(i, j): ps[m] = a + (ps[j] - a) * (m - i + 1) / (j - i + 1)
		ps[i] = maxf(ps[i], ant)
		ant = ps[i]
	for i in s.size():
		o.cor.append(_v4(Css.cor(s[i][0], atual)))
		o.pos.append(ps[i])
	o.cam.append(Vector4(c.t, ini, s.size(), 1 if c.get("rep", false) else 0))
	o.geo.append(Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
	o.dir.append(d)
static func _v4(c: Color) -> Vector4: return Vector4(c.r, c.g, c.b, c.a)

# box-shadow e text-shadow: [x, y, desfoque, folga, cor, de dentro]
static var _som := {}
static func sombras(t: String, f: float, atual: Color) -> Array:
	if t == "" or t == "none": return []
	var k := "%s|%.1f|%s" % [t, f, atual]
	if _som.has(k): return _som[k]
	var l := []
	for x in Css.separa(t, ","):
		var n := []
		var c := atual
		var d := false
		for p in Css.separa(x.strip_edges(), " "):
			if p == "inset": d = true
			elif Css.eh_cor(p): c = Css.cor(p, atual)
			else: n.append(Css.medida(p, 0, f))
		while n.size() < 4: n.append(0.0)
		l.append([n[0], n[1], n[2], n[3], c, d])
	_som[k] = l
	return l
static func raios(e: Elem) -> Vector4:
	var v = e.cs.get("border-radius")
	if v == null: return Vector4.ZERO
	var q := Css._quatro(str(v).split("/")[0].strip_edges())
	var r := Vector4.ZERO
	for i in 4:
		var m := Css.medida(q[i], minf(e.w, e.h) if q[i].contains("%") else e.w, Tracado.fs(e))
		r[i] = minf(m, minf(e.w, e.h) / 2) if q[i].contains("%") else m
	var k := minf(1.0, minf(e.w / maxf(maxf(r.x + r.y, r.z + r.w), .001), e.h / maxf(maxf(r.x + r.w, r.y + r.z), .001)))
	return r * k

# ---------- itens ----------
static func solta(e: Elem) -> void:
	for k in ["b", "r", "k", "c", "s"]:
		if e.ci.has(k): RS.free_rid(e.ci[k])
	if e.ci.has("m"): RS.free_rid(e.ci.m)
	e.ci = {}
static func _tem_caixa(cs: Dictionary) -> bool:
	if cs.has("background-image") or cs.get("box-shadow", "none") != "none" and cs.has("box-shadow"): return true
	var b := str(cs.get("background", "none"))
	if b != "none" and b != "transparent": return true
	for l in Css.LADOS:
		var w := str(cs.get("border-" + l + "-width", "0px"))
		if w != "0px" and w != "0": return true
	return false

# Caixas de mesmo estilo e tamanho dividem o material: menos para montar e menos para a placa trocar.
static var _mats := {} # "estilo|largura|altura" → [material, folga]
static func caixa(e: Elem, sombra = null) -> void:
	var it: RID = e.ci.r
	RS.canvas_item_clear(it)
	var cs := e.cs
	var ch := ""
	if cs.get("_puro") and sombra == null and not cs.has("mask") and not cs.has("clip-path") and not (e.pai and e.pai.cs.has("mask")): ch = "%d|%.2f|%.2f" % [cs._id, e.w, e.h]
	if ch and _mats.has(ch):
		if e.ci.has("m"):
			RS.free_rid(e.ci.m)
			e.ci.erase("m")
		RS.canvas_item_set_material(it, _mats[ch][0])
		RS.canvas_item_add_rect(it, Rect2(-_mats[ch][1], -_mats[ch][1], e.w + _mats[ch][1] * 2, e.h + _mats[ch][1] * 2), Color.WHITE)
		return
	if not _tem_caixa(cs) and not sombra:
		RS.canvas_item_set_material(it, RID())
		if e.ci.has("m"):
			RS.free_rid(e.ci.m)
			e.ci.erase("m")
		return
	var f := Tracado.fs(e)
	var tom: Color = cs.get("color", Color.WHITE)
	var b := []
	var bc := []
	for l in Css.LADOS:
		b.append(Tracado.borda(e, l))
		bc.append(Css.cor(str(cs.get("border-" + l + "-color", "currentColor")), tom))
	# Seta feita de borda: caixa sem miolo.
	if e.w - b[1] - b[3] < .5 and e.h - b[0] - b[2] < .5 and (b[0] + b[1] + b[2] + b[3]) > 0:
		var c := Vector2(b[3], b[0])
		var cantos := [Vector2.ZERO, Vector2(e.w, 0), Vector2(e.w, e.h), Vector2(0, e.h)]
		for i in 4: if bc[i].a > 0 and b[i] > 0: RS.canvas_item_add_polygon(it, [cantos[i], cantos[(i + 1) % 4], c], [bc[i], bc[i], bc[i]])
		return
	if cs.has("clip-path"):
		var pts := PackedVector2Array()
		for p in Css.separa(str(cs["clip-path"]).trim_prefix("polygon(").trim_suffix(")"), ","):
			var q := Css.separa(p.strip_edges(), " ")
			pts.append(Vector2(Css.medida(q[0], e.w, f), Css.medida(q[1], e.h, f)))
		var c0: Array = camadas(cs)
		if c0:
			RS.canvas_item_set_material(it, RID())
			var tri := Geometry2D.triangulate_polygon(pts)
			var cc := PackedColorArray()
			cc.resize(pts.size())
			cc.fill(Css.cor(c0[0].s[0][0], tom))
			if tri: RS.canvas_item_add_triangle_array(it, tri, pts, cc)
		return
	if not e.ci.has("m"):
		if not _sombreador: _sombreador = load("res://tela/caixa.gdshader")
		e.ci.m = RS.material_create()
		RS.material_set_shader(e.ci.m, _sombreador.get_rid())
	RS.canvas_item_set_material(it, e.ci.m)
	var m: RID = e.ci.m
	var o := {"cam": PackedVector4Array(), "geo": PackedVector4Array(), "dir": PackedVector4Array(), "cor": PackedVector4Array(), "pos": PackedFloat32Array()}
	var mas = cs.get("mask", e.pai.cs.get("mask") if e.pai and e.pai.ci.get("m") and e.pai.cs.has("mask") else null)
	if mas != null: _poe(_camada(str(mas)), Rect2(0, 0, e.w, e.h), f, tom, o)
	var area := Rect2(b[3], b[0], e.w - b[1] - b[3], e.h - b[0] - b[2])
	for c in camadas(cs): _poe(c, area if c.t and not c.has("inteira") else Rect2(0, 0, e.w, e.h), f, tom, o)
	var ss := sombras(str(cs.get("box-shadow", "")) if sombra == null else sombra, f, tom)
	var folga := 1.0
	var sv := PackedVector4Array()
	var sc := PackedVector4Array()
	var sd := PackedFloat32Array()
	for s in ss.slice(0, 4):
		sv.append(Vector4(s[0], s[1], s[2], s[3]))
		sc.append(_v4(s[4]))
		sd.append(1.0 if s[5] else 0.0)
		if not s[5]: folga = maxf(folga, maxf(absf(s[0]), absf(s[1])) + s[2] * 1.4 + maxf(s[3], 0) + 1)
	var n_cam: int = o.cam.size()
	_enche(sv, 4)
	_enche(sc, 4)
	while sd.size() < 4: sd.append(0)
	_enche(o.cam, 10)
	_enche(o.geo, 10)
	_enche(o.dir, 10)
	_enche(o.cor, 48)
	while o.pos.size() < 48: o.pos.append(0)
	RS.material_set_param(m, "tam", Vector2(e.w, e.h))
	RS.material_set_param(m, "raio", raios(e))
	RS.material_set_param(m, "bor", Vector4(b[0], b[1], b[2], b[3]))
	RS.material_set_param(m, "bco", PackedVector4Array([_v4(bc[0]), _v4(bc[1]), _v4(bc[2]), _v4(bc[3])]))
	RS.material_set_param(m, "ns", mini(ss.size(), 4))
	RS.material_set_param(m, "som", sv)
	RS.material_set_param(m, "somc", sc)
	RS.material_set_param(m, "somd", sd)
	RS.material_set_param(m, "nc", n_cam)
	for k in ["cam", "geo", "dir", "cor", "pos"]: RS.material_set_param(m, k, o[k])
	RS.material_set_param(m, "masn", 1 if mas != null else 0)
	RS.material_set_param(m, "masx", transforma(e, str(cs.get("transform", ""))).x.x if mas != null and not cs.has("mask") else 1.0)
	RS.canvas_item_add_rect(it, Rect2(-folga, -folga, e.w + folga * 2, e.h + folga * 2), Color.WHITE)
	if ch and _mats.size() < 3000: # daqui em diante é de todos: ninguém solta sozinho
		_mats[ch] = [m, folga]
		e.ci.erase("m")
static func _enche(a: PackedVector4Array, n: int) -> void: a.resize(n)

static func conteudo(e: Elem) -> void:
	var it: RID = e.ci.get("s", e.ci.get("c", e.ci.r))
	if e.ci.has("c"): RS.canvas_item_clear(it)
	var cs := e.cs
	var q := Tracado.moldura(e)
	var dentro := Rect2(q[3], q[0], maxf(0, e.w - q[1] - q[3]), maxf(0, e.h - q[0] - q[2]))
	if cs.has("filter") or e.ci.has("f"): _filtra(e, it)
	match e.tag:
		"img":
			var t := imagem_em(str(e.atr.get("src", "")), roundi(dentro.size.x), roundi(dentro.size.y))
			if t: RS.canvas_item_add_texture_rect(it, dentro, t.get_rid())
		"svg":
			var t := svg(e, dentro.size.x, dentro.size.y)
			if t and cs.get("filter", "").begins_with("drop-shadow"): _halo(it, t, dentro, cs.filter)
			if t: RS.canvas_item_add_texture_rect(it, dentro, t.get_rid())
		"canvas": if e.pintor.is_valid(): e.pintor.call(it, dentro)
		"input": _campo(e, it, dentro)
	if e.tag == "li" and cs.get("list-style", "") != "none" and Tracado.disp(e) == "list-item":
		var g := _primeira(e)
		var r := Tracado.fs(e) * .18
		RS.canvas_item_add_circle(it, Vector2(-r - Tracado.fs(e) * .5, g - Tracado.fs(e) * .33), r, cs.get("color", Color.WHITE))
	if e.tag == "summary" and Tracado.disp(e) == "list-item":
		var f := Tracado.fs(e)
		var c := Vector2(q[3] + f * .3, _primeira(e) - f * .34)
		var a := f * .33
		var tom: Color = cs.get("color", Color.WHITE)
		RS.canvas_item_add_polygon(it, [c + Vector2(-a, -a * .6), c + Vector2(a, -a * .6), c + Vector2(0, a * .8)] if e.pai.atr.has("open") else [c + Vector2(-a * .7, -a), c + Vector2(a, 0), c + Vector2(-a * .7, a)], [tom, tom, tom])
	for f in e.filhos: if f.tag == "#t": texto(e, f, it)
# ---------- filter ----------
static var _filtros := {} # "saturate(.25) brightness(.75)" → material
static func _filtra(e: Elem, it: RID) -> void:
	var f := str(e.cs.get("filter", ""))
	var m = null
	if f.contains("saturate") or f.contains("brightness"):
		if not _filtros.has(f):
			m = ShaderMaterial.new()
			m.shader = load("res://tela/filtro.gdshader")
			for q in RegEx.create_from_string("(saturate|brightness)\\(([\\d.]+)\\)").search_all(f): m.set_shader_parameter({"saturate": "sat", "brightness": "bri"}[q.get_string(1)], q.get_string(2).to_float())
			_filtros[f] = m
		m = _filtros[f]
	RS.canvas_item_set_material(it, m.get_rid() if m else RID())
	e.ci.f = m
# drop-shadow(0 0 raio cor): a forma do ícone, tingida e borrada, atrás dele. O raio é o desvio da curva.
static func _halo(it: RID, t: Texture2D, r: Rect2, f: String) -> void:
	var k := "%d|%s|%s" % [t.get_instance_id(), r.size, f]
	var q := RegEx.create_from_string("drop-shadow\\(\\S+ \\S+ ([\\d.]+)px (.+)\\)$").search(f)
	if not q: return
	var raio := q.get_string(1).to_float()
	var borda := ceili(raio * 3)
	if not _svgs.has(k):
		var tom := Css.cor(q.get_string(2))
		var i := t.get_image()
		i.resize(roundi(r.size.x), roundi(r.size.y), Image.INTERPOLATE_BILINEAR)
		var g := Image.create_empty(i.get_width() + borda * 2, i.get_height() + borda * 2, false, Image.FORMAT_RGBA8)
		g.fill(Color(tom, 0))
		for y in i.get_height(): for x in i.get_width(): g.set_pixel(x + borda, y + borda, Color(tom, tom.a * i.get_pixel(x, y).a))
		var tam := g.get_size()
		g.resize(maxi(2, roundi(tam.x / raio / 1.2)), maxi(2, roundi(tam.y / raio / 1.2)), Image.INTERPOLATE_TRILINEAR)
		g.resize(tam.x, tam.y, Image.INTERPOLATE_CUBIC)
		_svgs[k] = ImageTexture.create_from_image(g)
	RS.canvas_item_add_texture_rect(it, r.grow(borda), _svgs[k].get_rid())
static func _primeira(e: Elem) -> float: return e.base if e.base >= 0 else Tracado.entrelinha(e).x
static func texto(e: Elem, t: Elem, it: RID) -> void:
	var cs := e.cs
	var tom: Color = cs.get("color", Color.WHITE)
	var f := Tracado.fs(e)
	var ital: bool = cs.get("font-style", "normal") == "italic"
	var som := sombras(str(cs.get("text-shadow", "")), f, tom)
	var o := Vector2(t.x, t.y)
	for g in t.frags:
		var s := Tracado.transforma(e, g[0]) if g[0].length() > 0 else ""
		var m := Letra.mede(s, cs.get("font-weight", 400), f, ital, cs.get("letter-spacing", 0.0), cs.has("font-variant-numeric"))
		var p := o + Vector2(g[1], roundf(g[2] + t.y) - t.y)
		for i in range(som.size() - 1, -1, -1):
			var x: Array = som[i]
			var c: Color = x[4]
			if x[2] < .6: Letra.desenha(it, m, p + Vector2(x[0], x[1]), c)
			else: # o desfoque vira três contornos cada vez mais fracos
				for k in [[.9, .16], [.55, .3], [.2, .5]]: Letra.desenha(it, m, p + Vector2(x[0], x[1]), Color(c, c.a * k[1]), maxf(1, x[2] * k[0]))
		Letra.desenha(it, m, p, tom)
		Letra.desenha(it, m, p, Color(tom, tom.a * .7)) # o Windows reforça a borda da letra; a segunda passada faz a mesma conta
		var risco := str(cs.get("text-decoration", "none"))
		if risco != "none":
			var y := p.y + (roundf(f * .1) if risco == "underline" else -roundf(f * .28))
			RS.canvas_item_add_rect(it, Rect2(p.x, y, g[3], maxf(1, roundf(f / 14))), tom)
static func _campo(e: Elem, it: RID, d: Rect2) -> void:
	match e.atr.get("type", "text"):
		"range":
			var a := float(e.atr.get("min", 0))
			var b := float(e.atr.get("max", 100))
			var v := clampf((e.valor.to_float() - a) / maxf(b - a, 1e-6), 0, 1)
			var y := d.position.y + d.size.y / 2
			var x := d.position.x + 8 + v * (d.size.x - 16)
			_pilula(it, Rect2(d.position.x + 2, y - 4, d.size.x - 4, 8), 4, Color("858585"))
			_pilula(it, Rect2(d.position.x + 3, y - 3, d.size.x - 6, 6), 3, Color("3b3b3b"))
			_pilula(it, Rect2(d.position.x + 2, y - 4, x - d.position.x, 8), 4, Color("ffb648"))
			RS.canvas_item_add_circle(it, Vector2(x, y), 8, Color("ffb648"), true)
		"color": _pilula(it, d, 4, Color.html(e.valor) if Color.html_is_valid(e.valor) else Color.BLACK)
static func _pilula(it: RID, a: Rect2, r: float, c: Color) -> void:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.set_corner_radius_all(int(r))
	s.draw(it, a)

# ---------- transform ----------
static func transforma(e: Elem, t: String) -> Transform2D:
	var m := Transform2D()
	var f := Tracado.fs(e)
	if t != "" and t != "none":
		for x in Css.separa(t, " "):
			var i := x.find("(")
			if i < 0: continue
			var l := Css.separa(x.substr(i + 1, x.length() - i - 2), ",")
			var a := Css.medida(l[0], e.h if x.begins_with("translateY") else e.w, f)
			match x.left(i):
				"translate": m = m * Transform2D(0, Vector2(a, Css.medida(l[1], e.h, f) if l.size() > 1 else 0.0))
				"translateX": m = m * Transform2D(0, Vector2(a, 0))
				"translateY": m = m * Transform2D(0, Vector2(0, a))
				"scale": m = m * Transform2D(0, Vector2(a, Css.medida(l[1], 0, f) if l.size() > 1 else a), 0, Vector2.ZERO)
				"scaleX": m = m * Transform2D(0, Vector2(a, 1), 0, Vector2.ZERO)
				"rotate": m = m * Transform2D(a, Vector2.ZERO)
				"skewX": m = m * Transform2D(Vector2(1, 0), Vector2(tan(a), 1), Vector2.ZERO)
	var tr := str(e.cs.get("translate", "none"))
	if tr != "none":
		var l := Css.separa(tr, " ")
		m = Transform2D(0, Vector2(Css.medida(l[0], e.w, f), Css.medida(l[1], e.h, f) if l.size() > 1 else 0.0)) * m
	return m
static func origem(e: Elem) -> Vector2:
	var t := str(e.cs.get("transform-origin", "50% 50%"))
	if t == "left": t = "0 50%"
	var l := Css.separa(t, " ")
	return Vector2(Css.medida(l[0], e.w, Tracado.fs(e)), Css.medida(l[1] if l.size() > 1 else "50%", e.h, Tracado.fs(e)))
static var _giros := {} # transform já lido, por texto e tamanho
# transform e opacidade podem vir de uma animação em curso.
static func lugar(e: Elem) -> void:
	var t: String = e.anim.get("transform", str(e.cs.get("transform", "")))
	var p := Vector2(e.x, e.y)
	if e.pag and e.pag.fixos.has(e): p = e.pag.retangulo(e).position
	var m := Transform2D(0, p)
	if t != "" and t != "none" or e.cs.has("translate"):
		var k := "%s|%s|%s|%.1f|%.1f|%.1f" % [t, e.cs.get("translate"), e.cs.get("transform-origin"), e.w, e.h, Tracado.fs(e)]
		if not _giros.has(k):
			if _giros.size() > 2000: _giros.clear()
			var o := origem(e)
			_giros[k] = Transform2D(0, o) * transforma(e, t) * Transform2D(0, -o)
		m = m * _giros[k]
	RS.canvas_item_set_transform(e.ci.r, m)
	if e.pai and e.pai.cs.has("mask"): # máscara do pai: a barra recorta no desenho, o texto esmaece inteiro
		if e.ci.has("m"): RS.material_set_param(e.ci.m, "masx", m.x.x)
		else: opacidade(e)
static func _mascara(e: Elem) -> float:
	var c := _camada(str(e.pai.cs.mask))
	if c.t != 1 or c.rep: return 1.0
	var o := {"cam": [], "geo": [], "dir": [], "cor": [], "pos": []}
	_poe(c, Rect2(0, 0, e.pai.w, e.pai.h), 15, Color.WHITE, o)
	var x := (transforma(e, str(e.cs.get("transform", ""))).origin.x + e.x + e.w / 2) / maxf(e.pai.w, 1)
	for i in range(1, o.pos.size()): if x < o.pos[i]: return lerpf(o.cor[i - 1].w, o.cor[i].w, clampf((x - o.pos[i - 1]) / maxf(o.pos[i] - o.pos[i - 1], 1e-4), 0, 1))
	return o.cor[-1].w
static func opacidade(e: Elem) -> void:
	var a: float = e.anim.get("opacity", float(e.cs.get("opacity", "1")))
	if e.pai and e.pai.cs.has("mask") and not e.ci.has("m"): a *= _mascara(e)
	RS.canvas_item_set_modulate(e.ci.r, Color(1, 1, 1, a))
	RS.canvas_item_set_visible(e.ci.r, e.cs.get("visibility", "visible") != "hidden")

# Cria os itens que o elemento precisa e pinta tudo.
static func pinta(e: Elem, no: RID, ordem: int) -> void:
	var cs := e.cs
	if not e.ci.has("r"):
		e.ci.r = RS.canvas_item_create()
	if e.ci.get("pai") != no: # pendurar de novo joga o item para o fim da fila
		e.ci.pai = no
		RS.canvas_item_set_parent(e.ci.r, no)
	RS.canvas_item_set_draw_index(e.ci.r, ordem)
	var corta: bool = cs.get("overflow", "visible") != "visible"
	var redondo: bool = e.tag == "canvas" and cs.has("border-radius")
	var dentro: RID = e.ci.r
	if redondo:
		if not e.ci.has("k"):
			e.ci.k = RS.canvas_item_create()
			RS.canvas_item_set_parent(e.ci.k, e.ci.r)
			RS.canvas_item_set_canvas_group_mode(e.ci.k, RenderingServer.CANVAS_GROUP_MODE_CLIP_ONLY)
		RS.canvas_item_clear(e.ci.k)
		_miolo(e)
		dentro = e.ci.k
	if not e.ci.has("c") and (corta or redondo or e.tag in ["img", "svg", "canvas", "input"] or _tem_caixa(cs) or e.filhos):
		e.ci.c = RS.canvas_item_create()
		RS.canvas_item_set_parent(e.ci.c, dentro)
		RS.canvas_item_set_default_texture_filter(e.ci.c, RenderingServer.CANVAS_ITEM_TEXTURE_FILTER_LINEAR)
	if corta:
		if not e.ci.has("s"):
			e.ci.s = RS.canvas_item_create()
			RS.canvas_item_set_parent(e.ci.s, e.ci.c)
		var b := [Tracado.borda(e, "top"), Tracado.borda(e, "right"), Tracado.borda(e, "bottom"), Tracado.borda(e, "left")]
		RS.canvas_item_set_custom_rect(e.ci.c, true, Rect2(b[3], b[0], e.w - b[1] - b[3], e.h - b[0] - b[2]))
		rolagem(e)
	if cs.has("backdrop-filter"): _borrao(e)
	lugar(e)
	opacidade(e)
	caixa(e)
	if e.ci.has("c"): conteudo(e)
# backdrop-filter: blur() só no que cobre a tela inteira; nos painéis, que são quase opacos, não se vê.
static var _embaca: ShaderMaterial
static func _borrao(e: Elem) -> void:
	var liga: bool = e.cs["backdrop-filter"] != "none" and e.w >= Css.vw - 1 and e.h >= Css.vh - 1
	if not liga:
		if e.ci.has("b"): RS.canvas_item_set_visible(e.ci.b, false)
		return
	if not e.ci.has("b"):
		if not _embaca:
			_embaca = ShaderMaterial.new()
			_embaca.shader = load("res://tela/borrao.gdshader")
		e.ci.b = RS.canvas_item_create()
		RS.canvas_item_set_parent(e.ci.b, e.ci.r)
		RS.canvas_item_set_draw_behind_parent(e.ci.b, true)
		RS.canvas_item_set_material(e.ci.b, _embaca.get_rid())
	RS.canvas_item_set_visible(e.ci.b, true)
	RS.canvas_item_clear(e.ci.b)
	RS.canvas_item_set_copy_to_backbuffer(e.ci.b, true, Rect2())
	RS.canvas_item_add_rect(e.ci.b, Rect2(0, 0, e.w, e.h), Color.WHITE)
static func rolagem(e: Elem) -> void:
	if not e.ci.has("s"): return
	RS.canvas_item_set_transform(e.ci.s, Transform2D(0, Vector2(0, -e.rola)))
	RS.canvas_item_clear(e.ci.c)
	RS.canvas_item_set_clip(e.ci.c, true) # limpar o item desliga o recorte
	var alt := e.h - Tracado.borda(e, "top") - Tracado.borda(e, "bottom")
	if e.cs.get("overflow") == "auto" and e.cheio > alt + .5:
		var t := maxf(24, alt * alt / e.cheio)
		var y := Tracado.borda(e, "top") + (alt - t) * e.rola / (e.cheio - alt)
		RS.canvas_item_add_rect(e.ci.c, Rect2(e.w - Tracado.borda(e, "right") - 7, y + 2, 4, t - 4), Color("6b8199"))
static func _miolo(e: Elem) -> void: # o miolo arredondado, para recortar
	var r := raios(e)
	var b := Tracado.borda(e, "top")
	var a := Rect2(b, b, e.w - b * 2, e.h - b * 2)
	var pts := PackedVector2Array()
	for i in 4:
		var k := maxf(0, r[i] - b)
		var c: Vector2 = [a.position + Vector2(k, k), Vector2(a.end.x - k, a.position.y + k), a.end - Vector2(k, k), Vector2(a.position.x + k, a.end.y - k)][i]
		for n in 17: pts.append(c + Vector2.from_angle(PI + i * PI / 2 + n * PI / 32) * k)
	var cc := PackedColorArray()
	cc.resize(pts.size())
	cc.fill(Color.WHITE)
	RS.canvas_item_add_polygon(e.ci.k, pts, cc)
