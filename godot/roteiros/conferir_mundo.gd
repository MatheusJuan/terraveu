extends SceneTree
# A prova do mundo: a mesma sequência de edições do Node, com blocos, luz e malha iguais byte a byte no fim de cada etapa. Mede também quanto custa refazer.

func _initialize() -> void:
	Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
	Blocos.carregar()
	Regiao.carregar()
	var passos: Array = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas-mundo/edicoes.json"))
	var m := Mundo.new()
	var falhas := 0
	var vistos := 0
	var t_ler := 0
	var t_malha := 0
	var t_muda := 0
	var fora := 0.0
	var vertices := 0
	for passo in passos:
		for k: String in passo.chunks: # os vizinhos também, que a malha olha a borda
			var a := k.split("_")
			for i in range(-2, 3):
				for j in range(-2, 3):
					var v := Vector2i(int(a[0]) + i, int(a[1]) + j)
					if m.c.has(v) or not Regiao.tem(v.x, v.y): continue
					var t := Time.get_ticks_usec()
					m.c[v] = Mundo.ler(v.x, v.y)
					t_ler += Time.get_ticks_usec() - t
		var t0 := Time.get_ticks_usec()
		for e in passo.ed: m.mudar(int(e[0]), int(e[1]), int(e[2]), int(e[3]))
		t_muda += Time.get_ticks_usec() - t0
		var ruins := []
		for k: String in passo.chunks:
			var a := k.split("_")
			var q := m.chunk(int(a[0]), int(a[1]))
			var g: Dictionary = passo.chunks[k]
			vistos += 1
			if _md5(q.b) != g.b: ruins.append(k + " blocos")
			for i in 3:
				if _md5(q.l[i]) != g.l[i]: ruins.append("%s luz %d" % [k, i])
			var t := Time.get_ticks_usec()
			var r := Malhador.malhar(m.recorte(q, 0, 143))
			t_malha += Time.get_ticks_usec() - t
			for n in ["sol", "pla", "plaS", "agu"]: _compara(r[n], g[n], k + " " + n, ruins)
			vertices += r.sol.p.size() + r.pla.p.size() + r.agu.p.size()
		falhas += int(not ruins.is_empty())
		print("ok " if ruins.is_empty() else "FALHOU ", passo.nome, "" if ruins.is_empty() else ": " + ", ".join(ruins.slice(0, 8)))
	print("mundo: ", "tudo certo" if not falhas else "%d etapas com falha" % falhas, ", %d chunks comparados, %d mil vértices" % [vistos, vertices / 1000])
	print("mundo: ler um chunk %.1f ms; malha inteira em GDScript %.0f ms por chunk; mudar blocos e luz %.1f ms por etapa" % [t_ler / 1000.0 / m.c.size(), t_malha / 1000.0 / vistos, t_muda / 1000.0 / passos.size()])
	quit(1 if falhas else 0)

func _compara(s: Malhador.Saida, g: Array, nome: String, ruins: Array) -> void:
	if s.p.size() != int(g[0]): ruins.append("%s: %d vértices, eram %d" % [nome, s.p.size(), g[0]])
	elif _md5(s.p.to_byte_array()) != g[1]: ruins.append(nome + " posição")
	elif _md5(s.d) != g[2]: ruins.append(nome + " textura")
	elif _md5(s.l) != g[3]: ruins.append(nome + " luz")

func _md5(u: PackedByteArray) -> String:
	if u.is_empty(): return ""
	var h := HashingContext.new()
	h.start(HashingContext.HASH_MD5)
	h.update(u)
	return h.finish().hex_encode()
