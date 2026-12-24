extends SceneTree
# As lutas de godot/ferramentas/provas-veu.mjs refeitas no Godot, com os mesmos sorteios: estado, sorteios gastos e golpes têm de ser iguais; lugar, vida e pose, dentro da folga.
#   node godot/ferramentas/vez.mjs leve provas/veu_lutas.gd -- vigia vulto
const DT := 1.0 / 60
const FASES := [["trava", 1.35], ["golpe", 2.05], ["fim", 2.55]]
const FOLGA := .02 # blocos: Vector3 tem 32 bits, e a sobra se acumula ao longo da luta
class Gerador:
	extends RefCounted
	var alturas: Array
	var lado: int
	var toca = null
	func coluna(x: int, z: int) -> Dictionary:
		var i := (x + lado) * lado * 2 + z + lado
		return {"h": alturas[i] if absi(x) < lado and absi(z) < lado and i < alturas.size() else 59, "bio": 2}
	func tocaDaRegiao(_x: float, _z: float): return toca
	func sinosPerto(_x: float, _z: float, _r := 1) -> Array: return []

func _init() -> void:
	Blocos.carregar()
	Verme.liga()
	Chefes.liga()
	Inimigos.liga()
	var ruins := 0
	var a := OS.get_cmdline_user_args()
	for nome in a if a else PackedStringArray(["vigia", "vulto", "cisma", "arauto", "sandworm", "urso"]): ruins += _cena(nome)
	quit(1 if ruins else 0)

func _terreno(g: Dictionary) -> void:
	var L := int(g.lado) * 16
	var m := Mundo.new()
	var solto := {}
	for s in g.soltos:
		var k := Vector2i(int(s[0]) >> 4, int(s[2]) >> 4)
		if not solto.has(k): solto[k] = []
		solto[k].append(s)
	for cx in range(-L >> 4, L >> 4):
		for cz in range(-L >> 4, L >> 4):
			var q := Mundo.Chunk.new()
			q.cx = cx
			q.cz = cz
			q.b.resize(36864)
			for k in 3:
				var l := PackedByteArray()
				l.resize(36864)
				q.l.append(l)
			for x in 16:
				for z in 16:
					var h := int(g.alturas[(cx * 16 + x + L) * L * 2 + cz * 16 + z + L])
					for y in h + 1: q.b[x | z << 4 | y << 8] = int(g.chao)
			for s in solto.get(Vector2i(cx, cz), []): q.b[int(s[0]) & 15 | (int(s[2]) & 15) << 4 | int(s[1]) << 8] = int(s[3])
			m.c[Vector2i(cx, cz)] = q
	J.m = m
	J.g = Gerador.new()
	J.g.lado = L
	J.g.alturas = g.alturas.map(func(v): return int(v))

func _cena(nome: String) -> int:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/%s.json" % nome))
	var c: Dictionary = g.cena
	_terreno(g.mundo)
	if c.terreno == "salao": J.g.toca = {"x": 0, "y": 60, "z": 0, "h": 90, "d": 30, "dx": 1.0, "dz": 0.0}
	var D = load("res://provas/veu_dubles.gd").new()
	Ve.duble = D
	J.j = {"l": .3, "h": 1.75, "agacha": false, "barco": null, "chao": true, "veste": [null, null, null], "vida": 20.0, "abates": 0, "pico": 0.0}
	J.ed = {}
	J.mobs = []
	J.estado = "jogo"
	J.dia = 3
	J.dif = 1
	J.R.dia = 0.0
	J.clima = c.get("clima", {"i": 0, "n": 1})
	Chefes.abrir(null)
	Ve.semente = 4242
	Ve.gasto = 0
	_poe(c.anda, 0)
	for q in c.get("cria", []): Ve.criarMob(q[0], Vector3(q[1], J.g.coluna(int(q[1]), int(q[2])).h + 1.02, q[2]))
	if c.get("chefe") == "sandworm": Verme.CH_acordaVerme(Vector3(0, J.g.coluna(0, 0).h + 1, 0))
	if c.get("chefe") == "urso": Urso.CH_acordaUrso(Vector3(0, 60, 0))
	var pior := {"lugar": 0.0, "vida": 0.0, "pose": 0.0, "corpo": 0.0}
	var fase := 0.0
	var erro := ""
	var juntas := 0
	var sons := 0
	var custo := 0
	var custo_pose := 0
	var por_estado := {}
	var pior_junta := ""
	var n := 0
	for i in range(1, g.quadros.size() + 1):
		var t := i * DT
		var quer: Dictionary = g.quadros[i - 1]
		var antes: int = D.log.size()
		D.sons.clear()
		_poe(c.anda, i)
		var t0 := Time.get_ticks_usec()
		_passo(D)
		var levou := Time.get_ticks_usec() - t0
		custo += levou
		var est: String = Chefes.CH.m.ch.estado if Chefes.CH.m != null else "-"
		if not por_estado.has(est): por_estado[est] = []
		por_estado[est].append(levou)
		if c.has("fere") and c.fere.has(str(i)) and c.fere[str(i)][0] < J.mobs.size(): _fere(J.mobs[int(c.fere[str(i)][0])], c.fere[str(i)][1])
		if c.has("dano") and Chefes.CH.m != null and Chefes.CH.m.ch.aberto and i % int(c.get("janela", 30)) == 0: Chefes.CH.m.ch.ferir.call(c.dano, 2)
		var L := J.mobs.filter(func(m): return m.get("de") == null or not m.d.get("chefe"))
		erro = _compara(L, quer, D.log.slice(antes), pior)
		if not erro: erro = _sons(D.sons, quer.get("sons", []))
		sons += D.sons.size()
		if erro:
			erro = "quadro %d: %s" % [i, erro]
			break
		t0 = Time.get_ticks_usec()
		var poses := []
		for k in L.size():
			# A fase do passo soma o caminho andado quadro a quadro, e longe da origem os 32 bits do Vector3 a deixam escorregar. Mede-se o quanto, e a pose é conferida na fase do original.
			var antes_: float = quer.m[k][13]
			poses.append(_pose(L[k], t, g.quadros[i].m[k][13] if i < g.quadros.size() and k < g.quadros[i].m.size() and g.quadros[i].m[k][0] == L[k].t else null))
			if L[k].has("_v") and antes_: fase = maxf(fase, absf(fposmod(_fase_antes - antes_ + .5, 1) - .5))
		custo_pose += Time.get_ticks_usec() - t0
		for k in quer.get("pose", []).size():
			var P = quer.pose[k]
			if not P is Dictionary: continue
			for junta in P:
				var some: bool = poses[k][1].has(junta)
				if P[junta] is float or some:
					if not (P[junta] is float and some): erro = "quadro %d: %s devia %s" % [i, junta, "sumir" if P[junta] is float else "aparecer"]
					continue
				var T: Transform3D = poses[k][0][junta]
				var v := [T.basis.x.x, T.basis.x.y, T.basis.x.z, T.basis.y.x, T.basis.y.y, T.basis.y.z, T.basis.z.x, T.basis.z.y, T.basis.z.z, T.origin.x, T.origin.y, T.origin.z]
				for e in 12:
					var d := absf(v[e] - P[junta][e])
					if d > pior.pose:
						pior.pose = d
						pior_junta = "%s no quadro %d" % [junta, i]
				juntas += 1
		if quer.has("corpo"):
			var A: Array = Chefes.CH.m.ch.corpo.a
			for k in A.size():
				for e in 6: pior.corpo = maxf(pior.corpo, absf(A[k][["x", "y", "z", "pit", "yaw", "e"][e]] - quer.corpo[k * 6 + e]) if e != 4 else absf(Ve.voltas(A[k].yaw - quer.corpo[k * 6 + 4])))
		n = i
		if erro: break
	for k in pior:
		if not erro and pior[k] > FOLGA: erro = "%s fora da folga" % k
	print("%s %s: %d de %d quadros, %d sorteios, %d golpes, %d sons; pior diferença: lugar %.5f, vida %.4f, pose %.5f em %d juntas, corpo %.5f; %.2f ms por quadro de luta e %.2f de pose%s" % ["FALHOU" if erro else "ok", nome, n, g.quadros.size(), Ve.gasto, D.log.filter(func(l): return l[0] == "ferir").size(), sons, pior.lugar, pior.vida, pior.pose, juntas, pior.corpo, custo / 1000.0 / maxi(1, n), custo_pose / 1000.0 / maxi(1, n), " — " + erro if erro else ""])
	print("   pose mais distante: ", pior_junta, "; a fase do passo escorregou até %.4f de uma volta" % fase)
	if c.get("chefe"):
		for est in por_estado:
			var l: Array = por_estado[est]
			l.sort()
			print("   %-10s %5d quadros: metade abaixo de %.2f ms, 99%% abaixo de %.2f, pior %.2f" % [est, l.size(), l[l.size() / 2] / 1000.0, l[int(l.size() * .99)] / 1000.0, l[-1] / 1000.0])
	return 1 if erro else 0

# Os sons do quadro, na ordem: voz e todos os números. O original omite o que é padrão no fim (tipo, atraso, Q).
func _sons(l: Array, quer: Array) -> String:
	if l.size() != quer.size(): return "soou %s, era %s" % [l, quer]
	for k in l.size():
		for e in quer[k].size():
			var a = l[k][e]
			var b = quer[k][e]
			if (a != b if b is String else absf(a - b) > maxf(.002, absf(b) * .002)): return "soou %s, era %s" % [l[k], quer[k]]
	return ""
func _poe(anda: Array, i: int) -> void:
	var a: Array = anda[i]
	var b: Array = anda[maxi(0, i - 1)]
	J.j.p = Vector3(a[0], J.g.coluna(floori(a[0]), floori(a[1])).h + 1, a[1])
	J.j.v = Vector3((a[0] - b[0]) * 60, 0, (a[1] - b[1]) * 60)
	J.j.yaw = i * .01
func _passo(D) -> void:
	for m in J.mobs.duplicate():
		var d: Vector3 = J.j.p - m.p
		m.dor = maxf(0, m.dor - DT)
		m.espera -= DT
		m.pensa -= DT
		m.medo = maxf(0, m.medo - DT)
		m.d.ia.call(m, DT, {"dx": d.x, "dy": d.y, "dz": d.z, "dh": Ve.hip(d.x, d.z), "dist": d.length(), "cx": floori(m.p.x), "cy": floori(m.p.y + .3), "cz": floori(m.p.z), "nada": false})
	for g in D.magias:
		var a: float = g.t
		g.t += DT
		for f in FASES:
			if a < f[1] and g.t >= f[1]: g.o.aoMudar.call(f[0], g)
	Chefes.tick(DT)
	Inimigos.tick(DT)
func _fere(m: Dictionary, d: float) -> void:
	if m.d.get("aoFerir"): d = m.d.aoFerir.call(m, d, 0, 0)
	if d <= 0: return
	m.vida -= d
	m.dor = .3
	if m.vida > 0: return
	if m.d.get("aoMorrer"): m.d.aoMorrer.call(m)
	Ve.tira(m)
var _fase_antes := 0.0 # a fase deste lado, antes do passo do quadro: é a que o Node anota
func _pose(m: Dictionary, t: float, fase_quer = null) -> Array:
	_fase_antes = m._v.fase if m.has("_v") else 0.0
	if m.t == "sandworm":
		var M := {}
		if m.ch.estado in ["golpe", "morre"]: Verme.CH_poseVerme(m.ch.corpo, t, M)
		return [M, {}]
	var e := Ve.visual(m, DT, Urso.ritmo if m.t == "urso" else PosesVeu.RITMO.get(m.t, PosesVeu.um))
	var fora := {}
	var minha: float = e.fase
	if fase_quer != null: e.fase = fase_quer
	if m.t == "urso": Urso.CH_poseUrso(e, m, t, e.M)
	else: fora = PosesVeu.POSES[m.t].call(e, m, t, e.M)
	e.fase = minha
	return [e.M, fora]
func _compara(L: Array, quer: Dictionary, log: Array, pior: Dictionary) -> String:
	if L.size() != quer.m.size(): return "%d criaturas, eram %d" % [L.size(), quer.m.size()]
	for k in L.size():
		var m: Dictionary = L[k]
		var q: Array = quer.m[k]
		var estado: String = m.ch.estado if m.get("ch") else m.get("fz", "")
		if m.t != q[0] or estado != q[9]: return "%s em %s, era %s em %s" % [m.t, estado, q[0], q[9]]
		if (1 if m.get("fio") else 0) != int(q[12]): return "%s com fio trocado" % m.t
		pior.lugar = maxf(pior.lugar, Ve.hip(m.p.x - q[1], m.p.y - q[2], m.p.z - q[3]))
		pior.vida = maxf(pior.vida, absf(m.vida - q[8]))
		var giro := absf(Ve.voltas(m.yaw - q[7]))
		if giro > FOLGA: return "%s com giro %.4f, era %.4f" % [m.t, m.yaw, q[7]]
		var T: float = m.ch.t if m.get("ch") else m.get("fzT", 0.0)
		if absf(T - q[10]) > .001: return "%s há %.4f s em %s, eram %.4f" % [m.t, T, estado, q[10]]
	if Ve.gasto != int(quer.g): return "%d sorteios, eram %d" % [Ve.gasto, quer.g]
	pior.lugar = maxf(pior.lugar, (J.j.p - Vector3(quer.j[0], quer.j[1], quer.j[2])).length())
	var querLog: Array = quer.get("log", [])
	if log.size() != querLog.size(): return "aconteceu %s, era %s" % [log, querLog]
	for k in log.size():
		for e in log[k].size():
			var a = log[k][e]
			var b = querLog[k][e]
			if (absf(a - b) > FOLGA if not a is String else a != b): return "aconteceu %s, era %s" % [log[k], querLog[k]]
	return ""
