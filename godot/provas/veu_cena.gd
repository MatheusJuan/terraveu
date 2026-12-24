extends "res://provas/alfa_tudo.gd"
# Os chefes pela cena principal, no lugar de cada um: andar até o ninho, tocar o sino com a mão, lutar, salvar no meio e reabrir.
#   node godot/ferramentas/vez.mjs leve provas/veu_cena.gd -- toca | sino | fronteira
func roda() -> void:
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await quadros_livres(5)
	Salvar.criarMundo("Chefes", "7" if "fronteira" in OS.get_cmdline_user_args() else "100", 1)
	await _pronto()
	fecha("mundo novo", "semente %s" % J.seed)
	for p in OS.get_cmdline_user_args(): await call(p)
	print("chefes pela cena: ", "tudo certo" if not ruins else "%d partes com erro" % ruins)
	J.id = null
	cena.queue_free()
	await process_frame
	quit(1 if ruins else 0)

# Sem janela os quadros são curtos: o que depende de tempo conta segundos de jogo.
func segundos(n: float, cada := Callable()) -> void:
	var fim := Laco.tempo + n
	var i := 0
	while Laco.tempo < fim and i < 20000:
		await quadros(1, func(_k): if cada.is_valid(): cada.call(i))
		i += 1
func confere(o_que: String, certo: bool, extra = "") -> void:
	if not certo: ouvido.erros["conferência: " + o_que] = 1
	fecha(o_que, extra)
func _pronto() -> void:
	for i in 1500:
		if J.pronto: break
		await process_frame
	J.estado = "jogo"
	J.R.noite = 1.0
# Leva o jogador e espera o terreno em volta chegar.
func _leva(p: Vector3) -> void:
	var c := Vector2i(floori(p.x) >> 4, floori(p.z) >> 4)
	for i in 2400:
		J.j.p = p
		J.j.v = Vector3.ZERO
		J.j.pico = p.y
		J.j.vida = 20.0
		await process_frame
		var falta := false
		for a in range(-3, 4):
			for b in range(-3, 4):
				if not J.m.chunk(c.x + a, c.y + b): falta = true
		if not falta and i > 20: break
	J.estado = "jogo"
func _perto_da_origem(l: Array) -> Dictionary:
	l.sort_custom(func(a, b): return Vector2(a.x, a.z).length() < Vector2(b.x, b.z).length())
	return l[0]
# Luta n segundos, parado no lugar em volta de p e batendo; devolve os estados por onde o chefe passou.
func _luta(p: Vector3, n: float, dano: float) -> Dictionary:
	var estados := {}
	var bate := [0.0]
	await segundos(n, func(_i):
		J.j.p = Vector3(p.x + 3 * sin(Laco.tempo), maxf(J.j.p.y, p.y), p.z + 3 * cos(Laco.tempo))
		if Chefes.CH.m != null and Chefes.CH.m.get("ch"):
			estados[Chefes.CH.m.ch.estado] = true
			if Laco.tempo > bate[0]:
				bate[0] = Laco.tempo + .5
				Vida.ferirMob(Chefes.CH.m, dano, 0.0, 0.0))
	return estados
# Salva no meio, reabre o mundo e confere que a luta volta com a mesma vida.
func _reabre(t: String, onde: Vector3) -> void:
	var vida: float = Chefes.CH.m.vida
	var id = J.id
	Salvar.salvar()
	Salvar.carregar(id)
	J.pronto = false if J.m.chunk(floori(onde.x) >> 4, floori(onde.z) >> 4) == null else J.pronto
	await _pronto()
	await _leva(onde)
	confere(t + ": ao reabrir, a luta espera", Chefes.CH.retoma != null or Chefes.CH.m != null)
	await segundos(5, func(_i): J.j.p = onde)
	var m = Chefes.CH.m
	confere(t + ": salvar no meio e reabrir", m != null and m.t == t and absf(m.vida - vida) < 30, "vida %.0f antes, %s depois" % [vida, "%.0f" % m.vida if m != null else "nenhum chefe"])

func toca() -> void:
	var t := _perto_da_origem(J.g.tocasPerto(0, 0, 4))
	var em := func(u: float) -> Vector3: return Vector3(t.x + .5 + u * t.dx, t.y + .05, t.z + .5 + u * t.dz)
	await _leva(em.call(12.0))
	J.R.noite = 1.0
	await segundos(3, func(_i): J.j.p = em.call(12.0))
	confere("toca: o Urso dorme no ninho", Chefes.CH.vigia.toca != null and Chefes.CH.vigia.dorme and Chefes.CH.m == null, "a %d blocos da origem" % Vector2(t.x, t.z).length())
	await quadros(160, func(i): J.j.p = em.call(12.0 - i * .1 if i < 130 else -1.0))
	confere("toca: acorda com passos a nove blocos", Chefes.CH.m != null and Chefes.CH.m.t == "urso")
	if Chefes.CH.m == null: return
	var e := await _luta(em.call(2.0), 14, 5.0)
	confere("toca: luta", e.size() >= 4, "%s; vida %.0f" % [" ".join(e.keys()), Chefes.CH.m.vida if Chefes.CH.m != null else 0.0])
	if Chefes.CH.m != null: await _reabre("urso", em.call(2.0))
# O sino da semente 7 fica na divisa das Dunas: a leste dele o chão é de fronteira, de onde o Sandworm não saía até a 1.57.
func fronteira() -> void: await sino(14.0)
func sino(leste := -14.0) -> void:
	var s := _perto_da_origem(J.g.sinosPerto(0, 0, 6))
	var p := Vector3(s.x + .5, s.h + 1.02, s.z + 2.2)
	await _leva(p)
	J.j.yaw = 0.0
	J.j.pit = 0.0
	J.j.inv[J.j.sel] = null
	for k in 3:
		await quadros(40, func(_i): J.j.p = p)
		if k == 0: confere("sino: está na mira", J.alvo != null and J.alvo and J.alvo.id == Blocos.num.sino_areia)
		J.usou = 0.0
		Jogador_.usar()
	await quadros(2)
	confere("sino: três toques com a mão acordam o Sandworm", Chefes.CH.m != null and Chefes.CH.m.t == "sandworm")
	if Chefes.CH.m == null: return
	var fora := Vector3(s.x + leste, 0, s.z - 14 if leste < 0 else s.z)
	fora.y = J.g.coluna(floori(fora.x), floori(fora.z)).h + 1.02
	if leste > 0: confere("sino: o jogador luta em chão de fronteira", Blocos.lista[J.m.pegar(floori(fora.x), floori(fora.y) - 1, floori(fora.z))].k.begins_with("mix"), Blocos.lista[J.m.pegar(floori(fora.x), floori(fora.y) - 1, floori(fora.z))].k)
	var e := await _luta(fora, 16, 8.0)
	confere("sino: luta", e.has("golpe"), "%s; vida %.0f; areia no ar %.2f" % [" ".join(e.keys()), Chefes.CH.m.vida if Chefes.CH.m != null else 0.0, J.chefeAreia])
	if Chefes.CH.m != null: await _reabre("sandworm", fora)
