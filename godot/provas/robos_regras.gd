extends SceneTree
# As contas da oficina contra o jogo: node godot/ferramentas/fichas-robos.mjs provas; node godot/ferramentas/vez.mjs leve provas/robos_regras.gd
static func igual(a, b, eps := 1e-9) -> bool:
	if a == null or b == null: return a == null and b == null
	if typeof(a) in [TYPE_INT, TYPE_FLOAT] and typeof(b) in [TYPE_INT, TYPE_FLOAT]: return absf(a - b) <= eps
	if a is Array and b is Array:
		if a.size() != b.size(): return false
		for i in a.size():
			if not igual(a[i], b[i], eps): return false
		return true
	if a is Dictionary and b is Dictionary:
		if a.size() != b.size(): return false
		for k in a:
			if not b.has(k) or not igual(a[k], b[k], eps): return false
		return true
	return typeof(a) == typeof(b) and a == b
func _init() -> void:
	var G: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/robos/regras.json")))
	var ruins := 0
	var o := OfRegras.OF_novo()
	var m := []
	m.resize(30)
	var n := 0
	for q in G.passos:
		var p: Dictionary = q.p
		var r = null
		var livre: bool = p.livre
		if p.a == "livre": pass
		var ctx := {"reparo": p.reparo, "pede": p.pede, "listas": [m], "energia": p.energia, "livre": livre}
		match p.a:
			"da":
				var v := m.find(null)
				if v >= 0: m[v] = p.s.duplicate()
			"ver": r = OfRegras.OF_situacao(o, p.t, ctx)
			"estuda":
				if OfRegras.OF_situacao(o, p.t, ctx).estado == "livre": r = OfRegras.OF_comeca(o, p.t, [] if livre else OfRegras.OF_paga([m], OfRegras.OF_PROJETOS[p.t].usa))
			"anda": r = OfRegras.OF_anda(o, p.dt)
			"registra":
				if p.has("vale"): r = OfRegras.OF_registra(o, p.t)
			"herda":
				if p.has("vale"): r = OfRegras.OF_herda(o, [p.t])
			"primeiro": r = OfRegras.OF_primeiro(o, p.lugar)
			"zera":
				if p.has("vale"): o = OfRegras.OF_novo()
		if not (igual(r, q.r) and igual(o, q.o) and igual(m, q.m)):
			ruins += 1
			if ruins < 4: print("FALHOU passo ", n, " ", p, "\n  deu ", r, "\n  era ", q.r, "\n  ", o, "\n  ", q.o)
		n += 1
	for q in G.plantas:
		var v := OfRegras.OF_oficina(func(x, y, z): return q.m.get("%d,%d,%d" % [x, y, z], "ar"))
		if not igual(v, q.v) or not igual(OfRegras.OF_resumo(v.falta), q.resumo):
			ruins += 1
			if ruins < 4: print("FALHOU planta ", v, " ", q.v)
	for q in G.curso:
		if not igual(OfRegras.OF_curso(q[0], [1, -1], 1.24, 1.3, [.1, -.05]), q[1]) or OfRegras.OF_certo(q[0]) != q[2]:
			ruins += 1
			if ruins < 4: print("FALHOU curso ", q[0])
	print("regras da oficina: %d passos, %d plantas e %d instantes da garra, %d diferentes" % [G.passos.size(), G.plantas.size(), G.curso.size(), ruins])
	quit(1 if ruins else 0)
