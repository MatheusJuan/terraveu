class_name Cartografia
# O mapa e o minimapa: src/jogo.js, "mapa" e "minimapa". O terreno explorado vira uma imagem só, de 64 × 64 pedaços em volta do centro.

const LADO := 64 # pedaços; cada um são 8 × 8 pontos
static var RS := RenderingServer
static var _img: Image
static var _tex: ImageTexture
static var _canto := Vector2i(1 << 30, 0)
static var _epoca := -1
static var _novos := {}
static var _antes := []

# Cada pedaço visitado vira 8x8 amostras: bloco do topo e altura.
static func amostrar(cx: int, cz: int) -> void:
	var u := PackedByteArray()
	u.resize(128)
	var q: Mundo.Chunk = J.m.chunk(cx, cz) # acima do topo só há ar: desce dali, lendo direto do chunk
	var blocos = q.b # bytes, ou inteiros desde a 1.61, em que há bloco acima de 255
	for a in 8:
		for b in 8:
			var i := a * 2 + 1 | (b * 2 + 1) << 4
			var y := mini(Mundo.H - 2, q.topo)
			var id := 0
			while y > 0:
				id = blocos[i | y << 8]
				if id and Blocos.TIPO[id] != 2: break
				y -= 1
			u[b * 8 + a] = id & 255 # um byte por amostra, como no jogo
			u[64 + b * 8 + a] = y
	var k := "%d,%d" % [cx, cz]
	var v := Marshalls.raw_to_base64(u)
	if J.mapa.get(k) == v: return
	J.mapa[k] = v
	_novos[k] = true
	if J.mapa.size() > 1500: J.mapa.erase(J.mapa.keys()[0])
static func mapear() -> void:
	if not J.m or not J.j: return
	var px := floori(J.j.p[0]) >> 4
	var pz := floori(J.j.p[2]) >> 4
	var novos := 6
	for r in 6:
		for a in range(-r, r + 1):
			for b in range(-r, r + 1):
				if maxi(absi(a), absi(b)) != r or novos <= 0 or not J.m.chunk(px + a, pz + b): continue
				# O pedaço onde o jogador está é refeito, para as construções aparecerem.
				if r and J.mapa.has("%d,%d" % [px + a, pz + b]): continue
				amostrar(px + a, pz + b)
				novos -= 1
static func ladrilho(v: String) -> Image:
	var u := Marshalls.base64_to_raw(v)
	var i := Image.create_empty(8, 8, false, Image.FORMAT_RGBA8)
	var media: Array = Texturas.info.media
	for n in 64:
		var id := u[n]
		if not id: continue
		var s := 1 + clampf((u[64 + n] - u[64 + (n - 8 if n > 7 else n)]) * .16, -.35, .4)
		var c: Array = media[int(Tela_.blocos[id].tex[0])]
		var q := func(x: float) -> float: return floorf(sqrt(clampf(x * s * s, 0, 1)) * 255) / 255.0
		i.set_pixel(n & 7, n >> 3, Color(q.call(c[0]), q.call(c[1]), q.call(c[2])))
	return i
static func _folha(ox: float, oz: float) -> void:
	var c := Vector2i(floori(ox / 16), floori(oz / 16))
	var longe := _canto.x == 1 << 30 or absi(c.x - _canto.x - LADO / 2) > 12 or absi(c.y - _canto.y - LADO / 2) > 12
	if _epoca != J.epoca or longe or not _img:
		_epoca = J.epoca
		_canto = c - Vector2i(LADO / 2, LADO / 2)
		_img = Image.create_empty(LADO * 8, LADO * 8, false, Image.FORMAT_RGBA8)
		_novos = {}
		for k in J.mapa: _novos[k] = true
	elif _novos.is_empty(): return
	for k in _novos:
		if not J.mapa.has(k): continue
		var p: PackedStringArray = k.split(",")
		var q := Vector2i(int(p[0]), int(p[1])) - _canto
		if q.x < 0 or q.y < 0 or q.x >= LADO or q.y >= LADO: continue
		_img.blit_rect(ladrilho(J.mapa[k]), Rect2i(0, 0, 8, 8), q * 8)
	_novos = {}
	if _tex: _tex.update(_img)
	else: _tex = ImageTexture.create_from_image(_img)
# Desenha o terreno explorado em volta de (ox, oz), com o centro na origem do transform atual do item.
static func terreno(it: RID, ox: float, oz: float, escala: float, _alcance = null) -> void:
	_folha(ox, oz)
	RS.canvas_item_add_texture_rect(it, Rect2((_canto.x * 16 - ox) * escala, (_canto.y * 16 - oz) * escala, LADO * 16 * escala, LADO * 16 * escala), _tex.get_rid())

# ---------- pincéis ----------
static func _roda(it: RID, p: Vector2, r: float, cor: Color, l: float) -> void:
	var pts := PackedVector2Array()
	for i in 33: pts.append(p + Vector2.from_angle(i * TAU / 32) * r)
	RS.canvas_item_add_polyline(it, pts, [cor], l, true)
static func _icone(it: RID, i, cor: String, p: Vector2, lado: float, px: float) -> void:
	var t := Pintura.svg_solto(Tela_.svgIcone(i), Css.cor(cor), maxi(8, ceili(lado * px)))
	if t: RS.canvas_item_add_texture_rect(it, Rect2(p - Vector2(lado, lado) / 2, Vector2(lado, lado)), t.get_rid())
static func _texto(it: RID, t: String, p: Vector2, tam: float, peso: int, cor: Color, contorno := Color.TRANSPARENT, e := 1.0) -> void: # p: meio e linha de base
	var m := Letra.mede(t, peso, tam * e)
	RS.canvas_item_add_set_transform(it, Transform2D())
	var o := p * e - Vector2(m.w / 2, 0)
	if contorno.a > 0: Letra.desenha(it, m, o, contorno, 3.5 * e)
	Letra.desenha(it, m, o, cor)
	RS.canvas_item_add_set_transform(it, _base)
static var _base := Transform2D()
static func _seta(it: RID, p: Vector2, giro: float, k: float) -> void:
	var f := Transform2D(giro, p)
	var pts := PackedVector2Array([f * (Vector2(0, -11) * k), f * (Vector2(8, 9) * k), f * (Vector2(0, 4) * k), f * (Vector2(-8, 9) * k)])
	RS.canvas_item_add_polyline(it, PackedVector2Array([pts[0], pts[1], pts[2], pts[3], pts[0], pts[1]]), [Color("120e24")], 3, true)
	RS.canvas_item_add_triangle_array(it, [0, 1, 2, 0, 2, 3], pts, [Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE])
static func _terra(e: Elem) -> RID: # o terreno é ampliado sem suavizar, num item próprio, por baixo do resto
	if not e.ci.has("b"):
		e.ci.b = RS.canvas_item_create()
		RS.canvas_item_set_parent(e.ci.b, e.ci.c)
		RS.canvas_item_set_draw_behind_parent(e.ci.b, true)
		RS.canvas_item_set_default_texture_filter(e.ci.b, RenderingServer.CANVAS_ITEM_TEXTURE_FILTER_NEAREST)
	RS.canvas_item_clear(e.ci.b)
	return e.ci.b

# ---------- minimapa ----------
static func minimapa() -> void:
	var e := Tela_.S("#mini")
	var O: Dictionary = J.OP
	e.oculto = not J.j or not O.mini
	if e.oculto: return
	e.est("--t", "%dpx" % Tela_.T.TAMANHOS[int(O.miniTam)])
	e.classe("quadrado", O.miniForma)
	if not e.pintor.is_valid(): e.pintor = _mini
	if not e.ci.has("c"): return
	var j: Dictionary = J.j
	var agora := [snappedf(j.p[0], .05), snappedf(j.p[2], .05), snappedf(j.yaw, .004), O.miniZoom, O.miniGira, O.miniForma, j.fogueiras.hash(), j.get("postoFav"), j.get("cama"), _novos.size(), J.epoca]
	if agora == _antes: return
	_antes = agora
	RS.canvas_item_clear(e.ci.c)
	_mini(e.ci.c, _dentro(e))
static func _dentro(e: Elem) -> Rect2:
	var q := Tracado.moldura(e)
	return Rect2(q[3], q[0], maxf(0, e.w - q[1] - q[3]), maxf(0, e.h - q[0] - q[2]))
static func _mini(it: RID, d: Rect2) -> void:
	if not J.j or not J.m: return
	var j: Dictionary = J.j
	var O: Dictionary = J.OP
	var L := 256.0
	var m := L / 2
	var s: float = Tela_.T.ZOOMS[int(O.miniZoom)]
	var a: float = j.yaw if O.miniGira else 0.0
	var k := d.size.x / L
	var tb := _terra(Tela_.S("#mini"))
	_base = Transform2D(0, Vector2(k, k), 0, d.position)
	RS.canvas_item_add_rect(tb, d, Color("1d2838"))
	RS.canvas_item_add_set_transform(tb, _base * Transform2D(a, Vector2(m, m)))
	terreno(tb, j.p[0], j.p[2], s)
	RS.canvas_item_add_set_transform(it, _base)
	# Leva um deslocamento do mundo para a tela, sem deixar passar da borda.
	var borda := func(dx: float, dz: float, folga: float, sempre: bool) -> Vector2:
		var x := dx * cos(a) - dz * sin(a)
		var y := dx * sin(a) + dz * cos(a)
		var r := m - folga
		var q: float = maxf(absf(x), absf(y)) if O.miniForma else sqrt(x * x + y * y)
		if sempre or q > r:
			x *= r / (q if q else 1.0)
			y *= r / (q if q else 1.0)
		return Vector2(m + x, m + y)
	for l in [["N", 0, -1], ["L", 1, 0], ["S", 0, 1], ["O", -1, 0]]:
		var p: Vector2 = borda.call(l[1], l[2], 15.0, true)
		RS.canvas_item_add_circle(it, p, 12, Color(18 / 255.0, 13 / 255.0, 38 / 255.0, .85), true)
		_texto(it, l[0], (d.position + p * k + Vector2(0, 17 * k * .36)) / 1.0, 17 * k, 700, Color("ff6f6a") if l[0] == "N" else Color("f3eeff"))
	var marca := func(p, cor: String, icone) -> void:
		var q: Vector2 = borda.call((p[0] + .5 - j.p[0]) * s, (p[2] + .5 - j.p[2]) * s, 30.0, false)
		RS.canvas_item_add_circle(it, q, 13, Color(18 / 255.0, 13 / 255.0, 38 / 255.0, .9), true)
		_roda(it, q, 13, Css.cor(cor), 2)
		_icone(it, icone, cor, q, 18, k)
	if j.get("cama"): marca.call(j.cama, "#7ff0cf", 1)
	for f in j.fogueiras: marca.call(f.p, Tela_.T.CORES[f.cor], f.icone)
	var fav = Mercado.favorito()
	if fav: marca.call(fav.p, Tela_.T.MERCADORES[fav.tipo].cor, Tela_.T.MERCADORES[fav.tipo].icone)
	_seta(it, Vector2(m, m), 0.0 if O.miniGira else -j.yaw, 1.0)

# ---------- mapa ----------
static func desenharMapa() -> void:
	var e := Tela_.S("#cartografia")
	if not e: return
	e.pintor = _grande
	Tela_.pagina.repintar(e)
static func _grande(it: RID, d: Rect2) -> void:
	var j: Dictionary = J.j
	var L := 640.0
	var esc: float = [1.25, 2.5, 5.0][J.tela.zoom]
	var ox: float = J.tela.centro[0]
	var oz: float = J.tela.centro[1]
	var k := d.size.x / L
	var tb := _terra(Tela_.S("#cartografia"))
	_base = Transform2D(0, Vector2(k, k), 0, d.position)
	RS.canvas_item_add_rect(tb, d, Color("1d2838"))
	RS.canvas_item_add_set_transform(tb, _base * Transform2D(0, Vector2(L / 2, L / 2)))
	terreno(tb, ox, oz, esc)
	RS.canvas_item_add_set_transform(it, _base)
	var marca := func(x: float, z: float, cor: String, i, nome: String) -> void:
		var p := Vector2(clampf(L / 2 + (x - ox) * esc, 16, L - 16), clampf(L / 2 + (z - oz) * esc, 16, L - 16))
		RS.canvas_item_add_circle(it, p, 15, Color(18 / 255.0, 13 / 255.0, 38 / 255.0, .85), true)
		_roda(it, p, 15, Css.cor(cor), 2)
		_icone(it, i, cor, p, 20, k)
		if nome: _texto(it, nome, d.position + (p + Vector2(0, 30)) * k, 14 * k, 600, Color.WHITE, Color(12 / 255.0, 8 / 255.0, 28 / 255.0, .9))
	if j.get("cama"): marca.call(j.cama[0] + .5, j.cama[2] + .5, "#7ff0cf", 1, "Cama")
	if j.get("capsula"): marca.call(j.capsula[0] + .5, j.capsula[2] + .5, "#8fdcff", "M12 2c4 3 5 8 4 13l3 4v3l-5-3h-4l-5 3v-3l3-4C7 10 8 5 12 2zm0 6a2 2 0 100 4 2 2 0 000-4z", "Cápsula")
	for f in j.fogueiras: marca.call(f.p[0] + .5, f.p[2] + .5, Tela_.T.CORES[f.cor], f.icone, f.nome)
	for p in j.postos if j.get("postos") else []:
		var m: Dictionary = Tela_.T.MERCADORES[p.tipo]
		marca.call(p.p[0] + .5, p.p[2] + .5, m.cor, m.icone, ("★ " if j.get("postoFav") and Mercado.chavePosto(p) == j.postoFav else "") + m.n)
	_seta(it, Vector2(L / 2 + (j.p[0] - ox) * esc, L / 2 + (j.p[2] - oz) * esc), -j.yaw, 1.15)
	_texto(it, "N", d.position + Vector2(L / 2, 24) * k, 20 * k, 700, Color("ff6f6a"))
