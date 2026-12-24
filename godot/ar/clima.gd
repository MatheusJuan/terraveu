class_name Clima
# O que cai do céu, desenhado de uma vez só: porte de src/frentes/40-clima.js. Céu, névoa, raios, geada e lufadas são de Ar.arTempo; as regras são de Oficios.clima.
# Nada é salvo: tudo sai de J.clima, do bioma e da câmera.

# Quanto cabe em cada qualidade com o tempo em força 2: chuva, neve, areia e pingo.
const QTD := {"baixa": [2000, 1700, 1300, 80], "media": [4000, 3600, 2800, 170], "alta": [6000, 5200, 4200, 260], "ultra": [8500, 7500, 6000, 380]}
const TIPOS := ["chuva", "neve", "areia"]
const FORCA := [{"n": [.7, 1.1, 1.8], "queda": [17, 20, 25], "sopro": [.3, 4, 10]}, {"n": [.4, 1, 2.1], "queda": [1.6, 2.6, 3.6], "sopro": [.6, 5, 13]}, {"n": [.4, 1.1, 2.4], "queda": [.3, .5, .8], "sopro": [6, 12, 21]}]
const LADO := 64
const TUDO := LADO * LADO

# 64 × 64 colunas em volta da câmera, no endereço (x & 63, z & 63): andar só troca as que entram.
# Em cada uma, a altura do bloco mais alto que segura a chuva (negativa se for água) e o que cai ali.
static var topo := PackedFloat32Array()
static var dono := PackedInt32Array()
static var alto := PackedFloat32Array() # por bloco: a altura da caixa dele
static var barra := PackedByteArray() # por bloco: segura o que cai
static var mapa: ImageTexture
static var no: MultiMeshInstance3D
static var mat: ShaderMaterial
static var mundo = null # o mundo que este mapa descreve
static var cam := Vector3.ZERO
static var pos := 0
static var baixo := 0.0
static var minimo := 1e9
static var vazias := 0 # colunas de chunk ainda não carregado, na volta atual e na anterior
static var faltavam := 1
static var canto := Vector2i(1 << 30, 0)
static var nivel := 1.0
static var peso := [0.0, 0.0, 0.0] # chuva, neve e areia que há em volta, vezes a intensidade
static var solo := 0.0
static var molha := 0.0
static var desl := PackedVector3Array([Vector3.ZERO, Vector3.ZERO, Vector3.ZERO])
static var RODA := PackedVector2Array()

static func abrir(pai: Node) -> void:
	topo.resize(TUDO * 4)
	dono.resize(TUDO * 2)
	refazer()
	mapa = ImageTexture.create_from_image(Image.create_from_data(LADO, LADO, false, Image.FORMAT_RGBAF, topo.to_byte_array()))
	RODA = PackedVector2Array([Vector2.ZERO])
	for r in [5, 11, 18]: for k in 8: RODA.append(Vector2(cos(k * .785 + r), sin(k * .785 + r)) * r)
	var g := QuadMesh.new()
	g.size = Vector2(2, 2)
	mat = ShaderMaterial.new()
	mat.shader = load("res://shaders/clima.gdshader")
	mat.render_priority = 10
	mat.set_shader_parameter("uTopo", mapa)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = g
	mm.instance_count = 45000 # ultra com a força 3 e os três tempos na divisa
	mm.visible_instance_count = 0
	mm.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
	no = MultiMeshInstance3D.new()
	no.multimesh = mm
	no.material_override = mat
	no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	no.visible = false
	pai.add_child(no)

static func soltar() -> void:
	mapa = null
	mat = null
	no = null
	mundo = null

# O construtor trocou o que cai do céu: todas as colunas são refeitas.
static func refazer() -> void: dono.fill(1 << 30)

static func _blocos() -> void:
	alto.resize(Blocos.lista.size())
	barra.resize(Blocos.lista.size())
	for i in Blocos.lista.size():
		barra[i] = 1 if Blocos.SOLIDO[i] or Blocos.NIVEL[i] or Blocos.LAVA[i] else 0
		var a := 0.0
		for c in Blocos.lista[i].colisao: a = maxf(a, minf(1, c[4]))
		alto[i] = .87 if Blocos.NIVEL[i] else 1.0 if Blocos.LAVA[i] else a

static func topoEm(x: int, z: int) -> float:
	var c = J.m.chunk(x >> 4, z >> 4)
	if c == null: return Mundo.H # ainda não carregou: nada cai ali
	var i := x & 15 | (z & 15) << 4
	var b: PackedInt32Array = c.b
	for y in range(mini(c.topo, Mundo.H - 1), -1, -1):
		var v := b[i | y << 8]
		if barra[v]: return -(y + alto[v]) if Blocos.NIVEL[v] else y + alto[v]
	return 0

static var _mudou := false
static func _le(x: int, z: int) -> float:
	var k := (x & LADO - 1) + (z & LADO - 1) * LADO
	var y := topoEm(x, z)
	var i := k * 4
	if dono[k * 2] != x or dono[k * 2 + 1] != z:
		dono[k * 2] = x
		dono[k * 2 + 1] = z
		var t = Ar.tempoEm(x, z)
		for q in 3: topo[i + 1 + q] = 1.0 if TIPOS[q] == t else 0.0
		_mudou = true
	if topo[i] != y:
		topo[i] = y
		_mudou = true
	return y

# Bloco trocado: a coluna dele é relida na hora (gancho aoMudar das frentes).
static func aoMudar(x: int, _y: int, z: int, _era = null, _id = null) -> void:
	if mundo != null and x >= canto.x and x < canto.x + LADO and z >= canto.y and z < canto.y + LADO: _le(x, z)

# O jogo relê as 64 × 64 colunas três vezes por segundo. Aqui as que entram pela borda e as mexidas são lidas na hora, e a volta inteira só tem pressa enquanto faltar chunk.
static func varrer(n: int) -> void:
	var c := Vector2i(floori(cam.x) - LADO / 2, floori(cam.z) - LADO / 2)
	if c != canto and n < TUDO:
		var dx := c.x - canto.x
		for i in absi(dx):
			var x := c.x + LADO - 1 - i if dx > 0 else c.x + i
			for z in range(c.y, c.y + LADO): _le(x, z)
		var dz := c.y - canto.y
		for i in absi(dz):
			var z := c.y + LADO - 1 - i if dz > 0 else c.y + i
			for x in range(c.x, c.x + LADO): _le(x, z)
	canto = c
	for _i in n:
		var y := absf(_le(c.x + pos % LADO, c.y + pos / LADO))
		minimo = minf(minimo, y)
		if y >= Mundo.H: vazias += 1
		pos = (pos + 1) % TUDO
		if not pos:
			baixo = minimo
			minimo = 1e9
			faltavam = vazias
			vazias = 0
	if _mudou:
		_mudou = false
		mapa.update(Image.create_from_data(LADO, LADO, false, Image.FORMAT_RGBAF, topo.to_byte_array()))

static func no_mapa(x: float, z: float, c := 0) -> float: return topo[((floori(x) & LADO - 1) + (floori(z) & LADO - 1) * LADO) * 4 + c]

static func _vai(v: float, alvo: float, dt: float, s: float, novo: bool) -> float:
	v = alvo if novo else v + (alvo - v) * (1 - exp(-dt * s))
	return alvo if absf(v - alvo) < .002 else v

# desenharChuva() do jogo. Uma vez por quadro, com a câmera já no lugar.
static func desenharChuva(dt: float) -> void:
	if no == null: return
	var u := Tela.atual.ceu.u
	if J.j == null or not J.clima or J.m == null:
		mundo = null
		peso = [0.0, 0.0, 0.0]
		no.visible = false
		u.uMolha = 0.0
		u.uPingo = 0.0
		return
	if alto.is_empty(): _blocos()
	var c := Tela.atual.camera.global_position
	var novo: bool = not is_same(mundo, J.m)
	var salto := novo or cam.distance_to(c) > 12
	cam = c
	if novo:
		mundo = J.m
		refazer()
	if salto:
		pos = 0
		minimo = 1e9
		vazias = 0
	varrer(TUDO if salto else mini(TUDO, ceili(TUDO * dt / (.35 if faltavam else 3.0))))

	var w := [0.0, 0.0, 0.0]
	for r in RODA: for k in 3: w[k] += no_mapa(cam.x + r.x, cam.z + r.y, k + 1) / RODA.size()
	var I: float = J.clima.get("i", 0.0)
	nivel = _vai(nivel, J.clima.n if J.clima.get("n") else 1, dt, .6, novo)
	peso[0] = _vai(peso[0], I * w[0], dt, 1.1, novo)
	peso[1] = _vai(peso[1], I * w[1], dt, 1.1, novo)
	peso[2] = _vai(peso[2], maxf(I * w[2], J.chefeAreia if J.chefeAreia else 0.0), dt, 1.1, novo)
	solo = _vai(solo, w[0], dt, 1.1, novo)
	molha = I if novo else clampf(molha + (dt / 16 * I if I > .3 else -dt / 45), 0, 1)

	# O caminho andado pelo vento é somado aqui: se fosse tempo × velocidade, mudar a força faria a chuva inteira saltar.
	var vel := PackedVector3Array()
	for k in 3:
		var s := Ar.entre(FORCA[k].sopro, nivel)
		vel.append(Vector3(s, -Ar.entre(FORCA[k].queda, nivel), s * .25))
		desl[k] = (desl[k] + vel[k] * dt).posmod(704) # múltiplo das três caixas em qualquer velocidade (n/16)

	# Nada é desenhado debaixo d'água, no fundo da terra ou com "Partículas no ar" desligado.
	var q: Array = QTD.get(Ar.qualidade(), QTD.media)
	var ve: bool = Ar.opcao("particulas", 1) and not Tela.atual.submersa and baixo < cam.y + 20
	var qt := []
	for k in 3: qt.append(q[k] * peso[k] * Ar.entre(FORCA[k].n, nivel))
	qt.append(q[3] * peso[0] * Ar.entre(FORCA[0].n, nivel))
	var ate := []
	var soma := 0
	for v in qt:
		soma += ceili(v) if ve else 0
		ate.append(soma)
	no.visible = soma > 0
	no.multimesh.visible_instance_count = mini(soma, no.multimesh.instance_count)
	if soma:
		mat.set_shader_parameter("uDesl", desl)
		mat.set_shader_parameter("uVel", vel)
		mat.set_shader_parameter("uQtd", Vector4(qt[0], qt[1], qt[2], qt[3]))
		mat.set_shader_parameter("uAte", Vector4(ate[0], ate[1], ate[2], ate[3]))
	u.uMolha = molha * solo
	u.uPingo = 0.0 if Ar.qualidade() == "baixa" else peso[0] * Ar.entre([.45, .75, 1], nivel)

# somChuva() do jogo: quanto se ouve (0 a 1) e onde o abafamento corta, em Hz. Quem toca é Som.chuva(ganho, corte).
static func somChuva() -> void: Laco.tente(Som, "chuva", ouvida())
static func ouvida() -> Array:
	if mundo == null or J.j == null or not J.estado in ["jogo", "tela"] or peso[0] <= 0: return [0.0, 9000.0]
	var p: Vector3 = Vector3(J.j.p[0], J.j.p[1], J.j.p[2])
	var livre := []
	var fundo := 1e9
	for d in [Vector2.ZERO, Vector2.RIGHT, Vector2.LEFT, Vector2.DOWN, Vector2.UP]:
		livre.append(1.0 if absf(no_mapa(p.x + d.x * 2, p.z + d.y * 2)) <= p.y + 1.7 else 0.0)
		fundo = minf(fundo, absf(no_mapa(p.x + d.x * 6, p.z + d.y * 6)))
	fundo = maxf(0, fundo - p.y - 4)
	var aberto: float = livre[0] * .5 + (livre[1] + livre[2] + livre[3] + livre[4]) * .125
	return [peso[0] * (.8 + .2 * nivel) * exp(-fundo / 5) * (.5 + .5 * aberto), 620 * pow(14.5, aberto)]
