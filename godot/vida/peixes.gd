class_name VidaPeixes
# O desenho dos peixes e das aves (src/bichos.js) e as regras do peixe-lume (50-biomas-e). Onde nascem, como nadam e a rota das aves são de Oficios.

const F = preload("res://vida/fora.gd")
const MAR := 36
static func especie(nome: String) -> Dictionary:
	for e in Dados.ler("PEIXES"):
		if e.nome == nome: return e
	return {}
# Lago de caverna a qualquer hora; mar aberto e fundo só à noite.
static func BI_ondeLume(l: Dictionary) -> bool:
	if l.gruta:
		for s in J.g.cavernasPerto(l.x, l.z):
			if s.tipo == "lago" and Vida.hip((l.x - s.x) / s.ax, (l.z - s.z) / s.az) < 1: return true
		return false
	return F.noite() > .5 and l.prof >= 9 and J.g.coluna(l.x, l.z).get("mar", false)
static func BI_pescouLume() -> void:
	F.registrar("peixelume").vencidos += 1
	F.ganhar(4)
	F.recado("Você pescou: Peixe-lume")
# Quem chega a 7 blocos do cardume anota no diário. De manhã, os do mar afundam e somem.
static func BI_cuidarLume(dt: float) -> void:
	if not J.j: return
	var o := Vida.olho()
	var fica := []
	for f in J.peixes:
		if f.e.nome == "lume":
			if not J.j.diario.has("peixelume") and (f.p as Vector3).distance_to(o) < 7: F.registrar("peixelume")
			if not (f.get("solto") or f.p.y < MAR - 14 or F.noite() > .35):
				f.p.y -= dt * .5
				f.tam -= dt * .12
				if f.tam <= .15: continue
		fica.append(f)
	J.peixes = fica

# ---------- desenho ----------
# Uma parte por junta, na mesma conta do original. Modelos peixe_<nome> e ave_<n> em gerado/modelos (fichas-vida.mjs).
static func desenharPeixes() -> void:
	for f in J.peixes:
		var A := Mat.monta(f.p.x, f.p.y, f.p.z, 0, f.yaw, 0, f.tam, f.tam, f.tam)
		var luz := VidaDesenho.luz_em(f.p)
		var lz: float = f.e.t[2]
		var r := sin(f.fase)
		var nome: String = "peixe_" + f.e.nome
		var corpo: Transform3D
		var rabo: Transform3D
		if f.e.nome == "lume":
			corpo = Mat.monta(0, sin(f.fase * .37) * .03, 0, sin(f.fase * .29) * .06, r * .09, sin(f.fase * .5) * .05)
			rabo = Mat.monta(0, .004, .18, sin(f.fase * .6) * .08, sin(f.fase - .8) * -.5, 0)
		elif f.e.get("chao"):
			var onda := sin(f.fase * .6)
			corpo = Mat.monta(0, onda * .02, 0, onda * .04)
			rabo = Mat.monta(0, .01, lz * .48, sin(f.fase * .6 - 1) * .1, r * .16)
			Desenho.parte(nome, "asaD", A * corpo * Mat.monta(.06, 0, 0, 0, 0, onda * .38), luz)
			Desenho.parte(nome, "asaE", A * corpo * Mat.monta(-.06, 0, 0, 0, 0, onda * -.38), luz)
		else:
			corpo = Mat.monta(0, 0, 0, 0, r * .1)
			rabo = Mat.monta(0, 0, lz * .47, 0, sin(f.fase - .7) * -.45)
		Desenho.parte(nome, "corpo", A * corpo, luz)
		Desenho.parte(nome, "rabo", A * corpo * rabo, luz)
static func desenharAve(b: int, x: float, y: float, z: float, yaw: float, t: float, i: int) -> void:
	var f := t * 8 + i * 1.9 + b
	var plana := F.suave(-.2, .5, sin(t * .5 + i * 1.3 + b * 2))
	var bate := lerpf(sin(f) * .75, .12, plana)
	var nome := "ave_%d" % b
	var luz := Vector3(14, 0, 0)
	var C := Mat.monta(x, y, z, 0, yaw, 0, 1.4, 1.4, 1.4) * Mat.monta(0, -sin(f) * .03 * (1 - plana), 0, sin(t * .9 + i) * .06, 0, sin(t * .7 + i * 2) * .12)
	Desenho.parte(nome, "corpo", C, luz)
	Desenho.parte(nome, "asa", C * Mat.monta(.08, .03, -.03, 0, 0, bate), luz)
	Desenho.parte(nome, "asa", C * Mat.monta(-.08, .03, -.03, 0, PI, bate), luz)
