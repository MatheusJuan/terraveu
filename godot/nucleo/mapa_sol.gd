class_name MapaSol
extends SubViewport
# O mapa de sombra do jogo (camS e this.sm em src/render.js), para quem precisa perguntar a ele fora da luz do motor: a luz no ar (volume.gdshader).
# O Godot não empresta o mapa dele a um passe de tela. Este é outro mundo, só com a profundidade de quem faz sombra: cada nó da cena ganha aqui um espelho, com a mesma malha.
const ACIMA := 200.0 # a câmera fica a 200 blocos na direção do sol e enxerga 420, como lá
const FUNDO := 420.0
static var atual: MapaSol
static var _mat := {}
var de_mundo := Transform3D() # do mundo para o mapa: x e y de -1 a 1, z em blocos a partir da câmera do sol
var alcance := 112.0
var cada := 2 # de quantos em quantos quadros ele é refeito: sombraCada
var _cam := Camera3D.new()
var _espelhos := {} # id do nó → [nó, instância]
var _andam := {} # os que mudam de lugar: criaturas
var _n := 0

func _init() -> void:
	own_world_3d = true
	use_hdr_2d = true # a distância passa de 1: parte inteira no vermelho, fração no verde
	positional_shadow_atlas_size = 0
	render_target_update_mode = SubViewport.UPDATE_DISABLED
	_cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	_cam.near = 1
	_cam.far = FUNDO
	var a := Environment.new()
	a.background_mode = Environment.BG_COLOR
	a.background_color = Color.BLACK
	a.ambient_light_source = Environment.AMBIENT_SOURCE_DISABLED
	a.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	_cam.environment = a
	add_child(_cam)
	for k in ["terreno", "solido"]:
		if _mat.has(k): continue
		_mat[k] = ShaderMaterial.new()
		_mat[k].shader = load("res://shaders/sol_%s.gdshader" % k)

func _ready() -> void:
	_cam.current = true
	_mat.terreno.set_shader_parameter("uTex", Texturas.cor)
	atual = self
func _exit_tree() -> void:
	for e in _espelhos.values(): RenderingServer.free_rid(e[1])
	_espelhos.clear()
	_andam.clear()
	if atual == self: atual = null
	_mat = {}

# Chamar com o nó já na árvore. anda: criatura, que muda de lugar e de pose.
static func espelha(n: GeometryInstance3D, terreno := false, anda := false) -> void:
	if not atual or atual._espelhos.has(n.get_instance_id()): return
	var i := RenderingServer.instance_create()
	RenderingServer.instance_set_scenario(i, atual.find_world_3d().scenario)
	RenderingServer.instance_geometry_set_material_override(i, _mat["terreno" if terreno else "solido"].get_rid())
	var id := n.get_instance_id()
	atual._espelhos[id] = [n, i]
	if anda:
		atual._andam[id] = [n, i]
		var pele = (n as MeshInstance3D).get_skin_reference()
		RenderingServer.instance_set_base(i, n.get_base())
		if pele: RenderingServer.instance_attach_skeleton(i, pele.get_skeleton())
	refaz(n)
	n.visibility_changed.connect(refaz.bind(n))
	n.tree_exiting.connect(atual._solta.bind(id))
# A malha, a vista ou a sombra do nó mudou.
static func refaz(n: GeometryInstance3D) -> void:
	if not atual: return
	var e = atual._espelhos.get(n.get_instance_id())
	if e == null: return
	var ve: bool = n.is_visible_in_tree() and n.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and n.get_base().is_valid()
	if ve and not atual._andam.has(n.get_instance_id()): RenderingServer.instance_set_base(e[1], n.get_base())
	RenderingServer.instance_set_transform(e[1], n.global_transform)
	RenderingServer.instance_set_visible(e[1], ve)
func _solta(id: int) -> void:
	if not _espelhos.has(id): return
	RenderingServer.free_rid(_espelhos[id][1])
	_espelhos.erase(id)
	_andam.erase(id)

# Uma vez por quadro. luz: para onde está o sol (ou a lua).
func atualizar(olho: Vector3, luz: Vector3, usa: bool) -> void:
	_n += 1
	if not usa or _n % cada: return
	var c := (olho / 2).round() * 2
	_cam.size = alcance * 2
	_cam.look_at_from_position(c + luz * ACIMA, c, Vector3.UP if absf(luz.y) < .99 else Vector3.RIGHT)
	de_mundo = Transform3D(Basis.from_scale(Vector3(1 / alcance, 1 / alcance, -1)), Vector3.ZERO) * _cam.global_transform.affine_inverse()
	for e in _andam.values(): RenderingServer.instance_set_transform(e[1], e[0].global_transform)
	render_target_update_mode = SubViewport.UPDATE_ONCE
