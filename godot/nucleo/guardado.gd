class_name Guardado
# O salvamento da POC: um arquivo só, em %APPDATA%/Terraveu-POC-Godot, longe dos mundos do jogo. As trocas de bloco usam o formato do jogo (3 bytes por troca, em base64), com a mesma chave de chunk.

static var pasta := "user://"

static func gravar(d: Dictionary, ed: Dictionary) -> bool:
	var s := {}
	for k: Vector2i in ed:
		var b := PackedByteArray()
		for i: int in ed[k]: b.append_array([i & 255, i >> 8, ed[k][i]])
		s[str((k.x + 32768) * 65536 + k.y + 32768)] = Marshalls.raw_to_base64(b)
	d.ed = s
	d.formato = 1
	var tmp := pasta.path_join("mundo.json.tmp")
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if not f: return false
	var certo := f.store_string(JSON.stringify(d))
	f.close()
	return certo and DirAccess.rename_absolute(tmp, pasta.path_join("mundo.json")) == OK # troca o arquivo de uma vez: queda no meio não estraga o anterior

# Vazio quando não há mundo salvo. Arquivo ilegível é posto de lado, nunca apagado.
static func ler() -> Dictionary:
	var arq := pasta.path_join("mundo.json")
	if not FileAccess.file_exists(arq): return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(arq))
	if not d is Dictionary or d.get("formato") != 1.0 or not d.has("jogador") or int(d.get("semente", -1)) != int(Regiao.info.semente):
		DirAccess.rename_absolute(arq, pasta.path_join("mundo-ilegivel-%d.json" % Time.get_unix_time_from_system()))
		return {"ilegivel": true}
	var ed := {}
	for k: String in d.ed:
		var n := int(k)
		var c := Vector2i((n >> 16) - 32768, (n & 65535) - 32768)
		var b := Marshalls.base64_to_raw(d.ed[k])
		ed[c] = {}
		for i in range(0, b.size() - 2, 3): ed[c][b[i] | b[i + 1] << 8] = b[i + 2]
	d.ed = ed
	return d
