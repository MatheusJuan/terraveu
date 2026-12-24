class_name VidaPeixes
# Peixes e aves: porte de src/vida.js:92 a 160 e do desenho em src/bichos.js. Oficios.peixes, Oficios.especiePara e Oficios.desenharAves podem chamar estas.

const F = preload("res://vida/fora.gd")
const MAR := 36
static var PEIXES: Array = [] # a tabela vem de gerado/dados/PEIXES.json; onde e pescou são daqui
static func carregar() -> void:
	if not PEIXES: PEIXES = Dados.ler("PEIXES")
static func especie(nome: String) -> Dictionary:
	carregar()
	for e in PEIXES:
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
static func especiePara(prof: int, lugar := {}):
	carregar()
	var l := []
	var soma := 0.0
	lugar = lugar.duplicate()
	lugar.prof = prof
	for e in PEIXES:
		if prof >= e.prof[0] and prof <= e.prof[1] and (BI_ondeLume(lugar) if e.nome == "lume" else not lugar.get("gruta", false)):
			l.append(e)
			soma += e.peso
	if not l: return null
	var s := F.sorte(soma)
	for e in l:
		s -= e.peso
		if s < 0: return e
	return l[0]
# Peixe não vive em queda d'água: no sumidouro a única água nessa altura é a cascata.
static func naAgua(x: float, y: float, z: float) -> bool: return Blocos.NIVEL[Vida.bl(floori(x), floori(y), floori(z))] and not J.g.sumidouro(x, z)
static func peixes(dt: float) -> void:
	var j: Dictionary = J.j
	var gruta: bool = j.p.y < MAR - 12 and not J.livre
	var alto := floori(j.p.y) + 4 if gruta else MAR + 2
	var baixo := alto - 16 if gruta else MAR - 6 # no fundo da terra a água procurada é a dos lagos dali
	if J.peixes.size() < 34:
		for i in 6:
			var a := F.sorte(6.28)
			var d := F.sorte(5, 34)
			var x: float = j.p.x + cos(a) * d
			var z: float = j.p.z + sin(a) * d
			var y := alto
			while y > baixo and not naAgua(x, y, z): y -= 1
			if not naAgua(x, y, z) or not naAgua(x, y - 1, z): continue
			var prof := 1
			while prof < 24 and naAgua(x, y - prof, z): prof += 1
			var e = especiePara(prof, {"x": floori(x), "z": floori(z), "gruta": gruta})
			if not e: continue
			var nado: float = y - prof + 1.25 if e.get("chao") else y - F.sorte(.2, maxf(.4, minf(prof - .6, 6)))
			var yaw := F.sorte(6.28)
			for k in e.n:
				var p := Vida._v(x + (F.sorte(-1.2, 1.2) if k else 0.0), minf(y - .1, nado + (F.sorte(-.4, .4) if k else 0.0)), z + (F.sorte(-1.2, 1.2) if k else 0.0))
				if naAgua(p.x, p.y, p.z): J.peixes.append({"p": p, "e": e, "yaw": yaw + F.sorte(-.3, .3), "fase": F.sorte(9), "tam": F.sorte(.8, 1.2), "vira": F.sorte(1, 3), "alvo": null, "solto": false})
			break
	var fica := []
	for f in J.peixes:
		var p: Vector3 = f.p
		if Vida.hip(p.x - j.p.x, p.z - j.p.z) > 42 or not naAgua(p.x, p.y, p.z): continue
		f.vira -= dt
		if f.vira <= 0:
			f.vira = F.sorte(1.5, 4)
			f.alvo = f.yaw + F.sorte(-1.6, 1.6)
		var susto := p.distance_to(j.p) < 2.5
		var vel: float = f.e.v * (2.8 if susto else 1.0)
		if susto: f.alvo = atan2(j.p.x - p.x, j.p.z - p.z)
		f.yaw += Vida.voltas((f.alvo if f.alvo != null else f.yaw) - f.yaw) * minf(1, dt * 4)
		var nx := p.x - sin(f.yaw) * vel * dt
		var nz := p.z - cos(f.yaw) * vel * dt
		if naAgua(nx - sin(f.yaw) * .4, p.y, nz - cos(f.yaw) * .4): f.p = Vector3(nx, p.y, nz)
		else:
			f.alvo = f.yaw + PI + F.sorte(-.6, .6)
			f.vira = 1.5
		f.fase += dt * (3 + vel * 3)
		fica.append(f)
	J.peixes = fica
# Quem chega a 7 blocos do cardume anota no diário. De manhã, os do mar afundam e somem.
static func BI_cuidarLume(dt: float) -> void:
	if not J.j: return
	var o := Vida.olho()
	var fica := []
	for f in J.peixes:
		if f.e.nome == "lume":
			if not J.j.diario.has("peixelume") and (f.p as Vector3).distance_to(o) < 7: F.registrar("peixelume")
			if not (f.solto or f.p.y < MAR - 14 or F.noite() > .35):
				f.p.y -= dt * .5
				f.tam -= dt * .12
				if f.tam <= .15: continue
		fica.append(f)
	J.peixes = fica

# ---------- desenho ----------
# Uma parte por junta, na mesma conta do original. Modelos peixe_<nome> e ave_<n> em gerado/modelos (fichas-vida.mjs).
static func desenharPeixes(_t: float) -> void:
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
static func desenharAves(t: float) -> void:
	if F.dia() < .35 or J.clima.get("i", 0.0) > .5 or not J.livre: return
	var base = J.j.p if J.j else J.centro
	if base == null: return
	if J.aveC == null or Vida.hip(base.x - J.aveC.x, base.z - J.aveC.z) > 80: J.aveC = base
	J.aveC += (base - J.aveC) * .002
	for b in 3:
		var gira := -1 if b % 2 else 1
		var a := gira * t * (.11 + b * .02) + b * 2.2
		var raio := 18 + b * 9
		var c := Vector3(J.aveC.x + cos(a) * raio, maxf(J.aveC.y, MAR) + 24 + b * 5 + sin(t * .3 + b) * 2, J.aveC.z + sin(a) * raio)
		var yaw := atan2(sin(a) * gira, -cos(a) * gira)
		for i in 3 + b % 2:
			var lado := 1 if i % 2 else -1
			var atras := ceilf(i / 2.0) * 1.3
			var p := Vector3(c.x + cos(yaw) * lado * atras + sin(yaw) * atras, c.y + sin(t * 1.7 + i * 2 + b) * .35, c.z - sin(yaw) * lado * atras + cos(yaw) * atras)
			if Vida.hip(p.x - base.x, p.z - base.z) <= 70: _ave(b, p, yaw, t, i)
	if J.j and J.estado == "jogo" and randf() < .002: F.efeito("ave")
static func _ave(b: int, p: Vector3, yaw: float, t: float, i: int) -> void:
	var f := t * 8 + i * 1.9 + b
	var plana := F.suave(-.2, .5, sin(t * .5 + i * 1.3 + b * 2))
	var bate := lerpf(sin(f) * .75, .12, plana)
	var nome := "ave_%d" % b
	var luz := Vector3(14, 0, 0)
	var C := Mat.monta(p.x, p.y, p.z, 0, yaw, 0, 1.4, 1.4, 1.4) * Mat.monta(0, -sin(f) * .03 * (1 - plana), 0, sin(t * .9 + i) * .06, 0, sin(t * .7 + i * 2) * .12)
	Desenho.parte(nome, "corpo", C, luz)
	Desenho.parte(nome, "asa", C * Mat.monta(.08, .03, -.03, 0, 0, bate), luz)
	Desenho.parte(nome, "asa", C * Mat.monta(-.08, .03, -.03, 0, PI, bate), luz)
