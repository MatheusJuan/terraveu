extends SceneTree
# Cada caixa e cada texto das telas, contra o que o navegador mediu.   node godot/ferramentas/vez.mjs leve provas/tela_tracado.gd -- 1280   (ou 1920, ou uma tela: mochila-1280; "tudo" lista cada diferença)
# Gabarito: node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas.mjs"
const PASTA := "res://gerado/provas/tela/"
const FOLGA := 1.6
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var pag: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/pagina.json"))
	var args := Array(OS.get_cmdline_user_args())
	var detalha := args.has("tudo")
	args.erase("tudo")
	var quais := []
	for f in DirAccess.get_files_at(PASTA): if f.ends_with("0.json") and (args.is_empty() or args.any(func(a): return f.contains(a))): quais.append(f.get_basename())
	var vistos := {} # a mesma diferença, nas partes comuns, aparece uma vez só
	_letras()
	var tot := 0
	var bons := 0
	for n in quais:
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PASTA + n + ".json"))
		var p := Pagina.new()
		p.parado = true
		root.add_child(p)
		p.set_anchors_preset(Control.PRESET_TOP_LEFT)
		p.size = Vector2(g.L, g.A)
		var t0 := Time.get_ticks_usec()
		p.abrir(pag.css, g.corpo)
		var t1 := Time.get_ticks_usec()
		p.atualizar()
		var t2 := Time.get_ticks_usec()
		g.caixas = g.caixas.filter(func(c): return c[0] != "canvas") # o do clima, criado pelo jogo, não é da página
		var meu := []
		_mede(p.raiz, Vector2.ZERO, meu)
		var ruins := []
		var i := 0
		var k := 0
		var pior := 0.0
		while i < g.caixas.size() and k < meu.size():
			var a: Array = g.caixas[i]
			var b: Array = meu[k]
			if a[0] != b[0]:
				var j := i # o navegador mede também o que está dentro de um <details> fechado
				while j < g.caixas.size() and j < i + 120 and g.caixas[j][0] != b[0]: j += 1
				if j < g.caixas.size() and g.caixas[j][0] == b[0]:
					i = j
					continue
				ruins.append("ÁRVORE %s ≠ %s" % [a[0], b[0]])
				break
			var d := 0.0
			for e in range(1, 5): d = maxf(d, absf(a[e] - b[e]))
			tot += 1
			if d > FOLGA and not (a[3] == 0 and a[4] == 0): ruins.append("%s  certo %s  meu %s" % [a[0], a.slice(1), b.slice(1).map(func(v): return snappedf(v, .1))])
			else: bons += 1
			pior = maxf(pior, d)
			i += 1
			k += 1
		if ruins: print("%s: %d de %d fora, pior %.1f px  (ler %d ms, montar %d ms)" % [n, ruins.size(), g.caixas.size(), pior, (t1 - t0) / 1000, (t2 - t1) / 1000])
		var ditos := 0
		for r in ruins:
			if ditos < (60 if detalha else 3) and not vistos.has(r):
				print("    ", r)
				ditos += 1
			vistos[r] = true
		p.free()
	print("%d de %d caixas a até %.1f px do navegador" % [bons, tot, FOLGA])
	quit(0 if bons == tot else 1)
func _mede(e: Elem, o: Vector2, l: Array) -> void:
	if Tracado.some(e) or e.pseudo or e.tag in ["script", "style"] or e.id in ["jogo", "veu"]: return
	o += Vector2(e.x, e.y)
	l.append([e.tag + ("#" + e.id if e.id else "") + "".join(e.classes.keys().map(func(c): return "." + c)), o.x, o.y, e.w, e.h])
	if Tracado.disp(e) == "contents": l[-1] = [l[-1][0], 0, 0, 0, 0]
	if e.tag == "svg": return
	o.y -= e.rola
	for f in e.filhos:
		if f.tag != "#t": _mede(f, o, l)
		elif f.cru.strip_edges() != "":
			var a := INF
			var b := INF
			var c := -INF
			var d := -INF
			var al := Letra.altura(Tracado.fs(e))
			for g in f.frags:
				a = minf(a, g[1])
				b = minf(b, g[2] - al.x)
				c = maxf(c, g[1] + g[3])
				d = maxf(d, g[2] + al.y)
			if f.cru.ends_with(" ") and e.filhos[-1] != f and not f.solto and (e.filhos[e.filhos.find(f) + 1].tag == "#t" or e.filhos[e.filhos.find(f) + 1].y < d): c += Tracado.espaco(e) # o espaço antes do vizinho, se ele não desceu de linha # o espaço do fim conta na medida do navegador
			l.append(["\"" + f.cru.strip_edges().left(40), o.x + f.x + a, o.y + f.y + b, c - a, d - b] if f.frags else ["\"" + f.cru.strip_edges().left(40), 0, 0, 0, 0])
func _letras() -> void:
	var pior := {}
	var alt := 0
	var l: Array = JSON.parse_string(FileAccess.get_file_as_string(PASTA + "letras.json"))
	var soma := 0.0
	for x in l:
		var m := Letra.mede(x[0], int(x[1]), x[2])
		soma += absf(m.w - x[3])
		var k := "%d %s" % [x[1], str(x[2])]
		if absf(m.w - x[3]) > absf(pior.get(k, [0, 0])[0]): pior[k] = [snappedf(m.w - x[3], .01), x[0]]
	print("letras: erro médio %.2f px em %d medidas; maior: %.2f px" % [soma / l.size(), l.size(), pior.values().map(func(v): return absf(v[0])).max()])
