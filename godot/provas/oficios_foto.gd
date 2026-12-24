extends SceneTree
# Fotos do corpo, para olhar: node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs"  → godot/saida/oficios/*.png
var tela := Tela.new()
var saida := ""
var so := ""
var tempo := 5.0
class Vazio:
	func pegar(_x, _y, _z) -> int: return 0
	func luz(_x, _y, _z, k: int) -> int: return [15, 0, 0][k]
	func chunk(_x, _z): return null
func novo(k, mk := 0): return {"k": k, "n": 1, "mk": mk} if k else null
func pessoa(x: float, z: float, yaw: float, o := {}) -> Dictionary:
	var m := {"p": Vector3(x, 0, z), "v": Vector3.ZERO, "yaw": yaw, "pit": 0.0, "chao": true, "golpe": 0.0, "item": null, "esq": null, "veste": null, "semente": x}
	m.merge(o, true)
	return m
func olha(de: Vector3, para: Vector3, fov: float) -> void:
	tela.camera.fov = fov
	tela.camera.position = de
	tela.camera.look_at(para)
func foto(nome: String, desenha: Callable, hora := .2) -> void:
	if so and not so in nome: return
	for i in 8:
		tempo += .016
		tela.ceu.aplicar(hora, .004)
		tela.atualizar(0, 1.05)
		Partes.novo_quadro = true # como Corpo_.desenharPecas: quem saiu de cena some, mesmo num quadro sem gente
		desenha.call()
		Desenho.fim_do_quadro()
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [saida, nome])
	print("foto ", nome)
func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--saida="): saida = a.trim_prefix("--saida=")
		if a.begins_with("--so="): so = a.trim_prefix("--so=")
	tela.escala = 1.0
	root.add_child(tela)
	await process_frame
	Malhas.preparar(18)
	var chao := MeshInstance3D.new()
	chao.mesh = _chao(Texturas.info.nomes.find("relva_topo"), 14)
	tela.mundo.add_child(chao)
	J.m = Vazio.new()
	J.estado = "jogo"
	J.j = {"mod": {"pic": 3, "mac": 2, "pa": 1, "esp": 4, "enx": 1, "las": 5}, "inv": [null, novo("lasca")], "sel": 0, "mao2": [null], "veste": [null, null, null], "yaw": 0.0, "pit": 0.0, "p": Vector3(0, 0, 9), "v": Vector3.ZERO, "anda": 0.0, "ritmo": 0.0, "agacha": false}
	Partes.cam = tela.camera
	Partes.carregar()
	var luz := Vector3(15, 0, 0)
	var sk: Array = Partes.info.SKINS
	var pad := Gente.aparenciaValida()
	var gente := [[pessoa(-3.2, 0, 2.8), pad], [pessoa(-2.1, 0, 3.4, {"item": "pic_ferro"}), sk[1]], [pessoa(-1.0, 0, 3.0, {"item": "multi"}), pad.merged({"corte": "moicano", "cabelo": "#7ff0cf"}, true)], [pessoa(.1, 0, 3.3, {"veste": [novo("elmo_ferro", 3), novo("peito_ferro", 3), novo("bota_ferro", 3)], "item": "esp_prisma"}), pad], [pessoa(1.2, 0, 3.3, {"veste": [novo("coroa_veu"), novo("peito_prisma", 2), null], "esq": "lanterna"}), sk[2]], [pessoa(2.3, 0, .3, {"item": "fornalha"}), sk[3]], [pessoa(3.3, 0, 2.9, {"item": "flor_lilas", "comendo": false}), pad.merged({"corte": "crespo", "pele": "#553526"}, true)]]
	olha(Vector3(0, 1.5, 6.2), Vector3(0, .85, 0), 40)
	await foto("1-gente", func():
		for q in gente: Gente.desenharPessoa(q[0], q[1], tempo, .016, luz))
	var faz := {"tipo": "fazendeiro", "falando": false, "semente": 2.1}
	var mi := {"tipo": "minerador", "falando": true, "semente": 3.7}
	olha(Vector3(0, 1.4, 4), Vector3(0, .9, 0), 40)
	await foto("2-mercadores", func():
		Gente.desenharMercador(faz, Vector3(-.8, 0, 0), PI, tempo, luz)
		Gente.desenharMercador(mi, Vector3(.8, 0, 0), PI, tempo, luz))
	var itens: Array = Dados.ler("itens").keys().filter(func(k): return not Dados.ler("itens")[k].get("base") and not Dados.ler("itens")[k].get("ovo"))
	olha(Vector3(0, 9.5, 9), Vector3(0, 0, .3), 48)
	await foto("3-itens", func():
		for i in itens.size(): Corpo_.pecaItem(itens[i], Mat.monta((i % 18 - 8.5) * .72, .5, (i / 18 - 6) * .78, .25, .6, 0, .5, .5, .5), luz))
	J.troca = 1.0
	tela.camera.position = Vector3(0, 1.6, 9)
	tela.camera.rotation = Vector3(-.05, 0, 0)
	tela.camera.fov = 74
	for k in [null, "pic_ferro", "multi", "tabua", "vara", "estilingue", "lanterna", "pao"]:
		await foto("4-mao-" + (k if k else "vazia"), func(): Maos.desenharMaos(tempo, novo(k)))
	J.golpe = .55
	J.j.veste = [null, novo("peito_ferro", 3), null]
	await foto("5-golpe-espada", func(): Maos.desenharMaos(tempo, novo("esp_ferro")))
	Partes.soltar()
	quit()
func _chao(tex: int, r: int) -> ArrayMesh:
	var p := PackedVector3Array()
	var d := PackedByteArray()
	var l := PackedByteArray()
	for x in range(-r, r):
		for z in range(-r, r):
			for c in [[0, 1, 0, 0], [1, 1, 16, 0], [1, 0, 16, 16], [0, 0, 0, 16]]:
				p.append(Vector3(x + c[0], 0, z + c[1]))
				d.append_array([tex, 2, c[2], c[3]])
				l.append_array([255, 0, 0, 255])
	var m := ArrayMesh.new()
	Malhas.juntar(m, p, d, l, "terreno")
	return m
