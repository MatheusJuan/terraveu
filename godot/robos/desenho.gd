class_name RoDesenho
# O que os robôs desenham a cada quadro: corpo, rosto por estado, luzes, linha da vara, sonar, farol, tiros e as fitas de marcação.
# Porte de RO_desenhar, RO_acender e RO_rosto (30-robos-a-modelos.js), RO_apontar e RO_farol (c2) e das marcas (d-tela.js).
static var RO_LUZES: Dictionary = Dados.ler("RO_LUZES")
static var COR_ITEM: Dictionary = Dados.ler("COR_ITEM")
static var JUNTAS: Dictionary = Dados.ler("RO_JUNTAS")
const CHEIA := Vector3(15, 15, 15)
const RO_ERRO := Vector3(3, .35, .3)
static var CREME: Vector3 = _v(Dados.ler("RO_CORES").creme)
static var CORAL: Vector3 = _v(Dados.ler("RO_CORES").coral)
static func _v(l) -> Vector3: return Vector3(l[0], l[1], l[2])

static var _cores := {}
static func RO_corDe(r: Dictionary) -> Vector3:
	var est = Robos.RO_ESTADOS.get(r.get("est"))
	var c: String = est[2] if est and est[2] else Robos.RO_TIPOS[r.t].cor
	if not _cores.has(c): _cores[c] = Robos.hex(c)
	return _cores[c]
static func camera() -> Vector3:
	var arv := Engine.get_main_loop() as SceneTree
	var c := arv.root.get_camera_3d() if arv else null
	return c.global_position if c else J.j.p + Vector3(0, 1.6, 0)
static func juntas(modelo: String, base: Transform3D, M: Dictionary, luz: Vector3, fora := {}, cor = null) -> void:
	for j in JUNTAS[modelo]:
		if not fora.get(j): Desenho.parte(modelo, j, base * M[j], luz, 1 if cor != null else 0, cor)
static func RO_desenhar(r: Dictionary, t: float, dt: float) -> void:
	var c := camera()
	if Vector2(r.p.x - c.x, r.p.z - c.z).length() > 80 or not Robos.RO_chunk(r.p.x, r.p.z): return
	var v: Dictionary = r._
	if not v.has("s"): v.s = randf() * 9
	if not r.has("fase"): r.fase = v.s
	var q := RoPoses.pose(r, t, dt)
	var luz: Vector3 = Ar.luzEm(r.p + Vector3(0, .5, 0))
	var base := Mat.monta(r.p.x, r.p.y, r.p.z, 0, r.yaw, 0)
	juntas("robo_" + r.t, base, q.M, luz, q.fora)
	if r.get("esp"): OF_desenhaEsp(r, q.M, base, luz)
	RO_acender(r, q.M, base, luz, t)
	if r.t == "pescador": _linha(r, q.M, base, luz, t)
	elif r.t == "explorador":
		for e in v.get("ecos", []): RO_apontar(r, e, t)
# Rosto e luzes: a parte que fala.
static func RO_acender(r: Dictionary, M: Dictionary, base: Transform3D, luz: Vector3, t: float) -> void:
	RO_rosto(r, base * M.visor, luz, t)
	var c := RO_corDe(r)
	var forte := .5 + .9 * (1.0 if fmod(t, .8) < .45 else 0.0) if Robos.problema(r.est) else .7 + sin(t * 4) * .5 if r.est in ["carregando", "reparando"] else 1.0
	if r.t == "sentinela": Desenho.parte("ro_rosto", "anel", base * M.miolo, luz, 1, Color(c.x, c.y, c.z, 1))
	if r.t == "explorador": Desenho.parte("robo_explorador", "lente", base * M.lente, luz, 1, Color(1, .86, .55, 1.5) if r.op.get("luz") and r.bat > 0 and not r.est in ["desligado", "carregando"] else Color(.2, .2, .22, .05))
	for l in RO_LUZES[r.t]: Desenho.peca(base * M[l[0]] * Mat.monta(l[1], l[2], l[3], 0, 0, 0, l[4], l[4], l[4]), c, luz, {"redondo": .9, "brilho": forte})
static func RO_rosto(r: Dictionary, m: Transform3D, luz: Vector3, t: float) -> void:
	var est = Robos.RO_ESTADOS.get(r.get("est"))
	var q: String = est[3] if est else "feliz"
	var s: float = r.get("_", {}).get("s", 0.0)
	if q == "fraco" and fmod(t, 1.4) > .9: return
	var c := RO_corDe(r)
	var cor := Color(c.x, c.y, c.z, 1.15)
	var pisca := q != "fraco" and q != "dorme" and fmod(t * .27 + s, 1) < .025
	Desenho.parte("ro_rosto", "o_" + q, m * Transform3D(Basis.from_scale(Vector3(1, .16, 1)), Vector3.ZERO) if pisca else m, luz, 1, cor)
	if q != "fraco": Desenho.parte("ro_rosto", "b_" + q, m, luz, 1, cor)
# A peça da especialização, presa na junta dela.
static func OF_desenhaEsp(r: Dictionary, M: Dictionary, base: Transform3D, luz: Vector3) -> void:
	var l = Dados.ler("OF_LUGAR").get(r.t)
	if l and OfRegras.OF_ESP[r.t].has(r.esp): Desenho.parte("of_pecas", r.esp, base * M[l[0]] * Mat.monta(l[1], l[2], l[3], 0, deg_to_rad(l[4]), 0), luz)
# Barra fina entre dois pontos do mundo.
static func barra(a: Vector3, b: Vector3, esp: float, cor: Vector3, luz: Vector3, op: Dictionary) -> void:
	var d := b - a
	var L := d.length()
	if L < 1e-3: return
	Desenho.peca(Transform3D(Basis(Quaternion(Vector3.RIGHT, d / L)) * Basis.from_scale(Vector3(L, esp, esp)), (a + b) / 2), cor, luz, op)
# Fio da ponta da vara até a boia.
static func _linha(r: Dictionary, M: Dictionary, base: Transform3D, luz: Vector3, t: float) -> void:
	var f = r.tarefa
	if not f or f.a != "pescar" or not f.get("f"): return
	var a: Vector3 = base * M.vara * Vector3(0, .15, -.6)
	var morde: bool = f.dur - f.t < 1.6
	var c := Vector3(f.p[0] + .5 - sin(r.yaw) * .3, f.p[1] + .92 + (-.1 + sin(t * 26) * .05 if morde else sin(t * 2.4) * .02), f.p[2] + .5 - cos(r.yaw) * .3)
	if a.distance_to(c) < .05: return
	barra(a, c, .012, CREME, luz, {"redondo": .3, "brilho": .1})
	for w in [[0, .1, CORAL], [.05, .065, CREME]]: Desenho.peca(Mat.monta(c.x, c.y + w[0], c.z, 0, 0, 0, w[1], w[1] * .8, w[1]), w[2], luz, {"redondo": .8, "brilho": .15})
# Fio de pontos até a parede, na cor do minério, e uma mira onde ele entra na rocha.
static func RO_apontar(r: Dictionary, e: Dictionary, t: float) -> void:
	if Robos.t > e.ate or J.m.pegar(e.p[0], e.p[1], e.p[2]) != e.id: return
	var de: Vector3 = r.p + Vector3(0, .42, 0)
	var d := Vector3(e.p[0] + .5, e.p[1] + .5, e.p[2] + .5) - de
	var n := d.length() if d.length() else 1.0
	d /= n
	var q = COR_ITEM.get(Robos.blocos[e.id].drop, [1, 1, 1])
	var cor := Vector3(q[0], q[1], q[2]) * 1.6 + Vector3(.15, .15, .15)
	var fim := n
	var k := .4
	while k < n:
		var p := de + d * k
		if Robos.OP[J.m.pegar(floori(p.x), floori(p.y), floori(p.z))]:
			fim = k - .06
			break
		k += .1
	var ponto := func(w: float, s: float, br: float, g := 0.0) -> void:
		var p := de + d * w
		Desenho.peca(Mat.monta(p.x, p.y, p.z, g, g, g, s, s, s), cor, CHEIA, {"redondo": .5, "brilho": br})
	k = .45 + fmod(t * 1.6, .4)
	while k < fim - .1:
		ponto.call(k, .045, 1.2)
		k += .4
	ponto.call(fim, .15 + sin(t * 7) * .03, 1.6, t * 2)
# O farol usa a mesma luz da lanterna na mão, no lugar do robô. Com lanterna na mão, a do jogador continua valendo.
static func RO_farol() -> void:
	if not J.j or Robos.lista.is_empty() or Jogador_.naEsquerda(): return
	var c := camera()
	var m = null
	var d := 26.0
	for r in Robos.lista:
		if r.t == "explorador" and r.op.get("luz") and r.bat > 0 and r.lig and r.est == "seguindo":
			var q: float = (r.p - c).length()
			if q < d:
				d = q
				m = r
	if m:
		var R = Robos.doJogo("R")
		if R is Dictionary:
			R.uMao = maxf(R.get("uMao", 0.0), Robos.RO_T(m).get("farol", 1.0))
			R.uMaoP = m.p + Vector3(0, .4, 0)
static func RO_desenharTiros() -> void:
	for s in Robos.tiros:
		var a: Vector3 = s.m.p + Vector3(0, s.m.h * .5, 0)
		var p: Vector3 = s.de + (a - s.de) * s.t
		Desenho.peca(Mat.monta(p.x, p.y, p.z, 0, atan2(s.de.x - a.x, s.de.z - a.z), 0, .08, .08, .34), Vector3(.5, 1.8, 3), CHEIA, {"redondo": .7, "brilho": 1.8})

# ---------- marcas no mundo ----------
static func RO_chaoEm(x: int, z: int, y: int) -> float:
	for q in range(y + 5, y - 7, -1):
		var id: int = J.m.pegar(x, q, z)
		if Robos.SOLIDO[id] and not Robos.blocos[id].get("folha"): return q + Robos.RO_topo(x, q, z)
	return y
# Uma fita baixa acompanha o chão, com um mastro em cada canto.
static func RO_fita(a: Dictionary, cor: Vector3, t: float) -> void:
	var pulso := .55 + sin(t * 4) * .2
	var peca := func(x: float, y: float, z: float, sx: float, sy: float, sz: float, br: float) -> void: Desenho.peca(Mat.monta(x, y, z, 0, 0, 0, sx, sy, sz), cor, CHEIA, {"redondo": .2, "brilho": br})
	for x in range(a.x0, a.x1 + 1):
		for z in [a.z0, a.z1 + 1]: peca.call(x + .5, RO_chaoEm(x, z if z == a.z0 else z - 1, a.y) + .05, z, .8, .05, .06, pulso)
	for z in range(a.z0, a.z1 + 1):
		for x in [a.x0, a.x1 + 1]: peca.call(x, RO_chaoEm(x if x == a.x0 else x - 1, z, a.y) + .05, z + .5, .06, .05, .8, pulso)
	for x in [a.x0, a.x1 + 1]:
		for z in [a.z0, a.z1 + 1]:
			var y := RO_chaoEm(x if x == a.x0 else x - 1, z if z == a.z0 else z - 1, a.y)
			peca.call(x, y + .45, z, .07, .9, .07, 1.0)
			peca.call(x, y + .98, z, .16, .16, .16, 1.3)
static func RO_desenharMarcas(t: float) -> void:
	var m = Robos.mira
	var s = Robos.mostra
	if s and Robos.t > s.ate: Robos.mostra = null
	if m and J.alvo:
		var a = J.alvo
		var cor := RO_corDe({"t": m.r.t})
		if m.q == "area":
			var q := Robos.RO_quadro(m.a if m.a else [a.x, a.y, a.z], [a.x, a.y, a.z])
			RO_fita(q, RO_ERRO if Robos.RO_problema(m.r, q) else cor, t)
		else:
			var b: Dictionary = Robos.blocos[a.id]
			var ok: bool = Robos.ehBauK(b.k) or m.q != "bau" and (Base.ehProcessador(b.k) or Robos.ehFogo(a.id) or b.k == "fabricador" or m.q == "para" and b.has("gerador"))
			RO_fita({"x0": a.x, "x1": a.x, "z0": a.z, "z1": a.z, "y": a.y}, cor if ok else RO_ERRO, t)
	elif s and not m:
		var cor := RO_corDe({"t": s.r.t})
		if s.r.area: RO_fita(s.r.area, cor, t)
		for k in [s.r.de, s.r.para]:
			if k:
				var e := Robos.deChave(k)
				RO_fita({"x0": e[0], "x1": e[0], "z0": e[2], "z1": e[2], "y": e[1]}, cor, t)
