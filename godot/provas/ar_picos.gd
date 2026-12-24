extends SceneTree
# De quem é o engasgo: mede cada chamada do laço por 6 segundos, parado no mundo, e mostra as mais lentas.   node godot/ferramentas/vez.mjs leve provas/ar_picos.gd -- --direto --teste
func _init() -> void: _roda.call_deferred()
func _roda() -> void:
	var alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	for i in 3000:
		await process_frame
		if J.pronto and J.estado == "jogo" and alfa.terreno and alfa.terreno.cheio: break
	alfa.set_process(false)
	J.clima = {"chove": true, "i": 1.0, "n": 3, "t": 1e9, "tipo": "chuva", "fixo": true}
	J.criativo = true
	var dt := 1 / 60.0
	var tempos := {}
	var mede := func(nome: String, f: Callable) -> void:
		var t := Time.get_ticks_usec()
		f.call()
		var ms := (Time.get_ticks_usec() - t) / 1000.0
		var q: Array = tempos.get_or_add(nome, [0.0, 0.0, 0])
		q[0] += ms
		q[1] = maxf(q[1], ms)
		q[2] += 1
	for i in 360:
		Laco.tempo += dt
		mede.call("simular", Laco.simular.bind(dt))
		mede.call("Corpo_.camera", Corpo_.camera.bind(dt))
		for n in ["fumaca", "arBiomas", "arTempo", "arAmbiente"]: mede.call("Ar." + n, Callable(Ar, n))
		for f in Frentes.lista: if f.has("desenhar"): mede.call("desenhar " + f.nome, f.desenhar.bind(Laco.tempo))
		mede.call("Corpo_.desenharPecas", Corpo_.desenharPecas.bind(dt))
		mede.call("Desenho.fim_do_quadro", Desenho.fim_do_quadro)
		mede.call("Ar.fecha", Ar.fecha.bind(dt))
		for n in ["bussola", "perigo", "minimapa", "hud", "observar", "mapear"]: if (Tela_ as Script).has_method(n): mede.call("Tela_." + n, Callable(Tela_, n))
		mede.call("terreno", alfa.terreno.atualizar.bind(J.j.p))
		if i % 30 == 0: await process_frame
	var l := tempos.keys()
	l.sort_custom(func(a, b): return tempos[a][1] > tempos[b][1])
	for n in l.slice(0, 12): print("pico %-24s pior %6.1f ms, média %.2f ms" % [n, tempos[n][1], tempos[n][0] / tempos[n][2]])
	alfa.queue_free()
	await process_frame
	await process_frame
	Fecho.soltar()
	quit()
