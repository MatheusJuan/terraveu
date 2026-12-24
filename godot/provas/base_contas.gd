extends SceneTree
func _init() -> void:
	J.j = Base.novoJogador([1.5, 70, -3.5])
	J.j.tal = {"vigor": 2, "folego": 1, "jato": 3}
	var ok: bool = Base.vidaMax() == 24 and is_equal_approx(Base.arMax(), 16.8) and Base.xpPara(3) == 26 and Base.jatoMax() == 7.5 and J.j.inv.size() == 33 and J.j.inv[0].k == "multi" and J.j.p == Vector3(1.5, 70, -3.5) and Base.nomeDoBloco(255) == "robo_estacao" and Base.ehProcessador("fornalha_on") and not Base.ehProcessador("bau")
	for i in 200: ok = ok and Base.sorte(2, 5) >= 2 and Base.sorte(2, 5) < 5 and Base.pega([1, 2]) in [1, 2]
	print("contas da base: ", "certas" if ok else "ERRADAS")
	quit(0 if ok else 1)
