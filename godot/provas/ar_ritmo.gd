extends "res://provas/ar_lado.gd"
# Quanto cada parte do ar custa na imagem: as variantes se alternam na mesma abertura, em 1280 × 720 na Média.
#   node godot/ferramentas/vez.mjs tela "node godot/ar/abre.mjs provas/ar_ritmo.gd"
const VEZES := 4
const QUADROS := 45
func _roda() -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	root.size = Vector2i(1280, 720)
	root.add_child(tela)
	tela.qualidade("media")
	tela._escala_cheia = 0.0 # sem resolução dinâmica: ela esconderia a diferença
	await _abre_mundo()
	var i: Array = Regiao.info.inicio
	var p := Vector3(i[0], i[1] + 1.6, i[2])
	tela.camera.position = p
	tela.camera.rotation = Vector3(-.12, Regiao.info.giro, 0)
	J.j = {"p": p, "fogueiras": []}
	J.t = .47
	for k in 1500:
		terreno.atualizar(p)
		await process_frame
		if terreno.cheio and k > 12: break
	var chuva := func(n): return {"chove": n > 0, "i": 1.0 if n else 0.0, "n": maxi(1, n), "t": 1e9, "tipo": "chuva"}
	var casos := {"seco, sem luz no ar": [0, 0], "seco, com luz no ar": [0, 1], "chuva 3": [3, 1], "nevasca": [-3, 1]}
	var tempos := {}
	for k in casos: tempos[k] = []
	for v in VEZES + 1:
		for k in casos:
			var c: Array = casos[k]
			J.OP.volume = c[1]
			J.clima = chuva.call(absi(c[0]))
			if c[0] < 0: J.clima.tipo = "neve"
			Clima.refazer()
			Clima.mundo = null
			Ar._nivel = float(J.clima.n)
			for t in Ar._peso: Ar._peso[t] = 1.0 if t == J.clima.tipo else 0.0
			var antes := 0
			for q in QUADROS:
				Laco.tempo += 1 / 60.0
				RenderingServer.global_shader_parameter_set("uTempo", Laco.tempo)
				Ar.particulas(1 / 60.0)
				Ar.arBiomas()
				Ar.arTempo()
				Ar.arAmbiente()
				Ar.desenharPart()
				Desenho.fim_do_quadro()
				Ar.fecha(1 / 60.0)
				await process_frame
				var t := Time.get_ticks_usec()
				if v and q > 8: tempos[k].append((t - antes) / 1000.0)
				antes = t
	for k in tempos:
		tempos[k].sort()
		var l: Array = tempos[k]
		print("ritmo %-22s mediana %.2f ms, 5%% piores %.2f ms" % [k, l[l.size() / 2], l[int(l.size() * .95)]])
	quit()
