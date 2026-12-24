class_name Construir
# Porte de src/jogo.js: quebrar, colher, peças de dois blocos, árvores que tombam e baús que abrem. Trocar bloco é Blocar.por().

static var blocos: Array = Itens.blocos
static var itens: Dictionary = Itens.itens
static var B: Dictionary = Dados.ler("B")
static var CAMA: Array = Dados.ler("CAMA")
static var FOLHAS_DE: Dictionary = Dados.ler("FOLHAS_DE")
static var VEIOS: Array = Dados.ler("VEIOS")
static var DURA_QUEDA: float = Dados.ler("DURA_QUEDA")
static var corMedia: Array = Dados.ler("corMedia")
const DIR: Array[Vector3i] = [Vector3i(1, 0, 0), Vector3i(-1, 0, 0), Vector3i(0, 1, 0), Vector3i(0, -1, 0), Vector3i(0, 0, 1), Vector3i(0, 0, -1)]
const CRUZ := [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]

static func chave(cx: int, cz: int) -> int: return (cx + 32768) * 65536 + (cz + 32768)
static func chaveDe(x: int, y: int, z: int) -> String: return "%d,%d,%d" % [x, y, z]
static func deChave(k: String) -> Array: return Array(k.split(",")).map(func(v): return int(v))
static func ehBau(id: int) -> bool: return blocos[id].get("vira", {}).get("k") == "bau"
static func giroDe(id: int): # giro que leva a frente do modelo (+z) para a direção do bloco, ou null
	if not blocos[id].get("vira"): return null
	var d: Array = CAMA[blocos[id].vira.d]
	return atan2(d[0], d[1])

# ---------- a ferramenta ----------
static func usarFerr(n: int = 1) -> void:
	var s = Jogador_.mao()
	if J.criativo or not s or not s.get("d"): return
	s.d -= n
	var it: Dictionary = itens[s.k]
	if s.d > 0 and not s.get("avisou") and s.d <= it.dur * .12:
		s.avisou = 1
		Tela_.recado("%s está quase quebrando" % it.n)
		Som.efeito("quaseQuebra")
	if s.d <= 0:
		J.j.inv[J.j.sel] = null
		Som.efeito("quebrou")
		Tela_.recado("%s quebrou" % it.n)

# O que a mão faz neste bloco: a multiferramenta troca de módulo sozinha.
static func emUso(id: int):
	var s = Jogador_.mao()
	if not s: return null
	if s.k != "multi": return itens[s.k]
	var ferr = blocos[id].get("ferr")
	return Itens.ferramenta(J.j.mod, J.j.fixo if J.j.get("fixo") else ferr if ferr else "pic")

# A multiferramenta evolui só pelos módulos: talentos valem para a mão e as ferramentas comuns.
static func bonus(k: String, passo: float) -> float: return 0.0 if Jogador_._k() == "multi" else Base.tal(k) * passo

static func tempoDe(id: int) -> float:
	var b: Dictionary = blocos[id]
	var it = emUso(id)
	var certo: bool = b.get("ferr") and it and it.get("ferr") == b.ferr
	return b.dureza * (1.0 / it.vel if certo else 2.4 if b.get("nivel") else 1.5 if b.get("ferr") else 1.0) / (1 + bonus("minerar", .15)) * (2.5 if J.subm else 1.0) * .8

static func colhe(id: int) -> bool:
	var b: Dictionary = blocos[id]
	var it = emUso(id)
	return not b.get("nivel") or (it and it.get("ferr") == b.ferr and it.nivel >= b.nivel)

static func quebrar(x: int, y: int, z: int, natural := false) -> void:
	if J.bau and J.bau.celulas.any(func(c): return c[0] == x and c[1] == y and c[2] == z): fimDoBau()
	var id: int = J.m.pegar(x, y, z)
	if not id: return
	var b: Dictionary = blocos[id]
	var c := Vector3(x + .5, y + .4, z + .5)
	var pode := natural or colhe(id)
	if not natural and not J.criativo and derrubar(x, y, z, id): return
	# Árvore do Véu que chega aqui (construtor ou quebra sem jogador) sai inteira.
	if b.get("tronco"):
		var celulas = arvoreDoVeu(x, y, z)
		if celulas:
			for q in celulas:
				Blocar.por(q[0], q[1], q[2], 0)
				J.cresce.erase(chaveDe(q[0], q[1], q[2]))
			Som.efeitoBloco(id, true)
			Ar.estilhaco(x, y, z, id, 14)
			if pode and not J.criativo:
				Jogador_.soltar(Itens.novo(b.drop, celulas.size()), c)
				presentes(b.tronco, Vector3(x + .5, y + .6, z + .5))
			return
	var par = parDe(x, y, z, id)
	Blocar.por(x, y, z, B.agua if b.get("submersa") else 0)
	if par: Blocar.por(par[0], par[1], par[2], 0)
	Som.efeitoBloco(id, true)
	Ar.estilhaco(x, y, z, id, 14)
	if b.k.begins_with("catre") and J.j.cama and ([x, y, z] == J.j.cama or par == J.j.cama): J.j.cama = null
	if not pode or J.criativo: return
	var d := []
	if b.get("drop"): d.append([b.drop, 2 + int(Itens.aleatorio() * 2) if b.k == "arbusto" else 1])
	var mato: bool = b.k == "capim" or b.get("mato", false)
	if mato and Itens.aleatorio() < .28: d.append(["semente", 1])
	if b.get("folha"):
		if Itens.aleatorio() < .1: d.append(["graveto", 1])
		if Itens.aleatorio() < .05: d.append(["bagas", 1])
	if b.get("cultura"):
		var l = Fazenda.colher(x, y, z, id)
		if l: d.append_array(l)
	if b.get("folha") and Itens.aleatorio() < .025: d.append(["muda_fruta", 1])
	if mato:
		var ouro: bool = J.m.pegar(x, y - 1, z) == B.relva_ouro
		var r := Itens.aleatorio()
		if ouro and r < .09: d.append(["semente_algodao", 1])
		elif not ouro and r < .03: d.append(["semente_abobora", 1])
		elif r < .045: d.append(["cenoura", 1])
	if b.k == "cascalho" and Itens.aleatorio() < .25: d.append(["lasca", 2])
	if b.get("xp") and not natural:
		Jogador_.ganhar(b.xp)
		if Itens.aleatorio() < Base.tal("sorte") * .08: d[0][1] += 1
	for q in d: Jogador_.soltar(Itens.novo(q[0], q[1]), c)
	J.cresce.erase(chaveDe(x, y, z))

# ---------- peças de dois blocos ----------
# A outra metade de uma porta, cama ou baú grande, se ainda estiver lá: [x, y, z] ou null.
static func parDe(x: int, y: int, z: int, id: int):
	var b: Dictionary = blocos[id]
	if b.get("porta"):
		var Y := y + (-1 if b.porta.get("cima") else 1)
		var o = blocos[J.m.pegar(x, Y, z)].get("porta")
		return [x, Y, z] if o and o.eixo == b.porta.eixo and o.get("cima", false) != b.porta.get("cima", false) else null
	var tipo := "cama" if b.get("cama") else "bauG" if b.get("bauG") else ""
	if not tipo: return null
	var q: Dictionary = b[tipo]
	var s := -1 if q.cabeca else 1
	var p := [x + CAMA[q.d][0] * s, y, z + CAMA[q.d][1] * s]
	var o = blocos[J.m.pegar(p[0], p[1], p[2])].get(tipo)
	return p if o and o.d == q.d and o.cabeca != q.cabeca else null

# Abre ou fecha a coluna inteira da porta.
static func abrirPorta(x: int, y: int, z: int) -> void:
	var eixo: String = blocos[J.m.pegar(x, y, z)].porta.eixo
	var outro := "z" if eixo == "x" else "x"
	var mesma := func(Y: int) -> bool: return blocos[J.m.pegar(x, Y, z)].get("porta", {}).get("eixo") == eixo
	while mesma.call(y - 1): y -= 1
	while mesma.call(y):
		Blocar.por(x, y, z, B["porta_" + outro + ("_cima" if blocos[J.m.pegar(x, y, z)].porta.get("cima") else "")])
		y += 1

# ---------- derrubada de árvores ----------
# Só conta o que a geração criou: tronco posto pelo jogador está em J.ed, e construção não desaba.
static func posto(x: int, y: int, z: int) -> bool: return J.ed.get(chave(x >> 4, z >> 4), {}).has(x & 15 | (z & 15) << 4 | y << 8)
static func madeiraDe(v: int) -> int: return B[blocos[v].casca] if blocos[v].get("casca") else v

# { troncos, folhas } da árvore, ou null se não é árvore da natureza.
static func acharArvore(x0: int, y0: int, z0: int, id: int):
	id = madeiraDe(id)
	var folha = FOLHAS_DE.get(str(id))
	if folha == null or posto(x0, y0, z0): return null
	var troncos: Array[Vector3i] = [Vector3i(x0, y0, z0)]
	var visto := {troncos[0]: true}
	var temFolha := false
	var q := 0
	while q < troncos.size() and troncos.size() < 48:
		for dx in range(-1, 2):
			for dy in range(-1, 2):
				for dz in range(-1, 2):
					var c := troncos[q] + Vector3i(dx, dy, dz)
					var v: int = J.m.pegar(c.x, c.y, c.z)
					if v == folha: temFolha = true
					if madeiraDe(v) != id or visto.has(c) or absi(c.x - x0) > 1 or absi(c.z - z0) > 1 or posto(c.x, c.y, c.z): continue
					visto[c] = true
					troncos.append(c)
		q += 1
	if not temFolha: return null
	# Copa: folhas ligadas ao tronco e mais perto dele do que de outra árvore do mesmo tipo.
	var topo := y0
	for t in troncos: topo = maxi(topo, t.y)
	var outros: Array[Vector2] = []
	for dx in range(-7, 8):
		for dz in range(-7, 8):
			for y in range(topo - 4, topo + 2):
				if madeiraDe(J.m.pegar(x0 + dx, y, z0 + dz)) == id and not visto.has(Vector3i(x0 + dx, y, z0 + dz)):
					outros.append(Vector2(x0 + dx, z0 + dz))
					break
	var folhas: Array[Vector3i] = []
	var fila := []
	for t in troncos: fila.append([t, 0])
	q = 0
	while q < fila.size() and folhas.size() < 420:
		var n: int = fila[q][1]
		if n < 6:
			for d in DIR:
				var c: Vector3i = fila[q][0] + d
				if visto.has(c) or J.m.pegar(c.x, c.y, c.z) != folha: continue
				visto[c] = true
				var aqui := Vector2(c.x, c.z)
				var meu := aqui.distance_to(Vector2(x0, z0))
				if meu > 6 or outros.any(func(o): return aqui.distance_to(o) < meu): continue
				folhas.append(c)
				fila.append([c, n + 1])
		q += 1
	return {"troncos": troncos, "folhas": folhas}

# No original refaz na hora as malhas tocadas. Aqui Mundo.mudar() já marca as fatias sujas, e a frente mundo as refaz no quadro.
static func remalhar(_chaves) -> void: pass

# ---------- baú abrindo ----------
static func idAberto(id: int) -> int: return B[blocos[id].k.replace("bau_g", "bau_gab")] if blocos[id].get("bauG") else B[blocos[id].k + "_ab"]

# Troca só o desenho do bloco, sem registrar edição no mundo.
static func trocarVisual(celulas: Array, ids: Array) -> void:
	for i in celulas.size(): J.m.mudar(celulas[i][0], celulas[i][1], celulas[i][2], ids[i])

static func abrirBau(celulas: Array, chaveBau: String) -> void:
	fimDoBau()
	var ids := celulas.map(func(c): return J.m.pegar(c[0], c[1], c[2]))
	var c := Vector3.ZERO
	for q in celulas: c += Vector3(q[0] + .5, q[1], q[2] + .5) / celulas.size()
	var dx: float = J.j.p.x - c.x
	var dz: float = J.j.p.z - c.z
	var emX: bool = celulas[0][2] == celulas[1][2] if celulas.size() > 1 else absf(dz) >= absf(dx)
	var giro = giroDe(ids[0])
	if giro == null: giro = atan2(0.0, -1.0 if dz < 0 else 1.0) if emX else atan2(-1.0 if dx < 0 else 1.0, 0.0)
	J.bau = {"celulas": celulas, "ids": ids, "k": chaveBau, "t": 0.0, "alvo": 1, "c": c, "yaw": giro, "larg": 1.88 if celulas.size() > 1 else .88}
	trocarVisual(celulas, ids.map(idAberto))
	Jogador_.som("bau")
	J.golpe = 1.0

static func fimDoBau() -> void:
	var b = J.bau
	if not b: return
	J.bau = null
	trocarVisual(b.celulas, b.ids)

# ---------- árvores do Véu ----------
# Da célula mirada até a base, e todos os caules acima dela.
static func arvoreDoVeu(x: int, y: int, z: int):
	var t = blocos[J.m.pegar(x, y, z)].get("tronco")
	var caule := func(Y: int) -> bool:
		var b: Dictionary = blocos[J.m.pegar(x, Y, z)]
		return b.get("oca", false) and b.get("tronco") == t
	var base := y
	while base > 1 and blocos[J.m.pegar(x, base, z)].get("oca") and blocos[J.m.pegar(x, base - 1, z)].get("tronco") == t: base -= 1
	if blocos[J.m.pegar(x, base, z)].get("arvore") != t: return null
	var celulas := [[x, base, z]]
	while caule.call(base + celulas.size()): celulas.append([x, base + celulas.size(), z])
	return celulas

# O que a árvore solta além da madeira: muda para replantar, gravetos e, na lumeira, a muda da macieira.
static func presentesDe(tipo: String) -> Array:
	if tipo == "lume": return [["geleia_lume", 1]] if Itens.aleatorio() < .5 else [] # o Lume-gigante não tem muda
	var l := [["muda_" + tipo, 2 if Itens.aleatorio() < .25 else 1]]
	var d := func(chance: float, k: String, n := 1):
		if Itens.aleatorio() < chance: l.append([k, n])
	d.call(.8, "graveto", 1 + int(Itens.aleatorio() * 2))
	if tipo == "lumeira":
		d.call(.35, "muda_fruta")
		d.call(.5, "tronco_mar_musgo")
	if tipo == "chorao":
		d.call(.4, "bagas")
		d.call(.5, "tronco_rubro_musgo")
	return l

static func presentes(tipo: String, p: Vector3) -> void:
	for q in presentesDe(tipo): Jogador_.soltar(Itens.novo(q[0], q[1]), p)

static func _paraLonge(dx: float, dz: float) -> Array: return [-1 if dx < 0 else 1, 0] if absf(dx) > absf(dz) else [0, -1 if dz < 0 else 1]

# Tira a árvore inteira e faz a cena da queda para longe de quem corta. Com madeira 0 é só a cena: nada cai no chão.
static func tombarDoVeu(celulas: Array, de: Vector3, madeira: int) -> void:
	var b: Array = celulas[0]
	var id: int = J.m.pegar(b[0], b[1], b[2])
	var luz = Ar.luzEm(Vector3(b[0] + .5, b[1] + 2.5, b[2] + .5))
	var chaves := {}
	for c in celulas:
		Blocar.por(c[0], c[1], c[2], 0, false)
		J.cresce.erase(chaveDe(c[0], c[1], c[2]))
		for u in CRUZ: chaves[chave(c[0] + u[0] >> 4, c[2] + u[1] >> 4)] = true
	remalhar(chaves)
	var pecas := []
	for i in celulas.size(): pecas.append([0, i, 0, id])
	var o := Vector3(b[0] + .5, b[1], b[2] + .5)
	var malha: MeshInstance3D = null
	if Partes.cam and luz != null: # sem câmera não há cena: é prova de conta
		malha = MeshInstance3D.new()
		malha.mesh = Terreno.arvore(id, b[0], b[2], [luz[0], luz[1], luz[2]])
		malha.position = o
		Partes.cam.get_parent().add_child(malha)
		MapaSol.espelha(malha, "planta", true)
	J.quedas.append({"o": o, "dir": _paraLonge(b[0] + .5 - de.x, b[2] + .5 - de.z), "pecas": pecas, "t": 0.0, "madeira": madeira, "tronco": B[blocos[id].drop], "folhas": 0, "malha": malha, "tipo": blocos[id].arvore})

static func derrubarDoVeu(x: int, y: int, z: int) -> bool:
	var celulas = arvoreDoVeu(x, y, z)
	if not celulas: return false
	var id: int = J.m.pegar(celulas[0][0], celulas[0][1], celulas[0][2])
	tombarDoVeu(celulas, J.j.p, celulas.size())
	_gastarSerra(id, celulas.size())
	return true

static func _gastarSerra(id: int, n: int) -> void:
	for i in range(1, n):
		var it = emUso(id)
		if not it or it.get("ferr") != "mac": break
		usarFerr()
	Som.efeitoBloco(id, true)
	Som.efeito("estala")

static func derrubar(x: int, y: int, z: int, id: int) -> bool:
	if blocos[id].get("tronco"): return derrubarDoVeu(x, y, z)
	var a = acharArvore(x, y, z, id)
	if not a: return false
	var base := y
	for t in a.troncos: base = mini(base, t.y)
	var chaves := {}
	var pecas := []
	for c: Vector3i in a.troncos + a.folhas:
		pecas.append([c.x - x, c.y - base, c.z - z, J.m.pegar(c.x, c.y, c.z)])
		Blocar.por(c.x, c.y, c.z, 0, false)
		for u in CRUZ: chaves[chave(c.x + u[0] >> 4, c.z + u[1] >> 4)] = true
	remalhar(chaves)
	# Cai para longe do jogador, num dos quatro lados.
	J.quedas.append({"o": Vector3(x + .5, base, z + .5), "dir": _paraLonge(x + .5 - J.j.p.x, z + .5 - J.j.p.z), "pecas": pecas, "t": 0.0, "madeira": a.troncos.size(), "tronco": madeiraDe(id), "folhas": a.folhas.size()})
	_gastarSerra(id, a.troncos.size())
	return true

static func anguloQueda(q: Dictionary) -> float: return PI / 2 * minf(1, pow(q.t / DURA_QUEDA, 2.4))

# Posição de um ponto da árvore depois de tombar em torno da base.
static func tombado(q: Dictionary, x: float, y: float, z: float) -> Vector3:
	var a := anguloQueda(q)
	var c := cos(a)
	var s := sin(a)
	var dx: float = q.dir[0]
	var dz: float = q.dir[1]
	var frente := x * dx + z * dz
	var lado := x * -dz + z * dx
	var cima := y + .5
	var f := frente * c + cima * s
	var h := cima * c - frente * s
	return Vector3(q.o.x + dx * f - dz * lado, q.o.y + h, q.o.z + dz * f + dx * lado)

# Onde as madeiras caem: em pilhas ao longo do tronco deitado, sempre em espaço livre.
static func madeiraNoChao(q: Dictionary) -> Array:
	var l := []
	var alto := 0
	for p in q.pecas: alto = maxi(alto, p[1])
	var k: String = blocos[q.tronco].drop
	var n: int = q.madeira
	var i := 0
	while n > 0:
		var q2 := mini(3, n)
		n -= q2
		var d := mini(alto, 1 + i * 2)
		var p := Vector3(q.o.x + q.dir[0] * d, q.o.y + .4, q.o.z + q.dir[1] * d)
		for s in 8:
			if not Blocos.SOLIDO[Jogador_._em(p)]: break
			p.y += 1
		l.append({"s": Itens.novo(k, q2), "p": p, "v": Vector3(0, 2, 0), "l": .13, "h": .26, "id": 0.0})
		i += 1
	return l

static func quedas(dt: float) -> void: J.quedas = J.quedas.filter(_queda.bind(dt))

static func _queda(q: Dictionary, dt: float) -> bool:
	q.t += dt
	if q.t < DURA_QUEDA: return true
	J.solto.append_array(madeiraNoChao(q))
	while J.solto.size() > 160: J.solto.pop_front()
	if q.has("tipo"): # do Véu
		if q.get("malha") is Node: q.malha.queue_free()
		if q.madeira: presentes(q.tipo, tombado(q, 0, q.madeira, 0))
	for i in q.folhas:
		var p: Array = q.pecas[q.madeira + i]
		if Itens.aleatorio() < .03: Jogador_.soltar(Itens.novo("graveto"), tombado(q, p[0], p[1], p[2]))
		if Itens.aleatorio() < .015: Jogador_.soltar(Itens.novo("bagas"), tombado(q, p[0], p[1], p[2]))
	for i in range(0, q.pecas.size(), 3):
		var w: Array = q.pecas[i]
		var p := tombado(q, w[0], w[1], w[2])
		var c := Jogador_.cor(corMedia[blocos[w[3]].tex[1]])
		for k in 2: Ar.part(p.x, p.y, p.z, c, {"v": Vector3(Base.sorte(-2, 2), Base.sorte(1, 4), Base.sorte(-2, 2)), "vida": Base.sorte(.5, 1.1), "tam": Base.sorte(.08, .16)})
	Som.efeito("baque")
	return false

# Por que o bloco na mira não vai soltar nada (vazio quando solta).
static func faltaPara(id: int) -> String:
	var n: int = blocos[id].get("nivel", 0)
	if not n or J.criativo or colhe(id): return ""
	if Jogador_._k() == "multi": return "Precisa da Broca Mk %s" % Itens.MK[n] if J.j.mod.pic < n else "Troque para a Broca (Tab)"
	return "Precisa de picareta" + (" de %s ou melhor" % ["pedra", "cuprel", "ferrite"][n - 2] if n > 1 else "")

# O que cada nível da broca colhe: [texto, já liberado]. O original devolve HTML.
static func escadaBroca(n: int) -> Array:
	return VEIOS.map(func(v): return ["%s %s%s" % ["✓" if n >= v[1] else "✕", v[0], "" if n >= v[1] else " · Mk " + Itens.MK[v[1]]], n >= v[1]])

# O módulo acompanha o que está na mira: criatura pede lâmina, bloco pede a ferramenta dele.
static func escolherModulo() -> void:
	if Jogador_._k() != "multi" or Jogador_.agora() < (J.modoAte if J.modoAte else 0): return
	if J.j.get("fixo"): J.modo = J.j.fixo
	elif J.alvoMob: J.modo = "pic" if J.alvoMob.t == "cascudo" else "esp"
	elif J.alvo and blocos[J.alvo.id].get("ferr"): J.modo = blocos[J.alvo.id].ferr
	else: J.modo = "pic" if J.modo == "enx" or not J.modo else J.modo

static func minerar(dt: float) -> void:
	escolherModulo()
	if Jogador_.noLaser():
		J.minera = null
		return
	var a = J.alvo
	J.relQuebra = (J.relQuebra if J.relQuebra else 0.0) - dt if J.rato[0] else 0.0
	if not J.rato[0] or not a or J.alvoMob or (J.pesca and J.pesca.get("jogo")):
		J.minera = null
		return
	if blocos[a.id].dureza == INF: return
	if J.criativo:
		if J.relQuebra <= 0:
			J.relQuebra = .22
			J.golpe = 1.0
			quebrar(a.x, a.y, a.z)
		return
	var k := chaveDe(a.x, a.y, a.z)
	if not J.minera or J.minera.k != k: J.minera = {"k": k, "p": 0.0, "s": 0.0}
	var m: Dictionary = J.minera
	m.p += dt / tempoDe(a.id)
	m.s -= dt
	if J.golpe <= 0: J.golpe = 1.0
	if m.s <= 0:
		m.s = .24
		Som.efeitoBloco(a.id, false)
		Ar.estilhaco(a.x, a.y, a.z, a.id, 2, a.n)
	if m.p >= 1:
		quebrar(a.x, a.y, a.z)
		var s = Jogador_.mao()
		usarFerr(2 if s and itens[s.k].get("ferr") == "esp" else 1)
		Jogador_.gastar(.02)
		J.minera = null
