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
const MAPA_CADA := {"baixa": 4, "media": 4, "alta": 3, "ultra": 2} # de quantos em quantos quadros o mapa do sol é refeito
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
var passos_raio := 10
var volume := true # luz no ar: opção do jogador, fora da qualidade Baixa
var sol_no_mapa := MapaSol.new()
var sem := "" # só para provas: "raios", "volume" ou "bloom" tira aquele passe, para medir o que ele soma
var _passes := {} # nome → [SubViewport, material, por quanto o tamanho é dividido]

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
	mundo.use_hdr_2d = true
	mundo.transparent_bg = true # o alfa leva a profundidade (profundidade.gdshader); o céu pinta o fundo inteiro
	mundo.own_world_3d = true
	mundo.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	mundo.positional_shadow_atlas_size = 0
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
	camera.environment = amb
	mundo.add_child(camera)
	camera.current = true
	sol.shadow_enabled = true
	sol.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL # um mapa só: com duas faixas, a sombra de longe piscava a cada passo do sol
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
	var prof := MeshInstance3D.new() # por último: guarda a profundidade no alfa da imagem, para os passes de tela
	prof.mesh = QuadMesh.new()
	var prof_m := ShaderMaterial.new()
	prof_m.shader = preload("res://shaders/profundidade.gdshader")
	prof_m.render_priority = 127
	prof.mesh.material = prof_m
	prof.extra_cull_margin = 16384
	prof.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	camera.add_child(prof)
	_marca.mesh = BoxMesh.new()
	_marca_m.shader = preload("res://shaders/marca.gdshader")
	_marca_m.render_priority = 4
	_marca.material_override = _marca_m
	_marca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_marca.visible = false
	mundo.add_child(_marca)
	_fim.shader = preload("res://shaders/fim.gdshader")
	_fim.set_shader_parameter("cena", mundo.get_texture())
	_ldr.disable_3d = true
	_ldr.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var pano_fim := ColorRect.new()
	pano_fim.set_anchors_preset(Control.PRESET_FULL_RECT)
	pano_fim.material = _fim
	_ldr.add_child(pano_fim)
	add_child(_ldr)
	# Cada passe mora dentro de quem o usa: o Godot desenha primeiro quem está mais dentro, e tudo sai no mesmo quadro, na ordem de desenhar() em src/render.js.
	var dentro: Node = _ldr
	for i in 4: dentro = _passe("sobe%d" % i, "sobe", 2 << i, dentro)
	for i in range(4, -1, -1): dentro = _passe("desce%d" % i, "desce", 2 << i, dentro)
	dentro = _passe("raios", "raios", 4, dentro)
	dentro = _passe("volume", "volume", 2, dentro)
	for v in [mundo, _nuvens, sol_no_mapa]: dentro.add_child(v)
	var img := func(n: String) -> Texture2D: return _passes[n][0].get_texture()
	for i in 5: _passes["desce%d" % i][1].set_shader_parameter("cena", img.call("desce%d" % (i - 1)) if i else mundo.get_texture())
	_passes.desce0[1].set_shader_parameter("uLim", .85)
	for i in 4:
		_passes["sobe%d" % i][1].set_shader_parameter("cena", img.call("sobe%d" % (i + 1) if i < 3 else "desce4"))
		_passes["sobe%d" % i][1].set_shader_parameter("este", img.call("desce%d" % i))
	_passes.raios[1].set_shader_parameter("cena", mundo.get_texture())
	_passes.raios[1].set_shader_parameter("fundo", mundo.get_texture())
	_passes.volume[1].set_shader_parameter("cena", mundo.get_texture())
	_passes.volume[1].set_shader_parameter("uMapa", sol_no_mapa.get_texture())
	_fim.set_shader_parameter("uB", img.call("sobe0"))
	_fim.set_shader_parameter("uR", img.call("raios"))
	_fim.set_shader_parameter("uV", img.call("volume"))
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

func _passe(nome: String, sombreador: String, divide: int, pai: Node) -> SubViewport:
	var v := SubViewport.new()
	v.disable_3d = true
	v.use_hdr_2d = true
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/%s.gdshader" % sombreador)
	var p := ColorRect.new()
	p.set_anchors_preset(Control.PRESET_FULL_RECT)
	p.material = m
	v.add_child(p)
	pai.add_child(v)
	_passes[nome] = [v, m, divide]
	return v

func _exit_tree() -> void:
	Ar.soltar()
	Desenho.soltar()
	if atual == self: atual = null

func ajustar() -> void:
	var t := Vector2(get_viewport().get_visible_rect().size)
	material = _fxaa if alisa else null
	tamanho(Vector2i((t * escala).round()))
# O tamanho da imagem por dentro e de cada passe (Render.tamanho). A foto pede um maior que a janela.
func tamanho(t: Vector2i) -> void:
	mundo.size = t.max(Vector2i(2, 2))
	_ldr.size = mundo.size
	_fxaa.set_shader_parameter("uPx", Vector2.ONE / Vector2(mundo.size))
	_nuvens.size = Vector2i((Vector2(mundo.size) / 3.0).ceil())
	_ceu.set_shader_parameter("uNPx", Vector2(.75, .75) / Vector2(_nuvens.size))
	_fim.set_shader_parameter("uPx", Vector2.ONE / Vector2(mundo.size))
	for p in _passes.values(): p[0].size = (mundo.size / p[2]).max(Vector2i.ONE)
	for i in 5: _passes["desce%d" % i][1].set_shader_parameter("uPx", Vector2.ONE / Vector2(_passes["desce%d" % (i - 1)][0].size if i else mundo.size))
	for i in 4: _passes["sobe%d" % i][1].set_shader_parameter("uPx", Vector2.ONE / Vector2(_passes["desce%d" % (i + 1)][0].size))

# Aplica à imagem um nível de QUAL e devolve os números dele já com a distância pedida (0: a do nível), para o terreno.
func qualidade(nome: String, dist := 0) -> Dictionary:
	var q: Dictionary = QUAL.get(nome, QUAL.media).duplicate()
	if dist:
		if dist > q.dist: q.longe = maxf(q.longe, dist * 16 + 220)
		q.dist = dist
	RenderingServer.directional_shadow_atlas_set_size(q.sombra * 2, false) # um mapa para a distância toda pede o dobro do tamanho
	RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_HIGH if q.sombra == 2048 else RenderingServer.SHADOW_QUALITY_SOFT_LOW)
	# O motor corta a sombra pela profundidade; o jogo, pela distância no plano do sol (uAlcance, no sombreador). Olhando para o sol, a copa mais longe ainda tem de estar na sombra.
	sol.directional_shadow_max_distance = minf(q.dist * 16 + 24, 168)
	RenderingServer.global_shader_parameter_set("uAlcance", minf(q.dist * 16, 120))
	camera.far = maxf(700, q.longe * 1.5)
	nev = 1.3 / q.longe
	nev_perto = 1.12 / (q.dist * 16)
	escala = q.escala
	_escala_cheia = q.escala
	alisa = q.fxaa
	passos_nuvem = q.nuvens
	passos_raio = q.raios
	sol_no_mapa.alcance = minf(q.dist * 16, 120)
	sol_no_mapa.cada = MAPA_CADA.get(nome, 4)
	sol_no_mapa.size = Vector2i.ONE * int(q.sombra / 2) # metade do mapa do jogo: aqui ele só serve à luz no ar, que é borrada, e perto do jogador ainda sobram 4 cm por ponto
	_quadros = 0
	_ajustou = 0
	if is_node_ready(): ajustar()
	return q

# Para aquecer: os passes que só existem às vezes, com força zero.
func mostra_tudo() -> void:
	_marca.scale = Vector3.ZERO
	_marca.visible = true
	for n in ["raios", "volume"]: _passes[n][0].render_target_update_mode = SubViewport.UPDATE_ALWAYS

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
	var forca := 0.0
	if not submersa and sem != "raios" and -camera.global_basis.z.dot(ceu.sol) > 0:
		var u := camera.unproject_position(camera.global_position + ceu.sol * 300) / Vector2(mundo.size)
		forca = (1.0 - smoothstep(.9, 1.5, maxf(absf(u.x * 2 - 1), absf(u.y * 2 - 1)))) * smoothstep(-.1, .08, ceu.sol.y)
		_passes.raios[1].set_shader_parameter("uTela", Vector3(u.x, u.y, forca))
		_passes.raios[1].set_shader_parameter("passos", passos_raio)
	_usa("raios", forca > .001, "raia")
	# Luz no ar: mais forte ao amanhecer, ao entardecer e de noite; de dia é um véu fino.
	var ar := ceu_da_camera * (.13 + ceu.por * 1.5 + ceu.noite * .5) if volume and not submersa and sem != "volume" else 0.0
	_passes.desce0[1].set_shader_parameter("uLim", 1e9 if sem == "bloom" else .85)
	sol_no_mapa.atualizar(camera.global_position, ceu.luz, ar > .01)
	_usa("volume", ar > .01, "uVol")
	if ar > .01:
		var m: ShaderMaterial = _passes.volume[1]
		var alto := tan(deg_to_rad(camera.fov) / 2)
		m.set_shader_parameter("uForca", ar)
		m.set_shader_parameter("passos", maxi(8, passos_raio))
		m.set_shader_parameter("uSM", sol_no_mapa.de_mundo)
		m.set_shader_parameter("uOlho", camera.global_transform)
		m.set_shader_parameter("uTang", Vector2(alto * mundo.size.x / mundo.size.y, alto))
		m.set_shader_parameter("uPlanos", Vector2(camera.near, camera.far))

# Passe com força zero não é desenhado, e o último para de ler a imagem velha dele.
func _usa(nome: String, sim: bool, no_fim: String) -> void:
	_passes[nome][0].render_target_update_mode = SubViewport.UPDATE_ALWAYS if sim else SubViewport.UPDATE_DISABLED
	_fim.set_shader_parameter(no_fim, sim)
