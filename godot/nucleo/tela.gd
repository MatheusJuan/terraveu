class_name Tela
extends TextureRect
# Monta o caminho da imagem do jogo: a cena em 3D num quadro HDR na escala pedida, as nuvens num quadro menor e o passe final na janela.

# QUAL de src/render.js, conferida em provas/ar_conta.gd. tapas acima de 6: planta e árvore também fazem sombra. nuvens, raios e sombra são nuv, vel e sombra de lá.
const QUAL := {
	"baixa": {"nome": "Baixa", "relevo": 8, "dist": 5, "longe": 208.0, "sombra": 1024, "tapas": 4, "nuvens": 10, "raios": 6, "ssr": 0, "escala": .7, "mato": false, "fxaa": false},
	"media": {"nome": "Média", "relevo": 12, "dist": 7, "longe": 304.0, "sombra": 1536, "tapas": 6, "nuvens": 14, "raios": 10, "ssr": 14, "escala": .8, "mato": true, "fxaa": true},
	"alta": {"nome": "Alta", "relevo": 18, "dist": 9, "longe": 400.0, "sombra": 2048, "tapas": 9, "nuvens": 20, "raios": 16, "ssr": 24, "escala": 1.0, "mato": true, "fxaa": true},
	"ultra": {"nome": "Ultra", "relevo": 28, "dist": 13, "longe": 480.0, "sombra": 2048, "tapas": 14, "nuvens": 28, "raios": 24, "ssr": 40, "escala": 1.0, "mato": true, "fxaa": true},
}
static var atual: Tela # a que está na cena
var mundo := SubViewport.new() # aqui dentro mora tudo o que é 3D
var camera := Camera3D.new()
var sol := DirectionalLight3D.new()
var ceu := Ceu.new()
var escala := .8
var alisa := true # FXAA, ligado da Média para cima
var exposicao := 1.0
var ceu_da_camera := 1.0 # quanto do céu chega à câmera: cai dentro de caverna
var submersa := false
var nev := 1.3 / 304 # densidade da névoa pela distância de visão: 1.3 / longe
var nev_perto := 1.12 / 112 # a mesma sem o relevo distante: dentro da caverna e debaixo d'água
var _marca := MeshInstance3D.new()
var _marca_m := ShaderMaterial.new()
var dano := 0.0 # vermelho nas bordas
var brilho := 1.0
var gelo := 0.0 # geada nas bordas, de 0 a 1
var _geada := TextureRect.new()
var _nuvens := SubViewport.new()
var _nuvem := ShaderMaterial.new()
var _ceu := ShaderMaterial.new()
var passos_nuvem := 14:
	set(v):
		passos_nuvem = v
		_nuvem.set_shader_parameter("passos", v)
var _fim := ShaderMaterial.new()
var _ldr := SubViewport.new()
var _fxaa := ShaderMaterial.new()
var _raios := MeshInstance3D.new()
var _raio := ShaderMaterial.new()
var passos_raio := 10
var volume := true # luz no ar: opção do jogador, fora da qualidade Baixa
var _volumes := MeshInstance3D.new()
var _volume := ShaderMaterial.new()

func _init() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	expand_mode = TextureRect.EXPAND_IGNORE_SIZE

func _ready() -> void:
	Texturas.carregar()
	_nuvens.use_hdr_2d = true
	_nuvens.disable_3d = true
	_nuvens.transparent_bg = true # o alfa diz quanto a nuvem tapa o céu
	_nuvens.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var pano := ColorRect.new()
	pano.set_anchors_preset(Control.PRESET_FULL_RECT)
	_nuvem.shader = preload("res://shaders/nuvem.gdshader")
	pano.material = _nuvem
	_nuvens.add_child(pano)
	add_child(_nuvens)
	mundo.use_hdr_2d = true
	mundo.own_world_3d = true
	mundo.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	mundo.positional_shadow_atlas_size = 0
	add_child(mundo)
	camera.keep_aspect = Camera3D.KEEP_HEIGHT # o campo de visão do jogo é o vertical
	camera.fov = 74
	camera.near = .07
	camera.far = 700
	var amb := Environment.new()
	amb.background_mode = Environment.BG_COLOR
	amb.background_color = Color.BLACK
	amb.ambient_light_source = Environment.AMBIENT_SOURCE_DISABLED
	amb.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	amb.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	# Bloom do jogo: cinco tamanhos somados, só do que passa de 0,85, com peso 0,22. O do motor borra de outro jeito: força e pesos vêm de duas varreduras contra as fotos do jogo.
	amb.glow_enabled = true
	amb.glow_normalized = false
	amb.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	amb.glow_hdr_threshold = .85
	amb.glow_intensity = .26
	amb.glow_strength = 1.0
	amb.glow_bloom = 0.0
	amb.glow_hdr_scale = .6
	for i in 7: amb.set_glow_level(i, [1.5, 1.3, 1.0, .6, .3, 0.0, 0.0][i]) # medido contra as fotos do jogo: o borrão do motor é mais largo que o de lá
	camera.environment = amb
	mundo.add_child(camera)
	camera.current = true
	sol.shadow_enabled = true
	sol.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sol.directional_shadow_max_distance = 112
	# O viés é o do jogo, em onde_ha_sombra() (shaders/comum.gdshaderinc): o do motor muda de uma faixa para a outra.
	sol.shadow_bias = 0
	sol.shadow_normal_bias = 1 # em texels de cada faixa: quase nada perto, e tira as listras da faixa de longe
	sol.directional_shadow_fade_start = .95
	sol.shadow_blur = 1.6
	mundo.add_child(sol)
	var q := MeshInstance3D.new()
	q.mesh = QuadMesh.new()
	_ceu.shader = preload("res://shaders/ceu.gdshader")
	_ceu.set_shader_parameter("uNuv", _nuvens.get_texture())
	_ceu.render_priority = 127 # por último: só pinta onde nada tapou
	q.mesh.material = _ceu
	q.extra_cull_margin = 16384
	q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	camera.add_child(q)
	_raios.mesh = QuadMesh.new()
	_raio.shader = preload("res://shaders/raios.gdshader")
	_raio.render_priority = 127
	_raios.mesh.material = _raio
	_raios.extra_cull_margin = 16384
	_raios.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	camera.add_child(_raios)
	_marca.mesh = BoxMesh.new()
	_marca_m.shader = preload("res://shaders/marca.gdshader")
	_marca_m.render_priority = 4
	_marca.material_override = _marca_m
	_marca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_marca.visible = false
	mundo.add_child(_marca)
	_volumes.mesh = QuadMesh.new()
	_volume.shader = preload("res://shaders/volume.gdshader")
	_volume.render_priority = 126
	_volumes.mesh.material = _volume
	_volumes.extra_cull_margin = 16384
	_volumes.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	camera.add_child(_volumes)
	_fim.shader = preload("res://shaders/fim.gdshader")
	_fim.set_shader_parameter("cena", mundo.get_texture())
	_ldr.disable_3d = true
	_ldr.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var pano_fim := ColorRect.new()
	pano_fim.set_anchors_preset(Control.PRESET_FULL_RECT)
	pano_fim.material = _fim
	_ldr.add_child(pano_fim)
	add_child(_ldr)
	_fxaa.shader = preload("res://shaders/fxaa.gdshader")
	_fxaa.set_shader_parameter("cena", _ldr.get_texture())
	texture = _ldr.get_texture()
	_geada.set_anchors_preset(Control.PRESET_FULL_RECT)
	_geada.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_geada.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_geada.visible = false
	add_child(_geada)
	atual = self
	Desenho.abrir(mundo)
	Ar.abrir(mundo)
	get_viewport().size_changed.connect(ajustar)
	ajustar()

func _exit_tree() -> void:
	Ar.soltar()
	Desenho.soltar()
	if atual == self: atual = null

func ajustar() -> void:
	var t := Vector2(get_viewport().get_visible_rect().size)
	mundo.size = Vector2i((t * escala).round()).max(Vector2i(2, 2))
	_ldr.size = mundo.size
	material = _fxaa if alisa else null
	_fxaa.set_shader_parameter("uPx", Vector2.ONE / Vector2(mundo.size))
	_nuvens.size = Vector2i((Vector2(mundo.size) / 3.0).ceil())
	_ceu.set_shader_parameter("uNPx", Vector2(.75, .75) / Vector2(_nuvens.size))
	_fim.set_shader_parameter("uPx", Vector2.ONE / Vector2(mundo.size))

# Aplica à imagem um nível de QUAL e devolve os números dele já com a distância pedida (0: a do nível), para o terreno.
func qualidade(nome: String, dist := 0) -> Dictionary:
	var q: Dictionary = QUAL.get(nome, QUAL.media).duplicate()
	if dist:
		if dist > q.dist: q.longe = maxf(q.longe, dist * 16 + 220)
		q.dist = dist
	RenderingServer.directional_shadow_atlas_set_size(q.sombra, false)
	RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_HIGH if q.sombra == 2048 else RenderingServer.SHADOW_QUALITY_SOFT_LOW)
	sol.directional_shadow_max_distance = minf(q.dist * 16, 120)
	RenderingServer.global_shader_parameter_set("uAlcance", minf(q.dist * 16, 120))
	camera.far = maxf(700, q.longe * 1.5)
	nev = 1.3 / q.longe
	nev_perto = 1.12 / (q.dist * 16)
	escala = q.escala
	_escala_cheia = q.escala
	alisa = q.fxaa
	passos_nuvem = q.nuvens
	passos_raio = q.raios
	_quadros = 0
	_ajustou = 0
	if is_node_ready(): ajustar()
	return q

# Para aquecer: os passes que só existem às vezes, com força zero.
func mostra_tudo() -> void:
	_raio.set_shader_parameter("uTela", Vector3.ZERO)
	_volume.set_shader_parameter("uForca", 0.0)
	_marca.scale = Vector3.ZERO
	for n in [_raios, _volumes, _marca]: n.visible = true

# O contorno do bloco na mira e a rachadura dele (R.mMarca). cx: os dois cantos, como em mirar(); null esconde.
func marcar(cx, prog := 0.0) -> void:
	_marca.visible = cx != null
	if cx == null: return
	var t := Vector3(cx[3] - cx[0], cx[4] - cx[1], cx[5] - cx[2])
	_marca.position = Vector3(cx[0], cx[1], cx[2]) + t / 2
	_marca.scale = t + Vector3.ONE * .006
	_marca_m.set_shader_parameter("uTam", t)
	_marca_m.set_shader_parameter("uProg", prog)

# Resolução dinâmica (Render.ajustar): cai quando o quadro pesa, volta quando sobra. Só depois de qualidade().
var _escala_cheia := 0.0
var _ms := 16.0
var _quadros := 0
var _ajustou := 0
func ritmo(ms: float) -> void:
	_ms += (minf(ms, 120) - _ms) * .05
	_quadros += 1
	J.R.ms = _ms
	if not _escala_cheia or _quadros < 150 or _quadros - _ajustou < 90: return
	var e := escala
	if _ms > 30: e = maxf(minf(.5, _escala_cheia), escala - .1)
	elif _ms < 18: e = minf(_escala_cheia, escala + .05)
	if e == escala: return
	escala = e
	_ajustou = _quadros
	ajustar()

# Uma vez por quadro, depois de mover a câmera e escolher a hora com ceu.aplicar().
func atualizar(dt: float, exposicao_alvo: float) -> void:
	RenderingServer.global_shader_parameter_set("uCeuCam", ceu_da_camera)
	RenderingServer.global_shader_parameter_set("uAgua", float(submersa))
	exposicao += (exposicao_alvo - exposicao) * minf(1.0, dt * 1.6)
	_fim.set_shader_parameter("uExp", exposicao)
	_fim.set_shader_parameter("uDano", dano)
	_fim.set_shader_parameter("uBrilho", brilho)
	_geada.visible = gelo > .001
	if _geada.visible:
		if not _geada.texture: _geada.texture = ImageTexture.create_from_image(Image.create_from_data(960, 540, false, Image.FORMAT_RGBA8, Texturas.abre("ar/geada.gz", 960 * 540 * 4)))
		_geada.modulate.a = gelo
	sol.basis = Basis.looking_at(-ceu.luz, Vector3.UP if absf(ceu.luz.y) < .99 else Vector3.RIGHT)
	var inv := camera.get_camera_projection().inverse()
	_nuvem.set_shader_parameter("para_mundo", Projection(Transform3D(camera.global_basis, Vector3.ZERO)) * Projection(inv.x, inv.y, inv.z, inv.w))
	_nuvem.set_shader_parameter("cam", camera.global_position)
	# Raios só com o sol à frente e fora da água, como no jogo.
	var s := camera.global_position + ceu.sol * 300
	var forca := 0.0
	if not submersa and -camera.global_basis.z.dot(ceu.sol) > 0:
		var u := camera.unproject_position(s) / Vector2(mundo.size)
		forca = (1.0 - smoothstep(.9, 1.5, maxf(absf(u.x * 2 - 1), absf(u.y * 2 - 1)))) * smoothstep(-.1, .08, ceu.sol.y)
		_raio.set_shader_parameter("uTela", Vector3(u.x, u.y, forca))
		_raio.set_shader_parameter("vel", passos_raio)
		_raio.set_shader_parameter("passos", ceili(passos_raio / 2.0))
	_raios.visible = forca > .001
	# Mais forte ao amanhecer, ao entardecer e de noite. De dia é um véu fino: poucos passos bastam.
	var ar := ceu_da_camera * (.13 + ceu.por * 1.5 + ceu.noite * .5) if volume and not submersa else 0.0
	_volumes.visible = ar > .01
	if _volumes.visible:
		_volume.set_shader_parameter("uForca", ar)
		_volume.set_shader_parameter("passos", ceili(maxi(8, passos_raio) / 2.0) if ar > .25 else 3) # metade dos do jogo: quadra.gdshaderinc os multiplica por quatro
		_volume.set_shader_parameter("tapa", Clima.mundo != null)
		_volume.set_shader_parameter("uTopo", Clima.mapa)
