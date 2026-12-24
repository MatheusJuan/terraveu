extends SceneTree
# A oficina de autômatos: os cenários de teste-oficina.mjs. Os botões da tela são chamados pela função que cada um chama. node godot/ferramentas/vez.mjs leve provas/robos_oficina.gd -- montagem esp
const P := preload("res://provas/robos_bancada.gd")
const X0 := P.X0
const Y := P.Y
const Z0 := P.Z0
const PARTES := ["pesquisa", "oficina", "montagem", "vizinhos", "despertar", "nove", "esp", "pecas"]
var KO := P.chave(0, -5)
func _init() -> void: P.roda(self, PARTES)

func ergue(d := 0, sem := []) -> void:
	for q in OfRegras.OF_PLANTA:
		var v: Array = OfRegras.OF_gira(q, d)
		if not [v[0], v[1], v[2]] in sem: P.por(v[0], v[1], v[2] - 5, "tijolo" if q[3] == "piso" else "viga")
	if not "bau" in sem: P.bau(1, -4)
	P.por(0, 0, -5, "robo_estacao")
	P.eu(0, -2.6)
	P.naMao("modulo_montagem")
	P.usa(0, .1, -5)
	P.naMao()
	P.anda(.2)
func mesa(): return Oficina.o.modulos.get(KO)
func vis() -> Dictionary: return Oficina.OF_vis(KO)
func cofre() -> Array: return P.baude(1, -4)
func tudo(k: String) -> int: return P.conta(k, [J.j.inv, cofre(), P.soltos()])
func soma(k: String) -> int: return tudo(k) + (P.conta(k, mesa().pago) if mesa() else 0)
func acha(k: String): # o item na mochila, por identidade
	for s in J.j.inv:
		if s and s.k == k: return s
	return null
func onde(f: Callable) -> int:
	for i in J.j.inv.size():
		if J.j.inv[i] and f.call(J.j.inv[i]): return i
	return -1
func mesaDaMochila() -> void: # põe na estação a mesa que está na mochila, sem perder o que estava na mão
	var i := onde(func(s): return s.k == "modulo_montagem")
	var era = J.j.inv[1]
	J.j.inv[1] = J.j.inv[i]
	J.j.inv[i] = era
	J.j.sel = 1
	P.eu(0, -2.6)
	P.usa(0, .1, -5)
	J.j.sel = 0
	P.anda(.2)
func parou() -> bool: return vis().T == null
func diz(s) -> String: return "%s/%s/%s/%s" % [s.k, s.get("nome", ""), str(roundi(s.c)) if s.has("c") else "", s.get("esp", "")] if s else ""
func meus() -> Array:
	var l: Array = J.j.inv.filter(func(s): return s and s.k.begins_with("robo_s")).map(diz)
	l.sort()
	return l

func pesquisa() -> void:
	P.limpa()
	P.eu(0, 0)
	P.naMao("robo_estacao")
	P.usa(2, 0, 2)
	P.naMao("modulo_pesquisa")
	P.usa(2, .1, 2)
	var k := P.chave(2, 2)
	P.confere("Terminal posto pela mão na estação", Oficina.o.modulos.get(k, {}).get("m") == "pesquisa" and J.j.inv[1] == null, Oficina.o)
	P.naMao()
	var g := P.fonte(3, 3, 100)
	P.da([["semente", 10], ["cobre", 3]])
	var foi := Oficina.OF_estuda(k, "semeador")
	P.confere("Estudar: tira 8 sementes, 2 cuprel e 15 de energia, uma vez, e começa", foi and not Oficina.OF_estuda(k, "semeador") and Oficina.o.estudo.t == "semeador" and P.conta("semente", [J.j.inv]) == 2 and P.conta("cobre", [J.j.inv]) == 1 and absf(g.en - 85) < .01, [foi, Oficina.o, g])
	P.anda(20)
	var resta: float = Oficina.o.estudo.resta
	P.reabre()
	P.confere("Guardar, sair e voltar: o estudo continua de onde parou e o terminal fica", absf(Oficina.o.estudo.resta - resta) < 1e-3 and Oficina.OF_mod(k).m == "pesquisa", [resta, Oficina.o])
	J.j.p = Vector3(X0 + 420, Y + 30, Z0)
	var t := P.anda(90, func(): return Oficina.o.estudo == null, .1)
	P.confere("O estudo termina sozinho com você a 420 blocos", t > 20 and Oficina.o.feitos == ["semeador"], [t, Oficina.o])
	P.eu(0, 0)
	J.j.inv.fill(null)
	P.da([["tabua", 12], ["cobre", 4], ["registro_automato", 2]])
	Oficina.OF_estuda(k, "lenhador")
	var meio := [Oficina.o.estudo.t if Oficina.o.estudo else null, P.conta("tabua", [J.j.inv])]
	Oficina.OF_usaRegistro("lenhador")
	P.confere("Registro no projeto em estudo: pronto na hora, material de volta, um registro a menos", meio == ["lenhador", 0] and P.conta("tabua", [J.j.inv]) == 12 and P.conta("registro_automato", [J.j.inv]) == 1 and Oficina.o.feitos == ["semeador", "lenhador"] and Oficina.o.estudo == null and not Oficina.OF_usaRegistro("construtor"), [meio, Oficina.o, J.j.inv])
	Oficina.OF_tiraModulo(k)
	P.confere("Recolher devolve o módulo e deixa a estação livre", Oficina.o.modulos.is_empty() and P.conta("modulo_pesquisa", [J.j.inv]) == 1 and P.pega(2, 0, 2) == "robo_estacao", Oficina.o)
	P.naMao("modulo_pesquisa")
	P.usa(2, .1, 2)
	P.naMao("robo_construtor")
	P.usa(2, .8, 2)
	P.confere("Estação com terminal não aceita robô", Robos.lista.is_empty() and J.j.inv[1] and J.j.inv[1].k == "robo_construtor", Robos.lista)
	var f: Array = Oficina.o.feitos.duplicate()
	f.sort()
	P.confere("Robô na mochila vale a pesquisa dele e dos anteriores", f == ["carregador", "construtor", "lenhador", "semeador"], f)
	P.naMao()
	Construir.quebrar(X0 + 2, Y, Z0 + 2, true)
	var l := P.soltos().map(func(s): return s.k)
	l.sort()
	P.confere("Estação quebrada devolve terminal e estação", l == ["modulo_pesquisa", "robo_estacao"] and Oficina.o.modulos.is_empty(), l)
	P.limpa()
	P.eu(0, 0)
	P.naMao("robo_estacao")
	P.usa(2, 0, 2)
	P.naMao("modulo_pesquisa")
	P.usa(2, .1, 2)
	P.naMao()
	P.da([["semente", 8], ["cobre", 2], ["celula", 1]])
	acha("celula").c = 40
	Oficina.OF_estuda(k, "semeador")
	P.confere("Sem gerador, a célula da mochila paga o estudo", Oficina.o.estudo and absf(acha("celula").c - 25) < .01, acha("celula"))
	P.eu(2, 1.7)
	P.anda(.6)
	var d := Vector2(J.j.p.x - X0 - 2.5, J.j.p.z - Z0 - 2.5).length()
	P.confere("O corpo do terminal não deixa atravessar", d > .55, d)

func oficina() -> void:
	P.limpa()
	Oficina.o.feitos = ["semeador"]
	ergue(1, ["bau", [2, 2, 0], [-1, -1, 1]])
	var v = vis().of
	P.confere("Mesa posta pela mão numa oficina incompleta: diz o que falta", mesa() and mesa().m == "montagem" and v and v.d == 1 and v.falta.size() == 3 and not v.pronta, v)
	P.por(2, 2, -5, "viga")
	P.por(-1, -1, -4, "tijolo")
	P.naMao("bau")
	P.usa(1, 0, -4)
	P.naMao()
	P.anda(.2)
	var l := [vis().of.pronta]
	for q in [[2, 2, -5, 0], [2, 2, -5, "viga"], [0, 1, -5, "tijolo"], [0, 1, -5, 0]]:
		P.por(q[0], q[1], q[2], q[3])
		P.anda(.1)
		l.append(vis().of.pronta)
	P.confere("Última peça no lugar acende a oficina; tirar uma apaga; tampar apaga; repor acende de novo", P.pega(1, 0, -4).begins_with("bau") and l == [true, false, true, false, true] and mesa(), [P.pega(1, 0, -4), l])

func montagem() -> void:
	P.limpa()
	Oficina.o.feitos = ["semeador"]
	ergue(2)
	cofre()[0] = Itens.novo("cobre", 4)
	P.da([["ferro", 6], ["regador", 1], ["celula", 1]])
	acha("celula").c = 77
	var pode := OfRegras.OF_MONTA.keys().filter(func(t): return Oficina.OF_sabe(t))
	P.confere("Só o que foi pesquisado pode ser escolhido", pode == ["semeador"] and not Oficina.OF_escolhe(KO, "lenhador") and Oficina.OF_escolhe(KO, "semeador"), pode)
	Oficina.OF_encaixa(KO)
	P.anda(4.5)
	var ar := [soma("ferro"), P.conta("ferro", [J.j.inv]), mesa().passo]
	P.anda(4.5)
	P.confere("Chassi: com a peça no ar nada saiu da mochila; no encaixe saem 4 ferrites", ar == [6, 6, 0] and [soma("ferro"), P.conta("ferro", [J.j.inv]), mesa().passo] == [6, 2, 1] and parou(), [ar, mesa(), vis().T])
	Oficina.OF_encaixa(KO)
	P.anda(3.6)
	ar = [soma("cobre"), vis().T]
	P.reabre()
	P.anda(.2)
	P.confere("Sair e voltar com a garra no ar: a mesa fica no mesmo encaixe e nada se perde", ar[0] == 4 and ar[1] > 3 and soma("cobre") == 4 and soma("ferro") == 6 and mesa().passo == 1 and mesa().t == "semeador" and parou() and vis().of.pronta, [ar, mesa()])
	Oficina.OF_encaixa(KO)
	P.anda(4)
	var guardado = cofre()[0]
	cofre()[0] = null
	P.anda(5)
	P.confere("Tirou o material com a garra no ar: ela volta vazia e nada é gasto", mesa().passo == 1 and parou(), mesa())
	cofre()[0] = guardado
	Oficina.OF_encaixa(KO)
	J.j.p = Vector3(X0 + .5, Y + .01, Z0 + 14)
	P.anda(9)
	var espera: int = mesa().passo
	P.eu(0, -2.6)
	P.anda(4)
	P.confere("Peça sai do baú da oficina; de longe, a garra espera você voltar", espera == 1 and mesa().passo == 2 and soma("cobre") == 4 and P.conta("cobre", [cofre()]) == 0, [espera, mesa()])
	Oficina.OF_encaixa(KO)
	P.anda(9, func(): return vis().T > OfRegras.OF_T.encaixa - .2)
	Oficina.OF_mexe(KO)
	var certo: int = mesa().acertos
	P.anda(4)
	var tres: int = mesa().passo
	Oficina.OF_encaixa(KO)
	P.anda(9, func(): return vis().T > OfRegras.OF_T.encaixa - .9)
	Oficina.OF_mexe(KO)
	P.anda(5)
	P.confere("Toque no momento certo vale; errar não custa nada", certo == 1 and tres == 3 and mesa().acertos == 1 and mesa().pronto, [certo, tres, mesa()])
	P.usa(0, .7, -5)
	var s = acha("robo_semeador")
	P.confere("Semeador pronto: sai dormindo, com a receita inteira gasta e nada além", s and s.dorme == 1 and s.c == 8 and mesa().t == null and ["ferro", "cobre", "celula", "regador"].map(soma) == [2, 0, 0, 0] and Oficina.o.montou == ["semeador"], [s, mesa(), ["ferro", "cobre", "celula", "regador"].map(soma)])
	J.j.inv[onde(func(q): return q.k == "robo_semeador")] = null
	P.da([["ferro", 2], ["cobre", 4], ["celula", 1], ["regador", 1]])
	Oficina.OF_escolhe(KO, "semeador")
	for i in 4:
		Oficina.OF_encaixa(KO)
		P.anda(9, func(): return not parou() and vis().T >= OfRegras.OF_T.encaixa + .12)
		P.usa(0, .7, -5)
		if i < 3: P.anda(4)
	var logo := [mesa().acertos, mesa().pronto, mesa().t, P.conta("robo_semeador", [J.j.inv])]
	P.anda(3)
	P.usa(0, .7, -5)
	s = acha("robo_semeador")
	P.confere("Clique um pouco atrasado também conta, e no último encaixe não leva o robô antes da hora", logo == [4, true, "semeador", 0] and s and s.c == 32 and mesa().t == null, [logo, s])
	J.j.inv.fill(null)
	P.da([["ferro", 4], ["cobre", 4], ["celula", 1], ["regador", 1]])
	Oficina.OF_escolhe(KO, "semeador")
	Oficina.OF_encaixa(KO, true)
	var t := P.anda(45, func(): return mesa().pronto)
	P.confere("O segundo do mesmo tipo se monta sozinho", t > 28 and t < 34 and ["ferro", "cobre", "celula", "regador"].all(func(k): return P.conta(k, [J.j.inv, cofre()]) == 0), [t, J.j.inv])
	P.anda(3)
	P.usa(0, .7, -5)
	J.j.inv.fill(null)
	P.da([["ferro", 4], ["cobre", 4]])
	Oficina.OF_escolhe(KO, "semeador")
	Oficina.OF_encaixa(KO)
	P.anda(9)
	var dentro := [soma("ferro"), P.conta("ferro", [J.j.inv])]
	P.por(-2, 1, -3, 0)
	P.anda(.3)
	P.confere("Tirar uma peça da oficina no meio devolve o que estava na mesa", dentro == [4, 0] and mesa().t == null and P.conta("ferro", [P.soltos(), J.j.inv]) == 4, [dentro, mesa(), P.soltos()])
	P.por(-2, 1, -3, "viga")
	P.anda(2)
	J.solto.clear()
	J.j.inv.fill(null)
	P.da([["ferro", 4]])
	Oficina.OF_escolhe(KO, "semeador")
	Oficina.OF_encaixa(KO)
	P.anda(9)
	Oficina.OF_tiraModulo(KO)
	P.confere("Recolher a mesa no meio devolve a mesa e as peças", P.conta("ferro", [J.j.inv]) == 4 and P.conta("modulo_montagem", [J.j.inv]) == 1 and P.pega(0, 0, -5) == "robo_estacao" and mesa() == null, J.j.inv)

# A garra com o jogador longe, e o baú colado na mesa.
func vizinhos() -> void:
	P.limpa()
	Oficina.o.feitos = ["semeador"]
	ergue()
	P.da([["ferro", 4]])
	Oficina.OF_escolhe(KO, "semeador")
	Oficina.OF_encaixa(KO)
	P.anda(3)
	var T: float = vis().T
	var g := P.descarrega(func(_x, _z): return true)
	P.anda(10)
	P.confere("Mundo descarregado com a garra no ar: ela para, e a oficina não se desmonta", vis().T == T and mesa() and mesa().t == "semeador" and soma("ferro") == 4, [T, vis().T, mesa()])
	P.volta(g)
	P.anda(8)
	P.confere("De volta, o encaixe termina, uma vez", mesa().passo == 1 and soma("ferro") == 4 and P.conta("ferro", [J.j.inv]) == 0, mesa())
	var k := P.chave(0, -4)
	P.por(0, 0, -4, "bau")
	J.cont[k] = {"t": "bau", "slots": range(24).map(func(_i): return null)}
	P.anda(.2)
	P.eu(0, -1.6)
	var l := []
	for y in [.3, .5, .65, .75, .85]:
		J.bau = null
		if J.tela: Tela_.fecharTela()
		P.natural(0, 0, -4, "bau") # fechado de novo
		P.mira(0, y, -4)
		if not J.alvo or not Robos.blocos[J.alvo.id].k.begins_with("bau"): continue
		P.usa(0, y, -4)
		l.append("bau" if J.bau else J.tela.t if J.tela else "nada")
	J.bau = null
	if J.tela: Tela_.fecharTela()
	P.confere("Baú encostado na mesa abre o baú, não a mesa", l.size() > 2 and l.all(func(q): return q == "bau"), l)

func roca() -> void:
	for x in range(1, 5):
		for z in [4, 5]:
			P.por(x, -1, z, "arada_umida")
			J.solo[P.chave(x, z, -1)] = 9e9
			P.por(x, 0, z, "grao3")
func maduras() -> int: return P.quantos(["grao3"])
func dormindo(tipo: String, c: float) -> Dictionary:
	var s := Itens.novo("robo_" + tipo)
	s.merge({"c": c, "dorme": 1}, true)
	return s
func poeRobo(s: Dictionary, x := 2, z := 2) -> Dictionary:
	J.j.inv[1] = s
	J.j.sel = 1
	P.usa(x, .1, z)
	J.j.sel = 0
	return Robos.lista[-1]
func acordou(r: Dictionary) -> bool: return r.get("com") and r.com.f == "nome" and r.com.get("avisou")
func despertar() -> void:
	P.limpa()
	P.eu(0, 0)
	P.por(2, 0, 2, "robo_estacao")
	var r := poeRobo(dormindo("semeador", 8))
	P.anda(6)
	P.confere("Sem energia ele continua dormindo, sem prazo", r.est == "sem_energia" and r.get("com") and r.com.f == "carga" and r.bat == 8, P.livre(r))
	P.fonte(4, 2, 60)
	var fases := []
	var t := P.anda(60, func():
		if fases.is_empty() or fases[-1] != r.com.f: fases.append(r.com.f)
		return acordou(r))
	P.confere("Com gerador: carrega, abre os olhos, testa as juntas, estreia e volta para pedir um nome", fases == ["carga", "olhos", "juntas", "estreia", "nome"] and t > 8 and t < 30 and r.bat > 20 and Robos.RO_naDoca(r), [t, fases, P.livre(r)])
	P.por(-4, 0, -4, "robo_estacao")
	var o := Robos.RO_colocar("semeador", [X0 - 4, Y, Z0 - 4], dormindo("semeador", 32))
	P.anda(8)
	P.confere("Os acertos da montagem não dispensam a energia: sem gerador ele não acorda", o.est == "sem_energia" and o.com.f == "carga" and o.bat == 32, P.livre(o))
	Construir.quebrar(X0 - 4, Y, Z0 - 4, true)
	J.solto.clear()
	roca()
	P.anda(8)
	var parado: bool = maduras() == 8 and r.com.f == "nome"
	Oficina.OF_batiza(r, "Zé <b>")
	t = P.anda(60, func(): return maduras() < 8)
	P.confere("Sem nome ele espera; batizado, trabalha", parado and not r.get("com") and t > 0 and r.nome == "Zé <b>", [parado, t, P.livre(r)])
	Robos.RO_recolher(r)
	var i := onde(func(s): return s.k == "robo_semeador")
	var s: Dictionary = J.j.inv[i]
	J.j.inv[i] = null
	r = poeRobo(s.duplicate())
	P.confere("Recolher e pôr de novo guarda o nome, e ele não dorme outra vez", s.nome == "Zé <b>" and not s.get("dorme") and r.nome == "Zé <b>" and not r.get("com"), [s, r])
	for f in ["carga", "juntas", "estreia"]:
		P.limpa()
		P.eu(0, 0)
		P.por(2, 0, 2, "robo_estacao")
		P.fonte(4, 2, 200)
		r = poeRobo(dormindo("semeador", 0))
		P.anda(30, func(): return r.com.f == f and r.com.t > .4)
		r = P.reabre()
		var era: String = r.com.f
		t = P.anda(60, func(): return acordou(r))
		P.confere("Guardar e voltar no meio do despertar: " + f, era == f and t > 0 and Robos.lista.size() == 1, [era, t, P.livre(r)])
	P.limpa()
	P.por(2, 0, 2, "robo_estacao")
	P.fonte(4, 2, 200)
	r = Robos.RO_colocar("semeador", [X0 + 2, Y, Z0 + 2], {"c": 50})
	roca()
	t = P.anda(40, func(): return maduras() < 8)
	P.confere("Robô da receita de hoje funciona como antes, sem despertar", not r.get("com") and t > 0, P.livre(r))

func nove() -> void:
	var receitas := {}
	for q in Dados.ler("receitas"): receitas[q.k] = q.usa
	P.limpa()
	Oficina.o.feitos = OfRegras.OF_MONTA.keys()
	ergue()
	var ruins := []
	var dorm := []
	for tipo in OfRegras.OF_MONTA:
		J.j.inv.fill(null)
		J.solto.clear()
		var usa: Dictionary = receitas["robo_" + tipo]
		P.da(usa.keys().map(func(k): return [k, int(usa[k])]))
		P.eu(0, -2.6)
		if not Oficina.OF_escolhe(KO, tipo): ruins.append(tipo + " não aceitou")
		for i in 4:
			if not Oficina.OF_encaixa(KO): ruins.append("%s parou no encaixe %d" % [tipo, i])
			P.anda(12, parou)
		var pronto: bool = mesa().pronto
		Oficina.OF_mexe(KO)
		var l: Array = J.j.inv.filter(func(s): return s != null)
		if not pronto or l.size() != 1 or l[0].k != "robo_" + tipo or not l[0].get("dorme"): ruins.append([tipo, pronto, l])
		for r in Robos.lista.duplicate(): Robos.RO_recolher(r)
		J.j.inv.fill(null)
		P.por(4, 0, 2, "robo_estacao")
		P.fonte(6, 2, 200)
		P.eu(3, 0)
		var r := poeRobo(dormindo(tipo, 0), 4, 2)
		var f := []
		var t := P.anda(70, func():
			if f.is_empty() or f[-1] != r.com.f: f.append(r.com.f)
			return acordou(r))
		Oficina.OF_batiza(r, "")
		P.anda(3)
		if t < 0 or f != ["carga", "olhos", "juntas", "estreia", "nome"] or r.get("com") or r.t != tipo: dorm.append([tipo, t, f, P.livre(r)])
	P.confere("Os nove se montam nos quatro encaixes com a receita exata de cada um", ruins.is_empty(), ruins)
	P.confere("Os nove acordam: carga, olhos, juntas, estreia e nome", dorm.is_empty(), dorm)

func esp() -> void:
	P.limpa()
	ergue()
	J.j.inv[3] = Itens.novo("robo_semeador")
	J.j.inv[3].c = 5
	J.j.inv[5] = Itens.novo("robo_semeador")
	J.j.inv[5].merge({"c": 37, "nome": "Broto"}, true)
	P.da([["placa_vidro", 2], ["cobre", 2]])
	Oficina.OF_poeRobo(KO, 5)
	P.confere("Com dois Semeadores na mochila, vai para a mesa o escolhido, com nome e carga", diz(mesa().robo) == "robo_semeador/Broto/37/" and meus() == ["robo_semeador//5/"] and not Oficina.OF_especializa(KO, "irrigador"), [diz(mesa().robo), meus()])
	P.da([["cobre", 1]])
	var pode := Oficina.OF_especializa(KO, "irrigador")
	P.anda(5.0)
	Oficina.OF_mexe(KO)
	P.confere("Com a peça no ar nada saiu da mochila, e o clique do momento certo não vale aqui", pode and tudo("placa_vidro") == 2 and tudo("cobre") == 3 and not mesa().robo.get("esp") and not mesa().acertos, [vis().T, mesa()])
	P.reabre()
	P.anda(.2)
	P.confere("Sair e voltar com a garra no ar: o robô continua na mesa, igual, e o material com você", diz(mesa().robo) == "robo_semeador/Broto/37/" and mesa().pronto and parou() and tudo("placa_vidro") == 2 and tudo("cobre") == 3 and meus().size() == 1, mesa())
	Oficina.OF_especializa(KO, "irrigador")
	P.anda(4)
	var i := onde(func(s): return s.k == "placa_vidro")
	var g = J.j.inv[i]
	J.j.inv[i] = null
	P.anda(6)
	P.confere("Tirou o material com a peça no ar: nada é gasto", not mesa().robo.get("esp") and tudo("cobre") == 3, mesa())
	J.j.inv[i] = g
	Oficina.OF_especializa(KO, "irrigador")
	P.anda(9)
	P.confere("Encaixada: gasta o preço exato, e o robô segue com nome e carga", diz(mesa().robo) == "robo_semeador/Broto/37/irrigador" and tudo("placa_vidro") == 0 and tudo("cobre") == 0, mesa())
	P.da([["ferro", 3], ["corda", 1]])
	Oficina.OF_especializa(KO, "colhedor")
	P.anda(9)
	P.confere("Trocar devolve o material da anterior, uma vez só", diz(mesa().robo) == "robo_semeador/Broto/37/colhedor" and ["placa_vidro", "cobre", "ferro", "corda"].map(tudo) == [2, 3, 0, 0], ["placa_vidro", "cobre", "ferro", "corda"].map(tudo))
	Oficina.OF_tiraEsp(KO)
	P.confere("Tirar devolve a peça e deixa o robô como era", diz(mesa().robo) == "robo_semeador/Broto/37/" and tudo("ferro") == 3 and tudo("corda") == 1, mesa())
	Oficina.OF_especializa(KO, "irrigador")
	P.anda(9)
	Oficina.OF_pegaRobo(KO)
	P.confere("Pegar da mesa: o mesmo robô, especializado", meus() == ["robo_semeador//5/", "robo_semeador/Broto/37/irrigador"] and mesa().t == null and tudo("placa_vidro") == 0 and tudo("ferro") == 3, [meus(), mesa()])
	Oficina.OF_tiraModulo(KO)
	P.confere("Depois de pegar, a mesa fica vazia: recolher não devolve um segundo robô", meus().size() == 2, meus())
	i = onde(func(s): return s.get("esp"))
	var s = J.j.inv[i]
	J.j.inv[i] = null
	P.por(4, 0, 2, "robo_estacao")
	P.eu(3, 0)
	var r := poeRobo(s, 4, 2)
	P.confere("Na estação ele trabalha como Irrigador, com o tanque em dobro", r.esp == "irrigador" and r.nome == "Broto" and roundi(r.bat) == 37 and Robos.RO_T(r).tanque == 24, r)
	r = P.reabre()
	var volta := [r.esp, r.nome]
	Robos.RO_recolher(r)
	P.confere("Salvar, reabrir e recolher guardam a especialização", volta == ["irrigador", "Broto"] and meus().any(func(q): return q.begins_with("robo_semeador/Broto/") and q.ends_with("irrigador")), meus())
	mesaDaMochila()
	J.solto.clear()
	Oficina.OF_poeRobo(KO, onde(func(q): return q.get("nome") == "Broto"))
	Oficina.OF_especializa(KO, "colhedor")
	P.anda(9, func(): return not parou() and vis().T >= OfRegras.OF_T.encaixa + .1)
	var era := [mesa().robo.esp] + ["ferro", "corda", "placa_vidro", "cobre"].map(tudo)
	P.reabre()
	P.anda(.2)
	var agora := [mesa().robo.esp] + ["ferro", "corda", "placa_vidro", "cobre"].map(tudo)
	P.confere("Jogo fechado logo depois do encaixe, com a garra ainda voltando: troca feita uma vez, sem material a mais nem a menos", era == ["colhedor", 0, 0, 2, 3] and agora == era and not meus().any(func(q): return "Broto" in q), [era, agora])
	Oficina.OF_pegaRobo(KO)
	var brotos := func() -> int: return (J.j.inv + P.soltos()).filter(func(q): return q and q.get("nome") == "Broto").size()
	Oficina.OF_poeRobo(KO, onde(func(q): return q.get("nome") == "Broto"))
	var vidro := tudo("placa_vidro")
	Oficina.OF_especializa(KO, "irrigador")
	P.anda(4)
	P.por(-2, 1, -3, 0)
	P.anda(.4)
	P.confere("Oficina quebrada com a garra no ar: o robô cai ao lado, inteiro, e o material não é gasto", brotos.call() == 1 and mesa().t == null and tudo("placa_vidro") == vidro, [brotos.call(), mesa()])
	P.por(-2, 1, -3, "viga")
	P.anda(3)
	for q in J.solto: Itens.guardar(J.j.inv, q.s)
	J.solto.clear()
	Oficina.OF_poeRobo(KO, onde(func(q): return q.get("nome") == "Broto"))
	Oficina.OF_tiraModulo(KO)
	var rec := [brotos.call(), mesa() == null, P.conta("modulo_montagem", [J.j.inv])]
	mesaDaMochila()
	Oficina.OF_poeRobo(KO, onde(func(q): return q.get("nome") == "Broto"))
	Construir.quebrar(X0, Y, Z0 - 5, true)
	P.confere("Recolher a mesa ou quebrar a estação devolve o robô, um só", rec[0] == 1 and rec[1] and brotos.call() == 1 and mesa() == null, [rec, brotos.call()])

func pecas() -> void:
	P.limpa()
	ergue()
	var ruins := []
	for tipo in OfRegras.OF_ESP:
		J.solto.clear()
		J.j.inv.fill(null)
		J.j.inv[1] = Itens.novo("robo_" + tipo)
		J.j.inv[1].c = 61
		if not Oficina.OF_poeRobo(KO, 1): ruins.append(tipo + " não foi para a mesa")
		var E: Dictionary = OfRegras.OF_ESP[tipo]
		for q in E:
			P.da(E[q].usa.keys().map(func(k): return [k, int(E[q].usa[k])]))
			if not Oficina.OF_especializa(KO, q): ruins.append(q + " não começou")
			P.anda(12, parou)
			if mesa().robo.get("esp") != q: ruins.append(q + " não encaixou")
		var a: Dictionary = E.values()[0].usa
		for k in a:
			if P.conta(k, [J.j.inv]) != a[k]: ruins.append("%s: devolução de %s, %d em vez de %d" % [tipo, k, P.conta(k, [J.j.inv]), a[k]])
		Oficina.OF_mexe(KO)
		Oficina.OF_pegaRobo(KO)
		var s = acha("robo_" + tipo)
		if not s or s.c != 61 or s.get("esp") != E.keys()[1] or s.get("dorme"): ruins.append([tipo, s])
	P.confere("As dezoito peças chegam pela garra, e a troca devolve o material exato da primeira", ruins.is_empty(), ruins)
