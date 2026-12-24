extends SceneTree
# As contas das magias no Godot contra o gabarito do Node (provas/magia-gabarito.mjs), número a número.  node godot/ferramentas/vez.mjs leve provas/magia_contas.gd
var ruins := 0
func confere(nome: String, ok: bool, info = "") -> void:
	print("ok     " if ok else "FALHOU ", nome, " ", info)
	if not ok: ruins += 1
func v3(a) -> Vector3: return Vector3(a[0], a[1], a[2])
func chao(x: float, z: float, y: float) -> float: return floorf(y) + (0.0 if (floori(x) * 7 + floori(z) * 3) & 3 else .5)
var pior := 0.0
var onde := ""
func perto(a: float, b: float, tol: float, quem: String) -> bool: # tol: o quanto 32 bits de um lugar no mundo podem errar
	var d := absf(a - b)
	if d > pior:
		pior = d
		onde = quem
	return d <= tol
func dir_op(o: Dictionary) -> Dictionary:
	for k in ["dir", "alvo"]: if o.has(k): o[k] = v3(o[k])
	return o
const OP := {"selo": {"r": 3.6}, "feixe": {"dir": [.6, -.1, .7], "alcance": 18.0}, "chuva": {"marcas": 8, "alvo": [2, 0, 1]}, "portal": {"dir": [.4, 0, -.8], "quantas": 2}, "campo": {"a0": 1.1, "gira": -.28}, "coroa": {"aneis": 2}}
const P := Vector3(12.3, 40, -7.6)

func _init() -> void:
	var t0 := Time.get_ticks_msec()
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/magia/contas.json"))
	var n := 0
	for i in g.h.size(): n += int(absf(Magias.MG_h(i * 1.37 + .2, i % 7) - g.h[i][2]) > 1e-9) # a semente se refaz: o JSON do Godot arredonda o último bit, e o sorteio o amplia
	confere("sorteio das magias, 300 pares", n == 0, n)
	n = 0
	for i in 12:
		var s := Magias.MG_sinal(i)
		for k in ["tracos", "pontos"]:
			if s[k].size() != g.sinais[i][k].size(): n += 1
			else:
				for a in s[k].size():
					for b in s[k][a].size(): n += int(absf(s[k][a][b] - g.sinais[i][k][a][b]) > 1e-9)
	confere("os doze sinais", n == 0, n)
	var at := Magias.MG_atlas()
	var de := Marshalls.base64_to_raw(g.atlas)
	n = 0
	for i in de.size(): n += int(absi(at[i] - de[i]) > 0)
	confere("quadro dos sinais, byte a byte", at.size() == de.size() and n == 0, "%d de %d diferentes" % [n, de.size()])
	n = 0
	for q in [["anel", Magias.MG_malha([2, 0, 1], 64)], ["fio", Magias.MG_malha([3], 24)], ["grao", Magias.MG_malhaGrao()]]:
		var m: Dictionary = g.malhas[q[0]]
		for i in q[1][Mesh.ARRAY_VERTEX].size():
			if q[1][Mesh.ARRAY_VERTEX][i].distance_to(Vector3(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2])) > 1e-6 or q[1][Mesh.ARRAY_NORMAL][i].distance_to(Vector3(m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2])) > 1e-6 or q[1][Mesh.ARRAY_TEX_UV][i].distance_to(Vector2(m.uv[i * 2], m.uv[i * 2 + 1])) > 1e-6: n += 1
		for i in m.idx.size(): n += int(q[1][Mesh.ARRAY_INDEX][i] != int(m.idx[i]))
	confere("malhas do anel, do fio e do grão", n == 0, n)
	traco(g)
	magias(g)
	n = 0
	for q in g.dentro:
		var m := Magias.MG_nova(q[0], P, dir_op(OP[q[0]].duplicate()).merged({"s": 4.0}))
		m.t = 2.0
		n += int(int(Magias.MG_dentro(m, Vector3(q[1], q[2], q[3]))) != int(q[4]))
	confere("quem é atingido, 960 lugares", n == 0, n)
	n = 0
	var v := []
	for i in 240:
		var ped := []
		for k in 9: ped.append({"id": str(k), "p": Vector3(sin(i / 60.0 * .7 + k) * 12, 1, k * 3 - 12), "raio": 10.0, "cor": Vector3(1, .5, k / 9.0), "forca": 2.0 if k % 4 == floori(i / 60.0) % 4 else .4, "fundo": k == 8})
		v = Magias.MG_vagas(v, ped, Vector3(0, 1, 0), 1 / 60.0)
		if i % 6 == 0:
			var e: Array = g.vagas[i / 6]
			if e.size() != v.size(): n += 1
			else:
				for k in e.size(): n += int(e[k][0] != v[k].id or absf(e[k][1] - v[k].k) > 1e-6)
	confere("as quatro vagas de luz, em ordem", n == 0, n)
	plano(g)
	print("%d ms" % (Time.get_ticks_msec() - t0))
	print("Tudo certo." if ruins == 0 else "%d falha(s)" % ruins)
	quit(1 if ruins else 0)

func traco(g: Dictionary) -> void:
	var ruim := {}
	var total := 0
	var us := 0
	pior = 0
	for q in g.traco:
		var m := Magias.MG_nova(q.tipo, P, dir_op(OP[q.tipo].duplicate(true)).merged({"s": q.s}))
		m.id = int(q.id)
		if q.tipo == "chuva":
			for i in m.lista.size(): m.lista[i].append(P.y + i % 2)
		if q.solta:
			m.solta = q.solta_
			m.fases = [m.fases[-1]]
		m.t = q.t
		m.idade = q.idade
		m.dor = q.dor
		Magias.MG_limpa()
		var t := Time.get_ticks_usec()
		Magias.MG_desenha([m], {"calmo": q.calmo, "graos": q.graos, "chao": chao})
		us += Time.get_ticks_usec() - t
		var quem := "%s em %.2f" % [q.tipo, q.t]
		for k in [["anel", Magias.nAnel], ["fio", Magias.nFio], ["grao", Magias.nGrao]]:
			if k[1] * 28 != q[k[0]].size():
				ruim[quem + " " + k[0]] = "%d em vez de %d" % [k[1], q[k[0]].size() / 28]
				continue
			for i in q[k[0]].size():
				total += 1
				var campo: int = i % 28
				if k[0] == "grao" and campo > 16: continue # o original não limpa o que sobra da linha
				if not perto(Magias.MG_dados[Magias.MG_INICIO[k[0]] * 28 + i], q[k[0]][i], 2e-5, "%s %s campo %d" % [quem, k[0], campo]): ruim["%s %s campo %d" % [quem, k[0], campo]] = [Magias.MG_dados[Magias.MG_INICIO[k[0]] * 28 + i], q[k[0]][i]]
		if Magias.nAlt * 65 != q.alt.size(): ruim[quem + " alt"] = Magias.nAlt
		else:
			for i in q.alt.size(): if not perto(Magias.MG_alt[i], q.alt[i], 2e-5, quem + " alt"): ruim["%s alt %d" % [quem, i]] = [Magias.MG_alt[i], q.alt[i]]
		if Magias.MG_luzes.size() != q.luzes.size(): ruim[quem + " luzes"] = Magias.MG_luzes.size()
		else:
			for i in q.luzes.size():
				var l: Dictionary = Magias.MG_luzes[i]
				var e: Array = q.luzes[i]
				if l.p.distance_to(Vector3(e[1], e[2], e[3])) > 2e-5 or absf(l.raio - e[4]) > 1e-5 or l.cor.distance_to(Vector3(e[5], e[6], e[7])) > 1e-5 or absf(l.forca - e[8]) > 1e-5: ruim[quem + " luz %d" % i] = [l, e]
	var amostra := []
	for k in ruim.keys().slice(0, 8): amostra.append([k, ruim[k]])
	confere("o que cada feitiço desenha: %d quadros, %d números" % [g.traco.size(), total], ruim.is_empty(), "maior diferença %.7f (%s); %d µs por quadro %s" % [pior, onde, us / g.traco.size(), amostra if amostra else ""])

func magias(g: Dictionary) -> void:
	for q in g.magias:
		var m := Magias.MG_nova(q.tipo, P, dir_op(OP[q.tipo].duplicate(true)).merged({"s": q.s, "ritmo": 1.12}))
		var ruim := []
		if absf(Magias.MG_aviso(m) - q.aviso) > 1e-9: ruim.append("aviso")
		if q.para < 1e9 and absf(m.para - q.para) > 1e-9: ruim.append("para")
		if q.lista:
			for i in q.lista.size(): if absf(m.lista[i][0] - q.lista[i][0]) + absf(m.lista[i][1] - q.lista[i][1]) > 1e-5: ruim.append("marca %d" % i)
		var c := {"p": P + Vector3(1.1, .1, .8), "h": 1.8}
		var alvo := P + Vector3(6, -1, 9)
		var e := 0
		for i in 640:
			var dt := 1 / 60.0
			if q.tipo == "feixe": Magias.MG_mira(m, Vector3(alvo.x + sin(i * .05) * 4, alvo.y, alvo.z), dt)
			var vive := Magias.MG_anda(m, dt)
			var f := Magias.MG_fase(m)
			var a = Magias.MG_acerto(m, c)
			var r = Magias.MG_arrasta(m, c.p, dt) if q.tipo == "campo" else null
			if r: c.p += Vector3(r.dx, 0, r.dz)
			if i % 8 == 0 or a:
				if e >= q.passos.size():
					ruim.append("passo a mais em %d" % i)
					break
				var s: Array = q.passos[e]
				e += 1
				if int(s[0]) != i or s[1] != f.n or int(s[2]) != f.i or absf(s[3] - f.k) > 1e-6 or (s[4] == 1.0) != vive: ruim.append([i, f, s])
				if (a != null) != (s[5] is Array): ruim.append("golpe em %d" % i)
				elif a and absf(a.dano - s[5][0]) + absf(a.kx - s[5][1]) + absf(a.kz - s[5][2]) > 1e-4: ruim.append(["empurrão", a, s[5]])
				if s[6] is Array and m.dir.distance_to(v3(s[6])) > 2e-4: ruim.append(["mira", i, m.dir, s[6]])
				if s[7] is Array and (absf(c.p.x - s[7][0]) + absf(c.p.z - s[7][1]) > 2e-3 or r.raspa != (s[7][2] == 1.0)): ruim.append(["arrasta", i, c.p, s[7]])
				if int(Magias.MG_dentro(m, c.p, 1.8)) != int(s[8]): ruim.append("dentro em %d" % i)
			if not vive: break
		confere("%s: fases, trava, golpe e empurrão, quadro a quadro" % q.tipo, ruim.is_empty() and e == q.passos.size(), ruim.slice(0, 3) if ruim else "%d instantes" % e)

func plano(g: Dictionary) -> void:
	var ruim := []
	for j in g.poe.size():
		var q: Dictionary = g.poe[j]
		var e: Dictionary = q.e
		var r := GuardiaoPlano.GU_poe(q.tipo, {"centro": v3(e.centro), "chefe": v3(e.chefe), "alvo": v3(e.alvo), "fase": int(e.fase), "s": 3 + j % 40 * 1.7, "i": int(e.i)})
		if r[0].distance_to(v3(q.p)) > 3e-4: # Vector3 tem 32 bits: com o chefe a meio bloco do alvo, a direção já varia 1e-5 radiano
			ruim.append([q.tipo, r[0], q.p])
		for k in q.o:
			if k == "s": continue
			var a = r[1].get(k)
			if a == null or (a.distance_to(v3(q.o[k])) if a is Vector3 else absf(a - q.o[k])) > 3e-4: ruim.append([q.tipo, k, a, q.o[k]])
	for q in g.plano.fase: if GuardiaoPlano.GU_faseDe(q[0]) != int(q[1]): ruim.append(q)
	if str(GuardiaoPlano.GU_ORDEM) != str(g.plano.ordem): ruim.append("ordem")
	for k in g.plano.golpes:
		var a: Dictionary = GuardiaoPlano.GU_GOLPES[k]
		if a.abre != g.plano.golpes[k].abre or a.magias.size() != g.plano.golpes[k].magias.size(): ruim.append(k)
		for i in a.magias.size(): if a.magias[i][0] != g.plano.golpes[k].magias[i][0] or a.magias[i][1] != g.plano.golpes[k].magias[i][1]: ruim.append(k)
	confere("plano do Guardião: onde nasce cada magia, fases, ordem e golpes", ruim.is_empty(), ruim.slice(0, 4) if ruim else "200 casos")
