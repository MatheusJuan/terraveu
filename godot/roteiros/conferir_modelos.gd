extends SceneTree
# Confere, no Godot, que cada modelo importado é o do jogo: triângulos, materiais, clipes e o lugar de cada junta em cinco instantes de cada clipe.
# A conta vem do Node (gerado/provas). Uso: godot --headless --path godot --script res://roteiros/conferir_modelos.gd

func _initialize() -> void:
	await process_frame # antes do primeiro quadro a árvore não existe e a animação não chega aos ossos
	var falhas := 0
	var em_pecas := [] # robôs, objetos e chefes: desenhados junta a junta, sem o importador das criaturas
	for arq in DirAccess.get_files_at("res://gerado/provas"):
		var nome := arq.get_basename()
		var prova: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/" + arq))
		var cena: Node = load("res://gerado/modelos/%s.glb" % nome).instantiate()
		root.add_child(cena)
		if not cena.has_meta("manifesto"):
			em_pecas.append(nome)
			cena.free()
			continue
		var man: Dictionary = cena.get_meta("manifesto")
		var esq: Skeleton3D = cena.find_children("*", "Skeleton3D")[0]
		var malha: Mesh = cena.find_children("*", "MeshInstance3D")[0].mesh
		var anim: AnimationPlayer = cena.find_children("*", "AnimationPlayer")[0]
		var tris := 0
		for i in malha.get_surface_count(): tris += malha.surface_get_array_index_len(i) / 3 if malha.surface_get_array_index_len(i) else malha.surface_get_array_len(i) / 3
		var pior := 0.0
		var onde := ""
		for clipe in prova:
			anim.play(clipe)
			for foto in prova[clipe]:
				anim.seek(minf(foto.t, anim.current_animation_length - 0.00001), true)
				for j in foto.juntas:
					var m: Array = foto.juntas[j]
					var g := esq.get_bone_global_pose(esq.find_bone(j))
					var d := maxf(g.origin.distance_to(Vector3(m[9], m[10], m[11])), maxf(g.basis.x.distance_to(Vector3(m[0], m[1], m[2])), maxf(g.basis.y.distance_to(Vector3(m[3], m[4], m[5])), g.basis.z.distance_to(Vector3(m[6], m[7], m[8])))))
					if d > pior:
						pior = d
						onde = "%s em %s, %.2f s" % [j, clipe, foto.t]
		var certo: bool = tris == int(man.triangulos) and malha.get_surface_count() == man.materiais.size() and anim.get_animation_list().size() == man.clipes.size() and pior < 0.002
		falhas += int(not certo)
		print("%s %s: %d de %d triângulos, %d materiais, %d ossos, clipes %s, maior desvio de junta %.4f mm (%s)" % ["ok" if certo else "FALHOU", nome, tris, man.triangulos, malha.get_surface_count(), esq.get_bone_count(), ", ".join(anim.get_animation_list()), pior * 1000, onde])
		cena.free()
	print("fora desta prova, desenhados em peças: ", len(em_pecas), " ", ", ".join(em_pecas))
	print("modelos: ", "tudo certo" if not falhas else "%d com falha" % falhas)
	quit(1 if falhas else 0)
