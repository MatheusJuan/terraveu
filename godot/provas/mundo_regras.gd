extends SceneTree
# Luz de chunk novo, água e lava contra o núcleo do jogo; por() e o gerador respondendo às outras frentes.
#   node godot/provas/mundo-gabarito.mjs   e depois   node godot/ferramentas/vez.mjs leve provas/mundo_regras.gd
var falhas := 0
func diz(ok: bool, o: String, extra = "") -> void:
	falhas += int(not ok)
	print("ok " if ok else "FALHOU ", o, " ", "" if ok else extra)

func _md5(b: PackedByteArray) -> String:
	var h := HashingContext.new()
	h.start(HashingContext.HASH_MD5)
	h.update(b)
	return h.finish().hex_encode()

func _luz(m: Mundo, r: Dictionary) -> Array: return r.ordem.map(func(o): return m.chunk(int(o[0]), int(o[1])).l.map(_md5))

func _init() -> void:
	Blocos.carregar()
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/mundo/regras.json"))
	var b := FileAccess.get_file_as_bytes("res://gerado/provas/mundo/chunks.gz").decompress(36864 * r.ordem.size(), FileAccess.COMPRESSION_GZIP)
	var m := Mundo.new()
	var t := Time.get_ticks_msec()
	for i in r.ordem.size(): m.entrar(int(r.ordem[i][0]), int(r.ordem[i][1]), b.slice(i * 36864, i * 36864 + 36864), int(r.ordem[i][2]))
	diz(_luz(m, r) == r.luz, "luz de %d chunks que entram" % r.ordem.size())
	print("   %d ms por chunk" % ((Time.get_ticks_msec() - t) / r.ordem.size()))
	for p in r.passos:
		var fila := {}
		var trocas := []
		var poe := func(x: int, y: int, z: int, id: int) -> void:
			if not m.mudar(x, y, z, id): return
			trocas.append([x, y, z, id])
			for d in Blocar.EU_E_DIR: fila["%d,%d,%d" % [x + d[0], y + d[1], z + d[2]]] = true
		poe.call(int(p.x), int(p.y), int(p.z), int(p.id))
		for v in 30:
			if not fila: break
			for k: String in fila.keys().slice(0, 160):
				fila.erase(k)
				var c := Blocar._celula(k)
				if not m.chunk(c.x >> 4, c.z >> 4): continue
				var n: int = m.call(p.f, c.x, c.y, c.z)
				if n >= 0: poe.call(c.x, c.y, c.z, n)
		diz(str(trocas) == str(p.trocas.map(func(q): return q.map(func(w): return int(w)))), "%s escorre igual, %d trocas" % [p.nome, trocas.size()], "aqui %d, no jogo %d" % [trocas.size(), p.trocas.size()])
		diz(_luz(m, r) == p.luz, "luz depois de a %s escorrer" % p.nome)
	# As portas que as outras frentes chamam.
	J.m = m
	J.seed = 100
	J.g = Blocar.gerador(100, 4, {})
	var n = J.g.nascer()
	diz(J.g.coluna(floori(n[0]), floori(n[2])).bio == 0, "nasce na campina", J.g.coluna(floori(n[0]), floori(n[2])))
	diz(J.g.cavernasPerto(640, 304).size() > 0 and J.g.minasPerto(640, 304).size() > 0 and J.g.sumidouro(519, 206) != null and J.g.sumidouro(640, 304) == null, "cavernas, minas e sumidouro")
	var vistos := [0]
	Frentes.nova({"nome": "prova", "aoMudar": func(_x, _y, _z, _era, _id): vistos[0] += 1})
	var x := 520 # no ar, sobre o mar: longe da lava, que faria basalto
	var z := 360
	var y := 98
	diz(Blocar.ceuAberto(x, y, z), "céu aberto em cima do chão")
	diz(Blocar.por(x, y + 2, z, Blocos.num.tijolo), "por() põe")
	diz(not Blocar.por(x, y + 2, z, Blocos.num.tijolo), "por() de novo não muda nada")
	diz(m.pegar(x, y + 2, z) == Blocos.num.tijolo and J.ed[Construir.chave(x >> 4, z >> 4)][x & 15 | (z & 15) << 4 | (y + 2) << 8] == Blocos.num.tijolo and vistos[0] == 1, "fica no mundo, em J.ed e as frentes souberam")
	diz(not Blocar.ceuAberto(x, y, z), "e tapa o céu")
	Blocar.por(x, y + 3, z, Blocos.num.agua)
	for i in 6: Blocar.agua()
	diz(Blocos.NIVEL[m.pegar(x + 1, y + 3, z)] == 7 or Blocos.NIVEL[m.pegar(x + 1, y + 2, z)] > 0, "água posta escorre pelo laço")
	diz(Blocar.ehMisto(Dados.ler("blocos").find_custom(func(q): return q.k.begins_with("mix"))), "ehMisto")
	Frentes.lista.clear() # função deste script guardada numa classe derruba o Godot ao fechar
	print("mundo: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	quit(1 if falhas else 0)
