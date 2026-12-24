class_name Ve
# Contas miúdas que inimigos e chefes usam, com o nome do original (src/render.js, src/modelos.js, src/hostis.js, src/jogo.js).
# Criatura é Dictionary e se compara com is_same(): == olha o conteúdo, e elas apontam umas para as outras em círculo.

const VOLTA := PI * 2
const ROXO := Vector3(.52066, .23266, 1) # C.roxo e C.brasa, com a conta de src/jogo.js: hex ao quadrado
const BRASA := Vector3(1, .29287, .05173)
const DOR := Color(1, .22, .18, .4) # quem acabou de apanhar pisca nesta cor: [r, g, b, brilho] de desenharModelo()
static var semente := 0 # só nas provas: o mesmo gerador simples do lado do Node, para os sorteios saírem iguais
static var gasto := 0
static var calmo := false # menos movimento (CALMO do jogo)
static var particulas := true # OP.particulas
static var duble = null # só nas provas: quem responde no lugar das outras frentes

static func rnd() -> float:
	if not semente: return randf()
	gasto += 1
	semente = semente * 16807 % 2147483647
	return semente / 2147483647.0
static func sorte(a = 1.0, b = null) -> float: return rnd() * a if b == null else a + rnd() * (b - a)
static func pega(l: Array): return l[int(rnd() * l.size())]

static func trava(x: float, a := 0.0, b := 1.0) -> float: return minf(b, maxf(a, x))
static func suave(a: float, b: float, x: float) -> float:
	x = trava((x - a) / (b - a))
	return x * x * (3 - 2 * x)
static func mistura(a: float, b: float, t: float) -> float: return a + (b - a) * t
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
static func hip(a: float, b: float, c := 0.0) -> float: return sqrt(a * a + b * b + c * c)
static func mescla(a: Vector3, b: Vector3, t: float) -> Vector3: return a + (b - a) * t
static func seguir(e: Dictionary, n: String, alvo: float, vel: float, dt: float) -> float:
	var v: float = e.get(n, 0.0)
	v += (alvo - v) * (1 - exp(-dt * vel))
	e[n] = v
	return v
static func passo(fase: float, apoio: float, S: float) -> Dictionary:
	var p := fase - floorf(fase)
	if p < apoio:
		var k := p / apoio
		return {"z": S * (k - .5), "y": 0.0, "k": k, "chao": true}
	var q := (p - apoio) / (1 - apoio)
	return {"z": S * (.5 - suave(0, 1, q)), "y": sin(q * PI), "k": q, "chao": false}
static func dobrar(hy: float, hz: float, ay: float, az: float, l1: float, l2: float, joelho: float) -> Array:
	var f := hz - az
	var d := hy - ay
	var L := trava(hip(f, d), absf(l1 - l2) + .003, l1 + l2 - .003)
	var th := atan2(f, d)
	var a := th + joelho * acos(trava((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
	return [a, atan2(sin(th) * L - sin(a) * l1, cos(th) * L - cos(a) * l1)]

# ---------- criatura ----------
static func acha(l: Array, m: Dictionary) -> int:
	for i in l.size():
		if is_same(l[i], m): return i
	return -1
static func vive(m) -> bool: return m != null and acha(J.mobs, m) >= 0
static func tira(m: Dictionary) -> void:
	var i := acha(J.mobs, m)
	if i >= 0: J.mobs.remove_at(i)
# Object.create(D, {...}) do jogo: a ficha de um só, sem mexer na da espécie.
static func ficha(D: Dictionary, muda: Dictionary) -> Dictionary:
	var d := D.duplicate()
	d.merge(muda, true)
	return d

# ---------- física: eixo(), degrau() e livreEm() sobre o Dictionary da criatura ----------
static func bloco(x: float, y: float, z: float) -> int: return J.m.pegar(floori(x), floori(y), floori(z))
static func solido(x: float, y: float, z: float) -> bool: return Blocos.SOLIDO[J.m.pegar(floori(x), floori(y), floori(z))] != 0
static func eixo(e: Dictionary, a: int, d: float) -> bool:
	if d == 0: return false
	var p: Vector3 = e.p
	p[a] += d
	var l: float = e.l
	var h: float = e.h
	var x0 := p.x - l
	var x1 := p.x + l
	var y0 := p.y
	var y1 := p.y + h
	var z0 := p.z - l
	var z1 := p.z + l
	var lim := INF
	for y in range(floori(y0) - 1, floori(y1) + 1):
		for x in range(floori(x0), floori(x1) + 1):
			for z in range(floori(z0), floori(z1) + 1):
				var id: int = J.m.pegar(x, y, z)
				if not Blocos.SOLIDO[id]: continue
				for c in Blocos.lista[id].colisao:
					if x0 >= x + c[3] or x1 <= x + c[0] or y0 >= y + c[4] or y1 <= y + c[1] or z0 >= z + c[5] or z1 <= z + c[2]: continue
					var b: int = [x, y, z][a]
					var v: float = b + c[a] if d > 0 else b + c[a + 3]
					lim = v if lim == INF else minf(lim, v) if d > 0 else maxf(lim, v)
	if lim != INF: p[a] = lim - (h if a == 1 else l) - 1e-4 if d > 0 else lim + (0.0 if a == 1 else l) + 1e-4
	e.p = p
	return lim != INF
static func degrau(e: Dictionary, a: int, antes: float, d: float) -> bool:
	var t := {"p": e.p, "l": e.l, "h": e.h}
	t.p[a] = antes
	if eixo(t, 1, .55) or eixo(t, a, d): return false
	eixo(t, 1, -.55)
	e.p = t.p
	return true
static func livre_em(p: Vector3, l: float, h: float) -> bool:
	for y in range(floori(p.y), floori(p.y + h) + 1):
		for c in [[-l, -l], [l, -l], [-l, l], [l, l]]:
			if solido(p.x + c[0], y, p.z + c[1]): return false
	return true
static func luz(x: float, y: float, z: float) -> Vector3:
	var X := floori(x)
	var Y := floori(y)
	var Z := floori(z)
	return Vector3(J.m.luz(X, Y, Z, 0), J.m.luz(X, Y, Z, 1), J.m.luz(X, Y, Z, 2))
# R.dia do jogo: quanto é dia, de 0 a 1, pela altura do sol.
static func dia() -> float: return suave(-.04, .34, sin(J.t * VOLTA) / hip(1, .32))

# ---------- outras frentes ----------
# Função de frente que pode ainda não existir na branch: chama pelo nome, e o que falta vira aviso em vez de erro de compilação.
static var _cl := {}
static var _tem := {}
static func classe(n: String):
	if not _cl.has(n):
		_cl[n] = null
		for c in ProjectSettings.get_global_class_list():
			if c["class"] == n: _cl[n] = load(c.path)
	return _cl[n]
static func tem(n: String, f: String) -> bool:
	var k := n + "." + f
	if not _tem.has(k):
		_tem[k] = false
		var s = classe(n)
		if s:
			for q in s.get_script_method_list():
				if q.name == f: _tem[k] = true
	return _tem[k]
static func chama(n: String, f: String, args := []):
	if duble: return duble.callv(f, args) if duble.has_method(f) else null
	if not tem(n, f): return Falta.em(n + "." + f)
	return classe(n).callv(f, args)
static func recado(t: String) -> void: duble.recado(t) if duble else Tela_.recado(t)
static func efeito(k: String, v := 1.0) -> void:
	if not duble: Som.efeito(k, v)
static func part(x: float, y: float, z: float, cor: Vector3, o := {}) -> void:
	if not duble: Ar.part(x, y, z, cor, o)
static func ferir(d: float, motivo: String, kx := 0.0, kz := 0.0) -> void: duble.ferir(d, motivo, kx, kz) if duble else Jogador_.ferir(d, motivo, kx, kz)
static func soltar(s: Dictionary, p: Vector3) -> void: duble.soltar(s, p) if duble else Jogador_.soltar(s, p)
static func ganhar(n: int) -> void: duble.ganhar(n) if duble else Jogador_.ganhar(n)
static func registrar(t: String): return null if duble else Tela_.registrar(t)
static func conta(k: String) -> void:
	if not duble: Oficios.conta(k)
static func salvar() -> void:
	if not duble: Salvar.salvar()
static func criarMob(t: String, p: Vector3): return duble.criarMob(t, p) if duble else Vida.criarMob(t, p)

# ---------- pose viva ----------
# estadoVisual() de src/modelos.js. No jogo mora num WeakMap; aqui, na própria criatura, em m._v.
static func visual(m: Dictionary, dt: float, ritmo: Callable, escala := 1.0) -> Dictionary:
	var e = m.get("_v")
	if e == null:
		e = {"p": m.p, "v": float(m.get("anda", 0)), "fase": 0.0, "ar": 0.0, "bote": 0.0, "dor": 0.0, "pouso": 0.0, "passada": 0.0, "s": float(m.get("fase", 0)), "M": {}}
		m._v = e
	var d := hip(m.p[0] - e.p[0], m.p[2] - e.p[2]) / escala
	var q := maxf(0, dt)
	e.p = m.p
	e.v += (m.get("anda", 0) / escala - e.v) * (1 - exp(-q * 10))
	e.passada = e.v / ritmo.call(e.v)
	if d < 1.5 and e.passada > .02: e.fase = fmod(e.fase + d / e.passada, 1)
	var voando := 1.0 if m.get("chao") == false else 0.0
	if not voando and e.ar > .5: e.pouso = 1.0
	e.ar += (voando - e.ar) * (1 - exp(-q * (12 if voando else 20)))
	e.pouso *= exp(-q * 7)
	e.bote += (m.get("bote", 0) - e.bote) * (1 - exp(-q * 34))
	e.dor += ((1.0 if m.get("dor", 0) > 0 else 0.0) - e.dor) * (1 - exp(-q * 18))
	return e
# por() de prepararModelo(): posição, giro YXZ e escala da junta, já no espaço do pai. s: número ou Vector3.
static func por(M: Dictionary, nome: String, pai: String, x: float, y: float, z: float, rx := 0.0, ry := 0.0, rz := 0.0, s = 1.0) -> void:
	var t := Mat.monta(x, y, z, rx, ry, rz, s, s, s) if not s is Vector3 else Mat.monta(x, y, z, rx, ry, rz, s.x, s.y, s.z)
	M[nome] = M[pai] * t if pai else t
static func desenha(modelo: String, juntas: Dictionary, M: Dictionary, base: Transform3D, L: Vector3, fora: Dictionary, lisa = null) -> void:
	for j in juntas:
		if not fora.has(j): Desenho.parte(modelo, juntas[j], base * M[j], L, 1 if lisa != null else 0, lisa)
