class_name Terreno
extends Node3D
# Mostra o mundo em volta do jogador, como chunks() em src/jogo.js: gera por distância, acende, malha e solta o que ficou longe. Gerar, malhar e o relevo distante andam em outras linhas de execução.

signal pronto # tudo o que se vê tem malha e a placa já desenhou alguns quadros; ou a carga parou, e abre com o que houver em volta
var mundo := Mundo.new()
var dist := 7 # chunks à vista
var mato := true
var alcance := 304.0 # até onde vai o relevo distante
var ed := {} # Vector2i → { posição no chunk: bloco }: só para quem não usa J (a POC); no jogo valem as trocas de J.ed
var cheio := false # tudo o que está à vista já tem malha
var medidas := {"ler": 0.0, "lidos": 0, "acender": 0.0, "malhar": 0.0, "malhados": 0, "refazer": 0.0, "refeitos": 0, "espera": 0.0} # em ms
var folga := 2500 # µs por quadro, jogando, para receber chunks e malhas: a mesma da 1.60.1
var paciencia := 20000 # ms sem avanço na carga até abrir mesmo incompleto
var _g: GeradorMundo
var _livres := [] # geradores nativos parados: cada um serve a uma linha por vez
var _centro := Vector2i(9999, 9999)
var _lista: Array[Vector2i] = []
var _gerando := {}
var _malhando := 0
var _tarefas: Array[int] = [] # toda tarefa tem de ser encerrada com uma espera; esquecida, derruba o programa ao fechar
var _chegou := []
var _tranca := Mutex.new()
var _pedido := {} # Vector2i → instante em que a edição pediu malha nova
var _abriu := false
var _quadros := 0
var _carga := 0.0
var _carga_em := 0 # quando a carga andou pela última vez
var _longe := Node3D.new()
var _hor := {} # onde o relevo distante foi feito: x, z, dist, alcance
var _hor_pede := false
var _sem_placa := DisplayServer.get_name() == "headless" # ali o Godot não cria malha em duas linhas ao mesmo tempo: nas provas, quem cria é o quadro
# O chão é uma malha por direção (+x, -x, +y, -y, +z, -z), para só desenhar as que podem estar de frente para a câmera; "vaz" é o chão com recorte ou balanço, e a lava; "sombra", a única que faz a do chão opaco.
const NOMES := ["sombra", "sol0", "sol1", "sol2", "sol3", "sol4", "sol5", "vaz", "planta", "arv", "arvL", "agu", "vid"]
const MATERIAL := ["", "terreno_opaco", "terreno_opaco", "terreno_opaco", "terreno_opaco", "terreno_opaco", "terreno_opaco", "terreno", "planta", "planta", "planta", "agua", "agua"]
const CHAO := ["sombra", "vaz"]
var _olho := Vector3.INF # de onde as direções foram escolhidas

func _ready() -> void:
	Blocos.carregar()
	_carga_em = Time.get_ticks_msec()
	_g = J.g if J.g is GeradorMundo and mundo == J.m else GeradorMundo.new(100, 4)
	add_child(_longe)

func _exit_tree() -> void:
	for t in _tarefas: WorkerThreadPool.wait_for_task_completion(t)
	_tarefas.clear()

func abrir(trocas: Dictionary) -> void: ed = trocas

func _trocas(k: Vector2i): return J.ed.get(Construir.chave(k.x, k.y)) if mundo == J.m else ed.get(k)

func atualizar(p: Vector3) -> void:
	var c := Vector2i(floori(p.x / 16), floori(p.z / 16))
	if c != _centro: _recentra(c)
	if p.distance_squared_to(_olho) > .25:
		_olho = p
		for q: Mundo.Chunk in mundo.c.values(): _vira(q)
	_recebe()
	for k: Vector2i in mundo.sujos:
		var q: Mundo.Chunk = mundo.c.get(k)
		if q: q.suja = true
	var urgente := not mundo.sujos.is_empty()
	mundo.sujos.clear()
	var max_ger := 8 if _abriu else 24
	var max_mal := 6 if _abriu else 16
	var tudo := 0
	var feito := 0
	var gerado := 0
	var nove := 0 # o chunk do jogador e os oito em volta
	for k in _lista: # da mais perto para a mais longe
		var perto := Vector2(k - c).length() <= dist + .5
		tudo += int(perto)
		var q: Mundo.Chunk = mundo.c.get(k)
		if not q:
			if _gerando.size() < max_ger and not _gerando.has(k):
				_gerando[k] = true
				_tarefas.append(WorkerThreadPool.add_task(_gera.bind(k)))
			continue
		gerado += int(perto)
		if perto and q.no:
			feito += 1
			nove += int(Vector2(k - c).length() < 1.5)
		if q.suja and not q.refazendo and perto and _malhando < max_mal and _vizinhos(k): _manda(q, urgente and q.no != null)
	if not _hor_pede and (not _hor or _hor.dist != dist or _hor.alcance != alcance or Vector2(p.x - _hor.x, p.z - _hor.z).length() > 16):
		_hor = {"x": p.x, "z": p.z, "dist": dist, "alcance": alcance}
		_hor_pede = true
		_tarefas.append(WorkerThreadPool.add_task(_horizonte.bind(p.x, p.z, alcance, dist * 16 - 40.0)))
	Malhas.materiais.longe.set_shader_parameter("uCorte", Vector3(c.x, c.y, dist + .5))
	var hor := _longe.get_child_count() > 0 and not _hor_pede
	cheio = feito == tudo and hor
	if not _abriu: _confere_carga(1.0 if cheio else (gerado + feito * 2 + (tudo * .15 if hor else 0.0)) / (tudo * 3.15), nove == 9)

# Quem renasce ou viaja põe J.pronto em falso: a carga recomeça em volta do lugar novo e avisa de novo por `pronto`.
func recarregar() -> void:
	_abriu = false
	_quadros = 0
	_carga = J.cargaV if J.cargaV else 0.0 # só renascer zera, em cobrirCarga(); a viagem abre com os nove pedaços de perto
	if not _carga: _carga_em = Time.get_ticks_msec()
func aberto() -> bool: return _abriu

# conferirCarga() de src/jogo.js
func _confere_carga(v: float, da_para_pisar: bool) -> void:
	var agora := Time.get_ticks_msec()
	if v > _carga:
		_carga = v
		_carga_em = agora
	if mundo == J.m: J.cargaV = _carga # o que a tela de carga mostra
	_quadros = _quadros + 1 if cheio or da_para_pisar and agora - _carga_em > paciencia else 0
	if _quadros >= 12: # sombras e shaders ficam prontos atrás da cortina
		_abriu = true
		pronto.emit()

func _recentra(c: Vector2i) -> void:
	_centro = c
	_lista.clear()
	for i in range(-dist - 2, dist + 3):
		for j in range(-dist - 2, dist + 3):
			if Vector2(i, j).length() <= dist + 2: _lista.append(c + Vector2i(i, j))
	_lista.sort_custom(func(a, b): return (a - c).length_squared() < (b - c).length_squared())
	for k: Vector2i in mundo.c.keys():
		var q: Mundo.Chunk = mundo.c[k]
		if Vector2(k - c).length() > dist + 3.5:
			if q.no: q.no.queue_free()
			q.no = null
			mundo.tirar(k)
		else: _mostra(q)

# Mato some mais cedo; as árvores vão até o fim, inteiras perto e leves longe. As mesmas distâncias do jogo.
func _mostra(q: Mundo.Chunk) -> void:
	if not q.no: return
	var d := Vector2(q.cx - _centro.x, q.cz - _centro.y).length()
	var inteira := maxf(4, dist * .42)
	for m: MeshInstance3D in q.no.get_children():
		match String(m.name):
			"planta": m.visible = d < maxf(4, dist * .62)
			"arv": m.visible = d < inteira
			"arvL": m.visible = d >= inteira and d <= dist + .5 # chão e água ficam até o chunk sair da memória

# Uma face só aparece para quem está do lado para onde ela aponta. Um bloco de folga cobre o meio bloco que a câmera anda sem refazer a conta.
func _vira(q: Mundo.Chunk) -> void:
	if not q.no: return
	for d in 6: q.no.get_child(1 + d).visible = _olho[d >> 1] < q.lim[d] + 1 if d & 1 else _olho[d >> 1] > q.lim[d] - 1

func _vizinhos(k: Vector2i) -> bool:
	for i in range(-1, 2):
		for j in range(-1, 2):
			if not mundo.c.has(k + Vector2i(i, j)): return false
	return true

# Só a POC troca bloco por aqui; no jogo é Blocar.por().
func por(x: int, y: int, z: int, id: int) -> bool:
	if not mundo.mudar(x, y, z, id): return false
	ed.get_or_add(Vector2i(x >> 4, z >> 4), {})[x & 15 | (z & 15) << 4 | y << 8] = id
	return true

# ---------- outras linhas de execução ----------
func _pega_gerador():
	_tranca.lock()
	var n = _livres.pop_back()
	_tranca.unlock()
	return n if n else _g.nativo()

func _entrega(r: Dictionary, gerador = null) -> void:
	_tranca.lock()
	if gerador: _livres.append(gerador)
	_chegou.append(r)
	_tranca.unlock()

func _gera(k: Vector2i) -> void:
	var t := Time.get_ticks_usec()
	var n = _pega_gerador()
	var b: PackedInt32Array = n.gerar(k.x, k.y)
	var topo := b[36864]
	b.resize(36864)
	_entrega({"gerou": k, "b": b, "topo": topo, "ms": (Time.get_ticks_usec() - t) / 1000.0}, n)

func _manda(q: Mundo.Chunk, ja: bool) -> void:
	q.suja = false
	q.refazendo = true
	_malhando += 1
	var k := Vector2i(q.cx, q.cz)
	if ja and not _pedido.has(k): _pedido[k] = Time.get_ticks_usec()
	_tarefas.append(WorkerThreadPool.add_task(_malha.bind(q, mundo.volta(q.cx, q.cz), mato), ja))

func _malha(q: Mundo.Chunk, volta: Array, com_mato: bool) -> void:
	var t := Time.get_ticks_usec()
	var r: Array = Nativo.n.repartir(volta, q.cx, q.cz, com_mato, Texturas.recorte)
	_entrega({"q": q, "r": r, "malhas": [] if _sem_placa else _monta(r), "ms": (Time.get_ticks_usec() - t) / 1000.0})

static func _monta(r: Array) -> Array: return range(NOMES.size()).map(func(i): return _faz(r, i * 3 - 2, MATERIAL[i]) if i else Malhas.sombra(r[0]))

static func _faz(r: Array, i: int, material: String) -> ArrayMesh:
	if r[i] == null: return null
	var m := ArrayMesh.new()
	Malhas.juntar(m, r[i], r[i + 1], r[i + 2], material)
	return m

func _horizonte(px: float, pz: float, raio: float, furo: float) -> void:
	var n = _pega_gerador()
	var r: Array = n.horizonte(px, pz, raio, furo)
	_entrega({"longe": r, "malhas": [] if _sem_placa else _monta_longe(r)}, n)

static func _monta_longe(r: Array) -> Array:
	const PASSO := 131072 # o que cabe na lista de índices de Malhas
	var l := []
	if r[0] == null: return l
	for a in range(0, r[0].size(), PASSO):
		var m := ArrayMesh.new()
		Malhas.juntar(m, r[0].slice(a, a + PASSO), r[1].slice(a * 4, (a + PASSO) * 4), r[2].slice(a * 4, (a + PASSO) * 4), "longe")
		l.append(m)
	return l

# Uma árvore solta, com a origem no meio da base: é a que tomba quando a derrubam. luz: céu, quente e fria, de 0 a 15.
static func arvore(id: int, X: int, Z: int, luz: Array) -> ArrayMesh: return _faz(Nativo.n.arvore(id, X, Z, luz[0] * 17, luz[1] * 17, luz[2] * 17), 0, "planta")

# ---------- de volta ao quadro ----------
func _recebe() -> void:
	for i in range(_tarefas.size() - 1, -1, -1):
		if WorkerThreadPool.is_task_completed(_tarefas[i]):
			WorkerThreadPool.wait_for_task_completion(_tarefas[i])
			_tarefas.remove_at(i)
	var ate := Time.get_ticks_usec() + (folga if _abriu else 40000)
	while Time.get_ticks_usec() < ate:
		_tranca.lock()
		var r = _chegou.pop_front()
		_tranca.unlock()
		if r == null: break
		if r.has("gerou"): _entra(r)
		elif r.has("longe"):
			_hor_pede = false
			for f in _longe.get_children():
				_longe.remove_child(f)
				f.queue_free()
			for m in _monta_longe(r.longe) if _sem_placa else r.malhas: _longe.add_child(_peca(m, false))
			Malhas.materiais.longe.set_shader_parameter("raio", alcance)
		else: _instala(r)

func _entra(r: Dictionary) -> void:
	var k: Vector2i = r.gerou
	_gerando.erase(k)
	medidas.ler += r.ms
	medidas.lidos += 1
	if Vector2(k - _centro).length() > dist + 3.5: return
	var t = _trocas(k)
	if t:
		for i: int in t:
			if t[i] >= Blocos.lista.size(): continue # bloco de uma versão mais nova: fica o terreno, e a troca segue guardada em J.ed
			r.b[i] = t[i]
			if t[i]: r.topo = maxi(r.topo, i >> 8)
	var ini := Time.get_ticks_usec()
	mundo.entrar(k.x, k.y, r.b, r.topo).suja = true
	medidas.acender += (Time.get_ticks_usec() - ini) / 1000.0

func _peca(m: ArrayMesh, sombra: bool) -> MeshInstance3D:
	var i := MeshInstance3D.new()
	i.mesh = m
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF # planta e árvore só fazem sombra na Alta e na Ultra, como no jogo
	return i

func _instala(r: Dictionary) -> void:
	var q: Mundo.Chunk = r.q
	var k := Vector2i(q.cx, q.cz)
	q.refazendo = false
	_malhando -= 1
	medidas.malhar += r.ms
	medidas.malhados += 1
	if _pedido.has(k):
		medidas.refazer += r.ms
		medidas.refeitos += 1
		medidas.espera = maxf(medidas.espera, (Time.get_ticks_usec() - _pedido[k]) / 1000.0)
		_pedido.erase(k)
	if mundo.c.get(k) != q: return # saiu de cena enquanto a malha era feita
	if not q.no:
		q.no = Node3D.new()
		q.no.position = Vector3(q.cx * 16, 0, q.cz * 16)
		for n in NOMES:
			var i := _peca(null, n == "vaz" or n in PLANTAS and sombra_das_plantas())
			if n == "sombra": i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
			i.name = n
			q.no.add_child(i)
		add_child(q.no)
		for n in CHAO + PLANTAS: MapaSol.espelha(q.no.get_node(n), "terreno" if n in CHAO else "planta")
	var malhas: Array = _monta(r.r) if _sem_placa else r.malhas
	for i in malhas.size(): q.no.get_child(i).mesh = malhas[i]
	for d in 6:
		var m: ArrayMesh = malhas[1 + d]
		if m: q.lim[d] = q.no.position[d >> 1] + (m.get_aabb().end if d & 1 else m.get_aabb().position)[d >> 1]
		else: q.lim[d] = -INF if d & 1 else INF
	_vira(q)
	for n in CHAO + PLANTAS: MapaSol.refaz(q.no.get_node(n))
	_mostra(q)

# No jogo, planta e árvore só entram no mapa de sombra com mais de seis tapas: Alta e Ultra.
const PLANTAS := ["planta", "arv", "arvL"]
static func sombra_das_plantas() -> bool: return Tela.QUAL.get(J.OP.qual, Tela.QUAL.media).tapas > 6

func mudar_qualidade(nova_dist: int, com_mato: bool, longe: float) -> void:
	alcance = longe
	var modo := GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED if sombra_das_plantas() else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for q: Mundo.Chunk in mundo.c.values():
		if not q.no: continue
		for n in PLANTAS:
			q.no.get_node(n).cast_shadow = modo
			MapaSol.refaz(q.no.get_node(n))
	if com_mato != mato:
		for q: Mundo.Chunk in mundo.c.values(): q.suja = true
	mato = com_mato
	if nova_dist == dist: return
	dist = nova_dist
	_centro = Vector2i(9999, 9999)
