class_name Fazenda
# Porte de src/fazenda.js: água, adubo, qualidade, culturas, missões de plantação e árvore frutífera.
# O sorteio passa sempre por Base.sorte(): é por ali que a prova repete a mesma sequência nos dois lados.

static func culturas() -> Dictionary: return Dados.ler("CULTURAS")
static func bl(id: int) -> Dictionary: return Dados.ler("blocos")[id]
static func B(k: String) -> int: return Dados.ler("B")[k]
static func item(k: String) -> Dictionary: return Dados.ler("itens")[k]
static func baseDe(k: String) -> String:
	var b = Dados.ler("itens").get(k, {}).get("base")
	return b if b else k
static func chaveDe(x, y, z) -> String: return "%d,%d,%d" % [x, y, z]
static func deChave(k: String) -> Array: return Array(k.split(",")).map(func(v): return int(v))
static func qualidade(pontos: float) -> int: return 2 if pontos >= 5 else 1 if pontos >= 3 else 0
static func terraDe(umida, adubo) -> int: return B("arada" + ("_adubo" if adubo else "") + ("_umida" if umida else ""))
static func ehArada(id: int) -> bool: return true if bl(id).get("arada") else false

static func aguaPerto(x: int, y: int, z: int) -> bool:
	for a in range(-4, 5):
		for b in range(-4, 5):
			for dy in [0, -1]:
				if Blocos.NIVEL[J.m.pegar(x + a, y + dy, z + b)]: return true
	return false
static func molhado(x: int, y: int, z: int) -> bool: return J.solo.get(chaveDe(x, y, z), 0) > 0 or aguaPerto(x, y, z) or J.clima.get("i", 0) > .5 and Oficios.tempoEm(x, z) == "chuva" and Oficios.exposto(x, y, z)
# Ajusta a cor do canteiro ao estado dele.
static func atualizarSolo(x: int, y: int, z: int) -> bool:
	var id: int = J.m.pegar(x, y, z)
	if not ehArada(id): return false
	var novoId := terraDe(molhado(x, y, z), bl(id).get("adubo"))
	if novoId != id: Blocar.por(x, y, z, novoId)
	return true
static func planta(k: String) -> Dictionary:
	if not J.plantas.has(k): J.plantas[k] = {"m": 0.0, "t": 0.0, "p": 0}
	return J.plantas[k]
# Passa a planta para o próximo estágio; quem ficou úmido a maior parte do tempo ganha um ponto de cuidado.
static func avancar(x: int, y: int, z: int):
	var k := chaveDe(x, y, z)
	var cu = bl(J.m.pegar(x, y, z)).get("cultura")
	if not cu or cu.e >= 3: return
	var d := planta(k)
	if d.t > 0 and d.m / d.t >= .7: d.p += 1
	d.m = 0.0
	d.t = 0.0
	Blocar.por(x, y, z, B(culturas()[cu.c].bloco + str(int(cu.e) + 1)))
	if cu.e + 1 < 3: J.cresce[k] = Base.sorte(45, 80)
static func plantio(dt: float):
	J.relPlantio = (J.relPlantio if J.relPlantio else 0.0) + dt
	if J.relPlantio < 1: return
	var passo: float = J.relPlantio
	J.relPlantio = 0.0
	for k in J.solo.keys():
		var c := deChave(k)
		if not J.m.chunk(c[0] >> 4, c[2] >> 4): continue
		if J.solo[k] > 0: J.solo[k] = maxf(0, J.solo[k] - passo)
		if not atualizarSolo(c[0], c[1], c[2]): J.solo.erase(k)
	for k in J.cresce.keys():
		var c := deChave(k)
		if not J.m.chunk(c[0] >> 4, c[2] >> 4) or not bl(J.m.pegar(c[0], c[1], c[2])).get("cultura"): continue
		var chao := chaveDe(c[0], c[1] - 1, c[2])
		if not J.solo.has(chao): J.solo[chao] = 0
		var d := planta(k)
		d.t += passo
		if molhado(c[0], c[1] - 1, c[2]): d.m += passo
		else: J.cresce[k] += passo * .4 # seco cresce mais devagar
# Dormir adianta um estágio; só conta como regado se o canteiro estava úmido.
static func dormirPlantas():
	for k in J.cresce.keys():
		var c := deChave(k)
		if not J.m.chunk(c[0] >> 4, c[2] >> 4) or not bl(J.m.pegar(c[0], c[1], c[2])).get("cultura"): continue
		var d := planta(k)
		d.t = 1.0
		d.m = 1.0 if molhado(c[0], c[1] - 1, c[2]) else 0.0
		J.cresce.erase(k)
		avancar(c[0], c[1], c[2])
# O que cai ao tirar uma planta: [[item, quantos], ...]. Também registra a colheita.
static func colher(x: int, y: int, z: int, id: int) -> Array:
	var cu: Dictionary = bl(id).cultura
	var C: Dictionary = culturas()[cu.c]
	var k := chaveDe(x, y, z)
	var d = J.plantas.get(k)
	J.plantas.erase(k)
	if cu.e < 3: return [[C.semente, 1]]
	var adubada: bool = true if bl(J.m.pegar(x, y - 1, z)).get("adubo") else false
	var q := qualidade((d.p if d else 0) + (2 if adubada else 0))
	if adubada: Blocar.por(x, y - 1, z, terraDe(molhado(x, y - 1, z), false))
	var n: int = C.qtd[0] + int(Base.sorte() * (C.qtd[1] - C.qtd[0] + 1)) + q
	var lista := [[C.fruto + Dados.ler("SUFIXO")[q], n]]
	if C.semente != C.fruto: lista.append([C.semente, 1 + (1 if q == 2 else 0)])
	elif q == 2: lista.append([C.fruto, 1])
	Oficios.conta("h_" + cu.c)
	if q: Oficios.conta("boas")
	if q == 2: Oficios.conta("perfeitas")
	if adubada: Oficios.conta("adubadas")
	Oficios.stats()["q_" + cu.c] = maxi(Oficios.stats().get("q_" + cu.c, 0), q)
	if q: Tela_.recado("%s: colheita %s" % [C.n, Dados.ler("NOME_Q")[q]])
	return lista
static func plantar(x: int, y: int, z: int, c: String):
	Blocar.por(x, y, z, B(culturas()[c].bloco + "0"))
	J.plantas.erase(chaveDe(x, y, z))
	J.cresce[chaveDe(x, y, z)] = 50
	var chao := chaveDe(x, y - 1, z)
	J.solo[chao] = J.solo.get(chao, 0)
	Som.efeito("colher")
# Clique direito numa planta madura: colhe e replanta com uma das sementes colhidas.
static func colherReplantando(a: Dictionary):
	var c: String = bl(a.id).cultura.c
	var lista := colher(a.x, a.y, a.z, a.id)
	var semente = null
	for l in lista:
		if baseDe(l[0]) == culturas()[c].semente:
			semente = l
			break
	if semente: semente[1] -= 1
	for l in lista:
		if l[1] > 0: Jogador_.soltar(Itens.novo(l[0], l[1]), Vector3(a.x + .5, a.y + .4, a.z + .5))
	if semente: plantar(a.x, a.y, a.z, c)
	else: Blocar.por(a.x, a.y, a.z, 0)
	J.golpe = 1.0
static func regar(x: int, y: int, z: int):
	var s: Dictionary = Jogador_.mao()
	if not s.get("d", 0) > 0: return Tela_.recado("O regador está vazio. Encha na água.")
	if not J.criativo: s.d -= 1
	var molhou := 0
	for a in range(-1, 2):
		for b in range(-1, 2):
			if not ehArada(J.m.pegar(x + a, y, z + b)): continue
			J.solo[chaveDe(x + a, y, z + b)] = 120
			atualizarSolo(x + a, y, z + b)
			molhou += 1
			for i in 3: Ar.part(x + a + Base.sorte(.2, .8), y + 1.5, z + b + Base.sorte(.2, .8), Vector3(.6, .8, 1), {"v": Vector3(0, -Base.sorte(.5, 1.5), 0), "g": 8, "vida": .5, "tam": .06, "brilho": .2})
	if molhou: Oficios.conta("regas")
	Som.efeito("regador")
	J.golpe = 1.0
	J.mudou = true
# Botão direito ligado à fazenda. Devolve true se tratou o clique.
static func usarFazenda() -> bool:
	var a = J.alvo
	var s = Jogador_.mao()
	var it = item(s.k) if s else null
	if it and it.get("regador") and Oficios.miraAgua(5):
		s.d = it.dur
		Tela_.recado("Regador cheio")
		Som.efeito("enche")
		J.golpe = 1.0
		return true
	if not a or J.j.get("agacha"): return false
	var b := bl(a.id)
	var cu = b.get("cultura")
	var ex: int = a.x
	var ey: int = a.y - 1 if cu else a.y
	var ez: int = a.z
	if it and it.get("regador") and ehArada(J.m.pegar(ex, ey, ez)):
		regar(ex, ey, ez)
		return true
	if it and it.get("aduba") and ehArada(J.m.pegar(ex, ey, ez)):
		var acima = bl(J.m.pegar(ex, ey + 1, ez)).get("cultura")
		if bl(J.m.pegar(ex, ey, ez)).get("adubo"): Tela_.recado("Este canteiro já tem adubo")
		elif acima and acima.e > 0: Tela_.recado("Adube antes de a planta brotar")
		else:
			Blocar.por(ex, ey, ez, terraDe(molhado(ex, ey, ez), true))
			J.solo[chaveDe(ex, ey, ez)] = J.solo.get(chaveDe(ex, ey, ez), 0)
			Jogador_.gastarMao()
			Som.efeito("colocar")
			J.golpe = 1.0
		return true
	if cu and cu.e == 3:
		colherReplantando(a)
		return true
	if it and ehArada(a.id) and not J.m.pegar(a.x, a.y + 1, a.z):
		for c in culturas():
			if culturas()[c].semente != baseDe(s.k): continue
			plantar(a.x, a.y + 1, a.z, c)
			Jogador_.gastarMao()
			J.golpe = 1.0
			return true
	if b.k == "folha_fruta":
		Blocar.por(a.x, a.y, a.z, B("folha_mar"))
		J.cresce[chaveDe(a.x, a.y, a.z)] = 300
		Jogador_.soltar(Itens.novo("maca", 2), Vector3(a.x + .5 + a.n[0], a.y + .3, a.z + .5 + a.n[2]))
		Som.efeito("colher")
		J.golpe = 1.0
		return true
	return false
# Muda de árvore do Véu: só cresce com espaço para o tronco inteiro.
static func brotarDoVeu(x: int, y: int, z: int, base: int):
	var alto: int = bl(base).alto
	for h in range(1, alto):
		if Blocos.SOLIDO[J.m.pegar(x, y + h, z)]:
			J.cresce[chaveDe(x, y, z)] = 60
			return
	var caule := 0
	for i in Dados.ler("blocos").size():
		if bl(i).get("oca") and bl(i).get("tronco") == bl(base).tronco:
			caule = i
			break
	Blocar.por(x, y, z, base)
	for h in range(1, alto): Blocar.por(x, y + h, z, caule)
# Muda que virou árvore.
static func brotarArvore(x: int, y: int, z: int):
	for h in range(1, 5):
		if Blocos.SOLIDO[J.m.pegar(x, y + h, z)]:
			J.cresce[chaveDe(x, y, z)] = 60
			return
	for a in range(-2, 3):
		for b in range(-2, 3):
			for h in range(2, 5):
				if absi(a) + absi(b) + absi(h - 3) > 3 or J.m.pegar(x + a, y + h, z + b): continue
				Blocar.por(x + a, y + h, z + b, B("folha_fruta" if (a * 3 + b * 5 + h + 20) % 5 == 0 else "folha_mar"))
	for h in 4: Blocar.por(x, y + h, z, B("tronco_mar"))
static func textoAlvo() -> String:
	var a = J.alvo
	if not a: return ""
	var b := bl(a.id)
	var cu = b.get("cultura")
	if b.k == "folha_fruta": return "Frutas maduras"
	if b.k == "muda_fruta": return "Muda de macieira"
	if not cu and not b.get("arada"): return ""
	var y: int = a.y - 1 if cu else a.y
	var adubo = bl(J.m.pegar(a.x, y, a.z)).get("adubo")
	var estado := ("úmido" if molhado(a.x, y, a.z) else "seco") + (" · adubado" if adubo else "")
	if not cu: return "Canteiro · " + estado
	var pts: int = J.plantas.get(chaveDe(a.x, a.y, a.z), {}).get("p", 0) + (2 if adubo else 0)
	return "%s · %s · %s · cuidado %d/5" % [culturas()[cu.c].n, "pronta" if cu.e == 3 else "%d%%" % roundi(cu.e / 3.0 * 100), estado, pts]

# ---------- missões de plantação ----------
static func quanto(id: String) -> int:
	var s := Oficios.stats()
	match id:
		"horta": return s.get("h_trigo", 0)
		"mao": return s.get("boas", 0)
		"adubo": return s.get("adubadas", 0)
		"variedade": return culturas().keys().filter(func(c): return s.get("h_" + c)).size()
		_: return s.get("perfeitas", 0)
static func missoesPlantio():
	var j = J.j
	if not j.get("metas"): j.metas = {}
	for m in Dados.ler("METAS"): # [id, nome, texto, função, alvo]
		if j.metas.get(m[0]) or quanto(m[0]) < m[4]: continue
		j.metas[m[0]] = 1
		j.pontos += Dados.ler("PONTOS_META")
		J.mudou = true
		Tela_.recado("%s: +%d pontos de talento" % [m[1], Dados.ler("PONTOS_META")])
		Som.efeito("missao")
static func telaPlantio() -> String:
	if J.criativo: return ""
	var feitas: Dictionary = J.j.metas if J.j.get("metas") else {}
	var s := Oficios.stats()
	var METAS: Array = Dados.ler("METAS")
	return ('<h3>Missões de plantação <small>%d de %d</small></h3><div class="missoes">' % [feitas.size(), METAS.size()]
		+ "".join(METAS.map(func(m): return '<div class="missao meta%s" data-meta="%s"><b>%s</b><span>%s: %s<small>%d/%d · %d pontos de talento</small></span></div>' % [" feita" if feitas.get(m[0]) else "", m[0], "✓" if feitas.get(m[0]) else "", m[1], m[2], mini(m[4], quanto(m[0])), m[4], Dados.ler("PONTOS_META")]))
		+ '</div><h3>Culturas</h3><div class="missoes">' + "".join(culturas().keys().map(func(c):
			var d: Dictionary = culturas()[c]
			var n: int = s.get("h_" + c, 0)
			return '<div class="missao cultura%s" data-cultura="%s"><img src="%s" alt="" width="28" height="28"><span>%s<small>%s</small></span></div>' % [" feita" if n else "", c, Tela_.ico(d.fruto), d.n, "%d colheitas · melhor: %s" % [n, Dados.ler("NOME_Q")[s.get("q_" + c, 0)]] if n else "Ainda não colhida"])) + "</div>")
