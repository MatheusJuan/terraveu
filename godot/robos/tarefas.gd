class_name RoTarefas
# Porte de src/frentes/30-robos-c-tarefas.js e 30-robos-c2-tarefas.js: os nove ofícios. Uma tarefa é { a: ação, p: alvo }: cabe no salvamento
# e é conferida de novo na conclusão, porque o mundo pode ter mudado. O item só muda de mãos ali.
static var CULTURAS: Dictionary = Dados.ler("CULTURAS")
static var COMIDA: Dictionary = Dados.ler("COMIDA")
static var FOLHAS_DE: Dictionary = Dados.ler("RO_FOLHAS_DE")
static var RO_PLANTAS: Dictionary = Dados.ler("RO_PLANTAS")
static var RO_ISCAS: Array = Dados.ler("RO_ISCAS")
const SUFIXO := ["", "_boa", "_perfeita"]
const RO_TANQUE := 12
const RO_NIVEL := 3 # Broca Mk III: o adamante fica para o jogador
const RO_SONAR := 6
const RO_DANO := 2.5

static func sorte(a: float, b: float) -> float: return randf_range(a, b)
static func pega(l: Array): return l[randi() % l.size()]
static func get_(x: int, y: int, z: int) -> int: return J.m.pegar(x, y, z)
static func bl(x: int, y: int, z: int) -> Dictionary: return Robos.blocos[J.m.pegar(x, y, z)]
# Visita a área coluna a coluna, de cima para baixo. f(x, y, z, id) devolvendo true passa para a próxima coluna.
static func RO_varrer(r: Dictionary, alto: int, baixo: int, f: Callable) -> void:
	var a: Dictionary = r.area
	for x in range(a.x0, a.x1 + 1):
		for z in range(a.z0, a.z1 + 1):
			for y in range(a.y + alto, a.y - baixo - 1, -1):
				var id: int = J.m.pegar(x, y, z)
				if id and f.call(x, y, z, id): break
static func RO_perto(r: Dictionary, l: Array):
	var m = null
	var d := 1e9
	for p in l:
		var q := Robos.RO_dist(p[0], p[1], p[2], r.p)
		if q < d:
			d = q
			m = p
	return m
static func RO_lascas(p, cor: Vector3, n: int, o := {}) -> void:
	for i in n:
		var q := {"v": Vector3(sorte(-1, 1), sorte(.6, 2), sorte(-1, 1)), "vida": .6, "tam": .07}
		q.merge(o, true)
		Ar.part(p[0] + sorte(.2, .8), p[1] + sorte(.1, .7), p[2] + sorte(.2, .8), cor, q)
static func chave(cx: int, cz: int) -> int: return (cx + 32768) * 65536 + (cz + 32768)

# ---------- entradas chamadas pelo sistema ----------
static func reserva(t: String, k: String) -> int:
	match t:
		"semeador": return 16 if RO_SEMENTES().has(k) else 0
		"lenhador": return 8 if RO_ehMuda(k) else 0
		"pescador": return 24 if k in RO_ISCAS else 0
		"construtor": return 999 if RO_ehTijolo(k) else 0
		"cuidador": return 16 if COMIDA.values().any(func(l): return k in l) else 0
	return 0
static func decidir(r: Dictionary):
	match r.t:
		"semeador": return _semeador(r)
		"lenhador": return _lenhador(r)
		"escavador": return _escavador(r)
		"carregador": return _carregador(r)
		"pescador": return _pescador(r)
		"construtor": return _construtor(r)
		"cuidador": return _cuidador(r)
	return "esperando"
static func passo(r: Dictionary, dt: float, doca: bool) -> bool: return _sentinela(r, dt, doca) if r.t == "sentinela" else _explorador(r, dt, doca)
static func serve(a: String, x: int, y: int, z: int) -> bool:
	match a:
		"minerar": return (x or z) and sqrt(x * x + y * y + z * z) <= 1.75 and y >= -1 and y <= 1 # nunca em cima do bloco que vai tirar
		"assentar": # alcança até quatro blocos acima do pé, e nunca de dentro do lugar da peça
			var d := sqrt(x * x + z * z)
			return d >= 1 and d <= 2.3 and y <= 1 and y >= -4
	var d := sqrt(x * x + z * z)
	return d >= 2 and d <= 5
# O alvo anda: a rota segue o animal ou o item, e quem fugiu do cercado ou sumiu é deixado para depois.
static func segue(r: Dictionary, f: Dictionary):
	var m = r._.get("quem")
	if m == null or not Lista.tem(J.solto if f.a == "juntar" else J.mobs, m) or not Robos.RO_naArea(r, floori(m.p.x), floori(m.p.z)): return null
	if not f.has("d"): f.d = Robos.t + 14
	if Robos.t > f.d:
		m["_ro" + r.k] = Robos.t + 20
		return null
	return Robos.piso(m.p)

static func durante(r: Dictionary, f: Dictionary, dt: float) -> void:
	var v: Dictionary = r._
	match f.a:
		"regar":
			var q: int = Robos.RO_T(r).get("rega", 1)
			if randf() < dt * 40 * q: Ar.part(f.p[0] + sorte(.4 - q, .6 + q), r.p.y + .1, f.p[2] + sorte(.4 - q, .6 + q), Vector3(.6, .8, 1), {"v": Vector3(0, -1.5, 0), "g": 8, "vida": .45, "tam": .05, "brilho": .2})
		"cortar", "minerar":
			v.lasca = v.get("lasca", 0.0) - dt
			if v.lasca > 0: return
			v.lasca = .16 if f.a == "cortar" else .2
			var id := get_(f.p[0], f.p[1], f.p[2])
			if not id: return
			var corta: bool = f.a == "cortar"
			if (r.p - J.j.p).length() < (30 if corta else 24): Ar.estilhaco(f.p[0], f.p[1], f.p[2], id, 2, [signf(r.p.x - f.p[0] - .5), 0, signf(r.p.z - f.p[2] - .5)] if corta else null)
			var q := Robos.RO_som(r.p)
			if q > 0: RoSom.chiado(900 + randf() * 300 if corta else 420 + randf() * 160, .13 if corta else .16, (.2 if corta else .22) * q, 2)
		"pescar":
			if f.dur - f.t < 1.6 and randf() < dt * 16: Ar.part(f.p[0] + .5 + sorte(-.3, .3), f.p[1] + 1, f.p[2] + .5 + sorte(-.3, .3), Vector3(.7, .85, 1), {"v": Vector3(sorte(-1, 1), sorte(1, 2.4), sorte(-1, 1)), "vida": .5, "tam": .06, "brilho": .3})
		"tosar", "tratar":
			var m = v.get("quem")
			if m == null: return
			Robos.RO_virar(r, m.p.x, m.p.z, dt)
			if f.a == "tosar" and randf() < dt * 14: Ar.part(m.p.x + sorte(-.3, .3), m.p.y + m.h * .7, m.p.z + sorte(-.3, .3), RoDesenho.CREME, {"v": Vector3(sorte(-.8, .8), sorte(.6, 1.6), sorte(-.8, .8)), "vida": .7, "tam": .09, "g": 4})
		"estreia":
			if randf() < dt * 14: Ar.part(r.p.x + sorte(-.25, .25), r.p.y + .5, r.p.z + sorte(-.25, .25), Vector3(.5, 2.2, 1.7), {"v": Vector3(sorte(-.5, .5), sorte(.6, 1.6), sorte(-.5, .5)), "vida": .6, "tam": .05, "g": 2, "brilho": 1.4})

static func fim(r: Dictionary, f: Dictionary) -> void:
	var v := Robos.RO_som(r.p)
	var p = f.get("p")
	match f.a:
		"depositar":
			var b = Robos.RO_bau(r)
			if b == null: return
			var foi := 0
			for q in Robos.RO_sobra(r):
				var s: Dictionary = r.slots[q[0]]
				var c := s.duplicate()
				c.n = q[1]
				var sobra: int = Itens.guardar(b, c)
				foi += q[1] - sobra
				s.n -= q[1] - sobra
				if not s.n: r.slots[q[0]] = null
			if foi and v > 0:
				RoSom.tom(180, 110, .09, .22 * v, "triangle")
				RoSom.chiado(520, .2, .12 * v, 4)
		"abastecer": # busca no baú até f.n do insumo f.k
			var b = Robos.RO_bau(r)
			if b == null: return
			var falta: int = f.n
			for i in b.size():
				if falta <= 0: break
				var s = b[i]
				if not s or Robos.baseDe(s.k) != f.k: continue
				var n := mini(falta, s.n)
				var c: Dictionary = s.duplicate()
				c.n = n
				var q: int = n - Itens.guardar(r.slots, c)
				s.n -= q
				falta -= q
				if not s.n: b[i] = null
				if q < n: break
		"colher": _colher(r, p, v)
		"plantar":
			var c = RO_SEMENTES().get(f.k)
			if not c or get_(p[0], p[1], p[2]) or not Fazenda.ehArada(get_(p[0], p[1] - 1, p[2])) or not Robos.RO_tem(r, f.k): return
			Itens.tirar(r.slots, f.k, 1)
			Blocar.por(p[0], p[1], p[2], Robos.B[CULTURAS[c].bloco + "0"], false)
			var q := Robos.chaveDe(p[0], p[1], p[2])
			var solo := Robos.chaveDe(p[0], p[1] - 1, p[2])
			J.plantas.erase(q)
			J.cresce[q] = 50
			J.solo[solo] = J.solo.get(solo, 0)
			if v > 0: RoSom.chiado(800, .12, .35 * v)
		"regar":
			if r.agua <= 0: return
			r.agua -= 1
			var q: int = Robos.RO_T(r).get("rega", 1)
			for a in range(-q, q + 1):
				for b in range(-q, q + 1):
					var id := get_(p[0] + a, p[1] - 1, p[2] + b)
					if not Fazenda.ehArada(id): continue
					J.solo[Robos.chaveDe(p[0] + a, p[1] - 1, p[2] + b)] = 120
					var n: int = Fazenda.terraDe(true, Robos.blocos[id].get("adubo"))
					if n != id: Blocar.por(p[0] + a, p[1] - 1, p[2] + b, n, false)
			if v > 0: RoSom.chiado(2500, .3, .2 * v)
		"encher":
			if Robos.NIVEL[get_(p[0], p[1], p[2])]:
				var T: int = Robos.RO_T(r).get("tanque", 0)
				r.agua = T if T else RO_TANQUE
				r._.semRega = 99
				if v > 0: RoSom.chiado(700, .4, .25 * v)
		"cortar": _cortar(r, p, v)
		"mudar":
			if not RO_podePlantar(p[0], p[1], p[2]) or not RO_ehMuda(f.k) or not Robos.RO_tem(r, f.k): return
			Itens.tirar(r.slots, f.k, 1)
			Blocar.por(p[0], p[1], p[2], Itens.itens[f.k].bloco, false)
			var k := Robos.chaveDe(p[0], p[1], p[2])
			J.cresce[k] = 240 * Robos.RO_T(r).get("broto", 1)
			Robos.mudas[k] = true
			r.falta = r.falta.filter(func(q): return q[0] != p[0] or q[1] != p[1] or q[2] != p[2])
			if v > 0: RoSom.chiado(800, .12, .35 * v)
		"minerar":
			if not RO_cavavel(r, p[0], p[1], p[2]): return
			var l := RO_rende(r, get_(p[0], p[1], p[2]))
			if not Robos.RO_cabe(r.slots, l): return
			Blocar.por(p[0], p[1], p[2], 0, false)
			Robos.RO_por(r, l)
			if v > 0: RoSom.chiado(240, .16, .35 * v, 1, "lowpass")
		"pegar":
			var de = RO_rec(r.para if f.get("volta") else r.de)
			var para = RO_rec(r.de if f.get("volta") else r.para)
			if not de or not para: return
			for q in RO_frete(r, de, para, null if f.get("volta") else r.op.get("leva")):
				var s: Dictionary = de.slots[q[0]]
				var c := s.duplicate()
				c.n = q[1]
				s.n -= q[1] - Itens.guardar(r.slots, c)
				if not s.n: de.slots[q[0]] = null
				r.rumo = "volta" if f.get("volta") else "ida"
			if v > 0: RoSom.tom(240, 420, .1, .16 * v, "triangle")
		"entregar":
			var d = RO_rec(r.de if r.get("rumo") == "volta" else r.para)
			if not d: return
			for i in r.slots.size():
				var s = r.slots[i]
				if not s: continue
				var n := RO_meter(d, s.duplicate())
				if n: s.n = n
				else: r.slots[i] = null
			if r.slots.all(func(s): return s == null): r.rumo = null
			if v > 0: RoSom.tom(420, 240, .1, .16 * v, "triangle")
		"pescar":
			var k = _isca(r.slots)
			if not k or not Robos.NIVEL[get_(p[0], p[1], p[2])]: return
			var q := randf()
			var s: Array = Robos.RO_T(r).get("sorte", [.8, .97])
			var l := [["peixe_cru" + SUFIXO[0 if q < s[0] else 1 if q < s[1] else 2], 1]]
			if not Robos.RO_cabe(r.slots, l): return
			Itens.tirar(r.slots, k, 1)
			Robos.RO_por(r, l)
			if v > 0:
				RoSom.chiado(700, .35, .25 * v)
				RoSom.tom(520, 780, .14, .12 * v, "triangle")
		"assentar":
			if not RO_vazio(p[0], p[1], p[2]) or RO_noCaminho(p[0], p[1], p[2]) or not RO_ehTijolo(f.k): return
			for i in r.slots.size():
				if r.slots[i] and r.slots[i].k == f.k:
					r.slots[i].n -= 1
					if not r.slots[i].n: r.slots[i] = null
					Blocar.por(p[0], p[1], p[2], Itens.itens[f.k].bloco, false)
					Oficios.vizinhanca(p[0], p[1], p[2])
					if v > 0:
						RoSom.tom(200, 90, .1, .26 * v, "triangle")
						RoSom.chiado(2200, .05, .14 * v, 3)
					return
		"tosar":
			var m = r._.get("quem")
			var q = RO_felpaDe(m) if m and Lista.tem(J.mobs, m) else null
			if not q or not RO_adulto(m) or m.get("pelado", 0) > 0 or not RO_junto(r, m): return
			var a := maxi(1, q[1])
			var l := [["felpa", a + int(randf() * (q[2] - a + 1))]]
			if not Robos.RO_cabe(r.slots, l): return
			m.pelado = Robos.RO_T(r).get("pelado", 200)
			m.manso = true
			Robos.RO_por(r, l)
			if v > 0: RoSom.chiado(3000, .18, .25 * v)
		"tratar":
			var m = r._.get("quem")
			if not m or not Lista.tem(J.mobs, m) or m.get("amor", 0) > 0 or m.get("cria", 0) > 0 or not RO_adulto(m) or not f.k in COMIDA.get(m.t, []) or not Robos.RO_tem(r, f.k) or not RO_junto(r, m): return
			Itens.tirar(r.slots, f.k, 1)
			m.amor = 30.0
			m.manso = true
			Oficios.coracoes(m)
			if v > 0 and m.d.get("voz"): RoSom.tom(m.d.voz[0], m.d.voz[1], .25, .2 * v, "triangle")
		"juntar":
			var o = r._.get("quem")
			var i := Lista.acha(J.solto, o)
			if i < 0 or not RO_junto(r, o): return
			var n: int = Itens.guardar(r.slots, o.s)
			if n: o.s.n = n
			else: J.solto.remove_at(i)
			if v > 0: RoSom.tom(500, 900, .07, .14 * v)

# ---------- Semeador ----------
static var _sementes := {}
static func RO_SEMENTES() -> Dictionary:
	if _sementes.is_empty():
		for c in CULTURAS: _sementes[CULTURAS[c].semente] = c
	return _sementes
# O que a planta madura dá, sem mexer em nada. Mesma conta de colher(), sem as missões e o recado, que são de quem colhe à mão.
static func RO_colheita(x: int, y: int, z: int, c: String) -> Array:
	var C: Dictionary = CULTURAS[c]
	var adubada: bool = true if bl(x, y - 1, z).get("adubo") else false
	var pl = J.plantas.get(Robos.chaveDe(x, y, z))
	var q: int = Fazenda.qualidade((pl.p if pl else 0) + (2 if adubada else 0))
	var n: int = C.qtd[0] + int(randf() * (C.qtd[1] - C.qtd[0] + 1)) + q
	var l := [[C.fruto + SUFIXO[q], n]]
	if C.semente != C.fruto: l.append([C.semente, 1 + (1 if q == 2 else 0)])
	elif q == 2: l.append([C.fruto, 1])
	return l
# Água mais perto da estação, conferida de tempos em tempos.
static func RO_agua(r: Dictionary):
	var v: Dictionary = r._
	if Robos.t < v.get("aguaT", 0.0): return v.agua
	v.aguaT = Robos.t + 12
	v.agua = null
	var d := 15.0
	for x in range(r.e[0] - 14, r.e[0] + 15):
		for z in range(r.e[2] - 14, r.e[2] + 15):
			for y in range(r.e[1] + 3, r.e[1] - 7, -1):
				if Robos.NIVEL[J.m.pegar(x, y, z)]:
					var q := Vector2(x - r.e[0], z - r.e[2]).length()
					if q < d and not Robos.SOLIDO[J.m.pegar(x, y + 1, z)]:
						d = q
						v.agua = [x, y, z]
					break
	return v.agua
static func _semeador(r: Dictionary):
	var prontas := []
	var vazias := []
	var verdes := []
	var foge := [false]
	RO_varrer(r, 4, 4, func(x, y, z, id) -> bool:
		var b: Dictionary = Robos.blocos[id]
		if b.get("cultura"):
			if Robos.RO_foge(r, [x, y, z]): foge[0] = true
			elif b.cultura.e == 3: prontas.append([x, y, z])
			else: verdes.append([x, y, z])
			return true
		if b.get("arada") and not J.m.pegar(x, y + 1, z):
			if Robos.RO_foge(r, [x, y + 1, z]): foge[0] = true
			else: vazias.append([x, y + 1, z])
			return true
		return Robos.SOLIDO[id])
	# Numa horta grande sempre há algo maduro: a cada oito tarefas a rega passa na frente.
	var v_: Dictionary = r._
	var rega := func():
		v_.semRega = 0
		if Robos.RO_T(r).get("tanque", -1) == 0: return null
		var s = RO_perto(r, verdes.filter(func(q): return not Fazenda.molhado(q[0], q[1] - 1, q[2])))
		if not s: return null
		if r.agua > 0: return {"a": "regar", "p": s}
		var f = RO_agua(r)
		return {"a": "encher", "p": f} if f and not Robos.RO_foge(r, f) else null
	v_.semRega = v_.get("semRega", 0) + 1
	if v_.semRega > 8:
		var q = rega.call()
		if q: return q
	var p = RO_perto(r, prontas)
	if p:
		if Robos.RO_vagas(r) < 2 and not Robos.RO_cabe(r.slots, RO_colheita(p[0], p[1], p[2], bl(p[0], p[1], p[2]).cultura.c)):
			var d = Robos.RO_descarregar(r)
			return d if d else "bau_cheio"
		return {"a": "colher", "p": p}
	var v = RO_perto(r, vazias)
	var falta := false
	if v:
		var S := RO_SEMENTES()
		var quer = CULTURAS[r.op.cultura].semente if r.op.get("cultura") else null
		var tem_ = null
		if quer: tem_ = quer if Robos.RO_tem(r, quer) else null
		else:
			var mais := 0
			for k in S:
				if Robos.RO_tem(r, k) > mais:
					mais = Robos.RO_tem(r, k)
					tem_ = k
		if tem_: return {"a": "plantar", "p": v, "k": tem_}
		var b = Robos.RO_bau(r)
		var k = null
		if b != null:
			if quer: k = quer if Itens.contar(b, quer) else null
			else:
				for q in S:
					if Itens.contar(b, q):
						k = q
						break
		if k and Robos.RO_vagas(r): return {"a": "abastecer", "p": Robos.deChave(r.bau), "k": k, "n": 16}
		falta = true
	var g = rega.call()
	if g: return g
	var d = Robos.RO_descarregar(r)
	return d if d else "sem_semente" if falta else "bloqueado" if foge[0] else "esperando"
static func _colher(r: Dictionary, p: Array, v: float) -> void:
	var cu = bl(p[0], p[1], p[2]).get("cultura")
	if not cu or cu.e != 3: return
	var l := RO_colheita(p[0], p[1], p[2], cu.c)
	if not Robos.RO_cabe(r.slots, l): return
	var solo := get_(p[0], p[1] - 1, p[2])
	var k := Robos.chaveDe(p[0], p[1], p[2])
	if Robos.blocos[solo].get("adubo"): Blocar.por(p[0], p[1] - 1, p[2], Fazenda.terraDe(Fazenda.molhado(p[0], p[1] - 1, p[2]), false), false)
	Blocar.por(p[0], p[1], p[2], 0, false)
	J.plantas.erase(k)
	J.cresce.erase(k)
	Robos.RO_por(r, l)
	RO_lascas(p, Vector3(.9, .75, .3), 6)
	if v > 0: RoSom.chiado(3200, .16, .3 * v)

# ---------- Lenhador ----------
# As árvores do Véu são reconhecidas pelos campos do bloco: arvore e tronco juntos.
static func RO_veu(id: int) -> String:
	var b: Dictionary = Robos.blocos[id]
	return b.arvore if b.get("arvore") and b.get("tronco") else ""
# Árvore que pode ser cortada a partir da base do tronco: natural ou plantada por robô. A que o jogador pôs ou plantou fica de pé.
static func RO_arvore(x: int, y: int, z: int):
	var id := get_(x, y, z)
	var veu := RO_veu(id)
	var k := Robos.chaveDe(x, y, z)
	if veu:
		if not Itens.itens.has("muda_" + veu) or Construir.posto(x, y, z) and not Robos.mudas.has(k): return null # o Lume-gigante não tem muda: fica de pé
		return {"troncos": Construir.arvoreDoVeu(x, y, z), "folhas": [], "id": id, "veu": veu, "muda": "muda_" + veu}
	if Robos.mudas.has(k):
		var troncos := [0, 1, 2, 3].map(func(h): return [x, y + h, z])
		var folhas := []
		if not troncos.all(func(q): return get_(q[0], q[1], q[2]) == Robos.B.tronco_mar): return null
		for a in range(-2, 3):
			for b in range(-2, 3):
				for h in range(2, 5):
					if absi(a) + absi(b) + absi(h - 3) <= 3 and get_(x + a, y + h, z + b) in [Robos.B.folha_mar, Robos.B.folha_fruta]: folhas.append([x + a, y + h, z + b])
		return {"troncos": troncos, "folhas": folhas, "id": id, "muda": "muda_fruta"} # no desenho de brotarArvore
	var a = Construir.acharArvore(x, y, z, id)
	if not a or a.troncos.size() < 3: return null # acharArvore já ignora tronco posto à mão
	return {"troncos": a.troncos, "folhas": a.folhas, "id": id, "muda": "muda_fruta"}
# O que a árvore solta além da madeira.
static func RO_solta(a: Dictionary) -> Array:
	var l: Array
	if a.get("veu"): l = Construir.presentesDe(a.veu)
	else: l = [["graveto", .1], ["bagas", .05], ["muda_fruta", .025]].map(func(q): return [q[0], a.folhas.reduce(func(n, _f): return n + (1 if randf() < q[1] else 0), 0)])
	return l.filter(func(q): return q[1] > 0)
# Solo de verdade: o que se cava com a pá, menos canteiro.
static func RO_solo(id: int) -> bool:
	var b: Dictionary = Robos.blocos[id]
	return b.get("ferr") == "pa" and Robos.OP[id] and not b.get("arada")
static func RO_vazio(x: int, y: int, z: int) -> bool:
	var id := get_(x, y, z)
	if not id: return true
	var b: Dictionary = Robos.blocos[id]
	return true if b.get("troca") and not Robos.NIVEL[id] and not (Itens.itens.has(b.k) and Construir.posto(x, y, z)) else false # mato vale como vazio; musgo-lume posto pelo jogador, não
static func RO_podePlantar(x: int, y: int, z: int) -> bool: return RO_vazio(x, y, z) and RO_solo(get_(x, y - 1, z))
static func RO_ehMuda(k: String) -> bool:
	if k == "muda_fruta": return true
	var it = Itens.itens.get(k)
	return true if it and it.get("bloco") and Robos.blocos[it.bloco].get("muda") else false
# A madeira do corte. Com a chave ligada, o Serrador entrega em tábuas, na conta exata da receita de sempre.
static func RO_madeira(r: Dictionary, a: Dictionary) -> Array:
	var k: String = Robos.blocos[a.id].drop
	var n: int = a.troncos.size()
	if Robos.RO_T(r).get("serra") and r.op.get("tabua"):
		for q in Dados.ler("receitas"):
			if q.k == "tabua" and q.usa.has(k): return [["tabua", n / int(q.usa[k]) * int(q.n)]]
	return [[k, n]]
static func _lenhador(r: Dictionary):
	var v: Dictionary = r._
	var bases := []
	var foge := [false]
	if not v.has("nao"): v.nao = {}
	if r.falta.size(): # sempre replanta, em qualquer modo: decisão de Hualter, 23/12
		# Cada toco guarda a espécie dele: [x, y, z, muda]. Vale o mais perto que já tem muda, na bagagem ou no baú.
		r.falta = r.falta.filter(func(p): return RO_podePlantar(p[0], p[1], p[2]))
		var l: Array = r.falta.filter(func(p): return not Robos.RO_foge(r, p.slice(0, 3)))
		var p = RO_perto(r, l.filter(func(q): return Robos.RO_tem(r, q[3])))
		if p: return {"a": "mudar", "p": p.slice(0, 3), "k": p[3]}
		var b = Robos.RO_bau(r)
		if b != null and Robos.RO_vagas(r):
			for q in l:
				if Itens.contar(b, q[3]): return {"a": "abastecer", "p": Robos.deChave(r.bau), "k": q[3], "n": 4}
	RO_varrer(r, 6, 6, func(x, y, z, id) -> bool:
		if not RO_veu(id) and (not FOLHAS_DE.has(str(Construir.madeiraDe(id))) or FOLHAS_DE.has(str(Construir.madeiraDe(J.m.pegar(x, y - 1, z))))): return false
		var p := [x, y, z]
		if v.nao.get(str(p), 0.0) > Robos.t: return true
		if Robos.RO_foge(r, p): foge[0] = true
		else: bases.append(p)
		return true)
	while bases.size():
		var p = RO_perto(r, bases)
		var a = RO_arvore(p[0], p[1], p[2])
		bases.erase(p)
		if not a:
			v.nao[str(p)] = Robos.t + 30
			continue
		var cabe := RO_madeira(r, a) + [["graveto", 6], ["bagas", 3], [a.muda, 3]] + ([["muda_fruta", 1], ["tronco_mar_musgo", 1], ["tronco_rubro_musgo", 1]] if a.get("veu") else [])
		if not Robos.RO_cabe(r.slots, cabe):
			var d = Robos.RO_descarregar(r)
			return d if d else "bau_cheio"
		var f := {"a": "cortar", "p": p, "dur": 2 + a.troncos.size() * .9, "gasto": 2 + a.troncos.size() * .5}
		if a.get("veu") == "bulbeira": f.folga = 1.3 # o tronco da Bulbeira passa do bloco: ele corta pela quina
		return f
	var d = Robos.RO_descarregar(r)
	return d if d else "sem_muda" if r.falta.size() else "bloqueado" if foge[0] else "esperando"
static func _cortar(r: Dictionary, p: Array, v: float) -> void:
	var a = RO_arvore(p[0], p[1], p[2])
	if not a: return
	var l := RO_madeira(r, a) + RO_solta(a)
	var perto: bool = (r.p - J.j.p).length() < 48
	if not Robos.RO_cabe(r.slots, l): return
	var base: int = a.troncos.map(func(q): return q[1]).min()
	if a.get("veu") and perto: # sai inteira, com a cena da queda: o caule que sobrasse seria uma parede invisível
		Construir.tombarDoVeu(a.troncos, r.p, 0)
		if v > 0: RoSom.tom(90, 45, 1.1, .3 * v, "sawtooth")
	else:
		var chaves := {}
		var pecas := []
		for q in a.troncos + a.folhas:
			pecas.append([q[0] - p[0], q[1] - base, q[2] - p[2], get_(q[0], q[1], q[2])])
			Blocar.por(q[0], q[1], q[2], 0, false)
			for u in [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]: chaves[chave((q[0] + u[0]) >> 4, (q[2] + u[1]) >> 4)] = true
		if not a.get("veu") and perto: # só a cena da queda: a madeira já está com o robô
			Construir.remalhar(chaves.keys())
			var dx: float = p[0] + .5 - r.p.x
			var dz: float = p[2] + .5 - r.p.z
			J.quedas.append({"o": Vector3(p[0] + .5, base, p[2] + .5), "dir": [signf(dx) if dx else 1.0, 0] if absf(dx) > absf(dz) else [0, signf(dz) if dz else 1.0], "pecas": pecas, "t": 0.0, "madeira": 0, "tronco": Construir.madeiraDe(a.id), "folhas": 0})
			if v > 0: RoSom.tom(90, 45, 1.1, .3 * v, "sawtooth")
	Robos.RO_por(r, l)
	if r.falta.size() < 40: r.falta.append([p[0], base, p[2], a.muda])
	r._.pensa = 1.7 # espera a árvore cair antes de mexer no toco

# ---------- Sentinela ----------
static func _sentinela(r: Dictionary, dt: float, doca: bool) -> bool:
	var T := Robos.RO_T(r)
	var v: Dictionary = r._
	var j = Robos.RO_dono(r)
	v.dor = maxf(0, v.get("dor", 0.0) - dt)
	r.dor = v.dor
	if v.get("salto"):
		Robos.RO_pular(r, dt)
		return true
	if r.bat <= 0 and not doca: return false # sem força ela para onde está, como os outros
	if doca and r.vida < T.vida:
		var q: float = minf(minf(dt * .5, T.vida - r.vida), r.bat)
		r.vida += q
		r.bat -= q * .6
		v.caida = r.vida < T.vida * .7
	if v.get("caida") and doca:
		r.tarefa = null
		if r.bat >= Robos.RO_reserva(r):
			Robos.RO_estado(r, "reparando")
			return true
		v.recarga = true
		return false
	if v.get("recarga") or not r.lig: return not doca and RO_recuar(r, dt)
	if r.bat < 12 and not (doca and r.bat > 90):
		v.recarga = true
		return not doca and RO_recuar(r, dt)
	r.bat = maxf(0, r.bat - dt * (0.0 if doca else .04))
	r.tarefa = null
	var guarda: bool = r.op.modo == "guardar"
	var centro: Vector3 = Robos.RO_doca(r) if guarda else j.p
	if not guarda and (r.p - j.p).length() > 60:
		if not doca: return RO_recuar(r, dt)
		Robos.RO_estado(r, "esperando")
		return true
	v.olhaT = v.get("olhaT", 0.0) - dt
	if v.olhaT <= 0:
		v.olhaT = .35
		v.mob = RO_hostil(r, centro)
	var m = v.get("mob")
	if m and (not Lista.tem(J.mobs, m) or (m.p - centro).length() > T.vista + 3):
		m = null
		v.mob = null
	RO_apanhar(r)
	if r.vida <= 0: return true
	v.tiroT = v.get("tiroT", 0.0) - dt
	if m:
		var d: float = (m.p - r.p).length()
		Robos.RO_estado(r, "lutando")
		if d < T.tiro and RO_linha(r, m):
			r.anda = 0.0
			v.rota = null
			Robos.RO_virar(r, m.p.x, m.p.z, dt)
			if v.tiroT <= 0:
				v.tiroT = T.ritmo
				r.bat = maxf(0, r.bat - .8)
				v.coice = 1
				Robos.tiros.append({"r": r, "m": m, "de": r.p + Vector3(0, .62, 0), "t": 0.0})
				var q := Robos.RO_som(r.p)
				if q > 0:
					RoSom.tom(980, 320, .12, .2 * q, "square")
					RoSom.chiado(2600, .06, .14 * q)
			return true
		RO_seguir(r, m.p, T.tiro - 2.5, dt, true)
		return true
	Robos.RO_estado(r, "guarda" if guarda else "seguindo")
	if guarda:
		if doca: r.anda = 0.0
		else: RO_seguir(r, Robos.RO_doca(r), 0, dt)
		return true
	var q := RO_aoLado(r, j)
	RO_seguir(r, q[0], q[1], dt)
	return true
# Hostil mais perto de quem ela protege. Chefe só quando não há outro: ela ajuda, não segura a luta.
static func RO_hostil(r: Dictionary, c: Vector3):
	if J.criativo: return null
	var m = null
	var d: float = Robos.RO_T(r).vista
	for o in J.mobs:
		if not o.d.get("mau") or o.get("oculto"): continue # camuflada: ela não denuncia
		var q: float = (o.p - c).length() + (6 if o.d.get("chefe") else 0)
		if q < d:
			d = q
			m = o
	return m
static func RO_linha(r: Dictionary, m: Dictionary) -> bool:
	var o: Vector3 = r.p + Vector3(0, .6, 0)
	var q: Vector3 = m.p + Vector3(0, m.h * .5, 0) - o
	var n := q.length() if q.length() else 1.0
	return not Jogador_.mirar(o, q / n, n - .3)
# Tiro que acerta: metade do XP se for o golpe final, e quase nada contra chefe.
static func RO_acertar(r: Dictionary, m: Dictionary) -> void:
	if not Lista.tem(J.mobs, m): return
	var d := RO_DANO * (.4 if m.d.get("chefe") else 1.0)
	var a := atan2(m.p.x - r.p.x, m.p.z - r.p.z)
	if m.vida - d <= 0:
		m.d = m.d.duplicate()
		m.d.xp = floori(m.d.get("xp", 0) / 2.0)
	Vida.ferirMob(m, d, sin(a) * 2, cos(a) * 2)
static func RO_tiros(dt: float) -> void:
	if Robos.tiros.is_empty(): return
	Robos.tiros = Robos.tiros.filter(func(s):
		s.t += dt / .16
		if s.t < 1: return true
		if Lista.tem(Robos.lista, s.r): RO_acertar(s.r, s.m)
		RO_lascas([s.m.p.x - .5, s.m.p.y + .2, s.m.p.z - .5], Vector3(.4, 1.6, 2.6), 4, {"brilho": 1.2, "vida": .3})
		return false)
# Hostis só procuram o jogador: quem encosta nela, ou acerta nela um estilhaço, a machuca. O golpe gasto nela não vai no dono, menos o do chefe.
static func RO_apanhar(r: Dictionary) -> void:
	for m in J.mobs:
		if m.d.get("mau") and m.d.get("dano") and m.get("espera", 0) <= 0 and Vector2(m.p.x - r.p.x, m.p.z - r.p.z).length() < m.l + .8 and absf(m.p.y - r.p.y) < 1.6:
			if m.d.get("chefe"):
				if r._.get("chefeT", 0.0) > Robos.t: continue
				r._.chefeT = Robos.t + 1.2
			else: m.espera = 1.0
			m.bote = 1.0
			RO_ferir(r, m.d.dano)
	for p in J.proj:
		if not p.get("meu") and (p.p - r.p - Vector3(0, .4, 0)).length() < .65:
			p.vida = 0
			RO_ferir(r, p.dano)
static func RO_ferir(r: Dictionary, d: float) -> void:
	var v: Dictionary = r._
	if v.get("dor", 0.0) > .25 or v.get("salto"): return
	r.vida -= d
	v.dor = .45
	var q := Robos.RO_som(r.p)
	if q > 0:
		RoSom.chiado(1800, .14, .35 * q, 3)
		RoSom.tom(300, 160, .14, .22 * q, "square")
	RO_lascas([r.p.x - .5, r.p.y, r.p.z - .5], Vector3(2.2, 1.4, .4), 6, {"brilho": 1})
	if r.vida > 0: return
	r.vida = 0
	for i in 14: Ar.part(r.p.x + sorte(-.3, .3), r.p.y + sorte(0, .7), r.p.z + sorte(-.3, .3), Vector3(.35, .36, .42), {"v": Vector3(sorte(-.6, .6), sorte(.6, 1.6), sorte(-.6, .6)), "g": 0, "vida": 1.3, "tam": .2})
	v.caida = true
	v.mob = null
	r.p = Robos.RO_doca(r)
	v.rota = null
	r.anda = 0.0
	Robos.RO_estado(r, "reparando")
	Tela_.recado("A Sentinela caiu e voltou para a estação")
static func RO_recuar(r: Dictionary, dt: float) -> bool:
	var v: Dictionary = r._
	Robos.RO_estado(r, "voltando" if r.lig else "desligado")
	if not v.get("aRota") or v.get("rk") != "casa":
		v.rk = "casa"
		v.i = 0
		v.aRota = true
		v.rota = null
		v.busca = [Robos.Busca.new(r, r.e, func(x, y, z): return x == r.e[0] and y == r.e[1] and z == r.e[2])] if Robos.RO_chunk(r.e[0], r.e[2]) and Robos.RO_dist(r.p.x, r.p.y, r.p.z, r.e) < 20 else []
	if v.rota == null and v.busca != null:
		r.anda = 0.0
		if Robos.RO_buscar(r, dt) == 0: return true
	if v.rota == null:
		v.aRota = false
		v.rk = null
		Robos.RO_saltar(r, Robos.RO_doca(r))
		return true
	if Robos.RO_andar(r, dt):
		v.aRota = false
		v.rk = null
	return true
# Chega perto de um ponto que se move. longe: até onde basta chegar. Enquanto procura o caminho novo, segue pelo antigo.
static func RO_seguir(r: Dictionary, p: Vector3, longe: float, dt: float, luta := false) -> void:
	var v: Dictionary = r._
	var d: float = (p - r.p).length()
	if v.get("rk") != "segue":
		v.rk = "segue"
		v.rota = null
		v.busca = null
	if d <= maxf(longe, .15) or not luta and longe and d < longe + 1.4 and v.rota == null:
		v.rota = null
		v.busca = null
		r.anda = 0.0
		if d < longe: Robos.RO_virar(r, p.x, p.z, dt * .4)
		return
	if v.busca == null and (v.rota == null or (p - v.ate).length() > 1.8) and v.get("rotaT", 0.0) < Robos.t:
		v.rotaT = Robos.t + .5
		v.ate = p
		var a := [floori(p.x), floori(p.y + .1), floori(p.z)]
		v.busca = []
		if d < 16: v.busca = [Robos.Busca.new(r, a, func(x, y, z): return Robos.RO_dist(x, y, z, a) <= longe and (x != a[0] or z != a[2])) if longe else Robos.Busca.new(r, a, func(x, y, z): return x == a[0] and y == a[1] and z == a[2])]
	if v.busca != null:
		var deu := Robos.RO_buscar(r, dt)
		if deu < 0:
			v.rota = null
			if not luta:
				v.semCaminho = v.get("semCaminho", 0) + 1
				if d > 5 and v.semCaminho > 1:
					var q = RO_pouso(p)
					if q != null:
						v.semCaminho = 0
						return Robos.RO_saltar(r, q)
		elif deu > 0:
			v.semCaminho = 0
			while v.i < v.rota.size() - 1 and (v.rota[v.i] - r.p).length() > (v.rota[v.i + 1] - r.p).length(): v.i += 1 # andou enquanto procurava: não volta atrás
	if v.rota != null: Robos.RO_andar(r, dt, Robos.RO_TIPOS[r.t].vel * (1.45 if d > 3.5 else 1.0))
	else: r.anda = 0.0
# Lugar ao lado do dono, pelo rumo em que ele anda: [ponto, até onde basta].
static func RO_aoLado(r: Dictionary, j) -> Array:
	var v: Dictionary = r._
	var n := _rumo(v, j)
	if not v.get("rumo"): return [j.p, 2.4]
	var vai := 2.0 if n > 1 else .4 # com o dono andando, mira adiante para não ficar para trás
	var lado: int = v.get("lado", 1)
	for s in [lado, -lado]:
		var q := Vector3(j.p.x - v.rumo[1] * s * 1.7 + v.rumo[0] * vai, j.p.y, j.p.z + v.rumo[0] * s * 1.7 + v.rumo[1] * vai)
		var c := [floori(q.x), floori(q.y + .1), floori(q.z)]
		if Robos.RO_livre(r, c[0], c[1], c[2]) and Robos.RO_pisa(c[0], c[1], c[2]):
			v.lado = s
			return [q, 0.0]
	return [j.p, 2.4]
static func _rumo(v: Dictionary, j) -> float:
	var w = j.get("v")
	var n := Vector2(w.x, w.z).length() if w != null else 0.0
	if n > 1: v.rumo = [w.x / n, w.z / n]
	return n
# Chão livre perto de um ponto, para pousar o pulo.
static func RO_pouso(p: Vector3):
	var c := Robos.piso(p)
	for R in [2, 3, 4]:
		for a in 8:
			for dy in [0, 1, -1, 2, -2]:
				var x: int = c[0] + floori(cos(a * .785) * R + .5)
				var z: int = c[2] + floori(sin(a * .785) * R + .5)
				var y: int = c[1] + dy
				var id := get_(x, y, z)
				if not Robos.SOLIDO[id] and not Robos.NIVEL[id] and not Robos.LAVA[id] and not Robos.SOLIDO[get_(x, y + 1, z)] and Robos.RO_pisa(x, y, z): return Vector3(x + .5, y - 1 + Robos.RO_topo(x, y - 1, z), z + .5)
	return null

# ---------- Escavador ----------
static var _natural := {}
static func RO_natural(id: int) -> bool:
	if not _natural.has(id):
		var k: String = Robos.blocos[id].k
		_natural[id] = RO_solo(id) or k == "gelo" or ["rocha", "basalto", "v_", "escoria", "musgo_toxico"].any(func(q): return k.begins_with(q))
	return _natural[id]
static func RO_ehVeio(id: int) -> bool: return Robos.blocos[id].k.begins_with("v_")
static func RO_cavavel(r: Dictionary, x: int, y: int, z: int) -> bool:
	var id := get_(x, y, z)
	if not id or y < 3: return false
	var b: Dictionary = Robos.blocos[id]
	if not RO_natural(id) or not (_dureza(b) < 90) or b.get("nivel", 0) > RO_NIVEL or Construir.posto(x, y, z): return false
	if absi(x - r.e[0]) < 2 and absi(z - r.e[2]) < 2: return false # o chão da própria estação
	var cima := get_(x, y + 1, z)
	if cima and (Robos.blocos[cima].get("arvore") or Robos.SOLIDO[cima] and not RO_natural(cima) or Construir.posto(x, y + 1, z)): return false # sustenta árvore, trilho, cristal ou construção
	var baixo := bl(x, y - 1, z)
	if baixo.get("arvore") and not baixo.get("tronco"): return false # cristal pendurado no teto
	for c in Robos.CAMA: # segura uma tocha de parede
		var d = bl(x - c[0], y, z - c[1]).get("tocha")
		if d != null and Robos.CAMA[d][0] == c[0] and Robos.CAMA[d][1] == c[1]: return false
	for d in Robos.DIR: # parede de água ou lava fica de pé
		var q := get_(x + d[0], y + d[1], z + d[2])
		if Robos.NIVEL[q] or Robos.LAVA[q]: return false
	return not _arena(x, y, z)
static func _dureza(b: Dictionary) -> float:
	var d = b.get("dureza", 0)
	return INF if d is String or d == null else float(d)
static func _arena(x: int, y: int, z: int) -> bool:
	if not _classe.has("Chefes"):
		_classe.Chefes = null
		for c in ProjectSettings.get_global_class_list():
			if c["class"] == "Chefes": _classe.Chefes = load(c.path)
	var C = _classe.Chefes
	return true if C and C.has_method("CH_arenaEm") and C.call("CH_arenaEm", x, y, z) else false
static var _classe := {}
# Beirada da área em ordem, começando pelo canto mais perto da estação.
static func RO_beira(r: Dictionary) -> Array:
	var a: Dictionary = r.area
	var k := str(a)
	var v: Dictionary = r._
	if v.get("beiraK") == k: return v.beira
	var l := []
	for x in range(a.x0, a.x1 + 1): l.append([x, a.z0])
	for z in range(a.z0 + 1, a.z1 + 1): l.append([a.x1, z])
	for x in range(a.x1 - 1, a.x0 - 1, -1): l.append([x, a.z1])
	for z in range(a.z1 - 1, a.z0, -1): l.append([a.x0, z])
	var m := 0
	var d := 1e9
	for i in l.size():
		var q := Vector2(l[i][0] - r.e[0], l[i][1] - r.e[2]).length()
		if q < d:
			d = q
			m = i
	v.beiraK = k
	v.beira = l.slice(m) + l.slice(0, m)
	return v.beira
static func RO_degrau(r: Dictionary, x: int, z: int, n: int) -> bool:
	if n < 0: return false
	var l := RO_beira(r)
	var q: Array = l[n % l.size()]
	return q[0] == x and q[1] == z
# O que o bloco rende. A Peneira só guarda minério: a pedra se perde.
static func RO_rende(r: Dictionary, id: int) -> Array:
	var k = Robos.blocos[id].get("drop")
	return [] if not k or Robos.RO_T(r).get("peneira") and not RO_ehVeio(id) else [[k, 1]]
static func _escavador(r: Dictionary):
	var a: Dictionary = r.area
	var fundo := int(r.op.fundo)
	var foge := false
	for n in range(r.camada if r.get("camada") != null else -3, fundo):
		var y: int = a.y - 1 - n
		var l := []
		if y < 3: break
		for x in range(a.x0, a.x1 + 1):
			for z in range(a.z0, a.z1 + 1):
				if not RO_degrau(r, x, z, n) and RO_cavavel(r, x, y, z):
					if Robos.RO_foge(r, [x, y, z]): foge = true
					else: l.append([x, y, z])
		var p = RO_perto(r, l)
		if not p: continue
		r.camada = n
		var id := get_(p[0], p[1], p[2])
		if not Robos.RO_cabe(r.slots, RO_rende(r, id)):
			var d = Robos.RO_descarregar(r)
			return d if d else "bau_cheio"
		var q := _dureza(Robos.blocos[id])
		return {"a": "minerar", "p": p, "dur": .6 + q * 1.1, "gasto": .4 + q * .3}
	var d = Robos.RO_descarregar(r)
	return d if d else "bloqueado" if foge else "pronto"

# ---------- Carregador ----------
# Um recipiente de verdade, conferido pelo bloco: { tipo, slots, c, nome }. Vale para baú, processador, fogueira, fabricador e gerador.
static func RO_rec(k):
	if not k: return null
	var e := Robos.deChave(k)
	var id := get_(e[0], e[1], e[2])
	var b: Dictionary = Robos.blocos[id]
	var c = J.cont.get(k)
	if not c or not c.get("slots"): return null
	var nome: String = Robos.blocos[Robos.B[b.vira.k]].n if b.get("vira") else b.n
	if c.get("t") == "bau": return {"tipo": "bau", "slots": c.slots, "c": c, "nome": nome} if Robos.ehBauK(b.k) else null
	if b.get("gerador"): return {"tipo": "ger", "slots": c.slots, "c": c, "nome": nome, "item": Itens.GERADOR[b.gerador].get("item")}
	return {"tipo": "forno", "slots": c.slots, "c": c, "nome": nome} if c.get("t") == "forno" and (Base.ehProcessador(b.k) or Robos.ehFogo(id) or b.k == "fabricador") else null
# Põe o que couber e devolve o que sobrou. Cada coisa no lugar dela: material na entrada, combustível no fogo.
static func RO_meter(q: Dictionary, s: Dictionary) -> int:
	if q.tipo == "bau": return Itens.guardar(q.slots, s)
	if q.tipo == "ger": return Itens.guardar(q.slots, s, 0, 1) if s.k == q.item else s.n
	var n: int = s.n
	if Itens.aceitaForno(q.c, s.k):
		for i in [0, 3] if q.c.get("mk2") else [0]:
			if n and (not q.slots[i] or q.slots[i].k == s.k):
				var c := s.duplicate()
				c.n = n
				n = Itens.guardar(q.slots, c, i, i + 1)
	elif Itens.QUEIMA.get(s.k): n = Itens.guardar(q.slots, s, 1, 2)
	return n
static func RO_saidas(q: Dictionary) -> Array: return range(q.slots.size()) if q.tipo == "bau" else [2, 4].filter(func(i): return i < q.slots.size()) if q.tipo == "forno" else []
static func RO_copia(q: Dictionary) -> Dictionary:
	var c := q.duplicate()
	c.slots = q.slots.map(func(s): return s.duplicate() if s else null)
	return c
static func _com(s: Dictionary, n: int) -> Dictionary:
	var c := s.duplicate()
	c.n = n
	return c
# O que dá para levar de um para o outro agora: [posição, quantidade], já contando o espaço do destino e o do robô.
static func RO_frete(r: Dictionary, de: Dictionary, para: Dictionary, leva = null) -> Array:
	var d := RO_copia(para)
	var meu: Array = r.slots.map(func(s): return s.duplicate() if s else null)
	var l := []
	for i in RO_saidas(de):
		var s = de.slots[i]
		if not s or leva and leva.size() and not s.k in leva: continue
		var n: int = s.n - RO_meter(RO_copia(d), s.duplicate())
		if n > 0: n -= Itens.guardar(meu.map(func(q): return q.duplicate() if q else null), _com(s, n))
		if n > 0:
			RO_meter(d, _com(s, n))
			Itens.guardar(meu, _com(s, n))
			l.append([i, n])
	return l
static func RO_marcarRec(r: Dictionary, a: Dictionary, qual: String) -> String:
	var b: Dictionary = Robos.blocos[a.id]
	var p := Robos.inteiro(b, a)
	var k := Robos.chaveDe(p[0], p[1], p[2])
	if Robos.RO_dist(p[0], p[1], p[2], r.e) > Robos.RO_ALCANCE + 8:
		Tela_.recado("Está longe demais da estação")
		return ""
	if qual == "de" and b.get("gerador"):
		Tela_.recado("Do gerador não sai item")
		return ""
	if not J.cont.has(k):
		if Robos.ehBauK(b.k): J.cont[k] = {"t": "bau", "slots": Robos.baunovo(b, p)}
		elif b.get("gerador"): Jogador_.geradorEm(k)
		elif Base.ehProcessador(b.k) or Robos.ehFogo(a.id):
			var mk2: bool = b.k.begins_with("refinador")
			var slots := []
			slots.resize(5 if mk2 else 3)
			var c := {"t": "forno", "slots": slots, "fogo": 0, "total": 0, "prog": 0, "xp": 0}
			if Robos.ehFogo(a.id): c.fogueira = true
			if mk2: c.merge({"mk2": true, "prog2": 0})
			J.cont[k] = c
	if not RO_rec(k):
		Tela_.recado("Abra a refinaria do fabricador uma vez antes" if b.k == "fabricador" else "Isso não guarda itens")
		return ""
	if r["para" if qual == "de" else "de"] == k:
		Tela_.recado("Origem e destino precisam ser diferentes")
		return ""
	r[qual] = k
	r._.evita.clear()
	if qual == "de": r.op.leva = []
	return "Origem escolhida" if qual == "de" else "Destino escolhido"
static func _carregador(r: Dictionary):
	var de = RO_rec(r.de)
	var para = RO_rec(r.para)
	if not de: return "sem_origem"
	if not para: return "sem_destino"
	var pd := Robos.deChave(r.de)
	var pp := Robos.deChave(r.para)
	if r.slots.any(func(s): return s != null):
		var volta: bool = r.get("rumo") == "volta"
		var d := RO_copia(de if volta else para)
		return {"a": "entregar", "p": pd if volta else pp} if r.slots.any(func(s): return s and RO_meter(d, s.duplicate()) < s.n) else "destino_cheio"
	# Ida e volta: o que ficou pronto no processador volta para a origem, quando junta um tanto ou quando ele para.
	if r.op.get("volta") and para.tipo == "forno" and de.tipo == "bau":
		var n: int = RO_frete(r, para, de).reduce(func(s, q): return s + q[1], 0)
		if n >= 8 or n and not para.c.get("fogo", 0) > 0: return {"a": "pegar", "p": pp, "volta": 1}
	return {"a": "pegar", "p": pd} if RO_frete(r, de, para, r.op.get("leva")).size() else "esperando"

# ---------- Explorador ----------
static func RO_subsolo(x: int, y: int, z: int) -> bool: return y < J.g.coluna(x, z).h - 3
static func _explorador(r: Dictionary, dt: float, doca: bool) -> bool:
	var T := Robos.RO_T(r)
	var v: Dictionary = r._
	var j = Robos.RO_dono(r)
	v.eco = maxf(0, v.get("eco", 0.0) - dt)
	if v.get("salto"):
		Robos.RO_pular(r, dt)
		return true
	if r.bat <= 0 and not doca: return false
	if v.get("recarga") or not r.lig: return not doca and RO_recuar(r, dt)
	if r.bat < 12 and not (doca and r.bat > 90):
		v.recarga = true
		return not doca and RO_recuar(r, dt)
	if r.op.modo != "seguir" or (r.p - j.p).length() > 60:
		if not doca: return RO_recuar(r, dt)
		r.anda = 0.0
		Robos.RO_estado(r, "esperando")
		return true
	r.bat = maxf(0, r.bat - dt * (.13 if r.op.get("luz") else .07) * T.get("gasta", 1))
	r.tarefa = null
	Robos.RO_estado(r, "seguindo")
	RO_seguir(r, RO_ombro(r, j), 0, dt)
	v.ecoT = v.get("ecoT", 2.0) - dt
	if v.ecoT <= 0:
		v.ecoT = 7.0
		RO_sondar(r)
	if r.op.get("poe"): RO_deixarLuz(r)
	return true
# Voa por cima do ombro do dono; em túnel baixo, vem por onde couber.
static func RO_ombro(r: Dictionary, j) -> Vector3:
	var v: Dictionary = r._
	var n := _rumo(v, j)
	var w: Array = v.rumo if v.get("rumo") else [0.0, -1.0]
	var vai := 1.4 if n > 1 else .5
	for q in [[1.1, vai, 1.5], [-1.1, vai, 1.5], [.9, -1, 1.2], [0, -1.4, 1.1], [0, 1.6, 1], [1.1, 0, .2], [-1.1, 0, .2]]:
		var p := Vector3(j.p.x - w[1] * q[0] + w[0] * q[1], j.p.y + q[2], j.p.z + w[0] * q[0] + w[1] * q[1])
		if not get_(floori(p.x), floori(p.y), floori(p.z)): return p
	return r.p
# Sonar: até três veios perto, só no subsolo. O adamante não aparece: esse se acha no olho.
static func RO_sondar(r: Dictionary) -> void:
	var c := Robos.piso(r.p)
	var l := []
	var S: int = Robos.RO_T(r).get("sonar", RO_SONAR)
	r._.ecos = []
	if not S or not RO_subsolo(c[0], c[1], c[2]): return
	for x in range(-S, S + 1):
		for y in range(-S, S + 1):
			for z in range(-S, S + 1):
				var d := sqrt(x * x + y * y + z * z)
				if d > S: continue
				var id: int = J.m.pegar(c[0] + x, c[1] + y, c[2] + z)
				if id and RO_ehVeio(id) and Robos.blocos[id].get("nivel", 0) <= RO_NIVEL and (not r.op.get("veio") or Robos.blocos[id].k == r.op.veio): l.append([d, c[0] + x, c[1] + y, c[2] + z, id, l.size()])
	l.sort_custom(func(a, b): return a[0] < b[0] or a[0] == b[0] and a[5] < b[5])
	for q in l:
		if r._.ecos.size() < 3 and r._.ecos.all(func(e): return Robos.RO_dist(e.p[0], e.p[1], e.p[2], [q[1], q[2], q[3]]) > 2): r._.ecos.append({"p": [q[1], q[2], q[3]], "id": q[4], "ate": Robos.t + 6})
	if r._.ecos.size():
		r._.eco = 1.4
		var v := Robos.RO_som(r.p)
		if v > 0:
			RoSom.tom(1500, 1480, .12, .13 * v)
			RoSom.tom(2200, 2180, .16, .1 * v, "sine", .16)
# Lanterna de verdade, da bagagem dele: só no subsolo escuro e em chão firme.
static func RO_deixarLuz(r: Dictionary) -> void:
	var v: Dictionary = r._
	if v.get("luzT", 0.0) > Robos.t or not Robos.RO_tem(r, "lanterna"): return
	v.luzT = Robos.t + 1.5
	var c := Robos.piso(r.p)
	var y: int = c[1]
	for i in 4:
		if Robos.SOLIDO[get_(c[0], y - 1, c[2])]: break
		y -= 1
	if not RO_subsolo(c[0], y, c[2]) or get_(c[0], y, c[2]) or not Robos.OP[get_(c[0], y - 1, c[2])] or J.m.luz(c[0], y, c[2], 1) > 2 or J.m.luz(c[0], y, c[2], 0) > 3: return
	Itens.tirar(r.slots, "lanterna", 1)
	Blocar.por(c[0], y, c[2], Robos.B.lanterna, false)
	var q := Robos.RO_som(r.p)
	if q > 0: RoSom.tom(520, 760, .12, .16 * q, "triangle")

# ---------- Pescador ----------
static func _isca(slots: Array):
	for k in RO_ISCAS:
		if Itens.contar(slots, k): return k
	return null
static func _pescador(r: Dictionary):
	if not Robos.RO_cabe(r.slots, [["peixe_cru", 1], ["peixe_cru_boa", 1], ["peixe_cru_perfeita", 1]]):
		var d = Robos.RO_descarregar(r)
		return d if d else "bau_cheio"
	var a: Dictionary = r.area
	var l := []
	var foge := false
	for x in range(a.x0, a.x1 + 1):
		for z in range(a.z0, a.z1 + 1):
			for y in range(a.y + 3, a.y - 6, -1):
				var id := get_(x, y, z)
				if not id: continue
				if Robos.NIVEL[id] and Robos.NIVEL[get_(x, y - 1, z)] and not get_(x, y + 1, z):
					if Robos.RO_foge(r, [x, y, z]): foge = true
					else: l.append([x, y, z])
				break
	if l.is_empty():
		var d = Robos.RO_descarregar(r)
		return d if d else "bloqueado" if foge else "sem_agua"
	if not _isca(r.slots):
		var b = Robos.RO_bau(r)
		var k = _isca(b) if b != null else null
		if k and Robos.RO_vagas(r): return {"a": "abastecer", "p": Robos.deChave(r.bau), "k": k, "n": 16}
		var d = Robos.RO_descarregar(r)
		return d if d else "sem_material"
	if r.slots.reduce(func(n, s): return n + (s.n if s and Robos.baseDe(s.k) == "peixe_cru" else 0), 0) >= 12:
		var q = Robos.RO_descarregar(r)
		if q is Dictionary: return q
	return {"a": "pescar", "p": pega(l), "dur": sorte(20, 36) * (.7 if J.clima.get("i", 0) > .5 and Oficios.tempoEm(r.p.x, r.p.z) == "chuva" else 1.0)}

# ---------- Construtor ----------
# Só cubos cheios, dos que o jogador já tem. Nunca troca nem tira o que está lá: preenche o vazio da planta.
static func RO_ehTijolo(k: String) -> bool:
	var it = Itens.itens.get(k)
	if not it or not it.get("bloco"): return false
	var b: Dictionary = Robos.blocos[it.bloco]
	return b.tipo == 1 and b.solido and not b.get("folha") and not b.get("arada") and not b.get("vira") and not b.get("gerador") and not b.get("arvore") and not b.get("tronco") and not b.get("muda") and b.k != "caixote"
static func RO_planta(r: Dictionary) -> Array:
	var a: Dictionary = r.area
	var v: Dictionary = r._
	var k: String = str(a) + r.op.planta
	if v.get("plantaK") == k: return v.planta
	var l := []
	var y0: int = a.y
	var tipo: String = r.op.planta
	var cada := []
	for x in range(a.x0, a.x1 + 1):
		for z in range(a.z0, a.z1 + 1): cada.append([x, z])
	if tipo == "ponte": # o piso inteiro e, com três de largura ou mais, uma mureta em cada lado comprido
		var X: int = a.x1 - a.x0
		var Z: int = a.z1 - a.z0
		for c in cada: l.append([c[0], y0 - 1, c[1]])
		if mini(X, Z) > 1:
			for c in cada:
				if (c[1] == a.z0 or c[1] == a.z1) if X >= Z else (c[0] == a.x0 or c[0] == a.x1): l.append([c[0], y0, c[1]])
	else:
		# A abertura fica no meio do lado virado para a estação.
		var dx: float = r.e[0] - (a.x0 + a.x1) / 2.0
		var dz: float = r.e[2] - (a.z0 + a.z1) / 2.0
		var vao := [a.x1 if dx > 0 else a.x0, (a.z0 + a.z1) >> 1] if absf(dx) > absf(dz) else [(a.x0 + a.x1) >> 1, a.z1 if dz > 0 else a.z0]
		if tipo != "muro":
			for c in cada: l.append([c[0], y0 - 1, c[1]])
		if tipo != "piso":
			for h in 3:
				for c in cada:
					if (c[0] == a.x0 or c[0] == a.x1 or c[1] == a.z0 or c[1] == a.z1) and not (c[0] == vao[0] and c[1] == vao[1] and (h < 2 or tipo == "muro")): l.append([c[0], y0 + h, c[1]])
		if tipo == "cabana":
			for c in cada: l.append([c[0], y0 + 3, c[1]])
	v.plantaK = k
	v.planta = l
	return l
static func RO_noCaminho(x: int, y: int, z: int) -> bool:
	var bate := func(p: Vector3, l: float, h: float) -> bool: return p.x + l > x and p.x - l < x + 1 and p.y + h > y and p.y < y + 1 and p.z + l > z and p.z - l < z + 1
	if bate.call(J.j.p, J.j.l, J.j.h): return true
	for m in J.mobs:
		if bate.call(m.p, m.l, m.h): return true
	for r in Robos.lista:
		if bate.call(r.p, .35, .9): return true
	return false
static func _construtor(r: Dictionary):
	var falta := RO_planta(r).filter(func(p): return RO_vazio(p[0], p[1], p[2]))
	if falta.is_empty():
		var d = Robos.RO_descarregar(r)
		return d if d else "pronto"
	var quer = r.op.get("bloco")
	var serve_ := func(k: String) -> bool: return k == quer if quer else RO_ehTijolo(k)
	var tem_ = null
	for s in r.slots:
		if s and serve_.call(s.k):
			tem_ = s
			break
	if not tem_:
		var b = Robos.RO_bau(r)
		var m = null
		if b != null:
			for s in b:
				if s and serve_.call(s.k) and (m == null or s.n > m.n): m = s
		return {"a": "abastecer", "p": Robos.deChave(r.bau), "k": m.k, "n": 30} if m and Robos.RO_vagas(r) else "sem_material"
	var y: int = falta.map(func(p): return p[1]).min()
	var l := falta.filter(func(p): return p[1] == y and not Robos.RO_foge(r, p))
	var p = RO_perto(r, l.filter(func(q): return not RO_noCaminho(q[0], q[1], q[2])))
	if p: return {"a": "assentar", "p": p, "k": tem_.k}
	return {"a": "afastar", "p": l[0]} if l.size() else "bloqueado" # está em cima do lugar da peça: dá uns passos para fora

# ---------- Cuidador ----------
# Tudo sai dos dados do animal: COMIDA diz o que come, cai diz se dá felpa. Bicho novo entra sozinho.
static func RO_noCercado(r: Dictionary, folga := 0) -> Array:
	var a: Dictionary = r.area
	return J.mobs.filter(func(m): return not m.d.get("mau") and not m.get("oculto") and m.p.x >= a.x0 - folga and m.p.x < a.x1 + 1 + folga and m.p.z >= a.z0 - folga and m.p.z < a.z1 + 1 + folga and absf(m.p.y - a.y) < 5)
static func RO_felpaDe(m: Dictionary):
	if m.d.get("voa"): return null
	for q in m.d.get("cai", []):
		if q[0] == "felpa" and q[2] > 0: return q
	return null
static func RO_adulto(m: Dictionary) -> bool: return not m.get("filhote", 0) > 0
static func RO_junto(r: Dictionary, m) -> bool: return m != null and (m.p - r.p).length() < 3
static func _cuidador(r: Dictionary):
	var T := Robos.RO_T(r)
	var l := RO_noCercado(r)
	var todos := RO_noCercado(r, 1)
	var perto := func(q: Array):
		var m = null
		var d := 1e9
		for x in q:
			var e: float = (x.p - r.p).length()
			if e < d:
				d = e
				m = x
		return m
	var vai := func(a: String, m) -> Dictionary:
		r._.quem = m
		return {"a": a, "p": Robos.piso(m.p)}
	var livre := func(m) -> bool: return not m.get("_ro" + r.k, 0.0) > Robos.t
	var falta := false
	if not T.get("semTosa"):
		var la = perto.call(l.filter(func(m): return RO_felpaDe(m) and RO_adulto(m) and not m.get("pelado", 0) > 0 and livre.call(m)))
		if la:
			if Robos.RO_cabe(r.slots, [["felpa", 5]]): return vai.call("tosar", la)
			var d = Robos.RO_descarregar(r)
			return d if d else "bau_cheio"
	var o = perto.call(J.solto.filter(func(q): return q.get("id", 0) > 4 and Robos.RO_naArea(r, floori(q.p.x), floori(q.p.z)) and absf(q.p.y - r.area.y) < 4 and livre.call(q) and Itens.guardar(r.slots.map(func(s): return s.duplicate() if s else null), q.s.duplicate()) < q.s.n))
	if o: return vai.call("juntar", o)
	if r.op.get("cria") and not Oficios.rebanhoCheio():
		var tipos := {}
		for m in l: tipos[m.t] = true
		for t in tipos:
			var come = COMIDA.get(t)
			if not come or todos.filter(func(m): return m.t == t).size() >= int(r.op.lote) * T.get("lote", 1): continue # o encostado na cerca também conta
			var seus := l.filter(func(m): return m.t == t)
			var fome := seus.filter(func(m): return RO_adulto(m) and not m.get("amor", 0) > 0 and not m.get("cria", 0) > 0)
			var amando := seus.any(func(m): return m.get("amor", 0) > 0)
			if fome.size() + (1 if amando else 0) < 2: continue
			var k = null
			for c in come:
				if Robos.RO_tem(r, c):
					k = c
					break
			if k:
				var m = perto.call(fome.filter(livre))
				if m:
					var f: Dictionary = vai.call("tratar", m)
					f.k = k
					return f
				continue
			var b = Robos.RO_bau(r)
			if b != null and Robos.RO_vagas(r):
				for c in come:
					if Itens.contar(b, c): return {"a": "abastecer", "p": Robos.deChave(r.bau), "k": c, "n": 12}
			falta = true
	var d = Robos.RO_descarregar(r)
	return d if d else "sem_comida" if falta else "esperando"
