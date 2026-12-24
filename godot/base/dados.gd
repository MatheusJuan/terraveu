class_name Dados
# Tabelas do jogo exportadas por godot/ferramentas/dados.mjs. Número inteiro volta como int: o JSON do Godot daria float.
static var _lidos := {}
static func ler(nome: String):
	if not _lidos.has(nome): _lidos[nome] = inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/dados/%s.json" % nome)))
	return _lidos[nome]
static func inteiros(v):
	match typeof(v):
		TYPE_FLOAT: return int(v) if v == floorf(v) and absf(v) < 9e15 else v
		TYPE_ARRAY: return v.map(inteiros)
		TYPE_DICTIONARY:
			for k in v: v[k] = inteiros(v[k])
	return v
