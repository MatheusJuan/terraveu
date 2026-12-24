extends SceneTree
# Cada golpe toca uma vez só, na descida, e o arco em volta da mira dura a recuperação.   node godot/ferramentas/vez.mjs leve provas/tela_golpe.gd
# O som sai de dois lugares: Jogador_.andarGolpe() (atq.soou) e Corpo_.desenharPecas() (J.golpe acima de J.golpeAnt), para quem só balança a mão.
var ruins := 0
func diz(certo: bool, o: String) -> void:
	print("  certo  " if certo else "  ERRO   ", o)
	ruins += int(not certo)
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	Salvar.pasta = "user://prova-golpe"
	var alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	Salvar.criarMundo("Golpe", "100", 1)
	for i in 3000:
		await process_frame
		if J.pronto: break
	diz(J.pronto, "mundo aberto")
	alfa.set_process(false) # daqui em diante, quem anda o tempo é a prova
	var p := Tela_.pagina
	const DT := 1 / 60.0
	var E := J as Script # atq é da frente jogador: sem ela, a prova acusa, mas o projeto compila
	diz((Jogador_ as Script).has_method("andarGolpe"), "a frente jogador está junta")
	for q in [["mão", null, .5, .2], ["espada", "esp_ferro", .7, .28], ["picareta", "pic_ferro", .9, .38], ["pá", "pa_ferro", .9, .36], ["enxada", "enx_ferro", .9, .38], ["machado", "mac_ferro", 1.1, .45], ["multiferramenta", "multi", .7, .28]]:
		J.j.inv[0] = Itens.novo(q[1]) if q[1] else null
		J.j.sel = 0
		J.mobs = []
		J.alvoMob = null
		J.alvo = null
		J.golpe = 0.0
		J.golpeAnt = 0.0
		E.set("atq", null)
		J.recarga = 0.0
		Jogador_.atacar()
		var toques := []
		var some := -1.0
		var pcts := []
		for n in 90:
			var a = E.get("atq")
			var soou: bool = a != null and a.soou
			Laco.simular(DT)
			a = E.get("atq")
			if a and a.soou and not soou: toques.append(snappedf((n + 1) * DT, .01))
			if J.golpe > (J.golpeAnt if J.golpeAnt else 0.0) + .01: toques.append("de novo em %.2f" % ((n + 1) * DT))
			Corpo_.desenharPecas(DT)
			p.atualizar()
			if Pagina._some(Tela_.S("#recarga")):
				if some < 0: some = (n + 1) * DT
			else: pcts.append(str(Tela_.S("#recarga").linha.get("--p")).to_float())
		if pcts.is_empty() or toques.is_empty():
			diz(false, "%s: sem arco ou sem toque" % q[0])
			continue
		var quer: float = q[2] * .9 * q[3]
		var cresce := true
		for i in range(1, pcts.size()): if pcts[i] <= pcts[i - 1]: cresce = false
		diz(toques.size() == 1 and absf(toques[0] - quer) < .03 and absf(some - q[2]) < .03 and cresce and pcts[0] < 5 and pcts[-1] > 95, "%s: toca em %s (certo %.2f s); arco de %.1f%% a %.1f%%, some em %.2f s (certo %.1f)" % [q[0], toques, quer, pcts[0], pcts[-1], some, q[2]])
	# Balançar a mão sem atacar (quebrar, colocar, usar) toca uma vez, pelo outro caminho.
	J.golpe = 1.0
	var n1 := 0
	for n in 30:
		if J.golpe > J.golpeAnt + .01: n1 += 1
		Corpo_.desenharPecas(DT)
		Laco.simular(DT)
	diz(n1 == 1, "mão que só balança: %d toque" % n1)
	alfa.sair()
	quit(1 if ruins else 0)
