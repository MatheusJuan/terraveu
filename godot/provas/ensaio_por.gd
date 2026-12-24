class_name EnsaioPor
# Só para prova: enquanto Blocar.por for Falta, põe no lugar dele o por() de src/jogo.js:573 sem a parte de malha. Com o verdadeiro pronto, não faz nada.
const POR := """static func por(x = null, y = null, z = null, id = null, sinc = true):
	var m = J.m
	var B: Dictionary = Robos.B
	var bl: Array = Robos.blocos
	var era: int = m.pegar(x, y, z)
	if not m.mudar(x, y, z, id): return false
	for f in Frentes.lista:
		if f.has("aoMudar"): f.aoMudar.call(x, y, z, era, id)
	var k := Construir.chave(x >> 4, z >> 4)
	if not J.ed.has(k): J.ed[k] = {}
	J.ed[k][x & 15 | (z & 15) << 4 | y << 8] = id
	J.mudou = true
	for d in [[0, 0, 0]] + Robos.DIR:
		var X: int = x + d[0]
		var Y: int = y + d[1]
		var Z: int = z + d[2]
		var q: int = m.pegar(X, Y, Z)
		var eu: bool = not d[0] and not d[1] and not d[2]
		if Robos.NIVEL[q] or Robos.LAVA[q] or eu:
			for e in [[0, 0, 0]] + Robos.DIR:
				var c := "%d,%d,%d" % [X + e[0], Y + e[1], Z + e[2]]
				if Robos.NIVEL[q] or eu: J.fluxo[c] = true
				if Robos.LAVA[q] or eu: J.fluxoLava[c] = true
	var cima: int = m.pegar(x, y + 1, z)
	if Blocos.TIPO[cima] == 2 and cima != B.corda and not Robos.SOLIDO[id]: Construir.quebrar(x, y + 1, z, true)
	if cima == B.espinheiro and id != B.espinheiro and (not Robos.SOLIDO[id] or era == B.espinheiro): Construir.quebrar(x, y + 1, z, true)
	if bl[cima].get("arvore") and bl[cima].get("tronco") and not Robos.SOLIDO[id]:
		if J.criativo or not J.j: Construir.quebrar(x, y + 1, z, true)
		else: Construir.derrubarDoVeu(x, y + 1, z)
	if Robos.ehFogo(era) and not Robos.ehFogo(id) and J.j: J.j.fogueiras = J.j.fogueiras.filter(func(f): return floori(f.p[0]) != x or floori(f.p[1]) != y or floori(f.p[2]) != z)
	var ch := "%d,%d,%d" % [x, y, z]
	var g = bl[era].get("bauG")
	if Construir.ehBau(era) and not J.cont.has(ch): J.cont[ch] = {"t": "bau", "slots": Itens.saque(J.seed, x, y, z)}
	if Base.ehProcessador(bl[era].k) != Base.ehProcessador(bl[id].k) or Construir.ehBau(era) or era == B.fabricador or bl[era].get("gerador") or (Robos.ehFogo(era) and not Robos.ehFogo(id)) or (g and not g.get("cabeca")):
		var c = J.cont.get(ch)
		if c:
			for s in c.get("slots", []):
				if s: Jogador_.soltar(s, Vector3(x + .5, y + .5, z + .5))
			J.cont.erase(ch)
	if bl[era].get("letreiro") and not bl[id].get("letreiro"): J.cont.erase(ch)
	if sinc: Oficios.vizinhanca(x, y, z)
	return true
"""
static func liga() -> bool:
	var s: GDScript = load("res://mundo/blocar.gd")
	var a := s.source_code
	var i := a.find("static func por(")
	var f := a.find("\nstatic func", i)
	if not 'Falta.em("Blocar.por")' in a.substr(i, f - i): return false
	s.source_code = a.substr(0, i) + POR + a.substr(f)
	if s.reload(true) != OK: push_error("ensaio do por não compilou")
	print("Blocar.por: versão de ensaio, sem malha")
	return true
