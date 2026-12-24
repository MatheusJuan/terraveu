extends SceneTree
# As telas do robô e da oficina na página de verdade, com cliques nos botões: os cenários de tela de teste-robos.mjs e teste-oficina.mjs.
#   node godot/ferramentas/telas.mjs --pagina; node godot/ferramentas/vez.mjs leve provas/robos_telas.gd [-- robo pesquisa]
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
var KO := P.chave(0, -5)
func _init() -> void: P.roda(self, ["custo", "fabricador", "robo", "mochila", "opcoes", "todos", "pesquisa", "mesa", "especial", "nome"])

func q(s: String) -> Elem: return Tela_.pagina.q(s)
func todos_(s: String) -> Array: return Tela_.pagina.todos(s)
func txt(s: String) -> String: # o texto todo do elemento, com um espaço entre os pedaços
	var e := q(s)
	return _limpo(e) if e else "<sem %s>" % s
func _limpo(e: Elem) -> String: return " ".join(_txt(e).split(" ", false))
func _txt(e: Elem) -> String: return e.cru + " " if e.tag == "#t" else "" if e.tag == "svg" else "".join(e.filhos.map(_txt))
func clica(s: String) -> bool:
	var e := q(s)
	if not e: return false
	var ligado: bool = not e.atr.has("disabled")
	Tela_.pagina.clicar(e, {"botao": 0, "shift": false})
	return ligado
func aperta(l: String, i: int, shift := false) -> void:
	var e := q('.esp[data-l=%s][data-i="%d"]' % [l, i])
	Tela_.pagina.avisar("mousedown", e, {"botao": 0, "shift": shift, "x": 0, "y": 0})

func robo() -> void:
	P.limpa()
	P.eu(5, 5)
	P.bau(5, 2)
	P.naMao("robo_estacao")
	P.usa(4, 0, 3)
	P.naMao("robo_semeador")
	P.usa(4, .1, 3)
	P.naMao()
	P.usa(4, .3, 3)
	P.confere("Botão direito no robô abre a tela dele", J.tela and J.tela.t == "robo" and J.estado == "tela" and txt(".painel.robo h2") == "Semeador" and "Bateria" in txt(".robo-med") and "50%" in txt(".robo-med") and "Baú a 1 blocos" in txt("[data-linha=bau]"), [J.tela, txt(".painel.robo")])
	P.confere("A tela mostra bagagem, célula, área e o estado, como no jogo", todos_(".robo-bag .esp[data-l=robo]").size() == Robos.RO_TIPOS.semeador.slots and todos_(".esp[data-l=robocel]").size() == 1 and "Área de 9 × 9" in txt("[data-linha=area]") and "0 de 12 regas" in txt(".robo-med"), txt(".painel.robo"))
	var r: Dictionary = Robos.lista[0]
	clica("[data-ro=lig]")
	var a := [r.lig, txt("[data-ro=lig]")]
	clica("[data-ro=lig]")
	P.confere("Ligar e desligar pelo botão", a == [false, "Ligar"] and r.lig and txt("[data-ro=lig]") == "Desligar", a)
	clica("[data-ro=area]")
	P.confere("Marcar área fecha a tela e espera o clique no mundo", J.tela == null and Robos.mira and Robos.mira.q == "area", [J.tela, Robos.mira])
	Robos.mira = null
	Tela_.abrirTela("robo", r.k)
	r.slots[0] = Itens.novo("semente", 5)
	clica("[data-ro=recolher]")
	P.confere("Recolher pela tela devolve robô e bagagem, e fecha", J.tela == null and Robos.lista.is_empty() and P.conta("robo_semeador", [J.j.inv]) == 1 and P.conta("semente", [J.j.inv]) == 5, J.j.inv)

func mochila() -> void:
	P.limpa()
	var r := P.robo("semeador", 4, 3)
	J.j.inv[10] = Itens.novo("semente", 30)
	J.j.inv[11] = {"k": "celula", "n": 1, "c": 40}
	Tela_.abrirTela("robo", r.k)
	aperta("inv", 10, true)
	aperta("inv", 11, true)
	aperta("inv", 0, true)
	var i: int = J.j.inv.find_custom(func(s): return s and s.k == "multi") # Shift só a troca de lugar na mochila
	P.confere("Tela: Shift + clique leva semente e célula; a multiferramenta não entra", P.conta("semente", [r.slots]) == 30 and r.cel[0] and r.cel[0].c == 40 and i >= 0 and P.conta("multi", [r.slots]) == 0, [r.slots, r.cel, J.j.inv])
	aperta("inv", i)
	aperta("robo", 3)
	aperta("robocel", 0)
	var b := [r.slots[3], r.cel[0].k if r.cel[0] else null]
	aperta("inv", i)
	P.confere("Com a multiferramenta no cursor, nem o robô nem a célula a aceitam", b == [null, "celula"] and J.j.inv[i] and J.j.inv[i].k == "multi", [b, J.j.inv[i]])
	aperta("robo", 0)
	var c = J.cursor
	aperta("robo", 4)
	P.confere("Arrastar dentro da bagagem: pega de um espaço e põe no outro", c and c.k == "semente" and J.cursor == null and r.slots[0] == null and r.slots[4] and r.slots[4].n == 30, [c, J.cursor, r.slots])
	aperta("robo", 4, true)
	P.confere("Tela: Shift + clique devolve para a mochila", P.conta("semente", [J.j.inv]) == 30 and P.conta("semente", [r.slots]) == 0, r.slots)
	Tela_.fecharTela()
	P.confere("Fechar a tela volta ao jogo", J.tela == null and J.estado == "jogo" and q(".painel") == null, J.estado)

func fabricador() -> void:
	var usa := {}
	for q in Dados.ler("receitas"): usa[q.k] = q
	var pede := ["semeador", "lenhador", "carregador", "pescador", "cuidador", "sentinela", "escavador", "explorador", "construtor"].map(func(t): return int(usa["robo_" + t].estagio))
	P.confere("Progressão: cinco robôs e a estação no reparo 2, quatro no 3", int(usa.robo_estacao.estagio) == 2 and pede.count(2) == 5 and pede.count(3) == 4, pede)
	P.limpa()
	J.j.fab = 2
	P.por(12, 0, 10, "fabricador")
	Tela_.abrirTela("fab", P.chave(12, 10))
	clica('[data-grupo=Robôs]')
	var n := todos_(".receitas .rec").size()
	P.da([["cobre", 20], ["ferro", 20], ["placa_vidro", 2], ["regador", 1], ["celula", 1]])
	Tela_.atualizarTela()
	for nome in ["Estação de robô", "Semeador"]:
		var b := todos_(".receitas .rec").filter(func(e): return nome in _limpo(e))
		if b: Tela_.pagina.clicar(b[0], {"botao": 0, "shift": false})
	var tem := func(k: String) -> int: return P.conta(k, [J.j.inv])
	P.confere("Fabricador: grupo Robôs com oito receitas, fabrica a estação e o Semeador e cobra o material", n == 8 and tem.call("robo_estacao") == 1 and tem.call("robo_semeador") == 1 and tem.call("cobre") == 12 and tem.call("ferro") == 13 and tem.call("regador") + tem.call("celula") + tem.call("placa_vidro") == 0, [n, J.j.inv])
	Tela_.fecharTela()

func ligadas() -> Array: # [opção: valor escolhido] na tela aberta
	return todos_("[data-op-robo]").map(func(g): return "%s:%s" % [g.dado("op-robo"), "/".join(g.criancas.filter(func(b): return b.tem("on")).map(func(b): return _limpo(b)))])
func opcoes() -> void:
	P.limpa()
	var r := P.robo("semeador", 5, 0)
	Tela_.abrirTela("robo", r.k)
	var antes := ligadas()
	clica("[data-op-robo=cultura] [data-v=cenoura]")
	P.confere("Semeador: escolher a cultura pela tela", antes == ["cultura:O que tiver"] and r.op.cultura == "cenoura" and ligadas() == ["cultura:Cenorava"], [antes, ligadas(), r.op])
	Tela_.fecharTela()
	P.limpa()
	P.bau(4, 0, [["pedra", 9], ["cobre", 9]])
	P.bau(-4, 0)
	r = P.robo("carregador", 0, 4, {"de": P.chave(4, 0), "para": P.chave(-4, 0)})
	Tela_.abrirTela("robo", r.k)
	clica("[data-op-robo=leva] [data-v=pedra]")
	clica("[data-op-robo=leva] [data-v=cobre]")
	var dois: Array = r.op.leva.duplicate()
	clica("[data-op-robo=leva] [data-v=pedra]")
	P.confere("Carregador: filtro de itens liga e desliga; origem e destino escritos", dois == ["pedra", "cobre"] and r.op.leva == ["cobre"] and txt("[data-linha=de]").begins_with("Tira de: Baú pequeno, a ") and txt("[data-linha=para]").begins_with("Leva para: Baú pequeno, a "), [dois, r.op, txt("[data-linha=de]"), txt("[data-linha=para]")])
	Tela_.fecharTela()
	P.limpa()
	r = P.robo("lenhador", 5, 0, {"esp": "serrador"})
	Tela_.abrirTela("robo", r.k)
	antes = ligadas()
	clica('[data-op-robo=tabua] [data-v="1"]')
	var t := txt(".painel.robo")
	P.confere("Serrador: a chave das tábuas começa em Não e liga pela tela; ganho e perda escritos", antes == ["tabua:Não"] and r.op.tabua == "1" and "Entregar em tábuas" in t and "dobro de bateria" in t and "Serrador" in t, [antes, r.op, t])
	Tela_.fecharTela()
	var c := P.robo("lenhador", -5, 0)
	Tela_.abrirTela("robo", c.k)
	P.confere("Lenhador comum não tem chave nenhuma", ligadas().is_empty(), ligadas())
	Tela_.fecharTela()
	r = P.robo("carregador", -5, 3, {"esp": "duplo", "nome": "Trovão <b>"})
	Tela_.abrirTela("robo", r.k)
	P.confere("Baú duplo: os doze espaços à vista, e o nome é texto", todos_(".robo-bag .esp[data-l=robo]").size() == 12 and txt(".painel.robo h2") == "Trovão <b>" and q(".painel.robo h2").criancas.filter(func(e): return e.tag == "b").is_empty(), [todos_(".robo-bag .esp[data-l=robo]").size(), txt(".painel.robo h2")])
	Tela_.fecharTela()

# O que a tela aberta custa por quadro, com nada mudando e com a bateria mudando.
func custo() -> void:
	P.limpa()
	var r := P.robo("semeador", 5, 0)
	var mede := func(vezes: int, f: Callable) -> float:
		var t := Time.get_ticks_usec()
		for i in vezes: f.call()
		return (Time.get_ticks_usec() - t) / 1000.0 / vezes
	Tela_.abrirTela("robo", r.k)
	Tela_.pagina.atualizar()
	var parado: float = mede.call(60, func():
		RoTela.RO_atualizar()
		Tela_.pagina.atualizar())
	var mudando: float = mede.call(30, func():
		r.bat -= 1
		RoTela.RO_atualizar()
		Tela_.pagina.atualizar())
	print("       só o robô: %.2f ms; só a página: %.2f ms; um q(): %.3f ms; opcoes: %.3f ms; ficha: %.3f ms" % ([func():
		RoTela.RO_atualizar(), func(): Tela_.pagina.atualizar(), func(): RoTela.q(".robo-topo i"), func(): RoTela.opcoes(r), func(): RoTela.ficha(r)].map(func(f): return mede.call(40, f))))
	print("       tela do robô: %.2f ms por quadro parada, %.2f ms com a bateria mudando, %.0f ms para abrir" % [parado, mudando, mede.call(5, func():
		Tela_.fecharTela()
		Tela_.abrirTela("robo", r.k)
		Tela_.pagina.atualizar())])
	Tela_.fecharTela()

# Os 27 robôs abrem a tela em cada estado, sem erro e com a frase do estado.
func todos() -> void:
	var ruins := []
	for t in OfRegras.OF_ESP:
		for e in [null] + OfRegras.OF_ESP[t].keys():
			P.limpa()
			P.bau(7, 0, [["tijolo", 20]])
			var r := P.robo(t, 5, 0, {"bauEm": [7, 0]}.merged({"esp": e} if e else {}))
			Tela_.abrirTela("robo", r.k)
			for est in Robos.RO_ESTADOS:
				r.est = est
				RoTela.RO_atualizar()
				if txt(".robo-topo b span") != Robos.RO_ESTADOS[est][0]: ruins.append([t, e, est, txt(".robo-topo b span")])
			if todos_("[data-op-robo]").size() != RoTela.opcoes(r).size() or e and not OfRegras.OF_ESP[t][e].n in txt(".robo-topo"): ruins.append([t, e, txt(".painel.robo")])
			Tela_.pagina.atualizar()
			var caixa := Tela_.pagina.retangulo(q(".painel.robo"))
			if caixa.size.x < 600 or caixa.size.y < 300 or not Rect2(0, 0, 1280, 720).encloses(caixa): ruins.append([t, e, caixa])
			Tela_.fecharTela()
	P.confere("Os 27 robôs abrem a tela em %d estados, com opções, ganho e perda, dentro da janela" % Robos.RO_ESTADOS.size(), ruins.is_empty(), ruins.slice(0, 6))

func pesquisa() -> void:
	P.limpa()
	P.eu(0, 0)
	P.naMao("robo_estacao")
	P.usa(2, 0, 2)
	P.naMao("modulo_pesquisa")
	P.usa(2, .1, 2)
	P.naMao()
	P.usa(2, .8, 2)
	P.confere("Botão direito no terminal abre a pesquisa, com os nove projetos em três ramos", J.tela and J.tela.t == "pesquisa" and todos_(".of-proj").size() == 9 and todos_(".of-ramo").size() == 3, [J.tela, todos_(".of-proj").size()])
	P.confere("Sem material não há botão de estudar; o que falta está escrito", q("[data-of=estudar]") == null and "0/8" in txt(".of-proj[data-t=semeador]"), txt(".of-proj[data-t=semeador]"))
	P.fonte(3, 3, 100)
	P.da([["semente", 10], ["cobre", 3], ["registro_automato", 2]])
	P.anda(1.2)
	var foi := clica(".of-proj[data-t=semeador] [data-of=estudar]")
	P.confere("Estudar pela tela: começa, gasta e mostra o tempo", foi and Oficina.o.estudo and q(".of-proj[data-t=semeador]").dado("estado") == "estudo" and "Em estudo: faltam" in txt(".of-proj[data-t=semeador]") and P.conta("semente", [J.j.inv]) == 2, txt(".of-proj[data-t=semeador]"))
	P.confere("Projeto trancado não aceita registro", q(".of-proj[data-t=construtor] [data-of=registro]") == null and q(".of-proj[data-t=semeador] [data-of=registro]") != null, txt(".of-proj[data-t=construtor]"))
	clica(".of-proj[data-t=semeador] [data-of=registro]")
	P.confere("Registro pela tela: pronto na hora, material de volta", Oficina.o.feitos == ["semeador"] and P.conta("semente", [J.j.inv]) == 10 and "Projeto pronto" in txt(".of-proj[data-t=semeador]"), [Oficina.o, txt(".of-proj[data-t=semeador]")])
	clica("[data-of=recolher]")
	P.confere("Recolher o terminal pela tela", J.tela == null and Oficina.o.modulos.is_empty() and P.conta("modulo_pesquisa", [J.j.inv]) == 1, Oficina.o)

func ergue(sem := []) -> void:
	for v in OfRegras.OF_PLANTA:
		var g: Array = OfRegras.OF_gira(v, 0)
		if not [g[0], g[1], g[2]] in sem: P.por(g[0], g[1], g[2] - 5, "tijolo" if v[3] == "piso" else "viga")
	P.bau(1, -4)
	P.por(0, 0, -5, "robo_estacao")
	P.eu(0, -2.6)
	P.naMao("modulo_montagem")
	P.usa(0, .1, -5)
	P.naMao()
	P.anda(.2)
func abre() -> void:
	J.estado = "jogo"
	P.eu(0, -2.6)
	P.usa(0, .3 if not Oficina.o.modulos[KO].t else .6, -5)
func mesa_() -> Dictionary: return Oficina.o.modulos[KO]
func mesa() -> void:
	P.limpa()
	Oficina.o.feitos = ["semeador"]
	var sem: Array = OfRegras.OF_gira(OfRegras.OF_PLANTA.filter(func(v): return v[3] == "viga")[0], 0).slice(0, 3)
	ergue([sem, [-1, -1, 1]])
	abre()
	P.confere("Oficina incompleta: a tela lista o que falta", J.tela and J.tela.t == "montagem" and "Tijolo de pedra 1" in txt(".of-falta") and "Viga 1" in txt(".of-falta"), txt(".painel.montagem"))
	clica("[data-of=ver]")
	P.por(sem[0], sem[1], sem[2] - 5, "viga")
	P.por(-1, -1, -4, "tijolo")
	P.anda(1.2)
	P.da([["ferro", 4], ["cobre", 4], ["celula", 1], ["regador", 1]])
	abre()
	var op := todos_("[data-of=escolher]").filter(func(b): return not b.atr.has("disabled")).map(func(b): return b.dado("t"))
	clica("[data-of=escolher][data-t=lenhador]")
	var nada = mesa_().t
	clica("[data-of=escolher][data-t=semeador]")
	P.confere("Só o que foi pesquisado pode ser escolhido; quatro encaixes", op == ["semeador"] and nada == null and mesa_().t == "semeador" and todos_(".of-passo").size() == 4 and txt(".montagem h2") == "Montagem: Semeador", [op, nada, txt(".painel.montagem")])
	var foi := clica("[data-of=encaixar]")
	P.confere("Encaixar fecha a tela e solta a garra", foi and J.tela == null and J.estado == "jogo" and Oficina.OF_vis(KO).T != null, J.tela)
	P.anda(9)
	abre()
	P.confere("Encaixe feito aparece marcado, e a montagem sozinha só existe depois da primeira", q('.of-passo[data-e=feito]') != null and "Encaixado" in txt(".of-passo[data-e=feito]") and q("[data-of=tudo]") == null, txt(".painel.montagem"))
	clica("[data-of=desmontar]")
	P.confere("Desmontar pela tela devolve as peças", mesa_().t == null and P.conta("ferro", [J.j.inv]) == 4, J.j.inv)
	Tela_.fecharTela()

func especial() -> void:
	P.limpa()
	ergue()
	J.j.inv[3] = Itens.novo("robo_semeador")
	J.j.inv[3].c = 5
	J.j.inv[5] = Itens.novo("robo_semeador")
	J.j.inv[5].merge({"c": 37, "nome": "Broto"}, true)
	P.da([["placa_vidro", 2], ["cobre", 2]])
	abre()
	var l := todos_("[data-of=por]").map(func(b): return _limpo(b))
	clica('[data-of=por][data-i="5"]')
	P.confere("Com dois Semeadores na mochila, um botão para cada, e vai o escolhido", l.size() == 2 and "Broto" in l[1] and "bateria em 37%" in l[1] and mesa_().robo.nome == "Broto" and txt(".montagem h2") == "Especialização: Broto", [l, txt(".montagem h2")])
	P.confere("Duas opções à vista, com preço; sem o material, não há o que clicar", todos_(".of-duas .of-passo").size() == 2 and todos_("[data-of=esp]").all(func(b): return b.atr.has("disabled")) and not clica("[data-of=esp][data-q=irrigador]") and Oficina.OF_vis(KO).T == null, txt(".of-duas"))
	P.da([["cobre", 1]])
	P.anda(1.2)
	var foi := clica("[data-of=esp][data-q=irrigador]")
	P.anda(9)
	abre()
	P.confere("Encaixar a peça pela tela, e ela aparece como a dele", foi and mesa_().robo.esp == "irrigador" and "Irrigador" in txt(".of-passo[data-e=feito]"), txt(".of-duas"))
	clica("[data-of=semesp]")
	P.confere("Tirar e devolver pela tela", not mesa_().robo.get("esp") and P.conta("placa_vidro", [J.j.inv]) == 2 and P.conta("cobre", [J.j.inv]) == 3 and q("[data-of=semesp]") == null, J.j.inv)
	clica("[data-of=pegar]")
	P.confere("Pegar o robô fecha a tela e devolve o mesmo robô", J.tela == null and mesa_().t == null and J.j.inv.any(func(s): return s and s.get("nome") == "Broto" and s.c == 37), J.j.inv)
	abre()
	clica("[data-of=recolher]")
	P.confere("Recolher a mesa pela tela", J.tela == null and Oficina.o.modulos.is_empty() and P.conta("modulo_montagem", [J.j.inv]) == 1, Oficina.o)

func nome() -> void:
	P.limpa()
	P.eu(0, 0)
	P.por(2, 0, 2, "robo_estacao")
	P.fonte(4, 2)
	var s := Itens.novo("robo_semeador")
	s.merge({"c": 8, "dorme": 1}, true)
	J.j.inv[1] = s
	J.j.sel = 1
	P.usa(2, .1, 2)
	J.j.sel = 0
	var t := P.anda(60, func(): return J.tela != null)
	P.confere("Ao acordar perto de você, ele pede o nome sozinho", t > 0 and J.tela.t == "robo" and txt(".painel h2") == "Semeador acordou" and q("#nomeRobo") != null, [t, J.tela, txt(".painel")])
	q("#nomeRobo").valor = "Zé <b>"
	clica("#escrever button")
	var r: Dictionary = Robos.lista[0]
	P.confere("Batizar pela tela: ele começa a trabalhar", J.tela == null and not r.get("com") and r.nome == "Zé <b>", [J.tela, r.get("nome"), r.get("com")])
	Tela_.abrirTela("robo", r.k)
	P.confere("O nome aparece na tela dele, como texto", txt(".painel.robo h2") == "Zé <b>", txt(".painel.robo h2"))
	Tela_.fecharTela()
