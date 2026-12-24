class_name Robos
# Porte de src/frentes/30-robos-b-sistema.js: movimento, energia, estados, salvamento e a ligação com o jogo.
# Um robô é um Dictionary com os campos do original; r.p é Vector3, r.e e os alvos das tarefas são [x, y, z]. O que é só do momento mora em r._ e não vai para o salvamento.
# Os ofícios estão em tarefas.gd; as poses, em poses.gd; o desenho, em desenho.gd; a tela, em tela.gd.
static var lista: Array = []
static var mudas := {}
static var tiros: Array = []
static var mira = null
static var mostra = null
static var t := 0.0
static var tD := 0.0

const RO_MAX := 6 # robôs ligados por dono
const RO_BAT := 100.0
const RO_CARGA := 9.0 # por segundo
const RO_PASSO := .12 # gasto por bloco andado
const RO_PISO := 3.0 / 16 # altura da mesa da estação
const RO_NOS := 3000
const RO_LADO := 17 # maior lado da área
const RO_ALCANCE := 16 # distância da estação
const RO_LADOS := [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const DIR := [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] # Nucleo.DIR
const RO_donoAqui := "local"

static var blocos: Array = Dados.ler("blocos")
static var B: Dictionary = Dados.ler("B")
static var SOLIDO: Array = Dados.ler("RO_BLOCOS").SOLIDO
static var NIVEL: Array = Dados.ler("RO_BLOCOS").NIVEL
static var LAVA: Array = Dados.ler("RO_BLOCOS").LAVA
static var OP: Array = Dados.ler("RO_BLOCOS").OP
static var colisao: Array = Dados.ler("RO_BLOCOS").colisao
static var CAMA: Array = Dados.ler("RO_BLOCOS").CAMA
static var RO_ESTADOS: Dictionary = Dados.ler("RO_ESTADOS")
static var RO_TIPOS: Dictionary = Dados.ler("RO_TIPOS")
static var RO_ACOES: Dictionary = Dados.ler("RO_ACOES")
static var ESTACAO: int = Dados.ler("B").robo_estacao

static func liga() -> void:
	Frentes.nova({"nome": "robos", "tick": tick, "desenhar": desenhar, "usar": usar, "tela": tela, "aoMudar": aoMudar, "guardar": guardar, "abrir": abrir})

# ---------- pequenas ----------
static func problema(est) -> bool: return RO_ESTADOS.has(est) and RO_ESTADOS[est].size() > 4 and RO_ESTADOS[est][4] == 1
static func deChave(k: String) -> Array: return Array(k.split(",")).map(func(v): return int(v))
static func chaveDe(x, y, z) -> String: return "%d,%d,%d" % [x, y, z]
static func bloco(x: int, y: int, z: int) -> Dictionary: return blocos[J.m.pegar(x, y, z)]
static func ehFogo(id: int) -> bool: return id == B.fogueira or id == B.fogueira_apagada
static func piso(p: Vector3) -> Array: return [floori(p.x), floori(p.y), floori(p.z)]
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
static func hex(h: String) -> Vector3: # cor em luz, já ao quadrado
	var c := Color(h)
	return Vector3(c.r * c.r, c.g * c.g, c.b * c.b)

static func RO_em(k):
	for r in lista:
		if r.k == k: return r
	return null
static func RO_dono(_r: Dictionary): return J.j # um jogador por enquanto: com rede, só esta função muda
static func RO_ligados(dono: String) -> int:
	var n := 0
	for r in lista:
		if r.lig and r.dono == dono: n += 1
	return n
static func RO_vivo(r: Dictionary) -> Dictionary:
	r._ = {"pensa": randf_range(.2, 1), "evita": {}, "rota": null, "i": 0, "busca": null}
	return r
# O tipo do robô, já com a especialização dele. Sem nenhuma, é o próprio RO_TIPOS.
static var _feitos := {}
static func RO_T(r: Dictionary) -> Dictionary:
	var e = OfRegras.OF_ESP.get(r.t, {}).get(r.get("esp")) if r.get("esp") else null
	if e == null: return RO_TIPOS[r.t]
	var k: String = r.t + r.esp
	if not _feitos.has(k):
		var T: Dictionary = RO_TIPOS[r.t].duplicate()
		T.merge(e.get("muda", {}), true)
		var op: Dictionary = RO_TIPOS[r.t].get("op", {}).duplicate()
		op.merge(e.get("op", {}), true)
		T.merge({"esp": e, "tempo": e.get("tempo", {}), "gasto": e.get("gasto", {}), "sem": e.get("sem", []), "op": op}, true)
		_feitos[k] = T
	return _feitos[k]
static func RO_doca(r: Dictionary) -> Vector3: return Vector3(r.e[0] + .5, r.e[1] + RO_PISO, r.e[2] + .5)
static func RO_naDoca(r: Dictionary) -> bool: return (r.p - RO_doca(r)).length() < .12
static func RO_criar(tipo: String, e: Array, o := {}) -> Dictionary:
	var T := RO_T({"t": tipo, "esp": o.get("esp")})
	var slots := []
	slots.resize(int(T.slots))
	var r := {"t": tipo, "k": chaveDe(e[0], e[1], e[2]), "e": e.duplicate(), "p": Vector3.ZERO, "yaw": 0.0, "bat": 50.0, "vida": T.get("vida", 0), "slots": slots, "cel": [null], "area": null, "bau": null, "de": null, "para": null, "lig": true, "op": T.get("op", {}).duplicate(true), "dono": RO_donoAqui, "est": "esperando", "tarefa": null, "falta": [], "agua": 0}
	r.merge(o, true)
	RO_vivo(r)
	r.p = RO_doca(r)
	lista.append(r)
	J.mudou = true
	return r
# Som com distância: quem está longe não ouve o robô trabalhar. Devolve o volume; zero é silêncio.
static func RO_som(p: Vector3) -> float:
	var v: float = 1 - (p - J.j.p).length() / 20
	return v * v if v > 0 else 0.0
static func RO_estado(r: Dictionary, est: String) -> void:
	if r.est == est: return
	var era := problema(r.est)
	var g: float = RO_TIPOS[r.t].get("tom", 1)
	r.est = est
	r._.desde = t
	J.mudou = true
	var v := RO_som(r.p)
	if v <= 0: return
	if problema(est):
		Som.tom(420 * g, 300 * g, .16, .2 * v, "square")
		Som.tom(300 * g, 220 * g, .22, .2 * v, "square", .17)
	elif est == "carregando": Som.tom(360 * g, 760 * g, .3, .14 * v, "triangle")
	elif era or est == "lutando":
		Som.tom(620 * g, 900 * g, .09, .15 * v, "triangle")
		Som.tom(900 * g, 1240 * g, .12, .15 * v, "triangle", .1)

# ---------- mundo carregado ----------
static func RO_chunk(x: float, z: float) -> bool: return J.m.chunk(floori(x) >> 4, floori(z) >> 4) != null
# Fora do que está carregado tudo parece rocha: o robô para até a estação, a área e o baú voltarem.
static func RO_ativo(r: Dictionary) -> bool:
	if not RO_chunk(r.p.x, r.p.z): return false
	if RO_TIPOS[r.t].get("acompanha"): return true
	for k in [r.bau, r.de, r.para]:
		if k:
			var b := deChave(k)
			if not RO_chunk(b[0], b[2]): return false
	if not RO_chunk(r.e[0], r.e[2]): return false
	var a = r.area
	return not a or RO_chunk(a.x0, a.z0) and RO_chunk(a.x1, a.z0) and RO_chunk(a.x0, a.z1) and RO_chunk(a.x1, a.z1) and RO_chunk((a.x0 + a.x1) / 2.0, (a.z0 + a.z1) / 2.0)
static func RO_naArea(r: Dictionary, x, z) -> bool: return r.area and x >= r.area.x0 and x <= r.area.x1 and z >= r.area.z0 and z <= r.area.z1
static func RO_cruza(a: Dictionary, b: Dictionary) -> bool: return a.x0 <= b.x1 and a.x1 >= b.x0 and a.z0 <= b.z1 and a.z1 >= b.z0
# Área de outro dono é sempre recusada; do mesmo dono, só a de um robô do mesmo tipo.
static func RO_ocupada(r: Dictionary, a: Dictionary):
	for o in lista:
		if not is_same(o, r) and o.area and (o.dono != r.dono or o.t == r.t) and RO_cruza(a, o.area): return o
	return null

# ---------- caminho ----------
static func RO_topo(x: int, y: int, z: int) -> float:
	var m := 0.0
	for q in colisao[J.m.pegar(x, y, z)]: m = maxf(m, q[4])
	return m
static func RO_livre(r: Dictionary, x: int, y: int, z: int) -> bool:
	var id: int = J.m.pegar(x, y, z)
	if id == 0: return true
	if id == ESTACAO: return x == r.e[0] and y == r.e[1] and z == r.e[2]
	return not SOLIDO[id] and not NIVEL[id] and not LAVA[id] and not ehFogo(id)
# A folha da porta ocupa só um lado do bloco: quem anda no sentido dela passa.
static func RO_porta(x: int, y: int, z: int, dx, dz) -> bool:
	var p = bloco(x, y, z).get("porta")
	return p != null and (not dz if p.eixo == "x" else not dx)
static func RO_passa(r: Dictionary, x: int, y: int, z: int, dx, dz) -> bool: return RO_livre(r, x, y, z) or RO_porta(x, y, z, dx, dz)
static func RO_pisa(x: int, y: int, z: int) -> bool:
	var id: int = J.m.pegar(x, y - 1, z)
	return SOLIDO[id] and RO_topo(x, y - 1, z) <= 1 and not blocos[id].k.begins_with("espinheiro")
# Busca em grade até a primeira célula que serve. Mesma ordem de visita do original; cada célula é classificada uma vez só, que é o que custa caro aqui.
const LARG := 83
const ALT := 57
static var _tipo := PackedByteArray() # por bloco: 2 livre, 4 porta no eixo x, 8 porta no outro, 16 dá para pisar em cima, 32 não é ar
static func _tipos() -> void:
	_tipo.resize(blocos.size())
	for id in blocos.size():
		var b: Dictionary = blocos[id]
		var topo := 0.0
		for q in colisao[id]: topo = maxf(topo, q[4])
		_tipo[id] = (0 if SOLIDO[id] or NIVEL[id] or LAVA[id] or ehFogo(id) else 2) | ((4 if b.porta.eixo == "x" else 8) if b.get("porta") else 0) | (16 if SOLIDO[id] and topo <= 1 and not b.k.begins_with("espinheiro") else 0) | (32 if id else 0)
class Busca:
	var X := PackedInt32Array()
	var Y := PackedInt32Array()
	var Z := PackedInt32Array()
	var DE := PackedInt32Array()
	var G := PackedFloat64Array()
	var F := PackedFloat64Array()
	var FIM := PackedByteArray()
	var nos := {}
	var heap := PackedInt32Array()
	var cel := PackedByteArray() # tipo de cada célula em volta, com 1 de "já vi"
	var voa := false
	var q := 0
	var pronta := false
	var fim := -1
	var sx := 0
	var sy := 0
	var sz := 0
	var ex := 0
	var ey := 0
	var ez := 0
	var alvo: Array
	# Onde serve parar. São dados, e não uma função guardada: função viva num robô derruba o Godot quando o jogo fecha.
	var ponto = null # só esta célula
	var acao := "" # o que a ação pede, em RoTarefas.serve()
	var alc := 0.0 # ou perto do alvo: até alc, a folga ou mais, de ymin para cima
	var folga := 0.0
	var ymin := -999
	var aoLado := false # nunca na coluna do alvo
	var semDoca := false # nem na própria estação
	func _init(r: Dictionary, a: Array, onde: Dictionary) -> void:
		for k in onde: set(k, onde[k])
		if Robos._tipo.is_empty(): Robos._tipos()
		alvo = a
		voa = true if Robos.RO_TIPOS[r.t].get("voa") else false
		sx = floori(r.p.x)
		sy = floori(r.p.y + .15)
		sz = floori(r.p.z)
		ex = r.e[0]
		ey = r.e[1]
		ez = r.e[2]
		cel.resize(LARG * LARG * ALT)
		_poe(sx, sy, sz, 0.0, -1)
	func serve(x: int, y: int, z: int) -> bool:
		if ponto: return x == ponto[0] and y == ponto[1] and z == ponto[2]
		if semDoca and x == ex and y == ey and z == ez or aoLado and x == alvo[0] and z == alvo[2]: return false
		if acao: return RoTarefas.serve(acao, x - alvo[0], y - alvo[1], z - alvo[2])
		var d := Robos.RO_dist(x, y, z, alvo)
		return d <= alc and d >= folga and y >= ymin
	func _c(x: int, y: int, z: int) -> int:
		var i := (x - sx + 41) + (z - sz + 41) * LARG + (y - sy + 28) * LARG * LARG
		var f := cel[i]
		if f: return f
		var id: int = J.m.pegar(x, y, z)
		f = Robos._tipo[id] | 1
		if id == Robos.ESTACAO and x == ex and y == ey and z == ez: f |= 2
		cel[i] = f
		return f
	func _poe(x: int, y: int, z: int, g: float, de: int) -> void:
		if absi(x - sx) > 40 or absi(z - sz) > 40 or absi(y - sy) > 24: return
		var k := (x - sx + 64) + (z - sz + 64) * 128 + y * 16384
		var o: int = nos.get(k, -1)
		if o >= 0:
			if G[o] <= g: return
			FIM[o] = 1
		var n := X.size()
		var dx: float = x - alvo[0]
		var dy: float = y - alvo[1]
		var dz: float = z - alvo[2]
		var f := g + sqrt(dx * dx + dy * dy + dz * dz) * 1.25
		X.append(x)
		Y.append(y)
		Z.append(z)
		DE.append(de)
		G.append(g)
		F.append(f)
		FIM.append(0)
		nos[k] = n
		heap.append(n)
		var i := heap.size() - 1
		while i:
			var p := (i - 1) >> 1
			if F[heap[p]] <= f: break
			heap[i] = heap[p]
			i = p
		heap[i] = n
	# Visita até tantas células. true: terminou, com ou sem caminho.
	func anda(quantas: int) -> bool:
		while quantas > 0 and not pronta:
			quantas -= 1
			if heap.is_empty() or q >= RO_NOS:
				pronta = true
				break
			q += 1
			var n := heap[0]
			var u := heap[heap.size() - 1]
			heap.remove_at(heap.size() - 1)
			var tam := heap.size()
			if tam:
				var i := 0
				var fu := F[u]
				while true:
					var c := i * 2 + 1
					if c >= tam: break
					if c + 1 < tam and F[heap[c + 1]] < F[heap[c]]: c += 1
					if F[heap[c]] >= fu: break
					heap[i] = heap[c]
					i = c
				heap[i] = u
			if FIM[n]: continue
			FIM[n] = 1
			var x := X[n]
			var y := Y[n]
			var z := Z[n]
			if serve(x, y, z):
				fim = n
				pronta = true
				break
			var g := G[n]
			var aqui := _c(x, y, z) & 12
			if voa:
				for d in DIR:
					var a: int = d[0]
					var c: int = d[2]
					var f := _c(x + a, y + d[1], z + c)
					if (f & 2 or f & 4 and not c or f & 8 and not a) and (not aqui or aqui & 4 and not c or aqui & 8 and not a): _poe(x + a, y + d[1], z + c, g + (2.5 if f & 32 else 1.0), n)
				continue
			for d in RO_LADOS:
				var a: int = d[0]
				var c: int = d[1]
				var x2 := x + a
				var z2 := z + c
				var f := _c(x2, y, z2)
				if a and c:
					if f & 2 and _c(x2, y - 1, z2) & 16 and _c(x2, y, z) & 2 and _c(x, y, z2) & 2: _poe(x2, y, z2, g + 1.42, n)
					continue
				if aqui and not (aqui & 4 and not c or aqui & 8 and not a): continue
				if f & 2 or f & 4 and not c or f & 8 and not a:
					if x2 == ex and z2 == ez and y == ey:
						_poe(x2, y, z2, g + 1, n)
						continue
					var h := 0
					while true:
						if _c(x2, y - h - 1, z2) & 16:
							_poe(x2, y - h, z2, g + (1 + h * .4), n)
							break
						h += 1
						if h > 3: break
						f = _c(x2, y - h, z2)
						if not (f & 2 or f & 4 and not c or f & 8 and not a): break
				elif _c(x, y + 1, z) & 2 and _c(x2, y + 1, z2) & 2 and f & 16: _poe(x2, y + 1, z2, g + 1.6, n)
		return pronta
	func caminho(r: Dictionary):
		if fim < 0: return null
		var l := []
		var k := fim
		while k >= 0:
			l.append([X[k], Y[k], Z[k]])
			k = DE[k]
		l.reverse()
		return Robos.RO_alisar(r, voa, l)
# Anda as buscas de r._.busca com o fôlego deste quadro, dividido entre todos. 0: procurando; 1: achou, e a rota está em r._.rota; -1: não há caminho.
static var folego := 0
static func RO_buscar(r: Dictionary, dt: float) -> int:
	var v: Dictionary = r._
	var pode := clampi(folego, int(20 * maxf(1, dt * 60)), int(140 * maxf(1, dt * 60)))
	while v.busca.size():
		var b: Busca = v.busca[0]
		var antes := b.q
		var acabou := b.anda(pode)
		pode -= b.q - antes
		folego -= b.q - antes
		if not acabou: return 0
		var l = b.caminho(r)
		if l != null:
			v.busca = null
			v.rota = l
			v.i = 0
			return 1
		v.busca.pop_front()
		if pode <= 0 and v.busca.size(): return 0
	v.busca = null
	return -1
# A busca inteira de uma vez. Quem pode esperar usa a Busca aos poucos, como RO_ir.
static func RO_rota(r: Dictionary, alvo: Array, onde: Dictionary):
	var b := Busca.new(r, alvo, onde)
	b.anda(RO_NOS + 1)
	return b.caminho(r)
# Células viram posições. Quem voa corta caminho em linha reta quando nada está no meio.
static func RO_alisar(r: Dictionary, voa: bool, l: Array) -> Array:
	var p := l.map(func(c): return [r.e[0] + .5, r.e[1] + RO_PISO, r.e[2] + .5] if c[0] == r.e[0] and c[1] == r.e[1] and c[2] == r.e[2] else [c[0] + .5, c[1] + .3 if voa else c[1] - 1 + RO_topo(c[0], c[1] - 1, c[2]), c[2] + .5])
	var v := func(q): return Vector3(q[0], q[1], q[2])
	if not voa or p.size() < 3: return (p.slice(1) if p.size() > 1 else p).map(v)
	var o := []
	var i := 0
	while i < p.size() - 1:
		var j := p.size() - 1
		while j > i + 1 and not _reta(p[i], p[j]): j -= 1
		o.append(p[j])
		i = j
	return o.map(v)
static func _reta(a: Array, b: Array) -> bool: # em 64 bits: na beira do bloco, o Vector3 arredondaria diferente
	var dx: float = b[0] - a[0]
	var dy: float = b[1] - a[1]
	var dz: float = b[2] - a[2]
	var n := ceili(sqrt(dx * dx + dy * dy + dz * dz) / .3)
	for i in range(1, n):
		var x: float = a[0] + dx * i / n
		var y: float = a[1] + dy * i / n
		var z: float = a[2] + dz * i / n
		for u in [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]:
			for h in [0, .7]:
				if J.m.pegar(floori(x + u[0]), floori(y + h), floori(z + u[1])): return false
	return true
static func RO_virar(r: Dictionary, x: float, z: float, dt: float) -> void: r.yaw += voltas(atan2(r.p.x - x, r.p.z - z) - r.yaw) * minf(1, dt * 8)
# Anda pela rota. true: chegou. Se um bloco novo fechou o caminho, a rota cai e é refeita no quadro seguinte.
static func RO_andar(r: Dictionary, dt: float, vel := -1.0) -> bool:
	var v: Dictionary = r._
	if vel < 0: vel = RO_T(r).vel
	var resta := vel * dt
	var andou := 0.0
	while v.rota != null and v.i < v.rota.size() and resta > 1e-6:
		var q: Vector3 = v.rota[v.i]
		var d: Vector3 = q - r.p
		var n := d.length()
		if n < 1e-4:
			v.i += 1
			continue
		var c := [floori(q.x), floori(q.y + .1), floori(q.z)]
		var aqui: bool = c[0] == floori(r.p.x) and c[1] == floori(r.p.y + .1) and c[2] == floori(r.p.z)
		var dx := absf(d.x) > absf(d.z)
		if not aqui and not RO_passa(r, c[0], c[1], c[2], 1 if dx else 0, 0 if dx else 1):
			v.rota = null
			break
		var p := minf(resta, n)
		r.p = q if p >= n else r.p + d / n * p
		resta -= p
		andou += p
		if Vector2(d.x, d.z).length() > .05: RO_virar(r, q.x, q.z, dt)
		if p >= n: v.i += 1
	r.anda = andou / maxf(dt, 1e-3)
	r.bat = maxf(0, r.bat - andou * RO_PASSO)
	return v.rota != null and v.i >= v.rota.size()
static func RO_dist(x: float, y: float, z: float, a) -> float:
	var dx: float = x - a[0]
	var dy: float = y - a[1]
	var dz: float = z - a[2]
	return sqrt(dx * dx + dy * dy + dz * dz)
static func RO_ir(r: Dictionary, f: Dictionary, dt: float) -> String:
	var v: Dictionary = r._
	var A: Dictionary = RO_ACOES[f.a]
	if "segue" in A.get("_funcoes", []) and v.get("segueT", 0.0) < t:
		v.segueT = t + .5
		var q = RoTarefas.segue(r, f)
		if q == null: return "sumiu"
		if RO_dist(q[0], q[1], q[2], f.p) > 1.2: f.p = q
	var alvo: Array = f.p if f.get("p") else r.e
	var k: String = f.a + str(alvo)
	if v.get("rk") != k or v.rota == null:
		if v.get("rk") != k or not v.get("busca"):
			var alc: float = A.get("alc", 1.5)
			var cima: bool = A.get("cima", false) and RO_TIPOS[r.t].get("voa", false)
			var longe := not RO_naDoca(r)
			var l := []
			if "serve" in A.get("_funcoes", []): l = [{"acao": f.a, "semDoca": longe}]
			elif A.get("casa"): l = [{"ponto": alvo}]
			else:
				# Quem voa trabalha bem em cima do alvo; se houver um teto ali, serve o lado.
				if cima and not SOLIDO[J.m.pegar(alvo[0], alvo[1] + 1, alvo[2])]: l.append({"ponto": [alvo[0], alvo[1] + 1, alvo[2]]})
				for folga in [f.folga, 0] if f.get("folga") else [0]: # distância mínima preferida, para alvo largo
					l.append({"alc": alc, "folga": folga, "ymin": alvo[1] - (0 if cima else 1), "semDoca": longe})
			v.rk = k
			v.i = 0
			v.rota = null
			v.busca = l.map(func(q): return Busca.new(r, alvo, q))
		r.anda = 0.0
		match RO_buscar(r, dt):
			0: return "indo"
			-1: return "bloqueado"
	return "chegou" if RO_andar(r, dt) else "indo"

# ---------- itens ----------
static func RO_cabe(slots: Array, l: Array) -> bool:
	var c := slots.map(func(s): return s.duplicate() if s else null)
	for q in l:
		if Itens.guardar(c, Itens.novo(q[0], q[1])): return false
	return true
# Quem chama já conferiu com RO_cabe; se ainda assim sobrar, cai no chão em vez de sumir.
static func RO_por(r: Dictionary, l: Array) -> void:
	for q in l:
		if q[1] > 0:
			var s := Itens.novo(q[0], q[1])
			var sobra := Itens.guardar(r.slots, s)
			if sobra:
				s.n = sobra
				Jogador_.soltar(s, r.p)
	J.mudou = true
static func RO_tem(r: Dictionary, k: String) -> int: return Itens.contar(r.slots, k)
static func ehBauK(k: String) -> bool: return k.begins_with("bau")
static func RO_bau(r: Dictionary):
	if not r.bau: return null
	var c = J.cont.get(r.bau)
	var q := deChave(r.bau)
	if c and c.get("t") == "bau" and ehBauK(bloco(q[0], q[1], q[2]).k): return c.slots
	r.bau = null
	J.mudou = true
	return null
static func baseDe(k: String) -> String: return Itens.itens[k].get("base", k) if Itens.itens.has(k) else k
# O que passa da reserva do ofício: [posição, quantidade].
static func RO_sobra(r: Dictionary) -> Array:
	var fica := {}
	var l := []
	for i in r.slots.size():
		var s = r.slots[i]
		if not s: continue
		var k := baseDe(s.k)
		var q := mini(s.n, maxi(0, RoTarefas.reserva(r.t, k) - fica.get(k, 0)))
		fica[k] = fica.get(k, 0) + q
		if s.n > q: l.append([i, s.n - q])
	return l
# Tarefa de descarregar, ou o estado que a impede, ou null se não há o que levar.
static func RO_descarregar(r: Dictionary):
	var l := RO_sobra(r)
	if l.is_empty(): return null
	var b = RO_bau(r)
	if b == null: return "sem_bau"
	for q in l:
		var s: Dictionary = r.slots[q[0]].duplicate()
		s.n = 1
		if Itens.guardar(b.map(func(x): return x.duplicate() if x else null), s) == 0: return {"a": "depositar", "p": deChave(r.bau)}
	return "bau_cheio"
static func RO_vagas(r: Dictionary) -> int: return r.slots.count(null)

# ---------- energia ----------
# O gerador com mais energia a até 4 blocos da estação, como o do traje.
static func RO_gerador(r: Dictionary):
	var v: Dictionary = r._
	if t < v.get("gerT", 0.0): return v.ger
	v.gerT = t + 1
	v.ger = null
	var mais := 0.0
	for x in range(r.e[0] - 4, r.e[0] + 5):
		for z in range(r.e[2] - 4, r.e[2] + 5):
			for y in range(r.e[1] - 2, r.e[1] + 3):
				if bloco(x, y, z).has("gerador"):
					var k := chaveDe(x, y, z)
					var en: float = Jogador_.geradorEm(k).en
					if en > mais:
						mais = en
						v.ger = k
	return v.ger
static func RO_puxar(r: Dictionary, q: float) -> float:
	var g = RO_gerador(r)
	var veio := 0.0
	if g:
		var c = J.cont.get(g)
		var e := deChave(g)
		if c and c.get("en", 0) > 0 and bloco(e[0], e[1], e[2]).has("gerador"):
			veio = minf(q, c.en)
			c.en -= veio
	var s = r.cel[0]
	if veio < q and s and s.get("c", 0) > 0:
		var p := minf(q - veio, s.c)
		s.c -= p
		veio += p
	return veio
static func RO_reserva(r: Dictionary) -> float: return 7 + RO_dist(r.p.x, r.p.y, r.p.z, r.e) * RO_PASSO * 2 # volta com folga para desvio

# ---------- a cada quadro ----------
static func RO_foge(r: Dictionary, p: Array) -> bool: return r._.evita.get(str(p), 0.0) > t # alvo sem caminho: esperar antes de tentar de novo
static func RO_executar(r: Dictionary, dt: float) -> void:
	var f: Dictionary = r.tarefa
	var A: Dictionary = RO_ACOES[f.a]
	var v: Dictionary = r._
	if not f.get("f"):
		var q := RO_ir(r, f, dt)
		if q != "bloqueado":
			if v.get("preso", 0) > 5: RO_estado(r, f.get("est", "trabalhando"))
			v.preso = 0
		if q == "indo": return
		if q == "sumiu":
			r.tarefa = null
			r.anda = 0.0
			return
		if q == "bloqueado":
			r.tarefa = null
			r.anda = 0.0
			v.evita[str(f.p if f.get("p") else r.e)] = t + 15
			v.pensa = .4
			v.preso = v.get("preso", 0) + 1
			# Muitas recusas seguidas: não é aquele alvo, é ele que está preso. Avisa, tenta com calma e, quem cava, é puxado pela estação.
			if A.get("casa") or f.a in ["depositar", "abastecer"] or v.preso > 5:
				RO_estado(r, "bloqueado")
				v.pensa = 3.0
				if RO_TIPOS[r.t].get("resgata") and v.preso > 8 and not RO_naDoca(r):
					v.preso = 0
					r.bat = maxf(0, r.bat - 8)
					RO_saltar(r, RO_doca(r))
			return
		f.f = 1
		f.t = 0.0
		r.anda = 0.0
		var k = RO_T(r).get("tempo", {}).get(f.a) # o ritmo da especialização
		if k: f.dur = f.get("dur", A.get("dur", 0)) * k
	if f.get("p"): RO_virar(r, f.p[0] + .5, f.p[2] + .5, dt)
	f.t += dt
	RoTarefas.durante(r, f, dt)
	if f.t < f.get("dur", A.get("dur", 0)): return
	r.tarefa = null
	v.rk = null
	r.bat = maxf(0, r.bat - f.get("gasto", A.get("gasto", 0)) * RO_T(r).get("gasto", {}).get(f.a, 1))
	RoTarefas.fim(r, f)
	J.mudou = true
# Quem anda não fica no ar se tirarem o chão dele. Caiu em água, em lava ou fundo demais: a estação o puxa de volta.
static func RO_afunda(r: Dictionary, dt: float) -> bool:
	var c := piso(r.p)
	var id: int = J.m.pegar(c[0], c[1], c[2])
	var baixo: int = J.m.pegar(c[0], floori(r.p.y - .05), c[2])
	if NIVEL[id] or LAVA[id] or r.p.y < 2:
		r.tarefa = null
		RO_saltar(r, RO_doca(r))
		return true
	if SOLIDO[baixo] or r._.rota != null and r._.i < r._.rota.size(): return false
	r.p.y -= dt * 9
	r.anda = 0.0
	var y := floori(r.p.y)
	if SOLIDO[J.m.pegar(c[0], y, c[2])]: r.p.y = y + RO_topo(c[0], y, c[2])
	return true
# Um bloco surgiu nos pés dele: por pouco, sobe para cima; soterrado, a estação o puxa.
static func RO_soterrado(r: Dictionary, dt: float) -> bool:
	var c := piso(r.p)
	var id: int = J.m.pegar(c[0], c[1], c[2])
	var v: Dictionary = r._
	var falta: float = RO_topo(c[0], c[1], c[2]) - (r.p.y - c[1]) if SOLIDO[id] and not blocos[id].has("porta") else 0.0
	if falta <= .02:
		v.terra = 0.0
		return false
	v.terra = v.get("terra", 0.0) + dt
	if v.terra < 1.5: return false
	v.terra = 0.0
	v.rota = null
	if falta < .3 and not SOLIDO[J.m.pegar(c[0], c[1] + 1, c[2])]:
		r.p.y += falta
		return false
	r.tarefa = null
	RO_saltar(r, RO_doca(r))
	return true
# O que fazer agora: uma tarefa, ou o nome do estado em que ele fica.
static func RO_decidir(r: Dictionary):
	var T := RO_T(r)
	var v: Dictionary = r._
	var doca := RO_naDoca(r)
	if v.evita.size() > 60: v.evita.clear()
	if r.lig and r.bat < RO_reserva(r): v.recarga = true
	var q = "desligado" if not r.lig else "voltando" if v.get("recarga") else "sem_area" if T.get("precisaArea") and not r.area else RoTarefas.decidir(r)
	if q is Dictionary: return q
	if doca: return "carregando" if q == "voltando" else q
	return {"a": "voltar", "est": q if problema(q) else "voltando"}
static func RO_passo(r: Dictionary, dt: float) -> void:
	var v: Dictionary = r._
	var T := RO_T(r)
	if not RO_ativo(r):
		r.anda = 0.0
		return
	if RO_chunk(r.e[0], r.e[2]) and J.m.pegar(r.e[0], r.e[1], r.e[2]) != ESTACAO: return RO_desfazer(r)
	if r.get("com"): return Oficina.OF_desperta(r, dt) # recém-montado: acorda antes de trabalhar
	var doca := RO_naDoca(r)
	var veio := 0.0
	if doca and r.bat < RO_BAT:
		veio = RO_puxar(r, minf(RO_CARGA * dt, RO_BAT - r.bat))
		r.bat += veio
	if v.get("salto") and not T.get("acompanha"): return RO_pular(r, dt)
	if not doca and not v.get("salto") and (RO_soterrado(r, dt) or not T.get("voa") and RO_afunda(r, dt)): return
	if T.get("acompanha") and RoTarefas.passo(r, dt, doca): return
	if r.bat <= 0 and not doca:
		r.tarefa = null
		v.rota = null
		r.anda = 0.0
		RO_estado(r, "sem_bateria")
		if T.get("voa") and not SOLIDO[J.m.pegar(floori(r.p.x), floori(r.p.y - dt * 3), floori(r.p.z))]: r.p.y -= dt * 3
		return # sem força, o que voa desce até o chão
	if doca and v.get("recarga"):
		r.tarefa = null
		if r.bat >= 90: v.recarga = false
		else:
			r.anda = 0.0
			if not r.lig: return RO_estado(r, "desligado")
			v.semT = 0.0 if veio > 0 else v.get("semT", 0.0) + dt
			if v.semT > 1.5: RO_estado(r, "sem_energia")
			elif veio > 0: RO_estado(r, "carregando")
			return
	if r.tarefa: return RO_executar(r, dt)
	r.anda = 0.0
	v.pensa -= dt
	if v.pensa > 0: return
	var q = RO_decidir(r)
	if q is Dictionary:
		r.tarefa = q
		v.pensa = .12
		if not v.get("preso", 0) > 5: RO_estado(r, q.get("est", "trabalhando"))
	else:
		v.pensa = randf_range(1, 1.6)
		RO_estado(r, "carregando" if q == "esperando" and veio > 0 and r.bat < 95 else q)

# ---------- colocar e recolher ----------
static func RO_itemDe(r: Dictionary) -> Dictionary:
	var s := Itens.novo("robo_" + r.t)
	s.c = r.bat # a carga vai junto: recolocar não vira energia de graça
	if r.get("nome"): s.nome = r.nome
	if r.get("esp"): s.esp = r.esp
	if r.get("com"): s.dorme = 1
	return s
static func RO_tudo(r: Dictionary) -> Array: return ([RO_itemDe(r)] + r.slots + r.cel).filter(func(s): return s != null)
static func RO_tirar(r: Dictionary) -> void:
	for i in lista.size():
		if is_same(lista[i], r):
			lista.remove_at(i)
			break
	if mira and is_same(mira.r, r): mira = null
	if mostra and is_same(mostra.r, r): mostra = null
	J.mudou = true
	if J.tela and J.tela.t == "robo" and J.tela.k == r.k: Tela_.fecharTela()
# Estação quebrada: robô, bagagem e célula caem ali.
static func RO_desfazer(r: Dictionary) -> void:
	var l := RO_tudo(r)
	RO_tirar(r)
	for s in l: Jogador_.soltar(s, Vector3(r.e[0] + .5, r.e[1] + .5, r.e[2] + .5))
	Tela_.recado("%s: a estação foi desfeita" % RO_TIPOS[r.t].n)
static func RO_recolher(r: Dictionary) -> void:
	var l := RO_tudo(r)
	RO_tirar(r)
	devolve(l, J.j.p)
	var v := RO_som(r.p)
	if v > 0: Som.tom(700, 260, .25, .2 * v, "triangle")
	Tela_.recado("%s: de volta à mochila" % RO_TIPOS[r.t].n)
# Põe na mochila; o que não couber cai no chão.
static func devolve(l: Array, p: Vector3) -> void:
	for s in l:
		var q: int = Itens.guardar(J.j.inv, s)
		if q:
			var c: Dictionary = s.duplicate()
			c.n = q
			Jogador_.soltar(c, p)
static func RO_marcasDe(T: Dictionary) -> Array: return T.marcas if T.has("marcas") else ["bau"] if T.slots else []
# Área inicial: um quadrado em volta da estação, se couber sem invadir outro robô. O baú mais perto já fica escolhido.
static func RO_colocar(tipo: String, e: Array, s = null) -> Dictionary:
	if s == null: s = {}
	var T := RO_T({"t": tipo, "esp": s.get("esp")})
	var cheio := RO_ligados(RO_donoAqui) >= RO_MAX
	var o := {"bat": minf(RO_BAT, s.get("c", 50)), "yaw": J.j.yaw + PI, "lig": not cheio}
	if s.get("nome"): o.nome = s.nome
	if s.get("esp"): o.esp = s.esp
	if s.get("dorme"): o.com = Oficina.OF_novoDespertar()
	var r := RO_criar(tipo, e, o)
	if T.get("precisaArea") and not T.get("semInicio"):
		var a := {"x0": e[0] - 4, "x1": e[0] + 4, "z0": e[2] - 4, "z1": e[2] + 4, "y": e[1]}
		if RO_ocupada(r, a) == null: r.area = a
	var menor := 6.0
	if "bau" in RO_marcasDe(T):
		for k in J.cont:
			if J.cont[k].get("t") != "bau": continue
			var q := deChave(k)
			var d := RO_dist(q[0], q[1], q[2], e)
			if d < menor and ehBauK(bloco(q[0], q[1], q[2]).k):
				menor = d
				r.bau = k
	Tela_.recado("Limite de %d robôs ligados: este ficou desligado" % RO_MAX if cheio else "%s na estação. Ele acorda assim que houver energia" % T.n if r.get("com") else "%s a postos. Marque a área na tela do robô" % T.n if T.get("semInicio") else "%s a postos. Escolha origem e destino na tela do robô" % T.n if "de" in RO_marcasDe(T) else "%s a postos. Falta escolher o baú, na tela do robô" % T.n if r.area and not r.bau else "%s a postos. Botão direito para configurar" % T.n)
	var v := RO_som(r.p)
	var g: float = T.get("tom", 1)
	if v > 0:
		for i in 3: Som.tom([440, 660, 990][i] * g, [440, 660, 990][i] * g, .14, .18 * v, "triangle", i * .09)
	mostra = {"r": r, "ate": t + 6} if r.area else null
	return r

# ---------- marcar no mundo: área e baú ----------
static func RO_quadro(a: Array, b: Array) -> Dictionary: return {"x0": mini(a[0], b[0]), "x1": maxi(a[0], b[0]), "z0": mini(a[2], b[2]), "z1": maxi(a[2], b[2]), "y": floori((a[1] + b[1]) / 2.0 + .5) + 1}
static func RO_problema(r: Dictionary, a: Dictionary) -> String:
	var T := RO_T(r)
	var lado: int = T.get("lado", RO_LADO)
	var menor: int = T.get("ladoMin", 1)
	var dx: int = a.x1 - a.x0
	var dz: int = a.z1 - a.z0
	var canto: bool = mira != null and mira.a != null
	if canto and mini(dx, dz) + 1 < menor: return "A área precisa de pelo menos %d × %d blocos" % [menor, menor]
	if dx >= lado or dz >= lado: return "A área vai até %d × %d blocos" % [lado, lado]
	if canto and T.get("largo") and mini(dx, dz) >= T.largo: return "A ponte vai até %d de comprimento e %d de largura" % [lado, T.largo]
	if maxi(maxi(absi(a.x0 - r.e[0]), absi(a.x1 - r.e[0])), maxi(absi(a.z0 - r.e[2]), absi(a.z1 - r.e[2]))) > RO_ALCANCE or absi(a.y - r.e[1]) > RO_ALCANCE: return "Fique a até %d blocos da estação" % RO_ALCANCE
	var o = RO_ocupada(r, a)
	return "" if o == null else "Esta área é de outra pessoa" if o.dono != r.dono else "Já há outro robô deste tipo nesta área"
const RO_MARCAS := {
	"area": "Clique com o direito num canto da área. Mire no céu para cancelar", "de": "Clique com o direito em quem fornece: baú ou processador. Mire no céu para cancelar",
	"para": "Clique com o direito em quem recebe: baú, processador, fogueira ou gerador. Mire no céu para cancelar", "bau": "Clique com o direito no baú. Mire no céu para cancelar"}
static func RO_marcar(r: Dictionary, q: String) -> void:
	mira = {"r": r, "q": q, "a": null, "ate": t + 90}
	if J.tela: Tela_.fecharTela()
	Tela_.travar()
	Tela_.recado(RO_MARCAS[q])
# O que fazer com o bloco clicado. Devolve o recado final, ou '' para continuar marcando.
static func _marca(r: Dictionary, a: Dictionary, m: Dictionary) -> String:
	if m.q in ["de", "para"]: return RoTarefas.RO_marcarRec(r, a, m.q)
	if m.q == "area":
		if m.a == null:
			m.a = [a.x, a.y, a.z]
			Som.tom(500, 760, .08, .15)
			Tela_.recado("Agora o canto oposto")
			return ""
		var q := RO_quadro(m.a, [a.x, a.y, a.z])
		var erro := RO_problema(r, q)
		if erro:
			m.a = null
			Som.tom(300, 200, .2, .2, "square")
			Tela_.recado(erro + ". Marque de novo")
			return ""
		r.area = q
		r.falta = []
		r.camada = null
		mostra = {"r": r, "ate": t + 6}
		return "Área marcada: %d × %d" % [q.x1 - q.x0 + 1, q.z1 - q.z0 + 1]
	var b: Dictionary = blocos[a.id]
	if not ehBauK(b.k):
		Tela_.recado("Isso não é um baú")
		return ""
	var k := inteiro(b, a)
	if RO_dist(k[0], k[1], k[2], r.e) > RO_ALCANCE + 8:
		Tela_.recado("Este baú está longe demais da estação")
		return ""
	var ks := chaveDe(k[0], k[1], k[2])
	if not J.cont.has(ks): J.cont[ks] = {"t": "bau", "slots": baunovo(b, k)}
	r.bau = ks
	r._.evita.clear()
	return "Baú escolhido"
# No baú grande, a metade que guarda os itens.
static func inteiro(b: Dictionary, a: Dictionary) -> Array:
	var g = b.get("bauG")
	return [a.x - CAMA[g.d][0], a.y, a.z - CAMA[g.d][1]] if g and g.get("cabeca") else [a.x, a.y, a.z]
static func baunovo(b: Dictionary, k: Array) -> Array:
	if b.get("bauG"):
		var l := []
		l.resize(48)
		return l
	return Itens.saque(J.seed, k[0], k[1], k[2])
static func RO_marcou(a) -> void:
	var m = mira
	if not a:
		mira = null
		Tela_.recado("Marcação cancelada")
		return
	var fim := _marca(m.r, a, m)
	if not fim: return
	mira = null
	m.r.tarefa = null
	m.r._.pensa = 0.0
	J.mudou = true
	Som.efeito("martelo")
	Tela_.recado(fim)
static func RO_naMira():
	var o = Jogador_.olho()
	var f = Jogador_.frente()
	var perto: float = minf(4.6, J.alvo.t + .6 if J.alvo else 9.0) # a folga deixa clicar no robô pousado na estação
	var quem = null
	for r in lista:
		var h = Jogador_.raioCaixa(o, f, [r.p.x - .4, r.p.y, r.p.z - .4, r.p.x + .4, r.p.y + .95, r.p.z + .4])
		if h and h.t < perto:
			perto = h.t
			quem = r
	return quem

# ---------- pulo ----------
# Um quadro do pulo.
static func RO_pular(r: Dictionary, dt: float) -> void:
	var v: Dictionary = r._
	var s: Dictionary = v.salto
	s.t += dt / s.dur
	var k := minf(1, s.t)
	r.p = s.de + (s.ate - s.de) * k + Vector3(0, sin(k * PI) * s.alto, 0)
	r.anda = 0.0
	RO_virar(r, s.ate.x, s.ate.z, dt)
	if randf() < dt * 40: Ar.part(r.p.x + randf_range(-.1, .1), r.p.y, r.p.z + randf_range(-.1, .1), Vector3(.5, 1.6, 2.4), {"v": Vector3(0, -2, 0), "g": 0, "vida": .3, "tam": .09, "brilho": 1.2})
	if k >= 1:
		r.p = s.ate
		v.salto = null
		r.chao = true
	else: r.chao = false
# Pulo a jato, para alcançar o dono ou voltar: evita que ele se perca ou fique preso.
static func RO_saltar(r: Dictionary, ate: Vector3) -> void:
	r._.busca = null
	var d: float = (ate - r.p).length()
	r._.salto = {"de": r.p, "ate": ate, "t": 0.0, "dur": .5 + minf(1.6, d * .05), "alto": 1.6 + minf(6, d * .16)}
	r._.rota = null
	r.bat = maxf(0, r.bat - 1.5)
	var q := RO_som(r.p)
	if q > 0:
		Som.chiado(900, .5, .3 * q, 1, "lowpass")
		Som.tom(140, 520, .35, .14 * q, "sawtooth")

# ---------- ligação com o jogo ----------
static func tick(dt: float) -> void:
	t += dt
	folego = int(140 * maxf(1, dt * 60))
	for r in lista.duplicate(): RO_passo(r, dt)
	RoTarefas.RO_tiros(dt)
	if mira and t > mira.ate: mira = null
	if J.tela and J.tela.t == "robo": RoTela.RO_atualizar()
static func desenhar(tt: float) -> void:
	var dt := RoPoses.trava(tt - tD, 0, .1)
	tD = tt
	for r in lista: RoDesenho.RO_desenhar(r, tt, dt)
	RoDesenho.RO_farol()
	RoDesenho.RO_desenharTiros()
	RoDesenho.RO_desenharMarcas(tt)
static func usar(a, s) -> bool:
	if mira: # um clique, uma marca: segurar o botão não repete
		RO_marcou(a)
		J.golpe = 1.0
		J.usou = 9.0
		return true
	if J.j.get("agacha"): return false
	if Oficina.OF_usar(a, s): return true # terminal ou mesa da oficina numa estação livre
	var it = Itens.itens[s.k] if s else null
	var r = RO_naMira()
	if r == null and a and a.id == ESTACAO: r = RO_em(chaveDe(a.x, a.y, a.z))
	if r:
		if s and s.k == "celula" and s.get("c", 0) >= 1 and r.bat < RO_BAT - 1:
			var q := minf(s.c, RO_BAT - r.bat)
			s.c -= q
			r.bat += q
			J.golpe = 1.0
			J.mudou = true
			Som.tom(300, 900, .25, .25, "triangle")
			Tela_.recado("%s: bateria em %d%%" % [RO_TIPOS[r.t].n, floori(r.bat)])
		else: Tela_.abrirTela("robo", r.k)
		return true
	if a and a.id == ESTACAO:
		if it and it.get("robo"):
			RO_colocar(it.robo, [a.x, a.y, a.z], s)
			Jogador_.gastarMao()
			J.golpe = 1.0
			J.usou = 9.0
		else: Tela_.recado("Estação livre: use um robô nela")
		return true
	if it and it.get("robo"):
		Tela_.recado("Use o robô numa estação de robô")
		return true
	return false
static func tela(tipo, k = null) -> bool:
	if tipo != "robo": return false
	RoTela.RO_tela(k)
	return true
static func aoMudar(x, y, z, era, id) -> void:
	if era == ESTACAO:
		var r = RO_em(chaveDe(x, y, z))
		if r: RO_desfazer(r)
	if mudas.size() and id != B.muda_fruta and id != B.tronco_mar and not blocos[id].get("muda") and not RoTarefas.RO_veu(id): mudas.erase(chaveDe(x, y, z)) # a árvore plantada por robô deixou de ser dele
const SO_AGORA := ["_", "_vis", "anda", "fase", "chao", "dor"]
static func guardar() -> Dictionary:
	return {"v": 1, "robos": lista.map(func(r):
		var c := {}
		for k in r:
			if not k in SO_AGORA: c[k] = r[k].duplicate(true) if r[k] is Dictionary or r[k] is Array else r[k]
		c.p = [r.p.x, r.p.y, r.p.z]
		return c), "mudas": mudas.keys()}
static func limpo(l) -> Array: return (l if l else []).map(func(s): return s if s and Itens.itens.has(s.k) else null)
static func abrir(d) -> void:
	lista = []
	mudas = {}
	tiros = []
	mira = null
	mostra = null
	t = 0.0
	tD = 0.0
	if not d: return
	d = Dados.inteiros(d.duplicate(true))
	for k in d.get("mudas", []): mudas[k] = true
	for r in d.get("robos", []):
		if not RO_TIPOS.has(r.t): continue
		var op: Dictionary = RO_TIPOS[r.t].get("op", {}).duplicate(true)
		op.merge(r.get("op", {}), true)
		r.merge({"p": Vector3(r.p[0], r.p[1], r.p[2]), "slots": limpo(r.get("slots")), "cel": limpo(r.get("cel")), "op": op, "tarefa": r.tarefa if r.get("tarefa") and RO_ACOES.has(r.tarefa.a) else null, "falta": r.get("falta", []).map(func(q): return q if q.size() > 3 and q[3] else q + ["muda_fruta"]), "bat": float(r.bat), "yaw": float(r.get("yaw", 0))}, true) # toco de antes das espécies
		for k in ["area", "bau", "de", "para"]:
			if not r.has(k): r[k] = null
		lista.append(RO_vivo(r))
