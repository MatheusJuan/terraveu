extends SceneTree
# Fotos das magias no Godot, no palco, na câmera e nos instantes de laboratorio/magias/paleta.mjs, para pôr ao lado das do jogo.  node godot/provas/magia-tela.mjs <pasta> [só estes]
const ORB := {"selo": [.6, 6.6, 3.2, 1.0], "feixe": [.95, 9.5, 3.4, 1.4], "chuva": [2.2, 14.0, 6.0, 3.4], "portal": [.6, 5.2, 2.0, 1.6], "campo": [.6, 10.5, 5.2, 1.0], "coroa": [.6, 5.6, 2.4, 1.7]}
const CENAS := [["noite", .72, "selo", 1.3], ["noite", .72, "selo", 2.02], ["noite", .72, "feixe", 2.0], ["noite", .72, "feixe", 2.45], ["noite", .72, "chuva", 2.45], ["noite", .72, "portal", 1.75], ["noite", .72, "campo", 3.4], ["noite", .72, "coroa", 2.0], ["dia", .2, "selo", 1.3], ["dia", .2, "feixe", 2.0], ["dia", .2, "campo", 3.4]]
const P := Vector3(25.5, 40, 1.5)
var tela := Tela.new()
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var a := OS.get_cmdline_user_args()
	var so: PackedStringArray = a.slice(1)
	DirAccess.make_dir_recursive_absolute(a[0])
	root.size = Vector2i(960, 540)
	tela.escala = 1.0
	root.add_child(tela)
	await process_frame
	Malhas.preparar(18)
	var no := MagiasDesenho.new()
	tela.mundo.add_child(no)
	var chao := MeshInstance3D.new()
	chao.mesh = _chao(18)
	tela.mundo.add_child(chao)
	J.j = {"p": P + Vector3(0, 0, 40), "v": Vector3.ZERO, "h": 1.75, "l": .3}
	Blocos.carregar()
	MagiaFora.troca = {"bloco": func(_x, y, _z): return Blocos.num.pedra if y < 40 else 0, "mirar": func(_o, _d, _l): return null, "ferir": func(_a, _b, _c, _d, _e): pass, "tom": func(_a, _b): pass, "livreEm": func(_a, _b, _c): return false}
	for c in CENAS:
		var nome := "%s-%s-%s" % [c[0], c[2], str(c[3]).replace(".", "")]
		if so and not nome in so: continue
		var o: Array = ORB[c[2]]
		tela.camera.fov = 60
		tela.camera.position = P + Vector3(sin(o[0]) * o[1], o[2], cos(o[0]) * o[1])
		tela.camera.look_at(P + Vector3(0, o[3], 0))
		Magias.abrir()
		_lanca(c[2])
		while Magias.MG_ativas and Magias.MG_ativas[0].idade < c[3]: Magias.tick(1 / 60.0)
		for i in 6:
			RenderingServer.global_shader_parameter_set("uTempo", 40.0)
			tela.ceu.aplicar(c[1], .008)
			var e: float = 1.05 + tela.ceu.noite * .85
			tela.exposicao = e
			tela.atualizar(0, e)
			Magias.desenhar(40.0)
			await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [a[0], nome])
		print("foto ", nome, " anéis ", Magias.nAnel, " fios ", Magias.nFio, " grãos ", Magias.nGrao, " luzes ", Magias.MG_luzN)
	await process_frame # a última foto acorda dentro do desenho; soltar a cena ali derruba o Godot
	tela.free() # solta Ar e Desenho; o resto é o que a cena principal solta ao sair
	Malhas.materiais.clear()
	Texturas.soltar()
	quit()
func _lanca(t: String) -> void:
	match t:
		"feixe": Magias.MG_lanca(t, P + Vector3(-8, 2, 0), {"dir": Vector3(1, 0, .4), "segue": 9.0, "s": 7.0, "mira": func(): return P + Vector3(9, 1.4, 0)})
		"portal": Magias.MG_lanca(t, P, {"dir": Vector3(0, 0, 1), "s": 7.0})
		_: Magias.MG_lanca(t, P, {"s": 7.0})
func _chao(r: int) -> ArrayMesh:
	var p := PackedVector3Array()
	var d := PackedByteArray()
	var l := PackedByteArray()
	var T: Array = Texturas.info.nomes
	for x in range(-r, r):
		for z in range(-r, r):
			var e := Vector2(x + .5, z + .5).length()
			var tex := T.find("basalto" if [1.6, 5.0, 10.0, 14.0].any(func(q): return absf(e - q) < .5) else "tijolo")
			for c in [[0, 1, 0, 0], [1, 1, 16, 0], [1, 0, 16, 16], [0, 0, 0, 16]]:
				p.append(P + Vector3(x + c[0] - .5, 0, z + c[1] - .5))
				d.append_array([maxi(tex, 0), 2, c[2], c[3]])
				l.append_array([255, 0, 0, 255])
	var m := ArrayMesh.new()
	Malhas.juntar(m, p, d, l, "terreno")
	return m
