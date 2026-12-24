class_name Criatura
extends Node3D
# Uma criatura exportada do jogo, viva na cena: anda, vira e troca de clipe. É demonstração: não tem vida, dano nem as regras de povoamento do jogo.

const FICHA := {
	"bolim": {"l": .42, "h": .95, "anda": 1.5, "corre": 3.3, "clipe_corre": "foge"},
	"espreita": {"l": .42, "h": .85, "anda": 1.6, "corre": 4.5, "clipe_corre": "corre"},
	"lenhador": {"l": .34, "h": .8, "anda": 1.6, "corre": 1.6, "clipe_corre": "anda"},
	"guardiao": {"l": .9, "h": 3.3, "anda": 2.3, "corre": 2.3, "clipe_corre": "anda"},
	"jogador": {"l": .3, "h": 1.75, "anda": 4.3, "corre": 6.1, "clipe_corre": "corre"},
	"fenix": {"l": 1.5, "h": 4.6, "anda": 0.0, "corre": 0.0, "clipe_corre": "voa"},
}
var tipo: String
var corpo := Fisica.Corpo.new()
var casa: Vector3
var solto := 12.0 # até onde se afasta de casa
var anim: AnimationPlayer
var malha: MeshInstance3D
var giro := 0.0
var estado := "parado"
var resta := 1.0
var susto := 0.0
var fixo := false # só anima, sem andar: serve às fotos
var _rumo := 0.0
var _fase := 0.0
var _luz := 0.0
var _r := RandomNumberGenerator.new()

func montar(t: String, p: Vector3, semente: int) -> Criatura:
	tipo = t
	casa = p
	corpo.p = p
	corpo.l = FICHA[t].l
	corpo.h = FICHA[t].h
	_r.seed = semente
	var m: Node3D = load("res://gerado/modelos/%s.glb" % t).instantiate()
	add_child(m)
	anim = m.find_children("*", "AnimationPlayer")[0]
	malha = m.find_children("*", "MeshInstance3D")[0]
	anim.playback_default_blend_time = .18
	giro = _r.randf() * TAU
	resta = _r.randf_range(.5, 3)
	position = p
	return self

func _toca(clipe: String, vel := 1.0) -> void:
	if anim.current_animation != clipe: anim.play(clipe)
	anim.speed_scale = vel

func passo(dt: float, m: Mundo, jogador: Vector3) -> void:
	_luz -= dt
	if _luz <= 0:
		_luz = .25
		malha.set_instance_shader_parameter("luz_do_lugar", Fisica.luz_em(m, corpo.p + Vector3(0, corpo.h * .6, 0)))
	if fixo: return
	if tipo == "fenix": return _voa(dt)
	if not m.chunk(floori(corpo.p.x) >> 4, floori(corpo.p.z) >> 4): return
	resta -= dt
	susto = maxf(0, susto - dt)
	var f: Dictionary = FICHA[tipo]
	var para := jogador - corpo.p
	var longe := Vector2(para.x, para.z).length()
	if tipo == "espreita" and estado != "bote" and longe < 11 and longe > 1.6 and absf(para.y) < 3: # caça quem chega perto; o bote é o do jogo: 6,4 para cima e 9 para a frente
		_rumo = atan2(-para.x, -para.z)
		estado = "corre"
		if longe < 5 and longe > 2.4 and resta <= 0 and corpo.chao: _muda("bote", 1.5)
	elif susto > 0:
		estado = "corre"
		_rumo = atan2(para.x, para.z)
	elif resta <= 0: _escolhe()
	var vel := 0.0
	match estado:
		"anda": vel = f.anda
		"corre": vel = f.corre
	giro = lerp_angle(giro, _rumo, 1 - exp(-dt * 6))
	var frente := Vector3(-sin(giro), 0, -cos(giro))
	if estado == "bote":
		var c := 1.5 - resta
		if c > .45 and not has_meta("saltou"):
			set_meta("saltou", true)
			corpo.v = frente * 9 + Vector3(0, 6.4, 0)
		if corpo.chao and c > .6: corpo.v = Vector3.ZERO
	else:
		corpo.v.x = frente.x * vel
		corpo.v.z = frente.z * vel
	corpo.v.y = maxf(-30, corpo.v.y - 26 * dt)
	var antes := corpo.p
	var bateu := false
	for a in [0, 2]:
		var g := corpo.p[a]
		if Fisica.eixo(m, corpo, a, corpo.v[a] * dt) and not (corpo.chao and Fisica.degrau(m, corpo, a, g, corpo.v[a] * dt)): bateu = true
	corpo.chao = false
	var cai := corpo.v.y
	if Fisica.eixo(m, corpo, 1, cai * dt):
		corpo.chao = cai < 0
		corpo.v.y = 0
	if bateu and corpo.chao and vel > 0:
		corpo.v.y = 7.6 # pula o bloco da frente
		if _r.randf() < dt * 2: _rumo += _r.randf_range(1.5, 4.5)
	if Blocos.NIVEL[m.pegar(floori(corpo.p.x), floori(corpo.p.y + .3), floori(corpo.p.z))] or Blocos.LAVA[m.pegar(floori(corpo.p.x), floori(corpo.p.y + .1), floori(corpo.p.z))]: # não entra na água nem na lava
		corpo.p = antes
		corpo.v = Vector3.ZERO
		_rumo += PI * .7
	position = corpo.p
	rotation.y = giro
	match estado:
		"anda", "corre": _toca(f.clipe_corre if estado == "corre" else "anda")
		_: _toca(estado)

func _muda(e: String, t: float) -> void:
	estado = e
	resta = t
	remove_meta("saltou")

func _escolhe() -> void:
	var fora := corpo.p.distance_to(casa) > solto
	if estado != "anda" and estado != "corre" or fora:
		_rumo = atan2(corpo.p.x - casa.x, corpo.p.z - casa.z) if fora else _r.randf() * TAU
		_muda("anda", _r.randf_range(2, 5))
	elif tipo == "lenhador": _muda("corta" if _r.randf() < .6 else "parado", _r.randf_range(4, 8))
	elif tipo == "guardiao": _muda(["parado", "soco", "magia"][_r.randi() % 3], 3.4)
	else: _muda("parado", _r.randf_range(2, 6))
	if estado == "soco": resta = 2.0

# A Fênix plana em volta da cratera.
func _voa(dt: float) -> void:
	_fase += dt * .22
	var p := casa + Vector3(cos(_fase) * 30, sin(_fase * 2.3) * 2.5, sin(_fase) * 30)
	rotation = Vector3(0, atan2(-(p.x - position.x), -(p.z - position.z)) if p.distance_squared_to(position) > 1e-6 else rotation.y, .28)
	position = p
	corpo.p = p
	_toca("voa")
