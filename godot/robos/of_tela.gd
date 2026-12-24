class_name OfTela
# Porte de src/frentes/35-oficina-d-tela.js e da tela do nome: pesquisa, mesa de montagem, especialização e batismo.
static func OF_tempo(s: float) -> String:
	if s < 60: return "%d s" % ceili(s)
	var r := ceili(fmod(s, 60))
	return "%d min%s" % [floori(s / 60), " %d s" % r if r % 60 else ""]
const FIM := '<div hidden><div class="ficha"></div><small id="ocupado"></small></div></div>'
const FECHAR := '<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>'

# ---------- pesquisa ----------
static func OF_telaPesquisa(k) -> void:
	if not Oficina.OF_mod(k): return Tela_.fecharTela()
	RoTela.liga()
	var h := '<div class="painel pesquisa"><header class="topo-tela"><h2>Pesquisa de autômatos</h2><span></span><button class="mini" data-of="recolher">Recolher terminal</button>' + FECHAR + '<div class="of-ramos">'
	for ramo in OfRegras.OF_RAMOS.values():
		h += '<section class="of-ramo"><h3>%s</h3>' % ramo[0]
		for t in ramo[1]: h += '<article class="of-proj" data-t="%s"><img src="%s" alt=""><div><strong>%s</strong><p>%s</p><p class="of-est" role="status"></p></div><div class="of-bot"></div><div class="of-corpo" style="display:contents"></div></article>' % [t, RoTela.icone("robo_" + t), Oficina.OF_nome(t), Itens.itens["robo_" + t].info.split(". ")[0]]
		h += "</section>"
	RoTela.q("#tela").html = h + "</div>" + FIM
	OF_atualizaPesquisa(true)
static func OF_frase(v: Dictionary) -> String:
	match v.estado:
		"pronto": return "Projeto pronto"
		"estudo": return "Em estudo: faltam " + OF_tempo(Oficina.o.estudo.resta)
		"livre": return "Pode estudar · " + OF_tempo(v.seg)
		"espera": return "Um por vez · " + OF_tempo(v.seg)
	return "Falta material · " + OF_tempo(v.seg)
static func OF_requisito(r: Dictionary) -> String:
	var ok := "ok" if r.ok else ""
	match r.tipo:
		"item": return '<li class="%s"><img src="%s" alt="">%s <b>%d/%d</b></li>' % [ok, RoTela.icone(r.k), Itens.itens[r.k].n, mini(r.tem, 999), r.n]
		"energia": return '<li class="texto %s" title="Gerador a até 4 blocos do terminal, ou célula na mochila">Energia <b>%d/%d</b></li>' % [ok, mini(r.tem, 999), r.n]
		"antes": return '<li class="texto %s">Depois do <b>%s</b></li>' % [ok, Oficina.OF_nome(r.t)]
	return '<li class="texto %s" title="Reparo do fabricador da cápsula"><b>%dº reparo</b> do fabricador</li>' % [ok, r.n]
# Só troca o que mudou, duas vezes por segundo.
static func OF_atualizaPesquisa(ja := false) -> void:
	if not ja and Oficina.t < Oficina.tela_ or RoTela.q(".painel.pesquisa") == null: return
	Oficina.tela_ = Oficina.t + .5
	var k = J.tela.k
	if not Oficina.OF_mod(k): return Tela_.fecharTela()
	var n: int = Itens.contar(J.j.inv, "registro_automato")
	var o := Oficina.o
	RoTela.poe(RoTela.q(".pesquisa .topo-tela span"), "%d registro%s na mochila: cada um termina um projeto na hora" % [n, "s" if n > 1 else ""] if n else "O estudo segue sozinho enquanto você joga")
	for a in RoTela.pagina().todos(".of-proj"):
		var t: String = a.dado("t")
		var v := Oficina.OF_ver(k, t)
		var antes = OfRegras.OF_antes(t)
		a.dado("estado", v.estado)
		a.classe("ligado", antes != null and OfRegras.OF_feito(o, antes))
		RoTela.poe(a.achar(".of-est"), OF_frase(v) if v.estado != "trancado" else "Primeiro o " + Oficina.OF_nome(antes) if antes and not OfRegras.OF_feito(o, antes) else "Conserte o fabricador: %dº reparo" % Oficina.OF_reparoDe(t))
		RoTela.poe(a.achar(".of-bot"), ('<button data-of="estudar">Estudar</button>' if v.estado == "livre" else "") + ('<button class="reg" data-of="registro">Usar registro</button>' if n and v.aceitaRegistro else ""))
		RoTela.poe(a.achar(".of-corpo"), "" if v.estado == "pronto" else '<div class="barra-ger"><i style="width:%d%%"></i></div>' % roundi((1 - o.estudo.resta / float(v.seg)) * 100) if v.estado == "estudo" else "<ul>" + "".join(v.req.map(OF_requisito)) + "</ul>")

# ---------- mesa de montagem ----------
static func OF_material(k: String, usa: Dictionary) -> String:
	var h := ""
	var l := Oficina.OF_pecas(k)
	for q in usa:
		var tem: int = usa[q] if J.criativo else OfRegras.OF_conta(l, q)
		h += '<li class="%s"><img src="%s" alt="">%s <b>%d/%d</b></li>' % ["ok" if tem >= usa[q] else "", RoTela.icone(q), Itens.itens[q].n, mini(tem, 999), usa[q]]
	return h
# Os robôs da mochila que aceitam especialização, um botão para cada: com dois iguais, vai o escolhido.
static func OF_robosNaMochila() -> String:
	var h := ""
	for i in J.j.inv.size():
		var s = J.j.inv[i]
		var t = Itens.itens[s.k].get("robo") if s else null
		if not t or not OfRegras.OF_ESP.has(t): continue
		var E = OfRegras.OF_ESP[t].get(s.get("esp"))
		h += '<button data-of="por" data-i="%d"><img src="%s" alt=""><span>%s<small>%s · bateria em %d%%</small></span></button>' % [i, RoTela.OF_retrato(t, s.get("esp")), RoTela.esc(s.nome if s.get("nome") else Oficina.OF_nome(t)), E.n if E else "Sem especialização", floori(s.get("c", 0))]
	return '<p class="of-dica" style="margin-top:14px">Ou ponha na mesa um robô da mochila, para dar a ele uma especialização.</p><div class="of-escolha">' + h + "</div>" if h else ""
static func OF_telaEsp(k: String, m: Dictionary, v: Dictionary) -> String:
	var h := '<p class="of-dica">Uma peça a mais muda o jeito de trabalhar: ganha de um lado, perde do outro. Trocar devolve o material da anterior.</p><div class="of-passos of-duas">'
	for q in OfRegras.OF_ESP[m.t]:
		var E: Dictionary = OfRegras.OF_ESP[m.t][q]
		var sua: bool = m.robo.get("esp") == q
		h += '<section class="of-passo" data-e="%s"><img src="%s" alt=""><div><strong>%s</strong><p class="mais">%s</p><p class="menos">Em troca: %s</p><ul>%s</ul>%s</div></section>' % ["feito" if sua else "", RoTela.OF_retrato(m.t, q), E.n, E.mais, E.menos[0].to_lower() + E.menos.substr(1), "<li>Encaixada</li>" if sua else OF_material(k, E.usa), "" if sua else '<button data-of="esp" data-q="%s" %s>Encaixar</button>' % [q, "" if v.T == null and Oficina.OF_temPecas(k, E.usa) else "disabled"]]
	return h + '</div><div class="of-bot"><button data-of="pegar">Pegar o robô</button>' + ('<button data-of="semesp" class="leve">Tirar e devolver</button>' if m.robo.get("esp") else "") + "</div>"
static func OF_telaMontagem(k) -> void:
	if not Oficina.OF_mod(k): return Tela_.fecharTela()
	RoTela.liga()
	RoTela.q("#tela").html = '<div class="painel montagem"><header class="topo-tela"><h2></h2><span><kbd>E</kbd> fecha</span><button class="mini" data-of="recolher">Recolher mesa</button>' + FECHAR + '<div class="of-meio"></div>' + FIM
	OF_atualizaMontagem(true)
static func OF_atualizaMontagem(ja := false) -> void:
	if not ja and Oficina.t < Oficina.tela_ or RoTela.q(".painel.montagem") == null: return
	Oficina.tela_ = Oficina.t + .5
	var k: String = J.tela.k
	var m = Oficina.OF_mod(k)
	if not m: return Tela_.fecharTela()
	var v := Oficina.OF_vis(k)
	var meio = RoTela.q(".of-meio")
	RoTela.poe(RoTela.q(".montagem h2"), "Especialização: " + RoTela.esc(m.robo.nome if m.robo.get("nome") else Oficina.OF_nome(m.t)) if m.get("robo") else "Montagem: " + Oficina.OF_nome(m.t) if m.t else "Mesa de montagem")
	if not Oficina.pronta(k):
		var f: Array = v.of.falta if v.of else []
		var h := '<p class="of-dica">A mesa funciona no centro de uma oficina de 5 × 5: piso de tijolo, quatro colunas e uma travessa de viga, e um baú ao alcance da garra.%s</p><ul class="of-falta">' % (" Falta:" if f.size() else "")
		for q in OfRegras.OF_resumo(f): h += '<li><img src="%s" alt="">%s <b>%d</b></li>' % [RoTela.icone(OfRegras.OF_PEDE[q[0]]), Itens.itens[OfRegras.OF_PEDE[q[0]]].n, q[1]]
		return RoTela.poe(meio, h + "</ul>" + ('<p class="of-dica" style="margin-top:10px">Tire também os blocos de cima da mesa.</p>' if v.of and v.of.tampa.size() else "") + '<div class="of-bot"><button data-of="ver">Ver onde vai cada uma</button></div>')
	if not m.t:
		var h := '<p class="of-dica">Escolha o que montar. As peças saem da mochila ou do baú da oficina, uma por encaixe.</p><div class="of-escolha">'
		for t in OfRegras.OF_TIPOS:
			var sabe := Oficina.OF_sabe(t)
			h += '<button data-of="escolher" data-t="%s" %s><img src="%s" alt=""><span>%s<small>%s</small></span></button>' % [t, "" if sabe else "disabled", RoTela.icone("robo_" + t), Oficina.OF_nome(t), "Projeto pronto" if sabe else "Falta pesquisar"]
		return RoTela.poe(meio, h + "</div>" + OF_robosNaMochila())
	if m.get("robo"): return RoTela.poe(meio, OF_telaEsp(k, m, v))
	var P: Dictionary = OfRegras.OF_MONTA[m.t]
	var pode: bool = v.T == null and not m.pronto and Oficina.OF_temPecas(k, Oficina.OF_custo(m))
	var h := '<div class="of-passos">'
	for i in 4:
		var p: String = OfRegras.OF_PASSOS[i]
		h += '<section class="of-passo" data-e="%s"><strong><i>%s</i>%s</strong><ul>%s</ul></section>' % ["feito" if i < m.passo else "agora" if i == m.passo else "", "✓" if i < m.passo else str(i + 1), OfRegras.OF_NOME[p], "<li>Encaixado</li>" if i < m.passo else OF_material(k, P[p].usa)]
	h += '</div><div class="of-bot">'
	if m.pronto: h += '<button data-of="pegar">Pegar o robô</button>'
	else:
		var trava := "" if pode else "disabled"
		h += '<button data-of="encaixar" %s>%s</button>' % [trava, "A garra está trabalhando" if v.T != null else "Encaixar " + OfRegras.OF_NOME[OfRegras.OF_PASSOS[m.passo]].to_lower()]
		if v.T == null: h += ('<button data-of="tudo" class="leve" %s>Montar sozinha</button>' % trava if m.t in Oficina.o.montou else "") + '<button data-of="desmontar" class="leve">Desmontar e devolver</button>'
	RoTela.poe(meio, h + "</div>")

static func _sai() -> void:
	Tela_.fecharTela()
	Tela_.travar()
static func clique(ev: Dictionary) -> void:
	if not J.tela or not J.tela.t in ["pesquisa", "montagem"]: return
	var b = RoTela.item(ev, "[data-of]")
	if b == null or b.atributo("disabled") != null: return
	var k: String = J.tela.k
	var f: String = b.dado("of")
	if f == "recolher":
		_sai()
		Oficina.OF_tiraModulo(k)
		return Som.efeito("pegar")
	if J.tela.t == "pesquisa":
		var p = b.perto(".of-proj")
		if f == "estudar": Oficina.OF_estuda(k, p.dado("t"))
		elif f == "registro": Oficina.OF_usaRegistro(p.dado("t"))
		return OF_atualizaPesquisa(true)
	match f:
		"ver": return _sai()
		"escolher":
			Oficina.OF_escolhe(k, b.dado("t"))
			Som.efeito("botao")
		"por":
			Oficina.OF_poeRobo(k, int(b.dado("i")))
			Som.efeito("botao")
		"esp":
			if Oficina.OF_especializa(k, b.dado("q")): return _sai()
		"semesp":
			Oficina.OF_tiraEsp(k)
			Som.efeito("pegar")
		"pegar":
			_sai()
			return Oficina.OF_pegaRobo(k)
		"encaixar", "tudo":
			if Oficina.OF_encaixa(k, f == "tudo"): return _sai()
		"desmontar":
			Oficina.OF_esvazia(k)
			Som.efeito("pegar")
	OF_atualizaMontagem(true)

# ---------- nome ----------
static func OF_telaNome(r: Dictionary) -> void:
	var n := Oficina.OF_nome(r.t)
	RoTela.q("#tela").html = '<div class="painel placa"><header class="topo-tela"><h2>' + n + ' acordou</h2><span></span>' + FECHAR + '<div class="of-nome"><img src="' + RoTela.icone("robo_" + r.t) + '" alt=""><p>Dê um nome a ele para o trabalho começar. Se preferir, deixe em branco.</p></div><form id="escrever"><input id="nomeRobo" maxlength="16" autocomplete="off" placeholder="' + n + '" aria-label="Nome do robô"><button class="mini">Começar</button></form>' + FIM
	RoTela.pagina().ouvir(RoTela.q("#escrever"), "submit", func(ev):
		ev.impede = true
		if r.get("com"): Oficina.OF_batiza(r, RoTela.q("#nomeRobo").valor)
		_sai())
	if RoTela.pagina().has_method("focar"): RoTela.pagina().focar(RoTela.q("#nomeRobo"))
