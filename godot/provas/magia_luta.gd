extends SceneTree
# A mesma luta do gabarito (provas/magia-luta.mjs): mesmo mundo, mesmo sorteio, mesmo jogador roteirizado. Compara estado, lugar, vida, magias no ar e até quantas vezes se sorteou.
#   node godot/ferramentas/vez.mjs leve provas/magia_luta.gd -- guardiao|fenix
const M := preload("res://magia/magias.gd")
var x := 777
var i := 0
var ev := []
var CH := {"m": null, "volta": {}, "deve": null, "retoma": null, "tremor": 0.0}
var g: Dictionary
func v3(a) -> Vector3: return Vector3(a[0], a[1], a[2])

func _init() -> void:
	var quem := OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args() else "guardiao"
	g = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/magia/%s-luta.json" % quem))
	Blocos.carregar()
	var bruto := FileAccess.get_file_as_bytes("res://gerado/provas/magia/%s-mundo.bin" % quem)
	J.m = Mundo.new()
	var R := int(g.R)
	var n := 0
	for a in range(-R, R + 1):
		for b in range(-R, R + 1):
			var c := Mundo.Chunk.new()
			c.cx = int(g.cx) + a
			c.cz = int(g.cz) + b
			c.b = bruto.slice(n, n + 36864)
			n += 36864
			J.m.c[Vector2i(c.cx, c.cz)] = c
	J.estado = "jogo"
	J.dif = 1
	J.dia = 3
	J.t = .72
	J.criativo = false
	J.j = {"p": Vector3.ZERO, "v": Vector3.ZERO, "h": 1.75, "l": .3, "vida": 20.0, "inv0": 0.0, "chao": true, "barco": null}
	MagiaFora.azar = func() -> float:
		x = x * 16807 % 2147483647
		return x / 2147483647.0
	MagiaFora.troca = trocas()
	var ok := poses() if quem == "fenix" else poses_gu()
	ok = luta(quem) and ok
	limpa()
	print("Tudo certo." if ok else "FALHOU")
	quit(0 if ok else 1)

# Criatura e chefe apontam um para o outro: soltos assim, o Godot cai ao fechar.
func limpa() -> void:
	for l in [J.mobs, M.MG_ativas]:
		for o in l: o.clear()
	if CH.m: CH.m.clear()
	CH.m = null
	J.mobs = []
	J.m = null
	J.j = null
	M.MG_ativas = []
	MagiaFora.troca = {}
	MagiaFora.azar = Callable()

func trocas() -> Dictionary:
	return {
		"CH": CH, "OP": {"particulas": 1}, "tom": func(_j, _a): pass, "efeito": func(_n, _g): pass, "part": func(_x, _y, _z, _c, _o): pass, "CH_som": func(_n, _a): pass, "CH_treme": func(_v, _p = null): pass, "salvar": func(): pass, "conta": func(_k): pass, "CH_paga": func(_t, _p, _d): pass, "stats": func(): return {},
		"ferir": func(d, motivo, kx, kz, _e): ev.append([i, "ferir", d, motivo, kx, kz]), "recado": func(t): ev.append([i, "recado", t]),
		"criarMob": func(t, p): return cria(t, p), "livreEm": livre, "mirar": func(o, d, l): return Fisica.mirar(J.m, o, d, l), "eixo": eixo, "degrau": degrau, "CH_cabe": cabe,
		"CH_outro": func(): return J.mobs.filter(func(o): return o.d.get("chefe") and o.get("de") == null).size() > 0,
		"CH_alto": func(p, longe = 48.0): return M.trava(1.1 - M.hip(p[0] - J.j.p[0], (p[1] - J.j.p[1]) * .5, p[2] - J.j.p[2]) / longe),
		"CH_chefe": func(m, c):
			m.ch = c
			c.veneno = 0.0
			return c,
		"CH_pedaco": func(m, k): return {"t": m.t, "de": m, "i": k, "p": m.p, "v": Vector3.ZERO, "l": 0.0, "h": 0.0, "yaw": 0.0, "dor": 0.0, "d": {"chefe": true, "mau": null}},
		"CH_some": func(m):
			J.mobs = J.mobs.filter(func(o): return not is_same(o, m) and not is_same(o.get("de"), m))
			CH.m = null,
		"observatorios": func(_x, _z, _r): return [g.casa],
		"crateraEm": func(a, b): return g.casa if M.hip(a - g.casa.x, b - g.casa.z) < 40 else null,
		"craterasPerto": func(_x, _z): return [g.casa],
	}
func cria(t: String, p: Vector3) -> Dictionary:
	var d: Dictionary = Dados.ler("MOB")[t]
	var m := {"t": t, "d": d, "p": p, "v": Vector3.ZERO, "l": d.l, "h": d.h, "vida": float(d.vida), "yaw": MagiaFora.sorte(6.28), "alvoYaw": MagiaFora.sorte(6.28), "pensa": 0.0, "anda": 0.0, "fase": MagiaFora.sorte(9), "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": false}
	J.mobs.append(m)
	return m
# eixo, degrau, livreEm e CH_cabe do original, sobre Dictionary: em jogo são das frentes jogador e veu.
func eixo(e: Dictionary, a: int, d: float) -> bool:
	if not d: return false
	e.p[a] += d
	var lo := [e.p[0] - e.l, e.p[1], e.p[2] - e.l]
	var hi := [e.p[0] + e.l, e.p[1] + e.h, e.p[2] + e.l]
	var lim = null
	for y in range(floori(lo[1]) - 1, floori(hi[1]) + 1):
		for u in range(floori(lo[0]), floori(hi[0]) + 1):
			for z in range(floori(lo[2]), floori(hi[2]) + 1):
				for c in Blocos.lista[J.m.pegar(u, y, z)].colisao:
					var b := [u + c[0], y + c[1], z + c[2], u + c[3], y + c[4], z + c[5]]
					if lo[0] >= b[3] or hi[0] <= b[0] or lo[1] >= b[4] or hi[1] <= b[1] or lo[2] >= b[5] or hi[2] <= b[2]: continue
					var v: float = b[a] if d > 0 else b[a + 3]
					lim = v if lim == null else minf(lim, v) if d > 0 else maxf(lim, v)
	if lim == null: return false
	e.p[a] = lim - (e.h if a == 1 else e.l) - 1e-4 if d > 0 else lim + (0.0 if a == 1 else e.l) + 1e-4
	return true
func degrau(e: Dictionary, a: int, antes: float, d: float) -> bool:
	var t := {"p": e.p, "l": e.l, "h": e.h}
	t.p[a] = antes
	if eixo(t, 1, .55) or eixo(t, a, d): return false
	eixo(t, 1, -.55)
	e.p = t.p
	return true
func livre(p, l, h) -> bool:
	for y in range(floori(p[1]), floori(p[1] + h) + 1):
		for q in [[-l, -l], [l, -l], [-l, l], [l, l]]:
			if Blocos.SOLIDO[J.m.pegar(floori(p[0] + q[0]), y, floori(p[2] + q[1]))]: return false
	return true
func cabe(p, l, h) -> bool:
	for y in range(floori(p[1]) - 1, floori(p[1] + h) + 1):
		for u in range(floori(p[0] - l), floori(p[0] + l) + 1):
			for z in range(floori(p[2] - l), floori(p[2] + l) + 1):
				for b in Blocos.lista[J.m.pegar(u, y, z)].colisao:
					if p[0] - l < u + b[3] and p[0] + l > u + b[0] and p[1] < y + b[4] and p[1] + h > y + b[1] and p[2] - l < z + b[5] and p[2] + l > z + b[2]: return false
	return true

func luta(quem: String) -> bool:
	var meio := v3(g.meio)
	var fenix := quem == "fenix"
	var classe: Script = load("res://magia/%s.gd" % quem)
	var L = classe.call("FX_lugar", meio) if fenix else null
	var pre := "FX_" if fenix else "GU_"
	var anda := func(t: float) -> Vector3:
		var a := t * .35
		var r := 14.5 + 2.5 * sin(t * .31) if fenix else 7 + 4.5 * sin(t * .23)
		var X := meio.x + cos(a) * r
		var Z := meio.z + sin(a) * r
		return Vector3(X, classe.call("FX_chao", L, X, Z) if fenix else meio.y, Z)
	J.j.p = anda.call(0.0)
	var m: Dictionary = classe.call(pre + "acorda", meio)
	var dt := 1 / 60.0
	var e := 0
	var pior := [0.0, ""]
	var us := 0
	var custo := 0
	while i <= int(g.fim):
		J.j.p = anda.call(i * dt)
		var t0 := Time.get_ticks_usec()
		if m.ch.aberto and i % 36 == 0: classe.call(pre + "fere", m, 5 if fenix else 13)
		elif i % 90 == 0: classe.call(pre + "fere", m, 3)
		classe.call(pre + "pensa", m, dt)
		if CH.m: classe.call(pre + "toca", m, dt)
		Magias.tick(dt)
		if fenix:
			classe.call("FX_golpes", dt)
			FenixCena.FX_cenaTick(dt)
		var u := Time.get_ticks_usec() - t0
		us += u
		custo = maxi(custo, u)
		var fim: bool = CH.m == null
		if i % 6 == 0 or fim:
			var c: Dictionary = m.ch
			var s := [i, c.estado, c.golpe if c.golpe is String else 0, c.fase, m.vida, m.p[0], m.p[1], m.p[2], m.yaw, m.get("golpeT", 0.0), m.espera, m.get("bote", 0.0), c.vez, M.MG_ativas.size(), J.mobs.size(), x]
			for q in M.MG_ativas.slice(0, 3): s.append_array([q.tipo, q.t, q.p.x, q.p.y, q.p.z])
			if fenix: s.append_array([c.calor, classe.get("FX").tiros.size(), classe.get("FX").colunas.size(), classe.get("FX").cacos.size(), c.rabo, c.frente])
			var o: Array = g.passos[e]
			e += 1
			for k in maxi(o.size(), s.size()):
				var a = s[k] if k < s.size() else "nada"
				var b = o[k] if k < o.size() else "nada"
				var igual: bool = a == b if a is String or b is String else true
				if igual and not a is String:
					var d := absf(a - b)
					if k in [8, 28] : d = absf(M.voltas(a - b))
					if d > pior[0] and k != 15: pior = [d, "campo %d em %d (%s)" % [k, i, c.estado]]
					igual = d <= (0.0 if k in [3, 12, 13, 14, 15] else .02) or fim and k == 15 # no último quadro o jogo sorteia o prêmio, que aqui é um dublê
				if not igual:
					print("divergiu em %d (%.1f s), campo %d: %s em vez de %s" % [i, i * dt, k, a, b])
					print("  aqui  ", s)
					print("  no jogo ", o)
					return false
		if fim: break
		i += 1
	print("ok     %s: %d quadros, %.0f s de luta, %d instantes iguais; maior diferença %.5f no %s" % [quem, i, i * dt, e, pior[0], pior[1]])
	print("       %d µs por quadro em média, pior %d" % [us / maxi(1, i), custo])
	var ruim := 0
	for k in maxi(ev.size(), g.ev.size()):
		var a: Array = ev[k] if k < ev.size() else []
		var b: Array = g.ev[k] if k < g.ev.size() else []
		if a.size() < 2 or b.size() < 2 or a[0] != int(b[0]) or a[1] != b[1] or (a[2] != b[2] if a[1] == "recado" else absf(a[2] - b[2]) + absf(a[4] - b[4]) + absf(a[5] - b[5]) > .05 or a[3] != b[3]):
			ruim += 1
			if ruim < 4: print("  acontecimento ", k, ": ", a, " em vez de ", b)
	print(("ok     " if not ruim else "FALHOU ") + "%d avisos e golpes no jogador, na mesma hora, com o mesmo dano e empurrão" % ev.size())
	return ruim == 0

# A pose da ave, junta por junta, em cada intenção que a luta escreve.
const POSES := [{}, {"voa": 1, "bate": 1}, {"voa": 1, "mergulha": 1, "crista": .3}, {"abre": .8, "rabo": 1}, {"cansa": 1, "rabo": 0}, {"voa": 1, "abre": .55, "bate": .35, "crista": 1, "arfa": -.1, "sopra": 1, "boca": 1, "mira": -.5}, {"voa": 1, "rola": .6, "arfa": .4}, {"cai": 1, "boca": .5, "rabo": 1}]
func poses() -> bool:
	var pior := 0.0
	var onde := ""
	var n := 0
	var us := 0
	var t := 5.0
	var b := {"t": "fenix", "p": Vector3.ZERO, "fase": 1.3, "dor": 0.0, "ch": {"pose": {}}}
	for k in POSES.size():
		b.ch.pose = POSES[k]
		b.dor = .1 if k % 3 == 1 else 0.0
		for q in 40:
			t += 1 / 60.0
			var t0 := Time.get_ticks_usec()
			var W := FenixModelo.FX_poseAve(FenixModelo.FX_visual(b, 1 / 60.0), b, t)
			us += Time.get_ticks_usec() - t0
			if q % 13 != 12: continue
			var s: Dictionary = g.poses.poses[n]
			n += 1
			for j in s.M:
				var e: Array = s.M[j]
				var w: Transform3D = W[j]
				var d := maxf(w.origin.distance_to(Vector3(e[12], e[13], e[14])), maxf(w.basis.x.distance_to(Vector3(e[0], e[1], e[2])), maxf(w.basis.y.distance_to(Vector3(e[4], e[5], e[6])), w.basis.z.distance_to(Vector3(e[8], e[9], e[10])))))
				if d > pior:
					pior = d
					onde = "%s, intenção %d" % [j, k]
	var cor := 0.0
	for q in g.poses.cor:
		var c := FenixModelo.FX_corDe(q[0], q[1])
		for i in 4: cor = maxf(cor, absf(c[i] - q[i + 2]))
	var lug := 0
	var ch := Fenix.chifres(g.casa)
	for i in ch.size(): lug += int(absf(ch[i].x - g.poses.chifres[i][0]) + absf(ch[i].y - g.poses.chifres[i][1]) + absf(ch[i].z - g.poses.chifres[i][2]) + absf(ch[i].r - g.poses.chifres[i][3]) > 1e-6)
	for i in 300: lug += int(int(Fenix.dentroDaCratera(g.casa, g.casa.x + sin(i * 7.1) * 52, g.casa.y + sin(i * 3.7) * 22, g.casa.z + cos(i * 5.3) * 52)) != int(g.poses.dentro[i]))
	print("ok     " if lug == 0 else "FALHOU ", "garras e limite da cratera: %d garras e 300 pontos, %d diferentes" % [ch.size(), lug])
	var ok: bool = pior < 1e-3 and cor < 1e-6 and n == g.poses.poses.size() and lug == 0
	print("ok     " if ok else "FALHOU ", "pose da ave: %d juntas em %d instantes, maior diferença %.5f bloco (%s); brasa pelo calor, %.7f; %d µs por pose" % [g.poses.poses[0].M.size(), n, pior, onde, cor, us / 320])
	return ok

func poses_gu() -> bool:
	var pior := 0.0
	var onde := ""
	var n := 0
	var t := 5.0
	var us := 0
	var W := {}
	var linha := []
	var b := {"t": "guardiao", "p": Vector3.ZERO, "anda": 0.0, "fase": 1.3, "dor": 0.0, "golpeT": 9.0, "espera": -1.0, "bote": 0.0, "h": 3.3, "yaw": 0.0}
	for q in 420:
		var dt := 1 / 60.0
		t += dt
		b.anda = 2.3 if q > 40 and q < 190 else 0.0
		b.p.z -= b.anda * dt
		b.p.x += b.anda * dt * .3
		b.dor = .1 if q % 100 < 8 else 0.0
		b.espera = .5 - (q - 200) / 45.0 * .4 if q > 200 and q < 245 else -1.0
		b.bote = 1 - (q - 245) / 20.0 if q >= 245 and q < 265 else 0.0
		b.golpeT = 1 - .88 * minf(1, (q - 280) / 70.0) if q > 280 and q < 380 else 4.48 - (q - 380) * dt if q >= 380 and q < 400 else 9.0
		var t0 := Time.get_ticks_usec()
		W = GuardiaoModelo.pose(GuardiaoModelo.estadoVisual(b, dt), b, t)
		us += Time.get_ticks_usec() - t0
		if q % 14 != 13: continue
		var s: Dictionary = g.poses.poses[n]
		n += 1
		for j in s.M:
			var e: Array = s.M[j]
			var w: Transform3D = W[j]
			var d := maxf(w.origin.distance_to(Vector3(e[12], e[13], e[14])), maxf(w.basis.x.distance_to(Vector3(e[0], e[1], e[2])), w.basis.y.distance_to(Vector3(e[4], e[5], e[6]))))
			if d > pior:
				pior = d
				onde = "%s no quadro %d" % [j, q]
	MagiaFora.troca.peca = func(m, cor, _l, _o): linha.append([m, cor])
	GuardiaoModelo.linha(W, Transform3D.IDENTITY, Vector3(15, 0, 0))
	var pl := 0.0 if linha.size() == g.poses.linha.size() else 9.0
	for i in linha.size():
		var e: Array = g.poses.linha[i]
		var w: Transform3D = linha[i][0]
		pl = maxf(pl, maxf(w.origin.distance_to(Vector3(e[12], e[13], e[14])), maxf(w.basis.x.distance_to(Vector3(e[0], e[1], e[2])), linha[i][1].distance_to(Vector3(e[16], e[17], e[18])))))
	var ok: bool = pior < 1e-3 and pl < 1e-3 and n == g.poses.poses.size()
	print("ok     " if ok else "FALHOU ", "pose do Guardião: %d juntas em %d instantes, maior diferença %.5f bloco (%s); linha do Véu %.5f; %d µs por pose" % [g.poses.poses[0].M.size(), n, pior, onde, pl, us / 420])
	return ok
