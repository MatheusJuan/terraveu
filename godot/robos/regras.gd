class_name OfRegras
# Porte de src/frentes/35-oficina-a-regras.js. Só conta: nada de tela, desenho ou mundo. Os números vêm de Dados, exportados do jogo.
static var OF_RAMOS: Dictionary = Dados.ler("OF_RAMOS")
static var OF_PROJETOS: Dictionary = Dados.ler("OF_PROJETOS")
static var OF_TIPOS: Array = Dados.ler("OF_PROJETOS").keys()
static var OF_LUGARES: Dictionary = Dados.ler("OF_LUGARES")
static var OF_PLANTA: Array = Dados.ler("OF_PLANTA")
static var OF_BAUS: Array = Dados.ler("OF_BAUS")
static var OF_PEDE: Dictionary = Dados.ler("OF_PEDE")
static var OF_PASSOS: Array = Dados.ler("OF_PASSOS")
static var OF_NOME: Dictionary = Dados.ler("OF_NOME")
static var OF_MONTA: Dictionary = Dados.ler("OF_MONTA")
static var OF_T: Dictionary = Dados.ler("OF_T")
static var OF_ALTO: float = Dados.ler("OF_ALTO")
static var OF_DESCANSO: Array = Dados.ler("OF_DESCANSO")
static var OF_ESP: Dictionary = Dados.ler("OF_ESP")

static func OF_ramoDe(t: String) -> Array:
	for r in OF_RAMOS.values():
		if t in r[1]: return r[1]
	return []
static func OF_antes(t: String):
	var l := OF_ramoDe(t)
	var i := l.find(t)
	return l[i - 1] if i > 0 else null
static func OF_novo() -> Dictionary:
	return {"v": 1, "feitos": [], "montou": [], "lugares": [], "estudo": null, "modulos": {}}
static func OF_feito(o: Dictionary, t: String) -> bool: return t in o.feitos
static func OF_conclui(o: Dictionary, t: String) -> void:
	if not OF_feito(o, t): o.feitos.append(t)

# Tira n de k das pilhas, na ordem dada, e devolve as pilhas que saíram, com qualidade, desgaste e carga.
static func OF_retira(listas: Array, k: String, n: int) -> Array:
	var saiu := []
	for l in listas:
		for alvo in [k, k + "_boa", k + "_perfeita"]:
			for i in range(l.size() - 1, -1, -1):
				if n <= 0: break
				var s = l[i]
				if s == null or s.k != alvo: continue
				var q := mini(n, s.n)
				var c: Dictionary = s.duplicate()
				c.n = q
				saiu.append(c)
				s.n -= q
				n -= q
				if not s.n: l[i] = null
	return saiu
static func OF_conta(listas: Array, k: String) -> int:
	var n := 0
	for l in listas:
		for s in l:
			if s != null and (s.k == k or s.k == k + "_boa" or s.k == k + "_perfeita"): n += s.n
	return n
static func OF_paga(listas: Array, usa: Dictionary) -> Array:
	var r := []
	for k in usa: r.append_array(OF_retira(listas, k, usa[k]))
	return r

# Situação de um projeto e tudo que ele pede. ctx: { reparo, pede, listas, energia, livre }
static func OF_situacao(o: Dictionary, t: String, ctx: Dictionary) -> Dictionary:
	var P: Dictionary = OF_PROJETOS[t]
	var antes = OF_antes(t)
	var req := []
	var livre: bool = true if ctx.get("livre") else false
	if antes: req.append({"tipo": "antes", "t": antes, "ok": livre or OF_feito(o, antes)})
	req.append({"tipo": "reparo", "n": ctx.pede, "ok": livre or ctx.reparo >= ctx.pede})
	for k in P.usa:
		var tem := OF_conta(ctx.listas, k)
		req.append({"tipo": "item", "k": k, "n": P.usa[k], "tem": tem, "ok": livre or tem >= P.usa[k]})
	req.append({"tipo": "energia", "n": P.en, "tem": floori(ctx.energia), "ok": livre or ctx.energia >= P.en})
	var base := req.all(func(r): return r.ok if r.tipo in ["antes", "reparo"] else true)
	var tudo := req.all(func(r): return r.ok)
	var estado := "pronto" if OF_feito(o, t) else "estudo" if o.estudo and o.estudo.t == t else "trancado" if not base else ("espera" if o.estudo else "livre") if tudo else "falta"
	return {"estado": estado, "req": req, "seg": P.seg, "aceitaRegistro": estado != "pronto" and estado != "trancado"}
static func OF_comeca(o: Dictionary, t: String, pago: Array) -> bool:
	if o.estudo or OF_feito(o, t): return false
	o.estudo = {"t": t, "resta": OF_PROJETOS[t].seg, "pago": pago}
	return true
# Anda o estudo pelo tempo de jogo. Devolve o tipo que ficou pronto.
static func OF_anda(o: Dictionary, dt: float):
	var e = o.estudo
	if not e: return null
	e.resta -= dt
	if e.resta > 0: return null
	o.estudo = null
	OF_conclui(o, e.t)
	return e.t
static func OF_registra(o: Dictionary, t: String) -> Array:
	var volta: Array = o.estudo.pago if o.estudo and o.estudo.t == t else []
	if o.estudo and o.estudo.t == t: o.estudo = null
	OF_conclui(o, t)
	return volta
static func OF_herda(o: Dictionary, tipos: Array) -> Array:
	for t in tipos:
		if OF_PROJETOS.has(t):
			for q in OF_ramoDe(t):
				OF_conclui(o, q)
				if q == t: break
	if o.estudo and OF_feito(o, o.estudo.t):
		var p: Array = o.estudo.pago
		o.estudo = null
		return p
	return []
static func OF_primeiro(o: Dictionary, lugar) -> bool:
	if lugar == null or not OF_LUGARES.has(lugar) or lugar in o.lugares or o.feitos.size() >= OF_TIPOS.size(): return false
	o.lugares.append(lugar)
	return true

# ---------- planta da oficina: 5 x 5 em volta da estação ----------
static func OF_gira(p: Array, d: int) -> Array:
	var x = p[0]
	var z = p[2]
	match d:
		0: return [x, p[1], z]
		1: return [-z, p[1], x]
		2: return [-x, p[1], -z]
	return [z, p[1], -x]
static func OF_serve(t: String, k: String) -> bool:
	match t:
		"piso": return k == "tijolo"
		"viga": return k == "viga" or k == "viga_musgo"
	return k.begins_with("bau")
# pega(x, y, z) devolve o nome do bloco naquela posição relativa.
static func OF_oficina(pega: Callable) -> Dictionary:
	var bau = null
	for p in OF_BAUS:
		if OF_serve("bau", pega.call(p[0], p[1], p[2])):
			bau = p
			break
	var tampa := []
	for y in [1, 2]:
		if pega.call(0, y, 0) != "ar": tampa.append([0, y, 0])
	var melhor = null
	for d in 4:
		var falta := []
		for q in OF_PLANTA:
			var g := OF_gira(q, d)
			if not OF_serve(q[3], pega.call(g[0], g[1], g[2])): falta.append(g + [q[3]])
		if melhor == null or falta.size() < melhor.falta.size(): melhor = {"d": d, "falta": falta}
	if bau == null:
		var onde = null
		for p in OF_BAUS:
			var g := OF_gira(p, melhor.d)
			if pega.call(g[0], g[1], g[2]) == "ar":
				onde = g
				break
		melhor.falta.append((onde if onde else OF_gira(OF_BAUS[0], melhor.d)) + ["bau"])
	return {"d": melhor.d, "falta": melhor.falta, "bau": bau, "tampa": tampa, "pronta": melhor.falta.is_empty() and tampa.is_empty()}
static func OF_resumo(falta: Array) -> Array:
	var o := {}
	for q in falta: o[q[3]] = o.get(q[3], 0) + 1
	var l := []
	for k in o: l.append([k, o[k]])
	return l

# ---------- o percurso da garra ----------
static func OF_liso(a: float, b: float, t: float) -> float:
	var k := maxf(0, minf(1, (t - a) / (b - a)))
	return k * k * (3 - 2 * k)
static func OF_entre(a: float, b: float, k: float) -> float: return a + (b - a) * k
static func OF_curso(T: float, bau: Array, topoBau: float, topo: float, alvo := [0, 0]) -> Dictionary:
	var q := OF_T
	var a := OF_liso(0, q.bau, T)
	var c := OF_liso(q.sobe, q.leva, T)
	var f := OF_liso(q.larga + .35, q.fim, T)
	var xz := []
	for i in 2: xz.append(OF_entre(OF_entre(OF_entre(OF_DESCANSO[i], bau[i], a), alvo[i], c), OF_DESCANSO[i], f))
	var y := OF_entre(OF_ALTO, topoBau, OF_liso(q.bau, q.desce, T)) if T < q.pega else OF_entre(topoBau, OF_ALTO, OF_liso(q.pega, q.sobe, T)) if T < q.leva else OF_entre(OF_ALTO, topo, OF_liso(q.leva, q.encaixa, T)) if T < q.larga else OF_entre(topo, OF_ALTO, OF_liso(q.larga, q.larga + .6, T))
	return {"x": xz[0], "z": xz[1], "y": y, "aberta": 1 - OF_liso(q.desce, q.pega, T) + OF_liso(q.encaixa, q.larga, T), "leva": T >= q.desce + .15 and T < q.encaixa}
static func OF_certo(T: float) -> bool: return absf(T - OF_T.encaixa) <= .32

# De que lugar é um baú, pela mesma conta que o gerador usou para pô-lo ali.
static func OF_lugarDe(g, x: int, y: int, z: int):
	for s in g.estruturasPerto(x, z):
		if s.tipo == "ruina" and x == s.x - 2 and y == s.h + 1 and z == s.z - 2: return "ruina"
	for m in g.minasPerto(x, z):
		for s in m.seg:
			if s.get("fim") and x == s.x + s.dx * s.n and z == s.z + s.dz * s.n and y == m.y + (s.sobe if s.get("sobe") else 0): return "mina"
	for s in g.cavernasPerto(x, z):
		if s.tipo == "vila" and abs(x - s.x) <= 17 and z >= s.z - 21 and z <= s.z + 17 and y > s.y and y <= s.y + 20: return "vila"
	return null
