extends SceneTree
# As criaturas na alfa de verdade: cada uma viva ao lado do jogador, ferida e morta; depois, o mundo povoando sozinho de dia e de noite.
#   node godot/ferramentas/vez.mjs leve provas/vida_alfa.gd
var ruins := 0
func confere(q: String, certo: bool, extra = "") -> void:
	print("ok     " if certo else "FALHOU ", q, " ", extra)
	if not certo: ruins += 1
func passa(seg: float) -> void:
	for i in int(seg * 30):
		Laco.simular(1 / 30.0)
		Laco.tempo += 1 / 30.0
		for f in Frentes.lista:
			if f.has("desenhar"): f.desenhar.call(Laco.tempo)
		if i % 15 == 0: await process_frame
func _initialize() -> void:
	Salvar.pasta = "user://prova-vida"
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	cena.op = {}
	root.add_child(cena)
	await process_frame
	Salvar.criarMundo("Vida", "100", 1)
	for i in 1800:
		if J.pronto: break
		await process_frame
	confere("o mundo abre", J.pronto, "em %s" % J.j.p)
	J.estado = "jogo"
	cena.set_process(false)
	var casa: Vector3 = J.j.p
	var lentos := {}
	var presos := []
	for k in Vida.MOB:
		var D: Dictionary = Vida.MOB[k]
		if D.get("chefe"): continue
		J.mobs = []
		J.j.p = casa
		J.j.v = Vector3.ZERO
		J.j.vida = 20.0
		J.t = .25
		var m := Vida.criarMob(k, casa + Vector3(3, 1, 0))
		if k in ["vigia", "arauto"]: presos.append(m)
		var ini := Time.get_ticks_usec()
		await passa(1.5)
		lentos[k] = (Time.get_ticks_usec() - ini) / 45000.0
		var andou: bool = m.p.is_finite() and m.v.is_finite()
		var desenho: bool = m.has("boneco") or not Boneco.existe(k) or D.get("desenha", false) or not Vida.vive(m)
		var itens: int = J.solto.size()
		for i in 14:
			if Vida.vive(m): Vida.ferirMob(m, 999, 0, 0)
		confere(k, andou and desenho and not Vida.vive(m), "%.2f ms por passo, %d itens%s" % [lentos[k], J.solto.size() - itens, "" if desenho else ", sem boneco"])
		J.solto = []
	J.mobs = []
	for hora in [.25, .72]:
		J.t = hora
		J.j.vida = 20.0
		J.mobs = []
		var ini := Time.get_ticks_usec()
		for v in 60:
			J.t = hora
			J.j.vida = 20.0
			Vida.povoar()
			VidaBiomas.BI_nascer()
		var ms := (Time.get_ticks_usec() - ini) / 60000.0
		await passa(3)
		var ha := {}
		for m in J.mobs: ha[m.t] = ha.get(m.t, 0) + 1
		confere("povoa %s" % ("de dia" if hora < .5 else "à noite"), J.mobs.size() > 3, "%s, %.2f ms por povoar" % [ha, ms])
	Vida.desata()
	confere("quem saiu do mundo é desatado", presos.size() == 2 and presos.all(func(m): return not (m.has("mg") or m.has("fios"))) and Vida._nascidas.size() == J.mobs.size())
	print("alfa: ", "tudo certo" if not ruins else "%d com falha" % ruins, "; faltas: ", ", ".join(Falta.vistas.keys()))
	Frentes.lista.clear()
	Vida.solta()
	J.mobs = []
	quit(1 if ruins else 0)
