class_name Jogador_
# Porte de src/jogo.js: o viajante e o que ele faz com as mãos. Cada função leva o nome do original. O estado mora em J.j.

static var blocos: Array = Itens.blocos
static var itens: Dictionary = Itens.itens
static var B: Dictionary = Dados.ler("B")
static var CAMA: Array = Dados.ler("CAMA")
static var ARMA: Dictionary = Dados.ler("ARMA")
static var BAT: float = Dados.ler("BAT")
static var RESERVA: float = Dados.ler("RESERVA")
static var CUSTO_TIRO: float = Dados.ler("CUSTO_TIRO")
static var TEMPO_TIRO: float = Dados.ler("TEMPO_TIRO")
static var PESO: Dictionary = Dados.ler("PESO") # de cada arma: recuperação, preparo e os golpes que alterna
static var DANO_DO_LUGAR: Array = Dados.ler("DANO_DO_LUGAR")
static var GELO := cor(Dados.ler("C").gelo)

# O que o original escreve direto na página e a frente tela lê daqui.
static var motivoMorte := "" # o texto de #morte p
static var brigaAte := 0.0 # Trilha.brigaAte, no relógio de agora()

# performance.now(). A prova fixa o valor, para o combo expirar na mesma hora que no original.
static var relogioFixo := -1.0
static func agora() -> float: return Time.get_ticks_usec() / 1000.0 if relogioFixo < 0 else relogioFixo
static func cor(l) -> Vector3: return Vector3(l[0], l[1], l[2])
static func v3(l) -> Vector3: return l if l is Vector3 else Vector3(l[0], l[1], l[2])
static func _em(p: Vector3) -> int: return J.m.pegar(floori(p.x), floori(p.y), floori(p.z))

static func som(nome: String, args := []) -> void: Laco.tente(Som, nome, args) # métodos do objeto Som que não são funções soltas no original: Som.forja(), Som.bancada()...

# O mouse move o olhar; d em pixels.
static func virar(d: Vector2) -> void:
	var k: float = .0022 * J.OP.sens
	J.j.yaw -= d.x * k
	J.j.pit = clampf(J.j.pit - d.y * k, -1.55, 1.55)

# ---------- mira ----------
static func livreEm(p, l: float, h: float) -> bool:
	for y in range(floori(p[1]), floori(p[1] + h) + 1):
		for q in [[-l, -l], [l, -l], [-l, l], [l, l]]:
			if Blocos.SOLIDO[J.m.pegar(floori(p[0] + q[0]), y, floori(p[2] + q[1]))]: return false
	return true

# b = [x0, y0, z0, x1, y1, z1]. Devolve { t: distância, a: eixo da face } ou null.
static func raioCaixa(o: Vector3, d: Vector3, b):
	var t0 := 0.0
	var t1 := 1e9
	var f := 0
	for a in 3:
		var i := 1.0 / d[a] if d[a] else INF
		var n: float = (b[a] - o[a]) * i
		var g: float = (b[a + 3] - o[a]) * i
		if n > g:
			var w := n
			n = g
			g = w
		if n > t0:
			t0 = n
			f = a
		t1 = minf(t1, g)
		if t0 > t1: return null
	return {"t": t0, "a": f}

# A caixa de uma criatura, com folga.
static func caixaDe(m, folga := 0.0) -> Array:
	var p: Vector3 = m.p
	var l: float = m.l + folga
	return [p.x - l, p.y, p.z - l, p.x + l, p.y + m.h, p.z + l]

# O bloco na mira: { x, y, z, id, n: face, t: distância, cx: a caixa }, ou null.
static func mirar(o: Vector3, d: Vector3, max_: float):
	var c := Vector3i(o.floor())
	var s := Vector3i(d.sign())
	var dt := [0.0, 0.0, 0.0]
	var t := [0.0, 0.0, 0.0]
	for a in 3:
		dt[a] = absf(1.0 / d[a]) if d[a] else INF
		t[a] = (c[a] + 1 - o[a] if d[a] > 0 else o[a] - c[a]) * dt[a] if d[a] else INF
	for i in 40:
		var id: int = J.m.pegar(c.x, c.y, c.z)
		if id and Blocos.TIPO[id] != 3:
			for q in Blocos.lista[id].mira:
				var cx := [c.x + q[0], c.y + q[1], c.z + q[2], c.x + q[3], c.y + q[4], c.z + q[5]]
				var h = raioCaixa(o, d, cx)
				if h and h.t <= max_:
					var n := Vector3i.ZERO
					n[h.a] = -s[h.a]
					return {"x": c.x, "y": c.y, "z": c.z, "id": id, "n": n, "t": h.t, "cx": cx}
		var a := (0 if t[0] < t[2] else 2) if t[0] < t[1] else (1 if t[1] < t[2] else 2)
		if t[a] > max_: return null
		c[a] += s[a]
		t[a] += dt[a]
	return null

static func olho() -> Vector3: return J.j.p + Vector3(0, 1.32 if J.j.get("agacha") else 1.6, 0)
static func frente() -> Vector3:
	var j: Dictionary = J.j
	var c := cos(j.pit)
	return Vector3(-sin(j.yaw) * c, sin(j.pit), -cos(j.yaw) * c)

# ---------- jogador ----------
static func ligarJato() -> void:
	var j: Dictionary = J.j
	if j.get("jato"):
		j.jato = false
		Som.efeito("jatoDesliga")
		return
	if j.get("barco") != null or Blocos.NIVEL[_em(j.p + Vector3(0, .35, 0))]: return
	if j.bat < 4:
		Som.efeito("semEnergia")
		Tela_.recado("Sem energia: carregue num gerador")
		return
	j.jato = true
	J.jatoBaixo = false
	Som.efeito("jatoLiga")
	for i in 14: Ar.part(j.p.x + Base.sorte(-.3, .3), j.p.y + .4, j.p.z + Base.sorte(-.3, .3), Vector3(2.8, 1.3, .25), {"v": Vector3(Base.sorte(-2, 2), Base.sorte(-3, 0), Base.sorte(-2, 2)), "g": 0, "vida": .4, "tam": .14, "brilho": 1.2})

static func voarJato(dt: float, k: Dictionary) -> void:
	var j: Dictionary = J.j
	j.v.y += ((6.5 if k.get("Space") else -6.0 if k.get("KeyC") else -1.2) - j.v.y) * minf(1, dt * 6)
	j.pico = j.p.y
	if not J.criativo: j.bat -= dt * BAT / (Base.jatoMax() * 4)
	var yaw: float = J.pose.yaw if Corpo_.vistaAtual() and J.pose else j.yaw
	var x: float = j.p.x + sin(yaw) * .36
	var z: float = j.p.z + cos(yaw) * .36
	if randf() < dt * 60: Ar.part(x + Base.sorte(-.1, .1), j.p.y + .65, z + Base.sorte(-.1, .1), Vector3(3.2, 1.6, .3) if randf() < .5 else Vector3(2.6, .7, .1), {"v": Vector3(Base.sorte(-.6, .6), -4.5, Base.sorte(-.6, .6)), "g": 0, "vida": .3, "tam": .12, "brilho": 1.3})
	if randf() < dt * 14: Ar.part(x, j.p.y + .35, z, Vector3(.45, .44, .5), {"v": Vector3(Base.sorte(-.5, .5), -1.2, Base.sorte(-.5, .5)), "g": 0, "vida": .9, "tam": .2})
	if not J.jatoBaixo and j.bat < 20:
		J.jatoBaixo = true
		Som.efeito("bateriaBaixa")
	if j.bat <= 0:
		j.bat = 0
		j.jato = false
		Som.efeito("bateriaVazia")
		Tela_.recado("Bateria vazia")

static func jogador(dt: float) -> void:
	var j: Dictionary = J.j
	if j.get("barco") != null:
		Oficios.navegar(dt)
		return
	var k: Dictionary = J.tecla if J.estado == "jogo" else {}
	var antes: Vector3 = j.p
	var x := antes.x
	var y := antes.y
	var z := antes.z
	var bx := floori(x)
	var bz := floori(z)
	var pe: int = J.m.pegar(bx, floori(y + .35), bz)
	var cab := _em(olho())
	var nada: bool = Blocos.NIVEL[pe] > 0
	var corda: bool = Blocos.lista[J.m.pegar(bx, floori(y + .4), bz)].sobe or Blocos.lista[J.m.pegar(bx, floori(y + 1.2), bz)].sobe
	var quente: bool = Blocos.LAVA[J.m.pegar(bx, floori(y + .2), bz)] or Blocos.LAVA[J.m.pegar(bx, floori(y + 1), bz)]
	J.subm = Blocos.NIVEL[cab] > 0
	var voa: bool = J.criativo and J.voa
	j.agacha = k.get("KeyC", false) and not corda and not voa
	if J.criativo:
		j.fogo = 0
		if j.p.y < -12:
			j.p.y = 90
			J.voa = true
	var fx := (1.0 if k.get("KeyD") else 0.0) - (1.0 if k.get("KeyA") else 0.0)
	var fz := (1.0 if k.get("KeyS") else 0.0) - (1.0 if k.get("KeyW") else 0.0)
	var n := sqrt(fx * fx + fz * fz)
	if n:
		fx /= n
		fz /= n
	j.corre = k.get("ShiftLeft", false) and fz < 0 and not j.agacha and j.fome > 5
	var vel: float = (1.9 if quente else 2.7 if nada else 1.6 if j.agacha else 6.1 if j.corre else 4.3) * (1 + Base.tal("passo") * .04) * (.45 if J.comendo or J.tiro else 1.0)
	var s := sin(j.yaw)
	var c := cos(j.yaw)
	var turbo: float = (4.0 if k.get("KeyR") else 2.2) * J.OP.velVoo if voa else J.OP.velCorre if J.criativo and j.corre else 1.0
	var ax := (fx * c + fz * s) * vel * turbo
	var az := (-fx * s + fz * c) * vel * turbo
	var r := minf(1, dt * (9.0 if voa else 13.0 if j.chao else 5.0 if nada else 3.2))
	j.v.x += (ax - j.v.x) * r
	j.v.z += (az - j.v.z) * r
	if j.get("jato") and (J.criativo or nada or quente or corda): j.jato = false
	if j.get("jato"): voarJato(dt, k)
	elif voa:
		j.v.y = (10.0 if k.get("Space") else -10.0 if k.get("ShiftLeft") or k.get("ShiftRight") or k.get("KeyC") else 0.0) * J.OP.velVoo
		j.pico = y
	elif corda:
		j.v.y = 3.6 if k.get("Space") else -3.8 if k.get("KeyC") else maxf(-.9, minf(0, j.v.y))
		j.pico = y
	elif nada or quente:
		j.v.y += (15.0 if k.get("Space") else -14.0 if k.get("KeyC") else -5.0) * dt
		j.v.y *= 1 - 2.6 * dt
		j.pico = y
		if k.get("Space") and j.get("bateu"): j.v.y = 6.2
	else:
		j.v.y = maxf(-46, j.v.y - 26 * dt)
		if k.get("Space") and j.chao:
			j.v.y = 8.3
			j.chao = false
			gastar(.05)
	antes = j.p
	var cai: float = j.v.y
	j.bateu = false
	var passos := maxi(1, ceili(maxf(absf(j.v.x), maxf(absf(j.v.y), absf(j.v.z))) * dt / .45))
	for p in passos:
		for a in [0, 2]:
			var guarda: float = j.p[a]
			var d: float = j.v[a] * dt / passos
			if Fisica.eixo(J.m, j, a, d) and not (j.chao and Fisica.degrau(J.m, j, a, guarda, d)):
				j.v[a] = 0
				j.bateu = true
			if j.agacha and j.chao: # agachado não cai da beirada
				if not Fisica.eixo(J.m, {"p": j.p, "l": j.l, "h": j.h}, 1, -.6):
					j.p[a] = guarda
					j.v[a] = 0
	var era: bool = j.chao
	j.chao = false
	var bateuY := false
	for p in passos:
		if bateuY: break
		bateuY = Fisica.eixo(J.m, j, 1, j.v.y * dt / passos)
	if bateuY:
		if cai < 0:
			j.chao = true
			J.voa = false
			if j.get("jato") and not k.get("Space"): j.jato = false
		j.v.y = 0
	j.pico = maxf(j.pico, j.p.y)
	if j.chao:
		var q: float = j.pico - j.p.y
		if not era and q > .6: Som.efeito("pouso")
		if q > 3.6 and not nada: ferir(floorf(q - 2.8), "caiu de muito alto")
		j.pico = j.p.y
	var and_ := Vector2(j.p.x - antes.x, j.p.z - antes.z).length()
	j.anda = j.get("anda", 0.0) + and_
	var ritmo: float = j.get("ritmo", 0.0)
	j.ritmo = ritmo + ((minf(1, and_ / dt / 5) if j.chao else 0.0) - ritmo) * minf(1, dt * 9)
	if j.chao and j.anda - j.get("ultP", 0.0) > 2.1:
		j.ultP = j.anda
		Som.efeitoPasso(j.p.x, j.p.y, j.p.z)
	gastar(and_ * (.028 if j.corre else .006))
	# Corpo: ar, calor, espinhos, fome e recuperação.
	j.inv0 = maxf(0, j.get("inv0", 0.0) - dt)
	j.tick = j.get("tick", 0.0) + dt
	if J.subm and not J.criativo:
		j.ar -= dt
		if j.ar < 0:
			j.ar = 1
			ferir(2, "ficou sem ar", 0, 0, true)
	else: j.ar = minf(Base.arMax(), j.ar + dt * 5)
	if quente and not J.criativo:
		j.fogo = 5
		ferir(4, "virou brasa na lava")
	if nada and not quente and j.get("fogo", 0) > 0:
		j.fogo = 0
		Som.efeito("apaga")
	if j.get("fogo", 0) > 0 and randf() < dt * 9: som("estalo", [1.3])
	if j.get("fogo", 0) > 0:
		j.fogo -= dt
		ferir(1, "queimou")
		if randf() < .4: Ar.part(j.p.x + Base.sorte(-.3, .3), j.p.y + Base.sorte(1.2), j.p.z + Base.sorte(-.3, .3), Vector3(3, .9, .2), {"v": Vector3(0, 1.4, 0), "g": 0, "brilho": 1, "vida": .6})
	for q in [[.36, 0], [-.36, 0], [0, .36], [0, -.36]]:
		if J.m.pegar(floori(x + q[0]), floori(y + .5), floori(z + q[1])) == B.espinheiro: ferir(1, "se espetou num espinheiro")
	if j.exa > 4:
		j.exa -= 4
		if j.sac > 0: j.sac = maxf(0, j.sac - 1)
		elif J.dif: j.fome = maxf(0, j.fome - 1)
	if j.get("envenenado", 0) > 0: # tira um pouco de vida, mas nunca mata
		j.envenenado -= dt
		j.tickVeneno = j.get("tickVeneno", 0.0) + dt
		if j.tickVeneno >= 1.5:
			j.tickVeneno = 0
			if j.vida > 2: ferir(1, "se envenenou", 0, 0, true)
	if j.tick > 3.4:
		j.tick = 0
		if j.vida < Base.vidaMax() and (j.fome >= 16 or not J.dif):
			j.vida = minf(Base.vidaMax(), j.vida + 1)
			gastar(1.6)
		elif j.fome <= 0 and j.vida > (0 if J.dif == 2 else 2): ferir(1, "passou fome", 0, 0, true)
	if j.p.y < -20: ferir(99, "caiu para fora do mundo", 0, 0, true)

static func gastar(q: float) -> void:
	if not J.criativo: J.j.exa += q * (1 - Base.tal("folego") * .08)

static func ferir(d: float, motivo: String, kx := 0.0, kz := 0.0, direto := false) -> void:
	if Fenix.FX_protege(motivo): return # a Pluma acesa segura o que vem do fogo (src/frentes/60-fenix-z.js:16)
	var j: Dictionary = J.j
	if J.criativo or J.estado == "morto" or j.get("inv0", 0.0) > 0 or (J.dorme and not direto) or J.foto: return
	j.inv0 = .55
	if not direto:
		var def := 0.0
		for v in j.veste: def += Itens.defesaDe(v)
		d *= 1 - minf(.75, def * .055)
		for i in j.veste.size():
			var v = j.veste[i]
			if not v: continue
			v.d -= 1
			if v.d <= 0:
				j.veste[i] = null
				Som.efeito("armadura")
	if J.dif == 2: d *= 1.4
	j.vida -= maxf(.5, d)
	j.v.x += kx
	j.v.z += kz
	if kx or kz: j.v.y = maxf(j.v.y, 4.4)
	if not motivo in DANO_DO_LUGAR: brigaAte = agora() + 9000 # a música de combate só entra quando um inimigo acerta
	Corpo_.dano = 1.0
	Som.efeito("dano")
	if j.vida <= 0: morrer(motivo)

static func morrer(motivo: String) -> void:
	var j: Dictionary = J.j
	j.vida = 0
	if J.tela: Tela_.fecharTela()
	for l: Array in [j.inv, j.veste, j.mao2]:
		for i in l.size():
			var s = l[i]
			if s and s.k == "multi": continue
			if s: soltar(s, j.p + Vector3(0, .8, 0), Vector3(Base.sorte(-3, 3), Base.sorte(3, 6), Base.sorte(-3, 3)))
			l[i] = null
	j.barco = null
	j.jato = false
	J.pesca = null
	motivoMorte = "Você %s. Seus itens ficam no local por 5 minutos, e o nível caiu pela metade." % motivo
	Tela_.estado("morto")
	var frase = Tela_.S("#morte p")
	if frase: frase.texto = motivoMorte
	j.xp = 0
	j.nivel = floori(j.nivel / 2.0)
	j.pontos = mini(j.pontos, j.nivel)
	Som.efeito("morte")

static func renascer() -> void:
	var j: Dictionary = J.j
	J.lista = null
	J.pronto = false
	Tela_.cobrirCarga()
	j.merge({"p": v3(j.nasce), "v": Vector3.ZERO, "vida": Base.vidaMax(), "fome": 20, "sac": 6, "ar": 12, "fogo": 0, "envenenado": 0, "pico": j.nasce[1], "inv0": 2}, true)
	Tela_.estado("jogo")
	Tela_.travar()
	Salvar.salvar()

static func ganhar(n) -> void:
	if J.criativo: return
	var j: Dictionary = J.j
	j.xp += n
	Som.efeito("xp")
	while j.xp >= Base.xpPara(j.nivel):
		j.xp -= Base.xpPara(j.nivel)
		j.nivel += 1
		j.pontos += 1
		Som.efeito("nivel")
		Tela_.recado("Nível %d: você ganhou 1 ponto de talento (tecla E)" % j.nivel)

# ---------- mãos ----------
static func mao(): return J.j.inv[J.j.sel]
static func _k() -> String: # o nome do que está na mão, ou vazio
	var s = mao()
	return s.k if s else ""

# A lanterna ilumina na mão esquerda: a do espaço próprio ou, se ele estiver vazio, a escolhida na barra.
static func naEsquerda():
	if J.j.mao2[0]: return J.j.mao2[0]
	return mao() if _k() == "lanterna" else null

static func trocarEsquerda() -> void:
	var j: Dictionary = J.j
	var s = mao()
	var e = j.mao2[0]
	if s and s.k == "lanterna":
		j.mao2[0] = s
		j.inv[j.sel] = e
	elif e:
		var r := Itens.guardar(j.inv, e)
		j.mao2[0] = Itens._com(e, r) if r else null
	else:
		var i: int = j.inv.find_custom(func(x): return x and x.k == "lanterna")
		if i < 0:
			Tela_.recado("Você não tem uma lanterna")
			return
		j.mao2[0] = j.inv[i]
		j.inv[i] = null
	Som.efeito("mover")

static func armaDe(m):
	if _k() != "multi": return itens[_k()] if mao() else null
	var fixo = J.j.get("fixo")
	return Itens.ferramenta(J.j.mod, fixo if fixo and fixo != "las" else "pic" if m and m.t == "cascudo" else "esp")

# Um golpe por recuperação, com alvo ou no ar. O dano só sai quando a arma chega, no fim da descida.
static func atacar() -> void:
	if J.recarga > 0: return
	var m = J.alvoMob
	var it = armaDe(m)
	var ferr = it.get("ferr") if it else null
	var p: Dictionary = PESO.get(ferr, PESO.mao)
	J.recargaTot = .3 if J.criativo else p.rec * (1 - Construir.bonus("forca", .06))
	J.recarga = J.recargaTot
	J.combo = (J.combo if J.combo != null else -1) + 1 if agora() - (J.golpeu if J.golpeu else 0.0) < 1600 else 0
	J.golpeu = agora()
	var caindo: bool = not J.j.chao and J.j.v.y < -1
	J.atq = {"p": 0.0, "dur": J.recarga * .9, "antes": p.antes, "fim": p.antes + .2, "tipo": "cima" if caindo and ferr else p.golpes[J.combo % p.golpes.size()], "m": m, "it": it, "caindo": caindo, "ferr": ferr, "parado": 0.0, "soou": false, "acertou": false}
	J.golpe = 1.0 # o som sai na descida, não no preparo
	J.golpeAnt = 1.0

static func acertar(a: Dictionary) -> void:
	var m = a.m
	if not m or not Lista.tem(J.mobs, m) or m.vida <= 0: return
	if (m.p + Vector3(0, m.h / 2.0, 0)).distance_to(olho()) > 4.4 + m.l: return # saiu do alcance enquanto o braço armava
	var d: float = 999.0 if J.criativo else (a.it.dano if a.ferr else 1) * (1 + Construir.bonus("forca", .06))
	if a.caindo: d *= 1.4
	if m.t == "cascudo": d *= 2.4 if a.ferr == "pic" else .6
	var f := frente() * (9.0 if a.ferr == "mac" else 6.0)
	Vida.ferirMob(m, d, f.x, f.z)
	Construir.usarFerr(1 if a.ferr == "esp" else 2)
	gastar(.1)
	a.parado = a.antes * .18 # a arma trava um instante no impacto: quanto mais pesada, mais tempo

static func andarGolpe(dt: float) -> void:
	var a = J.atq
	if not a: return
	if J.minera:
		J.atq = null
		return
	if a.parado > 0:
		a.parado -= dt
		return
	a.p += dt / a.dur
	if not a.soou and a.p >= a.antes:
		a.soou = true
		Som.golpe(a.ferr)
	if not a.acertou and a.p >= a.fim:
		a.acertou = true
		acertar(a)
	if a.p >= 1: J.atq = null
	else: J.golpe = maxf(J.golpe, .02)

static func usar() -> void:
	var j: Dictionary = J.j
	var a = J.alvo
	var s = mao()
	var it = itens[s.k] if s else {}
	if J.usou > 0 or (J.bau and J.bau.alvo): return
	J.usou = .24
	if Oficios.usarVida() or Frentes.em("usar", [a, s]): return
	if a and not j.get("agacha") and _usarBloco(a, s, it): return
	if s and s.k == "celula":
		usarCelula(s)
		return
	if Fazenda.usarFazenda(): return
	if it.get("carga"):
		if Tela_.preso("las"):
			Tela_.recado("A carga tóxica é para o laser, liberado no segundo reparo do fabricador")
			return
		j.toxico = j.get("toxico", 0) + it.carga
		gastarMao()
		Som.efeito("veneno")
		J.mudou = true
		Tela_.recado("Laser carregado: %d tiros tóxicos" % j.toxico)
		return
	if it.get("tinge"):
		tingir(it)
		return
	if it.get("come") and (j.fome < 20 or it.get("cura")):
		J.comendo = {"k": s.k, "t": 0.0}
		return
	if it.get("tiro"):
		if J.tiro: return
		if not J.criativo and not Itens.contar(j.inv, "lasca"):
			Tela_.recado("O estilingue usa lascas")
			return
		J.tiro = {"t": 0.0, "cheio": false}
		Som.efeito("estica")
		return
	if it.get("veste") != null:
		var v = j.veste[it.veste]
		j.veste[it.veste] = s
		j.inv[j.sel] = v
		Som.efeito("mover")
		return
	# Vagonete apontado para um trilho toma o lugar dele (o desenho já traz o trilho por baixo); o trilho volta para a mochila.
	if s and s.k == "vagonete" and a and blocos[a.id].k.begins_with("trilho_"):
		if not Blocar.por(a.x, a.y, a.z, B.vagonete): return
		if not J.criativo: soltar(Itens.novo("trilho", 1), Vector3(a.x + .5, a.y + 1.1, a.z + .5))
		gastarMao()
		Som.efeito("colocar")
		J.golpe = 1.0
		return
	if it.get("bloco") and a: _colocar(a, s, it)

# O que o botão direito faz com o bloco na mira. Devolve true se tratou o clique.
static func _usarBloco(a, s, it) -> bool:
	var j: Dictionary = J.j
	var k := Construir.chaveDe(a.x, a.y, a.z)
	var bl: Dictionary = blocos[a.id]
	var b: String = bl.vira.k if bl.get("vira") else bl.k
	if b == "fabricador":
		som("bancada")
		Ar.faiscas(a.x, a.y, a.z, 8)
		Tela_.abrirTela("fab", k)
		return true
	if bl.get("gerador"):
		j.usouGerador = true
		geradorEm(k)
		som("forja")
		Tela_.abrirTela("ger", k)
		return true
	if b == "bancada":
		som("bancada")
		Ar.estilhaco(a.x, a.y + .6, a.z, B.tabua, 7)
		Tela_.abrirTela("bancada")
		return true
	if b == "fogueira":
		if not J.cont.has(k): J.cont[k] = {"t": "forno", "fogueira": true, "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
		Corpo_.marcaDe([a.x, a.y, a.z])
		som("forja")
		Ar.faiscas(a.x, a.y, a.z, 12)
		Tela_.abrirTela("forno", k)
		return true
	if Base.ehProcessador(b):
		if not J.cont.has(k):
			J.cont[k] = {"t": "forno", "mk2": true, "slots": [null, null, null, null, null], "fogo": 0, "total": 0, "prog": 0, "prog2": 0, "xp": 0} if b.begins_with("refinador") else {"t": "forno", "slots": [null, null, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
		som("forja")
		Ar.faiscas(a.x, a.y, a.z, 8)
		Tela_.abrirTela("forno", k)
		return true
	if bl.get("bauG"):
		var d: Array = CAMA[bl.bauG.d]
		var c: bool = bl.bauG.cabeca
		var kg := Construir.chaveDe(a.x - (d[0] if c else 0), a.y, a.z - (d[1] if c else 0))
		if not J.cont.has(kg): J.cont[kg] = {"t": "bau", "slots": vazios(48)}
		var par = Construir.parDe(a.x, a.y, a.z, a.id)
		Construir.abrirBau([[a.x, a.y, a.z], par] if par else [[a.x, a.y, a.z]], kg)
		return true
	if b == "bau":
		if not J.cont.has(k): J.cont[k] = {"t": "bau", "slots": Itens.saque(J.seed, a.x, a.y, a.z)}
		Construir.abrirBau([[a.x, a.y, a.z]], k)
		return true
	if b.begins_with("porta"):
		Construir.abrirPorta(a.x, a.y, a.z)
		Som.efeito("porta")
		J.golpe = 1.0
		return true
	if b.begins_with("catre"):
		dormir(a)
		return true
	if b == "arbusto":
		Blocar.por(a.x, a.y, a.z, B.arbusto_vazio)
		J.cresce[k] = 200
		soltar(Itens.novo("bagas", 2), Vector3(a.x + .5, a.y + .6, a.z + .5))
		Som.efeito("colher")
		return true
	var fixo = j.get("fixo")
	if (it.get("ferr") == "enx" or (s and s.k == "multi" and (not fixo or fixo == "enx"))) and b in ["relva", "relva_ouro", "terra", "relva_neve", "barro"] and not J.m.pegar(a.x, a.y + 1, a.z):
		Blocar.por(a.x, a.y, a.z, B.arada)
		J.solo[k] = 0
		Construir.usarFerr()
		J.modo = "enx"
		J.modoAte = agora() + 700
		Som.efeitoBloco(B.terra, true)
		J.golpe = 1.0
		return true
	return false

static func vazios(n: int) -> Array:
	var l := []
	l.resize(n)
	return l

static func _virado(k: String, d: int) -> String: return k + ("" if d == 2 else "_d%d" % d) # Objetos.nome

static func _colocar(a, s, it) -> void:
	var j: Dictionary = J.j
	var troca = blocos[a.id].get("troca")
	var x: int = a.x + (0 if troca else a.n[0])
	var y: int = a.y + (0 if troca else a.n[1])
	var z: int = a.z + (0 if troca else a.n[2])
	var la: int = J.m.pegar(x, y, z)
	var id: int = it.bloco
	if la and Blocos.TIPO[la] != 3 and not blocos[la].get("troca"): return
	if Blocos.TIPO[id] == 2 and id != B.corda and not Blocos.SOLIDO[J.m.pegar(x, y - 1, z)]: return
	var celulas := [[x, y, z, id]]
	var deLado := absf(sin(j.yaw)) > .7
	if s.k == "porta":
		var e := "z" if deLado else "x"
		id = B["porta_" + e]
		celulas.append([x, y + 1, z, B["porta_" + e + "_cima"]])
	if s.k == "catre":
		var d: int = dirFrente()
		id = B["catre_p%d" % d]
		celulas.append([x + CAMA[d][0], y, z + CAMA[d][1], B["catre_c%d" % d]])
	if s.k == "placa_vidro": id = B.placa_z if deLado else B.placa_x
	if s.k == "bau_grande":
		# Estende para a direita de quem coloca; sem espaço, para a esquerda.
		var rx := cos(j.yaw)
		var rz := -sin(j.yaw)
		var d := (0 if rx > 0 else 1) if absf(rx) > absf(rz) else 2 if rz > 0 else 3
		var o: int = J.m.pegar(x + CAMA[d][0], y, z + CAMA[d][1])
		if not (not o or Blocos.TIPO[o] == 3 or blocos[o].get("troca")): d ^= 1
		id = B["bau_gp%d" % d]
		celulas.append([x + CAMA[d][0], y, z + CAMA[d][1], B["bau_gc%d" % d]])
	if blocos[id].get("vira"): id = B[_virado(s.k, dirFrente() ^ 1)] # a frente olha para quem coloca
	if s.k.begins_with("escada_"): id = B[s.k + str(dirFrente())]
	if s.k == "letreiro": id = B.letreiro_x if deLado else B.letreiro_z
	if s.k == "trilho": id = B.trilho_x if deLado else B.trilho_z
	# Lanterna apontada para uma parede vira tocha de parede.
	if s.k == "lanterna" and (a.n[0] or a.n[2]) and blocos[a.id].get("op"):
		id = B["tocha_w%d" % CAMA.find([-a.n[0], -a.n[2]])]
	celulas[0][3] = id
	for c in celulas:
		var o: int = J.m.pegar(c[0], c[1], c[2])
		if c[1] >= Mundo.H - 1 or (o and Blocos.TIPO[o] != 3 and not blocos[o].get("troca")):
			Tela_.recado("Não há espaço para isso aqui")
			return
		if Blocos.SOLIDO[id]:
			for e in [j] + J.mobs:
				if e.p.x + e.l > c[0] and e.p.x - e.l < c[0] + 1 and e.p.y + e.h > c[1] and e.p.y < c[1] + 1 and e.p.z + e.l > c[2] and e.p.z - e.l < c[2] + 1: return
	if not Blocar.por(x, y, z, id): return
	var k := Construir.chaveDe(x, y, z)
	if id == B.muda_fruta or blocos[id].get("muda"): J.cresce[k] = 240
	for c in celulas.slice(1): Blocar.por(c[0], c[1], c[2], c[3])
	gastarMao()
	Som.efeito("colocar")
	J.golpe = 1.0
	if Construir.ehBau(id): J.cont[k] = {"t": "bau", "slots": vazios(24)}
	if s.k == "catre": j.cama = [x, y, z]
	if s.k == "fogueira":
		Corpo_.marcaDe([x, y, z])
		som("forja")
		Tela_.recado("Fogueira marcada na bússola. Use-a para dar um nome.")
	if s.k == "bau_grande": J.cont[k] = {"t": "bau", "slots": vazios(48)}
	if s.k == "letreiro":
		J.cont[k] = {"t": "placa", "texto": ""}
		Tela_.abrirTela("placa", k)

# Para onde o jogador olha, como índice da CAMA (dirFrente, de src/vida.js).
static func dirFrente() -> int:
	var f := frente()
	return (0 if f.x > 0 else 1) if absf(f.x) > absf(f.z) else 2 if f.z > 0 else 3

# ---------- laser e energia do traje ----------
static func noLaser() -> bool: return _k() == "multi" and J.j.get("fixo") == "las"

static func atirarLaser() -> void:
	if not J.rato[0] or not noLaser() or J.estado != "jogo": return
	var j: Dictionary = J.j
	var z: Dictionary = J.lz
	var i: int = j.mod.las - 1
	if z.travado > 0 or z.espera > 0: return
	if not J.criativo and j.bat < CUSTO_TIRO:
		z.espera = .7
		Som.efeito("semEnergia")
		Tela_.recado("Sem energia: carregue num gerador")
		return
	j.usouLaser = true
	z.espera = .28
	z.pausa = .6
	J.golpe = .5
	var o := olho()
	var f := frente()
	var h = mirar(o, f, 30)
	var dist: float = h.t if h else 30.0
	var alvo = null
	for m in J.mobs:
		var c = raioCaixa(o, f, caixaDe(m))
		if c and c.t < dist:
			dist = c.t
			alvo = m
	var ate := o + f * dist
	var de := o + f * .95 + Vector3(cos(j.yaw), 0, -sin(j.yaw)) * .42 - Vector3(0, .27, 0)
	var tox: bool = j.get("toxico", 0) > 0
	J.raios.append({"de": de, "ate": ate, "v": .09, "tox": tox})
	for n in 5: Ar.part(ate.x, ate.y, ate.z, Vector3(.9, 3, .3) if tox else Vector3(3, .5, .7), {"v": Vector3(Base.sorte(-2, 2), Base.sorte(3), Base.sorte(-2, 2)), "vida": .35, "tam": .06, "brilho": 1.4})
	if alvo: Vida.ferirMob(alvo, 999.0 if J.criativo else ARMA.dano[i] * (.6 if alvo.t == "cascudo" else 1.0), f.x * 4, f.z * 4)
	if tox and alvo and Lista.tem(J.mobs, alvo): alvo.veneno = 5.2
	if tox and not J.criativo:
		j.toxico -= 1
		if not j.toxico: Tela_.recado("A carga tóxica acabou")
	Som.efeito("laser")
	if J.criativo: return
	j.bat -= CUSTO_TIRO
	z.calor += 1.0 / ARMA.tiros[i]
	if z.calor >= .999:
		z.calor = 1.0
		z.tot = ARMA.trava[i]
		z.travado = z.tot
		z.tentou = false
		Som.efeito("superaquece")
		Tela_.recado("Superaqueceu! Aperte R na faixa verde para ventilar")

static func geradorEm(k: String) -> Dictionary:
	if not J.cont.has(k): J.cont[k] = Itens.novoGerador()
	var c: Dictionary = J.cont[k]
	if c.get("en") == null: c.en = 0
	if c.slots.size() < 2: c.slots = [c.slots[0] if c.slots else null, null]
	return c

static func tipoGerador(k: String):
	var p := Construir.deChave(k)
	return blocos[J.m.pegar(p[0], p[1], p[2])].get("gerador")

# O gerador com mais energia a até 4 blocos.
static func procurarGerador():
	var c := Vector3i(J.j.p.floor())
	var melhor = null
	var mais := 0.0
	for x in range(c.x - 4, c.x + 5):
		for z in range(c.z - 4, c.z + 5):
			for y in range(c.y - 2, c.y + 3):
				var tipo = blocos[J.m.pegar(x, y, z)].get("gerador")
				if not tipo: continue
				var k := Construir.chaveDe(x, y, z)
				var en: float = geradorEm(k).en
				if not melhor or en > mais:
					melhor = {"tipo": tipo, "k": k, "x": x, "y": y, "z": z}
					mais = en
	return melhor

static func usarCelula(s: Dictionary) -> void:
	var j: Dictionary = J.j
	var c: float = s.get("c", 0)
	var q := minf(c, BAT - j.bat)
	if q < 1:
		Tela_.recado("A bateria do traje já está cheia" if c >= 1 else "Célula vazia: carregue num gerador")
		return
	j.bat += q
	s.c -= q
	J.mudou = true
	Som.efeito("recarga")
	Tela_.recado("Traje recarregado: %d%%" % floori(j.bat))

static func energia(dt: float) -> void:
	var j: Dictionary = J.j
	var z: Dictionary = J.lz
	z.espera = maxf(0, z.espera - dt)
	z.pausa = maxf(0, z.pausa - dt)
	if z.travado > 0:
		z.travado = maxf(0, z.travado - dt)
		if not z.travado: z.calor = 0
	elif not z.pausa: z.calor = maxf(0, z.calor - .6 * dt)
	for r in J.raios: r.v -= dt
	J.raios = J.raios.filter(func(r): return r.v > 0)
	if not j.get("jato") and j.bat < RESERVA: j.bat = minf(RESERVA, j.bat + 1.2 * dt)
	z.rel -= dt
	if z.rel <= 0:
		z.rel = .5
		var antes = z.ger.k if z.ger else null
		z.ger = procurarGerador()
		if z.ger and z.ger.k != antes and geradorEm(z.ger.k).en >= 1 and j.bat < BAT - 1: Tela_.recado("Traje carregando no gerador")
	var g = z.ger
	if not g or blocos[J.m.pegar(g.x, g.y, g.z)].get("gerador") != g.tipo: return
	var c := geradorEm(g.k)
	var cel = null
	if j.bat >= BAT:
		for s in j.inv:
			if s and s.k == "celula" and s.get("c", 0) < BAT:
				cel = s
				break
	var falta: float = BAT - cel.get("c", 0) if cel else BAT - j.bat
	var q := minf(Itens.SAIDA * dt, minf(c.en, falta))
	if q <= 0: return
	c.en -= q
	if cel: cel.c = cel.get("c", 0) + q
	else: j.bat = minf(BAT, j.bat + q)

# ---------- estilingue, comer e dormir ----------
static func forcaTiro() -> float: return clampf(J.tiro.t / TEMPO_TIRO, 0, 1) if J.tiro else 0.0

# Segurar o botão estica o elástico; soltar atira. Quanto mais esticado, mais longe e mais forte.
static func carregarTiro(dt: float) -> void:
	var t = J.tiro
	if not t: return
	var it: Dictionary = itens[_k()] if mao() else {}
	if not it.get("tiro") or J.estado != "jogo":
		J.tiro = null
		return
	if J.rato[2]:
		t.t += dt
		if not t.cheio and t.t >= TEMPO_TIRO:
			t.cheio = true
			Som.efeito("cheio")
		return
	var f := forcaTiro()
	J.tiro = null
	if not J.criativo:
		if not Itens.contar(J.j.inv, "lasca"): return
		Itens.tirar(J.j.inv, "lasca", 1)
	var d := frente()
	J.proj.append({"p": olho() + d * .4, "v": d * (17 + 23 * f), "dano": it.tiro * (.4 + .6 * f) * (1 + Base.tal("forca") * .12), "meu": true, "vida": 3.0})
	J.usou = .35
	J.solta = 1.0
	Construir.usarFerr()
	Som.efeito("solta")

static func gastarMao() -> void:
	var s = mao()
	if J.criativo: return
	s.n -= 1
	if not s.n: J.j.inv[J.j.sel] = null

static func comer(dt: float) -> void:
	var c = J.comendo
	if not c: return
	if not J.rato[2] or _k() != c.k or J.estado != "jogo":
		J.comendo = null
		return
	c.t += dt
	c.s = c.get("s", 0.0) - dt
	if c.s <= 0:
		c.s = .55
		Som.efeito("comer")
	if c.t < 1.3: return
	var it: Dictionary = itens[c.k]
	var j: Dictionary = J.j
	j.fome = minf(20, j.fome + it.come)
	j.sac = minf(j.fome, j.sac + it.sac)
	if it.get("cura"): j.vida = minf(Base.vidaMax(), j.vida + it.cura)
	if it.get("venenoso") and not J.criativo:
		j.envenenado = 8
		Tela_.recado("Você se envenenou. O Amargoso serve para fazer veneno, não para comer")
	gastarMao()
	J.comendo = null

# Abrigado: partindo da cabeça, o ar livre é todo fechado por paredes e teto (portas contam como parede). Devolve as células de dentro, ou null.
static func abrigo():
	var ini := Vector3i((J.j.p + Vector3(0, 1.2, 0)).floor())
	var vistos := {ini: true}
	var fila := [ini]
	var i := 0
	while i < fila.size():
		for d: Vector3i in Construir.DIR:
			var c: Vector3i = fila[i] + d
			if vistos.has(c): continue
			var id: int = J.m.pegar(c.x, c.y, c.z)
			if Blocos.SOLIDO[id] or blocos[id].get("porta"): continue
			vistos[c] = true
			fila.append(c)
			if vistos.size() > 700: return null
		i += 1
	return vistos

static func dormir(a) -> void:
	var j: Dictionary = J.j
	j.nasce = [a.x + .5, a.y + 1.05, a.z + .5]
	j.cama = [a.x, a.y, a.z]
	if J.R.noite < .35:
		Tela_.recado("Ponto de retorno definido. Só dá para dormir à noite.")
		return
	# Num abrigo fechado só importa quem está do lado de dentro; a céu aberto, ninguém pode estar perto.
	var casa = abrigo()
	for m in J.mobs:
		if not m.d.get("mau"): continue
		if casa.has(Vector3i((m.p + Vector3(0, .5, 0)).floor())) if casa != null else m.p.distance_to(j.p) < 12:
			Tela_.recado("Há uma criatura aqui dentro." if casa != null else "Há criaturas hostis por perto. Feche-se num abrigo para dormir.")
			return
	adormecer()

# Dormir é um timelapse do próprio mundo: escurece, a câmera sobe, o sol nasce no horizonte e o dia começa.
static func adormecer(dur := 6200.0) -> void:
	var j: Dictionary = J.j
	var epoca: int = J.epoca
	var x := floori(j.p.x)
	var z := floori(j.p.z)
	var sx := cos(.3)
	var sz := .32
	var n := sqrt(sx * sx + sz * sz)
	# Alto o bastante para o relevo na direção do sol não tapar o horizonte.
	var alto: float = j.p.y + 18
	for d in range(0, 97, 8): alto = maxf(alto, J.g.coluna(floori(x + sx / n * d), floori(z + sz / n * d)).h + 16)
	var de := minf(J.t, .93) if J.t > .3 else .93 # de madrugada, o relógio volta só o bastante para mostrar o nascer
	J.dorme = {"ini": agora(), "dur": dur, "de": de, "x": x + .5, "y": minf(alto, Mundo.H - 4), "z": z + .5, "yaw": atan2(-sx, -sz)}
	(Engine.get_main_loop() as SceneTree).create_timer(dur / 1000).timeout.connect(_amanhecer.bind(epoca))

static func _amanhecer(epoca: int) -> void:
	if J.epoca != epoca or not J.dorme:
		acordarTela()
		return
	if J.t > .3 or J.dorme.de > .3: J.dia += 1
	J.t = .03
	J.mobs = J.mobs.filter(func(m): return not m.d.get("mau"))
	Fazenda.dormirPlantas()
	J.j.fome = 20
	J.j.vida = Base.vidaMax()
	acordarTela()
	Salvar.salvar()
	Tela_.recado("Amanheceu o dia %d" % J.dia)

# A cortina do sono (#sono) é desenhada por quem lê J.dorme.
static func acordarTela() -> void: J.dorme = null

# ---------- itens no chão e tiros ----------
static func soltar(s: Dictionary, p, v = null) -> void:
	J.solto.append({"s": s.duplicate(), "p": v3(p), "v": v3(v) if v != null else Vector3(Base.sorte(-1.6, 1.6), Base.sorte(2, 3.6), Base.sorte(-1.6, 1.6)), "l": .13, "h": .26, "id": 0.0})
	if J.solto.size() > 160: J.solto.pop_front()

static func largar(tudo = false) -> void:
	var s = mao()
	if not s: return
	if s.k == "multi":
		Tela_.recado("A multiferramenta faz parte do traje")
		return
	var f := frente()
	var n: int = s.n if tudo else 1
	soltar(Itens._com(s, n), olho() + Vector3(f.x * .4, -.3, f.z * .4), f * 7 + Vector3(0, 1.5, 0))
	s.n -= n
	if not s.n: J.j.inv[J.j.sel] = null
	J.solto[-1].id = -1.0

# A tintura colore o traje do jogador (vale em todos os mundos, como o resto da aparência).
static func tingir(it: Dictionary) -> void:
	var agachado: bool = J.j.get("agacha", false)
	var p: Dictionary = Gente.aparenciaValida(J.OP.get("pessoa")).duplicate()
	if agachado: p.claro = it.tinge
	else:
		p.acento = it.tinge
		p.luz = it.tinge
	J.OP.pessoa = p
	Salvar.gravar("opcoes", J.OP)
	Gente.usarAparencia(p)
	gastarMao()
	Som.efeito("pegar")
	Tela_.recado("Você tingiu o tecido do traje" if agachado else "Você tingiu os detalhes do traje")

static func soltos(dt: float) -> void:
	J.solto = J.solto.filter(_solto.bind(dt, J.j.p + Vector3(0, .8, 0)))
	J.proj = J.proj.filter(_tiro.bind(dt))

static func _cabe(inv: Array, s: Dictionary) -> bool:
	var max_: int = itens[s.k].max
	for x in inv:
		if not x or (max_ > 1 and x.k == s.k and x.n < max_): return true
	return false

static func _solto(o: Dictionary, dt: float, alvo: Vector3) -> bool:
	var p: Vector3 = o.p
	if not J.m.chunk(floori(p.x) >> 4, floori(p.z) >> 4): return true # chunk ausente é sólido e empurraria o item para o topo
	o.id += dt
	var d := alvo - p
	var n := d.length()
	if o.id > .5 and n < 2.7 and J.estado != "morto" and _cabe(J.j.inv, o.s):
		if n < .75:
			var r := Itens.guardar(J.j.inv, o.s)
			if r != o.s.n: Som.efeito("pegar")
			o.s.n = r
			if not r: return false
		else:
			o.p = p + d / n * dt * 8
			return true
	var na := _em(p)
	if Blocos.LAVA[na]: return false
	# Deitado num cubo inteiro, sem encostar em célula vizinha e sem nada por cima: a conta de baixo daria o mesmo lugar.
	if o.get("chao") and not o.v.x and not o.v.z and absf(p.y - roundf(p.y)) < 2e-4 and not Blocos.SOLIDO[na] and not Blocos.NIVEL[na] \
		and floori(p.x - o.l) == floori(p.x + o.l) and floori(p.z - o.l) == floori(p.z + o.l) and Blocos.TIPO[J.m.pegar(floori(p.x), roundi(p.y) - 1, floori(p.z))] == 1: return o.id < 300
	o.v.y = minf(1.2, o.v.y + 9 * dt) if Blocos.NIVEL[na] else maxf(-30, o.v.y - 20 * dt)
	var f := 1 - minf(1, dt * (9.0 if o.get("chao") else .8))
	o.v.x *= f
	o.v.z *= f
	for a in [0, 2]:
		if absf(o.v[a]) < 1e-3: o.v[a] = 0 # parado: só falta ver se o chão continua embaixo. Desvia no máximo 0,1 mm do original
		elif Fisica.eixo(J.m, o, a, o.v[a] * dt): o.v[a] = 0
	o.chao = false
	if Fisica.eixo(J.m, o, 1, o.v.y * dt):
		o.chao = o.v.y < 0
		o.v.y = 0
	return o.id < 300 and o.p.y > -10

static func _tiro(p: Dictionary, dt: float) -> bool:
	p.vida -= dt
	var n: float = p.v.length()
	var d: Vector3 = p.v / n
	var passo := n * dt
	var h = mirar(p.p, d, passo)
	var fim: bool = h != null
	if p.get("meu"):
		for m in J.mobs:
			var c = raioCaixa(p.p, d, caixaDe(m, .1))
			if c and c.t < passo and (not h or c.t < h.t):
				Vida.ferirMob(m, p.dano, d.x * 5, d.z * 5)
				fim = true
				break
	else:
		var j: Vector3 = J.j.p
		var c = raioCaixa(p.p, d, [j.x - .4, j.y, j.z - .4, j.x + .4, j.y + J.j.h, j.z + .4])
		if c and c.t < passo:
			ferir(p.dano, "foi atingido por um Lascado", d.x * 4, d.z * 4)
			fim = true
	p.p += p.v * dt
	p.v.y -= 7 * dt
	if randf() < .6: Ar.part(p.p.x, p.p.y, p.p.z, GELO, {"g": 0, "vida": .35, "tam": .06, "brilho": 1})
	if fim:
		for i in 6: Ar.part(p.p.x, p.p.y, p.p.z, GELO, {"v": Vector3(Base.sorte(-2, 2), Base.sorte(3), Base.sorte(-2, 2)), "vida": .5, "brilho": .8})
	return not fim and p.vida > 0
