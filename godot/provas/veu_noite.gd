extends "res://provas/alfa_tudo.gd"
# A noite de godot/ferramentas/veu-noite.mjs pela cena principal: o mundo povoa sozinho, do pôr ao nascer do sol.   node godot/ferramentas/vez.mjs leve provas/veu_noite.gd -- <dificuldade 1|2> <sorteio>
const DT := 1.0 / 30
func roda() -> void:
	var a := OS.get_cmdline_user_args()
	var dif := int(a[0])
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await quadros_livres(5)
	Salvar.criarMundo("Noite", "100", dif)
	for i in 1800:
		if J.pronto: break
		await process_frame
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/noite_%d_%d.json" % [dif, int(a[1])]))
	casa = Vector3(g.casa[0], g.casa[1], g.casa[2])
	for i in 600: # o terreno em volta da casa do gabarito, a cinco chunks
		J.j.p = casa
		await process_frame
		if i > 30 and range(-4, 5).all(func(q): return range(-4, 5).all(func(w): return J.m.chunk((floori(casa.x) >> 4) + q, (floori(casa.z) >> 4) + w) != null)): break
	cena.set_process(false)
	for k in 12:
		var x := floori(casa.x + cos(k * PI / 6) * 27)
		var z := floori(casa.z + sin(k * PI / 6) * 27)
		var y := 130
		while y > 1 and not Blocos.SOLIDO[J.m.pegar(x, y - 1, z)]: y -= 1
		Blocar.por(x, y, z, Blocos.num.lanterna)
	seed(int(a[1]))
	var nasc := {}
	var maior := 0
	var tocha := 0
	var perto_ := 0
	var n := 0
	J.t = .5
	J.dia = 1
	J.mobs = []
	for i in 12600:
		var sol := sin(J.t * TAU) / sqrt(1 + .32 * .32)
		J.R.dia = smoothstep(-.04, .34, sol)
		J.R.noite = 1 - smoothstep(-.16, .06, sol)
		J.j.p = casa
		J.j.v = Vector3.ZERO
		J.j.vida = 20.0
		J.j.fome = 20.0
		J.estado = "jogo"
		J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
		Laco.tempo += DT
		Laco.simular(DT)
		var maus := 0
		for m in J.mobs:
			if not m.d.get("mau") or m.get("parte"): continue
			maus += 1
			if m.has("_visto"): continue
			m._visto = true
			n += 1
			nasc[m.t] = nasc.get(m.t, 0) + 1
			if J.m.luz(floori(m.p.x), floori(m.p.y), floori(m.p.z), 1) > 3: tocha += 1
			if (m.p - casa).length() < 13: perto_ += 1
		maior = maxi(maior, maus)
		if i % 900 == 899: J.mobs = J.mobs.filter(func(m): return not m.d.get("mau"))
		if i % 300 == 0: await process_frame
	fecha("noite", "")
	print("noite ", JSON.stringify({"dif": dif, "sorteio": int(a[1]), "nasceram": n, "nasc": nasc, "maior": maior, "tocha": tocha, "perto": perto_}))
	J.id = null
	cena.queue_free()
	await process_frame
	quit(1 if ruins else 0)
