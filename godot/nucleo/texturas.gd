class_name Texturas
# As texturas do jogo, tais como ele as pinta, em três listas de camadas: cor, relevo com brilho e luz, e altura.

static var info: Dictionary
static var cor: Texture2DArray
static var nrm: Texture2DArray
static var alt: Texture2DArray
static var ruido: ImageTexture
static var recorte := PackedByteArray() # por textura: 1 se não pode ir com o chão opaco. É o que Nativo.repartir() espera
static var lava: Array[ImageTexture] = [] # as duas pinturas de uLava e uLava2

static func abre(arquivo: String, tamanho: int) -> PackedByteArray:
	return FileAccess.get_file_as_bytes("res://gerado/" + arquivo).decompress(tamanho, FileAccess.COMPRESSION_GZIP)

static func carregar() -> void:
	if cor: return
	info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
	recorte.resize(256)
	cor = _camadas("cor", 4, Image.FORMAT_RGBA8)
	nrm = _camadas("nrm", 4, Image.FORMAT_RGBA8)
	alt = _camadas("alt", 1, Image.FORMAT_R8)
	var im := Image.create_from_data(256, 256, false, Image.FORMAT_RGBA8, abre("texturas/ruido.gz", 256 * 256 * 4))
	im.generate_mipmaps()
	ruido = ImageTexture.create_from_image(im)
	RenderingServer.global_shader_parameter_set("uRuido", ruido)
	var px := abre("texturas/lava.gz", info.lava.reduce(func(s, l): return s + int(l[0]) * int(l[1]) * 4, 0))
	var em := 0
	for l in info.lava:
		var n := int(l[0]) * int(l[1]) * 4
		var q := Image.create_from_data(int(l[0]), int(l[1]), false, Image.FORMAT_RGBA8, px.slice(em, em + n))
		q.generate_mipmaps()
		lava.append(ImageTexture.create_from_image(q))
		em += n

static func soltar() -> void:
	lava.clear()
	cor = null
	nrm = null
	alt = null
	ruido = null

static func _camadas(nome: String, canais: int, formato: Image.Format) -> Texture2DArray:
	var lado := int(info.lado)
	var n: int = info.nomes.size()
	var px := lado * lado * canais
	var tudo := abre("texturas/%s.gz" % nome, px * n)
	var imagens: Array[Image] = []
	for k in n:
		var im := Image.create_from_data(lado, lado, false, formato, tudo.slice(k * px, (k + 1) * px))
		if nome == "cor": recorte[k] = int(im.detect_alpha() != Image.ALPHA_NONE or k == int(info.magma))
		im.generate_mipmaps()
		imagens.append(im)
	var t := Texture2DArray.new()
	t.create_from_images(imagens)
	return t
