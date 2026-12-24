class_name Gravador
extends RefCounted
# Vídeo do modo fotografia: quadros JPEG e o som do jogo num AVI, escritos em outra linha enquanto grava. O original usa o codificador do navegador (webm); o Godot não traz nenhum para o jogo aberto.
# shortcut: AVI simples, com índice no fim, vai até 2 GB (uns cinco minutos em 1280 × 720). Perto disso, para sozinho; gravar mais pede OpenDML.
const FPS := 30
static var teto := 1900000000
var arquivo := ""
var cheio := false
var pronto := false # o arquivo já está fechado
var quadros := 0
var _v := SubViewport.new()
var _cap := AudioEffectCapture.new()
var _f: FileAccess
var _linha := Thread.new()
var _sinal := Semaphore.new()
var _tranca := Mutex.new()
var _fila := [] # [imagem ou null (repete a anterior), som]
var _acabou := false
var _ini := 0
var _hz := 0
var _indice := PackedByteArray()
var _movi := 0
var _amostras := 0
var _troca := {} # nome → onde o número entra no fim

# Grava a imagem da textura com o material por cima, no tamanho dado.
func comeca(onde: String, pai: Node, textura: Texture2D, tam: Vector2i, por_cima: Material) -> bool:
	arquivo = onde
	_f = FileAccess.open(onde, FileAccess.WRITE)
	if not _f: return false
	tam -= tam % 2
	_v.size = tam
	_v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var t := TextureRect.new()
	t.texture = textura
	t.size = tam
	_v.add_child(t)
	var p := ColorRect.new()
	p.material = por_cima
	p.size = tam
	_v.add_child(p)
	pai.add_child(_v)
	_hz = int(AudioServer.get_mix_rate())
	_cap.buffer_length = 1.0
	AudioServer.add_bus_effect(0, _cap)
	_cabeca(tam)
	_linha.start(_escreve)
	return true
# Uma vez por quadro do jogo.
func quadro() -> void:
	if _acabou: return
	if quadros == 0 and _ini == 0: # a imagem do primeiro quadro ainda não foi desenhada
		_ini = Time.get_ticks_usec()
		_cap.clear_buffer()
		return
	var alvo := (Time.get_ticks_usec() - _ini) * FPS / 1000000
	if alvo <= quadros: return
	var som := _cap.get_buffer(_cap.get_frames_available())
	_tranca.lock()
	while quadros < alvo - 1: # o jogo andou mais devagar que o vídeo
		_fila.append([null, null])
		quadros += 1
	_fila.append([_v.get_texture().get_image() if _fila.size() < 12 else null, som])
	quadros += 1
	_tranca.unlock()
	_sinal.post()
func para() -> void: # o que falta escrever segue na outra linha; pronto diz quando acabou
	if _acabou: return
	_acabou = true
	for i in AudioServer.get_bus_effect_count(0):
		if AudioServer.get_bus_effect(0, i) == _cap:
			AudioServer.remove_bus_effect(0, i)
			break
	_v.queue_free()
	_sinal.post()
func espera() -> void: if _linha.is_started(): _linha.wait_to_finish()

# ---------- arquivo ----------
func _t4(s: String) -> void: _f.store_buffer(s.to_ascii_buffer())
func _n(l: Array) -> void: for x in l: _f.store_32(x)
func _depois(nome: String) -> void:
	_troca[nome] = _f.get_position()
	_f.store_32(0)
func _cabeca(tam: Vector2i) -> void:
	_t4("RIFF")
	_depois("riff")
	_t4("AVI LIST")
	_n([4 + 64 + 124 + 100])
	_t4("hdrlavih")
	_n([56, 1000000 / FPS, 0, 0, 0x110])
	_depois("quadros")
	_n([0, 2, 1 << 20, tam.x, tam.y, 0, 0, 0, 0])
	_t4("LIST")
	_n([4 + 64 + 48])
	_t4("strlstrh")
	_n([56])
	_t4("vidsMJPG")
	_n([0, 0, 0, 1, FPS, 0])
	_depois("quadros2")
	_n([1 << 20, 0xffffffff, 0, 0, tam.x | tam.y << 16])
	_t4("strf")
	_n([40, 40, tam.x, tam.y, 1 | 24 << 16])
	_t4("MJPG")
	_n([tam.x * tam.y * 3, 0, 0, 0, 0])
	_t4("LIST")
	_n([4 + 64 + 24])
	_t4("strlstrh")
	_n([56])
	_t4("auds")
	_n([0, 0, 0, 0, 4, _hz * 4, 0])
	_depois("amostras")
	_n([_hz, 0xffffffff, 4, 0, 0])
	_t4("strf")
	_n([16, 1 | 2 << 16, _hz, _hz * 4, 4 | 16 << 16])
	_t4("LIST")
	_depois("movi")
	_movi = _f.get_position()
	_t4("movi")
func _pedaco(nome: String, b: PackedByteArray) -> void:
	var o := _indice.size()
	_indice.resize(o + 16)
	for i in 4: _indice[o + i] = nome.unicode_at(i)
	_indice.encode_u32(o + 4, 0x10 if b else 0)
	_indice.encode_u32(o + 8, _f.get_position() - _movi)
	_indice.encode_u32(o + 12, b.size())
	_t4(nome)
	_f.store_32(b.size())
	_f.store_buffer(b)
	if b.size() % 2: _f.store_8(0)
func _escreve() -> void:
	var n := 0
	while true:
		_sinal.wait()
		while true:
			_tranca.lock()
			var q = _fila.pop_front()
			_tranca.unlock()
			if q == null: break
			var jpg := PackedByteArray()
			if q[0]:
				q[0].convert(Image.FORMAT_RGB8)
				jpg = q[0].save_jpg_to_buffer(.88)
			_pedaco("00dc", jpg)
			n += 1
			if q[1]:
				var b := PackedByteArray()
				b.resize(q[1].size() * 4)
				for i in q[1].size():
					b.encode_s16(i * 4, int(clampf(q[1][i].x, -1, 1) * 32767))
					b.encode_s16(i * 4 + 2, int(clampf(q[1][i].y, -1, 1) * 32767))
				_pedaco("01wb", b)
				_amostras += q[1].size()
			if _f.get_position() > teto: cheio = true
		if _acabou: break
	var fim := _f.get_position()
	_t4("idx1")
	_f.store_32(_indice.size())
	_f.store_buffer(_indice)
	var tudo := _f.get_position()
	for q in [["riff", tudo - 8], ["quadros", n], ["quadros2", n], ["amostras", _amostras], ["movi", fim - _movi]]:
		_f.seek(_troca[q[0]])
		_f.store_32(q[1])
	_f.close()
	pronto = true
