class_name MagiasDesenho
extends Node3D
# Porte de src/frentes/45-magias-d-desenho.js: três malhas instanciadas (anel, fio, grão) e um shader só. Os 28 números de cada instância vão numa textura; as alturas do chão, em outra. Com os sinais, são três.
# Basta pôr um nó deste na cena 3D. Ele desenha o que MG_anel, MG_fio e MG_grao escreveram e acende as luzes.
var _mat := ShaderMaterial.new()
var _malhas: Array[MultiMeshInstance3D] = []
var _dados: ImageTexture
var _alt: ImageTexture
var _bytes := PackedByteArray()
static var sinais: ImageTexture

static func atlas() -> ImageTexture:
	if not sinais:
		var im := Image.create_from_data(MagiasSinais.MG_CEL * 4, MagiasSinais.MG_CEL * 3, false, Image.FORMAT_R8, MagiasSinais.MG_atlas())
		im.generate_mipmaps()
		sinais = ImageTexture.create_from_image(im)
	return sinais

func _ready() -> void:
	name = "Magias"
	process_priority = 1000 # depois de o laço escrever as listas do quadro
	_mat.shader = preload("res://magia/magia.gdshader")
	_mat.render_priority = 20 # por cima da água e do vidro, como no jogo
	_dados = ImageTexture.create_from_image(Image.create_empty(7, MagiasSinais.MG_TOTAL, false, Image.FORMAT_RGBAF))
	_alt = ImageTexture.create_from_image(Image.create_empty(MagiasSinais.MG_COL, MagiasSinais.MG_LINHAS, false, Image.FORMAT_RF))
	_mat.set_shader_parameter("uDados", _dados)
	_mat.set_shader_parameter("uMgAlt", _alt)
	_mat.set_shader_parameter("uMgSinais", atlas())
	for k in ["anel", "fio", "grao"]: # a faixa primeiro, as linhas por cima
		var malha := ArrayMesh.new()
		malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, MagiasSinais.MG_malha([2, 0, 1], MagiasSinais.MG_SEG) if k == "anel" else MagiasSinais.MG_malha([3], MagiasSinais.MG_PASSOS) if k == "fio" else MagiasSinais.MG_malhaGrao())
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = malha
		mm.instance_count = MagiasSinais.MG_TETO[k]
		mm.visible_instance_count = 0
		var no := MultiMeshInstance3D.new()
		no.multimesh = mm
		no.material_override = _mat.duplicate()
		no.material_override.render_priority = 20 + _malhas.size()
		no.material_override.set_shader_parameter("uInicio", MagiasSinais.MG_INICIO[k])
		no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		no.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5) # o lugar de cada instância está na textura, não aqui
		add_child(no)
		_malhas.append(no)

func _exit_tree() -> void: sinais = null # textura guardada em classe viveria mais que a placa de vídeo, e o programa cairia ao fechar
func _process(dt: float) -> void: atualizar(dt)
func atualizar(dt: float) -> void:
	var cam := get_viewport().get_camera_3d()
	Magias.MG_acende(dt, cam.global_position if cam else Vector3.ZERO)
	var n := [MagiasSinais.nAnel, MagiasSinais.nFio, MagiasSinais.nGrao]
	for i in 3:
		_malhas[i].multimesh.visible_instance_count = n[i]
		_malhas[i].visible = n[i] > 0
	if n[0] + n[1] + n[2] == 0: return
	_dados.update(Image.create_from_data(7, MagiasSinais.MG_TOTAL, false, Image.FORMAT_RGBAF, MagiasSinais.MG_dados.to_byte_array()))
	if MagiasSinais.nAlt: _alt.update(Image.create_from_data(MagiasSinais.MG_COL, MagiasSinais.MG_LINHAS, false, Image.FORMAT_RF, MagiasSinais.MG_alt.to_byte_array()))
	# A exposição sobe à noite e na caverna: a magia desce junto e não estoura. Quem sabe dela é a Tela.
	var tela := get_viewport().get_parent()
	var expo = tela.get("exposicao") if tela else null
	var ceu = tela.get("ceu") if tela else null
	var camara = tela.get("ceu_da_camera") if tela else null
	for no in _malhas:
		no.material_override.set_shader_parameter("uMgEmi", 1.5 / (.45 + (expo if expo != null else 1.0)))
		no.material_override.set_shader_parameter("uMgSol", (ceu.dia if ceu else 0.0) * (camara if camara != null else 1.0))
