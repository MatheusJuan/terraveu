extends "res://provas/ar_lado.gd"
# Quanto o ar pesa na CPU, parte por parte, num temporal na campina e andando 6 blocos por segundo.  node godot/ferramentas/vez.mjs leve provas/ar_custo.gd
func _roda() -> void:
	root.add_child(tela)
	await _abre_mundo()
	var i: Array = Regiao.info.inicio
	var p := Vector3(i[0], i[1] + 1.6, i[2])
	tela.camera.position = p
	J.j = {"p": p, "fogueiras": []}
	J.clima = {"chove": true, "i": 1.0, "n": 3, "t": 1e9, "tipo": "chuva"}
	for k in 1500:
		terreno.atualizar(p)
		await process_frame
		if terreno.cheio and k > 12: break
	var g := {}
	var mede := func(nome: String, f: Callable) -> void:
		var t := Time.get_ticks_usec()
		f.call()
		g[nome] = g.get(nome, 0) + Time.get_ticks_usec() - t
	for k in 300:
		if k == 60: g.clear()
		Laco.tempo += 1 / 60.0
		p.x += .1
		tela.camera.position = p
		mede.call("particulas", Ar.particulas.bind(1 / 60.0))
		mede.call("biomas e céu", Ar.arBiomas)
		mede.call("tempo e chuva", Ar.arTempo)
		mede.call("vida no ar", Ar.arAmbiente)
		mede.call("desenho das partículas", Ar.desenharPart)
		mede.call("fim do quadro", Desenho.fim_do_quadro)
		mede.call("fecha", Ar.fecha.bind(1 / 60.0))
	var soma := 0.0
	for k in g:
		soma += g[k] / 240000.0
		print("%-24s %.3f ms" % [k, g[k] / 240000.0])
	print("%-24s %.3f ms, %d partículas" % ["tudo", soma, J.part.size()])
	quit()
