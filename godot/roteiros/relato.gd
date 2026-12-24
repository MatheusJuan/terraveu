extends Node
# Conta o estado do jogo pela saída, dez vezes por segundo, para ferramentas/prova-alfa.mjs. Só lê; quem joga é o teclado e o mouse da janela.
var _t := 0.0
func _input(e: InputEvent) -> void:
	if e is InputEventKey: print("tecla ", e.as_text_physical_keycode(), " ", "desce" if e.pressed else "sobe", " eco" if e.echo else "", " ", Time.get_ticks_msec())
func _process(dt: float) -> void:
	_t += dt
	if _t < .1: return
	_t = 0.0
	var b := []
	var p: Pagina = Tela_.pagina
	if p and p.raiz:
		for e in p.todos("button"):
			if Pagina._some(e) or e.w <= 0: continue
			var r := p.retangulo(e)
			b.append([e.texto.strip_edges().left(60), int(r.get_center().x), int(r.get_center().y)])
	var d := {"estado": J.estado, "pronto": J.pronto, "botoes": b, "criaturas": J.mobs.size(), "faltas": Falta.vistas.keys()}
	if J.j: d.merge({"p": [J.j.p.x, J.j.p.y, J.j.p.z], "yaw": J.j.yaw, "pit": J.j.pit, "chao": J.j.get("chao"), "vida": J.j.vida, "sel": J.j.sel, "inv": J.j.inv.slice(0, 9).map(func(s): return [s.k, s.n, int(Dados.ler("B").has(s.k))] if s else null), "trocas": J.ed.values().reduce(func(n, v): return n + v.size(), 0), "jato": J.j.get("jato"),
		"alvo": [J.alvo.x, J.alvo.y, J.alvo.z, J.alvo.id, int(J.alvo.n.y)] if J.alvo else null, "bicho": J.alvoMob.t if J.alvoMob else null, "quebra": J.minera.p if J.minera else null, "soltos": J.solto.map(func(o): return [o.s.k, snappedf(J.j.p.distance_to(o.p), .1)]).slice(0, 5), "mole": J.alvo != null and Itens.blocos[J.alvo.id].tipo == 1 and Itens.blocos[J.alvo.id].nivel == 0 and Itens.blocos[J.alvo.id].dureza < 2 and Itens.blocos[J.alvo.id].drop != null, "tela": J.tela.t if J.tela else null, "vista": Corpo_.vistaAtual(), "dia": J.dia, "id": J.id})
	print("@", JSON.stringify(d))
