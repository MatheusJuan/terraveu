class_name Partes
# As esculturas de gente, itens, armaduras e mercadores (godot/corpo/partes.mjs) e o desenho delas: porParte() de src/modelos.js.
# Quem quer algo na tela chama por() a cada quadro; o que não foi pedido no quadro some sozinho.
const NO_MUNDO := 0
const LISA := 1
const NA_MAO := 2
static var info := {}
static var cam: Camera3D # R.cam: a coordenação põe aqui; sem isso, vale a primeira câmera ligada que for achada
static var _dados := PackedByteArray()
static var _malhas := {}
static var _usos := {} # nome e jeito → { malha, n: pedidas neste quadro, vis: acesas, r: instâncias }
static var _mats := []
static var _icones := {}

static func carregar() -> void:
	if info: return
	info = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/corpo.json")))
	_dados = FileAccess.get_file_as_bytes("res://gerado/corpo.gz").decompress(int(info.total) * 4, FileAccess.COMPRESSION_GZIP)
	for nome in ["peca", "peca_mao"]:
		var m := ShaderMaterial.new()
		m.shader = load("res://corpo/%s.gdshader" % nome)
		m.set_shader_parameter("paleta", PackedVector3Array([Vector3.ONE, Vector3.ONE, Vector3.ONE, Vector3.ONE, Vector3.ONE, Vector3.ONE, Vector3.ONE, Vector3.ONE]))
		_mats.append(m)
	if not RenderingServer.frame_pre_draw.is_connected(_fecha): RenderingServer.frame_pre_draw.connect(_fecha)

static func tem(nome: String) -> bool:
	carregar()
	return info.partes.has(nome)

static func malha(nome: String) -> ArrayMesh:
	if _malhas.has(nome): return _malhas[nome]
	var onde: Array = info.partes[nome]
	var i: int = onde[0] * 4
	var v: int = onde[1]
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = _dados.slice(i, i + v * 12).to_vector3_array()
	a[Mesh.ARRAY_NORMAL] = _dados.slice(i + v * 12, i + v * 24).to_vector3_array()
	a[Mesh.ARRAY_TEX_UV] = _dados.slice(i + v * 24, i + v * 32).to_vector2_array()
	a[Mesh.ARRAY_TEX_UV2] = _dados.slice(i + v * 32, i + v * 40).to_vector2_array()
	a[Mesh.ARRAY_CUSTOM0] = _dados.slice(i + v * 40, i + v * 56).to_float32_array()
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	_malhas[nome] = m
	return m

# Um par de materiais por aparência: [no mundo, na mão]. cores: papel → cor já ao quadrado, como o jogo usa.
static func materiais(cores := {}) -> Array:
	carregar()
	if not cores: return _mats
	var r := []
	for m in _mats: r.append(m.duplicate())
	pintar(r, cores)
	return r
static func pintar(mats: Array, cores: Dictionary) -> void:
	var p := PackedVector3Array([Vector3.ONE])
	for k in info.PAPEIS: p.append(cores.get(k, Vector3.ONE))
	for m in mats: m.set_shader_parameter("paleta", p)

static func camera() -> Camera3D:
	if not is_instance_valid(cam):
		var l := (Engine.get_main_loop() as SceneTree).root.find_children("*", "Camera3D", true, false)
		cam = l[0] if l else null
	return cam

static var anota = null # lista: em vez de desenhar, guarda o pedido; é como a prova compara com o jogo
static func peca(m: Transform3D, cor: Vector3, luz: Vector3, op := {}) -> void:
	if anota != null: anota.append(["peca", m, luz, cor, op])
	else: Desenho.peca(m, cor, luz, op)
static func por(nome: String, m: Transform3D, luz: Vector3, jeito := NO_MUNDO, cor = null, mats = null) -> void:
	carregar()
	if not info.partes.has(nome): return
	if anota != null:
		anota.append([nome, m, luz, jeito, mats])
		return
	var chave := nome + ("*" if jeito == NA_MAO else "")
	var u = _usos.get(chave)
	if u == null:
		u = {"malha": malha(nome), "n": 0, "vis": 0, "r": []}
		_usos[chave] = u
	if u.n == u.r.size():
		var c := camera()
		if c == null: return
		if _mats[0].get_shader_parameter("uTex") == null:
			for q in _mats:
				q.set_shader_parameter("uTex", Texturas.cor)
				q.set_shader_parameter("uNrm", Texturas.nrm)
		var r := RenderingServer.instance_create2(u.malha.get_rid(), c.get_world_3d().scenario)
		if jeito == NA_MAO: RenderingServer.instance_geometry_set_cast_shadows_setting(r, RenderingServer.SHADOW_CASTING_SETTING_OFF)
		RenderingServer.instance_set_ignore_culling(r, jeito == NA_MAO)
		RenderingServer.instance_set_visible(r, false)
		u.r.append(r)
	var rid: RID = u.r[u.n]
	var mat: ShaderMaterial = (mats if mats else _mats)[1 if jeito == NA_MAO else 0]
	if mat.get_shader_parameter("uTex") == null:
		mat.set_shader_parameter("uTex", Texturas.cor)
		mat.set_shader_parameter("uNrm", Texturas.nrm)
	RenderingServer.instance_set_transform(rid, m)
	RenderingServer.instance_geometry_set_material_override(rid, mat.get_rid())
	RenderingServer.instance_geometry_set_shader_parameter(rid, &"luz_do_lugar", luz / 15.0)
	RenderingServer.instance_geometry_set_shader_parameter(rid, &"lisa", cor if cor != null else Vector4.ZERO)
	if u.n >= u.vis: RenderingServer.instance_set_visible(rid, true)
	u.n += 1

static func _fecha() -> void:
	for u in _usos.values():
		for i in range(u.n, u.vis): RenderingServer.instance_set_visible(u.r[i], false)
		u.vis = u.n
		u.n = 0

static func soltar() -> void:
	for u in _usos.values():
		for r in u.r: RenderingServer.free_rid(r)
	_usos.clear()

# Imagem de um item ("pic_ferro"), de uma criatura do diário ("retrato/bolim") ou da sombra dela ("retrato/bolim?").
static func icone(k: String) -> Texture2D:
	if _icones.has(k): return _icones[k]
	if not _icones.has("*"):
		var i = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/icones.json")) if FileAccess.file_exists("res://gerado/icones.json") else null
		_icones["*"] = [i.lista, FileAccess.get_file_as_bytes("res://gerado/icones.gz").decompress(int(i.total), FileAccess.COMPRESSION_GZIP)] if i else [{}, PackedByteArray()]
	var t: Texture2D = null
	var onde = _icones["*"][0].get(k)
	if onde:
		var im := Image.new()
		im.load_png_from_buffer(_icones["*"][1].slice(int(onde[0]), int(onde[0] + onde[1])))
		im.generate_mipmaps()
		t = ImageTexture.create_from_image(im)
	_icones[k] = t
	return t
