extends SceneTree
# O lado do Godot de godot/ar/lado.mjs: desenha as peças do roteiro, sem mundo, e guarda as fotos.
var tela := Tela.new()

func _init() -> void: _roda.call_deferred()

func _roda() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0].trim_prefix("--roteiro=")))
	root.size = Vector2i(r.janela[0], r.janela[1])
	tela.escala = 1.0
	root.add_child(tela)
	tela.sol.directional_shadow_max_distance = 112
	RenderingServer.directional_shadow_atlas_set_size(1536, false)
	for c in r.cenas:
		for i in 8:
			_monta(c)
			await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		print("foto ", c.nome)
	tela.queue_free()
	await process_frame
	Texturas.soltar()
	quit()

func _mat(l: Array) -> Transform3D: return Transform3D(Vector3(l[0], l[4], l[8]), Vector3(l[1], l[5], l[9]), Vector3(l[2], l[6], l[10]), Vector3(l[3], l[7], l[11]))
func _v(l: Array) -> Vector3: return Vector3(l[0], l[1], l[2])

func _monta(c: Dictionary) -> void:
	tela.camera.position = _v(c.p)
	tela.camera.rotation = Vector3(c.olhar, c.giro, 0)
	tela.camera.fov = c.get("campo", 74)
	RenderingServer.global_shader_parameter_set("uTempo", c.get("tempo", 3.0))
	for p in c.get("pecas", []): Desenho.peca(_mat(p[0]), _v(p[1]), _v(p[2]), p[3] if p.size() > 3 else {})
	for p in c.get("partes", []): Desenho.parte(p[0], p[1], _mat(p[2]), _v(p[3]), int(p[4]) if p.size() > 4 else 0, p[5] if p.size() > 5 else null)
	Desenho.fim_do_quadro()
	tela.ceu.aplicar(c.hora, .0043)
	tela.exposicao = 1.05 + tela.ceu.noite * .85
	tela.atualizar(0, tela.exposicao)
