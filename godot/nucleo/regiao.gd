class_name Regiao
# O recorte do mundo que o pipeline trouxe do jogo: semente, limites, ponto de partida e bioma de cada canto.

static var info: Dictionary
static var _bioma: PackedByteArray

static func carregar() -> void:
	if info: return
	info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/mundo/regiao.json"))
	_bioma = Texturas.abre("mundo/bioma.gz", _lado() * _lado())

static func _lado() -> int: return (2 * int(info.raio) + 1) * 16

static func tem(cx: int, cz: int) -> bool:
	return absi(cx - int(info.centro[0])) <= int(info.raio) and absi(cz - int(info.centro[1])) <= int(info.raio)

# Número do bioma na coluna (0 campina, 7 vulcão). Fora do recorte vale o da borda.
static func bioma(x: float, z: float) -> int:
	var r := int(info.raio)
	var i := clampi(floori(x) - (int(info.centro[0]) - r) * 16, 0, _lado() - 1)
	var j := clampi(floori(z) - (int(info.centro[1]) - r) * 16, 0, _lado() - 1)
	return _bioma[j * _lado() + i]
