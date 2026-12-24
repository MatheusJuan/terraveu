extends Control
# Os modelos importados, sobre um chão do jogo, na luz do jogo. Tira uma foto de cada um e sai.
#   godot --path godot res://cenas/galeria.tscn -- --saida=C:/pasta [--so=espreita] [--clipe=anda --t=0.4] [--giro=2.4]

const CENAS := {"jogador": ["parado", 1.0, 3.4, .95], "bolim": ["parado", 1.0, 2.6, .5], "espreita": ["parado", 1.0, 2.9, .5], "lenhador": ["parado", 1.0, 2.9, .6], "fenix": ["pousada", 1.0, 25.0, 4.4], "guardiao": ["parado", 1.0, 8.0, 1.9]}
var tela := Tela.new()

func _ready() -> void:
	var op := {}
	for a in OS.get_cmdline_user_args():
		var p := a.trim_prefix("--").split("=")
		op[p[0]] = p[1] if p.size() > 1 else "1"
	tela.escala = 1.0
	add_child(tela)
	Malhas.preparar(18)
	var chao := MeshInstance3D.new()
	chao.mesh = _chao(Texturas.info.nomes.find("relva_topo"), 14)
	tela.mundo.add_child(chao)
	for k in CENAS:
		if op.has("so") and op.so != k: continue
		var c: Array = CENAS[k]
		var m: Node3D = load("res://gerado/modelos/%s.glb" % k).instantiate()
		tela.mundo.add_child(m)
		var anim: AnimationPlayer = m.find_children("*", "AnimationPlayer")[0]
		anim.play(op.get("clipe", c[0]))
		anim.seek(float(op.get("t", c[1])), true)
		anim.pause()
		var giro := float(op.get("giro", PI * .8))
		var alvo := Vector3(0, c[3], 0)
		tela.camera.fov = 34
		tela.camera.position = alvo + Vector3(sin(giro) * cos(.2), sin(.2), cos(giro) * cos(.2)) * float(c[2])
		tela.camera.look_at(alvo)
		tela.exposicao = 1.05
		for i in 6:
			tela.ceu.aplicar(.2, .004)
			tela.atualizar(0, 1.05)
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		if op.has("saida"):
			DirAccess.make_dir_recursive_absolute(op.saida)
			get_viewport().get_texture().get_image().save_png("%s/%s.png" % [op.saida, k])
			print("foto ", k)
			m.free()
	if op.has("saida"): get_tree().quit()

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
