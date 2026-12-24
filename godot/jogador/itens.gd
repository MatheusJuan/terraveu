class_name Itens
# As regras de item de src/nucleo.js, com os mesmos nomes. Um item é { k, n, d?, mk?, c? }; uma lista de espaços é um Array com null nos vazios.

static var itens: Dictionary = Dados.ler("itens")
static var blocos: Array = _blocos() # a tabela completa do jogo: porta, vira, bauG, cultura... `nivel` aqui é o da ferramenta que colhe
static var MATERIAIS: Dictionary = Dados.ler("MATERIAIS")
static var ARMA: Dictionary = Dados.ler("ARMA")
static var MODULOS: Dictionary = Dados.ler("MODULOS")
static var MK: Array = Dados.ler("MK")
static var FUSAO: Dictionary = Dados.ler("FUSAO")
static var QUEIMA: Dictionary = Dados.ler("QUEIMA")
static var GERADOR: Dictionary = Dados.ler("GERADOR")
static var T_FUSAO: float = Dados.ler("T_FUSAO")
static var VEL_MK2: float = Dados.ler("VEL_MK2")
static var CAP_GERADOR: float = Dados.ler("CAP_GERADOR")
static var SAIDA: float = Dados.ler("SAIDA")

static func _blocos() -> Array:
	var l: Array = Dados.ler("blocos")
	for b in l:
		if b.get("dureza") is String: b.dureza = INF # Infinity não cabe no JSON
	return l

static func novo(k: String, n: int = 1) -> Dictionary:
	var s := {"k": k, "n": n}
	if itens[k].get("dur"): s.d = itens[k].dur
	return s

static func contar(inv: Array, k: String) -> int:
	var s := 0
	for x in inv:
		if x and (x.k == k or itens[x.k].get("base") == k): s += x.n
	return s

# Junta primeiro nas pilhas existentes, depois ocupa vazios. Devolve o que sobrou.
static func guardar(inv: Array, s: Dictionary, de: int = 0, ate: int = -1) -> int:
	if ate < 0: ate = inv.size()
	var max_: int = itens[s.k].max
	var n: int = s.n
	if max_ > 1:
		for i in range(de, ate):
			if not n: break
			if inv[i] and inv[i].k == s.k and inv[i].n < max_:
				var q := mini(n, max_ - inv[i].n)
				inv[i].n += q
				n -= q
	for i in range(de, ate):
		if not n: break
		if not inv[i]:
			var q := mini(n, max_)
			inv[i] = s.duplicate()
			inv[i].n = q
			n -= q
	return n

# Pedindo o item comum, gasta primeiro o comum e só depois os de qualidade.
static func tirar(inv: Array, k: String, n: int) -> int:
	for alvo in [k, k + "_boa", k + "_perfeita"]: n = tirarExato(inv, alvo, n)
	return n

static func tirarExato(inv: Array, k: String, n: int) -> int:
	for i in range(inv.size() - 1, -1, -1):
		if not n: break
		if inv[i] and inv[i].k == k:
			var q := mini(n, inv[i].n)
			inv[i].n -= q
			n -= q
			if not inv[i].n: inv[i] = null
	return n

static func defesaDe(s) -> float:
	return snappedf(itens[s.k].def * (1 + .25 * ((s.get("mk") if s.get("mk") else 1) - 1)), .01) if s else 0.0

static func modulosNovos() -> Dictionary:
	var m := {}
	for k in MODULOS: m[k] = 1
	return m

# Os números da multiferramenta no modo pedido, iguais aos das antigas ferramentas do mesmo nível.
static func ferramenta(mod, modo: String) -> Dictionary:
	var n: int = mod[modo] if mod and mod.get(modo) else 1
	if modo == "las": return {"ferr": "las", "nivel": 0, "vel": 1, "dano": ARMA.dano[n - 1]}
	var mat: String = MATERIAIS.keys()[n - 1]
	var it: Dictionary = itens[modo + "_" + mat] # a ferramenta comum do mesmo material tem os mesmos números
	return {"ferr": modo, "mat": mat, "nivel": it.nivel, "vel": it.vel, "dano": it.dano}

# Mundos antigos: cada ferramenta guardada libera o mesmo nível no módulo, e continua com o jogador.
static func converter(mod: Dictionary, listas: Array) -> int:
	var n := 0
	for l in listas:
		for s in l:
			if not s or not itens[s.k].get("ferr"): continue
			var it: Dictionary = itens[s.k]
			mod[it.ferr] = maxi(mod[it.ferr] if mod.get(it.ferr) else 1, it.nivel)
			n += 1
	return n

static func novoGerador() -> Dictionary: return {"t": "ger", "slots": [null, null], "fogo": 0, "total": 0, "en": 0}

# Produz enquanto houver espaço (o combustível da vaga só é queimado aí) e carrega a célula encaixada.
static func tickGerador(g: Dictionary, tipo: String, sol: bool, dt: float) -> bool:
	var d: Dictionary = GERADOR[tipo]
	var ligado := false
	# A célula fica só com o que sobrou do tique anterior: o traje por perto puxa primeiro.
	var c = g.slots[1]
	if c and c.k == "celula":
		var tem: float = c.get("c", 0)
		var q: float = min(SAIDA * dt, g.en, 100 - tem)
		c.c = tem + q
		g.en -= q
	if g.en < CAP_GERADOR:
		if not d.get("item"): ligado = sol
		else:
			var f = g.slots[0]
			if g.fogo <= 0 and f and f.k == d.item:
				f.n -= 1
				if f.n <= 0: g.slots[0] = null
				g.total = d.seg
				g.fogo = d.seg
			if g.fogo > 0:
				ligado = true
				g.fogo = maxf(0, g.fogo - dt)
		if ligado: g.en = minf(CAP_GERADOR, g.en + d.taxa * dt)
	return ligado

# A fogueira só cozinha e faz carvite; minério pede a refinaria.
static func aceitaForno(f: Dictionary, k: String) -> bool:
	return FUSAO.has(k) and (not f.get("fogueira") or itens[FUSAO[k][0]].get("come", 0) > 0 or FUSAO[k][0] == "carvao")

static func podeFazer(inv: Array, r: Dictionary) -> bool:
	for k in r.usa:
		if contar(inv, k) < r.usa[k]: return false
	return true

static func _com(s: Dictionary, n: int) -> Dictionary:
	var c := s.duplicate()
	c.n = n
	return c

# Clique num espaço. aceita(k) filtra o que pode entrar. Devolve o novo cursor.
static func clicar(inv: Array, i: int, cur, direito: bool, aceita := Callable()):
	var s = inv[i]
	if not cur:
		if not s: return null
		if direito and s.n > 1:
			var q := ceili(s.n / 2.0)
			s.n -= q
			return _com(s, q)
		inv[i] = null
		return s
	if aceita.is_valid() and not aceita.call(cur.k):
		# Espaço só de saída: junta no cursor quando for o mesmo item.
		if s and s.k == cur.k and cur.n + s.n <= itens[s.k].max:
			inv[i] = null
			return _com(cur, cur.n + s.n)
		return cur
	if not s:
		var q: int = 1 if direito else cur.n
		inv[i] = _com(cur, q)
		return _com(cur, cur.n - q) if cur.n > q else null
	if s.k == cur.k and itens[s.k].max > 1:
		var q := mini(1 if direito else cur.n, itens[s.k].max - s.n)
		s.n += q
		return _com(cur, cur.n - q) if cur.n > q else null
	inv[i] = cur
	return s

# Fornalha: f = { slots: [entrada, combustível, saída], fogo, total, prog, xp }. Devolve true se está acesa.
# O Mk II tem duas linhas (entrada, saída e progresso próprios) que dividem o mesmo fogo.
const LINHAS := [[0, 2, "prog"], [3, 4, "prog2"]]
static func tickFornalha(f: Dictionary, dt: float) -> bool:
	if f.get("apagada"): return false
	var mk2: bool = f.get("mk2", false)
	var linhas := []
	var algum := false
	for q in LINHAS.slice(0, 2 if mk2 else 1):
		var e = f.slots[q[0]]
		var r = FUSAO[e.k] if e and aceitaForno(f, e.k) else null
		var s = f.slots[q[1]]
		var cabe: bool = r != null and (not s or (s.k == r[0] and s.n < itens[s.k].max))
		algum = algum or cabe
		linhas.append([q[0], q[1], q[2], e, r, s, cabe])
	var c = f.slots[1]
	if f.fogo <= 0 and algum and c and QUEIMA.has(c.k):
		f.total = QUEIMA[c.k]
		f.fogo = f.total
		c.n -= 1
		if not c.n: f.slots[1] = null
	var aceso: bool = f.fogo > 0
	if aceso: f.fogo = maxf(0, f.fogo - dt)
	for l in linhas:
		var p: String = l[2]
		var tem: float = f[p] if f.get(p) else 0.0
		if not aceso: f[p] = maxf(0, tem - dt * 2)
		elif not l[6]: f[p] = 0
		else:
			f[p] = tem + dt * (VEL_MK2 if mk2 else 1.0)
			if f[p] >= T_FUSAO:
				f[p] = 0
				f.xp += l[4][1]
				if l[5]: l[5].n += 1
				else: f.slots[l[1]] = novo(l[4][0])
				l[3].n -= 1
				if not l[3].n: f.slots[l[0]] = null
	return f.fogo > 0

# ---------- sorteio ----------
# O Math.random() do que cai no chão. A prova fixa o valor, para comparar com o original.
static var sorteioFixo := -1.0
static func aleatorio() -> float: return randf() if sorteioFixo < 0 else sorteioFixo

static func _i32(v: int) -> int: return ((v & 0xFFFFFFFF) ^ 0x80000000) - 0x80000000
static func _u32(v: int) -> int: return v & 0xFFFFFFFF

# Devolve um Callable que dá a mesma sequência do jogo.
static func sorteio(a: int) -> Callable:
	var e := [a]
	return func() -> float:
		e[0] = _u32(e[0] + 0x6D2B79F5)
		var u: int = e[0]
		var t := _u32((u ^ (u >> 15)) * (1 | u))
		t = _u32(t + _u32((t ^ (t >> 7)) * (61 | t))) ^ t
		return _u32(t ^ (t >> 14)) / 4294967296.0

static func mistura(s: int, x: int, z: int) -> int:
	var h := _u32(s) ^ _u32(x * 374761393) ^ _u32(z * 668265263)
	h = _u32((h ^ (h >> 13)) * 1274126177)
	return _i32(h ^ (h >> 16))

static func sementeDe(txt: String) -> int:
	var so := RegEx.create_from_string("^-?\\d{1,9}$")
	if so.search(txt): return txt.to_int()
	var h := 2166136261
	for i in txt.length(): h = _u32((h ^ txt.unicode_at(i)) * 16777619)
	return _i32(h)

# O que há num baú de mina ou ruína nunca aberto: sempre o mesmo para a semente e o lugar.
static func saque(seed_: int, x: int, y: int, z: int) -> Array:
	var r := sorteio(mistura(_u32(seed_) ^ _u32(y * 7919), x, z))
	var s := []
	s.resize(24)
	var t: Dictionary = Dados.ler("SAQUE")["mina" if y <= 30 else "ruina"]
	var n := 4 + int(r.call() * 4)
	for i in n:
		var q: Array = t.itens[int(r.call() * t.itens.size())]
		# Em JavaScript o lado esquerdo da atribuição é avaliado antes: primeiro o espaço, depois a quantidade.
		var vaga := int(r.call() * 24)
		s[vaga] = novo(q[0], q[1] + int(r.call() * (q[2] - q[1] + 1)))
	if r.call() < t.chance:
		var f := novo(t.ferr[int(r.call() * t.ferr.size())], 1)
		if f.get("d"): f.d = ceili(f.d * (.35 + r.call() * .5))
		s[int(r.call() * 24)] = f
	return s
