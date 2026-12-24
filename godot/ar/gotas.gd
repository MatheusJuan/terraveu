class_name Gotas
# Um punhado de pontos no ar. A CPU só diz onde e como cada um nasce; o caminho e a cor ao longo da vida saem no sombreador (shaders/gotas.gdshaderinc).
var no := MultiMeshInstance3D.new()
var mm := MultiMesh.new()
var mat := ShaderMaterial.new()
var fim := PackedFloat32Array() # em Laco.tempo

func _init(n: int, sombreador: String, ordem: int, pai: Node) -> void:
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.use_custom_data = true
	mm.mesh = QuadMesh.new()
	mm.instance_count = n
	mm.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
	for i in n: mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO))
	fim.resize(n)
	mat.shader = load("res://shaders/%s.gdshader" % sombreador)
	mat.render_priority = ordem # depois da água e do vidro, que são 0
	no.multimesh = mm
	no.material_override = mat
	no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pai.add_child(no)

func nasce(i: int, p: Vector3, v: Vector3, vida: float, t0: float, t1: float, cor: Color, s: float, roda := .2, pisca := 0.0) -> void:
	fim[i] = Laco.tempo + vida
	mm.set_instance_transform(i, Transform3D(v, Vector3(roda, s, pisca), Vector3(vida, t0, t1), p))
	mm.set_instance_color(i, cor)
	mm.set_instance_custom_data(i, Color(Laco.tempo, 0, 0, 0))

func esvazia() -> void:
	for i in fim.size():
		if fim[i] > 0:
			fim[i] = 0
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO))
