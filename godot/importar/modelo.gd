@tool
extends EditorScenePostImport
# Chamado pelo Godot ao importar cada GLB. Troca os materiais pelo shader do jogo, guarda o manifesto na cena e marca os clipes que se repetem.

func _post_import(cena: Node) -> Object:
	var nome := get_source_file().get_file().get_basename()
	var man: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(get_source_file().get_basename() + ".json"))
	var malha: MeshInstance3D = cena.find_children("*", "MeshInstance3D")[0]
	for i in malha.mesh.get_surface_count():
		var de: BaseMaterial3D = malha.mesh.surface_get_material(i)
		var para := ShaderMaterial.new()
		para.resource_name = de.resource_name
		para.shader = load("res://shaders/criatura.gdshader")
		if de.albedo_texture:
			para.set_shader_parameter("tem_textura", true)
			para.set_shader_parameter("cor_tex", de.albedo_texture)
			para.set_shader_parameter("orm_tex", de.roughness_texture)
		malha.mesh.surface_set_material(i, para)
	var anim: AnimationPlayer = cena.find_children("*", "AnimationPlayer")[0]
	for c in man.clipes:
		if c.volta: anim.get_animation(c.nome).loop_mode = Animation.LOOP_LINEAR
	cena.name = nome
	cena.set_meta("manifesto", man)
	return cena
