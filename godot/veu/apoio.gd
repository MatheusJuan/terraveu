class_name Ve
# Contas miúdas que inimigos e chefes usam, com o nome do original (src/render.js, src/modelos.js, src/hostis.js, src/jogo.js).
# Criatura é Dictionary e se compara com is_same(): == olha o conteúdo, e elas apontam umas para as outras em círculo.

const VOLTA := PI * 2
const ROXO := Vector3(.52066, .23266, 1) # C.roxo e C.brasa, com a conta de src/jogo.js: hex ao quadrado
const BRASA := Vector3(1, .29287, .05173)
const DOR := Color(1, .22, .18, .4) # quem acabou de apanhar pisca nesta cor: [r, g, b, brilho] de desenharModelo()
static var semente := 0 # só nas provas: o mesmo gerador simples do lado do Node, para os sorteios saírem iguais
static var gasto := 0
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
# Função guardada em criatura ou tabela é sempre static func, com bind() para o que ela precisa lembrar: função anônima viva na hora de fechar derruba o Godot.
static func ia_parada(_m, _dt, _c) -> bool: return true # quem conduz é a luta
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

# ---------- mundo ----------
static func bloco(x: float, y: float, z: float) -> int: return J.m.pegar(floori(x), floori(y), floori(z))
static func solido(x: float, y: float, z: float) -> bool: return Blocos.SOLIDO[J.m.pegar(floori(x), floori(y), floori(z))] != 0
static func eixo(e: Dictionary, a: int, d: float) -> bool: return Fisica.eixo(J.m, e, a, d)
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
static func camera() -> Camera3D: # a câmera mora no quadro 3D da Tela, não na janela
	var tela = (Tela as Script).get("atual")
	return tela.camera if tela else null
static func calmo() -> bool: return true if J.OP.get("calmo") else false # menos movimento (CALMO do jogo)

# ---------- outras frentes ----------
# Nas provas, `duble` responde no lugar delas.
static func vida() -> Variant: return duble if duble else Vida
static func magias() -> Variant: return duble if duble else Magias
static var _sons := {}
# As vozes sintéticas do jogo: Som.tom, Som.chiado e Som.sopro. Sem elas, a luta roda muda.
static func som(f: String, a: Array) -> void:
	if duble: return duble.som(f, a)
	if not _sons.has(f): _sons[f] = (Som as Script).get_script_method_list().any(func(q): return q.name == f)
	if _sons[f]: (Som as Script).callv(f, a)
	else: Falta.em("Som." + f)
static func recado(t: String) -> void: duble.recado(t) if duble else Tela_.recado(t)
static func efeito(k: String, v := 1.0) -> void:
	if duble: duble.som("efeito", [k, v])
	else: Som.efeito(k, v)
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
