class_name GeradorMundo
extends RefCounted
# J.g: o gerador do jogo, com os nomes de gerador() em src/nucleo.js e os lugares das frentes. As contas são da biblioteca nativa; aqui elas ganham a forma que o jogo espera.
# O mesmo lugar é sempre o mesmo Dictionary, como no original: dá para comparar com is_same e guardar campo nele.
const TIPOS := {"minas": [0, 112], "cavernas": [1, 176], "estruturas": [2, 128], "sinos": [3, 160], "tocas": [4, 224], "crateras": [5, 480], "observatorios": [6, 448]}
var seed_: int
var versao: int
var protege: Dictionary
var _n
var _listas := {}
var _lugares := {}

func _init(semente: int, geracao := 4, protege_ := {}) -> void:
	Blocos.carregar()
	seed_ = semente
	versao = geracao
	protege = protege_
	_n = nativo()

# Outro gerador do mesmo mundo: a memória dele não é dividida, então cada linha de execução precisa do seu.
func nativo():
	var r = Nativo.novo()
	if r == null: return null
	var l := []
	for f in ["chefes", "fenix", "guardiao", "blocos"]:
		var p := PackedInt64Array()
		for k in protege.get(f, []): p.append(int(k))
		l.append(p)
	r.ini(seed_, versao, l[0], l[1], l[2], l[3])
	return r

static func _num(v: float): return int(v) if v == floorf(v) else v

# O que é undefined no original vem null, e a chave sempre existe.
func _coluna(u: PackedFloat64Array) -> Dictionary:
	return {"h": int(u[0]), "bio": int(u[1]), "serra": u[2], "neve": u[3] > 0 if u[3] >= 0 else null, "de": int(u[4]), "para": int(u[5]), "mis": u[6], "pesos": [u[7], u[8], u[9], u[10]], "frio": u[11] > 0, "mar": u[12] > 0 if versao > 1 else null, "mesa": u[13], "oasis": u[14], "brasa": u[15] > 0, "lava": int(u[16]), "vul": u[17] if u[17] >= 0 else null, "centro": [int(u[19]), int(u[20])] if u[18] else null, "poca": u[21] > 0, "tox": u[22] if u[22] >= 0 else null, "raioT": u[23], "mancha_t": u[24], "fundo": int(u[25]), "borda": int(u[26]), "sumi": u[27] if u[27] >= 0 else null, "agua": int(u[28]), "bico": int(u[29]), "solo": Blocos.lista[int(u[30])].k if u[30] else null}
func coluna(x: float, z: float) -> Dictionary: return _coluna(_n.coluna(x, z))
func relevo(x: float, z: float) -> Dictionary: return _coluna(_n.relevo(x, z))
func cavado(x: float, y: float, z: float) -> bool: return _n.cavado(x, y, z) != 0
func nascer() -> Array: return Array(_n.nascer())

func _raro(u: PackedFloat64Array):
	if u.is_empty(): return null
	return _o_mesmo("sum:%d,%d" % [u[0], u[1]], {"x": int(u[0]), "z": int(u[1]), "raio": u[2], "borda": int(u[3]), "fundo": int(u[4]), "queda": u[5]})
func sumidouro(x: float, z: float): return _raro(_n.sumidouro(x, z))
func acharSumidouro(x: float, z: float, alcance := 6): return _raro(_n.acharSumidouro(x, z, alcance))

func arvoresDe(cx: int, cz: int) -> Array:
	var u: PackedFloat64Array = _n.arvoresDe(cx, cz)
	var l := []
	for i in range(0, u.size(), 4): l.append([int(u[i]), int(u[i + 1]), int(u[i + 2]), int(u[i + 3])])
	return l

func minasPerto(x: float, z: float) -> Array: return _perto("minas", x, z)
func cavernasPerto(x: float, z: float) -> Array: return _perto("cavernas", x, z)
func estruturasPerto(x: float, z: float) -> Array: return _perto("estruturas", x, z)
func sinosPerto(x: float, z: float, raio := 1) -> Array: return _perto("sinos", x, z, raio)
func tocasPerto(x: float, z: float, raio := 1) -> Array: return _perto("tocas", x, z, raio)
func craterasPerto(x: float, z: float, raio := 1) -> Array: return _perto("crateras", x, z, raio)
func observatoriosPerto(x: float, z: float, raio := 1) -> Array: return _perto("observatorios", x, z, raio)
func crateraEm(x: float, z: float): return _um("crateras", _n.lugares(7, x, z, 0))
func tocaDaRegiao(x: float, z: float): return _um("tocas", _n.lugares(8, x, z, 0))

func _um(tipo: String, u: PackedFloat64Array):
	var l := _le(tipo, u)
	return l[0] if l else null

func _perto(tipo: String, x: float, z: float, raio := 1) -> Array:
	var t: Array = TIPOS[tipo]
	var k := [tipo, floori(x / t[1]), floori(z / t[1]), raio]
	if not _listas.has(k): _listas[k] = _le(tipo, _n.lugares(t[0], x, z, raio))
	return _listas[k].duplicate()

func _o_mesmo(k: String, o: Dictionary) -> Dictionary: return _lugares.get_or_add(k, o)

func _le(tipo: String, u: PackedFloat64Array) -> Array:
	var l := []
	var i := 0
	while i < u.size():
		var x := int(u[i])
		var z := int(u[i + 1])
		var o := {"x": x, "z": z}
		match tipo:
			"minas":
				o.merge({"h": int(u[i + 2]), "y": int(u[i + 3]), "seg": []})
				if versao >= 3: o.andar = int(u[i + 4])
				var n := int(u[i + 5])
				i += 6
				for s in n:
					var seg := {"x": int(u[i]), "z": int(u[i + 1]), "dx": int(u[i + 2]), "dz": int(u[i + 3]), "n": int(u[i + 4]), "fim": u[i + 5] > 0}
					if versao >= 3: seg.sobe = int(u[i + 6])
					o.seg.append(seg)
					i += 7
			"cavernas":
				o.merge({"y": int(u[i + 2]), "ax": u[i + 3], "az": u[i + 4], "alto": int(u[i + 5]), "cor": "cva"[int(u[i + 6])], "tipo": ["cristal", "vila", "lago"][int(u[i + 7])], "ent": [int(u[i + 8]), int(u[i + 9]), int(u[i + 10])], "pe": [u[i + 11], int(u[i + 12]), u[i + 13]], "sem": int(u[i + 14])})
				i += 15
			"estruturas":
				o.merge({"h": int(u[i + 2]), "tipo": ["ruina", "fazendeiro", "minerador"][int(u[i + 3])]})
				i += 4
			"sinos":
				o.h = int(u[i + 2])
				i += 3
			"tocas":
				o.merge({"y": int(u[i + 2]), "h": int(u[i + 3]), "d": _num(u[i + 4]), "dx": u[i + 5], "dz": u[i + 6]})
				i += 7
			"crateras":
				o.merge({"k": "%d,%d" % [x, z], "y": _num(u[i + 2]), "giro": u[i + 3], "tem": u[i + 4] > 0, "anel": u[i + 5] > 0, "pousos": []})
				for p in 3: o.pousos.append({"x": u[i + 6 + p * 3], "z": u[i + 7 + p * 3], "a": u[i + 8 + p * 3]})
				i += 15
			"observatorios":
				o.merge({"y": int(u[i + 2]), "dx": int(u[i + 3]), "dz": int(u[i + 4])})
				i += 5
		l.append(_o_mesmo("%s:%d,%d" % [tipo, x, z], o))
	return l
