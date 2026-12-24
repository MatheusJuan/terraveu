class_name Boneco
extends Node3D
# Um modelo exportado (godot/ferramentas/modelos.mjs) vivo na cena. Serve a todas as frentes.
#   var b := Boneco.novo("lobo")              instancia gerado/modelos/lobo.glb dentro de Boneco.raiz
#   b.toca("anda", 1.2)                       laço, na velocidade dada; trocar de clipe mistura em .16 s
#   b.conduz("mordida", m.golpeT)             clipe cujo relógio é o da criatura: golpe, susto, salto
#   b.passo(dt)                               anda o clipe. Chame uma vez por quadro, depois de toca ou conduz
#   b.poe(p, yaw, escala, luz, dor)           lugar, luz do mundo (0 a 15) e o vermelho de quem apanha
#   b.mostra("tosado", false)                 junta que o código liga e desliga; peça antes com Boneco.livra(modelo, juntas)
#   b.gira("cabeca", Vector3.UP, a)           giro a mais numa junta, por cima do clipe, só neste quadro (depois de passo)
#   b.junta("cabeca")                         Transform3D da junta no mundo: para pôr brilho, item ou partícula nela
# Quem não quer nó na cena desenha parte a parte com Desenho.parte().

const DOR := Vector4(1, .22, .18, .4)
static var raiz: Node # onde os bonecos entram. Sem ele, vão para a janela do jogo
static var _cenas := {}
var modelo: String
var man: Dictionary
var anim: AnimationPlayer
var esq: Skeleton3D
var malha: MeshInstance3D
var clipe := ""
var visto := 0 # quadro em que o dono ainda o quis
var _vel := 1.0
var _em := -1.0 # tempo pedido por conduz
var _guarda := 0.0 # tempo que ficou para depois, em quem está longe

static func existe(nome: String) -> bool: return _cena(nome) != null # modelo que falta avisa uma vez: node godot/ferramentas/modelos.mjs <nome> e pipeline.mjs importar
static func _cena(nome: String) -> PackedScene:
	if not _cenas.has(nome):
		var a := "res://gerado/modelos/%s.glb" % nome
		_cenas[nome] = load(a) if ResourceLoader.exists(a) else null
		if _cenas[nome] == null and nome != "lumia": Falta.em("modelo " + nome) # a Lúmia é desenhada em peças, como no jogo
	return _cenas[nome]
static func novo(nome: String, pai: Node = null) -> Boneco:
	var b := Boneco.new()
	b.modelo = nome
	var c: Node = _cena(nome).instantiate()
	b.add_child(c)
	b.man = c.get_meta("manifesto", {})
	b.anim = c.find_children("*", "AnimationPlayer")[0]
	b.esq = c.find_children("*", "Skeleton3D")[0]
	b.malha = c.find_children("*", "MeshInstance3D")[0]
	b.anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	b.anim.playback_default_blend_time = .16
	if pai == null: pai = raiz if is_instance_valid(raiz) else (Engine.get_main_loop() as SceneTree).root
	pai.add_child(b)
	MapaSol.espelha(b.malha, "solido", true)
	return b
# As trilhas dessas juntas param de valer em todos os clipes do modelo: quem manda nelas passa a ser mostra().
static func livra(nome: String, juntas: Array) -> void:
	var c: Node = _cena(nome).instantiate()
	var a: AnimationPlayer = c.find_children("*", "AnimationPlayer")[0]
	for k in a.get_animation_list():
		var q := a.get_animation(k)
		for i in q.get_track_count():
			if juntas.has(String(q.track_get_path(i).get_concatenated_subnames()).trim_suffix("_some")): q.track_set_enabled(i, false)
	c.free()

func tem(nome: String) -> bool: return anim.has_animation(nome)
func segundos(nome: String) -> float: return anim.get_animation(nome).length
# Velocidade em que o clipe foi gravado, em blocos por segundo: tocar a v / isto deixa o pé fincado no chão.
func velocidade(nome: String) -> float:
	for c in man.get("clipes", []):
		if c.nome == nome: return c.velocidade
	return 0.0
func toca(nome: String, vel := 1.0, mistura := -1.0) -> void:
	if clipe != nome:
		clipe = nome
		anim.play(nome, mistura)
	_vel = vel
	_em = -1
func conduz(nome: String, tempo: float, mistura := .08) -> void:
	if clipe != nome:
		clipe = nome
		anim.play(nome, mistura)
		anim.seek(clampf(tempo, 0, segundos(nome) - .001))
	_em = tempo
func passo(dt: float) -> void:
	if not clipe: return
	if _em >= 0: # o relógio é de fora; o avanço normal acompanha, e só um desvio visível pede acerto
		var fim := segundos(clipe) - .001
		var alvo := clampf(_em, 0, fim)
		anim.speed_scale = 1
		if anim.is_playing() and absf(anim.current_animation_position + dt - alvo) < .04 and alvo < fim: anim.advance(dt)
		else:
			if not anim.is_playing(): anim.play(clipe, 0)
			anim.seek(alvo)
			anim.advance(0)
		return
	anim.speed_scale = maxf(_vel, 0)
	if not anim.is_playing(): anim.play(clipe, 0) # clipe sem laço que acabou: fica no último quadro
	anim.advance(dt)
func poe(p: Vector3, yaw: float, escala := 1.0, luz := Vector3(15, 0, 0), dor := false) -> void:
	transform = Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3.ONE * escala), p)
	malha.set_instance_shader_parameter("luz_do_lugar", luz / 15.0)
	malha.set_instance_shader_parameter("pisca", DOR if dor else Vector4.ZERO)
func mostra(nome: String, sim: bool) -> void:
	var i := esq.find_bone(nome + "_some")
	if i >= 0: esq.set_bone_pose_scale(i, Vector3.ONE if sim else Vector3.ONE * 1e-4)
func gira(nome: String, eixo: Vector3, a: float) -> void:
	var i := esq.find_bone(nome)
	if i >= 0: esq.set_bone_pose_rotation(i, Quaternion(eixo, a) * esq.get_bone_pose_rotation(i))
func junta(nome: String) -> Transform3D: return esq.global_transform * esq.get_bone_global_pose(esq.find_bone(nome))
