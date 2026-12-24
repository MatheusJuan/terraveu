extends SceneTree
# O eco de caverna gravado da sala do jogo, tocado pelo Godot: a energia de cada 0,1 s tem de ser a que o Edge mediu.   node godot/ferramentas/vez.mjs leve provas/som_sala.gd
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var no := Node.new()
	root.add_child(no)
	Salvar.pasta = "user://prova-som"
	Som.monta(no)
	AudioServer.set_bus_mute(0, true)
	J.OP.som = 1.0
	Som.volumes()
	var curvas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/som/eco.json"))
	var faltam := []
	for n in Som._info.sons: if not ":" in n and not Som.tem("eco:" + n): faltam.append(n)
	print("  %s  %d efeitos com eco gravado, faltam %s" % ["certo" if faltam.is_empty() else "ERRO ", curvas.size(), faltam])
	var cap := AudioEffectCapture.new()
	cap.buffer_length = 8
	AudioServer.add_bus_effect(AudioServer.get_bus_index("Efeitos"), cap)
	var hz := AudioServer.get_mix_rate()
	var ruins := int(not faltam.is_empty())
	for n in ["_pedra1", "ferramenta", "uPic", "trovao", "pPedra", "bauAbre"]:
		for i in 10: await process_frame
		cap.clear_buffer()
		Som._toca(Som._onda("eco:" + n), 1.0)
		var t := Time.get_ticks_msec()
		var quer: Array = curvas["eco:" + n]
		while Time.get_ticks_msec() - t < quer.size() * 100 + 400: await process_frame
		var q := cap.get_buffer(cap.get_frames_available())
		var ini := 0
		while ini < q.size() and q[ini].length() < 1e-5: ini += 1
		var passo := int(hz / 10)
		var a := 0.0
		for x in quer: a += x
		var b := 0.0
		var pior := INF
		for recuo in 26: # a gravação começa com um silêncio curto, que a captura não distingue da espera: vale o melhor encaixe
			var de := ini - recuo * int(hz / 200)
			var soma := 0.0
			var p := 0.0 # nos trechos que contam: até 25 dB abaixo do total
			for k in quer.size():
				var v := 0.0
				for i in range(maxi(0, de + k * passo), mini(q.size(), de + (k + 1) * passo), 2): v += q[i].length_squared() * 2
				v *= 12000 / hz
				soma += v
				if quer[k] > a * .003 and v > 0: p = maxf(p, absf(10 * log(v / quer[k]) / log(10)))
			if p < pior:
				pior = p
				b = soma
		var certo: bool = b > 0 and absf(10 * log(b / a) / log(10)) < .5 and pior < 1.5
		ruins += int(not certo)
		print("  %s  %s: %.1f s de eco, energia %+.2f dB do jogo, pior trecho %.1f dB" % ["certo" if certo else "ERRO ", n, quer.size() / 10.0, 10 * log(b / a) / log(10), pior])
	# Só dentro da caverna: o que sobra no barramento um segundo depois de um passo curto.
	J.j = Base.novoJogador([0, 60, 0])
	J.estado = "jogo"
	J.livre = false
	for dentro in [false, true, false]:
		J.caverna = dentro
		for i in 400: Som.musica(1 / 60.0)
		for n in Som._lacos: Som._lacos[n].stop()
		for i in 40: await process_frame
		Som.efeito("_pedra1")
		var t := Time.get_ticks_msec()
		while Time.get_ticks_msec() - t < 700: await process_frame
		cap.clear_buffer()
		while Time.get_ticks_msec() - t < 1300: await process_frame
		var s := 0.0
		for x in cap.get_buffer(cap.get_frames_available()): s += x.length_squared()
		var ok: bool = s > 1e-4 if dentro else s < 1e-4
		ruins += int(not ok)
		print("  %s  %s: sobra %.6f de energia depois de 0,7 s" % ["certo" if ok else "ERRO ", "na caverna" if dentro else "ao ar livre", s])
	Som.desmonta()
	quit(1 if ruins else 0)
