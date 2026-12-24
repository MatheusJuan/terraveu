class_name Letra
# Texto medido e desenhado letra a letra, para bater com o navegador: mesma família, peso contínuo e tamanho quebrado (12,5 px).

const FAMILIAS := ["Bahnschrift", "Segoe UI"]
static var _fontes := {}
static var _medidos := {}
static var _base: FontFile
static var _met := Vector3(.794, .206, .2) # subida, descida e vão da linha, em fração do tamanho

static func _arquivo(nome: String) -> FontFile:
	var c := OS.get_system_font_path(nome)
	if c == "": return null
	var f := FontFile.new()
	f.data = FileAccess.get_file_as_bytes(c)
	f.antialiasing = TextServer.FONT_ANTIALIASING_GRAY
	f.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_ONE_QUARTER
	f.hinting = TextServer.HINTING_NONE
	return f

# As medidas que o navegador lê (tabela hhea): as do Godot já vêm com o vão somado.
static func _metricas(b: PackedByteArray) -> Vector3:
	var u16 := func(i: int) -> int: return b[i] << 8 | b[i + 1]
	var s16 := func(i: int) -> int: return u16.call(i) - (65536 if b[i] > 127 else 0)
	var onde := {}
	for i in u16.call(4): onde[b.slice(12 + i * 16, 16 + i * 16).get_string_from_ascii()] = u16.call(20 + i * 16) << 16 | u16.call(22 + i * 16)
	var u := float(u16.call(onde.head + 18))
	return Vector3(s16.call(onde.hhea + 4), -s16.call(onde.hhea + 6), s16.call(onde.hhea + 8)) / u

static func fonte(peso: int, ital := false) -> FontVariation:
	var k := peso * 2 + int(ital)
	if _fontes.has(k): return _fontes[k]
	if not _base:
		for n in FAMILIAS:
			_base = _arquivo(n)
			if _base:
				_met = _metricas(_base.data)
				break
		if not _base:
			_base = FontFile.new()
			_base.fallbacks = [ThemeDB.fallback_font]
		var f: Array[Font] = _base.fallbacks
		for n in ["Segoe UI", "Segoe UI Symbol", "Segoe UI Emoji"]:
			var x := _arquivo(n)
			if x: f.append(x)
		_base.fallbacks = f
	var v := FontVariation.new()
	v.base_font = _base
	v.variation_opentype = {"weight": clampi(peso, 300, 700)}
	if ital: v.variation_transform = Transform2D(Vector2(1, 0), Vector2(.21, 1), Vector2.ZERO)
	_fontes[k] = v
	return v

static func larga() -> void:
	_medidos.clear()
	_fontes.clear()
	_base = null

# O TextServer só mede em tamanho inteiro: 12,5 vira 25 com escala de meio.
static func _tam(t: float) -> Array:
	var i := roundi(t)
	if absf(t - i) < .01: return [i, 1.0]
	return [roundi(t * 2), .5]

# {w, g: [[rid, tamanho, índice, x, y]...], e: escala}
static func mede(t: String, peso: int, tam: float, ital := false, espaco := 0.0, tabela := false) -> Dictionary: # tabela: algarismos da mesma largura (font-variant-numeric: tabular-nums)
	var k := "%d|%.2f|%d|%.2f|%s" % [peso, tam, int(ital) | int(tabela) << 1, espaco, t]
	if _medidos.has(k): return _medidos[k]
	if _medidos.size() > 6000: _medidos.clear()
	var ts := TextServerManager.get_primary_interface()
	var q := _tam(tam)
	var s := ts.create_shaped_text()
	ts.shaped_text_add_string(s, t, fonte(peso, ital).get_rids(), q[0], {ts.name_to_tag("tnum"): 1} if tabela else {})
	ts.shaped_text_shape(s)
	var x := 0.0
	var g := []
	for l in ts.shaped_text_get_glyphs(s):
		var o: Vector2 = l.offset
		for r in l.repeat:
			g.append([l.font_rid, l.font_size, l.index, x + o.x * q[1], o.y * q[1]])
			x += l.advance * q[1]
		if l.count > 0: x += espaco
	ts.free_rid(s)
	var m := {"w": x, "g": g, "e": q[1]}
	_medidos[k] = m
	return m

# [subida, descida] em px inteiros, como o navegador arredonda.
static func altura(tam: float) -> Vector2:
	if not _base: fonte(400)
	return Vector2(roundf(_met.x * tam), roundf(_met.y * tam))
static func vao(tam: float) -> float: return _met.z * tam

static func desenha(item: RID, m: Dictionary, p: Vector2, cor: Color, contorno := 0.0) -> void:
	var ts := TextServerManager.get_primary_interface()
	var e: float = m.e
	if e != 1.0: RenderingServer.canvas_item_add_set_transform(item, Transform2D(0, Vector2(e, e), 0, Vector2.ZERO))
	for l in m.g:
		var o := Vector2(p.x + l[3], p.y + l[4]) / e
		if contorno > 0: ts.font_draw_glyph_outline(l[0], item, l[1], roundi(contorno / e), o, l[2], cor, e)
		else: ts.font_draw_glyph(l[0], item, l[1], o, l[2], cor, e)
	if e != 1.0: RenderingServer.canvas_item_add_set_transform(item, Transform2D())
