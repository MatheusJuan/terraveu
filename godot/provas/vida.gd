extends SceneTree
# A vida contra o jogo original: mesma semente, mesmo lugar, mesmo roteiro do jogador. Gabarito: node godot/vida/gabarito.mjs
#   node godot/ferramentas/vez.mjs leve provas/vida.gd                  todas
#   node godot/ferramentas/vez.mjs leve provas/vida.gd -- raposa lobo    só essas; com "ver", mostra onde a conta se separa

class Gerador: # responde o que o gerador do jogo respondeu neste lugar
	var l: Dictionary
	var c: Array
	func coluna(x: int, z: int) -> Dictionary:
		var q: Array = c[clampi(x - int(l.X0), 0, int(l.L) - 1) * int(l.L) + clampi(z - int(l.Z0), 0, int(l.L) - 1)]
		var r := {"h": int(q[0]), "bio": int(q[1]), "serra": q[2], "frio": q[5] > 0, "vul": q[6], "lava": q[7] > 0, "mar": null if q[4] < 0 else q[4] > 0}
		if q[3] >= 0: r.pesos = [0.0, q[3]]
		return r
	func cavernasPerto(_x, _z) -> Array: return l.cavernas
	func sumidouro(x, z): return l.sumidouro if l.get("sumidouro") and Vector2(x - l.sumidouro.x, z - l.sumidouro.z).length() < l.sumidouro.raio else null

var sem := 0
var tirou := 0
func azar() -> float: # mulberry32, como no gabarito
	tirou += 1
	sem = (sem + 0x6D2B79F5) & 0xFFFFFFFF
	var t := ((sem ^ (sem >> 15)) * (1 | sem)) & 0xFFFFFFFF
	t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
	return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0
var eventos := []
func anota(q: Array) -> void: eventos.append(q)

func _initialize() -> void: # e não _init: a prova que estende esta não quer rodar as duas
	var so := OS.get_cmdline_user_args()
	var ver := "ver" in so
	so.erase("ver")
	var pasta := "res://gerado/provas-vida/"
	var lugares: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(pasta + "lugares.json")))
	var cenas: Array = JSON.parse_string(FileAccess.get_file_as_string(pasta + "cenas.json"))
	Vida.carregar()
	VidaFora.azar = azar
	VidaFora.troca = {
		"ferir": func(d, _m, kx, kz, _dir): anota(["ferir", d, kx, kz]), "efeito": func(n, _g): anota(["efeito", n]), "soltar": func(s, _p): anota(["solta", s.k, s.n]), "ganhar": func(n): anota(["xp", n]),
		"part": func(_x, _y, _z, _c, _o): pass, "estilhaco": func(_x, _y, _z, _i, _n): pass, "tom": func(_j, _a): pass, "bloco": func(_i, _f): pass, "registrar": func(_t): return {"vencidos": 0}, "conta": func(_k): pass, "recado": func(_t): pass, "mao": func(): return null, "atraido": func(_m): return null, "naEsquerda": func(): return null,
		"mirar": func(o, d, longe):
			var q := Fisica.mirar(J.m, o, d, longe)
			return q if q else null,
	}
	var mundos := {}
	var bem := 0
	var mal := 0
	var por := {}
	for c in cenas:
		if so and not c.t in so: continue
		if not mundos.has(c.onde): mundos[c.onde] = _mundo(pasta, c.onde, lugares[c.onde])
		J.m = mundos[c.onde][0]
		J.g = mundos[c.onde][1]
		var r := _cena(c, ver)
		var q: Array = por.get_or_add(c.t, [0, 0, 0.0, ""])
		q[0 if r.bem else 1] += 1
		q[2] = maxf(q[2], r.desvio)
		if not r.bem: q[3] += " [%s %s: %s]" % [c.jeito, c.semente, r.porque]
		if r.bem: bem += 1
		else: mal += 1
	for k in por: print("%s %s: %d de %d cenas iguais, maior desvio %.4f%s" % ["ok    " if por[k][1] == 0 else "FALHOU", k, por[k][0], por[k][0] + por[k][1], por[k][2], por[k][3]])
	print("vida: %d iguais, %d com diferença" % [bem, mal])
	Vida.solta()
	quit(1 if mal else 0)

func _mundo(pasta: String, nome: String, l: Dictionary) -> Array:
	var u := FileAccess.get_file_as_bytes(pasta + nome + ".gz").decompress(l.bytes, FileAccess.COMPRESSION_GZIP)
	var m := Mundo.new()
	var i := 0
	var n := 0
	for a in int(l.n):
		for b in int(l.n):
			var q := Mundo.Chunk.new()
			q.cx = l.cx + a
			q.cz = l.cz + b
			q.topo = l.tops[n]
			n += 1
			q.b = u.slice(i, i + 36864)
			for k in 3: q.l.append(u.slice(i + 36864 * (k + 1), i + 36864 * (k + 2)))
			i += 36864 * 4
			m.c[Vector2i(q.cx, q.cz)] = q
	var g := Gerador.new()
	g.l = l
	g.c = JSON.parse_string(FileAccess.get_file_as_string(pasta + nome + "-colunas.json"))
	return [m, g]

func _cena(c: Dictionary, ver: bool) -> Dictionary:
	var noite: bool = c.noite > 0
	VidaFora.troca.dia = func(): return 0.0 if noite else 1.0
	VidaFora.troca.noite = func(): return 1.0 if noite else 0.0
	J.t = .75 if noite else .25
	J.dif = 1
	J.criativo = false
	J.estado = "jogo"
	J.livre = false
	J.mobs = []
	J.proj = []
	J.peixes = []
	J.rebanho = []
	J.seed = 2024
	J.j = {"p": Vector3.ZERO, "v": Vector3.ZERO, "vida": 20.0, "agacha": false, "barco": c.barco, "chao": true, "yaw": 0.0, "h": 1.75, "abates": 0, "diario": {}, "envenenado": 0.0}
	sem = int(c.semente)
	tirou = 0
	eventos.clear()
	var l := []
	for q in c.mobs:
		var m := Vida.criarMob(c.t, Vector3(q.p[0], q.p[1], q.p[2]))
		if absf(m.yaw - q.yaw) > 1e-9 or absf(m.fase - q.fase) > 1e-9: return {"bem": false, "desvio": 0.0, "porque": "o sorteio do nascimento não bate"}
		if c.t == "morcego": m.merge({"dorme": true, "oculto": true, "chao": true}, true)
		if c.t == "fujao": m.merge({"solta": false, "tipo": "cogu_pao"}, true)
		l.append(m)
	var pior := 0.0
	var n := 0
	for q in 300:
		var g := q * 6
		J.j.p = Vector3(c.gente[g], c.gente[g + 1], c.gente[g + 2])
		J.j.v = Vector3(c.gente[g + 3], c.gente[g + 4], c.gente[g + 5])
		if c.jeito == "chega" and q == 200 and Vida.vive(l[0]): Vida.ferirMob(l[0], 2, .8, -.3)
		Vida.mobs(1 / 60.0)
		if q % 5 != 4: continue
		var foto: Array = c.quadros[n]
		n += 1
		for i in l.size():
			var a = foto[i]
			var vive := Vida.vive(l[i])
			if (a != null) != vive: return {"bem": false, "desvio": pior, "porque": "passo %d: %s" % [q, "sumiu só no Godot" if a != null else "sumiu só no jogo"]}
			if a == null: continue
			var m: Dictionary = l[i]
			var d: float = (m.p as Vector3).distance_to(Vector3(a[0], a[1], a[2]))
			pior = maxf(pior, d)
			if d > .05 or absf(Vida.voltas(m.yaw - a[6])) > .05 or absf(m.vida - a[7]) > .02 or (m.golpe if m.golpe else "") != a[9]:
				if ver: print("  %s %s %d passo %d criatura %d\n    jogo  %s\n    Godot %s %s yaw %.4f vida %.3f chao %s %s %.3f, sorteios %d e %d" % [c.t, c.jeito, c.semente, q, i, a, m.p, m.v, m.yaw, m.vida, m.chao, m.golpe, m.golpeT, foto[-1], tirou])
				return {"bem": false, "desvio": pior, "porque": "passo %d, desvio %.3f, sorteios %d e %d" % [q, d, foto[-1], tirou]}
		if int(foto[-1]) != tirou: return {"bem": false, "desvio": pior, "porque": "passo %d: %d sorteios no jogo, %d no Godot" % [q, foto[-1], tirou]}
	var ruim := _iguais(c.eventos)
	if ruim: return {"bem": false, "desvio": pior, "porque": ruim}
	if c.morte:
		eventos.clear()
		for i in 12:
			if Vida.vive(l[0]): Vida.ferirMob(l[0], 999, 0, 0)
		ruim = _iguais(c.morte.eventos)
		if ruim: return {"bem": false, "desvio": pior, "porque": "morte: " + ruim}
		if int(c.morte.tirou) != tirou: return {"bem": false, "desvio": pior, "porque": "morte: %d sorteios no jogo, %d no Godot" % [c.morte.tirou, tirou]}
	return {"bem": true, "desvio": pior}

func _iguais(jogo: Array) -> String:
	if jogo.size() != eventos.size(): return "%d eventos no jogo, %d no Godot: %s | %s" % [jogo.size(), eventos.size(), jogo.slice(0, 6), eventos.slice(0, 6)]
	for i in jogo.size():
		for k in jogo[i].size():
			var a = jogo[i][k]
			var b = eventos[i][k]
			if (a is String and a != b) or (not a is String and absf(a - b) > .02): return "evento %d: %s no jogo, %s no Godot" % [i, jogo[i], eventos[i]]
	return ""
