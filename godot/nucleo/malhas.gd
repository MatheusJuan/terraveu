class_name Malhas
# Dos bytes do jogo (posição, aD, aL) para uma malha do Godot, e os materiais do terreno.

static var materiais := {}

static func preparar(passos_relevo: int) -> void:
	for k in ["terreno", "planta", "agua"]:
		if not ResourceLoader.exists("res://shaders/%s.gdshader" % k): continue
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/%s.gdshader" % k)
		m.set_shader_parameter("uTex", Texturas.cor)
		m.set_shader_parameter("uNrm", Texturas.nrm)
		m.set_shader_parameter("uAlt", Texturas.alt)
		m.set_shader_parameter("magma", int(Texturas.info.magma))
		m.set_shader_parameter("passos_relevo", passos_relevo)
		materiais[k] = m

# Quatro vértices por face, na ordem do jogo. O Godot quer a face da frente no sentido do relógio: os índices saem invertidos.
static func indices(vertices: int) -> PackedInt32Array:
	var r := PackedInt32Array()
	r.resize(vertices / 4 * 6)
	var j := 0
	for i in range(0, vertices, 4):
		r[j] = i
		r[j + 1] = i + 2
		r[j + 2] = i + 1
		r[j + 3] = i
		r[j + 4] = i + 3
		r[j + 5] = i + 2
		j += 6
	return r

static func juntar(malha: ArrayMesh, p: PackedVector3Array, d: PackedByteArray, l: PackedByteArray, material: String) -> void:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_CUSTOM0] = d
	a[Mesh.ARRAY_CUSTOM1] = l
	a[Mesh.ARRAY_INDEX] = indices(p.size())
	malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	malha.surface_set_material(malha.get_surface_count() - 1, materiais[material])
