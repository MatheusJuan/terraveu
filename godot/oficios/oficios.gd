class_name Oficios
# Porte de src/vida.js: construção, viagem, clima, bichos do céu e da água, pesca, barco, criação, missões e modo construtor.
# O sorteio passa sempre por Base.sorte(). As telas escrevem o HTML do jogo, que a Pagina da frente tela desenha; html*() só monta o texto.

static func ehFogo(id: int) -> bool: return id == Fazenda.B("fogueira") or id == Fazenda.B("fogueira_apagada")
static func novoClima() -> Dictionary: return {"chove": false, "i": 0.0, "n": 1, "t": Base.sorte(300, 700)}
# Três forças: passageira, tempestade e céu fechado.
static func sorteiaNivel() -> int:
	var q := Base.sorte()
	return 1 if q < .55 else 2 if q < .84 else 3
static func dirFrente() -> int:
	var f: Vector3 = Jogador_.frente()
	return (0 if f.x > 0 else 1) if absf(f.x) > absf(f.z) else 2 if f.z > 0 else 3
static func stats() -> Dictionary:
	if J.j.get("stats") == null: J.j.stats = {}
	return J.j.stats
static func conta(k: String) -> void: stats()[k] = stats().get(k, 0) + 1

# ---------- cercas e tochas acompanham os vizinhos ----------
static func vizinhanca(x: int, y: int, z: int) -> void:
	var CAMA: Array = Dados.ler("CAMA")
	for q in [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]:
		var X: int = x + q[0]
		var Z: int = z + q[1]
		var id: int = J.m.pegar(X, y, Z)
		var d := Fazenda.bl(id)
		if d.get("cerca"):
			var m := 0
			for i in 4:
				var v := Fazenda.bl(J.m.pegar(X + CAMA[i][0], y, Z + CAMA[i][1]))
				if v.get("cerca") or v.get("op"): m |= 1 << i
			var novo_ := Fazenda.B("cerca%d" % m)
			if id != novo_: Blocar.por(X, y, Z, novo_)
		elif d.get("tocha") != null:
			var c: Array = CAMA[d.tocha]
			if not Blocos.SOLIDO[J.m.pegar(X + c[0], y, Z + c[1])]: Construir.quebrar(X, y, Z, true)
static func degrau(e, a: int, antes: float, d: float) -> bool: return Fisica.degrau(J.m, e, a, antes, d)

# ---------- viagem rápida ----------
static func fogoPerto():
	for f in J.j.fogueiras:
		if (Gente.v3(f.p) + Vector3(.5, 0, .5)).distance_to(J.j.p) < 4.5: return f
	return null
static func botaoViagem(p, custo: int) -> String:
	if J.criativo: custo = 0
	else:
		var aqui = fogoPerto()
		if not aqui or Gente.v3(aqui.p) == Gente.v3(p): return ""
	ouve()
	return '<button class="viajar" data-viajar="%d,%d,%d" data-custo="%d" %s>%s</button>' % [p[0], p[1], p[2], custo, "disabled" if J.j.pontos < custo else "", "Viajar · %d ponto%s" % [custo, "s" if custo > 1 else ""] if custo else "Ir para lá"]
static func dicaViagem() -> String:
	if J.criativo: return "No modo construtor, a viagem é livre."
	return "Viajar gasta pontos de talento livres: você tem <b>%d</b>." % J.j.pontos if fogoPerto() else "Para viajar, abra o mapa ao lado de uma fogueira."
static func viajar(p, custo: int) -> void:
	var j: Dictionary = J.j
	if not J.criativo and (not fogoPerto() or j.pontos < custo): return
	j.pontos -= custo
	conta("viagens")
	Tela_.fecharTela()
	Tela_.travar()
	J.pesca = null
	J.chegada = p
	J.lista = null
	J.pronto = false
	j.p = Vector3(p[0] + .5, p[1] + .2, p[2] + .5)
	j.v = Vector3.ZERO
	j.pico = float(p[1])
	j.barco = null
	j.inv0 = 2.0
	if Tela_.pagina:
		Tela_.S("#carga").oculto = false
		Tela_.S("#carga p").texto = "Viajando"
	Som.efeito("viagem")
static func _livre(X: int, Y: int, Z: int) -> bool:
	return Blocos.SOLIDO[J.m.pegar(X, Y - 1, Z)] and not Blocos.NIVEL[J.m.pegar(X, Y, Z)] and Jogador_.livreEm(Vector3(X + .5, Y + .01, Z + .5), .3, 1.75)
# Com o destino já carregado, procura um chão livre ao lado dele.
static func chegar() -> void:
	var x := int(J.chegada[0])
	var y := int(J.chegada[1])
	var z := int(J.chegada[2])
	J.chegada = null
	for r in range(1, 5):
		for dy in [0, 1, -1, 2]:
			for a in 8:
				var X := x + floori(cos(a * PI / 4) * r + .5)
				var Z := z + floori(sin(a * PI / 4) * r + .5)
				var id: int = J.m.pegar(X, y + dy, Z)
				if Blocos.LAVA[id] or ehFogo(id) or not _livre(X, y + dy, Z): continue
				J.j.p = Vector3(X + .5, y + dy + .01, Z + .5)
				J.j.pico = J.j.p.y
				Salvar.salvar()
				return
	J.j.p.y = y + 1.1
	J.j.pico = y + 1.1
	Salvar.salvar()

# ---------- placas ----------
static func htmlPlaca(k: String) -> String: return '<div class="painel placa"><header class="topo-tela"><h2>Placa</h2><span></span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><form id="escrever"><input id="textoPlaca" maxlength="40" autocomplete="off" placeholder="Ex.: Baú de minérios" value="%s" aria-label="Texto da placa"><button class="mini">Gravar</button></form></div>' % Tela_.esc(J.cont[k].texto)
static func telaPlaca(k: String):
	if not Tela_.pagina: return
	Tela_.S("#tela").html = htmlPlaca(k)
	Tela_.pagina.ouvir(Tela_.S("#escrever"), "submit", func(_ev): gravarPlaca(k, Tela_.S("#textoPlaca").valor))
	Tela_.pagina.focar(Tela_.S("#textoPlaca"))
static func gravarPlaca(k: String, texto: String) -> void:
	J.cont[k].texto = texto.strip_edges()
	J.mudou = true
	Som.efeito("placa")
	Tela_.fecharTela()
	Tela_.travar()
# O que aparece escrito sobre o mundo: placas a até 12 blocos e o nome dos mercadores.
static func letreiros() -> void:
	var caixa := Tela_.S("#letreiros")
	var cam := Partes.camera() # a do mundo fica num SubViewport, não na raiz
	if not caixa or not cam: return
	var l := []
	if J.j and J.estado == "jogo":
		for k in J.cont:
			var c: Dictionary = J.cont[k]
			if c.get("t") != "placa" or not c.get("texto"): continue
			var q := Fazenda.deChave(k)
			if Vector3(q[0] + .5, q[1], q[2] + .5).distance_to(J.j.p) <= 12: l.append([c.texto, q[0] + .5, q[1] + 1.3, q[2] + .5])
		l.append_array(Mercado.nomesMercadores())
	var tam := cam.get_viewport().get_visible_rect().size
	var r := []
	for q in l:
		var p := Vector3(q[1], q[2], q[3])
		var s := cam.unproject_position(p) / tam * 100
		if not cam.is_position_behind(p) and s.x > 0 and s.x < 100 and s.y > 0 and s.y < 100: r.append([q[0], s])
	while caixa.criancas.size() < r.size(): caixa.juntar("<span></span>")
	var i := 0
	for e in caixa.criancas:
		e.oculto = i >= r.size()
		if not e.oculto:
			e.texto = r[i][0]
			e.est("left", "%.2f%%" % r[i][1].x)
			e.est("top", "%.2f%%" % r[i][1].y)
		i += 1

# ---------- clima ----------
# 3 é a Geada e 4 os Picos (neva); 2 são as Dunas (não chove).
static func biomaEm(x: float, z: float) -> int: return J.g.coluna(floori(x), floori(z)).bio
# "chuva", "neve", "areia" ou "" quando nada cai.
static func tempoEm(x: float, z: float) -> String:
	if J.criativo and J.clima.get("tipo"): return J.clima.tipo
	var b := biomaEm(x, z)
	return "areia" if b == 2 else "" if b >= 6 else "neve" if b == 3 or b == 4 else "chuva"
static func exposto(x: int, y: int, z: int) -> bool:
	for Y in range(y + 1, Mundo.H):
		if Blocos.SOLIDO[J.m.pegar(x, Y, z)]: return false
	return true
static func clima(dt: float) -> void:
	var c: Dictionary = J.clima
	if not (J.criativo and c.get("fixo")):
		c.t -= dt
		if c.t <= 0:
			c.chove = not c.chove
			if c.chove: c.n = sorteiaNivel()
			c.t = Base.sorte(90, 200) if c.chove else Base.sorte(300, 700)
	c.i = clampf(c.i + (dt if c.chove else -dt) / (8 + (c.n if c.get("n") else 1) * 5), 0, 1)
	if c.i < .6: return
	J.relFogo = (J.relFogo if J.relFogo else 0.0) - dt
	if J.relFogo > 0: return
	J.relFogo = 2.0
	for f in J.j.fogueiras.duplicate():
		var x := int(f.p[0])
		var y := int(f.p[1])
		var z := int(f.p[2])
		if J.m.pegar(x, y, z) != Fazenda.B("fogueira") or tempoEm(x, z) != "chuva" or not exposto(x, y, z): continue
		var k := Fazenda.chaveDe(x, y, z)
		if not J.cont.has(k): J.cont[k] = {"t": "forno", "fogueira": true, "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
		J.cont[k].apagada = true
		J.cont[k].fogo = 0
		Blocar.por(x, y, z, Fazenda.B("fogueira_apagada"))
		Som.efeito("apaga")
		for i in 8: Ar.part(x + Base.sorte(.3, .7), y + .4, z + Base.sorte(.3, .7), Vector3(.5, .5, .55), {"v": Vector3(0, Base.sorte(.6, 1.4), 0), "g": 0, "vida": 1.4, "tam": .14})

# ---------- pássaros ----------
static func desenharAves(t: float) -> void:
	if J.R.dia < .35 or J.clima.get("i", 0) > .5 or not J.livre: return
	var cam := Partes.camera()
	var onde = J.j.p if J.j else J.centro
	if onde == null or not cam: return
	var base := Gente.v3(onde)
	var c: Vector3 = J.aveC if J.aveC != null else base
	if Vector2(base.x - c.x, base.z - c.z).length() > 80: c = base
	c += (base - c) * .002
	J.aveC = c
	for b in 3:
		var gira := -1 if b % 2 else 1
		var a := gira * t * (.11 + b * .02) + b * 2.2
		var raio := 18 + b * 9
		var cx := c.x + cos(a) * raio
		var cz := c.z + sin(a) * raio
		var cy := maxf(c.y, Dados.ler("MAR")) + 24 + b * 5 + sin(t * .3 + b) * 2
		var yaw := atan2(sin(a) * gira, -cos(a) * gira)
		for i in 3 + b % 2:
			var lado := 1 if i % 2 else -1
			var atras := ceilf(i / 2.0) * 1.3
			var x := cx + cos(yaw) * lado * atras + sin(yaw) * atras
			var z := cz - sin(yaw) * lado * atras + cos(yaw) * atras
			if Vector2(x - cam.global_position.x, z - cam.global_position.z).length() > 70: continue
			Vida.desenharAve(b, x, cy + sin(t * 1.7 + i * 2 + b) * .35, z, yaw, t, i)
	if J.j and J.estado == "jogo" and randf() < .002: Som.efeito("ave")

# ---------- peixes ----------
# O lume é da frente vida: BI_ondeLume(lugar) decide onde ele vive.
static func especiePara(prof: int, lugar := {}):
	var l := []
	var soma := 0.0
	for e in Dados.ler("PEIXES"):
		if prof < e.prof[0] or prof > e.prof[1]: continue
		if "onde" in e.get("_funcoes", []):
			if not Vida.BI_ondeLume(lugar.merged({"prof": prof})): continue
		elif lugar.get("gruta"): continue
		l.append(e)
		soma += e.peso
	if not l: return null
	var s := Base.sorte(soma)
	for e in l:
		s -= e.peso
		if s < 0: return e
	return l[0]
# Peixe não vive em queda d'água: no sumidouro a única água nessa altura é a cascata.
static func naAgua(x: float, y: float, z: float) -> bool: return Blocos.NIVEL[J.m.pegar(floori(x), floori(y), floori(z))] > 0 and not J.g.sumidouro(x, z)
static func peixes(dt: float) -> void:
	var p: Vector3 = J.j.p
	var MAR: int = Dados.ler("MAR")
	var gruta: bool = p.y < MAR - 12 and not J.livre # no fundo da terra a água procurada é a dos lagos dali
	var alto := floori(p.y) + 4 if gruta else MAR + 2
	var baixo := alto - 16 if gruta else MAR - 6
	if J.peixes.size() < 34:
		for i in 6:
			var a := Base.sorte(6.28)
			var d := Base.sorte(5, 34)
			var x := p.x + cos(a) * d
			var z := p.z + sin(a) * d
			var y := alto
			while y > baixo and not naAgua(x, y, z): y -= 1
			if not naAgua(x, y, z) or not naAgua(x, y - 1, z): continue
			var prof := 1
			while prof < 24 and naAgua(x, y - prof, z): prof += 1
			var e = especiePara(prof, {"x": floori(x), "z": floori(z), "gruta": gruta})
			if not e: continue
			var nado: float = y - prof + 1.25 if e.get("chao") else y - Base.sorte(.2, maxf(.4, minf(prof - .6, 6)))
			var yaw := Base.sorte(6.28)
			for k: int in e.n:
				var q := [x, 0.0, z]
				if k: q[0] += Base.sorte(-1.2, 1.2)
				q[1] = minf(y - .1, nado + (Base.sorte(-.4, .4) if k else 0.0))
				if k: q[2] += Base.sorte(-1.2, 1.2)
				if naAgua(q[0], q[1], q[2]): J.peixes.append({"p": Vector3(q[0], q[1], q[2]), "e": e, "yaw": yaw + Base.sorte(-.3, .3), "fase": Base.sorte(9), "tam": Base.sorte(.8, 1.2), "vira": Base.sorte(1, 3)})
			break
	J.peixes = J.peixes.filter(_nada.bind(dt))
static func _nada(f: Dictionary, dt: float) -> bool:
	var j: Vector3 = J.j.p
	var q: Vector3 = f.p
	if Vector2(q.x - j.x, q.z - j.z).length() > 42 or not naAgua(q.x, q.y, q.z): return false
	f.vira -= dt
	if f.vira <= 0:
		f.vira = Base.sorte(1.5, 4)
		f.alvo = f.yaw + Base.sorte(-1.6, 1.6)
	var susto := q.distance_to(j) < 2.5
	var vel: float = f.e.v * (2.8 if susto else 1.0)
	if susto: f.alvo = atan2(j.x - q.x, j.z - q.z)
	f.yaw += Corpo_.voltas((f.alvo if f.get("alvo") != null else f.yaw) - f.yaw) * minf(1, dt * 4)
	var sx := sin(f.yaw)
	var sz := cos(f.yaw)
	var nx := q.x - sx * vel * dt
	var nz := q.z - sz * vel * dt
	if naAgua(nx - sx * .4, q.y, nz - sz * .4): f.p = Vector3(nx, q.y, nz)
	else:
		f.alvo = f.yaw + PI + Base.sorte(-.6, .6)
		f.vira = 1.5
	f.fase += dt * (3 + vel * 3)
	return true

# ---------- pesca ----------
# Primeira água na linha da mira, sem atravessar paredes: [x, y, z] ou null.
static func miraAgua(max_ := 9.0) -> Variant:
	var o: Vector3 = Jogador_.olho()
	var f: Vector3 = Jogador_.frente()
	var d := .6
	while d < max_:
		var c := [floori(o.x + f.x * d), floori(o.y + f.y * d), floori(o.z + f.z * d)]
		var id: int = J.m.pegar(c[0], c[1], c[2])
		if Blocos.NIVEL[id]: return c
		if Blocos.SOLIDO[id]: return null
		d += .2
	return null
static func pescar() -> void:
	var p = J.pesca
	if p:
		if p.get("jogo"): return # durante a briga o botão só controla a barra
		if p.janela > 0:
			fisgar(p)
			return
		J.pesca = null
		Som.efeito("escapou")
		return
	var c = miraAgua()
	if not c:
		Tela_.recado("Mire na água para lançar a linha")
		return
	var perto = null
	var menor := 7.0
	for f in J.peixes:
		var d := Vector2(f.p.x - c[0], f.p.z - c[2]).length()
		if d < menor:
			menor = d
			perto = f
	J.pesca = {"p": Vector3(c[0] + .5, c[1] + .9, c[2] + .5), "t": Base.sorte(3, 9) * (.6 if perto else 1.0) * (.7 if J.clima.get("i", 0) > .5 else 1.0), "janela": 0.0, "k": J.j.sel, "e": perto.e if perto else null}
	J.golpe = 1.0
	Som.efeito("lancar")
static func linha(dt: float) -> void:
	_pescaria()
	var p = J.pesca
	if not p: return
	var s = Jogador_.mao()
	if J.j.sel != p.k or not s or not Fazenda.item(s.k).get("pesca") or Vector2(p.p.x - J.j.p.x, p.p.z - J.j.p.z).length() > 13:
		J.pesca = null
		return
	if p.get("jogo"):
		brigar(p, dt)
		return
	if p.janela > 0:
		p.janela -= dt
		if p.janela <= 0:
			p.t = Base.sorte(3, 8)
			Tela_.recado("O peixe escapou")
		return
	p.t -= dt
	if p.t <= 0:
		p.janela = 1.4
		Tela_.recado("Fisgou! Clique com o botão direito")
		Som.efeito("fisgou")
		for i in 12: Ar.part(p.p.x, p.p.y + .1, p.p.z, Vector3(.7, .85, 1), {"v": Vector3(Base.sorte(-1.5, 1.5), Base.sorte(1, 3), Base.sorte(-1.5, 1.5)), "vida": .7, "tam": .07, "brilho": .3})
# A briga: segure o botão do mouse para a barra subir, solte para descer, e mantenha o peixe dentro dela.
static func fisgar(p: Dictionary) -> void:
	var r := Base.sorte()
	p.janela = 0.0
	p.jogo = {"tipo": 0 if r < .5 else 1 if r < .83 else 2, "zona": 0.0, "vz": 0.0, "f": .2, "alvo": .5, "troca": .4, "prog": .35, "dentro": 0.0, "total": 0.0, "relSom": 0.0}
	J.golpe = 1.0
	J.minera = null
	Som.efeito("cheio")
static func _pescaria() -> void:
	var e := Tela_.S("#pescaria")
	if not e: return
	var g = J.pesca.get("jogo") if J.pesca else null
	e.oculto = not g or J.estado != "jogo"
	if e.oculto: return
	e.achar("b").texto = Dados.ler("BRIGAS")[g.tipo][0]
	e.classe("dentro", g.f >= g.zona and g.f <= g.zona + Dados.ler("BARRA_PESCA"))
	e.est("--z", g.zona)
	e.est("--f", g.f)
	e.est("--p", clampf(g.prog, 0, 1))
static func brigar(p: Dictionary, dt: float) -> void:
	var g: Dictionary = p.jogo
	if J.estado != "jogo": return
	var briga: Array = Dados.ler("BRIGAS")[g.tipo]
	var barra: float = Dados.ler("BARRA_PESCA")
	var segura: bool = J.rato[0] or J.rato[2]
	g.vz = (g.vz + (2.6 if segura else -2.2) * dt) * maxf(0, 1 - dt * 2.2)
	g.zona += g.vz * dt
	if g.zona < 0:
		g.zona = 0.0
		g.vz = maxf(0, -g.vz * .3)
	elif g.zona > 1 - barra:
		g.zona = 1 - barra
		g.vz = minf(0, -g.vz * .3)
	g.troca -= dt
	if g.troca <= 0:
		g.troca = briga[2] * Base.sorte(.6, 1.5)
		g.alvo = Base.sorte(.04, .96)
	g.f += (g.alvo - g.f) * minf(1, dt * briga[1])
	var dentro: bool = g.f >= g.zona and g.f <= g.zona + barra
	g.total += dt
	if dentro: g.dentro += dt
	# No primeiro instante o progresso não cai, para dar tempo de reagir.
	g.prog += dt * .24 if dentro else -dt * .17 if g.total > .8 else 0.0
	g.relSom -= dt
	if g.relSom <= 0 and segura:
		g.relSom = .55
		Som.efeito("molinete")
	if g.prog >= 1: pegar(p)
	elif g.prog <= 0:
		J.pesca = null
		Tela_.recado("O peixe escapou")
		Som.efeito("escapou")
# Quanto mais tempo o peixe ficou dentro da barra, melhor a qualidade.
static func pegar(p: Dictionary) -> void:
	var g: Dictionary = p.jogo
	var r: float = g.dentro / g.total
	var q := 2 if r >= .85 else 1 if r >= .68 else 0
	var s := Itens.novo("peixe_cru" + Dados.ler("SUFIXO")[q], 1)
	J.pesca = null
	if Itens.guardar(J.j.inv, s): Jogador_.soltar(s, J.j.p)
	conta("peixes")
	Jogador_.ganhar(3 + q * 2 + g.tipo)
	Construir.usarFerr()
	Som.efeito("pescou")
	Tela_.recado("Você pescou: " + Fazenda.item(s.k).n)
	if p.get("e") and "pescou" in p.e.get("_funcoes", []): Vida.BI_pescouLume()
static func desenharLinha(t: float) -> void:
	var p = J.pesca
	if not p: return
	var y: float = p.p.y + (-.18 + sin(t * 30) * .06 if p.janela > 0 else sin(t * 2.5) * .025)
	var luz := Corpo_.luz(p.p + Vector3(0, .5, 0))
	for q in [[.02, .16, "coral"], [.13, .1, "creme"]]: Partes.peca(Mat.monta(p.p.x, y + q[0], p.p.z, 0, 0, 0, q[1], q[1] * .8, q[1]), Corpo_.cor(q[2]), luz, {"redondo": .8, "brilho": .2})
	# O fio sai da ponta da vara: está em Maos.

# ---------- barco ----------
static func caixaBarco(b: Dictionary) -> Array: return [b.p[0] - .75, b.p[1] - .2, b.p[2] - .75, b.p[0] + .75, b.p[1] + .45, b.p[2] + .75]
static func barcoNaMira() -> int:
	var melhor := -1
	var t := 4.0
	for i in J.barcos.size():
		var h = Jogador_.raioCaixa(Jogador_.olho(), Jogador_.frente(), caixaBarco(J.barcos[i]))
		if h and h.t < t:
			t = h.t
			melhor = i
	return melhor
static func lancarBarco() -> void:
	var c = miraAgua(5)
	if not c or Blocos.NIVEL[J.m.pegar(c[0], c[1] + 1, c[2])]:
		Tela_.recado("Coloque o barco na superfície da água")
		return
	J.barcos.append({"p": Vector3(c[0] + .5, c[1] + .86, c[2] + .5), "yaw": J.j.yaw, "v": 0.0})
	Jogador_.gastarMao()
	Som.efeito("remo")
	J.golpe = 1.0
static func recolherBarco() -> bool:
	var i := barcoNaMira()
	if i < 0 or J.j.get("barco") != null: return false
	var b: Dictionary = J.barcos.pop_at(i)
	Jogador_.soltar(Itens.novo("barco", 1), b.p + Vector3(0, .4, 0))
	Som.efeitoBloco(Fazenda.B("tabua"), true)
	J.golpe = 1.0
	return true
static func embarcar(i: int) -> void:
	J.j.barco = i
	J.tecla.KeyC = false
	conta("remou")
	Som.efeito("remo")
	Tela_.recado("W e S remam, A e D viram, C desembarca")
static func _barco(): return J.barcos[J.j.barco] if J.j.barco >= 0 and J.j.barco < J.barcos.size() else null
static func desembarcar() -> void:
	var j: Dictionary = J.j
	var b = _barco()
	j.barco = null
	J.tecla.KeyC = false
	if not b: return
	b.v = 0.0
	var y := floori(b.p.y)
	for r in range(1, 5):
		for a in 16:
			for dy in [1, 0, 2]:
				var X := floori(b.p.x + cos(a * PI / 8) * r)
				var Z := floori(b.p.z + sin(a * PI / 8) * r)
				if not _livre(X, y + dy, Z): continue
				j.p = Vector3(X + .5, y + dy + .01, Z + .5)
				j.pico = j.p.y
				return
	j.p = b.p + Vector3(1, 0, 0)
	j.pico = j.p.y
static func navegar(dt: float) -> void:
	var j: Dictionary = J.j
	var k: Dictionary = J.tecla if J.estado == "jogo" else {}
	var b = _barco()
	if not b:
		j.barco = null
		return
	if k.get("KeyC"):
		desembarcar()
		return
	var gira := (1 if k.get("KeyA") else 0) - (1 if k.get("KeyD") else 0)
	var rema := (1.0 if k.get("KeyW") else 0.0) - (.5 if k.get("KeyS") else 0.0)
	b.yaw += gira * dt * 1.8
	j.yaw += gira * dt * 1.8
	b.v += (rema * 6 - b.v) * minf(1, dt * 1.4)
	var fx := -sin(b.yaw)
	var fz := -cos(b.yaw)
	var x: float = b.p.x + fx * b.v * dt
	var z: float = b.p.z + fz * b.v * dt
	var s := signf(b.v) * .8
	var y := floori(b.p.y)
	if naAgua(x + fx * s, y, z + fz * s) and not Blocos.SOLIDO[J.m.pegar(floori(x + fx * s), y + 1, floori(z + fz * s))]: b.p = Vector3(x, b.p.y, z)
	else: b.v = 0.0
	j.p = b.p - Vector3(0, .1, 0)
	j.v = Vector3.ZERO
	j.pico = j.p.y
	j.chao = true
	j.agacha = true
	j.ritmo = 0.0
	j.ar = minf(Base.arMax(), j.ar + dt * 5)
	j.inv0 = maxf(0, j.get("inv0", 0.0) - dt)
	J.subm = false
	if absf(b.v) > 1.5 and Base.sorte() < dt * 14: Ar.part(b.p.x - fx * .8 + Base.sorte(-.3, .3), b.p.y + .05, b.p.z - fz * .8 + Base.sorte(-.3, .3), Vector3(.75, .88, 1), {"v": Vector3(0, Base.sorte(.4, 1.2), 0), "g": 5, "vida": .6, "tam": .09, "brilho": .2})
	if not rema: return
	J.relRemo = (J.relRemo if J.relRemo else 0.0) - dt
	if J.relRemo <= 0:
		J.relRemo = .8
		Som.efeito("remo")
static var MADEIRA := Gente.quad("#8a5f42")
static var MADEIRA2 := Gente.quad("#b98a5c")
static var CASCO := [[0, -.1, 0, .8, .14, 1.35, MADEIRA], [.45, .08, 0, .14, .32, 1.35, MADEIRA2], [-.45, .08, 0, .14, .32, 1.35, MADEIRA2], [0, .08, .72, .9, .32, .14, MADEIRA2], [0, .08, -.74, .62, .3, .14, MADEIRA2], [0, .1, -.9, .3, .24, .2, MADEIRA], [0, .08, .28, .78, .07, .22, MADEIRA]]
static func desenharBarcos(t: float) -> void:
	for b in J.barcos:
		var luz := Corpo_.luz(b.p + Vector3(0, .6, 0))
		var m := Mat.monta(b.p.x, b.p.y + sin(t * 1.8 + b.p.x) * .03, b.p.z, 0, b.yaw, sin(t * 1.3) * .02)
		for q in CASCO: Partes.peca(m * Mat.monta(q[0], q[1], q[2], 0, 0, 0, q[3], q[4], q[5]), q[6], luz, {"redondo": .15})

# ---------- criação de animais ----------
static func guardaMob(m: Dictionary) -> Dictionary:
	var g := {}
	for k in ["t", "p", "vida", "filhote", "pelado", "cria"]:
		if m.get(k) != null: g[k] = m[k]
	return g
static func _tem(m: Dictionary, k: String) -> bool: return m.get(k) != null and m[k] > 0
static func crescer(m: Dictionary, filhote: float) -> void:
	var k := .55 if filhote else 1.0
	m.filhote = filhote
	m.l = m.d.l * k
	m.h = m.d.h * k
static func escalaDe(m: Dictionary) -> float: return .55 if _tem(m, "filhote") else 1.0
static func rebanhoCheio() -> bool: return J.rebanho.size() + J.mobs.filter(func(m): return m.get("manso")).size() >= 30
static func coracoes(m: Dictionary) -> void:
	for i in 6: Ar.part(m.p.x + Base.sorte(-.4, .4), m.p.y + m.h + Base.sorte(.3), m.p.z + Base.sorte(-.4, .4), Vector3(2, .35, .6), {"v": Vector3(0, Base.sorte(.4, 1), 0), "g": 0, "vida": 1.1, "tam": .11, "brilho": 1})
static func _come(m: Dictionary, s) -> bool: return s != null and Fazenda.baseDe(s.k) in Dados.ler("COMIDA").get(m.t, m.d.get("come", []))
static func tratar(m: Dictionary) -> bool:
	var s = Jogador_.mao()
	if not s or m.d.get("mau"): return false
	if Fazenda.item(s.k).get("tosa"):
		if m.t != "bolim": Tela_.recado("Só o Bolim dá felpa")
		elif _tem(m, "filhote") or _tem(m, "pelado"): Tela_.recado("A felpa ainda está crescendo")
		else:
			Jogador_.soltar(Itens.novo("felpa", 1 + int(Base.sorte() * 3)), m.p + Vector3(0, .8, 0))
			m.pelado = 200.0
			m.manso = true
			Construir.usarFerr()
			conta("tosas")
			Som.efeito("tosar")
			J.golpe = 1.0
		return true
	if not _come(m, s): return false
	if _tem(m, "filhote") or _tem(m, "amor") or _tem(m, "cria"): Tela_.recado("Ele não quer comer agora")
	elif rebanhoCheio() and not m.get("manso"): Tela_.recado("Seu rebanho já está no limite")
	else:
		m.amor = 30.0
		m.manso = true
		Jogador_.gastarMao()
		coracoes(m)
		Som.efeito("carinho")
		J.golpe = 1.0
	return true
static func _par(m: Dictionary, longe: float):
	for o in J.mobs:
		if not is_same(o, m) and o.t == m.t and _tem(o, "amor") and Vector2(o.p.x - m.p.x, o.p.z - m.p.z).length() < longe: return o
	return null
# Quem está com fome de cria procura o par; os outros seguem a comida na mão. Devolve o lugar ou null.
static func atraido(m: Dictionary):
	if m.d.get("mau"): return null
	if _tem(m, "amor"):
		var par = _par(m, 9)
		if par: return par.p
	return J.j.p if _come(m, Jogador_.mao()) and J.j.p.distance_to(m.p) < 10 else null
static func criacao(dt: float) -> void:
	for m in J.mobs:
		for k in ["amor", "cria", "pelado"]:
			if _tem(m, k): m[k] -= dt
		if _tem(m, "filhote"):
			m.filhote -= dt
			if m.filhote <= 0: crescer(m, 0)
	for m in J.mobs.duplicate():
		if not _tem(m, "amor"): continue
		var par = _par(m, 2.2)
		if not par: continue
		m.amor = 0.0
		par.amor = 0.0
		m.cria = 120.0
		par.cria = 120.0
		var f = Vida.criarMob(m.t, Vector3((m.p.x + par.p.x) / 2, m.p.y + .1, (m.p.z + par.p.z) / 2))
		if f == null: continue
		f.manso = true
		crescer(f, 240)
		coracoes(f)
		conta("crias")
		Jogador_.ganhar(3)
		Tela_.recado("Nasceu um filhote de " + m.d.n)
	J.rebanho = J.rebanho.filter(_longeAinda)
# Animais cuidados não somem: ficam guardados até você voltar.
static func _longeAinda(r: Dictionary) -> bool:
	if Vector2(r.p[0] - J.j.p.x, r.p[2] - J.j.p.z).length() > 60 or not J.m.chunk(floori(r.p[0]) >> 4, floori(r.p[2]) >> 4): return true
	var m = Vida.criarMob(r.t, Gente.v3(r.p))
	if m == null: return true
	m.manso = true
	for k in ["vida", "pelado", "cria"]: m[k] = r.get(k)
	crescer(m, r.filhote if r.get("filhote") else 0.0)
	return false

# ---------- o chefe que estiver lutando ----------
# `de`: pedaço do corpo de um chefe grande.
static func chefe() -> void:
	var barra := Tela_.S("#chefe")
	if not barra: return
	for m in J.mobs:
		if not m.d.get("chefe") or m.get("de"): continue
		barra.oculto = false
		barra.achar("span").texto = m.d.n
		barra.est("--v", clampf(float(m.vida) / m.d.vida, 0, 1))
		return
	barra.oculto = true

# ---------- missões ----------
static func temFerrite(j: Dictionary) -> bool: return j.get("mod", {}).values().any(func(n): return n >= 4)
static func _fez(id: String) -> bool:
	var s := stats()
	match id:
		"fogo": return J.j.fogueiras.size() > 0
		"placa": return J.cont.values().any(func(c): return true if c.get("t") == "placa" and c.get("texto") else false)
		"bichos": return J.j.diario.size() >= 3
		"peixe": return s.get("peixes", 0) >= 3
		"barco": return s.get("remou", 0) > 0
		"tosa": return s.get("tosas", 0) > 0
		"cria": return s.get("crias", 0) > 0
		"viagem": return s.get("viagens", 0) > 0
		"ferro": return temFerrite(J.j)
		"chefe": return s.get("chefes", 0) > 0
	return false
static func premio(itensP: Array, xp: int) -> String: return ", ".join(itensP.map(func(q): return "%d %s" % [q[1], Fazenda.item(q[0]).n])) + " e %d XP" % xp
static func missoes() -> void:
	var j: Dictionary = J.j
	if j.get("missoes") == null: j.missoes = {}
	for m in Dados.ler("MISSOES"): # [id, título, função, prêmio, xp]
		if j.missoes.get(m[0]) or not _fez(m[0]): continue
		j.missoes[m[0]] = 1
		for q in m[3]:
			var s := Itens.novo(q[0], q[1])
			var resta := Itens.guardar(j.inv, s)
			if resta: Jogador_.soltar(Itens._com(s, resta), j.p)
		Jogador_.ganhar(m[4])
		Tela_.recado("Missão concluída: " + m[1])
		Som.efeito("missao")
		J.mudou = true
		return
static func telaMissoes() -> String:
	if J.criativo: return ""
	var feitas: Dictionary = J.j.missoes if J.j.get("missoes") else {}
	var l: Array = Dados.ler("MISSOES")
	return '<h3>Missões <small>%d de %d</small></h3><div class="missoes">' % [feitas.size(), l.size()] + "".join(l.map(func(m): return '<div class="missao%s" data-missao="%s"><b>%s</b><span>%s<small>%s</small></span></div>' % [" feita" if feitas.get(m[0]) else "", m[0], "✓" if feitas.get(m[0]) else "", m[1], premio(m[3], m[4])])) + "</div>"

# ---------- usar ----------
# Tudo o que o botão direito faz e não é pôr bloco. Devolve true se tratou o clique.
static func usarVida() -> bool:
	var j: Dictionary = J.j
	var a = J.alvo
	var s = Jogador_.mao()
	var it := Fazenda.item(s.k) if s else {}
	if j.get("barco") != null:
		desembarcar()
		return true
	if J.pesca:
		pescar()
		return true
	if it.get("ovo"):
		if a:
			var m = Vida.criarMob(it.ovo, Vector3(a.x + a.n[0] + .5, a.y + a.n[1] + .05, a.z + a.n[2] + .5))
			if m:
				m.manso = not m.d.get("mau")
				coracoes(m)
			J.golpe = 1.0
		return true
	if J.alvoMob: return tratar(J.alvoMob)
	var posto = Mercado.mercadorNaMira()
	if posto:
		var q := Mercado.registrarPosto(posto)
		if not Mercado.atendem():
			Tela_.recado("O mercador se recolheu. Volte quando o sol nascer.")
			return true
		Tela_.abrirTela("troca", q)
		Som.efeito("diario")
		return true
	var i := barcoNaMira()
	if i >= 0 and not j.get("agacha"):
		embarcar(i)
		return true
	if it.get("pesca"):
		pescar()
		return true
	if s and s.k == "barco":
		lancarBarco()
		return true
	if not a or j.get("agacha"): return false
	var k := Fazenda.chaveDe(a.x, a.y, a.z)
	if Fazenda.bl(a.id).get("letreiro"):
		if not J.cont.has(k): J.cont[k] = {"t": "placa", "texto": ""}
		Tela_.abrirTela("placa", k)
		return true
	if a.id == Fazenda.B("fogueira_apagada"):
		if J.clima.get("i", 0) > .5 and exposto(a.x, a.y, a.z) and tempoEm(a.x, a.z) == "chuva": Tela_.recado("A chuva não deixa acender. Cubra a fogueira.")
		else:
			if J.cont.has(k): J.cont[k].apagada = false
			Blocar.por(a.x, a.y, a.z, Fazenda.B("fogueira"))
			Laco.tente(Som, "forja")
			Ar.faiscas(a.x, a.y, a.z, 12)
		return true
	return false

# ---------- a cada quadro ----------
static func viver(dt: float) -> void: Laco.viver(dt)
# A chuva e o desenhar das frentes são chamados por quem é dono.
static func desenharVida(t: float) -> void:
	letreiros()
	desenharAves(t)
	if not J.j: return
	Vida.desenharPeixes()
	desenharBarcos(t)
	Mercado.desenharMercadores(t)
	if not J.estado in ["menu", "morto"]: desenharLinha(t)

# ====================== MODO CONSTRUTOR ======================
static var MOVEIS := RegEx.create_from_string("^(degrau_|escada_|cerca|letreiro|porta|catre|bau|placa_vidro|lanterna|corda|fogueira)")
static var MAQUINAS := RegEx.create_from_string("^(bancada|fornalha|refinador|fabricador|ger_|celula)")
static var ROBOS := RegEx.create_from_string("^(robo_|modulo_|registro_automato)")
static var NATUREZA := RegEx.create_from_string("^(flor_|cogumelo|cogu_(pao|amargo)$|junco|musgo_lume|muda_|espinheiro|capim|arbusto|brasa_flor|sol_seco|estrela_gelo|folha_|samambaia|trevo|tufo_|grama_)")
static var FAMILIA := RegEx.create_from_string("^(degrau|escada|bau|ger|muda|tinta|flor|semente|tronco|lanterna)_?")
static var catAtual := "Blocos"
static var catBusca := ""
static var vistaCri := "itens"
static var quantos := 1
static func categoria(it: Dictionary) -> String:
	if it.get("ovo"): return "Criaturas"
	if ROBOS.search(it.k): return "Robôs"
	if MAQUINAS.search(it.k): return "Máquinas"
	if MOVEIS.search(it.k): return "Construção"
	if ["ferr", "tiro", "pesca", "tosa", "regador", "aduba"].any(func(k): return true if it.get(k) else false) or it.k in ["barco", "multi"]: return "Ferramentas"
	if it.get("veste") != null: return "Proteção"
	if it.get("come"): return "Comida"
	if NATUREZA.search(it.k): return "Natureza"
	return "Blocos" if it.get("bloco") else "Materiais"
# Dentro da categoria, os parentes ficam juntos: ferramentas por tipo, armaduras por parte, o resto pelo começo do nome.
static func parentes(it: Dictionary):
	if it.get("ferr"): return "f" + it.ferr
	if it.get("veste") != null: return "v%d" % it.veste
	if ROBOS.search(it.k): return "0" if it.k.begins_with("robo_") else "1"
	return it.k.split("_")[0] if FAMILIA.search(it.k) else null
static func ordenar(lista: Array) -> Array:
	var onde := {}
	var l := []
	for i in lista.size():
		var p = parentes(lista[i])
		if p != null and not onde.has(p): onde[p] = i
		l.append([lista[i], i if p == null else onde[p], i])
	l.sort_custom(func(a, b): return a[1] < b[1] if a[1] != b[1] else a[2] < b[2])
	return l.map(func(a): return a[0])
static func kitConstrutor() -> void:
	var l := ["tabua", "pedra", "tijolo", "vidro", "lanterna", "escada_tabua", "cerca", "porta"]
	for i in l.size():
		if Itens.itens.has(l[i]): J.j.inv[i] = Itens.novo(l[i], 1)
static func pilhaDe(k: String, n: float) -> Dictionary: return Itens.novo(k, clampi(roundi(n), 1, Itens.itens[k].max))
# n = 0: pega o item sem mexer na quantidade de quem já está na barra.
static func darItem(k: String, n := 0) -> void:
	var inv: Array = J.j.inv
	var barra := range(Base.BARRA)
	var tem := barra.filter(func(x): return inv[x] != null and inv[x].k == k)
	var vazios := barra.filter(func(x): return inv[x] == null)
	var i: int = tem[0] if tem else J.j.sel if not inv[J.j.sel] or not vazios else vazios[0]
	if n or not tem: inv[i] = pilhaDe(k, n)
	J.j.sel = i
	J.mudou = true
	Som.efeito("barra")
static func copiarBloco() -> void:
	if not J.alvo: return
	var b := Fazenda.bl(J.alvo.id)
	for k in [b.k, b.get("drop")]:
		if k and Itens.itens.has(k):
			darItem(k)
			return
static func semAcento(t: String) -> String:
	t = t.to_lower()
	for q in ["aáàâãä", "eéèêë", "iíìîï", "oóòôõö", "uúùûü", "cç"]:
		for c in q: t = t.replace(c, q[0])
	return t
static func htmlPecas() -> String:
	var q := semAcento(catBusca.strip_edges())
	var l := ordenar(Itens.itens.values().filter(func(it): return not it.get("q") and (semAcento(it.n).contains(q) if q else categoria(it) == catAtual)))
	return "".join(l.map(func(it): return '<button class="peca" data-dar="%s" title="%s"><img src="%s" alt="" draggable="false"><span>%s</span></button>' % [it.k, Tela_.esc(it.n), Tela_.ico(it.k), Tela_.esc(it.n)])) if l else '<p class="dica">Nada com esse nome.</p>'
static func pecasCatalogo() -> void: if Tela_.S("#catalogo"): Tela_.S("#catalogo").html = htmlPecas()
static func htmlVagas() -> String:
	return "".join(range(Base.BARRA).map(func(i):
		var s = J.j.inv[i]
		var dentro := '<img src="%s" alt="%s" draggable="false">' % [Tela_.ico(s.k), Tela_.esc(Itens.itens[s.k].n)] + ("<b>%d</b>" % s.n if s.n > 1 else "") if s else ""
		return '<button class="peca%s" data-vaga="%d" aria-label="Espaço %d"><kbd>%d</kbd>%s</button>' % [" on" if i == J.j.sel else "", i, i + 1, i + 1, dentro]))
static func vagasCatalogo() -> void: if Tela_.S("#vagas"): Tela_.S("#vagas").html = htmlVagas()

# ---------- movimentação ----------
# Procura em anéis cada vez maiores o ponto mais perto do bioma, e entra um pouco nele para não parar na beirada.
static func acharBioma(bio: int) -> Variant:
	var px: float = J.j.p.x
	var pz: float = J.j.p.z
	var serve := func(x: int, z: int):
		var c = J.g.coluna(x, z)
		return c if c.bio == bio and not c.get("lava") and not c.get("brasa") else null
	for r in range(0, 7201, 28):
		var n := maxi(1, ceili(r * 6.2832 / 28))
		for k in n:
			var a := float(k) / n * 6.2832
			if not serve.call(floori(px + cos(a) * r), floori(pz + sin(a) * r)): continue
			for d in [56, 40, 24, 12, 0]:
				var X := floori(px + cos(a) * (r + d))
				var Z := floori(pz + sin(a) * (r + d))
				var c = serve.call(X, Z)
				if c: return [X, maxi(c.h, Dados.ler("MAR")) + 1, Z]
	return null
static func teleportar(bio: int) -> void:
	var nome: String = Dados.ler("NOME_BIOMA")[bio]
	var p = acharBioma(bio)
	if not p:
		Tela_.recado("Não achei %s por perto neste mundo" % nome)
		return
	var longe := roundi(Vector2(p[0] - J.j.p.x, p[2] - J.j.p.z).length())
	viajar(p, 0)
	Tela_.recado("%s, a %d blocos" % [nome, longe])
static func faixaCri(k: String, nome: String, a, b, passo, v, ver: Callable) -> String:
	return '<label class="faixa"><span>%s<b>%s</b></span><input type="range" data-cri="%s" min="%s" max="%s" step="%s" value="%s"></label>' % ([nome, ver.call(v), k] + [a, b, passo, v].map(Tela_.num))
static func vezes(v: float) -> String: return ("%.2f" % v).rstrip("0").rstrip(".").replace(".", ",") + "×"
# A hora do mundo vai de 0 (amanhece) a 1; no relógio, o amanhecer são 6 h.
static func relogio(t: float) -> String:
	var m := roundi((t * 24 + 6) * 60) % 1440
	return "%02d:%02d" % [m / 60, m % 60]
static func opcoesCri(k: String, atual, l: Array) -> String: return '<div class="escolhas">%s</div>' % "".join(l.map(func(q): return '<button data-%s="%s" class="%s">%s</button>' % [k, Tela_.num(q[0]), "on" if Tela_.num(q[0]) == Tela_.num(atual) else "", q[1]]))
static func htmlCorpo() -> String:
	var c: Dictionary = J.clima
	if vistaCri == "mov":
		return "<h3>Velocidade</h3>" + faixaCri("velCorre", "Corrida", 1, 3, .25, J.OP.velCorre, vezes) + faixaCri("velVoo", "Voo", 1, 3, .25, J.OP.velVoo, vezes) + '<p class="dica">Voo: dois toques no Espaço liga e desliga, R acelera.</p><h3>Ir ao bioma mais próximo</h3><div class="escolhas destinos">' + "".join(Dados.ler("DESTINOS").map(func(b): return '<button data-bioma="%d">%s</button>' % [b, Dados.ler("NOME_BIOMA")[b]])) + "</div>"
	if vistaCri == "clima":
		return ("<h3>Período do dia</h3>" + opcoesCri("hora", "", [[.02, "Amanhecer"], [.1, "Manhã"], [.25, "Meio-dia"], [.38, "Tarde"], [.49, "Entardecer"], [.62, "Noite"], [.75, "Meia-noite"]]) + faixaCri("relogio", "Relógio", 0, .995, .005, snappedf(J.t, .001), relogio)
			+ "<h3>Velocidade do dia</h3>" + opcoesCri("ritmo", c.ritmo if c.get("ritmo") != null else 1, [[0, "Parado"], [.5, "Lento"], [1, "Normal"], [4, "4×"], [20, "20×"]])
			+ "<h3>Tempo</h3>" + opcoesCri("forca", (c.n if c.get("n") else 1) if c.chove else 0, [[0, "Limpo"], [1, "Fechando"], [2, "Tempestade"], [3, "Céu fechado"]])
			+ "<h3>O que cai do céu</h3>" + opcoesCri("queda", c.tipo if c.get("tipo") else "", [["", "Do bioma"], ["chuva", "Chuva"], ["neve", "Neve"], ["areia", "Areia"]])
			+ "<h3>O tempo muda sozinho?</h3>" + opcoesCri("fixo", 1 if c.get("fixo") else 0, [[0, "Sim"], [1, "Não, manter assim"]]))
	return ('<div class="busca"><input id="buscaCat" type="search" placeholder="Buscar em tudo" autocomplete="off" aria-label="Buscar item" value="%s"></div><nav class="abas">' % Tela_.esc(catBusca) + "".join(Dados.ler("CATEGORIAS").map(func(n): return '<button data-cat="%s" class="%s">%s</button>' % [n, "on" if n == catAtual else "", n])) + "</nav>"
		+ '<div class="quantia"><span>Quantidade</span>' + opcoesCri("quantos", quantos, Dados.ler("QUANTIAS")) + '<input type="number" data-cri="quantos" min="1" max="60" value="%d" aria-label="Quantidade"></div><div id="catalogo"></div>' % mini(quantos, 60)
		+ '<p class="dica"><kbd>Shift</kbd> + clique pega a pilha inteira · arraste para a barra · na barra, <kbd>Shift</kbd> + clique ou arrastar para fora remove</p>')
static func corpoConstrutor() -> void:
	if not Tela_.S("#corpoCri"): return
	for b in Tela_.todos("[data-vista]"): b.classe("on", b.dado("vista") == vistaCri)
	Tela_.S("#corpoCri").html = htmlCorpo()
	if vistaCri != "itens": return
	Tela_.pagina.ouvir(Tela_.S("#buscaCat"), "input", func(ev):
		catBusca = ev.alvo.valor
		pecasCatalogo())
	pecasCatalogo()
const HTML_CONSTRUTOR := '<div class="painel construtor"><header class="topo-tela"><h2>Construtor</h2><span><kbd>E</kbd> fecha</span><button class="mini" data-acao="mapa">Mapa <kbd>M</kbd></button><button class="mini" data-acao="diario">Diário <kbd>J</kbd></button><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><nav class="abas vistas"><button data-vista="itens">Itens</button><button data-vista="mov">Movimentação</button><button data-vista="clima">Clima</button></nav><div id="corpoCri"></div><h3 class="titulo-barra">Barra rápida <button class="mini" data-limpar>Esvaziar o espaço</button></h3><div id="vagas"></div></div>'
static func telaConstrutor():
	catBusca = ""
	arrasto = null
	semClique = false
	if not Tela_.pagina: return
	ouve()
	Tela_.S("#tela").html = HTML_CONSTRUTOR
	corpoConstrutor()
	vagasCatalogo()

# ---------- cliques das telas ----------
static var arrasto = null
static var semClique := false
static var _pagina_ouvida = null
# Uma vez em cada página. Chamada por quem põe botão numa tela.
static func ouve() -> void:
	var p := Tela_.pagina
	if not p or is_same(_pagina_ouvida, p): return
	_pagina_ouvida = p
	p.ouvir(p.q("#tela"), "click", _clique)
	p.ouvir(p.q("#tela"), "input", _faixa)
	p.ouvir(p.q("#tela"), "mousedown", _pega)
	p.ouvir(p.raiz, "mousemove", _leva)
	p.ouvir(p.raiz, "mouseup", _larga)
static func _na(t: String) -> bool: return true if J.tela and J.tela.t == t else false
static func _clique(ev: Dictionary) -> void:
	var a: Elem = ev.alvo
	var b := a.perto("[data-viajar]")
	if b:
		if not b.tem("certeza"):
			b.classe("certeza", true)
			b.texto = "Confirmar viagem"
			return
		return viajar(Fazenda.deChave(b.dado("viajar")), int(b.dado("custo")))
	b = a.perto("[data-favorito]")
	if b:
		Mercado.favoritar(b.dado("favorito"))
		if _na("troca"): Mercado.telaTroca(J.tela.k)
		else: Tela_.telaMapa()
		return
	if _na("troca"): Mercado.clique(a)
	elif _na("criativo") and a.perto("button"): _clique_cri(a.perto("button"), ev.get("shift", false))
static func _marca(b: Elem) -> void: for q in b.pai.criancas: if q.tag == "button": q.classe("on", q == b)
static func _valor(e: Elem, v) -> void:
	e.valor = Tela_.num(v)
	if e.campo: e.campo.text = e.valor
	e.pag.repintar(e)
static func _clique_cri(b: Elem, shift: bool) -> void:
	if semClique:
		semClique = false
		return
	var c: Dictionary = J.clima
	var tem := func(k: String) -> bool: return b.dado(k) != null
	if tem.call("dar"):
		darItem(b.dado("dar"), 999 if shift else quantos)
		vagasCatalogo()
	elif tem.call("vaga"):
		if shift:
			J.j.inv[int(b.dado("vaga"))] = null
			J.mudou = true
			Som.efeito("mover")
		else: J.j.sel = int(b.dado("vaga"))
		vagasCatalogo()
	elif tem.call("limpar"):
		J.j.inv[J.j.sel] = null
		J.mudou = true
		vagasCatalogo()
	elif tem.call("cat"):
		catAtual = b.dado("cat")
		catBusca = ""
		_valor(Tela_.S("#buscaCat"), "")
		_marca(b)
		pecasCatalogo()
	elif tem.call("bioma"): teleportar(int(b.dado("bioma")))
	elif tem.call("vista"):
		vistaCri = b.dado("vista")
		corpoConstrutor()
		Som.efeito("opcao")
	elif tem.call("quantos"):
		quantos = int(b.dado("quantos"))
		_valor(Tela_.S('#tela [data-cri="quantos"]'), mini(quantos, 60))
		_marca(b)
		Som.efeito("opcao")
	else:
		if tem.call("hora"):
			J.t = float(b.dado("hora"))
			var r := Tela_.S('#tela [data-cri="relogio"]')
			_valor(r, J.t)
			r.pai.achar("b").texto = relogio(J.t)
		elif tem.call("ritmo"): c.ritmo = float(b.dado("ritmo"))
		elif tem.call("forca"):
			var n := int(b.dado("forca"))
			c.chove = n > 0
			if n: c.n = n
			c.t = 600.0
		elif tem.call("queda"):
			c.tipo = b.dado("queda") if b.dado("queda") else null
			Clima.refazer()
		elif tem.call("fixo"): c.fixo = b.dado("fixo") == "1"
		else: return
		if not tem.call("hora"): _marca(b)
		J.mudou = true
		Som.efeito("opcao")
static func _faixa(ev: Dictionary) -> void:
	var k = ev.alvo.dado("cri")
	if not _na("criativo") or not k: return
	var v := float(ev.alvo.valor)
	if k == "quantos":
		quantos = clampi(roundi(v), 1, 60)
		for q in Tela_.todos("[data-quantos]"): q.classe("on", int(q.dado("quantos")) == quantos)
		return
	if k == "relogio":
		J.t = v
		J.mudou = true
		ev.alvo.pai.achar("b").texto = relogio(v)
		return
	J.OP[k] = v
	ev.alvo.pai.achar("b").texto = vezes(v)
	Salvar.gravar("opcoes", J.OP)
# Arrastar do catálogo para a barra, trocar de lugar nela, ou tirar arrastando para fora.
static func _pega(ev: Dictionary) -> void:
	if not _na("criativo") or ev.botao != 0: return
	semClique = false
	var b: Elem = ev.alvo.perto("[data-dar],[data-vaga]")
	if not b: return
	var vaga := int(b.dado("vaga")) if b.dado("vaga") != null else -1
	var s = J.j.inv[vaga] if vaga >= 0 else pilhaDe(b.dado("dar"), 999 if ev.shift else quantos)
	if s: arrasto = {"s": s, "vaga": vaga, "p": Vector2(ev.x, ev.y), "andou": false}
static func _leva(ev: Dictionary) -> void:
	if not arrasto or arrasto.andou or arrasto.p.distance_to(Vector2(ev.x, ev.y)) < 6: return
	arrasto.andou = true
	Tela_.pintarEspaco(Tela_.S("#cursor"), arrasto.s)
static func _larga(ev: Dictionary) -> void:
	var a = arrasto
	arrasto = null
	if not a or not a.andou: return
	Tela_.pintarEspaco(Tela_.S("#cursor"), null)
	if not _na("criativo"): return
	semClique = true # o clique que vem junto com o soltar não conta
	var alvo: Elem = ev.alvo.perto("[data-vaga]")
	var inv: Array = J.j.inv
	if alvo:
		var i := int(alvo.dado("vaga"))
		var era = inv[i]
		inv[i] = a.s
		if a.vaga >= 0: inv[a.vaga] = era
		J.j.sel = i
		Som.efeito("mover")
	elif a.vaga >= 0:
		inv[a.vaga] = null
		Som.efeito("mover")
	J.mudou = true
	vagasCatalogo()
