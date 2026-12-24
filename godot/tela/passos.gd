class_name Passos
# O guia inicial: cada passo é [objetivo, quando está feito, como fazer]. Textos de gerado/tela/tabelas.json; as condições são as de PASSOS em src/jogo.js.

static func feito(i: int) -> bool:
	var j: Dictionary = J.j
	var tem := func(k: String) -> bool: return Itens.contar(j.inv, k) > 0
	match i:
		0: return ["tronco_mar", "tronco_rubro", "tronco_gelo", "tabua"].any(tem) or j.feitos > 0
		1: return Itens.contar(j.inv, "tabua") >= 4 or j.fab > 0
		2: return j.fab > 0
		3: return true if j.get("usouRoda") else false
		4: return tem.call("lanterna") or j.mao2[0] != null
		5: return j.inv.any(func(s): return s and Tela_.itens[s.k].get("come"))
		6: return j.get("cama") != null
		7: return J.dia > 1
		8: return j.fab >= 2
		9: return tem.call("cobre") or j.mod.pic >= 2
		10: return Receitas.temPicareta(3)
		11: return true if j.get("usouGerador") else false
		12: return true if j.get("usouLaser") else false
		13: return j.fab >= 3
		14:
			if j.p[1] >= 26 or not J.g.has_method("minasPerto"): return false
			for m in J.g.minasPerto(j.p[0], j.p[2]):
				if absf(m.y - j.p[1]) < 3 and m.seg.any(func(s): return Vector2(s.x - j.p[0], s.z - j.p[2]).length() < 14): return true
			return false
		15: return tem.call("prisma") or j.mod.pic >= 4
		16: return tem.call("diamante") or j.mod.pic >= 5
	return false

static func anda() -> void:
	var j: Dictionary = J.j
	var P: Array = Tela_.T.PASSOS
	var i: int = j.passo if j.get("passo") else 0
	while i != 99 and feito(i):
		i += 1
		if i >= P.size(): i = 99
		else: Som.efeito("diario")
	j.passo = i
	var n := 0 if i == 99 else i + 1
	var g := Tela_.S("#passo")
	g.oculto = not J.OP.guia or not n
	if g.dado("p") == str(n): return
	g.dado("p", str(n))
	g.html = '<header>Guia %d de %d<small>%d/%d</small></header><div class="trilha"><i style="width:%.1f%%"></i></div><p><span>%s</span></p><small class="como">%s</small>' % [n, P.size(), n, P.size(), n * 100.0 / P.size(), Tela_.teclas(P[i][0]), Tela_.teclas(P[i][1])] if n else ""
