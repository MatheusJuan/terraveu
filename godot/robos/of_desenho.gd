class_name OfDesenho
# Porte do desenho de src/frentes/35-oficina-b-modelos.js, b2-mesa.js e c2-mesa.js: terminal com holograma, mesa, ponte, garra, peça no ar e contorno do que falta.
static var OF_CAIXAS: Dictionary = Dados.ler("OF_CAIXAS") # [centro x, topo, centro z] das juntas de cada encaixe, na pose da mesa
static var _tD = null
static var bonecos := {}
const LUZ := Vector3(15, 15, 15)

static func ponto(M: Transform3D, x: float, y: float, z: float, a: float, b: float, c: float, cor: Vector3, brilho: float, redondo := .5) -> void:
	Desenho.peca(M * Mat.monta(x, y, z, 0, 0, 0, a, b, c), cor, LUZ, {"redondo": redondo, "brilho": brilho})
# Robô de mentira, só para posar: pousado e quieto, como na estação dele.
static func boneco(tipo: String, est := "esperando", onde := "") -> Dictionary:
	if not bonecos.has(tipo + onde):
		var r := {"t": tipo, "k": "of", "e": [0, 0, 0], "p": Vector3(.5, Robos.RO_PISO, .5), "yaw": 0.0, "bat": 50, "vida": 24, "slots": [], "cel": [null], "tarefa": null, "lig": true, "op": {}, "falta": [], "agua": 0, "_": {"pensa": 0, "s": 1.3}}
		bonecos[tipo + onde] = r
	bonecos[tipo + onde].est = est
	return bonecos[tipo + onde]
static func OF_desenha(t: float) -> void:
	var c := RoDesenho.camera()
	var dt := RoPoses.trava(t - (_tD if _tD != null else t), 0, .1)
	_tD = t
	for k in Oficina.o.modulos:
		var e := Robos.deChave(k)
		var m: Dictionary = Oficina.o.modulos[k]
		if Vector2(e[0] - c.x, e[2] - c.z).length() > 70 or not Robos.RO_chunk(e[0], e[2]): continue
		if m.m == "pesquisa": OF_desenhaTerminal(e, m.yaw, t)
		else: OF_desenhaMesa(k, m, t, dt)

# O terminal com a árvore de verdade: nove luzes, uma por projeto, na ordem dos três ramos.
static func OF_desenhaTerminal(e: Array, yaw: float, t: float) -> void:
	var o := Oficina.o
	var p := Vector3(e[0] + .5, e[1], e[2] + .5)
	var base := Mat.monta(p.x, p.y, p.z, 0, yaw, 0)
	var M := {}
	RoPoses._por(M, "pe", null, 0, 0, 0)
	RoPoses._por(M, "painel", "pe", 0, .8, 0, -.56)
	RoPoses._por(M, "projetor", "pe", 0, .72, .2)
	RoDesenho.juntas("of_terminal", base, M, Ar.luzEm(p + Vector3(0, .9, 0)))
	var painel: Transform3D = base * M.painel
	var x := 0
	for ramo in OfRegras.OF_RAMOS.values():
		for i in ramo[1].size():
			var q: String = ramo[1][i]
			var feito := OfRegras.OF_feito(o, q)
			var agora: bool = o.estudo != null and o.estudo.t == q
			var X := (x - 1) * -.2
			var Z: float = -.12 + i * .12
			var liga: bool = i > 0 and OfRegras.OF_feito(o, ramo[1][i - 1])
			ponto(painel, X, .044, Z, .05, .014, .05, Vector3(.3, 1.5, 1.2) if feito else Vector3(1.9, 1.1, .3) if agora else Vector3(.16, .2, .27), 1.1 * (.8 + sin(t * 5) * .5 if agora else 1.0) if feito or agora else .15, .9)
			if i: ponto(painel, X, .042, Z - .06, .014, .008, .06, Vector3(.25, 1.1, .9) if liga else Vector3(.13, .16, .22), .8 if liga else .1, .2)
		x += 1
	# Imagem do autômato em estudo: cresce junta por junta, de baixo para cima, conforme o estudo anda.
	var s = o.estudo
	if not s: return
	var k: float = 1 - s.resta / float(OfRegras.OF_PROJETOS[s.t].seg)
	var r := boneco(s.t)
	r.yaw = 0.0
	var G := RoPoses.pose(r, t, 0)
	var fora: Dictionary = G.fora.duplicate()
	var js: Array = RoDesenho.JUNTAS["robo_" + s.t].filter(func(j): return not fora.get(j))
	js.sort_custom(func(a, b): return G.M[a].origin.y < G.M[b].origin.y)
	for i in js.size():
		if float(i) / js.size() > k: fora[js[i]] = true
	RoDesenho.juntas("robo_" + s.t, base * M.projetor * Mat.monta(0, .3 + sin(t * 1.4) * .012, -.1, 0, t * .7, 0, .42, .42, .42), G.M, LUZ, fora, Color(.05, .34, .33, .22 + sin(t * 9) * .03))

static func OF_poseMesa(giro: float, abre: float) -> Dictionary:
	var M := {}
	RoPoses._por(M, "base", null, 0, 0, 0)
	RoPoses._por(M, "disco", null, 0, 0, 0, 0, giro)
	for i in 4:
		RoPoses._por(M, "g%d" % i, null, 0, .25, 0, 0, i * PI / 2 + PI / 4)
		RoPoses._por(M, "p%d" % i, "g%d" % i, 0, 0, .385, abre * .95)
	return M
static func OF_posePonte(c: Dictionary, balanco: float) -> Dictionary:
	var M := {}
	var L: float = 2.64 - c.y
	RoPoses._por(M, "trilhos", null, 0, 0, 0)
	RoPoses._por(M, "ponte", null, c.x, 0, 0)
	RoPoses._por(M, "carrinho", "ponte", 0, 0, c.z)
	RoPoses._por(M, "cabo", "carrinho", 0, 2.67, 0, balanco * .5, 0, balanco, [1, L, 1])
	RoPoses._por(M, "garra", null, c.x + sin(balanco) * L, c.y, c.z - sin(balanco * .5) * L, balanco * .5, 0, balanco)
	for i in 3:
		RoPoses._por(M, "e%d" % i, "garra", 0, -.13, 0, 0, i * TAU / 3, 0)
		RoPoses._por(M, "d%d" % i, "e%d" % i, 0, 0, .1, -.12 - minf(1, c.aberta) * .75)
	return M
static func OF_caixa(M: Dictionary, tipo: String, passo: int) -> Array:
	if passo < 4: return OF_CAIXAS[tipo][passo]
	var l: Array = Dados.ler("OF_LUGAR")[tipo]
	var p: Vector3 = M[l[0]] * Vector3(l[1], l[2], l[3])
	return [p.x, p.y + (l[5] if l.size() > 5 else .16), p.z]

static func OF_desenhaMesa(k: String, m: Dictionary, t: float, dt: float) -> void:
	var e := Robos.deChave(k)
	var v := Oficina.OF_vis(k)
	var of = v.of
	var d: int = of.d if of else 0
	var luz: Vector3 = Ar.luzEm(Vector3(e[0] + .5, e[1] + .8, e[2] + .5))
	var base := Mat.monta(e[0] + .5, e[1], e[2] + .5, 0, -d * PI / 2 if of else m.yaw, 0)
	var T_: Dictionary = OfRegras.OF_T
	var anda: bool = v.T != null
	v.giro = v.giro + dt * .55 if m.pronto and not (v.passo == 4 and anda) else v.giro * exp(-dt * 4)
	v.abre += ((1.0 if m.pronto or not m.passo else 0.0) - v.abre) * (1 - exp(-dt * 6))
	RoDesenho.juntas("of_mesa", base, OF_poseMesa(v.giro, v.abre), luz)
	if not of or not of.pronta:
		if of: OF_contorno(e, of, t)
		return
	var P = OfRegras.OF_MONTA[m.t] if m.t else null
	var caixa := [0.0, .5, 0.0]
	var G := {}
	if m.t:
		var q := boneco(m.t, "desligado" if m.passo > 2 else "sem_bateria", "mesa")
		if not q.has("assentou"): # a pose leva um instante para assentar, e a altura da garra sai dela
			q.assentou = true
			for i in range(60, 0, -1): RoPoses.pose(q, t - i * .1, .1)
		G = RoPoses.pose(q, t, dt)
		caixa = OF_caixa(G.M, m.t, v.passo if anda else mini(m.passo, 3))
		v.topo = caixa[1]
	# Garra. O percurso é o de OF_curso; parada, ela descansa num canto e, quando a oficina acende, a ponte corre a travessa uma vez.
	var bau := OfRegras.OF_gira(of.bau, (4 - d) % 4)
	var baixa: float = P.get("afunda", 0) if P and (v.passo if anda else m.passo) == 0 else 0.0 # o chassi pousa mais baixo quando ainda não tem pernas
	var c := OfRegras.OF_curso(v.T, [bau[0], bau[2]], 1.24, .334 - baixa + caixa[1] + .3, [-caixa[0], -caixa[2]]) if anda else {"x": OfRegras.OF_DESCANSO[0] + (sin(v.nasce / 4 * PI) * 2.1 if v.nasce < 4 else 0.0), "z": OfRegras.OF_DESCANSO[1], "y": OfRegras.OF_ALTO, "aberta": .55, "leva": false}
	var vx: float = (c.x - v.cx) / dt if dt > 0 else 0.0
	v.cx = c.x
	v.bal += (RoPoses.trava(vx * -.05, -.12, .12) - v.bal) * (1 - exp(-dt * 5))
	var H := OF_posePonte(c, v.bal + sin(t * 2.1) * .006)
	RoDesenho.juntas("of_ponte", base, H, luz)
	ponto(base * H.carrinho, .11, 2.895, .02, .045, .045, .045, Vector3(2.2, 1.1, .2) if anda else Vector3(.3, 1.4, 1.1), 1 + sin(t * 9) * .6 if anda else .7, .9)
	if not m.t: return
	var sem: float = P.get("afunda", 0) * (0.0 if m.passo > 1 else 1 - OfRegras.OF_liso(T_.encaixa - .7, T_.encaixa, v.T) if anda and v.passo == 1 else 1.0)
	var rb := base * Mat.monta(0, .334 - sem, 0, 0, PI + v.giro, 0)
	var modelo: String = "robo_" + m.t
	var tem := {}
	for i in m.passo if m.passo < 4 else 4:
		for j in P[OfRegras.OF_PASSOS[i]].juntas: tem[j] = true
	var so := func(l) -> Dictionary: # esconde tudo que não está em l
		var f: Dictionary = G.fora.duplicate()
		for j in RoDesenho.JUNTAS[modelo]:
			if not j in l: f[j] = true
		return f
	RoDesenho.juntas(modelo, rb, G.M, luz, so.call(tem))
	var sobe := OfRegras.OF_liso(T_.leva - .3, T_.encaixa, v.T if anda else 0.0)
	var pilha := func(mb: Transform3D, y: float) -> void: Desenho.parte("of_bateria", "pilha", mb * G.M[P.pilha[0]] * Mat.monta(P.pilha[1], P.pilha[2] + y, P.pilha[3]), luz)
	var esp = m.robo.get("esp") if m.get("robo") else null
	if esp and not (v.passo == 4 and anda and v.T > T_.leva and not v.feito): RoDesenho.OF_desenhaEsp({"t": m.t, "esp": esp}, G.M, rb, luz) # a antiga sai quando a nova chega
	if m.passo == 3: pilha.call(rb, -.17 * sobe if anda and v.passo == 3 else 0.0)
	if anda and c.leva and not v.feito: # a peça no ar: as próprias juntas do robô, deslocadas pelo que falta para a garra chegar ao encaixe
		var no := base * Mat.monta(c.x + caixa[0], c.y - (.334 + caixa[1] + .3), c.z + caixa[2]) * Mat.monta(0, .334, 0, 0, PI + v.giro, 0)
		var js: Array = [] if v.passo > 3 else P[OfRegras.OF_PASSOS[v.passo]].juntas
		var baixo: Array = P.get("baixo", [])
		var cima := js.filter(func(j): return not j in baixo)
		if cima.size():
			RoDesenho.juntas(modelo, no, G.M, luz, so.call(cima))
			var g: Vector3 = base * Vector3(c.x, c.y - .2, c.z)
			for j in cima:
				var p: Vector3 = G.M[j].origin
				if Vector2(p.x - caixa[0], p.z - caixa[2]).length() >= .2: RoDesenho.barra(g, no * p + Vector3(0, .05, 0), .014, Vector3(.62, .66, .74), LUZ, {"redondo": .2, "brilho": 0})
		elif v.passo > 3: RoDesenho.OF_desenhaEsp({"t": m.t, "esp": v.esp}, G.M, no, luz)
		else: pilha.call(no, 0.0)
		var b := baixo.filter(func(j): return j in js)
		if b.size() and v.T > T_.sobe: RoDesenho.juntas(modelo, Transform3D(rb.basis, rb.origin - Vector3(0, .42 * (1 - sobe), 0)), G.M, luz, so.call(b))
	if m.passo > 2:
		var cor := RoDesenho.RO_corDe({"t": m.t, "est": "carregando" if m.pronto else "sem_energia"})
		var pulsa := .35 + sin(t * 1.6) * .25 if m.pronto else .4
		for l in RoDesenho.RO_LUZES[m.t]:
			if tem.has(l[0]): ponto(rb * G.M[l[0]], l[1], l[2], l[3], l[4], l[4], l[4], cor, pulsa, .9)
	if m.pronto:
		if m.t == "explorador": Desenho.parte(modelo, "lente", rb * G.M.lente, luz, 1, Color(.2, .2, .22, .05))
		RoDesenho.RO_rosto(boneco(m.t, "desligado", "mesa"), rb * G.M.visor, luz, t)
	# Anel do momento certo: fecha até a borda do disco no instante do encaixe.
	if anda and not v.feito and not v.toque and v.T > T_.leva:
		var falta: float = (T_.encaixa - v.T) / (T_.encaixa - T_.leva)
		var certo := OfRegras.OF_certo(v.T)
		var R := .36 + falta * .62
		for i in 20: ponto(base, cos(i / 20.0 * TAU) * R, .345, sin(i / 20.0 * TAU) * R, .05, .016, .05, Vector3(.4, 2, 1.5) if certo else Vector3(1.9, 1.05, .25), 1.8 if certo else .9, .6)
# Contorno do que falta: quadro no chão para o piso, moldura em pé para as vigas e uma caixa para o baú. Bloco errado no lugar fica coral.
static func OF_contorno(e: Array, of: Dictionary, t: float) -> void:
	if Vector2(J.j.p.x - e[0] - .5, J.j.p.z - e[2] - .5).length() > 10: return
	var br := .32 + sin(t * 3) * .12
	var COR := {"piso": Vector3(.35, .6, 1.1), "viga": Vector3(1.2, .62, .14), "bau": Vector3(.2, 1, .8), "tampa": Vector3(1.4, .16, .14)}
	var risca := func(a: Vector3, b: Vector3, cor: Vector3) -> void: RoDesenho.barra(a, b, .035, cor, LUZ, {"redondo": .2, "brilho": br})
	for f in of.falta + of.tampa.map(func(p): return p + ["tampa"]):
		var id: int = J.m.pegar(e[0] + f[0], e[1] + f[1], e[2] + f[2])
		var cor: Vector3 = COR.tampa if f[3] != "tampa" and Robos.SOLIDO[id] and f[3] != "piso" else COR[f[3]]
		var o := Vector3(e[0] + f[0], e[1] + f[1], e[2] + f[2])
		var c := [Vector3(.06, 0, .06), Vector3(.94, 0, .06), Vector3(.94, 0, .94), Vector3(.06, 0, .94)]
		for i in 4:
			var a: Vector3 = o + c[i]
			var b: Vector3 = o + c[(i + 1) % 4]
			if f[3] == "piso":
				risca.call(a + Vector3(0, 1.02, 0), b + Vector3(0, 1.02, 0), cor)
				continue
			risca.call(a + Vector3(0, .02, 0), a + Vector3(0, .98, 0), cor)
			if f[3] != "viga" or f[1] == 2: risca.call(a + Vector3(0, .98, 0), b + Vector3(0, .98, 0), cor)
