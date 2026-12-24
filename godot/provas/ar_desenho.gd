extends SceneTree
# Desenho.peca e Desenho.parte: conta de peças, nomes, limites e malhas.  node godot/ferramentas/vez.mjs leve provas/ar_desenho.gd
var ruins := 0
func ve(nome: String, certo: bool, mais = "") -> void:
	if not certo: ruins += 1
	print("ok     " if certo else "FALHOU ", nome, " ", mais)

func _init() -> void:
	var pai := Node.new()
	root.add_child(pai)
	Texturas.carregar()
	Desenho.peca(Transform3D(), Vector3.ONE, Vector3(15, 0, 0)) # antes de abrir: não faz nada e não quebra
	Desenho.abrir(pai)
	ve("luz inteira passa exata", range(16).all(func(a): return range(16).all(func(b): return Desenho.empacota(Vector3(a, b, 15 - a)) == a * 17 + b * 17 * 256 + (15 - a) * 17 * 65536)))
	for i in Desenho.MAX + 5: Desenho.peca(Transform3D(), Vector3(2, 1, 0), Vector3(15, 7, 3), {"brilho": 1.2})
	Desenho.peca(Transform3D(), Vector3.ONE, Vector3.ZERO, {"mao": true, "lado": 3})
	Desenho.parte("viajante", "coxaD", Transform3D(), Vector3.ONE) # junta
	Desenho.parte("viajante", "coxa", Transform3D(), Vector3.ONE) # a parte dela
	Desenho.parte("ro_rosto", "anel", Transform3D(), Vector3.ONE, Desenho.LISA, [1, .5, .2, 1])
	Desenho.parte("multi", "corpo", Transform3D(), Vector3.ONE, Desenho.NA_MAO)
	Desenho.parte("nada", "nada", Transform3D(), Vector3.ONE)
	Desenho.parte("viajante", "nada", Transform3D(), Vector3.ONE)
	var coxa: Desenho.Grupo = Desenho._modelos.viajante.partes.coxa.grupos[0]
	ve("o teto de peças é o do jogo", Desenho._pecas.n == Desenho.MAX)
	ve("junta e parte dão na mesma malha", coxa.n == 2 and coxa.mm.instance_count == 360)
	Desenho.fim_do_quadro()
	ve("no fim do quadro aparece o que foi pedido", coxa.no.visible and coxa.mm.visible_instance_count == 2 and Desenho._pecas.mm.visible_instance_count == Desenho.MAX and coxa.n == 0)
	Desenho.fim_do_quadro()
	ve("quem não foi pedido some", not coxa.no.visible and not Desenho._pecas.no.visible)
	for i in 400: Desenho.parte("ch_solto", "torrao", Transform3D(), Vector3.ONE)
	for i in 400: Desenho.parte("espreita", "peito", Transform3D(), Vector3.ONE)
	ve("a areia do Sandworm vai a 320, e o resto segue em 180", Desenho._modelos.ch_solto.partes.torrao.grupos[0].n == 320 and Desenho._modelos.espreita.partes.peito.grupos[0].n == 180)
	Desenho.fim_do_quadro()
	var quer: Dictionary = Desenho._indice
	var partes := 0
	var t := Time.get_ticks_msec()
	var erradas := []
	for k in quer:
		for q in quer[k].partes:
			partes += 1
			var p = Desenho._parte(k, q)
			if (p.malha.surface_get_array_len(0) if p.malha else 0) != int(quer[k].partes[q][1]): erradas.append(k + "/" + q)
	ve("todas as malhas abrem", erradas.is_empty(), "%d partes em %d ms %s" % [partes, Time.get_ticks_msec() - t, erradas])
	var tri := PackedVector3Array([Vector3.ZERO, Vector3.RIGHT, Vector3.UP])
	for vez in 2:
		Desenho.registrar("eu", "corpo", tri, tri, PackedVector2Array([Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]), PackedFloat32Array([1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0]), PackedVector2Array([Vector2(-1, 0), Vector2(-1, 0), Vector2(-1, 0)]))
		Desenho.parte("eu", "corpo", Transform3D(), Vector3.ONE)
	ve("malha registrada na hora", Desenho._modelos.eu.partes.corpo.grupos[0].n == 2 and Desenho.tem("eu", "corpo") and Desenho.tem("viajante", "coxaD") and not Desenho.tem("eu", "x"))
	t = Time.get_ticks_usec()
	for i in 3000: Desenho.peca(Transform3D(), Vector3(2, 1, 0), Vector3(15, 7, 3), {"brilho": 1.2})
	print("3000 peças: %.2f ms" % ((Time.get_ticks_usec() - t) / 1000.0))
	Desenho.soltar()
	print("%d falhas" % ruins)
	quit(1 if ruins else 0)
