class_name Malhador
# A malha de uma faixa de alturas de um chunk: malhar() de src/nucleo.js, na mesma ordem e com os mesmos bytes. Só as árvores ficam de fora: elas vêm prontas do jogo.
# Usada depois de uma edição. A malha inicial é a que o próprio jogo gerou.

const O := [[1, 0, 1], [0, 0, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1], [1, 0, 0]]
const U := [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]]
const V := [[0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, 1, 0]]
const PN: Array[int] = [1, -1, 324, -324, 18, -18]
const PU: Array[int] = [-18, 18, 1, 1, 1, -1]
const PV: Array[int] = [324, 324, -18, 18, 324, 324]
const EU: Array[int] = [2, 2, 0, 0, 0, 0]
const EV: Array[int] = [1, 1, 2, 2, 1, 1]
const CU: Array[int] = [0, 1, 1, 0]
const CV: Array[int] = [0, 0, 1, 1]
const LADO: Array[int] = [1, 1, 0, 2, 1, 1] # textura de cada face: lado, lado, cima, baixo, lado, lado

class Saida:
	var p := PackedVector3Array()
	var d := PackedByteArray()
	var l := PackedByteArray()
	func v(x: float, y: float, z: float, tex: int, nf: int, u: float, w: float, s: float, q: float, f: float, ao: int) -> void:
		p.append(Vector3(x, y, z))
		d.append(tex)
		d.append(nf)
		d.append(int(u) & 255)
		d.append(int(w) & 255)
		l.append(int(s))
		l.append(int(q))
		l.append(int(f))
		l.append(ao)

# plaS é a versão sem mato, da qualidade Baixa.
static func malhar(P: Dictionary) -> Dictionary:
	var m := Malhador.new()
	m._roda(P)
	return {"sol": m.sol, "pla": m.pla, "plaS": m.plaS, "agu": m.agu, "vid": m.vid}

var sol := Saida.new()
var pla := Saida.new()
var plaS := Saida.new()
var agu := Saida.new()
var vid := Saida.new()
var b: PackedByteArray
var LS: PackedByteArray
var LQ: PackedByteArray
var LF: PackedByteArray

func _roda(P: Dictionary) -> void:
	b = P.b
	LS = P.l[0]
	LQ = P.l[1]
	LF = P.l[2]
	var OP := Blocos.VEDA
	var X0: int = P.cx * 16
	var Z0: int = P.cz * 16
	var y0: int = P.y0
	var relva: int = Blocos.num.relva
	var relva_ouro: int = Blocos.num.relva_ouro
	var t_capim: int = Texturas.info.nomes.find("capim")
	var t_capim_ouro: int = Texturas.info.nomes.find("capim_ouro")
	var s4 := PackedFloat64Array([0, 0, 0, 0])
	var q4 := PackedFloat64Array([0, 0, 0, 0])
	var f4 := PackedFloat64Array([0, 0, 0, 0])
	var a4 := PackedInt32Array([0, 0, 0, 0])
	for y in range(y0, int(P.y1) + 1):
		for z in 16:
			for x in 16:
				var i := x + 1 + (z + 1) * 18 + (y - y0 + 1) * 324
				var id := b[i]
				if not id or Blocos.OCULTA[id]: continue
				var tipo := Blocos.TIPO[id]
				if tipo == 1:
					var exposta := false
					var def: Dictionary
					for d in 6:
						var v := i + PN[d]
						var nb := b[v]
						if OP[nb] or nb == id: continue
						if not exposta:
							exposta = true
							def = Blocos.lista[id]
						for c in 4:
							var iu := PU[d] if CU[c] else -PU[d]
							var iv := PV[d] if CV[c] else -PV[d]
							var A := OP[b[v + iu]]
							var C := OP[b[v + iv]]
							var D := OP[b[v + iu + iv]]
							var s := LS[v]
							var q := LQ[v]
							var f := LF[v]
							var n := 1
							if not A:
								s += LS[v + iu]
								q += LQ[v + iu]
								f += LF[v + iu]
								n += 1
							if not C:
								s += LS[v + iv]
								q += LQ[v + iv]
								f += LF[v + iv]
								n += 1
							if not D and not (A and C):
								s += LS[v + iu + iv]
								q += LQ[v + iu + iv]
								f += LF[v + iu + iv]
								n += 1
							s4[c] = s * 17.0 / n
							q4[c] = q * 17.0 / n
							f4[c] = f * 17.0 / n
							a4[c] = 0 if A and C else 3 - A - C - D
						var g := 1 if a4[0] + a4[2] < a4[1] + a4[3] else 0
						var tex := Blocos.TEX[id * 3 + LADO[d]]
						if def.get("var"): tex = int(def["var"][int(Blocos.acaso(41 + y * 6 + d, X0 + x, Z0 + z) * def["var"].size())][LADO[d]])
						var vidro: bool = def.vidro
						var nf := d | 32 if vidro else d | Blocos.FOLHA[id] << 3
						var saida := vid if vidro else sol
						for e in 4:
							var c := e + g & 3
							saida.v(x + O[d][0] + U[d][0] * CU[c] + V[d][0] * CV[c], y + O[d][1] + U[d][1] * CU[c] + V[d][1] * CV[c], z + O[d][2] + U[d][2] * CU[c] + V[d][2] * CV[c], tex, nf, CU[c] * 16, CV[c] * 16, s4[c], q4[c], f4[c], 90 + a4[c] * 55)
						if def.get("relevo"):
							var lista: Array = def.relevo[d]
							for c in lista[int(Blocos.acaso(53 + y * 6 + d, X0 + x, Z0 + z) * lista.size())]: _caixinha(x, y, z, c, v, d ^ 1, false)
					if exposta:
						var a := Blocos.acaso(y * 31 + 7, X0 + x, Z0 + z)
						if Blocos.FOLHA[id]:
							var j := i
							for d in 6:
								var v := i + PN[d]
								if not OP[b[v]] and LS[v] >= LS[j]: j = v
							_cruz(x, y - .22, z, Blocos.TEX[id * 3], j, 1.75, 1.44, a * 1.5, 1, true)
						elif (id == relva or id == relva_ouro) and not b[i + 324] and a < .5:
							_cruz(x, y + 1, z, t_capim if id == relva else t_capim_ouro, i + 324, 1.05, .28 + a * .7, a * 9, 2, true)
					continue
				var def: Dictionary = Blocos.lista[id]
				if def.get("malha"):
					for c in def.malha[int(Blocos.acaso(3, X0 + x, Z0 + z) * 4)]: _caixinha(x, y, z, c, i, 3, not def.firme)
				elif tipo == 2:
					var a := Blocos.acaso(3, X0 + x, Z0 + z)
					var corda: bool = def.k == "corda"
					if def.get("frutos"):
						for c in def.frutos: _caixinha(x, y, z, c, i, -1, true)
					if def.tapete:
						var s := LS[i] * 17
						var q := LQ[i] * 17
						var f := LF[i] * 17
						var h := y + .035
						var t := Blocos.TEX[id * 3]
						for o: Saida in [pla, plaS]:
							o.v(x, h, z + 1, t, 6, 0, 0, s, q, f, 255)
							o.v(x + 1, h, z + 1, t, 6, 16, 0, s, q, f, 255)
							o.v(x + 1, h, z, t, 6, 16, 16, s, q, f, 255)
							o.v(x, h, z, t, 6, 0, 16, s, q, f, 255)
						if def.lado >= 0: _cruz(x, y, z, int(def.lado), i, 1, .46 + a * .1, a * 6, 2)
					else:
						var capim: bool = def.k == "capim"
						var t: int = t_capim_ouro if capim and b[i - 324] == relva_ouro else Texturas.info.nomes.find("arbusto_vazio") if def.get("frutos") else Blocos.TEX[id * 3]
						_cruz(x, y, z, t, i, 1.0 if corda else 1.1, .7 + a * .35 if capim else 1.0, .785 if corda else .5 + a * .6, 0 if corda or def.k == "cristal" else 2)
				elif tipo == 3: _liquido(x, y, z, i, def, OP)
				else: _modelo(x, y, z, i, id, def, OP)

func _cruz(x: float, y: float, z: float, tex: int, i: int, larg: float, alt: float, gira: float, bal: int, mato := false) -> void:
	var s := LS[i] * 17
	var q := LQ[i] * 17
	var f := LF[i] * 17
	var cx := x + .5
	var cz := z + .5
	for k in 2:
		var a := gira + k * PI / 2
		var dx := cos(a) * larg / 2
		var dz := sin(a) * larg / 2
		for o: Saida in [pla] if mato else [pla, plaS]:
			o.v(cx - dx, y, cz - dz, tex, 6 | (bal & 1) << 3, 0, 0, s, q, f, 150)
			o.v(cx + dx, y, cz + dz, tex, 6 | (bal & 1) << 3, 16, 0, s, q, f, 150)
			o.v(cx + dx, y + alt, cz + dz, tex, 6 | bal << 3, 16, 16, s, q, f, 255)
			o.v(cx - dx, y + alt, cz - dz, tex, 6 | bal << 3, 0, 16, s, q, f, 255)

# Um canto de caixa: para cada eixo, o mínimo ou o máximo dela.
func _canto(c: Array, d: int, cu: int, cv: int) -> Vector3:
	return Vector3(c[3 * (O[d][0] + U[d][0] * cu + V[d][0] * cv)], c[1 + 3 * (O[d][1] + U[d][1] * cu + V[d][1] * cv)], c[2 + 3 * (O[d][2] + U[d][2] * cu + V[d][2] * cv)])

func _caixinha(x: int, y: int, z: int, c: Array, li: int, sem: int, balanca: bool) -> void:
	var k := (LS[li] if LS[li] else LS[li + 324]) * 17
	var q := LQ[li] * 17
	var f := LF[li] * 17
	for d in 6:
		if d == sem: continue
		for n in 4:
			var px: float = c[3 * (O[d][0] + U[d][0] * CU[n] + V[d][0] * CV[n])]
			var py: float = c[1 + 3 * (O[d][1] + U[d][1] * CU[n] + V[d][1] * CV[n])]
			var pz: float = c[2 + 3 * (O[d][2] + U[d][2] * CU[n] + V[d][2] * CV[n])]
			sol.v(x + px / 16, y + py / 16, z + pz / 16, int(c[6]), d | 32 | (16 if balanca and py > 4 else 0), CU[n] * 16, CV[n] * 16, k, q, f, 165 if py <= 0 and balanca else 235)

func _altura(i: int, dx: int, dz: int, NIV: PackedByteArray) -> float:
	var s := 0.0
	var n := 0
	for j: int in [i, i + dx, i + dz * 18, i + dx + dz * 18]:
		var v := NIV[b[j]]
		if not v: continue
		if NIV[b[j + 324]]: return 1.0
		s += v / 9.0
		n += 1
	return s / n if n else .88

func _liquido(x: int, y: int, z: int, i: int, def: Dictionary, OP: PackedByteArray) -> void:
	var s := maxi(LS[i], LS[i + 324]) * 17
	var q := LQ[i] * 17
	var f := LF[i] * 17
	var NIV := Blocos.LAVA if def.lava else Blocos.NIVEL
	var saida := sol if def.lava else agu
	var cima := NIV[b[i + 324]]
	var hs := [1.0, 1.0, 1.0, 1.0] if cima else [_altura(i, -1, -1, NIV), _altura(i, 1, -1, NIV), _altura(i, 1, 1, NIV), _altura(i, -1, 1, NIV)]
	for d in 6:
		var nb := b[i + PN[d]]
		if NIV[nb] or (d != 2 and OP[nb]) or (d == 2 and cima): continue
		for n in 4:
			var px: int = O[d][0] + U[d][0] * CU[n] + V[d][0] * CV[n]
			var py: int = O[d][1] + U[d][1] * CU[n] + V[d][1] * CV[n]
			var pz: int = O[d][2] + U[d][2] * CU[n] + V[d][2] * CV[n]
			saida.v(x + px, y + (hs[(2 if pz else 1) if px else (3 if pz else 0)] if py else 0.0), z + pz, int(def.tex[0]), d, CU[n] * 16, CV[n] * 16, s, q, f, 255)

func _modelo(x: int, y: int, z: int, i: int, id: int, def: Dictionary, OP: PackedByteArray) -> void:
	for cx: Array in def.caixas:
		for d in 6:
			if int(cx[8]) >> d & 1: continue
			var borda: bool = cx[d >> 1] == 0 if d % 2 else cx[(d >> 1) + 3] == 16
			var viz := b[i + PN[d]]
			if borda and (OP[viz] or (def.vidro and viz == id)): continue
			var li := i if Blocos.OPAC[id] < 15 else i + PN[d] if Blocos.OPAC[viz] < 15 else i + 324
			var k := (LS[li] if LS[li] else LS[li + 324]) * 17
			for n in 4:
				var p := [cx[3 * (O[d][0] + U[d][0] * CU[n] + V[d][0] * CV[n])], cx[1 + 3 * (O[d][1] + U[d][1] * CU[n] + V[d][1] * CV[n])], cx[2 + 3 * (O[d][2] + U[d][2] * CU[n] + V[d][2] * CV[n])]]
				var pu: float = p[EU[d]]
				var pv: float = p[EV[d]]
				var u := pu if U[d][EU[d]] > 0 else 16 - pu
				if def.porta and d == (5 if def.porta == "x" else 0): u = 16 - u
				var v := pv if V[d][EV[d]] > 0 else 16 - pv
				if cx[7]:
					u = CU[n] * 16
					v = CV[n] * 16
					if d >> 1 == 1:
						for r in range(1, int(cx[7])):
							var a := u
							u = v
							v = 16 - a
				(vid if def.vidro else sol).v(x + p[0] / 16.0, y + p[1] / 16.0, z + p[2] / 16.0, int(cx[6]) if cx[6] >= 0 else int(def.tex[LADO[d]]), d | 32, u, v, k, LQ[li] * 17, LF[li] * 17, 235)
