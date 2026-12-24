class_name Maos
# Porte de src/maos.js: o que está na mão, em primeira pessoa, e o braço que segura. Como cada item é segurado vem da tabela seguraDe() do jogo.

# eixo: para onde o polegar aponta ao longo do cabo; sem ele, a palma fica para cima e a mão aberta apoia o que está em ponto.
static func bracoNaTela(ponto: Vector3, eixo, lado: int, luz: Vector3) -> void:
	if not Gente.minha: Gente.usarAparencia(J.OP.get("pessoa")) # a escolha gravada
	var P := Partes.info
	var L := "D" if lado > 0 else "E"
	var q := Partes.camera().global_basis
	var mats := Gente.materiais(Gente.minha)
	var D := q * Vector3(lado * P.BRACO_DIR[0], P.BRACO_DIR[1], P.BRACO_DIR[2]).normalized()
	var X: Vector3
	var Y: Vector3
	var Z: Vector3
	if eixo != null:
		Z = -eixo.normalized()
		Y = (D - Z * D.dot(Z)).normalized()
		X = Y.cross(Z)
	else:
		X = q * Vector3(0, -lado, 0)
		Y = q * Vector3(lado * .42, 0, .9).normalized()
		Z = X.cross(Y)
	var a: Array = P.PALMA if eixo != null else P.PALMA_ABERTA
	var tam: float = P.TAM_MAO
	var mao := Transform3D(Basis(X, Y, Z) * Basis.from_scale(Vector3.ONE * tam), ponto) * Transform3D(Basis(), Vector3(-a[0] * lado, -a[1], -a[2]))
	Partes.por("gente/%s%s" % ["mao" if eixo != null else "aberta", L], mao, luz, Partes.NA_MAO, null, mats)
	# Antebraço e manga saem do pulso sempre na mesma direção, com a tela do traje virada para quem joga.
	var cima := q * Vector3(-lado * .35, .7, .3)
	var f := -(cima - D * cima.dot(D)).normalized()
	var manga := Transform3D(Basis(D.cross(f), D, f) * Basis.from_scale(Vector3.ONE * tam), mao.origin)
	# Com peitoral, a manga também mostra a braçadeira e a ombreira.
	var veste = J.j.get("veste") if J.j else null
	for r in [["ante", .195], ["braco", .395]]:
		var m := manga * Transform3D(Basis(), Vector3(0, r[1], 0))
		Partes.por("gente/%s%s" % [r[0], L], m, luz, Partes.NA_MAO, null, mats)
		if veste and veste[1]: Partes.por("armadura/%s/%s%s" % [P.base[veste[1].k], r[0], L], m, luz, Partes.NA_MAO)
static func segurar(k: String, pose: Transform3D, lado: int, luz: Vector3) -> void:
	var s := Gente.seguraDe(k)
	var a = null
	if s.j == "alca":
		a = pose.basis.x
		if a.dot(Partes.camera().global_basis * Vector3(lado * .3, 0, -1)) < 0: a = -a
	elif s.j != "palma": a = pose.basis.y
	bracoNaTela(pose * Gente.v3(s.pega), a, lado, luz)
static func naTela(x: float, y: float, z: float, rx: float, ry: float, rz: float, e: float) -> Transform3D: return Partes.camera().global_transform * Mat.monta(x, y, z, rx, ry, rz, e, e, e)

static func desenharMaos(t: float, s) -> void:
	var c := Partes.camera()
	if c == null: return
	var j = J.j
	var P := Partes.info
	var anda := Corpo_.num(j.get("anda"))
	var ritmo := Corpo_.num(j.get("ritmo"))
	var g := sin((1 - J.golpe) * PI) if J.golpe > 0 else 0.0
	var bx := sin(anda * 1.5) * .018 * ritmo
	var by := -absf(cos(anda * 1.5)) * .022 * ritmo
	var co := 1.0 if J.comendo else 0.0
	var desce: float = (1 - J.troca) * .4
	var luz := Corpo_.luz(Gente.v3(Jogador_.olho()))
	var esq = Jogador_.naEsquerda()
	var dir = null if is_same(s, esq) else s
	var al := Corpo_.num(Jogador_.forcaTiro())
	# Posição na tela: acompanha a proporção, para o item ficar sempre no canto de baixo.
	var v := c.get_viewport().get_visible_rect().size
	var lado := tan(deg_to_rad(c.fov) / 2) * .6 * minf(v.x / v.y, 2.4)
	if esq:
		var q := Gente.seguraDe("lanterna")
		var m := naTela(-lado * q.p[0] + bx, q.p[1] + by + sin(t * 2.1) * .006, q.p[2], q.r[0], -q.r[1], q.r[2], q.e)
		Corpo_.pecaItem("lanterna", m, luz, true)
		segurar("lanterna", m, -1, luz)
	if not dir: # vazia: polegar para dentro, dorso para cima, na linha do antebraço
		var soco: Dictionary = Corpo_.poseAtaque(J.atq, J.atq.p) if J.atq else {"x": -g * .2, "y": -g * .02, "z": -g * .2}
		bracoNaTela(naTela(lado * .62 + bx + soco.x, -.31 + by - desce + soco.y, -.62 + soco.z, 0, 0, 0, 1).origin, c.global_basis * Vector3(-1, 0, 0), 1, luz)
		return
	var k: String = dir.k
	var it: Dictionary = Dados.ler("itens")[k]
	var q := Gente.seguraDe(k)
	var p: Array = q.p
	var r: Array = q.r
	var e: float = q.e
	if k == "multi":
		multiNaTela(t, lado, bx, by - desce, co, g, luz)
		return
	var gp: float = 1 - J.golpe if J.golpe > 0 else 0.0
	if it.get("ferr"):
		# O golpe das ferramentas tem pose própria, sem o balanço genérico da mão.
		var atq = J.atq
		if atq: gp = atq.p
		var pose := func(x: float) -> Transform3D:
			var o := Corpo_.poseAtaque(atq, x) if atq else Corpo_.poseGolpe(it.ferr, x)
			return naTela(lado * p[0] + o.x + bx - co * .22, p[1] + o.y + by - desce, p[2] + o.z, r[0] + o.rx, r[1] + o.get("ry", 0.0), r[2] + o.rz, e)
		var agora: Transform3D = pose.call(gp)
		Corpo_.pecaItem(k, agora, luz, true)
		segurar(k, agora, 1, luz)
		# Rastro: liga as posições anteriores da ponta, afinando.
		var de0: float = atq.antes if atq else .22
		if gp > de0 + .06 and gp < (atq.fim + .2 if atq else .8):
			var cor := (Corpo_.cor(it.mat) * .8 + Vector3.ONE * .25).min(Vector3.ONE)
			var p0 := Gente.v3(P.PONTA[it.ferr][0])
			var p1 := Gente.v3(P.PONTA[it.ferr][1])
			for n in 4:
				var ponto := p0 + (p1 - p0) * n / 4.0
				var de := agora * ponto
				for i in range(1, 10):
					if gp - i * .03 <= de0: break
					var ate: Vector3 = pose.call(gp - i * .03) * ponto
					if de.distance_to(ate) > .001: Partes.peca(Corpo_.entre(de, ate, (.034 - n * .006) * (1 - i / 10.0), 1.1), cor, luz, {"mao": true, "redondo": .6, "brilho": (1 - i / 10.0) * .5})
					de = ate
		return
	var m: Transform3D
	var x := bx - g * .16
	var y := by - desce - g * .06
	if k == "estilingue": m = naTela(lerpf(lado * p[0], .1, al) + x, lerpf(p[1], -.17, al) + y, lerpf(p[2], -.64, al) - sin(J.solta * PI) * .06, lerpf(r[0], -.08, al), lerpf(r[1], -.16, al), lerpf(r[2], 0, al), lerpf(e, .56, al))
	elif k == "vara": # lançar e fisgar: a ponta vai para trás e chicoteia para a frente
		var lanca := Gente.tresTempos(gp, .7, -.5)
		m = naTela(lado * p[0] + bx, p[1] + by - desce, p[2] - maxf(0, -lanca) * .1, r[0] + lanca, r[1], r[2], e)
	elif k == "regador": # regar: o bico desce e verte
		var verte := Gente.tresTempos(gp, .1, -.75)
		m = naTela(lado * p[0] + bx, p[1] + by - desce - verte * .05, p[2] + minf(0, verte) * .1, r[0], r[1], r[2] + verte, e)
	else: # comer: vem da mão até a boca, no centro de baixo, com mordidas curtas
		var morde := co * absf(sin(t * 11))
		m = naTela(lado * p[0] * (1 - co * .82) + x, p[1] + y - co * .02 + morde * .03, p[2] - g * .16 + co * .12 + morde * .03, r[0] - g * .8 + co * .25, r[1] * (1 - co) + g * .35, r[2], e)
	Corpo_.pecaItem(k, m, luz, true, alvoDaLinha() if k == "vara" else null)
	segurar(k, m, 1, luz)
# A multiferramenta aponta para a frente; ao trabalhar, treme e solta um feixe até o alvo.
static func multiNaTela(t: float, lado: float, bx: float, by: float, co: float, g: float, luz: Vector3) -> void:
	var q := Gente.seguraDe("multi")
	var a = J.alvo
	var modo: String = J.modo if J.modo else "pic"
	var feixe: bool = J.minera and a and not modo in ["esp", "las"]
	if J.atq and not feixe:
		var o := Corpo_.poseAtaque(J.atq, J.atq.p)
		var m := naTela(lado * q.p[0] + bx - co * .22 + o.x, q.p[1] + by + o.y, q.p[2] + o.z, q.r[0] + o.rx * .7, q.r[1] + o.ry, q.r[2] + o.rz * .7, q.e)
		Corpo_.pecaItem("multi", m, luz, true)
		segurar("multi", m, 1, luz)
		return
	var tr := sin(t * 61) * .005 if feixe else 0.0
	var corte := g if modo == "esp" else 0.0
	var pose := naTela(lado * q.p[0] + bx - co * .22 + tr - corte * .18, q.p[1] + by + tr, q.p[2] - g * .05, q.r[0] - corte * .7, q.r[1] + corte * 1.1, q.r[2] - corte * .5, q.e)
	Corpo_.pecaItem("multi", pose, luz, true)
	segurar("multi", pose, 1, luz)
	if not feixe: return
	var de := pose * Vector3(0, 0, -.46)
	var ate := Vector3(a.x + .5 + a.n[0] * .5, a.y + .5 + a.n[1] * .5, a.z + .5 + a.n[2] * .5)
	if de.distance_to(ate) >= .05: Partes.peca(Corpo_.entre(de, ate, .016 + absf(sin(t * 47)) * .012), Corpo_.corModo(), Vector3(15, 15, 15), {"mao": true, "redondo": .6, "brilho": 1.5})
# O fio sai da ponta da vara: pende a prumo com a boia, ou vai até a boia que está na água.
static func alvoDaLinha(): return Vector3(J.pesca.p[0], J.pesca.p[1] + .14, J.pesca.p[2]) if J.pesca else null
static func fioDaVara(base: Transform3D, luz: Vector3, naMao: bool, alvo = null) -> void:
	var de := base * Gente.v3(Partes.info.PONTA_VARA)
	var e := base.basis.y.length()
	var ate: Vector3 = alvo if alvo != null else de + Vector3(0, -.42 * e, 0)
	if de.distance_to(ate) < 1e-4: return
	var o := {"mao": naMao and alvo == null, "redondo": .2, "brilho": .15}
	Partes.peca(Corpo_.entre(de, ate, .012 if alvo != null else .012 * e), Corpo_.cor("creme"), luz, o)
	if alvo == null:
		for q in [[0.0, "creme"], [-.055, "coral"]]: Partes.peca(Mat.monta(ate.x, ate.y + q[0] * e, ate.z, 0, 0, 0, .085 * e, .068 * e, .085 * e), Corpo_.cor(q[1]), luz, o.merged({"redondo": .7}, true))
