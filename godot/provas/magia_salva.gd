extends SceneTree
# Salvar no meio da luta, com o Chefes de verdade: mesma vida, um chefe só, uma recompensa só. E os intrusos.
#   node godot/ferramentas/vez.mjs leve provas/magia_salva.gd       usa os mundos de provas/magia-luta.mjs
const M := preload("res://magia/magias.gd")
var ruins := 0
var recados := []
func confere(nome: String, ok: bool, info = "") -> void:
	print("ok     " if ok else "FALHOU ", nome, " ", info)
	if not ok: ruins += 1
static func v3(a) -> Vector3: return Vector3(a[0], a[1], a[2])
static func mundo(quem: String) -> Dictionary:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/magia/%s-luta.json" % quem))
	var bruto := FileAccess.get_file_as_bytes("res://gerado/provas/magia/%s-mundo.bin" % quem)
	J.m = Mundo.new()
	var n := 0
	for a in range(-int(g.R), int(g.R) + 1):
		for b in range(-int(g.R), int(g.R) + 1):
			var c := Mundo.Chunk.new()
			c.cx = int(g.cx) + a
			c.cz = int(g.cz) + b
			c.b = bruto.slice(n, n + 36864)
			for k in 3: # luz cheia: a prova não é de luz
				var l := PackedByteArray()
				l.resize(36864)
				l.fill(0 if k else 15)
				c.l.append(l)
			n += 36864
			J.m.c[Vector2i(c.cx, c.cz)] = c
	return g
func cria(t: String, p: Vector3) -> Dictionary: # criarMob, da frente vida, para a prova não depender dela
	var d: Dictionary = Dados.ler("MOB")[t]
	var m := {"t": t, "d": d, "p": p, "v": Vector3.ZERO, "l": d.l, "h": d.h, "vida": float(d.vida), "yaw": 0.0, "alvoYaw": 0.0, "pensa": 0.0, "anda": 0.0, "fase": 1.0, "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": false}
	J.mobs.append(m)
	return m
func roda(seg: float, cada = null) -> void:
	for i in int(seg * 60):
		if cada: cada.call()
		J.j.vida = 20
		J.j.inv0 = 9
		for f in Frentes.lista: if f.has("tick"): f.tick.call(1 / 60.0)
func chefes() -> Array: return J.mobs.filter(func(o): return o.d.get("chefe") and not o.get("de"))
# Fecha e abre o mundo: o que as frentes guardam passa pelo mesmo JSON do arquivo salvo.
func reabre() -> void:
	J.frentes = {}
	Frentes.guardar()
	J.frentes = Dados.inteiros(JSON.parse_string(JSON.stringify(J.frentes)))
	J.mobs = []
	J.solto = []
	Frentes.abrir()

func _init() -> void:
	Blocos.carregar()
	Tela_.T = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/tabelas.json")) # o diário escreve o nome do bioma
	J.g = Blocar.gerador(2024, 4)
	J.estado = "jogo"
	J.pronto = true
	J.dif = 1
	J.dia = 3
	J.t = .72
	J.criativo = false
	J.j = Base.novoJogador(Vector3.ZERO)
	var g := {}
	MagiaFora.troca = {"criarMob": cria, "tom": func(_j, _a): pass, "efeito": func(_n, _g): pass, "part": func(_x, _y, _z, _c, _o): pass, "salvar": func(): pass, "recado": func(t): recados.append(t), "ferir": func(_d, _m, _x, _z, _e): pass, "observatorios": func(_x, _z, _r): return [g.casa] if g.quem == "guardiao" else [], "crateraEm": func(x, z): return g.casa if g.quem == "fenix" and M.hip(x - g.casa.x, z - g.casa.z) < 40 else null, "craterasPerto": func(_x, _z): return [g.casa] if g.quem == "fenix" else []}
	for f in [Magias, Chefes, Guardiao, Fenix]: f.liga()
	Frentes.abrir()

	# ---------- Guardião ----------
	g.merge(mundo("guardiao"), true)
	var meio := v3(g.meio)
	J.j.p = meio + Vector3(6, 0, 3)
	Frentes.abrir()
	for p in [[3, 2], [-8, 4]]: cria("lobo", meio + Vector3(p[0], .1, p[1]))
	confere("antes da luta, lobo na ruína faz parte do mundo", J.mobs.size() == 2)
	Guardiao.GU_acorda(meio)
	roda(.6)
	confere("começada a luta, os lobos se desfazem", J.mobs.filter(func(o): return o.t == "lobo").is_empty() and chefes().size() == 1)
	roda(5)
	confere("um segundo chefe não entra", Guardiao.GU_acorda(meio) == null and chefes().size() == 1)
	Chefes.CH.m.vida = 950.0
	roda(4)
	var vida: float = Chefes.CH.m.vida
	var fase: int = Chefes.CH.m.ch.fase
	reabre()
	confere("ao reabrir, nenhuma magia fica no ar", M.MG_ativas.is_empty())
	roda(4)
	confere("Guardião: salvar e reabrir no meio", chefes().size() == 1 and Chefes.CH.m != null and Chefes.CH.m.vida == vida and chefes()[0].t == "guardiao", "vida %.0f de %.0f, fase %d" % [Chefes.CH.m.vida if Chefes.CH.m else -1.0, vida, fase])
	roda(3)
	confere("  e volta na mesma fase", Chefes.CH.m.ch.fase == fase, Chefes.CH.m.ch.fase)
	J.solto = []
	Guardiao.GU_fere(Chefes.CH.m, 99999)
	confere("  o golpe final não o tira na hora: ele cai", Chefes.CH.m != null and Chefes.CH.m.ch.fatal)
	roda(1)
	reabre()
	roda(1)
	var coroas := func(): return J.solto.filter(func(o): return o.s.k == "coroa_veu").size() + J.j.inv.filter(func(s): return s and s.k == "coroa_veu").size()
	confere("  fechar durante a queda: a coroa cai ao reabrir, uma vez", coroas.call() == 1 and Chefes.CH.volta.get("guardiao") == 8, "coroas %d, volta no dia %s" % [coroas.call(), Chefes.CH.volta.get("guardiao")])
	reabre()
	roda(2)
	confere("  reabrir de novo não paga outra vez", coroas.call() == 0, coroas.call())
	J.j.p = Guardiao.GU_selo(g.casa) + Vector3(g.casa.dx * 2, -2, g.casa.dz * 2)
	recados = []
	Guardiao.GU_tocaSelo(g.casa)
	confere("  vencido, o selo diz quando ele volta", recados and recados[-1] == "O selo está apagado. O Guardião volta em 5 dias", recados)
	J.dia = 8
	Guardiao.GU_tocaSelo(g.casa)
	Guardiao.GU_tocaSelo(g.casa)
	confere("  cinco dias depois, dois toques o chamam", chefes().size() == 1)
	J.j.p = meio + Vector3(60, 0, 0)
	roda(9)
	confere("  sair do Observatório encerra a luta, sem prazo", chefes().is_empty() and Chefes.CH.volta.get("guardiao") == 8)

	# ---------- Fênix ----------
	Frentes.abrir()
	J.mobs = []
	J.solto = []
	g.clear()
	g.merge(mundo("fenix"), true)
	meio = v3(g.meio)
	var perto := meio + Vector3(cos(g.casa.giro) * 14.6, 3, sin(g.casa.giro) * 14.6)
	J.j.p = perto
	Fenix.FX_acorda(meio)
	roda(6, func(): J.j.p = perto)
	Chefes.CH.m.vida = 201.0
	vida = Chefes.CH.m.vida
	reabre()
	roda(4, func(): J.j.p = perto)
	confere("Fênix: salvar e reabrir no meio", chefes().size() == 1 and Chefes.CH.m.vida == vida and not Chefes.CH.m.ch.renasceu, "vida %.0f" % Chefes.CH.m.vida)
	roda(6, func(): J.j.p = perto)
	Fenix.FX_fere(Chefes.CH.m, 99999)
	confere("  primeira queda: cai no magma, sem prêmio", Chefes.CH.m.ch.estado == "cai" and J.solto.is_empty())
	reabre()
	roda(4, func(): J.j.p = perto)
	confere("  fechar durante a queda: volta do ovo com 40% da vida", Chefes.CH.m != null and Chefes.CH.m.ch.renasceu and absf(Chefes.CH.m.vida - 120) < .01, "vida %.0f, cratera %s" % [Chefes.CH.m.vida if Chefes.CH.m else -1.0, Fenix.FX.crateras])
	roda(6, func(): J.j.p = perto)
	Fenix.FX_fere(Chefes.CH.m, 99999)
	roda(.5, func(): J.j.p = perto)
	reabre()
	roda(2, func(): J.j.p = perto)
	var plumas := J.solto.filter(func(o): return o.s.k == "pluma_fenix").size()
	confere("  segunda queda e fechar: uma pluma, e a cratera se apaga", plumas == 1 and Fenix.FX.crateras.values() == [3], "plumas %d, crateras %s" % [plumas, Fenix.FX.crateras])
	J.j.p = meio + Vector3(4, 0, 0)
	roda(2)
	confere("  cratera vencida não acorda outra", chefes().is_empty())
	Fenix.usar(null, {"k": "pluma_fenix"})
	confere("Pluma: 45 s sem queimar, mordida ainda fere", Fenix.FX.pluma == 45 and Fenix.FX_protege("queimou") and Fenix.FX_protege("virou brasa na lava") and not Fenix.FX_protege("foi mordido"))
	roda(46)
	confere("  e esfria por um minuto e meio", Fenix.FX.pluma < -80 and not Fenix.FX_protege("queimou"), Fenix.FX.pluma)
	print("Tudo certo." if ruins == 0 else "%d falha(s)" % ruins)
	Frentes.lista.clear()
	for o in J.mobs + M.MG_ativas: o.clear()
	Chefes.CH = {}
	J.mobs = []
	J.m = null
	MagiaFora.troca = {}
	quit(1 if ruins else 0)
