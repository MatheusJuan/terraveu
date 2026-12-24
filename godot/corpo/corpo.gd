class_name Corpo_
# Porte de src/jogo.js: itens, golpe, câmera e o desenho de cada quadro. As mãos estão em maos.gd; a gente, em gente.gd; as malhas, em partes.gd.
static var ceu := 1.0 # suav.ceu: quanto do céu chega à câmera
static var expAlvo := 1.0 # R.expAlvo
static var fov := 74.0 # OP.fov: a frente tela escreve aqui
static var dano := 0.0 # R.dano: o tranco e o vermelho de quem apanha
static var luzMao := 0.0 # uMao: lanterna na mão ou jato aceso, de 0 a 1, em pontoMao
static var pontoMao := Vector3.ZERO
static var cameraLivre: Callable # (câmera, dt): menu e foto conduzem a câmera por aqui
static var _suavY = null

# ---------- o que várias funções pedem ----------
static func num(v, d := 0.0) -> float: return float(v) if v != null else d
static var _laco = load("res://base/laco.gd")
static func t() -> float: return num(_laco.get("tempo"))
static func bl(id: int) -> Dictionary: return Dados.ler("blocos")[id]
static func B(k: String) -> int: return Dados.ler("B")[k]
static func T(nome: String) -> int:
	if not _tex: for i in _nomes().size(): _tex[_nomes()[i]] = i
	return _tex.get(nome, -1)
static var _tex := {}
static func _nomes() -> Array: return Texturas.info.nomes if Texturas.info else JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json")).nomes
static func luz(p: Vector3) -> Vector3:
	var l = Ar.luzEm(p)
	if l is Vector3: return l
	if J.m == null: return Vector3(15, 0, 0)
	return Vector3(J.m.luz(floori(p.x), floori(p.y), floori(p.z), 0), J.m.luz(floori(p.x), floori(p.y), floori(p.z), 1), J.m.luz(floori(p.x), floori(p.y), floori(p.z), 2))
static func cor(k: String) -> Vector3: # cor fixa do jogo: "creme" de C, "cobre" de COR_MAT...
	Partes.carregar()
	for tab in ["COR_MAT", "C"]:
		if Partes.info[tab].has(k): return Gente.v3(Partes.info[tab][k])
	return Gente.v3(Partes.info[k])
# Caixa comprida de um ponto a outro, como mC.compose(meio, setFromUnitVectors(x, d), (L, e, e)).
static func entre(de: Vector3, ate: Vector3, e: float, a := 1.0) -> Transform3D:
	var d := ate - de
	var L := d.length()
	var u := d / L
	var q := Quaternion(0, 0, 1, 0) if u.x < -.999999 else Quaternion(Vector3(1, 0, 0), u)
	return Transform3D(Basis(q) * Basis.from_scale(Vector3(L * a, e, e)), (de + ate) * .5)

# ---------- fogueiras e quedas ----------
static func svgIcone(i = null) -> String:
	Partes.carregar()
	var l: Array = Partes.info.ICONES
	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="%s" fill="currentColor"/></svg>' % (i if i is String else l[i] if i != null and i < l.size() else l[0])
static func marcaDe(p) -> Dictionary:
	var l: Array = J.j.fogueiras
	for f in l:
		if Gente.v3(f.p) == Gente.v3(p): return f
	var n := 1
	while l.any(func(f): return f.nome == "Fogueira %d" % n): n += 1
	Partes.carregar()
	l.append({"p": p, "nome": "Fogueira %d" % n, "cor": (n - 1) % Partes.info.CORES.size(), "icone": 0})
	return l[-1]
static func animarBau(dt: float):
	var b = J.bau
	if not b: return
	if J.estado == "morto":
		Construir.fimDoBau()
		return
	b.t = clampf(b.t + dt * (3.2 if b.alvo else -4.0), 0, 1)
	if b.alvo and b.t >= .95 and not b.get("abriu"):
		b.abriu = true
		if J.estado == "jogo": Tela_.abrirTela("bau", b.k)
		else: b.alvo = 0
	if not b.alvo and b.t <= 0:
		Construir.fimDoBau()
		Som.efeito("bauFecha")
static func desenharBau():
	var b = J.bau
	if not b: return
	if bl(b.ids[0]).get("vira"):
		desenharTampa(b)
		return
	var c := Gente.v3(b.c)
	var ang: float = b.t * b.t * (3 - 2 * b.t) * 1.85
	var l := luz(c + Vector3(0, 1.2, 0))
	var dobradica := Mat.monta(c.x, c.y + 9 / 16.0, c.z, 0, b.yaw) * Mat.monta(0, 0, -.44, -ang)
	Partes.peca(dobradica * Mat.monta(0, .17, .44, 0, 0, 0, b.larg, .34, .88), Vector3.ONE, l, {"lado": T("bau_lado"), "topo": T("bau_topo"), "redondo": .03})
	Partes.peca(dobradica * Mat.monta(0, .07, .9, 0, 0, 0, .14, .17, .05), cor("cobre"), l, {"brilho": .15})
# src/objetos-visual.js: caixas da grade de 16 como peças, com o centro da grade na origem de m.
static func pecaObjeto(caixas: Array, m: Transform3D, e: float, l: Vector3, tex = null, mao := false) -> void:
	for q in caixas:
		var c = (T(q[6]) if q[6] is String else q[6]) if q.size() > 6 else null
		Partes.peca(m * Mat.monta(((q[0] + q[3]) / 2.0 - 8) * e, ((q[1] + q[4]) / 2.0 - 8) * e, ((q[2] + q[5]) / 2.0 - 8) * e, 0, 0, 0, (q[3] - q[0]) * e, (q[4] - q[1]) * e, (q[5] - q[2]) * e), Vector3.ONE, l, {"lado": c if c != null else tex[1], "topo": c if c != null else tex[0], "redondo": 0.0, "mao": mao})
# A tampa gira sempre no mesmo eixo, na traseira. O ângulo cabe no bloco: não entra na parede de trás nem no bloco de cima.
static func desenharTampa(b: Dictionary) -> void:
	Partes.carregar()
	var c := Gente.v3(b.celulas[0])
	var ey: float = Partes.info.EIXO[0]
	var ez: float = Partes.info.EIXO[1]
	var k: float = b.t * b.t * (3 - 2 * b.t)
	var ang := k * (.14 if Blocos.SOLIDO[J.m.pegar(int(c.x), int(c.y) + 1, int(c.z))] else 1.35)
	var l := luz(c)
	var m := Mat.monta(c.x + .5, c.y + .5, c.z + .5, 0, b.yaw)
	pecaObjeto(Partes.info.TAMPA, m * Mat.monta(0, ey / 16 - .5, ez / 16 - .5, -ang) * Mat.monta(0, .5 - ey / 16, .5 - ez / 16), 1 / 16.0, l)
	Partes.peca(m * Mat.monta(0, -.17, 0, 0, 0, 0, .68, .03, .62), Vector3(.62, .3, .07), l, {"brilho": k * .16, "redondo": .1}) # luz âmbar do conteúdo
static func desenharQuedas():
	for q in J.quedas:
		var a = Construir.anguloQueda(q)
		if a == null: return
		var rx: float = q.dir[1] * a
		var rz: float = -q.dir[0] * a
		var o := Gente.v3(q.o)
		var l := luz(o + Vector3(-q.dir[0], 3, -q.dir[1]))
		if q.get("malha"):
			q.malha.rotation = Vector3(rx, 0, rz)
			continue
		for r in q.pecas:
			var p := Gente.v3(Construir.tombado(q, r[0], r[1], r[2]))
			var tx: Array = bl(r[3]).tex
			Partes.peca(Mat.monta(p.x, p.y, p.z, rx, 0, rz), Vector3.ONE, l, {"lado": tx[1], "topo": tx[0], "redondo": 0.0})
static func labaredas(p, l: float, h: float, tempo: float):
	for i in 7:
		var a := i * 2.4 + tempo * .7
		var k := fmod(tempo * 1.6 + i * .37, 1)
		var s := (1 - k) * .2 + .04
		Partes.peca(Mat.monta(p[0] + cos(a) * (l + .08), p[1] + k * (h + .3), p[2] + sin(a) * (l + .08), 0, a, sin(tempo * 9 + i) * .25, s, s * 2.2, s), Vector3(3.2, 1.5, .25) if k < .45 else Vector3(2.6, .6, .08), Vector3(15, 15, 15), {"brilho": 1.4, "redondo": .8})

# ---------- itens ----------
# Golpe em três tempos: arma, desce com força e volta. p vai de 0 a 1.
static func poseGolpe(f: String, p: float) -> Dictionary:
	Partes.carregar()
	var g: Array = Partes.info.GOLPE[f if f in ["esp", "pa"] else "corte"]
	var o := {}
	for e in ["x", "y", "z", "rx", "rz"]:
		var a := float(g[0].get(e, 0))
		var b := float(g[1].get(e, 0))
		o[e] = 0.0 if p <= 0 or p >= 1 else a * _s(p / .25) if p < .25 else a + (b - a) * pow((p - .25) / .3, 1.6) if p < .55 else b * (1 - _s((p - .55) / .45))
	return o
static func _s(x: float) -> float: return x * x * (3 - 2 * x)
# Movimentos de ataque: arma até `antes`, chega em `fim` e volta. a é J.atq; p, o instante de 0 a 1, que o rastro também pede para trás.
static func poseAtaque(a: Dictionary, p: float) -> Dictionary:
	Partes.carregar()
	var g: Array = Partes.info.MOVIMENTOS[a.tipo]
	var o := {}
	for e in ["x", "y", "z", "rx", "ry", "rz"]:
		var u := float(g[0].get(e, 0))
		var v := float(g[1].get(e, 0))
		o[e] = 0.0 if p <= 0 or p >= 1 else u * _s(p / a.antes) if p < a.antes else u + (v - u) * ((p - a.antes) / (a.fim - a.antes)) ** 2 if p < a.fim else v * (1 - _s((p - a.fim) / (1 - a.fim)))
	return o
static func tinta(h: String) -> Vector3: return Gente.quad(h)
static func corModo() -> Vector3:
	Partes.carregar()
	var mod = J.j.get("mod") if J.j else null
	var n = mod.get(J.modo if J.modo else "pic") if mod else null
	return Gente.v3(Partes.info.COR_MK[n if n else 1])
# alvo: para onde vai o fio da vara ou a bolsa do estilingue, em pontos do mundo.
static func pecaItem(k: String, base: Transform3D, l: Vector3, naMao := false, alvo = null):
	Partes.carregar()
	var P := Partes.info
	var it: Dictionary = Dados.ler("itens")[k]
	var p := func(x: float, y: float, z: float, sx: float, sy: float, sz: float, rz := 0.0, c := Vector3.ONE, o := {}) -> void:
		o.mao = naMao
		Partes.peca(base * Mat.monta(x, y, z, 0, 0, rz, sx, sy, sz), c, l, o)
	if k == "multi":
		multiferramenta(p, base, l, naMao)
		return
	var chave: String = P.base[k]
	if P.partes.has("item/" + chave):
		Partes.por("item/" + chave, base, l, Partes.NA_MAO if naMao else Partes.NO_MUNDO)
		if k == "estilingue":
			if naMao or alvo != null: elastico(base, l, null if naMao else alvo)
			else: p.call(0, .33, 0, .4, .03, .03, 0, cor("osso"))
		elif k == "vara": Maos.fioDaVara(base, l, naMao, alvo)
		return
	var cabo := cor("CABO")
	if k == "fogueira":
		for q in [[-.3, 0], [.3, 0], [0, -.3], [0, .3]]: p.call(q[0], -.24, q[1], .24, .18, .24, 0, cor("pedra"), {"redondo": .5})
		p.call(0, -.16, .09, .66, .12, .12, 0, cabo)
		p.call(0, -.16, -.09, .66, .12, .12, 0, cabo)
		p.call(0, .08, 0, .26, .4, .26, 0, Vector3(2.2, .6, .1), {"redondo": .7, "brilho": .5})
		p.call(0, .03, .07, .14, .24, .14, 0, Vector3(2.6, 1.6, .3), {"redondo": .7, "brilho": .6})
	elif k == "bau_grande":
		p.call(0, -.06, 0, 1, .34, .46, 0, Vector3.ONE, {"lado": T("bau_topo"), "redondo": .04})
		p.call(0, .16, 0, 1, .14, .46, 0, Vector3.ONE, {"lado": T("bau_topo"), "redondo": .1})
		p.call(0, .05, .24, .12, .14, .04, 0, cor("madeira"), {"brilho": .3})
	elif k == "catre":
		p.call(0, -.14, 0, .9, .12, .55, 0, cabo)
		p.call(-.06, -.02, 0, .74, .14, .5, 0, cor("creme"))
		p.call(-.16, .07, 0, .52, .08, .52, 0, tinta("#c4566f"))
		p.call(.24, .1, 0, .2, .12, .4, 0, cor("creme"), {"redondo": .5})
		p.call(.44, .02, 0, .07, .45, .58, 0, cabo)
	elif k.begins_with("degrau_") or k.begins_with("escada_"):
		var lado: int = bl(it.bloco).tex[1]
		p.call(0, -.17, 0, .8, .34, .8, 0, Vector3.ONE, {"lado": lado, "redondo": .02})
		if k.begins_with("escada_"): p.call(.2, .17, 0, .4, .34, .8, 0, Vector3.ONE, {"lado": lado, "redondo": .02})
	elif k == "trilho":
		for x in [-.27, 0, .27]: p.call(x, -.06, 0, .14, .08, .7, 0, tinta("#7d553c"))
		for z in [-.22, .22]: p.call(0, .02, z, .82, .08, .08, 0, tinta("#4a4350"), {"brilho": .1})
	elif k == "vagonete":
		var ferro := tinta("#4a4350")
		var escuro := tinta("#2a2632")
		p.call(0, .02, 0, .64, .36, .46, 0, tinta("#7d553c"), {"redondo": .02})
		for x in [-.22, .22]: p.call(x, .02, 0, .08, .38, .5, 0, ferro)
		p.call(0, .22, 0, .72, .07, .54, 0, ferro)
		for x in [-.22, .22]:
			for z in [-.27, .27]: p.call(x, -.22, z, .18, .18, .08, 0, escuro, {"redondo": .5})
		for q in [[-.16, .05], [.08, -.08], [.2, .1]]: p.call(q[0], .29, q[1], .2, .16, .2, 0, escuro, {"redondo": .6})
	elif k == "cerca":
		for x in [-.28, .28]: p.call(x, 0, 0, .16, .8, .16, 0, cabo)
		for y in [.18, -.1]: p.call(0, y, 0, .62, .1, .08, 0, cabo)
	elif k == "letreiro":
		p.call(0, -.25, 0, .1, .4, .1, 0, cabo)
		p.call(0, .12, 0, .8, .46, .1, 0, Vector3.ONE, {"lado": T("tabua"), "redondo": .03})
	elif k == "barco":
		for q in P.CASCO: p.call(q[0] * .5, q[1] * .5, q[2] * .5, q[3] * .5, q[4] * .5, q[5] * .5, 0, Gente.v3(q[6]))
	elif it.get("bloco") and P.MODELOS.has(k):
		for q in P.MODELOS[k]: p.call(q[0], q[1], q[2], q[3], q[4], q[5], q[6], Gente.v3(q[7]), {"redondo": float(q[8]), "brilho": float(q[9])})
	elif it.get("bloco") and bl(it.bloco).get("vira"): # na mão, a frente fica à vista
		var b := bl(P.naMao[k] if naMao else it.bloco)
		pecaObjeto(b.caixas, base, .8 / 16, l, b.tex, naMao)
	elif it.get("bloco"):
		var b := bl(it.bloco)
		if b.tipo == 2: p.call(0, 0, 0, .9, .9, .05, 0, Vector3.ONE, {"lado": b.tex[1], "redondo": 0.0})
		else: p.call(0, 0, 0, .8, .8, .8, 0, Vector3.ONE, {"lado": b.tex[1], "topo": b.tex[0], "redondo": .05})
	else:
		var c := Gente.v3(P.COR_ITEM[k if P.COR_ITEM.has(k) else "graveto"])
		if chave in ["cobre", "ferro"]: p.call(0, 0, 0, .6, .16, .3, 0, c, {"redondo": .3})
		elif chave == "graveto": p.call(0, 0, 0, .08, .8, .08, .6, c)
		elif chave in ["prisma", "lasca", "diamante"]: p.call(0, 0, 0, .26, .6, .26, .3, c, {"redondo": .15, "brilho": .4})
		else:
			p.call(-.08, -.04, 0, .42, .36, .36, 0, c, {"redondo": .9, "brilho": 1.0 if chave == "essencia" else 0.0})
			p.call(.14, .08, .04, .28, .26, .26, 0, (c * 1.35).min(Vector3.ONE), {"redondo": .9})
# Corpo do aparelho e a cabeça do módulo em uso. A frente é -z; a cor acesa é o Mk.
static func multiferramenta(p: Callable, base: Transform3D, l: Vector3, naMao: bool):
	var modo: String = J.modo if J.modo else "pic"
	var c := corModo()
	var gira := t() * 22 if J.golpe > 0 or J.minera else 0.0
	var jeito := Partes.NA_MAO if naMao else Partes.NO_MUNDO
	Partes.por("multi/corpo", base, l, jeito)
	Partes.por("multi/" + modo, base * Mat.monta(0, 0, 0, 0, 0, gira if modo in ["pic", "mac"] else 0.0), l, jeito)
	p.call(0, .1, .12, .09, .035, .17, 0, c, {"redondo": .3, "brilho": .8})
	match modo:
		"pic": p.call(0, 0, -.445, .045, .045, .05, gira, c, {"redondo": .3, "brilho": .9})
		"mac": p.call(0, 0, -.274, .2, .2, .03, gira, c, {"redondo": .9, "brilho": .5})
		"pa": p.call(0, 0, -.335, .2, .2, .02, 0, c, {"redondo": .8, "brilho": .6})
		"las":
			for z in [-.27, -.34, -.41]: p.call(0, 0, z, .125, .125, .022, 0, c, {"redondo": .6, "brilho": .5})
			p.call(0, 0, -.485, .055, .055, .04, 0, cor("COR_LASER"), {"redondo": .8, "brilho": 1.8})
		"esp": p.call(0, 0, -.53, .035, .1, .52, 0, c, {"redondo": .5, "brilho": 1.6})
		_: for x in [-.08, 0, .08]: p.call(x, -.07, -.39, .026, .1, .026, 0, c, {"brilho": .7})
# Elástico: duas tiras das pontas até a bolsa, que recua ao carregar e passa do ponto ao soltar. maoE: em terceira pessoa a bolsa vai até a outra mão.
static func elastico(base: Transform3D, l: Vector3, maoE = null):
	var f := num(Jogador_.forcaTiro())
	var s: float = J.solta
	var naMao := maoE == null
	var bolsa: Vector3 = Vector3(sin(t() * 60) * .008 if f >= 1 else 0.0, .32 - f * .1, f * .55 - sin(s * 16) * s * .3) if naMao else base.affine_inverse() * maoE
	for lado in [-1, 1]: Partes.peca(base * entre(Vector3(lado * .216, .33, 0), bolsa, .028), cor("osso"), l, {"mao": naMao, "redondo": .3})
	Partes.peca(base * Mat.monta(bolsa.x, bolsa.y, bolsa.z, 0, 0, 0, .09, .07, .05), cor("couro"), l, {"mao": naMao, "redondo": .5})
	if s < .3 and J.j and J.j.inv.any(func(q): return q and q.k == "lasca"): Partes.peca(base * Mat.monta(bolsa.x, bolsa.y, bolsa.z - .05, 0, 0, .5, .08, .13, .08), Gente.v3(Partes.info.COR_ITEM.lasca), l, {"mao": naMao, "redondo": .2, "brilho": .1 + f * .25})

# ---------- câmera ----------
# 0 = primeira pessoa, 1 = de costas, 2 = de frente. A conversa e a morte são sempre em primeira.
static func vistaAtual() -> int: return 0 if not J.j or J.estado == "morto" or J.tela and J.tela.t == "troca" else J.vista if J.vista else 0
static func trocarVista():
	J.vista = ((J.vista if J.vista else 0) + 1) % 3
	Tela_.recado(["Primeira pessoa", "Terceira pessoa", "Vendo de frente"][J.vista])
# Recua a câmera a partir dos olhos, parando antes da parede.
static func recuo(o: Vector3, d: Vector3, maximo: float) -> float:
	var s := .1
	while s <= maximo:
		for f in [Vector3.ZERO, Vector3(.2, 0, 0), Vector3(-.2, 0, 0), Vector3(0, .2, 0), Vector3(0, -.2, 0), Vector3(0, 0, .2), Vector3(0, 0, -.2)]:
			var q: Vector3 = (o + d * s + f).floor()
			if Blocos.SOLIDO[J.m.pegar(int(q.x), int(q.y), int(q.z))]: return s - .1
		s += .1
	return maximo
static func cameraTerceira(c: Camera3D, vista: int):
	var o := Gente.v3(Jogador_.olho())
	var f := Gente.v3(Jogador_.frente())
	var d := f * (-1 if vista == 1 else 1) * 4 + Vector3(0, .5, 0)
	var dir := d.normalized()
	var longe := recuo(o, dir, d.length())
	c.position = o + dir * longe
	# De costas olha para onde a mira aponta; de frente, para o personagem.
	var q: Vector3 = (o + f * (float(J.alvo.t) if J.alvo else 8.0) if vista == 1 else o - Vector3(0, .35, 0)) - c.position
	c.rotation = Vector3(atan2(q.y, Vector2(q.x, q.z).length()), atan2(-q.x, -q.z), 0)
	J.recuo = longe
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
# Fases, em fração da duração: apaga, abre no horizonte, o sol sobe, apaga de novo. Devolve false enquanto a câmera ainda é a do jogador.
static var preto := 0.0 # o quanto a tela está apagada no sono: quem pinta é a frente tela
static func cameraSono(c: Camera3D) -> bool:
	var s: Dictionary = J.dorme
	var k := minf(1, (Time.get_ticks_msec() - s.ini) / float(s.dur))
	var sua := func(v: float) -> float: return _s(clampf(v, 0, 1))
	preto = sua.call(k / .12) if k < .12 else 1 - sua.call((k - .12) / .12) if k < .24 else 0.0 if k < .86 else sua.call((k - .86) / .12)
	if k < .12: return false
	var p: float = sua.call((k - .14) / .78)
	J.t = fmod(s.de + (1.045 - s.de) * p, 1)
	c.position = Vector3(s.x, s.y + p * 3, s.z)
	c.rotation = Vector3(.03 + p * .07, s.yaw + (p - .5) * .12, 0)
	c.fov = fov
	ceu = 1.0
	J.livre = true
	J.caverna = false
	dano = 0.0
	return true
static func camera(dt: float):
	var c := Partes.camera()
	if c == null: return
	var j = J.j
	c.rotation_order = EULER_ORDER_YXZ
	if not j:
		ceu = 1.0
		J.livre = true
		if cameraLivre.is_valid(): cameraLivre.call(c, dt)
	elif not J.dorme or not cameraSono(c):
		var o := Gente.v3(Jogador_.olho())
		var b := num(j.get("ritmo"))
		var anda := num(j.get("anda"))
		_suavY = o.y if _suavY == null or absf(_suavY - o.y) > 1.5 else _suavY + (o.y - _suavY) * minf(1, dt * 24)
		c.position = Vector3(o.x, _suavY + absf(sin(anda * 1.5)) * .045 * b, o.z)
		c.rotation = Vector3(j.pit, j.yaw, sin(anda * 1.5) * .0035 * b + dano * .02)
		var vista := vistaAtual()
		if vista: cameraTerceira(c, vista)
		pontoMao = o - Vector3(0, .4, 0) if vista else c.position
		var l: float = J.m.luz(floori(o.x), floori(o.y), floori(o.z), 0) / 15.0 if J.m else 1.0
		ceu += (l * l - ceu) * minf(1, dt * 2.2)
		J.livre = l > .25
		J.caverna = not J.livre and J.g != null and J.g.coluna(floori(o.x), floori(o.z)).h - o.y > 2
		var f := fov * (1.07 if j.get("corre") and b > .6 else 1.0) * (.94 if J.subm else 1.0) * (1 - num(Jogador_.forcaTiro()) * .08)
		if absf(f - c.fov) > .05: c.fov += (f - c.fov) * minf(1, dt * 8)
	var ligado: bool = j and j.get("jato") and J.estado in ["jogo", "tela"]
	var fogo := .9 + sin(t() * 37) * .1 if ligado else 0.0
	luzMao += (maxf(1 if j and J.estado != "morto" and Jogador_.naEsquerda() else 0, fogo) - luzMao) * minf(1, dt * (20 if ligado else 8))
	Som.efeito("jato") if ligado else null

# ---------- cada quadro ----------
static func desenharPecas(dt: float):
	Partes.carregar()
	Partes.novo_quadro = true
	var tempo := t()
	var j = J.j
	for m in J.mobs: # o corpo das criaturas é da frente vida (Boneco); aqui, só o fogo em volta de quem queima
		if m.get("fogo", 0) > 0: labaredas(m.p, m.l, m.h, tempo + num(m.get("fase")))
	for o in J.solto: pecaItem(o.s.k, Mat.monta(o.p[0], o.p[1] + .24 + sin(tempo * 2.6 + o.p[0] * 3) * .05, o.p[2], 0, tempo * 1.5 + o.p[2], 0, .36, .36, .36), luz(Vector3(o.p[0], o.p[1] + .3, o.p[2])))
	desenharQuedas()
	desenharBau()
	Ar.desenharFogos(tempo)
	Oficios.desenharVida(tempo)
	for r in J.raios:
		var de := Gente.v3(r.de)
		var ate := Gente.v3(r.ate)
		if de.distance_to(ate) >= .05: Partes.peca(entre(de, ate, .012 + r.v * .25), cor("COR_TOXICO" if r.get("tox") else "COR_LASER"), Vector3(15, 15, 15), {"redondo": .6, "brilho": 2.2})
	for p in J.proj: Partes.peca(Mat.monta(p.p[0], p.p[1], p.p[2], tempo * 9, tempo * 7, 0, .1, .1, .34), cor("gelo"), Vector3(15, 0, 8), {"redondo": .2, "brilho": 1.0})
	for p in J.part:
		var s: float = p.tam * (1 - (p.t / p.vida) ** 2)
		Partes.peca(Mat.monta(p.p[0], p.p[1], p.p[2], 0, p.t * 3, 0, s, s, s), Gente.v3(p.c), Vector3(8, 4, 4) if p.get("brilho") else luz(Gente.v3(p.p)), {"redondo": .5, "brilho": num(p.get("brilho"))})
	if not j: Personagem.desenharPrevia(tempo, dt)
	if J.estado in ["menu", "morto"] or not j or J.tela and J.tela.t == "troca": return
	var s = Jogador_.mao()
	if J.golpe > num(J.golpeAnt) + .01: Som.efeito("golpe_" + str(J.modo if s and s.k == "multi" else Dados.ler("itens")[s.k].get("ferr", "") if s else ""))
	J.golpeAnt = J.golpe
	J.troca = minf(1, (J.troca if J.troca != null else 1.0) + dt * 5)
	var k: String = s.k if s else ""
	if J.kMao != k:
		J.kMao = k
		J.troca = 0.0
	if vistaAtual(): desenharViajante(tempo, s, dt)
	elif not J.dorme: Maos.desenharMaos(tempo, s)
# O jogador local: copia o que importa do jogo para um estado simples.
# O original também passa forcaDoGolpe(J.atq), mas não usa: em terceira pessoa o corpo segue só J.golpe.
static func desenharViajante(tempo: float, s, dt: float) -> void:
	var j = J.j
	if (J.recuo if J.recuo != null else 4.0) < .8: return
	if not Gente.minha: Gente.usarAparencia(J.OP.get("pessoa")) # a escolha gravada
	var esq = Jogador_.naEsquerda()
	var p := Gente.v3(j.p)
	Gente.EU.merge({"p": p, "v": Gente.v3(j.v), "yaw": j.yaw, "pit": j.pit, "chao": j.get("chao"), "agacha": j.get("agacha"), "corre": j.get("corre"), "jato": j.get("jato"), "voa": J.voa, "barco": j.get("barco") != null, "golpe": J.golpe, "comendo": J.comendo, "tiro": maxf(.05, num(Jogador_.forcaTiro())) if J.tiro else 0.0, "linha": Maos.alvoDaLinha(), "item": s.k if s and not is_same(s, esq) else null, "esq": "lanterna" if esq else null, "veste": j.get("veste"), "nada": J.m != null and Blocos.NIVEL[J.m.pegar(floori(p.x), floori(p.y + .7), floori(p.z))] > 0}, true)
	var e := Gente.desenharPessoa(Gente.EU, Gente.minha, tempo, dt, luz(p + Vector3(0, 1, 0)))
	J.pose = {"de": j, "yaw": e.giro}
	if j.get("fogo", 0) and j.fogo > 0: labaredas(p, .3, 1.75, tempo)

static func icone(k: String) -> Texture2D: return Partes.icone(k)
