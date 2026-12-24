class_name Vida
# As criaturas: criar, ferir, o passo de cada uma e quem nasce onde. Porte de src/jogo.js e da base da fauna (src/frentes/10-fauna-a-base.js), com os nomes do original.
#
# Para quem usa (veu, magia, robos):
#   Vida.registrar_mob("vulto", { "ia": Callable, "aoFerir": Callable, "aoMorrer": Callable, "nasce": Callable, "golpes": { "bote": { "solta": Callable } }, "campos": { "raiva": 0.0 } })
#   Vida.criarMob("vulto", Vector3) devolve o Dictionary da criatura, já em J.mobs, com m.t, m.d, m.p, m.v, m.l, m.h, m.vida, m.yaw, m.alvoYaw...
#   ia.call(m, dt, c) -> bool: true quando cuidou do quadro inteiro. c = { dx, dy, dz, dh, dist, cx, cy, cz, nada }, sempre até o jogador.
#   aoFerir.call(m, d, kx, kz) -> dano que passa, ou null para o mesmo. aoMorrer.call(m).
#   Campo que a IA lê antes de escrever tem de estar em "campos": Dictionary sem a chave dá erro com ponto.
# Comparar criaturas é is_same(a, b): == compara o conteúdo inteiro.

const F = preload("res://vida/fora.gd")
static var MOB := {}
static var B := {}
static var CAIXAS := [] # as caixas de colisão de cada bloco
# O que Oficios e o laço chamam de Vida e mora em outro arquivo desta pasta.
static func desenharPeixes() -> void: VidaPeixes.desenharPeixes()
static func desenharAve(b: int, x: float, y: float, z: float, yaw: float, t: float, i: int) -> void: VidaPeixes.desenharAve(b, x, y, z, yaw, t, i)
static func BI_ondeLume(l: Dictionary) -> bool: return VidaPeixes.BI_ondeLume(l)
static func BI_pescouLume() -> void: VidaPeixes.BI_pescouLume()
# O que toda criatura tem desde que nasce. No original, campo que falta vale undefined, e `|| 0` resolve.
const CAMPOS := {"bravo": false, "bote": 0.0, "fogo": 0.0, "veneno": 0.0, "tickVeneno": 0.0, "manso": false, "filhote": 0.0, "amor": 0.0, "cria": 0.0, "pelado": 0.0, "busca": 0.0, "margem": null, "desvioT": 0.0, "desvio": 0.0, "passeia": false, "investe": 0.0,
	"golpe": null, "golpeT": 0.0, "acertou": false, "pegou": false, "raiva": 0.0, "barrado": 0.0, "oculto": false}

static func carregar() -> void:
	if MOB: return
	Blocos.carregar()
	B = Blocos.num
	for b in Blocos.lista: CAIXAS.append(b.colisao.map(func(c): return PackedFloat64Array(c))) # quem não é sólido tem lista vazia
	MOB = Dados.ler("MOB")
	for k in MOB:
		MOB[k].campos = {}
		if MOB[k].has("come"): Dados.ler("COMIDA")[k] = MOB[k].come # quem come o quê mora em MOB, para a criação e os robôs lerem do mesmo lugar
	_nasce_dos_antigos()
	VidaFauna.liga()
	VidaBiomas.liga()

# Junta as funções de uma criatura à linha dela na tabela. Pode ser chamada antes ou depois de carregar().
static func registrar_mob(k: String, f: Dictionary) -> void:
	carregar()
	var D: Dictionary = MOB[k]
	for q in f:
		if q == "golpes":
			for g in f.golpes: D.golpes[g].merge(f.golpes[g], true)
		elif q == "campos": D.campos.merge(f.campos, true)
		else: D[q] = f[q]

static func liga() -> void:
	carregar()
	Frentes.nova({"nome": "fauna", "tick": VidaFauna.FA_tickCogumelos})
	Frentes.nova({"nome": "biomas", "tick": VidaBiomas.tick})
	VidaDesenho.liga()

# Ao sair do programa: função guardada em tabela viva mais que a linguagem, e o Godot cai depois de fechar. Chame antes de quit(); depois disto não há mais criatura.
static func solta() -> void:
	for m in _nascidas: m.clear()
	_nascidas = []
	J.mobs = []
	for k in MOB:
		for d in [MOB[k]] + MOB[k].get("golpes", {}).values():
			for q in d.keys():
				if d[q] is Callable: d.erase(q)
	MOB = {}
	VidaBiomas.NASCEM = []
	VidaFora.troca = {}
	VidaFora.azar = Callable()

static func criarMob(t: String, p: Vector3) -> Dictionary:
	carregar()
	var d: Dictionary = MOB[t]
	var m := {"t": t, "d": d, "p": p, "v": Vector3.ZERO, "l": float(d.l), "h": float(d.h), "vida": float(d.vida), "yaw": F.sorte(6.28), "alvoYaw": F.sorte(6.28), "pensa": 0.0, "anda": 0.0, "fase": F.sorte(9), "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": false}
	m.merge(CAMPOS)
	for q in d.campos: m[q] = d.campos[q]
	J.mobs.append(m)
	_nascidas.append(m)
	return m

# A vigia e o feitiço dela apontam um para o outro; o arauto e os aliados, também. Quem já saiu do mundo é desatado aqui: sem isso o par nunca é liberado da memória.
static var _nascidas: Array = []
static func desata() -> void:
	var fica := []
	for m in _nascidas:
		if vive(m): fica.append(m)
		else: for q in ["mg", "fio", "fios"]: m.erase(q)
	_nascidas = fica

# Tira da lista, se ainda estiver nela.
static func tirar(m: Dictionary) -> void:
	for i in J.mobs.size():
		if is_same(J.mobs[i], m):
			J.mobs.remove_at(i)
			return
static func vive(m: Dictionary) -> bool:
	for o in J.mobs:
		if is_same(o, m): return true
	return false

static func ferirMob(m: Dictionary, d: float, kx := 0.0, kz := 0.0) -> void:
	var D: Dictionary = m.d
	if D.get("aoFerir") and m.vida > 0:
		var q = D.aoFerir.call(m, d, kx, kz)
		if q != null: d = q
		if d <= 0: return
	if D.get("chefe"):
		kx *= .12
		kz *= .12
	m.vida -= d
	m.dor = .3
	m.v.x += kx
	m.v.z += kz
	if not D.get("voa"): m.v.y = maxf(m.v.y, 3.6)
	m.medo = 6.0
	m.bravo = true
	F.efeito("ferido")
	var p: Vector3 = m.p
	for i in 6: F.part(p.x, p.y + m.h * .6, p.z, D.pecas[0][6], {"v": _v(F.sorte(-3, 3), F.sorte(1, 4), F.sorte(-3, 3)), "vida": .6, "tam": .09})
	if m.vida > 0: return
	if D.get("aoMorrer"): D.aoMorrer.call(m)
	for c in D.cai:
		var n: int = c[1] + int(F.r() * (c[2] - c[1] + 1))
		if n: F.soltar(F.novo(c[0], n), p + Vector3(0, .5, 0))
	for i in 18:
		var q := _v(p.x + F.sorte(-.4, .4), p.y + F.sorte(m.h), p.z + F.sorte(-.4, .4))
		var cor = F.pega(D.pecas)[6]
		F.part(q.x, q.y, q.z, cor, {"v": _v(F.sorte(-2, 2), F.sorte(1, 4), F.sorte(-2, 2)), "vida": 1.0, "tam": .13, "brilho": .6 if D.get("mau") else 0.0})
	J.j.abates += 1
	F.registrar(m.t).vencidos += 1
	if D.get("chefe"): F.conta("chefes")
	F.ganhar(D.xp)
	tirar(m)

# Os argumentos saem na ordem em que foram escritos, e o sorteio depende disso.
static func _v(x: float, y: float, z: float) -> Vector3: return Vector3(x, y, z)
static func hip(a: float, b: float) -> float: return sqrt(a * a + b * b)
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
static func bl(x: int, y: int, z: int) -> int: return J.m.pegar(x, y, z)
static func solido(x: int, y: int, z: int) -> bool: return Blocos.SOLIDO[J.m.pegar(x, y, z)]
static func olho() -> Vector3: return J.j.p + Vector3(0, 1.32 if J.j.get("agacha") else 1.6, 0)
static func morto() -> bool: return J.estado == "morto"

# eixo() do original, sobre o Dictionary: anda d no eixo a e devolve true se bateu.
static func eixo(e: Dictionary, a: int, d: float) -> bool:
	if d == 0: return false
	var p: Vector3 = e.p
	var l: float = e.l
	var h: float = e.h
	p[a] += d
	var x0 := p.x - l
	var x1 := p.x + l
	var y0 := p.y
	var y1 := p.y + h
	var z0 := p.z - l
	var z1 := p.z + l
	var lim := INF
	var w = J.m
	var S := Blocos.SOLIDO
	var cx0 := floori(x0)
	var cx1 := floori(x1) + 1
	var cz0 := floori(z0)
	var cz1 := floori(z1) + 1
	var cy0 := floori(y0) - 1
	var cy1 := floori(y1) + 1
	# Quase sempre o corpo cabe num chunk só: aí os bytes dele saem direto, sem uma chamada por bloco.
	var q = w.chunk(cx0 >> 4, cz0 >> 4) if cx0 >> 4 == cx1 - 1 >> 4 and cz0 >> 4 == cz1 - 1 >> 4 and cy0 >= 0 and cy1 <= Mundo.H else null
	var bytes: PackedInt32Array = q.b if q else PackedInt32Array()
	for y in range(cy0, cy1):
		for x in range(cx0, cx1):
			for z in range(cz0, cz1):
				var id: int = bytes[x & 15 | (z & 15) << 4 | y << 8] if q else w.pegar(x, y, z)
				if not S[id]: continue
				for c: PackedFloat64Array in CAIXAS[id]:
					if x0 >= x + c[3] or x1 <= x + c[0] or y0 >= y + c[4] or y1 <= y + c[1] or z0 >= z + c[5] or z1 <= z + c[2]: continue
					var v: float = (x if a == 0 else y if a == 1 else z) + (c[a] if d > 0 else c[a + 3])
					lim = v if lim == INF else minf(lim, v) if d > 0 else maxf(lim, v)
	if lim != INF: p[a] = lim - (h if a == 1 else l) - 1e-4 if d > 0 else lim + (0.0 if a == 1 else l) + 1e-4
	e.p = p
	return lim != INF

static func livreEm(p: Vector3, l: float, h: float) -> bool:
	for y in range(floori(p.y), floori(p.y + h) + 1):
		for q in [[-l, -l], [l, -l], [-l, l], [l, l]]:
			if solido(floori(p.x + q[0]), y, floori(p.z + q[1])): return false
	return true

static func mobs(dt: float) -> void:
	var j: Dictionary = J.j
	var NIVEL := Blocos.NIVEL
	var LAVA := Blocos.LAVA
	for m: Dictionary in J.mobs.duplicate():
		if not m.has("manso"): m.merge(CAMPOS) # pedaço de chefe que outra frente pôs na lista à mão
		var D: Dictionary = m.d
		var dx: float = j.p.x - m.p.x
		var dy: float = j.p.y - m.p.y
		var dz: float = j.p.z - m.p.z
		var dh := hip(dx, dz)
		var dist := hip(dh, dy)
		if dist > 78 or not J.m.chunk(floori(m.p.x) >> 4, floori(m.p.z) >> 4):
			if m.manso: J.rebanho.append(Oficios.guardaMob(m))
			tirar(m)
			continue
		if m.veneno > 0: # veneno: dano a cada segundo, sem empurrar o bicho
			m.veneno -= dt
			m.tickVeneno += dt
			if m.tickVeneno >= 1:
				m.tickVeneno = 0.0
				m.vida -= 2
				m.dor = .2
				for i in 5:
					var q := _v(m.p.x + F.sorte(-.3, .3), m.p.y + F.sorte(.3, m.h), m.p.z + F.sorte(-.3, .3))
					F.part(q.x, q.y, q.z, [.6, 2.4, .2], {"v": Vector3(0, 1.2, 0), "g": 0.0, "brilho": 1.0, "vida": .7})
				if m.vida <= 0:
					ferirMob(m, 0, 0, 0)
					continue
		m.dor = maxf(0, m.dor - dt)
		m.espera -= dt
		m.pensa -= dt
		m.medo = maxf(0, m.medo - dt)
		var vel := 0.0
		var cx := floori(m.p.x)
		var cy := floori(m.p.y + .3)
		var cz := floori(m.p.z)
		var la := bl(cx, cy, cz)
		var nada := NIVEL[la] > 0 or LAVA[la] > 0
		if D.get("ia") and D.ia.call(m, dt, {"dx": dx, "dy": dy, "dz": dz, "dh": dh, "dist": dist, "cx": cx, "cy": cy, "cz": cz, "nada": nada}): continue
		var mau: bool = D.get("mau", false)
		var voa: bool = D.get("voa", false)
		var cacando: bool = mau and not J.criativo and not morto() and dist < (30 if m.bravo else 9 if j.get("agacha") else 19)
		var isca = null
		if not cacando and not m.medo > 0: isca = F.atraido(m)
		if cacando:
			m.alvoYaw = atan2(-dx, -dz)
			vel = D.vel
			if m.t == "lascado":
				vel = -D.vel if dh < 6 else D.vel if dh > 11 else 0.0
				if m.espera <= 0 and dist < 17:
					m.espera = 2.3
					var o: Vector3 = m.p + Vector3(0, .75, 0)
					var q := olho() - Vector3(0, .3, 0) - o
					var n := q.length()
					if F.mirar(o, q / n, n - .5) == null:
						J.proj.append({"p": o, "v": q / n * 15 + Vector3(0, n * .16, 0), "dano": D.dano, "vida": 4.0})
						F.efeito("solta")
			elif dh < D.l + .75 and absf(dy) < 1.7:
				vel = 0
				if m.espera <= 0:
					m.espera = 1.0
					m.bote = 1.0
					var n := dh if dh else 1.0
					F.ferir(D.dano, ("foi vencido por um %s" % D.n).replace("um Espreita", "uma Espreita"), dx / n * 7, dz / n * 7)
			elif m.t == "espreita" and dh < 5 and dh > 2.4 and m.chao and m.espera <= 0:
				m.espera = 1.6
				m.v = Vector3(dx / dh * 9, 6.4, dz / dh * 9)
			elif m.t == "cascudo" and dh < 9: vel *= 3.1 if m.investe > 0 else .6
			if m.t == "cascudo":
				m.investe -= dt
				if m.investe < -2.6 and dh < 9:
					m.investe = 1.1
					F.efeito("investida")
		elif isca != null:
			var qx: float = isca.x - m.p.x
			var qz: float = isca.z - m.p.z
			m.alvoYaw = atan2(-qx, -qz)
			vel = D.vel * 1.1 if hip(qx, qz) > 2 else 0.0
		elif m.medo > 0 and not mau:
			m.alvoYaw = atan2(dx, dz) + sin(m.fase * 2) * .5
			vel = D.vel * 2.3
		else:
			if m.pensa <= 0:
				m.pensa = F.sorte(2, 6)
				m.alvoYaw = F.sorte(6.28)
				m.passeia = F.r() < .55
				if F.r() < .22 and dist < 18: F.efeito(m.t, 1 - dist / 20)
			vel = D.vel * .6 if m.passeia else 0.0
		if not voa and nada and not cacando:
			m.busca -= dt
			if m.busca <= 0:
				m.busca = .6
				m.margem = acharMargem(m)
			if m.margem:
				m.alvoYaw = atan2(m.p.x - m.margem[0], m.p.z - m.margem[1])
				vel = D.vel * 1.3
		elif not mau and not nada and vel:
			if m.desvioT > 0:
				m.desvioT -= dt
				m.alvoYaw = m.desvio
			if not caminhoSeco(m, m.alvoYaw):
				var o = null
				for q in [.8, -.8, 1.6, -1.6, 2.4, -2.4, PI]:
					if caminhoSeco(m, m.alvoYaw + q):
						o = q
						break
				if o == null: vel = 0
				else:
					m.alvoYaw += o
					m.desvio = m.alvoYaw
					m.desvioT = .9
			if not caminhoSeco(m, m.yaw): # ainda virando de frente para a água: para no lugar até completar a volta
				vel = 0
				if m.chao:
					m.v.x = 0
					m.v.z = 0
		m.yaw += voltas(m.alvoYaw - m.yaw) * minf(1, dt * 7)
		var k := minf(1, dt * (7.0 if m.chao or voa else 1.4))
		m.v.x += (-sin(m.yaw) * vel - m.v.x) * k
		m.v.z += (-cos(m.yaw) * vel - m.v.z) * k
		if voa:
			var alto: int = D.get("alto", 5)
			var ch := 0
			while ch < alto and not solido(cx, cy - ch, cz): ch += 1
			var alvo := dy + 1.4 if cacando else 0.0
			m.v.y += ((1.6 if ch < 2 else clampf(alvo, -1.6, 1.6) - (1.0 if ch >= alto and not cacando else 0.0)) + sin(m.fase * 2) * .5 - m.v.y) * minf(1, dt * 3)
		elif nada: m.v.y += (3 - m.v.y) * minf(1, dt * 4)
		else: m.v.y = maxf(-40, m.v.y - 26 * dt)
		var bate := false
		for a in [0, 2]:
			if eixo(m, a, m.v[a] * dt): bate = true
		m.chao = false
		var cai: float = m.v.y
		if eixo(m, 1, cai * dt):
			if cai < 0: m.chao = true
			m.v.y = 0
		if nada and bate and not voa: m.v.y = 7.5 # sobe no barranco
		if m.chao and vel and (bate or D.get("pula")): m.v.y = 8.3 if bate else 3.4
		if bate and not cacando: m.pensa = minf(m.pensa, .6)
		if not cacando and m.chao and vel: # passivos evitam cair de penhascos
			var q := 0
			var X := floori(m.p.x - sin(m.yaw))
			var Z := floori(m.p.z - cos(m.yaw))
			while q < 5 and not solido(X, cy - q, Z): q += 1
			if q > 3:
				m.alvoYaw += 2.4
				m.pensa = 1.0
		var e := hip(m.v.x, m.v.z)
		m.fase += dt * (1 + e * 1.6)
		m.anda = e
		m.bote = maxf(0, m.bote - dt * 4)
		var brasa := LAVA[la] > 0
		if brasa: m.fogo = 4.0
		elif NIVEL[la]: m.fogo = 0.0
		elif m.fogo > 0: m.fogo -= dt
		var sol: bool = mau and not D.get("chefe") and not D.get("aguentaSol") and not J.criativo and F.dia() > .55 and J.m.luz(cx, cy + 1, cz, 0) > 13
		if brasa or sol or m.fogo > 0:
			_chama(m, COR.brasa if brasa or m.fogo > 0 else COR.roxo)
			m.vida -= dt * (10.0 if brasa else 3.0 if sol else 1.5)
			if m.vida <= 0: tirar(m)
		if D.get("fumo") and F.r() < .25:
			var q := _v(m.p.x + F.sorte(-.3, .3), m.p.y + F.sorte(.2, .7), m.p.z + F.sorte(-.3, .3))
			F.part(q.x, q.y, q.z, D.fumo, {"v": Vector3(0, .5, 0), "g": 0.0, "vida": .9, "tam": .16})

# As cores de C (src/jogo.js) que a vida usa: hexadecimal ao quadrado, como lá.
static func cor(h: String) -> Array:
	var c := Color.html(h)
	return [c.r * c.r, c.g * c.g, c.b * c.b]
static var COR := {"brasa": cor("#ff8a3a"), "roxo": cor("#b87bff"), "gelo": cor("#8ff0ff"), "creme": cor("#f4ead2"), "coral": cor("#f0745c"), "anilc": cor("#8b7fc0")}
static func _chama(m: Dictionary, c: Array) -> void:
	if F.r() >= .5: return
	var q := _v(m.p.x + F.sorte(-.4, .4), m.p.y + F.sorte(m.h), m.p.z + F.sorte(-.4, .4))
	F.part(q.x, q.y, q.z, c, {"v": Vector3(0, 1.6, 0), "g": 0.0, "brilho": 1.2, "vida": .8})

# Há água logo abaixo deste ponto?
static func sobreAgua(x: float, y: float, z: float) -> bool:
	for d in 5:
		var v := bl(floori(x), floori(y) - d, floori(z))
		if Blocos.NIVEL[v] or Blocos.LAVA[v]: return true
		if Blocos.SOLIDO[v]: return false
	return false
static func caminhoSeco(m: Dictionary, yaw: float) -> bool: return not sobreAgua(m.p.x - sin(yaw) * (m.l + .7), m.p.y + .3, m.p.z - cos(yaw) * (m.l + .7))
static func _seco(v: int) -> bool: return not Blocos.SOLIDO[v] and not Blocos.NIVEL[v] and not Blocos.LAVA[v]
# Ponto de terra firme mais próximo, para quem caiu na água: [x, z] ou null.
static func acharMargem(m: Dictionary):
	var cy := floori(m.p.y + .3)
	for q in range(1, 13):
		for a in 16:
			var X := floori(m.p.x + cos(a * PI / 8) * q)
			var Z := floori(m.p.z + sin(a * PI / 8) * q)
			for y in [cy + 2, cy + 1, cy]:
				if solido(X, y - 1, Z) and _seco(bl(X, y, Z)) and _seco(bl(X, y + 1, Z)): return [X + .5, Z + .5]
	return null

# ---------- quem nasce onde ----------
# nasce(lugar) devolve o peso da criatura ali: 0 é nunca, e uma soma abaixo de 1 vira chance.
static func _nasce_dos_antigos() -> void:
	var relva := [B.relva, B.relva_ouro]
	MOB.espreita.nasce = func(l): return (1.0 if l.caverna else 2.0) if l.escuro else 0.0
	MOB.cascudo.nasce = func(l): return 2.0 if l.escuro and l.ceu < 3 else 0.0
	MOB.lascado.nasce = func(l): return 1.0 if l.escuro and l.caverna else 0.0
	MOB.bolim.nasce = func(l): return 2.0 if l.dia > .3 and l.base in relva else 0.0
	MOB.pipoco.nasce = MOB.bolim.nasce
	MOB.galhudo.nasce = func(l): return 1.0 if l.dia > .3 and (l.base in relva or l.base == B.relva_neve) else 0.0

static func ehMisto(id: int) -> bool:
	var k: String = Blocos.lista[id].k
	return k.begins_with("mix") and k.length() > 3 and k[3].is_valid_int()
static func lugarEm(x: int, y: int, z: int) -> Dictionary:
	var pisa := bl(x, y - 1, z)
	var c = J.g.coluna(x, z)
	var ceu: int = J.m.luz(x, y, z, 0)
	var l1: int = J.m.luz(x, y, z, 1)
	var l2: int = J.m.luz(x, y, z, 2)
	var clima := [B.relva, B.relva_ouro, B.areia, B.relva_neve]
	return {"x": x, "y": y, "z": z, "base": clima[c.bio] if ehMisto(pisa) and c.bio < 4 else pisa, "bio": c.bio, "serra": c.get("serra", 0.0), "ceu": ceu, "tocha": l1, "fundo": c.h + 1 - y, "caverna": ceu < 3 and c.h - y > 2, "escuro": l1 <= 3 and l2 <= 7 and ceu * (1 - F.noite() * .85) <= 4, "dia": F.dia(), "noite": F.noite()}

static func _chao(x: int, q: int, z: int) -> bool: return solido(x, q - 1, z) and not bl(x, q, z) and not bl(x, q + 1, z)
static func _serve(D: Dictionary, l: Dictionary) -> float:
	var mau: bool = D.get("mau", false)
	if mau and (Blocos.FOLHA[l.base] or l.tocha > 3 and not D.get("claro")) or not mau and not D.get("gruta") and l.ceu <= 13: return 0.0
	return float(D.nasce.call(l))
static func limite() -> int: return 16 if J.dif == 2 else 10

static func povoar() -> void:
	carregar()
	desata()
	var n := {"ha": {}, "maus": 0, "bons": 0}
	for m in J.mobs:
		n.ha[m.t] = n.ha.get(m.t, 0) + 1
		if m.d.get("mau"): n.maus += 1
		elif not m.manso and not m.d.get("gruta"): n.bons += 1
	# No fundo da terra só se sorteia por perto na altura também: senão, de noite, os hostis da superfície ocupariam todas as vagas.
	var o := Vector3i(olho().floor())
	var embaixo: bool = J.m.luz(o.x, o.y, o.z, 0) < 4
	povoarSumidouro()
	if J.dif and not J.criativo:
		for i in 4:
			if n.maus < limite(): _tenta(n, embaixo, true, false)
	if n.bons < 14: _tenta(n, embaixo, false, false)
	if embaixo: _tenta(n, embaixo, false, true)

static func _tenta(n: Dictionary, embaixo: bool, mau: bool, gruta: bool) -> void:
	var j: Dictionary = J.j
	var a := F.sorte(6.28)
	var d := F.sorte(20 if mau else 24, 46)
	var x := floori(j.p.x + cos(a) * d)
	var z := floori(j.p.z + sin(a) * d)
	var c = J.m.chunk(x >> 4, z >> 4)
	if not c: return
	var y: int
	if gruta or mau and (embaixo or F.r() < .65): y = floori(j.p.y + F.sorte(-14, 14))
	else: y = c.topo
	y = clampi(y, 3, Mundo.H - 4)
	while y > 2 and not _chao(x, y, z): y -= 1
	if y < 3: return
	if mau and Vector3(x + .5 - j.p.x, y - j.p.y, z + .5 - j.p.z).length() < 15: return
	var lugar := lugarEm(x, y, z)
	var lista := []
	var soma := 0.0
	for k in MOB:
		var Q: Dictionary = MOB[k]
		if not Q.get("nasce") or Q.get("mau", false) != mau or Q.get("gruta", false) != gruta or n.ha.get(k, 0) >= Q.get("teto", 99): continue
		var w := _serve(Q, lugar)
		if w > 0:
			lista.append([k, w])
			soma += w
	var s := F.r() * maxf(1, soma)
	var t := ""
	for e in lista:
		s -= e[1]
		if s < 0:
			t = e[0]
			break
	if not t: return
	var D: Dictionary = MOB[t]
	var bando: Array = D.get("bando", [1, 1] if mau or gruta else [1, 3])
	var vagas := mini(D.get("teto", 99) - n.ha.get(t, 0), limite() - n.maus if mau else 99)
	# O resto do bando fica a até dois blocos e meio, no chão, e cada um passa pela mesma regra: ninguém cai do outro lado da divisa.
	for i in int(minf(vagas, bando[0] + F.sorte(bando[1] - bando[0] + 1))):
		var X := floori(x + .5 + F.sorte(-2.5, 2.5)) if i else x
		var Z := floori(z + .5 + F.sorte(-2.5, 2.5)) if i else z
		var Y := y
		if i:
			Y = -1
			for q in [0, 1, -1, 2, -2]:
				if _chao(X, y + q, Z):
					Y = y + q
					break
			if Y < 0 or not _serve(D, lugarEm(X, Y, Z)) > 0: continue
		var o := Vector3(X + .5, Y + .02, Z + .5)
		if not livreEm(o, maxf(.45, D.l), maxf(1, D.h)) or sobreAgua(o.x, o.y, o.z): continue
		criarMob(t, o)
		n.ha[t] = n.ha.get(t, 0) + 1
		if mau: n.maus += 1

# As Lúmias só nascem dentro de um sumidouro.
static func povoarSumidouro() -> void:
	var j: Dictionary = J.j
	var r = J.g.sumidouro(j.p.x, j.p.z)
	if not r: return
	var ha := 0
	for m in J.mobs:
		if m.t == "lumia": ha += 1
	if ha >= 7: return
	for i in 6:
		var a := F.sorte(6.28)
		var d := F.sorte(0, r.raio * .5)
		var x: float = r.x + cos(a) * d
		var z: float = r.z + sin(a) * d
		var o := Vector3(x, r.fundo + F.sorte(3, (r.borda - r.fundo) * .7), z)
		if J.m.chunk(floori(x) >> 4, floori(z) >> 4) and o.distance_to(j.p) > 8 and livreEm(o, MOB.lumia.l, MOB.lumia.h):
			criarMob("lumia", o)
			return

# ---------- base da fauna: src/frentes/10-fauna-a-base.js ----------
const FA_ANG := PI / 2
# Anda na direção de alvoYaw. lado: ângulo entre o corpo e o rumo. salto: impulso ao topar num degrau. borda: não pisa onde o chão está mais de tantos blocos abaixo.
static func FA_mover(m: Dictionary, dt: float, vel: float, c: Dictionary, o := {}) -> bool:
	var borda: int = o.get("borda", 0)
	m.yaw += voltas(m.alvoYaw - m.yaw) * minf(1, dt * o.get("gira", 7.0))
	var rumo: float = m.yaw + o.get("lado", 0.0)
	var s := signf(vel) if vel else 1.0
	var sx := -sin(rumo) * s
	var sz := -cos(rumo) * s
	if borda and m.chao and vel:
		var X := floori(m.p.x + sx * (m.l + .5))
		var Z := floori(m.p.z + sz * (m.l + .5))
		var q := 0
		while q <= borda and not solido(X, c.cy - q, Z): q += 1
		if q > borda:
			vel = 0
			m.barrado = .5
	var r := minf(1, dt * (7.0 if m.chao else 1.4))
	m.v.x += (-sin(rumo) * vel - m.v.x) * r
	m.v.z += (-cos(rumo) * vel - m.v.z) * r
	if c.nada: m.v.y += (3 - m.v.y) * minf(1, dt * 4)
	else: m.v.y = maxf(-40, m.v.y - 26 * dt)
	var bate := false
	for a in [0, 2]:
		if eixo(m, a, m.v[a] * dt): bate = true
	m.chao = false
	var cai: float = m.v.y
	if eixo(m, 1, cai * dt):
		if cai < 0: m.chao = true
		m.v.y = 0
	if bate and c.nada: m.v.y = 7.5
	elif m.chao and vel and bate: m.v.y = o.get("salto", 8.3)
	m.barrado = maxf(0, float(m.barrado) - dt)
	FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return bate
# O que vale para todos no fim do quadro: ritmo, fim do bote, lava e fogo.
static func FA_corpo(m: Dictionary, dt: float, cx: int, cy: int, cz: int) -> void:
	var e := hip(m.v.x, m.v.z)
	m.fase += dt * (1 + e * 1.6)
	m.anda = e
	m.bote = maxf(0, m.bote - dt * 4)
	var la := bl(cx, cy, cz)
	var lava := Blocos.LAVA[la] > 0
	if lava: m.fogo = 4.0
	elif Blocos.NIVEL[la]: m.fogo = 0.0
	elif m.fogo > 0: m.fogo -= dt
	if lava or m.fogo > 0:
		_chama(m, COR.brasa)
		m.vida -= dt * (10.0 if lava else 1.5)
		if m.vida <= 0: tirar(m)
static func FA_sumir(m: Dictionary) -> void: tirar(m)
static func FA_olhar(m: Dictionary, dx: float, dz: float) -> void: m.alvoYaw = atan2(-dx, -dz)
# Passeio sem alvo: anda um pouco, para, muda de rumo.
static func FA_passeio(m: Dictionary, chance := .5) -> float:
	if m.pensa <= 0 or m.barrado > 0:
		m.pensa = F.sorte(2, 6)
		m.alvoYaw = m.yaw + 2.4 if m.barrado > 0 else F.sorte(6.28)
		m.barrado = 0.0
		m.passeia = F.r() < chance
	return m.d.vel * .5 if m.passeia else 0.0
# Caça com memória curta: começa ao ver a presa ou apanhar, e desiste quando ela fica longe ou some por alguns segundos.
static func FA_caca(m: Dictionary, dt: float, c: Dictionary, ve: float, larga: float, dura := 5.0) -> bool:
	if J.criativo or morto() or c.dist > larga:
		m.bravo = false
		m.raiva = 0.0
		return false
	if m.bravo:
		m.raiva = dura * 2
		m.bravo = false
	m.raiva = maxf(m.raiva, dura) if c.dist < (ve * .5 if J.j.get("agacha") else ve) else maxf(0, m.raiva - dt)
	return m.raiva > 0
# Golpe em três tempos: arma (é o aviso), acerta uma vez e recupera. O golpe do momento fica em m.golpe, e a pose lê m.golpeT.
static func FA_armar(m: Dictionary, nome: String) -> void:
	m.golpe = nome
	m.golpeT = 0.0
	m.acertou = false
	var g: Dictionary = m.d.golpes[nome]
	if g.has("som"): F.tom(g.som)
# Parede no caminho segura o golpe: do meio do corpo até o peito da presa não pode haver bloco sólido. Mato e flor não contam.
static func FA_alcanca(m: Dictionary) -> bool:
	var a := _v(m.p.x, m.p.y + minf(1.1, m.h * .6), m.p.z)
	var d: Vector3 = J.j.p + Vector3(0, 1, 0) - a
	var n := ceili(d.length() / .2)
	for i in range(1, n):
		var q := (a + d * i / n).floor()
		if solido(int(q.x), int(q.y), int(q.z)): return false
	return true
static func FA_golpear(m: Dictionary, dt: float, c: Dictionary) -> bool:
	if not m.golpe: return false
	var g: Dictionary = m.d.golpes[m.golpe]
	m.golpeT += dt
	var corre: float = g.get("corre", 0.0)
	if not m.acertou and m.golpeT >= g.arma:
		m.acertou = true
		m.bote = 1.0
		if g.get("solta"): g.solta.call(m, c.dx, c.dz, c.dh)
		var frente: bool = c.dh < .6 or (-sin(m.yaw) * c.dx - cos(m.yaw) * c.dz) / c.dh > g.get("cone", .3)
		if not corre and c.dh < g.alcance and absf(c.dy) < g.get("alto", 1.8) and frente and FA_alcanca(m): FA_acertar(m, g, c.dx, c.dz, c.dh)
	# Golpe de corrida ou salto: vale encostar enquanto dura. Bate e volta, sem atravessar a presa.
	if corre and m.acertou and not m.pegou and m.golpeT < g.arma + corre and c.dh < g.alcance and absf(c.dy) < 1.7 and FA_alcanca(m):
		m.pegou = true
		FA_acertar(m, g, c.dx, c.dz, c.dh)
		m.v.x *= -.35
		m.v.z *= -.35
	if m.golpeT > g.arma + g.volta:
		m.golpe = null
		m.pegou = false
		m.espera = float(g.get("pausa", .5))
	return true
static func FA_acertar(m: Dictionary, g: Dictionary, dx: float, dz: float, dh: float) -> void:
	var n := dh if dh else 1.0
	var k: float = g.get("empurra", 6)
	F.ferir(g.dano, "foi vencido por %s" % m.d.um, dx / n * k, dz / n * k)
	if g.get("efeito"): g.efeito.call(m)
# Hostil de superfície que aguenta o sol: de dia, longe e sem caçar, vai embora, para não encher o mundo.
static func FA_recolhe(m: Dictionary, dist: float) -> bool:
	if F.dia() > .55 and dist > 34 and not m.raiva > 0 and not m.manso:
		tirar(m)
		return true
	return false
# alvo: velocidade desejada. Quem voa contorna o chão e a parede em vez de cair ou pular.
static func FA_voar(m: Dictionary, dt: float, alvo: Vector3, c: Dictionary, ganho := 3.0, gira := 5.0) -> bool:
	m.v += (alvo - m.v) * minf(1, dt * ganho)
	if hip(m.v.x, m.v.z) > .3: m.alvoYaw = atan2(-m.v.x, -m.v.z)
	m.yaw += voltas(m.alvoYaw - m.yaw) * minf(1, dt * gira)
	var bate := false
	for i in 3:
		if eixo(m, i, m.v[i] * dt):
			m.v[i] *= -.3
			bate = true
	m.chao = false
	FA_corpo(m, dt, c.cx, c.cy, c.cz)
	return bate
