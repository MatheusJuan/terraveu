extends SceneTree
# O corpo da serpente, gomo a gomo, contra a pose do jogo com rastro e golpe. Gabarito: node godot/vida/gabarito-serpente.mjs
func _initialize() -> void:
	await process_frame
	Vida.liga()
	var g: Array = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas-vida/serpente.json"))
	var b := Boneco.novo("serpente")
	var pior := 0.0
	var onde := ""
	var m := {"t": "serpente", "d": Vida.MOB.serpente, "p": Vector3.ZERO, "v": Vector3.ZERO, "yaw": 0.0, "golpe": null, "golpeT": 0.0, "trilha": [], "anda": 0.0, "chao": true, "fase": 1.3, "filhote": 0.0}
	for q in g:
		m.p = Vector3(q.p[0], q.p[1], q.p[2])
		m.yaw = q.yaw
		m.golpe = q.golpe if q.golpe else null
		m.golpeT = q.golpeT
		m.anda = q.anda
		m.trilha = q.trilha.map(func(v): return Vector3(v[0], v[1], v[2]))
		var e := VidaDesenho.estado(m, q.dt)
		VidaDesenho._serpente(m, e, b)
		b.passo(q.dt)
		VidaDesenho._dt = q.dt if q.n else 0.0 # no jogo, o primeiro quadro não tem quanto andou
		VidaDesenho._corpo_da_serpente(m, e, b, q.t)
		if not q.get("M"): continue
		for i in 11:
			var nome := "cauda" if i == 10 else "s%d" % i
			var M: Array = q.M[nome]
			var G := b.esq.get_bone_global_pose(b.esq.find_bone(nome))
			var ass: Vector3 = VidaDesenho._assada[i]
			var d := maxf(G.origin.distance_to(Vector3(M[12], M[13], M[14])), maxf((G.basis.x * ass.x).distance_to(Vector3(M[0], M[1], M[2])), (G.basis.z * ass.z).distance_to(Vector3(M[8], M[9], M[10]))))
			if d > pior:
				pior = d
				onde = "%s no quadro %d" % [nome, q.n]
	print("%s serpente: maior desvio de gomo %.1f mm (%s)" % ["ok    " if pior < .02 else "FALHOU", pior * 1000, onde])
	Vida.solta()
	quit(0 if pior < .02 else 1)
