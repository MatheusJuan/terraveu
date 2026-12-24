class_name Desenho
# O que o jogo desenha peça a peça a cada quadro: R.peca() (src/render.js) e porParte() (src/modelos.js). Tudo sai em MultiMesh, um por malha.
# As malhas vêm de gerado/partes, feito por: node godot/ar/partes.mjs
# luz: Vector3 de 0 a 15, como luzEm().

const MAX := 3600 # peças por quadro, como no jogo
const MAX_MODELO := 180 # de cada parte por quadro, vezes as juntas que a usam; o índice traz o dos modelos que passam disso
const NO_MUNDO := 0
const LISA := 1
const NA_MAO := 2

class Grupo:
	var mm := MultiMesh.new()
	var no := MultiMeshInstance3D.new()
	var n := 0
	var teto := 0
	func _init(malha: Mesh, maximo: int, material: Material, mao: bool, pai: Node) -> void:
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.use_custom_data = true
		mm.mesh = malha
		mm.instance_count = maximo
		teto = maximo
		mm.visible_instance_count = 0
		mm.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5) # sempre à vista: quem chama já escolheu o que aparece
		no.multimesh = mm
		no.material_override = material
		no.visible = false
		if mao: no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		pai.add_child(no)
		if not mao: MapaSol.espelha(no)

static var _pai: Node
static var _mat := {}
static var _indice := {}
static var _modelos := {} # modelo → { partes: { nome: { malha, grupos: [mundo, mão], max } }, juntas }
static var _pecas: Grupo
static var _maos: Grupo
static var anota = null # lista: guarda também o que foi pedido, para as provas compararem com o jogo
static var _vivos: Array[Grupo] = [] # os que alguém usou neste quadro
static var _antes: Array[Grupo] = []

static func abrir(pai: Node) -> void:
	_pai = pai
	_indice = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/partes/indice.json"))
	for k in ["peca", "peca_mao", "parte", "parte_mao"]:
		_mat[k] = ShaderMaterial.new()
		_mat[k].shader = load("res://shaders/%s.gdshader" % k)
		_mat[k].set_shader_parameter("uTex", Texturas.cor)
		_mat[k].set_shader_parameter("uNrm", Texturas.nrm)
	var caixa: Mesh = _parte("caixa", "caixa").malha
	_pecas = Grupo.new(caixa, MAX, _mat.peca, false, pai)
	_maos = Grupo.new(caixa, 256, _mat.peca_mao, true, pai)

# Malha e material guardados em classe viveriam mais que a placa de vídeo, e o programa cairia ao fechar.
static func soltar() -> void:
	_pai = null
	_pecas = null
	_maos = null
	_mat = {}
	_modelos = {}
	_fila = null
	_vivos = []
	_antes = []

# Três níveis de luz (0 a 15, com fração) num número só: 255 / 15 = 17, então os inteiros passam exatos.
static func empacota(l: Vector3) -> float:
	l = (l.clampf(0, 15) * 17).round()
	return l.x + l.y * 256.0 + l.z * 65536.0

static func _por(g: Grupo, m: Transform3D, cor: Color, custom: Color) -> void:
	var i := g.n
	if i >= g.teto: return
	if not i: _vivos.append(g)
	g.n = i + 1
	var mm := g.mm
	mm.set_instance_transform(i, m)
	mm.set_instance_color(i, cor)
	mm.set_instance_custom_data(i, custom)

# cor: pode passar de 1. op: { brilho, redondo, lado, topo, mao }, como em src/render.js.
static func peca(m: Transform3D, cor: Vector3, luz: Vector3, op := {}) -> void:
	if anota != null: anota.append([m, cor, luz, op])
	if not _pai: return
	var lado: float = op.get("lado", -1)
	_por(_maos if op.get("mao") else _pecas, m, Color(cor.x, cor.y, cor.z, op.get("brilho", 0.0)), Color(empacota(luz), op.get("redondo", .3), lado, op.get("topo", lado)))

# Uma parte de modelo na matriz dada, que é a do jogo: base × F.M[junta]. parte: o nome da parte ou o da junta que a usa.
# jeito: 0 no mundo, 1 lisa (cor: [r, g, b, brilho]), 2 na mão.
static func parte(modelo: String, nome: String, m: Transform3D, luz: Vector3, jeito := NO_MUNDO, cor = null) -> void:
	if not _pai: return
	var p = _parte(modelo, nome)
	if p == null or p.malha == null: return
	var mao := int(jeito == NA_MAO)
	if not p.grupos[mao]: p.grupos[mao] = Grupo.new(p.malha, 8 if mao else p.max, _mat.parte_mao if mao else _mat.parte, mao, _pai)
	if jeito == LISA: _por(p.grupos[0], m, Color(cor[0], cor[1], cor[2], cor[3]), Color(empacota(luz), 1, 0, 0))
	else: _por(p.grupos[mao], m, Color.WHITE, Color(empacota(luz), 0, 0, 0))

# Chamado pelo laço depois de todos desenharem.
static func fim_do_quadro() -> void:
	for g in _antes:
		if not g.n: g.no.visible = false
	for g in _vivos:
		g.mm.visible_instance_count = g.n
		g.no.visible = true
		g.n = 0
	_antes = _vivos
	_vivos = []

# aquecer() de src/itens3d.js: no menu, um modelo por quadro, desenhado com tamanho zero, para a placa já conhecer a malha quando ela aparecer no mundo.
static var _fila = null
static func aquecer() -> void:
	if not _pai: return
	if _fila == null: _fila = _indice.keys()
	if _fila.is_empty(): return
	var m: String = _fila.pop_front()
	for p in _indice[m].partes: for jeito in [NO_MUNDO, NA_MAO] if m in ["itens", "multi", "viajante"] else [NO_MUNDO]: parte(m, p, PONTO, Vector3.ZERO, jeito)
const PONTO := Transform3D(Vector3.ZERO, Vector3.ZERO, Vector3.ZERO, Vector3.ZERO)

static func tem(modelo: String, nome := "") -> bool:
	return _modelos.has(modelo) and (not nome or _modelos[modelo].partes.has(nome)) or _indice.has(modelo) and (not nome or _indice[modelo].partes.has(nome) or _indice[modelo].juntas.has(nome))

# Malha feita na hora, com a mesma forma de geometria() em src/modelos.js: três vértices por triângulo, no sentido do Three.js.
# Serve a quem muda de aparência durante o jogo. Chamar de novo com o mesmo nome troca a malha. cor: r, g, b, luz por vértice. camada: (textura, 0) por vértice, -1 sem textura.
static func registrar(modelo: String, nome: String, p: PackedVector3Array, n: PackedVector3Array, uv: PackedVector2Array, cor: PackedFloat32Array, camada: PackedVector2Array, maximo := MAX_MODELO) -> void:
	if not _modelos.has(modelo): _modelos[modelo] = {"partes": {}, "juntas": {}}
	var velha = _modelos[modelo].partes.get(nome)
	var nova := {"malha": _malha(p, n, uv, cor, camada), "grupos": velha.grupos if velha else [null, null], "max": maximo}
	for g in nova.grupos: if g: g.mm.mesh = nova.malha
	_modelos[modelo].partes[nome] = nova

static func _parte(modelo: String, nome: String):
	var f = _modelos.get(modelo)
	if f == null:
		if not _indice.has(modelo): return Falta.em("Desenho.parte: modelo " + modelo)
		f = _abre(modelo)
	var p = f.partes.get(nome)
	if p == null: p = f.partes.get(f.juntas.get(nome))
	if p == null: return Falta.em("Desenho.parte: %s/%s" % [modelo, nome])
	if p.has("bruto"): # a malha nasce na primeira vez que aparece
		var d: PackedByteArray = p.bruto
		var v: int = d.size() / 56
		p.erase("bruto")
		p.malha = _malha(d.slice(0, v * 12).to_vector3_array(), d.slice(v * 12, v * 24).to_vector3_array(), d.slice(v * 24, v * 32).to_vector2_array(), d.slice(v * 32, v * 48).to_float32_array(), d.slice(v * 48).to_vector2_array())
	return p

static func _abre(modelo: String) -> Dictionary:
	var i: Dictionary = _indice[modelo]
	var tudo := Texturas.abre("partes/%s.gz" % modelo, int(i.floats) * 4)
	var f := {"partes": {}, "juntas": i.juntas}
	for k in i.partes:
		var de := int(i.partes[k][0]) * 4
		f.partes[k] = {"bruto": tudo.slice(de, de + int(i.partes[k][1]) * 56), "malha": null, "grupos": [null, null], "max": int(i.get("max", MAX_MODELO)) * maxi(1, i.juntas.values().count(k))}
	_modelos[modelo] = f
	return f

static func _malha(p: PackedVector3Array, n: PackedVector3Array, uv: PackedVector2Array, cor: PackedFloat32Array, camada: PackedVector2Array) -> ArrayMesh:
	if p.is_empty(): return null
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_NORMAL] = n
	a[Mesh.ARRAY_TEX_UV] = uv
	a[Mesh.ARRAY_TEX_UV2] = camada
	a[Mesh.ARRAY_CUSTOM0] = cor
	var i := PackedInt32Array(range(p.size())) # o Godot quer a face da frente no sentido do relógio
	for t in range(0, i.size(), 3):
		i[t + 1] = t + 2
		i[t + 2] = t + 1
	a[Mesh.ARRAY_INDEX] = i
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return m
