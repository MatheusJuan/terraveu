class_name Malhas
# Dos bytes do jogo (posição, aD, aL) para uma malha do Godot, e os materiais do terreno.

static var materiais := {}

static var _indices := PackedInt32Array() # serve a qualquer malha: cada uma usa o começo

static func preparar(passos_relevo: int, ssr := 14) -> void:
	if not materiais.has("sombra"):
		materiais.sombra = ShaderMaterial.new()
		materiais.sombra.shader = load("res://shaders/sombra.gdshader")
	for k in ["terreno", "terreno_opaco", "planta", "agua", "longe"]:
		if not materiais.has(k):
			materiais[k] = ShaderMaterial.new()
			materiais[k].shader = load("res://shaders/%s.gdshader" % k)
		var m: ShaderMaterial = materiais[k]
		m.set_shader_parameter("uTex", Texturas.cor)
		m.set_shader_parameter("uNrm", Texturas.nrm)
		m.set_shader_parameter("uAlt", Texturas.alt)
		m.set_shader_parameter("magma", int(Texturas.info.magma))
		m.set_shader_parameter("barro", int(Texturas.info.barro))
		m.set_shader_parameter("uLava", Texturas.lava[0])
		m.set_shader_parameter("uLava2", Texturas.lava[1])
		m.set_shader_parameter("agua", int(Texturas.info.agua))
		m.set_shader_parameter("passos_relevo", passos_relevo)
		m.set_shader_parameter("ssr", ssr)
	if _indices.is_empty():
		# Quatro vértices por face, na ordem do jogo. O Godot quer a face da frente no sentido do relógio: os índices saem invertidos.
		_indices.resize(32768 * 6)
		for q in 32768:
			for k in 6: _indices[q * 6 + k] = q * 4 + [0, 2, 1, 0, 3, 2][k]

static func juntar(malha: ArrayMesh, p: PackedVector3Array, d: PackedByteArray, l: PackedByteArray, material: String) -> void:
	if p.is_empty(): return
	assert(p.size() / 4 * 6 <= _indices.size())
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_CUSTOM0] = d
	a[Mesh.ARRAY_CUSTOM1] = l
	a[Mesh.ARRAY_INDEX] = _indices.slice(0, p.size() / 4 * 6)
	malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	malha.surface_set_material(malha.get_surface_count() - 1, materiais[material])

# Só as posições: a malha que faz a sombra do chão opaco.
static func sombra(p) -> ArrayMesh:
	if not p: return null
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_INDEX] = _indices.slice(0, p.size() / 4 * 6)
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	m.surface_set_material(0, materiais.sombra)
	return m
