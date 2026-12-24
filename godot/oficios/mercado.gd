class_name Mercado
# Porte de src/mercado.js: fazendeiro e minerador, cada um no seu posto. O corpo deles está em Gente.desenharMercador.
static var _noPosto := {} # gesto e olhar de cada mercador, fora do salvamento

static func mercadores() -> Dictionary: return Dados.ler("MERCADORES")
static func AMIGO() -> int: return Dados.ler("AMIGO")
# À noite é perigoso demais: eles se recolhem ao anoitecer e voltam quando o sol nasce.
static func atendem() -> bool: return J.t < .48
# [trocas necessárias, pergunta, resposta]
static func assuntos(tipo: String) -> Array: return Dados.ler("CONVERSAS").map(func(c): return [c[0], c[1], c[2 if tipo == "fazendeiro" else 3]]) + Dados.ler("PROPRIAS")[tipo]
static func sementeDe(k: String) -> int:
	var s := 0
	for i in k.length(): s += k.unicode_at(i)
	return s
static func saudacao(p: Dictionary, k: String) -> String:
	var f: bool = p.tipo == "fazendeiro"
	if J.clima and J.clima.get("i", 0) > .5: return "Chuva boa! Entre antes que molhe as ideias." if f else "Chuva lá em cima, goteira lá embaixo."
	if J.t > .4: return "O sol está baixando. Seja rápido, que já vou recolher." if f else "Quase noite. Negócio rápido e cada um para o seu canto."
	if p.get("trocas", 0) >= AMIGO() and J.dia % 2: return "Meu freguês preferido! Guardei um preço bom." if f else "Para você o preço é de amigo, você sabe."
	var l: Array = Dados.ler("SAUDACOES")[p.tipo]
	return l[(sementeDe(k) + J.dia) % l.size()]
# As perguntas liberadas, as que você ainda não ouviu primeiro. Intercala os assuntos comuns com os que só este mercador conta.
static func paginaDe(p: Dictionary) -> Array:
	var ouviu: Array = p.ouviu if p.get("ouviu") else []
	var l := assuntos(p.tipo)
	var n: int = Dados.ler("CONVERSAS").size()
	var todas := range(l.size()).filter(func(x): return l[x][0] <= p.get("trocas", 0))
	var vez := func(x: int) -> int: return x * 2 if x < n else (x - n) * 2 + 1
	todas.sort_custom(func(a, b): return vez.call(a) < vez.call(b))
	return todas.filter(func(x): return not x in ouviu) + todas.filter(func(x): return x in ouviu)
static func _voz(p: Dictionary): Som.efeito("mineradorF" if p.tipo == "minerador" else "mercadorF")
static func dica(k: String):
	var p: Dictionary = postoDe(k)
	var l: Array = Dados.ler("DICAS")[p.tipo]
	p.dicas = p.get("dicas", 0) + 1
	J.tela.dica = l[(sementeDe(k) + p.dicas) % l.size()]
	J.tela.falou = "dica"
	J.mudou = true
	_voz(p)
	telaTroca(k)
static func perguntar(k: String, n: int):
	var p: Dictionary = postoDe(k)
	var l := assuntos(p.tipo)
	if n < 0 or n >= l.size() or l[n][0] > p.get("trocas", 0): return
	J.tela.falou = n
	if not p.get("ouviu"): p.ouviu = []
	if not n in p.ouviu: p.ouviu.append(n)
	J.mudou = true
	_voz(p)
	telaTroca(k)
# Anoiteceu com a conversa aberta: o posto fecha.
static func fecharPosto():
	Tela_.fecharTela()
	Tela_.travar()
	Tela_.recado("Escureceu: o mercador se recolheu. Volte quando o sol nascer.")
static func postos() -> Array: return J.g.estruturasPerto(J.j.p[0], J.j.p[2]).filter(func(e): return mercadores().has(e.tipo)) if J.g != null and J.j else []
static func lugarDe(e: Dictionary) -> Vector3: return Vector3(e.x + .5, e.h + 1, e.z + .5)
static func caixaMercador(e: Dictionary) -> Array:
	var p := lugarDe(e)
	return [p.x - .4, p.y, p.z - .4, p.x + .4, p.y + 1.9, p.z + .4]
static func mercadorNaMira():
	var achou = null
	var t := 4.5
	for e in postos():
		var h = Jogador_.raioCaixa(Jogador_.olho(), Jogador_.frente(), caixaMercador(e))
		if h and h.t < t:
			t = h.t
			achou = e
	return achou
# Quem você já viu fica no mapa maior. Só o favorito vai também para o minimapa e a bússola.
static func chavePosto(p: Dictionary) -> String: return "%d,%d" % [p.p[0], p.p[2]]
static func meusPostos() -> Array:
	if not J.j.get("postos"): J.j.postos = []
	return J.j.postos
static func postoDe(k):
	for p in meusPostos():
		if chavePosto(p) == k: return p
	return null
static func favorito(): return postoDe(J.j.postoFav) if J.j.get("postoFav") else null
static func registrarPosto(e: Dictionary) -> String:
	var k := "%d,%d" % [e.x, e.z]
	if not postoDe(k):
		meusPostos().append({"p": [e.x, e.h, e.z], "tipo": e.tipo})
		J.mudou = true
		Tela_.recado("%s encontrado: marcado no mapa" % mercadores()[e.tipo].n)
		Som.efeito("mapa")
	return k
static func _longe(e: Dictionary) -> float: return Vector2(e.x - J.j.p[0], e.z - J.j.p[2]).length()
static func lembrarPostos():
	for e in postos():
		if _longe(e) <= 30 and absf(e.h - J.j.p[1]) <= 20: registrarPosto(e)
static func favoritar(k: String):
	J.j.postoFav = null if J.j.get("postoFav") == k else k
	J.mudou = true
	Som.efeito("opcao")
static func botaoFavorito(k: String) -> Dictionary: return {"on": J.j.get("postoFav") == k, "texto": "★ Favorito" if J.j.get("postoFav") == k else "☆ Favoritar"}
static func desenharMercadores(t: float):
	var conversando: bool = J.tela and J.tela.t == "troca"
	if conversando:
		if not atendem(): fecharPosto()
		else: encarar()
	if not atendem(): return
	for e in postos():
		if _longe(e) > 70 or not J.m.chunk(e.x >> 4, e.z >> 4): continue
		var p := lugarDe(e)
		var giro: float = atan2(J.j.p[0] - p.x, J.j.p[2] - p.z) if Vector2(p.x - J.j.p[0], p.z - J.j.p[2]).length() < 9 else 0.0
		var k := "%d,%d" % [e.x, e.z]
		if not _noPosto.has(e.tipo + k): _noPosto[e.tipo + k] = {"tipo": e.tipo, "semente": absi(e.x * 7 + e.z) % 9, "ate": 0.0, "dito": null}
		var m: Dictionary = _noPosto[e.tipo + k]
		var conversa: bool = J.tela and J.tela.t == "troca" and J.tela.get("k", k) == k
		# Mexe a boca enquanto a fala é escrita: dois caracteres a cada 22 ms.
		if conversa and J.tela.get("dito") != m.dito:
			m.dito = J.tela.get("dito")
			m.ate = t + (m.dito.length() if m.dito else 0) * .011 + .25
		m.falando = conversa and t < m.ate
		Gente.desenharMercador(m, p, giro + PI, t, Corpo_.luz(p + Vector3(0, 1.2, 0)))
# [texto, x, y, z] de quem está perto, para o letreiro.
static func nomesMercadores() -> Array: return postos().filter(func(e): return _longe(e) < 9).map(func(e): return [mercadores()[e.tipo].n + (" · clique direito" if atendem() else " · volta ao amanhecer"), e.x + .5, e.h + 3.25, e.z + .5])
static func usadas() -> Dictionary:
	if not J.j.get("trocas") or J.j.trocas.dia != J.dia: J.j.trocas = {"dia": J.dia, "n": {}}
	return J.j.trocas.n
# Amigo mercador paga cerca de 25% a menos nas ofertas que pedem 4 unidades ou mais.
static func preco(p: Dictionary, q: int) -> int: return floori(q * .75 + .5) if p.get("trocas", 0) >= AMIGO() and q >= 4 else q
# A conversa pronta para a frente tela desenhar. A tela chama de volta: perguntar(k, x), dica(k), trocar(k, i), favoritar(k), aba(k, "trocas" ou "conversa"), outros(k).
static func telaTroca(k: String) -> Dictionary:
	var p: Dictionary = postoDe(k)
	var m: Dictionary = mercadores()[p.tipo]
	var T: Dictionary = J.tela
	var n := usadas()
	var trocas: int = p.get("trocas", 0)
	var amigo := trocas >= AMIGO()
	var vendo: bool = T.get("aba") == "trocas"
	var i = T.get("falou")
	var ouviu: Array = p.ouviu if p.get("ouviu") else []
	var lista := assuntos(p.tipo)
	var falta := lista.map(func(a): return a[0]).filter(func(x): return x > trocas)
	falta.sort()
	if not T.get("lista") or T.get("confianca") != trocas:
		T.lista = paginaDe(p)
		T.pagina = 0
		T.confianca = trocas
	if T.get("ola") == null: T.ola = saudacao(p, k)
	var paginas := ceili(T.lista.size() / 4.0)
	var fala: String = "Veja o que eu tenho. O estoque volta a cada dia." if vendo else T.ola + " O que quer saber?" if i == null else T.dica if i is String else lista[i][2]
	var ofertas := []
	if vendo:
		for o in m.ofertas.size():
			var q: Array = m.ofertas[o]
			var custo := preco(p, q[1])
			var tem := Itens.contar(J.j.inv, q[0])
			var resta: int = q[4] - n.get("%s:%d" % [k, o], 0)
			ofertas.append({"i": o, "de": q[0], "custo": custo, "antes": q[1], "para": q[2], "vem": q[3], "pode": tem >= custo and resta > 0, "texto": "você tem %d · restam %d" % [tem, resta] if resta > 0 else "esgotado hoje"})
	var opcoes := [] # [ação, valor, texto, classe]
	if vendo: opcoes.append(["ver", "conversa", "Voltar à conversa", ""])
	else:
		for x in T.lista.slice(T.pagina * 4, T.pagina * 4 + 4): opcoes.append(["pergunta", x, lista[x][1], "on" if not i is String and i == x else "ouvida" if x in ouviu else ""])
		if paginas > 1: opcoes.append(["outros", null, "Outros assuntos", ""])
		opcoes.append(["dica", null, "Tem alguma dica?", "on" if i is String else ""])
		opcoes.append(["ver", "trocas", "Vamos negociar", "troca-ir"])
	opcoes.append(["fechar", null, "Até a próxima", ""])
	T.dito = fala
	T.quadro = {"k": k, "nome": m.n, "cor": m.cor, "icone": Dados.ler("ICONES")[m.icone] if m.icone is int else m.icone, "lugar": Dados.ler("POSTO")[p.tipo][0], "narra": Dados.ler("POSTO")[p.tipo][1] if not vendo and i == null else "", "eu": "" if vendo or i == null else "Tem alguma dica?" if i is String else lista[i][1], "fala": fala, "confianca": mini(trocas, AMIGO()), "de": AMIGO(), "amigo": amigo, "favorito": botaoFavorito(k), "vendo": vendo, "ofertas": ofertas, "opcoes": opcoes,
		"dica": "" if vendo or falta.is_empty() else "%s para ganhar confiança e perguntar mais." % ("Vire Amigo mercador" if falta[0] >= AMIGO() else "Faça uma troca")}
	return T.quadro
static func aba(k: String, qual: String) -> Dictionary:
	J.tela.aba = qual
	Som.efeito("mover")
	return telaTroca(k)
static func outros(k: String) -> Dictionary:
	J.tela.pagina = (J.tela.pagina + 1) % ceili(J.tela.lista.size() / 4.0)
	Som.efeito("mover")
	return telaTroca(k)
# Quantas letras da fala já apareceram: duas a cada 22 ms desde que ela começou. A frente tela pinta; clicar na fala mostra tudo.
static func digitar(texto: String, desde_ms: int) -> int: return mini(texto.length(), int(desde_ms / 22) * 2)
# A câmera se volta para o mercador; na negociação ele fica à esquerda, abrindo espaço para a lista.
static func encarar():
	var p = postoDe(J.tela.get("k"))
	if not p: return
	var o := Gente.v3(Jogador_.olho())
	var dx: float = p.p[0] + .5 - o.x
	var dz: float = p.p[2] + .5 - o.z
	var dy: float = p.p[1] + 2.05 - o.y
	var j = J.j
	j.yaw += Corpo_.voltas(atan2(-dx, -dz) - (.42 if J.tela.get("aba") == "trocas" else 0.0) - j.yaw) * .09
	j.pit += (atan2(dy, sqrt(dx * dx + dz * dz)) - .2 - j.pit) * .09
static func trocar(k: String, i: int):
	var p: Dictionary = postoDe(k)
	var q: Array = mercadores()[p.tipo].ofertas[i]
	var n := usadas()
	var chave := "%s:%d" % [k, i]
	var custo := preco(p, q[1])
	if Itens.contar(J.j.inv, q[0]) < custo or n.get(chave, 0) >= q[4]: return
	Itens.tirar(J.j.inv, q[0], custo)
	var sobra := Itens.guardar(J.j.inv, Itens.novo(q[2], q[3]))
	if sobra: Jogador_.soltar(Itens.novo(q[2], sobra), Vector3(J.j.p[0], J.j.p[1] + 1, J.j.p[2]))
	n[chave] = n.get(chave, 0) + 1
	p.trocas = p.get("trocas", 0) + 1
	Oficios.conta("trocas")
	J.mudou = true
	Som.efeito("troca")
	if p.trocas == AMIGO():
		Tela_.recado("Agora você é Amigo mercador do %s" % mercadores()[p.tipo].n)
		Som.efeito("missao")
	telaTroca(k)
static func preservarBaus() -> void: Salvar.preservarBaus()
