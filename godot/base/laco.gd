class_name Laco
# O laço do jogo, na ordem de simular() e passoQuadro() em src/jogo.js. Só chama; quem faz é a frente dona.
const DIA := 840.0
static var _r := {"agua": 0.0, "lava": 0.0, "forno": 0.0, "povo": 0.0, "salva": 0.0, "hud": 0.0, "ver": 0.0}
static var tempo := 0.0 # U.uTempo
# Magias primeiro: o desenhar dela limpa as listas do quadro, que as outras enchem.
static var frentes := ["Magias", "Vida", "Inimigos", "Chefes", "Guardiao", "Fenix", "Robos", "Oficina", "Ar"]

# Liga as frentes que já existem: cada classe com liga() se registra em Frentes.
static func liga() -> void:
	var classes := {}
	for c in ProjectSettings.get_global_class_list(): classes[c["class"]] = c.path
	for n in frentes:
		if classes.has(n): tente(load(classes[n]), "liga")

# Chama uma função que pode ainda não existir na classe da frente.
static func tente(classe: Object, nome: String, args := []):
	if classe.has_method(nome): return classe.callv(nome, args)
	return Falta.em("%s.%s" % [(classe as Script).get_global_name(), nome])

static func _vez(k: String, dt: float, cada: float) -> bool:
	_r[k] += dt
	if _r[k] <= cada: return false
	return true

static func simular(dt: float) -> void:
	var j = J.j
	if not J.pronto: return
	if J.chegada: tente(Oficios, "chegar")
	J.t += dt / DIA * (J.clima.get("ritmo", 1.0) if J.criativo and J.clima else 1.0)
	if J.t >= 1:
		J.t -= 1
		J.dia += 1
	var n := maxi(1, ceili(dt * 60))
	for i in n:
		if J.estado == "morto": break
		Jogador_.jogador(dt / n)
	Vida.mobs(dt)
	Construir.quedas(dt)
	Jogador_.soltos(dt)
	Ar.particulas(dt)
	J.usou = maxf(0, J.usou - dt)
	J.recarga = maxf(0, J.recarga - dt)
	J.golpe = maxf(0, J.golpe - dt * 3.3)
	Jogador_.andarGolpe(dt)
	tente(Tela_, "mostrarRecarga")
	J.solta = maxf(0, J.solta - dt * 3.5)
	Corpo_.dano = maxf(.35 + .15 * sin(tempo * 5) if j.vida <= 5 and J.estado != "morto" else 0.0, Corpo_.dano - dt * 2.2)
	if J.estado == "jogo":
		var o = Jogador_.olho()
		var f = Jogador_.frente()
		if o != null and f != null:
			J.alvo = Jogador_.mirar(o, f, 5)
			J.alvoMob = null
			var perto: float = minf(3.6, J.alvo.t if J.alvo else 9.0)
			for m in J.mobs:
				var h = Jogador_.raioCaixa(o, f, [m.p[0] - m.l, m.p[1], m.p[2] - m.l, m.p[0] + m.l, m.p[1] + m.h, m.p[2] + m.l])
				if h and h.t < perto:
					perto = h.t
					J.alvoMob = m
			Construir.minerar(dt)
			Jogador_.atirarLaser()
			Jogador_.comer(dt)
			Jogador_.carregarTiro(dt)
			if J.rato[2] and not J.comendo: Jogador_.usar()
	if _vez("ver", dt, .3):
		_r.ver = 0.0
		if J.estado != "morto":
			Tela_.observar()
			Tela_.mapear()
	Jogador_.energia(dt)
	Ar.fogos(dt)
	viver(dt)
	if _vez("agua", dt, .22):
		_r.agua = 0.0
		if J.fluxo: Blocar.agua()
	if _vez("lava", dt, .6):
		_r.lava = 0.0
		if J.fluxoLava: Blocar.lava()
	if _vez("forno", dt, .25):
		tente(Receitas, "maquinas", [_r.forno]) # fornalhas, geradores e J.cresce: o corpo do relForno original
		_r.forno = 0.0
		if J.tela: Tela_.atualizarTela()
	if _vez("povo", dt, 1.4):
		_r.povo = 0.0
		Vida.povoar()
	if _vez("salva", dt, 25):
		_r.salva = 0.0
		Salvar.salvar(true) # fora do quadro

# viver() de src/vida.js
static func viver(dt: float) -> void:
	if J.estado == "jogo": tente(Mercado, "lembrarPostos")
	tente(Oficios, "clima", [dt])
	tente(Fazenda, "plantio", [dt])
	tente(Oficios, "peixes", [dt])
	tente(Oficios, "linha", [dt])
	tente(Oficios, "criacao", [dt])
	tente(Oficios, "chefe")
	for f in Frentes.lista:
		if f.has("tick"): f.tick.call(dt)
	J.relMissao = (J.relMissao if J.relMissao else 0.0) - dt
	if J.relMissao <= 0:
		J.relMissao = .5
		if J.estado != "morto" and not J.criativo:
			tente(Oficios, "missoes")
			tente(Fazenda, "missoesPlantio")

static func passoQuadro(dt: float) -> void:
	var congelado = tente(Tela_, "fotoSegura")
	if congelado: dt = 0
	tempo += dt
	RenderingServer.global_shader_parameter_set("uTempo", tempo)
	if J.j and not J.dorme and not congelado and J.estado in ["jogo", "tela", "morto"]: simular(dt)
	else: Ar.particulas(dt)
	Corpo_.animarBau(dt)
	camera(dt)
	Ar.fumaca()
	Ar.arBiomas()
	Ar.arTempo()
	Ar.arAmbiente()
	for f in Frentes.lista:
		if f.has("desenhar") and (J.j or f.nome in ["magias", "vida_desenho"]): f.desenhar.call(tempo) # sem jogador, só quem precisa limpar o que mostrava
	Corpo_.desenharPecas(dt)
	Desenho.fim_do_quadro()
	tente(Ar, "fecha", [dt]) # luzes, névoa e exposição na Tela
	Som.tocarTema(dt)
	tente(Som, "musica", [dt])
	if J.estado == "jogo" and J.pronto: tente(Tela_, "mostrarFalta")
	if J.estado in ["jogo", "tela"]:
		Tela_.bussola()
		Tela_.perigo()
		Tela_.minimapa()
	if _vez("hud", dt, .08):
		_r.hud = 0.0
		Tela_.hud()

static func camera(dt: float) -> void:
	tente(Corpo_, "camera", [dt])

static func quadro(dt: float) -> void: passoQuadro(minf(.1, dt))
static func novaFrente(f: Dictionary) -> void: Frentes.nova(f)
static func emFrentes(gancho: String, args := []) -> bool: return Frentes.em(gancho, args)
static func abrirFrentes() -> void: Frentes.abrir()
