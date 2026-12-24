extends SceneTree
# Todo efeito que o porte pede existe gravado, abre e não é silêncio; tons e chiados calculados têm o tamanho e a força certos.   vez.mjs leve provas/som.gd
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var no := Node.new()
	root.add_child(no)
	Salvar.pasta = "user://prova-tela"
	Som.monta(no)
	var pedidos := {}
	var re := RegEx.create_from_string("efeito\\(\"(\\w+)\"")
	var fila := ["res://"]
	while fila:
		var p: String = fila.pop_back()
		for d in DirAccess.get_directories_at(p): if not d in [".godot", "gerado", "saida", "provas", "ferramentas"]: fila.append(p.path_join(d))
		for f in DirAccess.get_files_at(p): if f.ends_with(".gd"): for m in re.search_all(FileAccess.get_file_as_string(p.path_join(f))): pedidos[m.get_string(1)] = f
	var ruins := []
	var MOB: Dictionary = Dados.ler("MOB")
	for n in pedidos: if not Som.tem(n) and not (MOB.has(n) and MOB[n].get("voz")): ruins.append("%s (%s)" % [n, pedidos[n]])
	var mudos := []
	for n in Som._info.sons:
		var w := Som._onda(n)
		var pico := 0
		if w.format == AudioStreamWAV.FORMAT_16_BITS: for i in range(0, w.data.size() - 1, 2): pico = maxi(pico, absi(w.data.decode_s16(i)))
		else: pico = 9999 if w.data.size() > 1000 else 0
		if pico < 60: mudos.append("%s %d" % [n, pico])
	for q in JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/som/tons.json")): # gravar.mjs --tons
		var f: String = q.p[0]
		var p: Array = [f, q.p[1], q.p[2], q.p[3]] + ([q.p[5]] if f == "tom" else []) if f != "chiado" else [f, q.p[1], q.p[2], q.p[4], q.p[5]]
		var ruido := PackedFloat64Array()
		var s := 7
		for i in Som.HZ * 2:
			s = s * 16807 % 2147483647
			ruido.append(s / 1073741824.0 - 1)
		var w := Som._faz(p, q.vol, ruido)
		var erro := 0.0
		var todo := 0.0
		for i in w.data.size() / 2:
			var x: float = q.x[i]
			erro += pow(w.data.decode_s16(i * 2) / 32767.0 - x, 2)
			todo += x * x
		var db := 10 * log(erro / todo) / log(10)
		print("  %s %s  erro %.1f dB abaixo do som" % ["certo" if db < -20 else "ERRO ", q.p, -db])
		if db >= -20: ruins.append(f)
	for q in [["tom", 440.0, 220.0, .5, "sine"], ["chiado", 900.0, .5, 1.0, "bandpass"], ["sopro", 400.0, 1600.0, .5]]:
		var m := 1e9
		for i in 5:
			var u := Time.get_ticks_usec()
			Som._faz(q)
			m = minf(m, Time.get_ticks_usec() - u)
		print("  calcular %s de 0,5 s: %.0f ms, fora do quadro" % [q[0], m / 1000])
	var t := Som._faz(["tom", 440.0, 220.0, .3, "triangle"])
	var c := Som._faz(["chiado", 900.0, .2, 1.0, "bandpass"])
	var pt := 0
	for i in range(0, t.data.size(), 2): pt = maxi(pt, absi(t.data.decode_s16(i)))
	ruins = ruins.filter(func(r): return not (r is String and (r.begins_with("jato ") or "_ (" in r))) # o ronco do jetpack é o laço laco:jato, e nome que acaba em "_" é só o começo de um
	print("%d sons gravados, %d pedidos pelo código; sem gravação: %s; mudos: %s; tom %d amostras pico %.2f; chiado %d" % [Som._info.sons.size(), pedidos.size(), ruins, mudos, t.data.size() / 2, pt / 32767.0, c.data.size() / 2])
	quit(1 if ruins or mudos or t.data.size() != int(.3 * Som.HZ) * 2 or pt < 20000 else 0)
