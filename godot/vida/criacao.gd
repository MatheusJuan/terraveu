class_name VidaCriacao
# Criar, alimentar e tosar: porte de src/vida.js:265 a 315. Oficios tem as mesmas funções no índice; lá basta chamar estas.

const F = preload("res://vida/fora.gd")
const COMIDA_BASE := {"bolim": ["espiga", "semente", "racao"], "galhudo": ["bagas", "maca", "racao"], "pipoco": ["semente", "bagas", "cenoura", "racao"]}
static func comida(t: String) -> Array: return COMIDA_BASE.get(t, Vida.MOB[t].get("come", []))
static var _itens := {}
static func _item(k: String) -> Dictionary:
	if not _itens: _itens = Dados.ler("itens")
	return _itens.get(k, {})
# baseDe() de src/fazenda.js: tira a qualidade do nome do item.
static func baseDe(k: String) -> String: return _item(k).get("base", k)

static func guardaMob(m: Dictionary) -> Dictionary: return {"t": m.t, "p": m.p, "vida": m.vida, "filhote": m.filhote, "pelado": m.pelado, "cria": m.cria}
static func crescer(m: Dictionary, filhote: float) -> void:
	var k := .55 if filhote else 1.0
	m.filhote = filhote
	m.l = m.d.l * k
	m.h = m.d.h * k
static func escalaDe(m: Dictionary) -> float: return .55 if m.filhote > 0 else 1.0
static func rebanhoCheio() -> bool:
	var n: int = J.rebanho.size()
	for m in J.mobs:
		if m.manso: n += 1
	return n >= 30
static func coracoes(m: Dictionary) -> void:
	for i in 6:
		var q := Vida._v(m.p.x + F.sorte(-.4, .4), m.p.y + m.h + F.sorte(.3), m.p.z + F.sorte(-.4, .4))
		F.part(q.x, q.y, q.z, [2, .35, .6], {"v": Vector3(0, F.sorte(.4, 1), 0), "g": 0.0, "vida": 1.1, "tam": .11, "brilho": 1.0})
static func tratar(m: Dictionary) -> bool:
	var s = F.mao()
	if not s or m.d.get("mau"): return false
	if _item(s.k).get("tosa"):
		if m.t != "bolim": F.recado("Só o Bolim dá felpa")
		elif m.filhote > 0 or m.pelado > 0: F.recado("A felpa ainda está crescendo")
		else:
			F.soltar(F.novo("felpa", 1 + int(F.r() * 3)), m.p + Vector3(0, .8, 0))
			m.pelado = 200.0
			m.manso = true
			F._vai("usarFerr", [], Construir.usarFerr)
			F.conta("tosas")
			F.efeito("tosar")
			J.golpe = 1.0
		return true
	if not baseDe(s.k) in comida(m.t): return false
	if m.filhote > 0 or m.amor > 0 or m.cria > 0: F.recado("Ele não quer comer agora")
	elif rebanhoCheio() and not m.manso: F.recado("Seu rebanho já está no limite")
	else:
		m.amor = 30.0
		m.manso = true
		F.gastarMao()
		coracoes(m)
		F.efeito("carinho")
		J.golpe = 1.0
	return true
# Quem está com fome de cria procura o par; os outros seguem a comida na mão. Devolve o ponto, ou null.
static func atraido(m: Dictionary):
	if m.d.get("mau"): return null
	if m.amor > 0:
		for o in J.mobs:
			if o.t == m.t and o.amor > 0 and not is_same(o, m) and Vida.hip(o.p.x - m.p.x, o.p.z - m.p.z) < 9: return o.p
	var s = F.mao()
	return J.j.p if s and baseDe(s.k) in comida(m.t) and (J.j.p as Vector3).distance_to(m.p) < 10 else null
static func criacao(dt: float) -> void:
	for m in J.mobs:
		if m.amor > 0: m.amor -= dt
		if m.cria > 0: m.cria -= dt
		if m.pelado > 0: m.pelado -= dt
		if m.filhote > 0:
			m.filhote -= dt
			if m.filhote <= 0: crescer(m, 0)
	for m in J.mobs.duplicate():
		if not m.amor > 0: continue
		var par = null
		for o in J.mobs:
			if o.t == m.t and o.amor > 0 and not is_same(o, m) and Vida.hip(o.p.x - m.p.x, o.p.z - m.p.z) < 2.2:
				par = o
				break
		if par == null: continue
		m.amor = 0.0
		par.amor = 0.0
		m.cria = 120.0
		par.cria = 120.0
		var f := Vida.criarMob(m.t, Vector3((m.p.x + par.p.x) / 2, m.p.y + .1, (m.p.z + par.p.z) / 2))
		f.manso = true
		crescer(f, 240)
		coracoes(f)
		F.conta("crias")
		F.ganhar(3)
		F.recado("Nasceu um filhote de %s" % m.d.n)
	# Animais cuidados não somem: ficam guardados até você voltar.
	var resta := []
	for r in J.rebanho:
		var p: Vector3 = r.p if r.p is Vector3 else Vector3(r.p[0], r.p[1], r.p[2])
		if Vida.hip(p.x - J.j.p.x, p.z - J.j.p.z) > 60 or not J.m.chunk(floori(p.x) >> 4, floori(p.z) >> 4):
			resta.append(r)
			continue
		var m := Vida.criarMob(r.t, p)
		m.merge({"manso": true, "vida": float(r.vida), "pelado": float(r.pelado if r.pelado else 0), "cria": float(r.cria if r.cria else 0)}, true)
		crescer(m, r.filhote if r.filhote else 0)
	J.rebanho = resta
