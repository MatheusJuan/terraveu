extends SceneTree
# Abre um mundo novo pela cena da alfa e corre 200 blocos, com a simulação ligada: quanto custa cada chunk, e se algum quadro engasga.
#   vez.mjs tela "node godot/ar/abre.mjs provas/mundo_corrida.gd --teste [semente]"      Os tempos só valem com a máquina quieta; a divisão entre terreno e resto, sempre.
var alfa: Control

func _init() -> void: _roda.call_deferred()

static func _p(l: Array, q: float) -> float:
	var o := l.duplicate()
	o.sort()
	return o[mini(o.size() - 1, int(o.size() * q))]

func _roda() -> void:
	var semente := "4242"
	var folga := 0
	for a in OS.get_cmdline_user_args():
		if a.is_valid_int(): semente = a
		elif a.begins_with("--folga="): folga = int(a.trim_prefix("--folga=")) # µs por quadro para receber chunks: para comparar
	Salvar.pasta = "user://prova-corrida"
	alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	for i in 30: await process_frame # menu no ar, shaders do menu prontos
	var ini := Time.get_ticks_msec()
	Salvar.criarMundo("Corrida", semente, 1)
	while not J.pronto and Time.get_ticks_msec() - ini < 60000: await process_frame
	var m: Dictionary = alfa.terreno.medidas
	if folga: alfa.terreno.folga = folga
	print("folga por quadro: %d µs" % alfa.terreno.folga)
	print("abrir: %d ms até jogar; %d chunks gerados, %d malhas" % [Time.get_ticks_msec() - ini, m.lidos, m.malhados])
	_custo(m)
	J.estado = "jogo"
	alfa.set_process(false) # o mesmo quadro da cena, com o relógio em cada parte
	for i in 60: await _quadro(1 / 60.0)
	for k in m: m[k] = 0
	_vigia()
	var de: Vector3 = J.j.p
	var l := []
	var x := 0.0
	var antes := Time.get_ticks_usec()
	while x < 200:
		var dt := minf(.1, l[-1].ms / 1000.0 if l else 1 / 60.0)
		x += 6.1 * dt # a velocidade de correr do jogador
		J.j.p = Vector3(de.x + x, J.g.coluna(floori(de.x + x), floori(de.z)).h + 1.01, de.z)
		J.j.v = Vector3.ZERO
		J.j.pico = J.j.p.y
		J.j.vida = 20.0
		J.j.yaw = -PI / 2
		var r := await _quadro(dt)
		var agora := Time.get_ticks_usec()
		r.ms = (agora - antes) / 1000.0
		antes = agora
		l.append(r)
		r.de = _gastos.duplicate()
		r.vez = ["ver", "povo", "forno", "salva", "hud"].filter(func(k): return Laco._r[k] == 0) + (["missoes"] if J.relMissao == .5 else [])
		_gastos.clear()
	var ms := l.map(func(r): return r.ms)
	print("correr 200 blocos: %d quadros, mediana %.1f ms, P95 %.1f, P99 %.1f, pior %.1f; acima de 50 ms: %d" % [l.size(), _p(ms, .5), _p(ms, .95), _p(ms, .99), ms.max(), ms.filter(func(v): return v > 50).size()])
	var te := l.map(func(r): return r.terreno)
	print("  terreno no quadro: mediana %.2f ms, P99 %.1f, pior %.1f;  laço: mediana %.1f, pior %.1f" % [_p(te, .5), _p(te, .99), te.max(), _p(l.map(func(r): return r.laco), .5), l.map(func(r): return r.laco).max()])
	_custo(m)
	l.sort_custom(func(a, b): return a.ms > b.ms)
	print("  relógios do laço logo depois dos seis piores (0 = acabou de rodar): ", l.slice(0, 6).map(func(r): return r.vez))
	for r in l.slice(0, 6): print("  quadro de %.1f ms: laço %.1f, terreno %.1f, resto (desenho e placa) %.1f" % [r.ms, r.laco, r.terreno, r.ms - r.laco - r.terreno])
	print("quem pesa nos quadros acima de 50 ms (soma e pior, em ms):")
	var soma := {}
	for r in l:
		if r.ms <= 50: continue
		for k in r.de:
			if not soma.has(k): soma[k] = [0.0, 0.0]
			soma[k] = [soma[k][0] + r.de[k], maxf(soma[k][1], r.de[k])]
	var ks := soma.keys()
	ks.sort_custom(func(a, b): return soma[a][0] > soma[b][0])
	for k in ks.slice(0, 6): print("  %s: %.0f, %.1f" % [k, soma[k][0], soma[k][1]])
	print("o que o laço chama direto, vinte vezes cada, aqui parado (média e pior, em ms):")
	for q in [["Vida", "povoar"], ["Vida", "mobs", [.016]], ["Tela_", "observar"], ["Tela_", "mapear"], ["Tela_", "minimapa"], ["Tela_", "hud"], ["Tela_", "bussola"], ["Tela_", "perigo"], ["Ar", "arBiomas"], ["Ar", "arTempo"], ["Ar", "arAmbiente"], ["Ar", "fogos", [.016]], ["Oficios", "clima", [.016]], ["Oficios", "peixes", [.016]], ["Oficios", "criacao", [.016]], ["Oficios", "missoes"], ["Fazenda", "missoesPlantio"], ["Fazenda", "plantio", [.016]], ["Mercado", "lembrarPostos"], ["Corpo_", "desenharPecas", [.016]]]:
		var c: Script = load(ProjectSettings.get_global_class_list().filter(func(g): return g["class"] == q[0])[0].path)
		if not c.has_method(q[1]): continue
		var g := []
		for i in 20:
			var a := Time.get_ticks_usec()
			c.callv(q[1], q[2] if q.size() > 2 else [])
			g.append((Time.get_ticks_usec() - a) / 1000.0)
		if g.max() > 3: print("  %s.%s: %.1f, %.1f" % [q[0], q[1], g.reduce(func(a, b): return a + b) / 20, g.max()])
	J.id = null
	Frentes.lista.clear()
	alfa.sair()

# Põe um relógio em cada função que as frentes registraram.
var _gastos := {}
func _vigia() -> void:
	for f in Frentes.lista:
		for g in ["tick", "desenhar"]:
			if not f.has(g): continue
			var velho: Callable = f[g]
			var nome := "%s.%s" % [f.nome, g]
			f[g] = func(x):
				var a := Time.get_ticks_usec()
				velho.call(x)
				_gastos[nome] = _gastos.get(nome, 0.0) + (Time.get_ticks_usec() - a) / 1000.0

func _custo(m: Dictionary) -> void: print("  por chunk: gerar %.1f ms e malhar %.1f ms fora do quadro, acender %.2f ms no quadro; %d chunks" % [m.ler / maxi(1, m.lidos), m.malhar / maxi(1, m.malhados), m.acender / maxi(1, m.lidos), m.lidos])

func _quadro(dt: float) -> Dictionary:
	var a := Time.get_ticks_usec()
	Laco.quadro(dt)
	var b := Time.get_ticks_usec()
	alfa.terreno.atualizar(alfa.tela.camera.global_position)
	var c := Time.get_ticks_usec()
	await process_frame
	return {"laco": (b - a) / 1000.0, "terreno": (c - b) / 1000.0}
