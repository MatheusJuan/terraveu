extends SceneTree
# Um mundo salvo pelo jogo 1.57.0 reaberto aqui por Salvar.carregar() e pelo Terreno, contra a mesma reabertura no Node; e bloco de número acima de 255 que se põe, salva e reabre.
#   node godot/provas/mundo-antigo.mjs   e depois   node godot/ferramentas/vez.mjs leve provas/mundo_antigo.gd
var falhas := 0
func diz(ok: bool, o: String, extra = "") -> void:
	falhas += int(not ok)
	print("ok " if ok else "FALHOU ", o, " ", "" if ok else extra)

func _md5(b: PackedByteArray) -> String:
	var h := HashingContext.new()
	h.start(HashingContext.HASH_MD5)
	h.update(b)
	return h.finish().hex_encode()

var t: Terreno
func _abre() -> void:
	if t:
		root.remove_child(t)
		t.free()
	t = Terreno.new()
	t.mundo = J.m
	t.dist = 2
	root.add_child(t)
	await process_frame

func _vai(x: int, z: int) -> void:
	t.cheio = false
	for i in 3000:
		t.atualizar(Vector3(x, 60, z))
		await process_frame
		if t.cheio and t._centro == Vector2i(x >> 4, z >> 4): return

func _initialize() -> void:
	Blocos.carregar()
	Texturas.carregar()
	Malhas.preparar(0)
	var de := "res://gerado/provas/mundo/antigo/saves"
	Salvar.pasta = "user://prova-antigo-%d" % OS.get_process_id()
	DirAccess.make_dir_recursive_absolute(Salvar.pasta.path_join("saves"))
	for n in ["mundos.json", "m-antigo.json"]: DirAccess.copy_absolute(de.path_join(n), Salvar.pasta.path_join("saves").path_join(n)) # a prova grava na cópia
	var r: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/mundo/antigo.json")))
	diz(Salvar.carregar("antigo"), "o mundo da 1.57 abre")
	var pr := true
	for f in r.protege:
		var a: Array = J.protege.get(f, []).duplicate()
		var b: Array = r.protege[f].duplicate()
		a.sort()
		b.sort()
		pr = pr and a == b
	diz(pr, "protege: %s" % ", ".join(r.protege.keys().map(func(f): return "%s %d" % [f, r.protege[f].size()])), J.protege)
	await _abre()
	for q in r.lugares:
		await _vai(q.x, q.z)
		var ruins := []
		for k: String in q.chunks:
			var p := k.split(",")
			var c: Mundo.Chunk = J.m.chunk(int(p[0]), int(p[1]))
			if not c: ruins.append(k + " não carregou")
			elif _md5((c.b as PackedInt32Array).to_byte_array()) != q.chunks[k].b: ruins.append(k + " blocos")
			elif c.l.map(_md5) != q.chunks[k].l: ruins.append(k + " luz")
		var casa := 0
		for b in q.casa: casa += int(J.m.pegar(b[0], b[1], b[2]) != b[3])
		diz(ruins.is_empty() and not casa, "%s: %d chunks e %d blocos construídos" % [q.nome, q.chunks.size(), q.casa.size()], [casa, ruins])
	# Bloco de lote: põe, salva, reabre.
	var u: Dictionary = r.lugares[0]
	var novos := ["arenito", "folhico", "ardosia", "obsidiana", "neve_dura"]
	await _vai(u.x, u.z)
	for i in novos.size(): Blocar.por(u.x + i, u.y + 20, u.z, Blocos.num[novos[i]])
	diz(novos.all(func(k): return Blocos.num[k] > 255) and J.m.pegar(u.x + 4, u.y + 20, u.z) == Blocos.num.neve_dura, "bloco de número acima de 255 se põe", novos.map(func(k): return Blocos.num[k]))
	diz(Salvar.salvar() and Salvar.ler("m:antigo").has("edAlto"), "salva em edAlto")
	diz(Salvar.carregar("antigo"), "reabre")
	await _abre()
	await _vai(u.x, u.z)
	var volta := range(5).map(func(i): return J.m.pegar(u.x + i, u.y + 20, u.z))
	diz(volta == novos.map(func(k): return Blocos.num[k]), "e volta igual", volta)
	var intacta := 0
	for b in u.casa: intacta += int(J.m.pegar(b[0], b[1], b[2]) == b[3])
	diz(intacta == u.casa.size(), "sem mexer no que já estava construído", intacta)
	J.ed[Construir.chave(u.x >> 4, u.z >> 4)][90 << 8] = 60000
	var velho: Mundo.Chunk = J.m.chunk(u.x >> 4, u.z >> 4)
	velho.no.queue_free()
	J.m.tirar(Vector2i(u.x >> 4, u.z >> 4))
	await _vai(u.x, u.z)
	diz(J.m.pegar(u.x >> 4 << 4, 90, u.z >> 4 << 4) < Blocos.lista.size(), "bloco que esta versão não conhece não derruba o jogo")
	root.remove_child(t)
	t.free()
	J.id = null
	Frentes.lista.clear()
	for n in DirAccess.get_files_at(Salvar.pasta.path_join("saves")): DirAccess.remove_absolute(Salvar.pasta.path_join("saves").path_join(n))
	Malhas.materiais.clear()
	Texturas.soltar()
	print("antigo: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	quit(1 if falhas else 0)
