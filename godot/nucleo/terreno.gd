class_name Terreno
extends Node3D
# Mostra o mundo em volta do jogador: lê os chunks por distância, refaz os que uma edição mudou e guarda as trocas de bloco.

signal pronto
var mundo := Mundo.new()
var dist := 7 # chunks à vista
var mato := true
var alcance := 304.0 # até onde vai o relevo distante
var ed := {} # Vector2i → { posição no chunk: bloco }: as mesmas listas de J.ed, com outra chave
var cheio := false # tudo o que está à vista já tem malha
var medidas := {"ler": 0.0, "lidos": 0, "refazer": 0.0, "refeitos": 0, "espera": 0.0} # em ms
var _centro := Vector2i(9999, 9999)
var _lista: Array[Vector2i] = []
var _lendo := {}
var _tarefas: Array[int] = [] # toda tarefa tem de ser encerrada com uma espera; esquecida, derruba o programa ao fechar
var _chegou := [] # do que as outras linhas de execução terminaram
var _tranca := Mutex.new()
var _presos := {} # chunks que nunca saem da memória: os mexidos e os vizinhos deles
var _feitas := {} # chunks com as trocas já aplicadas
var _quadras: Array[Dictionary] = []
var _pedido := {} # Vector2i → instante em que a edição pediu malha nova
const NOMES := ["sol", "planta", "arv", "arvL", "agu", "vid"]

func _ready() -> void:
	Blocos.carregar()
	Regiao.carregar()
	if mundo == J.m: _olha_trocas()
	_longe()

func _exit_tree() -> void:
	for t in _tarefas: WorkerThreadPool.wait_for_task_completion(t)
	_tarefas.clear()

# Prepara as trocas que vieram do salvamento. Quem foi mexido e os vizinhos ficam sempre na memória, para a luz de um não se perder no outro.
func abrir(trocas: Dictionary) -> void:
	ed = trocas
	for k: Vector2i in ed: _prende(k)

# Chunk mexido por Blocar.por() entra aqui pela primeira vez: ele e os vizinhos ficam na memória, porque a luz do recorte é de antes da troca.
func _olha_trocas() -> void:
	for k: int in J.ed:
		var q := Vector2i((k >> 16) - 32768, (k & 65535) - 32768)
		if ed.has(q): continue
		ed[q] = J.ed[k]
		_prende(q)

func _prende(k: Vector2i) -> void:
	for i in range(-1, 2):
		for j in range(-1, 2): _presos[k + Vector2i(i, j)] = true

func atualizar(p: Vector3) -> void:
	var c := Vector2i(floori(p.x / 16), floori(p.z / 16))
	if c != _centro: _recentra(c)
	for i in range(_tarefas.size() - 1, -1, -1):
		if WorkerThreadPool.is_task_completed(_tarefas[i]):
			WorkerThreadPool.wait_for_task_completion(_tarefas[i])
			_tarefas.remove_at(i)
	_tranca.lock()
	var chegou := _chegou
	_chegou = []
	_tranca.unlock()
	for r in chegou:
		if r.has("chunk"):
			var q: Mundo.Chunk = r.chunk
			var k := Vector2i(q.cx, q.cz)
			_lendo.erase(k)
			mundo.c[k] = q
			medidas.ler += r.ms
			medidas.lidos += 1
		else: _instala(r)
	if mundo == J.m and ed.size() != J.ed.size(): _olha_trocas()
	_aplica_trocas()
	var falta := 0
	for k in _lista:
		var d := Vector2(k - c).length()
		if not mundo.c.has(k):
			if d <= dist + .5: falta += 1
			if _lendo.size() < 16 and not _lendo.has(k):
				_lendo[k] = true
				_tarefas.append(WorkerThreadPool.add_task(_le.bind(k)))
		else:
			var q: Mundo.Chunk = mundo.c[k]
			if d <= dist + .5 and not q.no:
				falta += 1
				if not q.refazendo and _vizinhos(k) and _trocas_em_volta(k): _manda(q)
	for k: Vector2i in mundo.sujos.keys():
		var q := mundo.chunk(k.x, k.y)
		if not q: mundo.sujos.erase(k)
		elif q.no and not q.refazendo and _vizinhos(k):
			mundo.sujos.erase(k)
			_manda(q)
		elif not q.no: mundo.sujos.erase(k) # quando ganhar malha, já sai certa
	if not falta and not cheio:
		cheio = true
		Malhas.materiais.longe.set_shader_parameter("uCorte", Vector3(c.x, c.y, dist + .5))
		pronto.emit()
	elif cheio: Malhas.materiais.longe.set_shader_parameter("uCorte", Vector3(c.x, c.y, dist + .5))

func _recentra(c: Vector2i) -> void:
	_centro = c
	_lista.clear()
	for k in _presos:
		if Regiao.tem(k.x, k.y): _lista.append(k)
	var perto: Array[Vector2i] = []
	for i in range(-dist - 2, dist + 3):
		for j in range(-dist - 2, dist + 3):
			var k := c + Vector2i(i, j)
			if Vector2(i, j).length() <= dist + 2 and Regiao.tem(k.x, k.y) and not _presos.has(k): perto.append(k)
	perto.sort_custom(func(a, b): return (a - c).length_squared() < (b - c).length_squared())
	_lista.append_array(perto)
	for k: Vector2i in mundo.c.keys():
		var q: Mundo.Chunk = mundo.c[k]
		if Vector2(k - c).length() <= dist + 3.5 or q.refazendo: continue
		if q.no:
			q.no.queue_free()
			q.no = null
		if not _presos.has(k): mundo.tirar(k)
	for k in mundo.c: _mostra(mundo.c[k])
	for q in _quadras:
		var d := Vector2(maxf(absf(q.x - c.x * 16 - 8) - 64, 0), maxf(absf(q.z - c.y * 16 - 8) - 64, 0)).length()
		q.no.visible = d < alcance

# Mato some mais cedo; as árvores vão até o fim, inteiras perto e leves longe. As mesmas distâncias do jogo.
func _mostra(q: Mundo.Chunk) -> void:
	if not q.no: return
	var d := Vector2(q.cx - _centro.x, q.cz - _centro.y).length()
	var inteira := maxf(4, dist * .42)
	for m: MeshInstance3D in q.no.get_children():
		match String(m.name):
			"planta": m.visible = d < maxf(4, dist * .62)
			"arv": m.visible = d < inteira
			"arvL": m.visible = d >= inteira and d <= dist + .5
			_: m.visible = d <= dist + .5

func _vizinhos(k: Vector2i) -> bool:
	for i in range(-1, 2):
		for j in range(-1, 2):
			if not mundo.c.has(k + Vector2i(i, j)) and Regiao.tem(k.x + i, k.y + j): return false
	return true

func _trocas_em_volta(k: Vector2i) -> bool:
	for i in range(-1, 2):
		for j in range(-1, 2):
			if ed.has(k + Vector2i(i, j)) and not _feitas.has(k + Vector2i(i, j)): return false
	return true

func _aplica_trocas() -> void:
	for k: Vector2i in ed:
		if _feitas.has(k) or not mundo.c.has(k) or not _vizinhos(k): continue
		for i: int in ed[k]: mundo.mudar(k.x * 16 + (i & 15), i >> 8, k.y * 16 + (i >> 4 & 15), ed[k][i])
		_feitas[k] = true

# Troca um bloco e guarda a troca. A malha nova chega alguns quadros depois.
func por(x: int, y: int, z: int, id: int) -> bool:
	if not mundo.mudar(x, y, z, id): return false
	var k := Vector2i(x >> 4, z >> 4)
	if not ed.has(k): ed[k] = {}
	ed[k][x & 15 | (z & 15) << 4 | y << 8] = id
	_feitas[k] = true
	if not _presos.has(k) or not _presos.has(k + Vector2i.ONE): _prende(k)
	for s in mundo.sujos:
		if not _pedido.has(s): _pedido[s] = Time.get_ticks_usec()
	return true

func _le(k: Vector2i) -> void:
	var t := Time.get_ticks_usec()
	var q := Mundo.ler(k.x, k.y)
	_entrega({"chunk": q, "ms": (Time.get_ticks_usec() - t) / 1000.0})

func _entrega(r: Dictionary) -> void:
	_tranca.lock()
	_chegou.append(r)
	_tranca.unlock()

func _manda(q: Mundo.Chunk) -> void:
	q.refazendo = true
	var faixas := []
	for f in Mundo.FATIAS:
		if q.sujas >> f & 1: faixas.append([f, mundo.recorte(q, f * 16, f * 16 + 15) if f * 16 <= q.topo + 1 else {}])
	var vivas := PackedInt32Array() # árvore → luz da base, ou -1 se já caiu
	for a in q.arvores:
		var i := a[0]
		var id := q.b[i]
		vivas.append(-1 if not Blocos.lista[id].arvore else (q.l[0][i] if q.l[0][i] or i + 256 > 36863 else q.l[0][i + 256]) * 17 | q.l[1][i] * 17 << 8 | q.l[2][i] * 17 << 16)
	var mexido := q.sujas != 0
	q.sujas = 0
	_tarefas.append(WorkerThreadPool.add_task(_refaz.bind(q, faixas, vivas, mexido, mato), true))

# Em outra linha de execução: troca as fatias mudadas e monta as malhas.
func _refaz(q: Mundo.Chunk, faixas: Array, vivas: PackedInt32Array, mexido: bool, com_mato: bool) -> void:
	var t := Time.get_ticks_usec()
	for f in faixas:
		var r: Dictionary = Malhador.malhar(f[1]) if f[1] else {}
		for k in ["sol", "pla", "plaS", "agu", "vid"]:
			var de: Mundo.Parte = q.partes[k]
			var s: Malhador.Saida = r.get(k, Malhador.Saida.new())
			var a := de.corte[f[0]]
			var b := de.corte[f[0] + 1]
			var para := Mundo.Parte.new()
			para.p = de.p.slice(0, a) + s.p + de.p.slice(b)
			para.d = de.d.slice(0, a * 4) + s.d + de.d.slice(b * 4)
			para.l = de.l.slice(0, a * 4) + s.l + de.l.slice(b * 4)
			para.corte = de.corte.duplicate()
			for i in range(f[0] + 1, 10): para.corte[i] += s.p.size() - (b - a)
			q.partes[k] = para
	var m := {}
	for k in NOMES: m[k] = ArrayMesh.new()
	_junta(m.sol, q.partes.sol, "terreno")
	_junta(m.planta, q.partes.pla if com_mato else q.partes.plaS, "planta")
	_junta(m.agu, q.partes.agu, "agua")
	_junta(m.vid, q.partes.vid, "agua")
	for k in [["arv", "arv", 2], ["arvL", "arvL", 4], ["solta", "planta", 6]]:
		var de: Mundo.Parte = q.partes[k[0]]
		var o := de
		if mexido:
			o = Mundo.Parte.new()
			for i in vivas.size():
				if vivas[i] < 0: continue
				var a := q.arvores[i][k[2]]
				var b := q.arvores[i][k[2] + 1]
				if a == b: continue
				o.p.append_array(de.p.slice(a, b))
				o.d.append_array(de.d.slice(a * 4, b * 4))
				var l := de.l.slice(a * 4, b * 4)
				if l[0] != vivas[i] & 255 or l[1] != vivas[i] >> 8 & 255 or l[2] != vivas[i] >> 16: # a luz da base mudou: a árvore inteira acompanha
					for j in range(0, l.size(), 4):
						l[j] = vivas[i] & 255
						l[j + 1] = vivas[i] >> 8 & 255
						l[j + 2] = vivas[i] >> 16
				o.l.append_array(l)
		_junta(m[k[1]], o, "planta")
	_entrega({"q": q, "malhas": m, "ms": (Time.get_ticks_usec() - t) / 1000.0, "mexido": mexido})

func _junta(m: ArrayMesh, p: Mundo.Parte, material: String) -> void: Malhas.juntar(m, p.p, p.d, p.l, material)

func _instala(r: Dictionary) -> void:
	var q: Mundo.Chunk = r.q
	var k := Vector2i(q.cx, q.cz)
	q.refazendo = false
	if r.mexido:
		medidas.refazer += r.ms
		medidas.refeitos += 1
		if _pedido.has(k): medidas.espera = maxf(medidas.espera, (Time.get_ticks_usec() - _pedido[k]) / 1000.0)
		_pedido.erase(k)
	if mundo.c.get(k) != q: return # saiu de cena enquanto a malha era feita
	if not q.no:
		q.no = Node3D.new()
		q.no.position = Vector3(q.cx * 16, 0, q.cz * 16)
		for n in NOMES:
			var i := MeshInstance3D.new()
			i.name = n
			i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if n == "sol" else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF # planta e árvore só fazem sombra na Alta, como no jogo
			q.no.add_child(i)
		add_child(q.no)
	for n in NOMES: q.no.get_node(n).mesh = r.malhas[n] if r.malhas[n].get_surface_count() else null
	_mostra(q)

# Troca de qualidade: refaz tudo o que está à vista com a distância e o mato novos.
func mudar_qualidade(nova_dist: int, com_mato: bool, longe: float) -> void:
	alcance = longe
	Malhas.materiais.longe.set_shader_parameter("raio", longe)
	if nova_dist == dist and com_mato == mato and _centro.x != 9999: return
	dist = nova_dist
	mato = com_mato
	cheio = false
	for q: Mundo.Chunk in mundo.c.values():
		if q.no:
			q.no.queue_free()
			q.no = null
	_centro = Vector2i(9999, 9999)

func _longe() -> void:
	var g: Dictionary = Regiao.info.longe
	var u := Texturas.abre("mundo/longe.gz", int(g.bytes))
	var n := int(g.n)
	for q in g.quadras:
		var a := int(q[2])
		var b := a + int(q[3])
		var m := ArrayMesh.new()
		Malhas.juntar(m, u.slice(a * 12, b * 12).to_vector3_array(), u.slice(n * 12 + a * 4, n * 12 + b * 4), u.slice(n * 16 + a * 4, n * 16 + b * 4), "longe")
		var i := MeshInstance3D.new()
		i.mesh = m
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(i)
		_quadras.append({"no": i, "x": q[0] * 128.0 + 64, "z": q[1] * 128.0 + 64})
