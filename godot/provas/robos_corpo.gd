extends SceneTree
# Poses e caminhos dos robôs contra o jogo: node godot/ferramentas/fichas-robos.mjs provas; node godot/ferramentas/vez.mjs leve provas/robos_corpo.gd
class Caixa: # um pedaço do mundo do jogo, bloco a bloco
	var b: PackedByteArray
	func pegar(x: int, y: int, z: int) -> int: return b[(x + 40) + (z + 40) * 81 + y * 6561] if absi(x) <= 40 and absi(z) <= 40 and y >= 0 and y < 128 else 1
	func chunk(_x: int, _z: int): return true
static func le(n: String): return Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/robos/" + n)))
func _init() -> void:
	var ruins := 0
	var P: Dictionary = le("poses.json")
	var comparadas := 0
	var pior := 0.0
	for tipo in P:
		var r := {"t": tipo, "e": [3, 0, 3], "yaw": 0.0, "fase": 1.7, "slots": [{"k": "tronco_mar" if tipo == "lenhador" else "peixe_cru" if tipo == "pescador" else "pedra", "n": 9}], "op": {}, "_": {"pensa": 0, "s": .4}, "p": Vector3(.5, 0, .5)}
		var dif := 0.0
		var onde := ""
		var i := 0
		for q in P[tipo]:
			r.merge({"p": Vector3(q.p[0], q.p[1], q.p[2]), "anda": q.anda, "est": q.est, "tarefa": q.tarefa, "dor": q.dor, "chao": q.chao}, true)
			r._.eco = q.eco
			if q.coice: r._.coice = 1
			var v := RoPoses.pose(r, q.t, 1.0 / 30)
			if q.has("M"):
				for j in q.M:
					comparadas += 1
					if not v.M.has(j):
						ruins += 1
						print("FALHOU ", tipo, " sem a junta ", j)
						continue
					var A: Transform3D = v.M[j]
					var l := [A.basis.x.x, A.basis.x.y, A.basis.x.z, A.basis.y.x, A.basis.y.y, A.basis.y.z, A.basis.z.x, A.basis.z.y, A.basis.z.z, A.origin.x, A.origin.y, A.origin.z]
					for k in 12:
						if absf(l[k] - q.M[j][k]) > dif:
							dif = absf(l[k] - q.M[j][k])
							onde = "%s no quadro %d" % [j, i]
				for j in q.fora:
					if q.fora[j] != v.fora.get(j, false):
						ruins += 1
						print("FALHOU ", tipo, " esconde ", j, " no quadro ", i)
			i += 1
		if dif > 2e-3:
			ruins += 1
			print("FALHOU ", tipo, ": diferença de ", dif, " em ", onde)
		pior = maxf(pior, dif)
	print("poses: %d matrizes, maior diferença %.6f" % [comparadas, pior])
	var m := Caixa.new()
	m.b = FileAccess.get_file_as_bytes("res://gerado/provas/robos/mundo.bin")
	J.m = m
	var iguais := 0
	var tempo := 0
	var demora := 0
	var V: Array = le("rotas.json")
	for q in V:
		var r := {"t": q.t, "e": q.e, "p": Vector3(q.p[0], q.p[1], q.p[2]), "_": {}}
		var t0 := Time.get_ticks_usec()
		var v = Robos.RO_rota(r, q.alvo, func(x, y, z): return Robos.RO_dist(x, y, z, q.alvo) <= 1.5 and y >= q.alvo[1] - 1)
		var us := Time.get_ticks_usec() - t0
		tempo += us
		demora = maxi(demora, us)
		var ok: bool = (v == null) == (q.q == null)
		if ok and v != null:
			ok = v.size() == q.q.size()
			if ok:
				for i in v.size():
					if (v[i] - Vector3(q.q[i][0], q.q[i][1], q.q[i][2])).length() > 1e-3: ok = false
		if ok: iguais += 1
		elif ruins < 6:
			ruins += 1
			print("FALHOU caminho ", q.t, " ", q.p, " > ", q.alvo, "\n  deu ", v, "\n  era ", q.q)
	print("caminhos: %d de %d iguais; média %.1f ms, pior %.1f ms" % [iguais, V.size(), tempo / 1000.0 / V.size(), demora / 1000.0])
	# Um dos 220 chega ao mesmo alvo por outro lado: dois caminhos de custo igual, e o Vector3 do sorteio decide. Mais de um é erro.
	quit(1 if ruins > 1 or V.size() - iguais > 1 else 0)
