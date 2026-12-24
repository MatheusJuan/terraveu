extends SceneTree
# O Observatório e a cratera no mundo de verdade: o gerador da frente mundo tem de pôr os dois no lugar do original, bloco a bloco, e as lutas têm de abrir ali pelo caminho do jogador. Sem nenhum dublê.
#   node godot/ferramentas/vez.mjs leve provas/magia_mundo.gd       compara com os mundos de provas/magia-luta.mjs (semente 2024)
const S := preload("res://provas/magia_salva.gd")
const DT := 1 / 60.0
var ruins := 0
func confere(nome: String, ok: bool, info = "") -> void:
	print("ok     " if ok else "FALHOU ", nome, " ", info)
	if not ok: ruins += 1
func roda(n: int) -> void:
	for i in n:
		J.j.vida = 20.0
		J.estado = "jogo"
		Laco.tempo += DT
		Vida.mobs(DT)
		for f in Frentes.lista: if f.nome in ["magias", "chefes", "guardiao", "fenix"] and f.has("tick"): f.tick.call(DT)
# Quantos blocos do pedaço gerado aqui diferem do que o jogo gerou.
func difere(g: Dictionary) -> int:
	var n := 0
	for k in J.m.c:
		var u: PackedInt32Array = J.g._n.gerar(k.x, k.y)
		var b: PackedInt32Array = J.m.c[k].b
		if u.slice(0, b.size()) != b:
			for i in b.size(): n += int(u[i] != b[i])
	return n
func olha(alvo: Vector3) -> void: # põe o jogador a dois blocos e meio, de frente
	var d := (alvo - Jogador_.olho()).normalized()
	J.j.yaw = atan2(-d.x, -d.z)
	J.j.pit = asin(d.y)

func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	Blocos.carregar()
	Partes.cam = Camera3D.new()
	root.add_child(Partes.cam)
	for f in [Magias, Chefes, Guardiao, Fenix]: f.liga()
	for q in [["estado", "jogo"], ["pronto", true], ["dif", 1], ["dia", 3], ["t", .72], ["criativo", false]]: (J as Script).set(q[0], q[1])
	J.j = Base.novoJogador(Vector3.ZERO)

	var g := S.mundo("guardiao")
	J.g = Blocar.gerador(2024, 3)
	var meio := S.v3(g.meio)
	var perto: Array = J.g.observatoriosPerto(meio.x, meio.z)
	confere("Observatório no lugar do original", perto.any(func(o): return o.x == g.casa.x and o.z == g.casa.z and o.y == g.casa.y and o.dx == g.casa.dx and o.dz == g.casa.dz), g.casa)
	confere("  bloco a bloco", difere(g) == 0, "%d de %d blocos diferentes" % [difere(g), J.m.c.size() * 36864])
	Frentes.abrir()
	var selo := Guardiao.GU_selo(g.casa)
	J.j.p = Vector3(selo.x + g.casa.dx * 2.5, selo.y - 1.4, selo.z + g.casa.dz * 2.5)
	olha(selo + Vector3(0, .1, 0))
	roda(100)
	confere("  mirando no selo", Guardiao.GU.obs != null and Guardiao.GU_noSelo(Guardiao.GU.obs))
	J.usou = 0.0
	Jogador_.usar() # o botão direito
	confere("  um toque não chama", Chefes.CH.m == null)
	J.usou = 0.0
	Jogador_.usar() # o botão direito
	confere("  dois toques chamam o Guardião no meio", Chefes.CH.m != null and Chefes.CH.m.t == "guardiao" and Vector2(Chefes.CH.m.p.x - meio.x, Chefes.CH.m.p.z - meio.z).length() < 2)
	J.j.p = meio + Vector3(6, 0, 3)
	roda(600)
	confere("  e a luta corre na ruína", Chefes.CH.m != null and Chefes.CH.m.ch.estado != "acorda", Chefes.CH.m.ch.estado if Chefes.CH.m else "")

	J.mobs = []
	Chefes.abrir(null)
	g = S.mundo("fenix")
	J.g = Blocar.gerador(2024, 4)
	meio = S.v3(g.meio)
	var c = J.g.crateraEm(meio.x, meio.z)
	confere("Cratera no lugar do original", c != null and c.k == g.casa.k and c.y == g.casa.y and absf(c.giro - g.casa.giro) < 1e-6 and c.anel, g.casa.k)
	confere("  bloco a bloco", difere(g) == 0, "%d de %d blocos diferentes" % [difere(g), J.m.c.size() * 36864])
	Frentes.abrir()
	J.j.p = meio + Vector3(4, 1, 0)
	roda(300)
	confere("  chegar ao ninho acorda a Fênix", Chefes.CH.m != null and Chefes.CH.m.t == "fenix", Chefes.CH.m.ch.estado if Chefes.CH.m else "ninguém")
	print("Tudo certo." if not ruins else "%d falhas" % ruins)
	quit(1 if ruins else 0)
