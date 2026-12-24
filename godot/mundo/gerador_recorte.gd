class_name GeradorRecorte
extends RefCounted
# J.g sobre o recorte exportado, para as frentes testarem. shortcut: só conhece a semente e os chunks do recorte (fora dele responde a coluna da borda); sai quando o gerador nativo entrar, com a mesma interface.
const REG := 112
const CAV := 176
const EST := 128
var seed_: int
var versao: int
var _u: PackedFloat32Array
var _f: int
var _l: int
var _x0: int
var _z0: int
var _celas := {} # nome → { Vector2i da região: lugar }
var _sumidouros: Array

func _init(semente: int, geracao := 4, _protege := {}) -> void:
	Regiao.carregar()
	seed_ = semente
	versao = geracao
	var d: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/mundo/lugares.json")))
	var r := int(Regiao.info.raio)
	_l = (2 * r + 1) * 16
	_f = d.campos.size()
	_x0 = (int(Regiao.info.centro[0]) - r) * 16
	_z0 = (int(Regiao.info.centro[1]) - r) * 16
	_u = Texturas.abre("mundo/colunas.gz", _l * _l * _f * 4).to_float32_array()
	_sumidouros = d.sumidouros
	for q in [["minas", REG], ["cavernas", CAV], ["estruturas", EST]]:
		var c := {}
		for o in d[q[0]]: c[Vector2i(floori(float(o.x) / q[1]), floori(float(o.z) / q[1]))] = o
		_celas[q[0]] = c

func _onde(x: float, z: float) -> int: return (clampi(floori(x) - _x0, 0, _l - 1) + clampi(floori(z) - _z0, 0, _l - 1) * _l) * _f

# O que é undefined no original vem null, e a chave sempre existe.
func coluna(x: float, z: float) -> Dictionary:
	var i := _onde(x, z)
	var u := _u
	var bio := int(u[i + 1])
	var centro = [int(u[i + 18]), int(u[i + 19])] if bio >= 6 else null
	return {"h": int(u[i]), "bio": bio, "serra": u[i + 2], "neve": u[i + 3] > 0, "de": int(u[i + 4]), "para": int(u[i + 5]), "mis": u[i + 6], "pesos": [u[i + 7], u[i + 8], u[i + 9], u[i + 10]], "frio": u[i + 11] > 0, "mar": u[i + 12] > 0, "mesa": u[i + 13], "oasis": u[i + 14], "brasa": u[i + 15] > 0, "lava": int(u[i + 16]), "vul": u[i + 17] if u[i + 17] >= 0 else null, "centro": centro, "poca": u[i + 20] > 0, "tox": u[i + 21] if u[i + 21] >= 0 else null, "raioT": u[i + 22], "mancha_t": u[i + 23], "fundo": int(u[i + 24]), "borda": int(u[i + 25]), "sumi": u[i + 26] if u[i + 26] >= 0 else null, "agua": int(u[i + 27]), "bico": int(u[i + 28])}

func relevo(x: float, z: float) -> Dictionary: return coluna(x, z)

func sumidouro(x: float, z: float):
	var i := int(_u[_onde(x, z) + 29])
	return _sumidouros[i] if i >= 0 else null

func nascer() -> Array: return Regiao.info.inicio

func _perto(nome: String, lado: int, x: float, z: float) -> Array:
	var r := Vector2i(floori(x / lado), floori(z / lado))
	var l := []
	for i in range(-1, 2):
		for j in range(-1, 2):
			var o = _celas[nome].get(r + Vector2i(i, j))
			if o: l.append(o)
	return l
func minasPerto(x: float, z: float) -> Array: return _perto("minas", REG, x, z)
func cavernasPerto(x: float, z: float) -> Array: return _perto("cavernas", CAV, x, z)
func estruturasPerto(x: float, z: float) -> Array: return _perto("estruturas", EST, x, z)
