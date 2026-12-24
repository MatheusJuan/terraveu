class_name Partes
# O desenho do corpo: a gente, com a cor por papel (godot/corpo/partes.mjs), e o resto por Desenho.parte().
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
	for nome in ["gente", "gente_mao"]:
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
	if info.partes[nome][0] < 0: # escultura que não muda de cor: item/<k>, multi/<modo>, armadura/<k>/<junta>, posto/<tipo>/<parte>
		var q := nome.split("/")
		if q.size() == 2: Desenho.parte("itens" if q[0] == "item" else q[0], q[1], m, luz, jeito, cor)
		else: Desenho.parte(q[0] + "_" + q[1], q[2], m, luz, jeito, cor)
		return
	# Minimizado ou sem janela o Godot não desenha e frame_pre_draw não vem: sem isto o estoque de nós cresceria a cada quadro.
	if Engine.get_process_frames() != _quadro:
		_quadro = Engine.get_process_frames()
		_fecha()
	var chave := nome + ("*" if jeito == NA_MAO else "")
	var u = _usos.get(chave)
	if u == null:
		u = {"malha": malha(nome), "n": 0, "vis": 0, "r": [], "lisa": false}
		_usos[chave] = u
	if u.n == u.r.size():
		var c := camera()
		if c == null: return
		var novo := MeshInstance3D.new()
		novo.mesh = u.malha
		novo.visible = false
		if jeito == NA_MAO:
			novo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			novo.ignore_occlusion_culling = true
			novo.custom_aabb = AABB(Vector3.ONE * -1e4, Vector3.ONE * 2e4) # sempre à vista
		c.get_parent().add_child(novo)
		if jeito != NA_MAO: MapaSol.espelha(novo, "solido", true)
		u.r.append(novo)
	var no: MeshInstance3D = u.r[u.n]
	var mat: ShaderMaterial = (mats if mats else _mats)[1 if jeito == NA_MAO else 0]
	if mat.get_shader_parameter("uTex") == null:
		mat.set_shader_parameter("uTex", Texturas.cor)
		mat.set_shader_parameter("uNrm", Texturas.nrm)
	no.transform = m
	if no.material_override != mat: no.material_override = mat
	no.set_instance_shader_parameter(&"luz_do_lugar", luz / 15.0)
	if u.lisa or cor != null: no.set_instance_shader_parameter(&"lisa", cor if cor != null else Vector4.ZERO)
	u.lisa = u.lisa or cor != null
	no.visible = true
	u.n += 1
	novo_quadro = true

# Só num quadro em que alguém desenhou: com o laço parado (pausa, foto), a última imagem fica, como em Desenho.
static var novo_quadro := false
static var _quadro := -1
static func _fecha() -> void:
	if not novo_quadro: return
	novo_quadro = false
	for u in _usos.values():
		for i in range(u.n, u.vis): u.r[i].visible = false
		u.vis = u.n
		u.n = 0

static func soltar() -> void:
	for u in _usos.values():
		for r in u.r:
			if is_instance_valid(r): r.queue_free()
	_usos.clear()
	_malhas.clear()
	_mats.clear()
	info = {}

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
