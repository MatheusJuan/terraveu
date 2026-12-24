class_name Guardiao
extends GuardiaoPlano
# Porte de src/frentes/80-guardiao-b-luta.js e 80-guardiao-z.js. O Guardião só existe no Observatório: dois toques no selo da entrada o chamam. O estado da luta mora no próprio chefe (m.ch), nunca na câmera.
const F := preload("res://magia/fora.gd")
const M := preload("res://magia/magias.gd")
const GU_DIAS := 5
const GU_NEON := Vector3(1.1, .5, 2.4) # o roxo claro das magias, nas faíscas de quando ele está aberto
const ROXO := Vector3(.52065, .23267, 1.0) # C.roxo do jogo: #b87bff ao quadrado
const CH_QUASE := .01
static var GU := {"obs": null, "busca": 0.0, "toques": 0, "tToque": 0.0, "avisou": null}

# ---------- o lugar ----------
static func GU_perto(raio := 1, p = null) -> Array:
	if p == null: p = J.j.p
	var l: Array = F.observatorios(p[0], p[2], raio).duplicate()
	l.sort_custom(func(a, b): return M.hip(a.x - p[0], a.z - p[2]) < M.hip(b.x - p[0], b.z - p[2]))
	return l
static func GU_noObs(o: Dictionary, x: float, z: float) -> Dictionary: # u: para a entrada; v: para o lado; d: distância do centro
	var a: float = x - o.x
	var b: float = z - o.z
	return {"u": a * o.dx + b * o.dz, "v": -a * o.dz + b * o.dx, "d": M.hip(a, b)}
static func GU_meio(o: Dictionary) -> Vector3: return Vector3(o.x + .5, o.y + 1, o.z + .5)
static func GU_selo(o: Dictionary) -> Vector3: return Vector3(o.x + o.dx * 21 + .5, o.y + 3, o.z + o.dz * 21 + .5)
# Para os robôs: nada da ruína é minerado.
static func GU_arenaEm(x: float, y: float, z: float) -> bool:
	for o in F.observatorios(x, z):
		var q := GU_noObs(o, x, z)
		if y > o.y - 6 and y < o.y + 24 and (q.d < 19 or q.u > 0 and q.u < 34 and absf(q.v) < 5): return true
	return false

# ---------- começo e fim ----------
static func GU_acorda(centro: Vector3, vida = null):
	if F.ch("CH_outro"): return null
	var m := F.criarMob("guardiao", centro)
	if vida: m.vida = vida
	return GU_monta(m, centro)
static func GU_monta(m: Dictionary, centro: Vector3) -> Dictionary:
	var l := GU_perto(1, centro)
	var o = l[0] if l else null
	var casa = o if o and M.hip(o.x - centro.x, o.z - centro.z) < 40 else null
	var meio := GU_meio(casa) if casa else centro
	F.CH().m = m
	if casa: m.p = meio
	F.ch("CH_chefe", [m, {"estado": "acorda", "t": 0.0, "antes": 0.0, "casa": casa, "meio": meio, "centro": meio, "fase": 0, "fora": 0.0, "vez": 0, "espera": 1.4, "golpe": null, "lancou": 0, "magias": [], "aberto": false, "fatal": false, "seguidas": 0, "longe": 0.0, "pegou": false, "s": floorf(F.sorte(1, 9000)), "coroa": null,
		"desvio": 0.0, "lado": 0, "varre": 0.0, "vel": 0.0, "ordem": null, "disse": false, "dura": 0.0, "de": null, "para": null, "pos": m.p, "ferir": _ferir.bind(m), "manda": _manda.bind(m)}])
	m.merge({"golpeT": 9.0, "chamou": false, "espera": -1.0, "bote": 0.0, "anda": 0.0, "yaw": atan2(-(J.j.p[0] - m.p[0]), -(J.j.p[2] - m.p[2]))}, true)
	return m
# Função guardada em criatura, magia ou tabela é sempre static func, com bind(): função anônima viva na hora de fechar derruba o Godot.
static func _ferir(d: float, _parte: int, m: Dictionary) -> void: GU_fere(m, d)
static func _apanha(m: Dictionary, d: float, _kx := 0.0, _kz := 0.0): return GU_fere(m, d)
static func _manda(golpe: String, m: Dictionary) -> void: m.ch.ordem = golpe
static func _lugar(m: Dictionary) -> Vector3: return m.p
static func _peito() -> Vector3: return Vector3(J.j.p[0], J.j.p[1] + 1, J.j.p[2])
static func GU_novo(c: Dictionary, e: String, extra := {}) -> void:
	c.estado = e
	c.t = 0.0
	c.antes = 0.0
	c.pegou = false
	c.merge(extra, true)
# Fechado por um, dois ou três anéis, conforme a fase. Partidos, ele leva o dobro.
static func GU_aneis(m: Dictionary, liga_: bool) -> void:
	var c: Dictionary = m.ch
	if liga_ and c.coroa == null: c.coroa = M.MG_lanca("coroa", m.p, {"dono": m, "onde": _lugar.bind(m), "aneis": c.fase + 1, "r": 1.55, "alto": 3.1})
	elif not liga_ and c.coroa != null:
		M.MG_encerra(c.coroa)
		c.coroa = null
		M.MG_som("quebra", F.ch("CH_alto", [m.p]))
static func GU_fere(m: Dictionary, d: float) -> float:
	var c = m.get("ch")
	if not c or c.fatal or c.estado == "acorda" and c.t < 1: return 0
	if d > 0:
		m.vida -= d * (2 if c.aberto else 1)
		m.dor = .16
		var p: Vector3 = m.p
		if c.aberto:
			F.chiado([480, .18, .5, 1.4])
			F.tom([190, 80, .24, .4, "sawtooth"])
		else:
			F.tom([1250, 640, .12, .22, "triangle"])
			F.chiado([2400, .08, .2, 3])
		for i in 9 if c.aberto else 4: F.part(p.x + F.sorte(-.5, .5), p.y + F.sorte(1.2, 2.8), p.z + F.sorte(-.5, .5), GU_NEON if c.aberto else ROXO, {"v": Vector3(F.sorte(-3, 3), F.sorte(1, 4), F.sorte(-3, 3)), "vida": .7, "tam": .1, "brilho": 1.0})
	if m.vida > 0: return 0
	m.vida = CH_QUASE
	c.fatal = true
	GU_novo(c, "morre")
	m.v = Vector3.ZERO
	GU_limpa(m)
	F.CH().deve = {"t": m.t, "p": m.p}
	F.recado("O Guardião do Véu caiu")
	F.tom([150, 40, 2, .6, "sawtooth"])
	F.tom([98, 49, 2.4, .4, "triangle", .2])
	return 0
# Tira do ar o que ele conjurou e desfaz as criaturas que vieram pelos portais.
static func GU_limpa(m: Dictionary) -> void:
	for q in M.MG_ativas: if is_same(q.dono, m): M.MG_encerra(q)
	m.ch.coroa = null
	var fica := []
	for o in J.mobs:
		if not is_same(o.get("invocada"), m):
			fica.append(o)
			continue
		for i in 12: F.part(o.p[0] + F.sorte(-.4, .4), o.p[1] + F.sorte(.8), o.p[2] + F.sorte(-.4, .4), ROXO, {"v": Vector3(F.sorte(-2, 2), F.sorte(1, 3), F.sorte(-2, 2)), "vida": .8, "tam": .12, "brilho": .8})
	J.mobs = fica
# Durante a luta, hostil comum que chega perto se desfaz, sem XP nem item: quem luta na arena é só o Guardião e o que ele invoca.
static func GU_intrusos(c: Dictionary) -> Array: return J.mobs.filter(func(o): return o.d.get("mau") and not o.d.get("chefe") and o.get("invocada") == null and o.get("de") == null and M.hip(o.p[0] - c.meio.x, o.p[2] - c.meio.z) < GU_RAIO + 8)
static func GU_maos(m: Dictionary) -> Vector3: return Vector3(m.p[0] - sin(m.yaw) * .9, m.p[1] + 2.1, m.p[2] - cos(m.yaw) * .9)
# Lança as magias do golpe na hora de cada uma e diz quando a última acaba.
static func GU_lanca(m: Dictionary) -> bool:
	var c: Dictionary = m.ch
	var L: Array = GU_GOLPES[c.golpe].magias
	var j: Dictionary = J.j
	while c.lancou < L.size() and c.t >= L[c.lancou][1]:
		var i: int = c.lancou
		c.lancou += 1
		var tipo: String = L[i][0]
		var r := GU_poe(tipo, {"centro": c.meio, "chefe": m.p, "alvo": Vector3(j.p[0], M.MG_chao(j.p[0], j.p[2], j.p[1]), j.p[2]), "fase": c.fase, "s": c.s + i, "i": i})
		var p: Vector3 = r[0]
		var o: Dictionary = r[1]
		if tipo != "feixe": p.y = M.MG_chao(p.x, p.z, j.p[1] if tipo == "selo" else c.meio.y)
		else: o.merge({"onde": GU_maos.bind(m), "mira": _peito})
		o.merge({"dono": m, "motivo": "foi desfeito pela magia do Guardião do Véu"})
		c.magias.append(M.MG_lanca(tipo, p, o))
	return c.lancou == L.size() and c.magias.all(func(q): return M.MG_fase(q).n in ["fim", "acabou"] or q.tipo == "portal") and c.t > L[-1][1] + 1.6

static func GU_pensa(m: Dictionary, dt: float) -> void:
	var c: Dictionary = m.ch
	var j: Dictionary = J.j
	var fase := GU_faseDe(m.vida / m.d.vida)
	var dx: float = j.p[0] - m.p[0]
	var dz: float = j.p[2] - m.p[2]
	var d := M.hip(dx, dz)
	if d == 0: d = 1
	var mira := atan2(-dx, -dz)
	var k: float = F.ch("CH_alto", [m.p, 40])
	c.antes = c.t
	c.t += dt
	c.aberto = false
	var passou := func(q: float) -> bool: return c.antes < q and c.t >= q
	var gira := func(alvo: float, vel: float) -> void: m.yaw += M.trava(M.voltas(alvo - m.yaw), -vel * dt, vel * dt)
	var anda := 0.0
	m.bote = maxf(0, m.bote - dt * 3.2)
	m.espera = -1.0
	m.golpeT = m.golpeT - dt if m.golpeT > 4 and m.golpeT < 4.6 else 9.0
	if fase > c.fase and c.estado != "morre": # os anéis voltam com um a mais
		c.fase = fase
		c.vez = 0
		GU_aneis(m, false)
		F.recado("O Guardião costura dois feitiços num só" if fase > 1 else "O Guardião abre as rachaduras do Véu")
	# Quem sai do Observatório, morre ou muda para o Calmo encerra a luta, sem castigo e sem prazo.
	var longe := M.hip(j.p[0] - c.meio.x, j.p[2] - c.meio.z)
	var fora: bool = J.estado == "morto" or not J.dif and not J.criativo or longe > GU_RAIO + 7 or absf(j.p[1] - c.meio.y) > 14
	c.fora = c.fora + dt if fora else 0.0
	if c.fora > (2 if J.estado == "morto" else 6) and c.estado != "morre" and c.estado != "volta":
		GU_novo(c, "volta")
		GU_limpa(m)
		if J.estado != "morto": F.recado("O Guardião voltou a costurar o Véu")
	match c.estado:
		"acorda": # ergue a agulha, junta os estilhaços e fecha o primeiro anel
			gira.call(mira, 1.2)
			m.golpeT = M.mistura(1, .12, M.trava(c.t / 2.2))
			if passou.call(.1):
				F.efeito("guardiao")
				F.ch("CH_treme", [.6])
			if c.t > 2.4:
				m.golpeT = 4.48
				GU_aneis(m, true)
				F.ch("CH_treme", [1.0])
				GU_novo(c, "anda")
		"anda": # alterna perto e longe, para nenhum canto servir de abrigo
			GU_aneis(m, true)
			gira.call(mira, 2.6)
			var quer := 3.0 if c.vez % 2 else 8.5
			var espera: float = [1.7, 1.4, 1.2][c.fase]
			anda = 1.0 if d > quer + .6 else -.7 if d < quer - 2.5 and quer > 5 else 0.0
			c.longe = c.longe + dt if d > quer + 1.5 and c.vel < .5 and c.t > .5 else 0.0
			if fora: anda = 0
			if d < 3.7 and c.t > .5 and c.seguidas < 1 and not c.ordem:
				c.seguidas += 1
				GU_novo(c, "soco")
			elif c.longe > 1.2 or quer < 5 and d > 7 and c.t > espera: GU_novo(c, "passo", {"de": m.p, "para": null, "longe": 0.0})
			elif not fora and (c.ordem or c.t > espera):
				var l: Array = GU_ORDEM[c.fase]
				var g: String = c.ordem if c.ordem else l[c.vez % l.size()]
				c.ordem = null
				c.vez += 1
				c.seguidas = 0
				GU_novo(c, "conjura", {"golpe": g, "lancou": 0, "magias": [], "s": c.s + 17})
		"passo": # some num anel e volta em outro; o de chegada aparece um segundo antes
			gira.call(mira, 3)
			if c.para == null:
				var quer := 3.4 if c.vez % 2 else 8.0
				var a0 := atan2(-dz, -dx)
				for i in 24:
					var a := a0 + (1 if i % 2 else -1) * i * .22
					var p := Vector3(j.p[0] + cos(a) * quer, c.meio.y + .05, j.p[2] + sin(a) * quer)
					if M.hip(p.x - c.meio.x, p.z - c.meio.z) < GU_RAIO - 1.5:
						p.y = M.MG_chao(p.x, p.z, c.meio.y) + .05
						if F.ch("CH_cabe", [p, m.l, m.h]):
							c.para = p
							break
				if c.para == null: c.para = m.p
				F.sopro([400, 1600, 1, .3 * k])
			if c.t >= 1:
				m.p = c.para
				m.v = Vector3.ZERO
				F.tom([700, 180, .3, .3 * k, "triangle"])
				GU_novo(c, "anda", {"t": .6})
		"soco": # a manopla sobe e desce: um passo para trás resolve
			var T := .75
			if c.t < T:
				m.espera = M.mistura(.5, .1, M.trava(c.t / T))
				if c.t < T * .7: gira.call(mira, 3.4)
			else:
				if passou.call(T):
					m.bote = 1.0
					F.sopro([300, 1300, .25, .5 * k])
					F.tom([90, 34, .5, .6 * k, "triangle"])
					F.ch("CH_treme", [.6, m.p])
				if c.t < T + .16:
					anda = 1.6
					if not c.pegou and d < 3.5 and absf(j.p[1] - m.p[1]) < 2.6 and absf(M.voltas(mira - m.yaw)) < 1.1:
						c.pegou = true
						F.ferir(m.d.dano, "foi vencido pelo Guardião do Véu", dx / d * 10, dz / d * 10)
			if c.t > T + .25: c.aberto = true
			if c.t > T + 1.5: GU_novo(c, "anda", {"t": .3})
			if c.aberto: GU_aneis(m, false)
		"conjura":
			var acabou := GU_lanca(m)
			var viva = null
			for q in c.magias:
				if q.tipo != "portal" and not M.MG_fase(q).n in ["golpe", "fim", "acabou"]:
					viva = q
					break
			if viva == null and c.magias: viva = c.magias[-1]
			var f = M.MG_fase(viva) if viva != null else null
			var presa: bool = c.magias.any(func(q): return q.tipo == "feixe" and not M.MG_fase(q).n in ["nasce", "alinha"])
			if not presa: gira.call(mira, 2.2)
			if f and not f.n in ["golpe", "fim", "acabou"]: m.golpeT = M.mistura(1, .12, M.trava(viva.t / M.MG_aviso(viva) * 1.15))
			elif f and f.n == "golpe" and viva.t - M.MG_aviso(viva) < dt * 1.5: m.golpeT = 4.48
			if acabou:
				m.golpeT = minf(m.golpeT, 4.48)
				GU_novo(c, "aberto", {"dura": GU_GOLPES[c.golpe].abre})
		"aberto":
			c.aberto = true
			GU_aneis(m, false)
			if passou.call(.05) and not c.disse: # o primeiro intervalo de cada luta explica a regra
				c.disse = true
				F.recado("Os anéis se partiram: é a hora de bater")
			if c.t > c.dura: GU_novo(c, "anda")
		"volta":
			m.golpeT = .12
			if c.t > 1.4:
				GU_desfaz(m, 40)
				F.ch("CH_some", [m])
				return
		"morre": # ergue a agulha uma última vez, a costura do peito se abre e ele vira luz
			m.golpeT = M.mistura(1, .12, M.trava(c.t / 2.4))
			if passou.call(2.6):
				F.ch("CH_treme", [1.2])
				F.sopro([300, 2200, 1.6, .5])
			if c.t > 4.4:
				var p: Vector3 = m.p
				GU_desfaz(m, 70)
				F.ch("CH_some", [m])
				F.ch("CH_paga", ["guardiao", p, GU_DIAS])
				F.conta("chefes")
				F.recado("O Guardião virou luz. O Véu o remenda de novo em cinco dias")
				F.salvar()
				return
	c.varre -= dt
	if c.varre <= 0:
		c.varre = .5
		for o in GU_intrusos(c):
			GU_desfaz(o, 14)
			J.mobs = M.sem(J.mobs, o)
	GU_move(m, anda, dt)
	m.alvoYaw = m.yaw
	c.pos = m.p
static func GU_desfaz(m: Dictionary, n: int) -> void:
	for i in n: F.part(m.p[0] + F.sorte(-.8, .8), m.p[1] + F.sorte(3.2), m.p[2] + F.sorte(-.8, .8), ROXO if i % 3 else GU_NEON, {"v": Vector3(F.sorte(-1.5, 1.5), F.sorte(1, 4), F.sorte(-1.5, 1.5)), "g": -1.0, "vida": F.sorte(.8, 1.8), "tam": .13, "brilho": 1.0})
# Anda na direção em que olha, contorna pilar, sobe degrau e cai. anda: fração da velocidade; negativo recua.
static func GU_move(m: Dictionary, anda: float, dt: float) -> void:
	var c: Dictionary = m.ch
	var v: float = m.d.vel * anda
	var g: float = m.yaw + (c.lado * 1.2 if c.desvio > 0 else 0.0)
	var q := minf(1, dt * 7)
	var x0: float = m.p[0]
	var z0: float = m.p[2]
	c.desvio = maxf(0, c.desvio - dt)
	m.v[0] += (-sin(g) * v - m.v[0]) * q
	m.v[2] += (-cos(g) * v - m.v[2]) * q
	m.v[1] = maxf(-30, m.v[1] - 26 * dt)
	var bate := false
	for a in [0, 2]:
		var era: float = m.p[a]
		if F.eixo(m, a, m.v[a] * dt) and not (m.chao and F.degrau(m, a, era, m.v[a] * dt)): bate = true
	m.chao = false
	if F.eixo(m, 1, m.v[1] * dt):
		if m.v[1] < 0: m.chao = true
		m.v[1] = 0
	if bate and anda and not c.desvio > 0:
		c.lado = -(c.lado if c.lado else 1)
		c.desvio = .7
	if M.hip(m.p[0] - c.meio.x, m.p[2] - c.meio.z) > GU_RAIO - .5 and c.casa:
		m.p[0] = x0
		m.p[2] = z0
	c.vel = M.hip(m.p[0] - x0, m.p[2] - z0) / maxf(dt, 1e-4)
	m.anda = c.vel
	if m.p[1] < c.meio.y - 9:
		m.p = c.meio
		m.v = Vector3.ZERO
# O corpo dele não atravessa ninguém.
static func GU_toca(m: Dictionary, _dt := 0.0) -> void:
	var j: Dictionary = J.j
	var dx: float = j.p[0] - m.p[0]
	var dz: float = j.p[2] - m.p[2]
	var d := M.hip(dx, dz)
	if J.estado == "morto" or m.ch.fatal or d > 1 or j.p[1] > m.p[1] + 3.2 or j.p[1] + j.h < m.p[1]: return
	var f := minf(.3, 1 - d)
	F.eixo(j, 0, (dx / d if d > .05 else 1.0) * f)
	F.eixo(j, 2, (dz / d if d > .05 else 0.0) * f)

# ---------- o selo da entrada, o feixe da noite e o passo ----------
# O selo é um disco em pé sobre o pedestal e um anel no chão. É desenho, sem bloco: quebrar o pedestal não o apaga.
static func GU_desenhaSelo(o: Dictionary, t: float) -> void:
	var CH := F.CH()
	var luta: bool = CH.m != null and CH.m.t == "guardiao"
	var dorme: bool = not luta and CH.volta.get("guardiao", 0) > J.dia
	if luta: return
	var p := GU_selo(o)
	var chao := Vector3(p.x, o.y + 1, p.z)
	var calmo := F.calmo()
	var gira: float = 0.0 if calmo else t * (1.6 if GU.toques else .35)
	var P := M.MG_VEU
	var forca := .35 if dorme else 1.0
	var boia := 0.0 if calmo else sin(t * 1.3) * .06
	M.MG_anel(M.MG_sobe(chao, .06), 2.1, {larg = .36, esp = .035, seg = 32, cor = P.prende, sinal = P.fere, escuro = .5, alfa = forca, giro = gira * .5, n = 12, acesos = 0.0 if dorme else 12.0 if GU.toques else 4 + 3 * sin(0.0 if calmo else t * .8), chao = M.MG_chao, s = 3})
	var q := M.MG_olha(o.dx, 0, o.dz)
	var c := M.MG_sobe(p, .2 + boia)
	M.MG_anel(c, .74, {q = q, larg = .3, esp = .04, seg = 20, cor = P.prende, sinal = P.fere, escuro = .6, alfa = forca, giro = gira, n = 7, acesos = 0.0 if dorme else 7.0 if GU.toques else 3.0, s = 1})
	M.MG_anel(c, .4, {q = q, larg = .1, esp = .03, incl = .6, seg = 12, cor = P.fere if GU.toques else P.prende, alfa = forca, giro = -gira, s = 2})
	if dorme: return
	M.MG_grao(c, .13 + .03 * sin(0.0 if calmo else t * 2.2), {q = M._deita(sin(gira), 2, cos(gira)), estica = 1.6, cor = P.prende * .3, aresta = P.nucleo, escuro = 1.0})
	M.MG_luz("selo%d" % o.x, M.MG_vai(c, Vector3(o.dx, 0, o.dz), .8), 7, P.luz, 1.1 if GU.toques else .6)
# A luz roxa do meio da arena. É de fundo: tem vaga própria e não apaga a luz de nenhum aviso.
static func GU_desenhaArena(o: Dictionary, d: float) -> void: M.MG_luz("arena", M.MG_sobe(GU_meio(o), 4.5), 20, M.MG_VEU.luz, .75 * M.trava((90 - d) / 30), true)
# À noite, um feixe fraco sai do meio da ruína para o céu: é o que se vê de longe.
static func GU_desenhaFeixe(o: Dictionary, t: float) -> void:
	var forca := F.noite() * .5
	if forca < .02: return
	var m := GU_meio(o)
	var calmo := F.calmo()
	var pulsa := 1.0 if calmo else .85 + .15 * sin(t * .7)
	M.MG_fio(M.MG_sobe(m, 1.5), M.MG_sobe(m, 120), {esp = 1.1, espB = 2.6, cor = M.MG_VEU.prende * .55, nucleo = M.MG_VEU.saida * .5, alfa = forca * pulsa * .55, forma = 1})
	var CH := F.CH()
	if CH.m == null or CH.m.t != "guardiao":
		for q in [[7.0, 3.4, .12], [13.0, 2.3, -.2]]: M.MG_anel(M.MG_sobe(m, q[0]), q[1], {q = M._deita(sin(q[0]) * .15, 1, cos(q[0]) * .15), larg = .3, esp = .045, seg = 28, cor = M.MG_VEU.prende, sinal = M.MG_VEU.fere, escuro = .3, alfa = forca * 1.6, giro = 0.0 if calmo else t * q[2], n = 9, s = q[0]})
# O passo dele: um anel se fecha onde ele está e outro se abre, um segundo antes, onde vai aparecer.
static func GU_desenhaPasso(c: Dictionary, t: float) -> void:
	var k := M.suave(0, 1, M.trava(c.t))
	var P := M.MG_VEU
	var g := 0.0 if F.calmo() else t * 2
	for i in 2:
		var p: Vector3 = c.para if i else c.de
		var q := k if i else 1 - k
		M.MG_anel(M.MG_sobe(p, .05), 1.35, {larg = .5, esp = .045, seg = 20, cor = P.prende, sinal = P.fere, escuro = .55, n = 7, acesos = 7 * k, giro = g, prog = minf(1, k * 1.6) if i else 1.0, alfa = 1.0 if i else q, chao = M.MG_chao, s = 2})
		for y in [.9, 2.3]: M.MG_anel(M.MG_sobe(p, y), 1.05 * (.3 + .7 * q), {larg = .22, esp = .04, incl = 1.2, seg = 18, cor = P.prende, alfa = q, giro = -g, s = y})
		M.MG_luz("passo%d" % i, M.MG_sobe(p, 1.5), 6, P.luz, 1.1 * q)
# O jogador olha para o selo de perto? Não depende do bloco na mira.
static func GU_noSelo(o: Dictionary) -> bool:
	var p := GU_selo(o)
	var e := F.olho()
	var d := Vector3(p.x - e.x, p.y + .1 - e.y, p.z - e.z)
	var n := d.length()
	return n < 4.6 and d.dot(F.frente()) / n > 1 - .55 / (n * n + .6)
static func GU_tocaSelo(o: Dictionary) -> void:
	var CH := F.CH()
	if CH.m != null and CH.m.t == "guardiao": return F.recado("O Guardião já está de pé")
	if F.ch("CH_outro"): return F.recado("Há outro chefe por perto. Um de cada vez")
	if not J.dif and not J.criativo: return F.recado("No Calmo o Guardião não acorda")
	if CH.volta.get("guardiao", 0) > J.dia:
		var n: int = CH.volta.guardiao - J.dia
		return F.recado("O selo está apagado. O Guardião volta em %d dia%s" % [n, "s" if n > 1 else ""])
	GU.toques += 1
	GU.tToque = 10.0
	for i in mini(3, GU.toques + 1):
		var f: float = [392, 523, 659][i]
		F.tom([f, f * .995, .9, .2, "triangle", i * .12])
	if GU.toques < 2: return F.recado("O selo respondeu. Toque de novo para chamar o Guardião")
	GU.toques = 0
	if GU_acorda(GU_meio(o)): F.recado("O Guardião do Véu despertou no meio do Observatório")

# ---------- encaixe ----------
static func tick(dt: float) -> void:
	if J.j == null: return
	GU.busca -= dt
	if GU.busca <= 0:
		GU.busca = 1.5
		var l := GU_perto()
		GU.obs = l[0] if l else null
	GU.tToque -= dt
	if GU.tToque <= 0: GU.toques = 0
	var o = GU.obs
	if o == null: return
	var CH := F.CH()
	var p := GU_selo(o)
	var d := M.hip(p.x - J.j.p[0], p.z - J.j.p[2])
	var k := "%d,%d" % [o.x, o.z]
	if d < 8 and GU.avisou != k and J.estado == "jogo" and (CH.m == null or CH.m.t != "guardiao"):
		GU.avisou = k
		F.recado("O selo do Observatório está apagado" if CH.volta.get("guardiao", 0) > J.dia else "O selo do Observatório está aceso. Toque nele para chamar o Guardião")
	elif d > 40: GU.avisou = null
	# A recompensa paga ao reabrir o jogo passa por CH_paga, que não fala da missão: aqui a conta fecha.
	var s := F.stats()
	if s.get("guardiao", 0) > s.get("chefes", 0): s.chefes = s.guardiao
static func desenhar(t: float) -> void:
	if J.j == null: return
	var m = F.CH().m
	if m != null and m.t == "guardiao" and m.get("ch") and m.ch.estado == "passo" and m.ch.para != null: GU_desenhaPasso(m.ch, t)
	var o = GU.obs
	if o == null: return
	var d := M.hip(o.x - J.j.p[0], o.z - J.j.p[2])
	if d < 380: GU_desenhaFeixe(o, t)
	if d < 90:
		GU_desenhaArena(o, d)
		GU_desenhaSelo(o, t)
static func usar(_alvo = null, _item = null) -> bool:
	if GU.obs == null or J.j.get("agacha") or not GU_noSelo(GU.obs): return false
	GU_tocaSelo(GU.obs)
	return true
static func abrir(_d = null) -> void: GU = {"obs": null, "busca": 0.0, "toques": 0, "tToque": 0.0, "avisou": null}
static func liga() -> void:
	F.junta_chefe("guardiao", {"fases": GU_FASES, "pensa": GU_pensa, "monta": GU_monta, "acorda": GU_acorda, "toca": GU_toca, "desenha": GuardiaoModelo.desenha}, _apanha, GU_arenaEm)
	Frentes.nova({"nome": "guardiao", "tick": tick, "desenhar": desenhar, "usar": usar, "abrir": abrir})
