extends SceneTree
# Magias, Guardião e Fênix com as classes de verdade das outras frentes: a vida move, fere e desenha; o portal solta criatura; e o programa fecha com a luta no meio, com saída 0.
#   node godot/ferramentas/vez.mjs leve provas/magia_junto.gd       usa os mundos de provas/magia-luta.mjs. Erro de script também reprova: olhe a saída inteira
const S := preload("res://provas/magia_salva.gd")
const DT := 1 / 60.0
var ruins := 0
var estados := {}
static var g := {}
static func _obs(_x, _z, _r): return [g.casa] if g.quem == "guardiao" else []
static func _cratera(_x, _z): return g.casa if g.quem == "fenix" else null
static func _crateras(_x, _z): return [g.casa] if g.quem == "fenix" else []
func confere(nome: String, ok: bool, info = "") -> void:
	print("ok     " if ok else "FALHOU ", nome, " ", info)
	if not ok: ruins += 1
func quadros(n: int, bate = null, forca := 0.0) -> void:
	for i in n:
		J.j.vida = 20.0
		J.estado = "jogo"
		Laco.tempo += DT
		Vida.mobs(DT)
		Ar.particulas(DT)
		for f in Frentes.lista: if f.nome in ["magias", "chefes", "guardiao", "fenix"] and f.has("tick"): f.tick.call(DT)
		for f in Frentes.lista: if f.nome in ["magias", "vida_desenho", "chefes", "guardiao", "fenix"] and f.has("desenhar"): f.desenhar.call(Laco.tempo)
		if bate and i % 30 == 10: Vida.ferirMob(bate, forca, 1.0, 0.0)
		for m in J.mobs: estados[m.t + (":" + m.ch.estado if m.get("ch") else "")] = true

func _init() -> void: _vai.call_deferred() # janela e câmera só existem depois
func _vai() -> void:
	Blocos.carregar()
	Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json"))
	Partes.cam = Camera3D.new()
	root.add_child(Partes.cam)
	Boneco.raiz = Node3D.new()
	root.add_child(Boneco.raiz)
	Laco.liga()
	J.estado = "jogo"
	J.pronto = true
	J.dif = 1
	J.dia = 3
	J.t = .72
	J.criativo = false
	J.j = Base.novoJogador(Vector3.ZERO)
	MagiaFora.troca = {"observatorios": _obs, "crateraEm": _cratera, "craterasPerto": _crateras}
	g = S.mundo("guardiao")
	Frentes.abrir()
	var meio := S.v3(g.meio)
	J.j.p = meio + Vector3(6, 0, 3)

	var p := Magias.MG_lanca("portal", meio + Vector3(0, 1.4, 0), {"cria": "espreita", "dir": [0, 0, 1]})
	quadros(5)
	var antes: float = p.forca
	Vida.ferirMob(p.corpo, 3.0, 1.0, 0.0)
	confere("portal apanha pela Vida", p.forca == antes - 3, "%.0f de %.0f" % [p.forca, antes])
	quadros(100)
	confere("a sombra da criatura cresce na fenda", Magias.MG_vultos.size() == 1)
	quadros(90)
	confere("e a criatura sai viva pelo portal", J.mobs.any(func(o): return o.t == "espreita" and o.get("invocada") != null), J.mobs.size())
	quadros(120)
	confere("a sombra e o corpo do portal somem", Magias.MG_vultos.is_empty() and not J.mobs.any(func(o): return o.t == "portal_veu"))
	p = Magias.MG_lanca("portal", meio + Vector3(0, 1.4, 0), {"cria": "espreita", "dir": [0, 0, 1]})
	quadros(5)
	Vida.ferirMob(p.corpo, 99.0, 0.0, 0.0)
	quadros(90)
	confere("portal quebrado não solta ninguém", not J.mobs.any(func(o): return o.t == "portal_veu") and not Magias.MG_ativas.any(func(o): return is_same(o, p)))

	J.mobs = []
	var gu: Dictionary = Guardiao.GU_acorda(meio)
	quadros(1500, gu, 8.0)
	confere("Guardião luta e apanha pela Vida", gu.vida < 1900 and Chefes.CH.m != null, "vida %.0f, fase %d" % [gu.vida, gu.ch.fase])
	gu.vida = 1000.0
	quadros(1500, gu, 4.0)
	confere("robô não minera no Observatório", Chefes.CH_arenaEm(meio.x, meio.y, meio.z) and not Chefes.CH_arenaEm(meio.x + 200, meio.y, meio.z))
	confere("e na segunda fase", gu.ch.fase >= 1, "vida %.0f, fase %d" % [gu.vida, gu.ch.fase])

	Frentes.abrir()
	J.mobs = []
	Chefes.abrir(null)
	g = S.mundo("fenix")
	var ninho := S.v3(g.meio)
	J.j.p = ninho + Vector3(14, 0, 6)
	var fx: Dictionary = Fenix.FX_acorda(ninho)
	quadros(2400, fx, 3.0)
	confere("Fênix luta e apanha pela Vida", fx.vida < fx.d.vida and Chefes.CH.m != null, "vida %.0f de %.0f" % [fx.vida, fx.d.vida])
	confere("nem na cratera", Chefes.CH_arenaEm(ninho.x, ninho.y, ninho.z) and not Chefes.CH_arenaEm(ninho.x + 200, ninho.y, ninho.z))
	# A Pluma, pelo botão direito e pelo dano de verdade.
	J.mobs = []
	Chefes.abrir(null)
	J.j.inv[0] = Itens.novo("pluma_fenix")
	J.j.sel = 0
	J.usou = 0.0
	J.alvo = null
	Jogador_.usar()
	confere("a Pluma acende na mão", Fenix.FX.pluma == Fenix.FX_PLUMA.acesa)
	var sofre := func(motivo: String) -> float:
		J.j.vida = 20.0
		J.j.inv0 = 0.0
		J.estado = "jogo"
		Jogador_.ferir(2, motivo)
		return 20.0 - J.j.vida
	confere("  acesa, fogo e lava não ferem", sofre.call("queimou") == 0 and sofre.call("virou brasa na lava") == 0)
	confere("  mordida ainda fere", sofre.call("foi mordido") > 0)
	Fenix.FX.pluma = -10.0
	confere("  fria, o fogo volta a ferir", sofre.call("queimou") > 0)
	Guardiao.GU_acorda(ninho) # fecha com luta e magia vivas
	Magias.MG_lanca("portal", ninho, {"cria": "espreita", "dir": [0, 0, 1]})
	print(" ".join(estados.keys()))
	print("Tudo certo." if not ruins else "%d falhas" % ruins)
	MagiaFora.troca = {}
	Fecho.soltar() # o mesmo que a cena principal faz ao sair; a luta e as magias seguem vivas
	quit(1 if ruins else 0)
