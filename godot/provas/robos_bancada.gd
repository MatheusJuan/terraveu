class_name RobosBancada
# A mesa de provas dos robôs: um mundo pequeno, feito na hora, com os ajudantes de mesmo nome dos de teste-robos.mjs. Posições relativas ao centro da mesa.
const Y := 70
const X0 := 8
const Z0 := 8
static var falhas := 0
static var feitas := 0
static var forno := 0.0
static var fez := {} # tarefas que chegaram ao fim, por ação
const CALADAS := ["Ar.", "Som.", "Tela_.", "Corpo_."] # desenho, som e aviso que ainda não chegaram não mudam a conta
# Roda as partes pedidas depois de "--", ou todas, com a página do jogo montada, e sai com 1 se alguma falhou.
static func roda(prova: SceneTree, partes: Array) -> void: _roda.call_deferred(prova, partes)
static func _roda(prova: SceneTree, partes: Array) -> void:
	Blocos.carregar()
	Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json")) # a cor média de cada bloco, para as lascas
	var no := Node.new()
	prova.root.add_child(no)
	Tela_.monta(no)
	Som.no = null # mudo: onda ainda sendo calculada em outra linha derruba o Godot ao fechar
	Tela_.pagina.parado = true
	Tela_.pagina.set_anchors_preset(Control.PRESET_TOP_LEFT)
	Tela_.pagina.size = Vector2(1280, 720)
	EnsaioPor.liga()
	Robos.liga()
	Oficina.liga()
	Vida.carregar()
	var so := OS.get_cmdline_user_args()
	for p in so if so else partes:
		var t := Time.get_ticks_msec()
		prova.call(p)
		print("-- %s: %.1f s" % [p, (Time.get_ticks_msec() - t) / 1000.0])
	var faz_falta := Falta.vistas.keys().filter(func(n): return not CALADAS.any(func(q): return n.begins_with(q)))
	if faz_falta: print("PARCIAL, com função de outra frente ainda vazia: ", ", ".join(faz_falta))
	print("robôs: %d provas, %d falhas" % [feitas, falhas])
	J.g = null
	Fecho.soltar() # Callable vivo em static derruba o Godot ao fechar
	prova.quit(1 if falhas else 0)
class Gerador: # o robô só pergunta ao gerador a altura do terreno
	var h := Y
	func coluna(_x, _z) -> Dictionary: return {"h": h, "bio": 0}
	func estruturasPerto(_x, _z) -> Array: return []
	func minasPerto(_x, _z) -> Array: return []
	func cavernasPerto(_x, _z) -> Array: return []
	func tocaDaRegiao(_x, _z): return null
	func sumidouro(_x = 0, _z = 0): return null

static func confere(nome: String, ok, info = null) -> void:
	feitas += 1
	if ok: return print("ok     ", nome)
	falhas += 1
	print("FALHOU ", nome, " ", str(info).left(900))
static func B(k) -> int: return Robos.B[k] if k is String else k
static func por(x: int, y: int, z: int, k) -> void: Blocar.por(X0 + x, Y + y, Z0 + z, B(k), false)
static func pega(x: int, y: int, z: int) -> String: return Robos.blocos[J.m.pegar(X0 + x, Y + y, Z0 + z)].k
static func natural(x: int, y: int, z: int, k) -> void: # sem registro de edição: como se a geração tivesse posto
	var c = J.m.chunk((X0 + x) >> 4, (Z0 + z) >> 4)
	var i := (X0 + x) & 15 | ((Z0 + z) & 15) << 4 | (Y + y) << 8
	c.b[i] = B(k)
	c.topo = maxi(c.topo, Y + y)
	J.ed.get(Construir.chave((X0 + x) >> 4, (Z0 + z) >> 4), {}).erase(i)
static func chave(x: int, z: int, y := 0) -> String: return "%d,%d,%d" % [X0 + x, Y + y, Z0 + z]
static func limpa() -> void:
	if J.tela: Tela_.fecharTela()
	var b := PackedByteArray()
	b.resize(36864)
	for i in 256:
		b[i | (Y - 1) << 8] = Robos.B.relva
		b[i | (Y - 2) << 8] = Robos.B.rocha
	J.m = Mundo.new()
	for cx in range(-2, 4):
		for cz in range(-2, 4): entra(cx, cz, b.duplicate())
	J.g = Gerador.new()
	for k in ["mobs", "solto", "proj", "quedas", "raios", "rebanho"]: Salvar._J.set(k, [])
	for k in ["cont", "ed", "cresce", "solo", "plantas", "mapa", "tecla", "fluxo", "fluxoLava", "frentes"]: Salvar._J.set(k, {})
	for k in ["alvo", "alvoMob", "tela", "dorme", "bau", "tiro", "comendo", "pesca", "cursor", "minera"]: Salvar._J.set(k, null)
	J.clima = {"chove": false, "i": 0, "t": 9e9}
	J.seed = 2024
	J.t = .2
	J.R.merge({"noite": 0.0, "dia": 1.0}, true)
	J.dif = 1
	J.criativo = false
	J.voa = false
	J.usou = 0.0
	J.golpe = 0.0
	J.rato = [false, false, false]
	J.estado = "jogo"
	J.pronto = true
	J.j = Base.novoJogador([X0 + 12.5, Y + .01, Z0 + 12.5])
	J.j.inv.fill(null)
	J.j.inv[0] = Itens.novo("multi")
	J.j.fab = 3
	fez = {}
	Robos.abrir(null)
	Oficina.abrir(null)
static func entra(cx: int, cz: int, b: PackedByteArray) -> void:
	if J.m.has_method("entrar"): return J.m.entrar(cx, cz, b, Y)
	var c := Mundo.Chunk.new()
	c.cx = cx
	c.cz = cz
	c.topo = Y
	c.b = b
	for k in 3:
		var l := PackedByteArray()
		l.resize(36864)
		c.l.append(l)
	J.m.c[Vector2i(cx, cz)] = c
static func bau(x: int, z: int, l := [], n := 24) -> Array:
	por(x, 0, z, "bau")
	var s := []
	s.resize(n)
	for i in l.size(): s[i] = Itens.novo(l[i][0], l[i][1])
	J.cont[chave(x, z)] = {"t": "bau", "slots": s}
	return s
static func area(a: int, b := -1, c := 99, d := 99) -> Dictionary: # area(2): de -2 a 2; ou x0, x1, z0, z1
	return {"x0": X0 - a, "x1": X0 + a, "z0": Z0 - a, "z1": Z0 + a, "y": Y} if c == 99 else {"x0": X0 + a, "x1": X0 + b, "z0": Z0 + c, "z1": Z0 + d, "y": Y}
static func robo(t: String, x: int, z: int, o := {}) -> Dictionary:
	por(x, 0, z, "robo_estacao")
	var q := {"bat": 100.0}
	for k in o:
		if not k in ["bauEm", "semArea"]: q[k] = o[k]
	var r := Robos.RO_criar(t, [X0 + x, Y, Z0 + z], q)
	if Robos.RO_TIPOS[t].get("precisaArea") and r.area == null and not o.get("semArea"): r.area = area(4)
	if o.has("bauEm"): r.bau = chave(o.bauEm[0], o.bauEm[1])
	return r
static func horta(n: int, k = "grao3", umida := true) -> void:
	var i := 0
	for x in range(-4, 5):
		for z in range(-4, 5):
			if i >= n: return
			i += 1
			por(x, -1, z, "arada_umida" if umida else "arada")
			if umida: J.solo[chave(x, z, -1)] = 9e9
			if k: por(x, 0, z, k)
static func fonte(x: int, z: int, en := 200.0) -> Dictionary:
	por(x, 0, z, "ger_carvite")
	var g := Itens.novoGerador()
	g.en = en
	J.cont[chave(x, z)] = g
	return g
static func conta(k: String, listas: Array) -> int:
	var n := 0
	for l in listas:
		for s in l:
			if s and (s.k == k or Itens.itens[s.k].get("base") == k): n += s.n
	return n
static func soltos() -> Array: return J.solto.map(func(o): return o.s)
static func quantos(nomes: Array) -> int: # blocos com esses nomes no mundo inteiro
	var n := 0
	for k in nomes:
		for c in J.m.c.values(): n += c.b.count(B(k))
	return n
static func foto() -> Dictionary:
	var f := {}
	for k in J.m.c: f[k] = J.m.c[k].b.duplicate()
	return f
static func mudou(f: Dictionary, vale: Callable) -> Array: # [x, y, z, era, é], só do que vale(x, y, z, era) aceita
	var l := []
	for k in f:
		var a: PackedInt32Array = f[k]
		var b: PackedInt32Array = J.m.c[k].b
		if a == b: continue
		for i in 36864:
			if a[i] != b[i]:
				var p := [k.x * 16 + (i & 15) - X0, (i >> 8) - Y, k.y * 16 + (i >> 4 & 15) - Z0]
				if vale.call(p[0], p[1], p[2], Robos.blocos[a[i]].k): l.append(p + [Robos.blocos[a[i]].k, Robos.blocos[b[i]].k])
	return l
static func passo(dt: float) -> void:
	J.usou = maxf(0, J.usou - dt)
	if J.tecla: Jogador_.jogador(dt)
	if J.mobs: Vida.mobs(dt)
	if J.quedas: Construir.quedas(dt)
	if J.solto: Jogador_.soltos(dt)
	if J.solo or J.cresce: Fazenda.plantio(dt)
	if J.mobs: Laco.tente(Oficios, "criacao", [dt])
	var eram := Robos.lista.map(func(r): return r.tarefa)
	var l := Robos.lista.duplicate()
	Robos.tick(dt)
	for i in l.size():
		var f = eram[i]
		if f and f.get("f") and not is_same(l[i].tarefa, f) and f.get("t", 0) >= f.get("dur", Robos.RO_ACOES[f.a].get("dur", 0)): fez[f.a] = fez.get(f.a, 0) + 1
	Oficina.OF_tique(dt)
	forno += dt
	if forno > .25:
		Receitas.maquinas(forno)
		forno = 0.0
# Anda tantos segundos, ou até a condição valer: devolve o instante, ou -1 se não valeu.
static func anda(seg: float, ate = null, dt := .05) -> float:
	var t := 0.0
	while t < seg:
		passo(dt)
		t += dt
		if ate != null and ate.call(): return t
	return -1.0 if ate != null else seg
static func livre(r: Dictionary) -> Dictionary: return {"t": r.t, "est": r.est, "bat": snappedf(r.bat, .1), "p": r.p, "e": r.e, "tarefa": r.tarefa.duplicate(true) if r.tarefa else null, "slots": r.slots.filter(func(s): return s != null).map(func(s): return "%s:%d" % [s.k, s.n]), "solto": soltos()}
# Guarda e abre as frentes e os baús passando por texto, como o arquivo do mundo. Devolve o robô de volta.
static func reabre():
	Frentes.guardar()
	var d = JSON.parse_string(JSON.stringify(Salvar.plano({"f": J.frentes, "c": J.cont})))
	J.cont = Dados.inteiros(d.c)
	J.frentes = d.f
	Frentes.abrir()
	return Robos.lista[0] if Robos.lista else null
static func baude(x: int, z: int) -> Array: return J.cont[chave(x, z)].slots
# Mesmos campos e valores, com folga no número quebrado: o texto arredonda o último algarismo.
static func igual(a, b) -> bool:
	if (a is int or a is float) and (b is int or b is float): return absf(a - b) < 1e-4
	if a is Dictionary and b is Dictionary: return a.size() == b.size() and a.keys().all(func(k): return b.has(k) and igual(a[k], b[k]))
	if a is Array and b is Array: return a.size() == b.size() and range(a.size()).all(func(i): return igual(a[i], b[i]))
	if a is Vector3 and b is Vector3: return a.distance_to(b) < 1e-4
	return typeof(a) == typeof(b) and a == b
# ---------- a mão do jogador ----------
static func eu(x: float, z: float) -> void:
	J.j.p = Vector3(X0 + x + .5, Y + .01, Z0 + z + .5)
	J.j.v = Vector3.ZERO
static func mira(x: float, y: float, z: float) -> void:
	var d: Vector3 = Vector3(X0 + x + .5, Y + y, Z0 + z + .5) - J.j.p - Vector3(0, 1.6, 0)
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = atan2(d.y, Vector2(d.x, d.z).length())
	J.alvo = Jogador_.mirar(Jogador_.olho(), Jogador_.frente(), 5)
	J.usou = 0.0
static func usa(x: float, y: float, z: float) -> void:
	mira(x, y, z)
	Jogador_.usar()
	passo(.001)
static func naMao(k = null, n := 1) -> void:
	J.j.inv[1] = Itens.novo(k, n) if k else null
	J.j.sel = 1 if k else 0
static func da(l: Array) -> void: # [[item, quantos], ...] na mochila
	for q in l: Itens.guardar(J.j.inv, Itens.novo(q[0], q[1]))
static func noite() -> void:
	J.t = .7
	J.R.merge({"noite": 1.0, "dia": 0.0}, true)
static func bicho(t: String, x: float, z: float, o := {}) -> Dictionary:
	var m := Vida.criarMob(t, Vector3(X0 + x + .5, Y + .05, Z0 + z + .5))
	m.merge(o, true)
	return m
static func so(tipos: Array) -> void: # tira os bichos que o mundo pôs e mantém o jogador vivo
	J.mobs = J.mobs.filter(func(m): return m.t in tipos)
	J.j.vida = 20
# Tira da memória os pedaços de mundo que quem(cx, cz) escolher, como quando o jogador vai embora. Devolve o que volta() precisa.
static func descarrega(quem: Callable) -> Dictionary:
	var g := {}
	for k in J.m.c.keys():
		if quem.call(k.x, k.y): g[k] = J.m.c[k]
	for k in g: J.m.tirar(k)
	return g
static func volta(g: Dictionary) -> void:
	for k in g: J.m.c[k] = g[k]
static func retrato(r: Dictionary) -> String: return JSON.stringify([r.slots, baude(int(r.bau.split(",")[0]) - X0, int(r.bau.split(",")[2]) - Z0) if r.bau else null, r.area, r.bau, snappedf(r.bat, .001), [r.p.x, r.p.y, r.p.z], J.solto.size()])
