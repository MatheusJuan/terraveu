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
static func botaoFavorito(k: String) -> String:
	Oficios.ouve()
	var on: bool = J.j.get("postoFav") == k
	return '<button class="favorito%s" data-favorito="%s" aria-pressed="%s">%s</button>' % [" on" if on else "", k, "true" if on else "false", "★ Favorito" if on else "☆ Favoritar"]
static func desenharMercadores(t: float):
	var conversando: bool = J.tela and J.tela.t == "troca"
	if conversando:
		if not atendem(): fecharPosto()
		else:
			encarar()
			if Tela_.pagina:
				_escreve()
				_teclas()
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
# Diálogo cinematográfico: a câmera vira para o mercador, a fala aparece embaixo e as respostas em lista. Devolve [html, fala].
static func htmlTroca(k: String) -> Array:
	var p: Dictionary = postoDe(k)
	var m: Dictionary = mercadores()[p.tipo]
	var T: Dictionary = J.tela
	var n := usadas()
	var trocas: int = p.get("trocas", 0)
	var amigo := trocas >= AMIGO()
	var vendo: bool = T.get("aba") == "trocas"
	var i = T.get("falou") # nada, "dica" ou o número da pergunta
	var ouviu: Array = p.ouviu if p.get("ouviu") else []
	var lista := assuntos(p.tipo)
	var falta := lista.map(func(a): return a[0]).filter(func(x): return x > trocas)
	falta.sort()
	if not T.get("lista") or T.get("confianca") != trocas:
		T.lista = paginaDe(p)
		T.pagina = 0
		T.confianca = trocas
	if T.get("ola") == null: T.ola = saudacao(p, k)
	var fala: String = "Veja o que eu tenho. O estoque volta a cada dia." if vendo else T.ola + " O que quer saber?" if i == null else T.dica if i is String else lista[i][2]
	var opcao := func(dado: String, texto: String, classe := "") -> String: return '<button class="opcao %s" %s><kbd></kbd>%s</button>' % [classe, dado, texto]
	var fig := func(item: String, q: int, antes := 0) -> String: return '<span class="troca-item"><img src="%s" alt=""><span>%s<b>%d×</b> %s</span></span>' % [Tela_.ico(item), "<s>%d×</s> " % antes if antes > q else "", q, Tela_.esc(Itens.itens[item].n)]
	var ofertas := ""
	var opcoes := ""
	if vendo:
		for o in m.ofertas.size():
			var q: Array = m.ofertas[o]
			var custo := preco(p, q[1])
			var tem := Itens.contar(J.j.inv, q[0])
			var resta: int = q[4] - n.get("%s:%d" % [k, o], 0)
			ofertas += '<button class="oferta" data-troca="%d" %s>%s<i>→</i>%s<small>%s</small></button>' % [o, "" if tem >= custo and resta > 0 else "disabled", fig.call(q[0], custo, q[1]), fig.call(q[2], q[3]), "você tem %d · restam %d" % [tem, resta] if resta > 0 else "esgotado hoje"]
		ofertas = '<div class="ofertas">%s</div>' % ofertas
		opcoes = opcao.call('data-ver="conversa"', "Voltar à conversa")
	else:
		for x in T.lista.slice(T.pagina * 4, T.pagina * 4 + 4): opcoes += opcao.call('data-pergunta="%d"' % x, lista[x][1], "on" if i is int and i == x else "ouvida" if x in ouviu else "")
		if T.lista.size() > 4: opcoes += opcao.call("data-outros", "Outros assuntos")
		opcoes += opcao.call("data-dica", "Tem alguma dica?", "on" if i is String else "") + opcao.call('data-ver="trocas"', "Vamos negociar", "troca-ir")
	opcoes += opcao.call('data-acao="fechar"', "Até a próxima")
	var posto: Array = Dados.ler("POSTO")[p.tipo]
	return [('<div class="dialogo%s" style="--npc:%s"><header class="quem"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="%s" fill="currentColor"/></svg><div><h2>%s</h2><small>%s</small>' % [" negociando" if vendo else "", m.cor, Dados.ler("ICONES")[m.icone] if m.icone is int else m.icone, m.n, posto[0]]
		+ '<p class="amizade%s" aria-label="Confiança %d de %d">' % [" on" if amigo else "", mini(trocas, AMIGO()), AMIGO()] + "".join(range(AMIGO()).map(func(x): return '<i class="%s"></i>' % ("cheio" if x < trocas else ""))) + "<span>%s</span></p></div></header>" % ("Amigo mercador · 25% de desconto" if amigo else "Confiança")
		+ '<div class="cantos">' + botaoFavorito(k) + '<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></div>' + ofertas + '<section class="conversa" aria-live="polite">'
		+ ("" if vendo else '<p class="narra">%s</p>' % posto[1] if i == null else '<p class="eu"><b>Você</b>%s</p>' % ("Tem alguma dica?" if i is String else lista[i][1]))
		+ '<p class="fala" aria-label="%s"></p><div class="perguntas">%s</div>' % [Tela_.esc(fala), opcoes]
		+ ("" if vendo or not falta else '<small class="dica">%s para ganhar confiança e perguntar mais.</small>' % ("Vire Amigo mercador" if falta[0] >= AMIGO() else "Faça uma troca")) + "</section></div>"), fala]
static func telaTroca(k: String):
	var h := htmlTroca(k)
	if Tela_.pagina:
		Oficios.ouve()
		Tela_.S("#tela").html = h[0]
		Tela_.pagina.raiz.classe("emDialogo", true)
		var x := 0
		for e in Tela_.todos(".opcao kbd"):
			x += 1
			e.texto = str(x)
	digitar(h[1])
# A fala é escrita aos poucos, duas letras a cada 22 ms; o resto já ocupa o lugar, para nada pular na tela.
static func digitar(texto: String) -> void:
	J.tela.desde = -1e9 if J.tela.get("dito") == texto else float(Time.get_ticks_msec())
	J.tela.dito = texto
	J.tela.letras = -1
	_escreve()
static func _escreve() -> void:
	var T: Dictionary = J.tela
	if not T.get("dito") or not Tela_.pagina: return
	var c := mini(T.dito.length(), int(minf((Time.get_ticks_msec() - T.desde) / 22, 1e6)) * 2)
	if c == T.letras: return
	T.letras = c
	var e := Tela_.S("#tela .fala")
	if e: e.html = '<span>%s</span><span class="resto">%s</span>' % [Tela_.esc(T.dito.left(c)), Tela_.esc(T.dito.substr(c))]
static var _numeros := {}
static func _teclas() -> void: # 1 a 9 escolhem a resposta
	for n in 9:
		var ap := Input.is_physical_key_pressed(KEY_1 + n) or Input.is_physical_key_pressed(KEY_KP_1 + n)
		var nova: bool = ap and not _numeros.get(n, false)
		_numeros[n] = ap
		if not nova: continue
		var l := Tela_.todos(".opcao")
		if n < l.size(): return Tela_.pagina.clicar(l[n])
static func clique(a: Elem) -> void:
	var k: String = J.tela.k
	if a.perto(".conversa .fala"):
		J.tela.desde = -1e9
		return _escreve()
	var e := a.perto("[data-ver]")
	if e:
		J.tela.aba = e.dado("ver")
		Som.efeito("mover")
		return telaTroca(k)
	if a.perto("[data-dica]"): return dica(k)
	if a.perto("[data-outros]"):
		J.tela.pagina = (J.tela.pagina + 1) % ceili(J.tela.lista.size() / 4.0)
		Som.efeito("mover")
		return telaTroca(k)
	e = a.perto("[data-pergunta]")
	if e: return perguntar(k, int(e.dado("pergunta")))
	e = a.perto("[data-troca]")
	if e: trocar(k, int(e.dado("troca")))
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
