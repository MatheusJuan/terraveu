extends SceneTree
# Céu, tempestade e partículas contra o jogo no Node (gerado/provas/ar/conta.json, feito por godot/ar/gabarito.mjs).  node godot/ferramentas/vez.mjs leve provas/ar_conta.gd
var ruins := 0
func ve(nome: String, certo: bool, mais = "") -> void:
	if not certo: ruins += 1
	print("ok     " if certo else "FALHOU ", nome, " ", mais)
func _init() -> void: _roda.call_deferred()

func erro(quer, tem) -> float:
	if quer is Array: return range(3).map(func(i): return absf(quer[i] - tem[i])).max()
	return absf(quer - tem)
func pior(quer: Dictionary, tem: Dictionary) -> Array:
	var p := [0.0, ""]
	for k in quer:
		var e := erro(quer[k], tem[k])
		if e > p[0]: p = [e, k]
	return p

# Pedra até y = 9 e ar em cima; o céu inteiro de um bioma só.
class MundoFalso:
	var tudo := -1
	func pegar(_x: int, y: int, _z: int) -> int: return tudo if tudo >= 0 else Blocos.num.pedra if y < 10 else 0
	func chunk(_a, _b): return null
	func luz(_x, _y, _z, k: int) -> int: return 0 if k else 15
class Telhado: # um chão ondulado, com o que alguém construiu por cima
	var postos := {}
	func altura(x: int, z: int) -> int: return postos.get(Vector2i(x, z), 40 + posmod(x * 3 + z * 5, 7))
	func pegar(_x, _y, _z) -> int: return 0
	func luz(_x, _y, _z, k: int) -> int: return 0 if k else 15
	func chunk(cx: int, cz: int):
		var k := Vector2i(cx, cz)
		if _guarda.has(k): return _guarda[k]
		var c := Mundo.Chunk.new()
		c.b.resize(256 * 144)
		c.topo = 61
		for i in 256: c.b[i | altura(cx * 16 + (i & 15), cz * 16 + (i >> 4)) << 8] = Blocos.num.pedra
		_guarda[k] = c
		return c
	var _guarda := {}
class Gerador:
	var bio := 0
	func coluna(_x, _z) -> Dictionary: return {"h": 40, "bio": bio, "poca": true, "brasa": true, "centro": [0, 0]}

func _roda() -> void:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/ar/conta.json"))
	Blocos.carregar()
	Regiao.carregar()
	var tela := Tela.new()
	root.add_child(tela)
	Ar._frios = 0 # o aquecimento mostra tudo por quatro quadros
	var p := [0.0, ""]
	for c in g.ceu:
		tela.ceu.conta(c.t, tela.nev)
		var e := pior(c.u, tela.ceu.u)
		if e[0] > p[0]: p = e + [c.t]
	ve("o céu de dez horas do dia", p[0] < 2e-5, p)

	ve("os quatro níveis de qualidade", g.qual.size() == Tela.QUAL.size() and g.qual.keys().all(func(k): return Tela.QUAL[k].keys().all(func(n): return Tela.QUAL[k][n] == g.qual[k][n])))
	var longe := tela.qualidade("media", 12)
	ve("distância maior leva o horizonte e a névoa junto", longe.longe == 412 and longe.dist == 12 and is_equal_approx(tela.nev, 1.3 / 412))
	for i in 400: tela.ritmo(60)
	ve("quadro pesado baixa a resolução até a metade", is_equal_approx(tela.escala, .5))
	for i in 900: tela.ritmo(10)
	ve("e ela volta quando sobra", is_equal_approx(tela.escala, .8))
	tela.qualidade("media")

	J.m = MundoFalso.new()
	J.livre = false
	J.part = []
	Ar.part(.5, 12, .5, [1, .5, .2], {"v": Vector3(1, 2, -.5), "vida": 1.5, "tam": .1})
	Ar.part(3.5, 11, .5, [1, 1, 1], {"v": Vector3(0, .4, 0), "vida": 3, "g": 0, "brilho": 1})
	Ar.part(5.5, 10.2, .5, [1, 1, 1], {})
	var e := 0.0
	var iguais := true
	for i in 80:
		Ar.particulas(.02)
		if i % 8 != 7: continue
		var quer: Array = g.part[i / 8]
		if quer.size() != J.part.size():
			iguais = false
			break
		for k in quer.size():
			var q: Dictionary = J.part[k]
			for a in 3: e = maxf(e, maxf(absf(quer[k][a] - q.p[a]), absf(quer[k][a + 3] - q.v[a])))
	ve("partículas caem, batem no chão e somem na mesma hora", iguais and e < 1e-4, e)
	J.part = []
	for i in 300: Ar.part(0, 0, 0, Vector3.ONE)
	ve("no máximo 260 partículas", J.part.size() == 260)
	J.part = []
	Ar.estilhaco(1, 11, 1, Blocos.num.pedra, 8, [0, 1, 0])
	ve("estilhaço sai da face batida", J.part.size() == 8 and J.part.all(func(q): return absf(q.p.y - 12.04) < 1e-5 and q.p.x >= 1.15 and q.p.x <= 1.85))
	ve("cor média da textura", absf(g.media[0][1] - Texturas.info.media[0][1]) < 1e-9)

	J.j = {"p": Vector3(0, 12, 0), "fogueiras": [{"p": [3, 10, -2]}, {"p": [-7, 12, 5]}, {"p": [90, 10, 0]}]}
	J.cont = {"3,10,-2": {"fogo": 5}}
	J.m.tudo = Blocos.num.fogueira
	tela.camera.position = Vector3(0, 12, 0)
	e = 0
	var chamas := 0
	for c in g.fogos:
		Desenho.anota = []
		Ar.desenharFogos(c.t)
		if Desenho.anota.size() != c.l.size(): e = INF
		else: for i in c.l.size():
			var q: Array = c.l[i]
			var d: Array = Desenho.anota[i]
			chamas += 1
			for a in 3:
				for b in 3: e = maxf(e, absf(q[0][a * 4 + b] - d[0].basis[a][b]))
				e = maxf(e, maxf(absf(q[0][12 + a] - d[0].origin[a]), maxf(absf(q[1][a] - d[1][a]), absf(q[2][a] - d[2][a]))))
			e = maxf(e, maxf(absf(q[3] - d[3].redondo), absf(q[4] - d[3].brilho)))
	Desenho.anota = null
	ve("as labaredas são as do jogo", chamas == 30 and e < 1e-4, "%d, erro %s" % [chamas, e])
	J.part = []
	Ar.faiscas(3, 10, -2, 40)
	ve("faíscas sobem de dentro da fogueira", J.part.size() == 40 and J.part.all(func(q): return q.p.x >= 3.3 and q.p.x <= 3.7 and q.v.y >= 1.2 and q.brilho == 1.2))
	J.part = []
	J.j.capsula = [5, 10, 5]
	J.dia = 1
	for i in 400: Ar.fumaca()
	var n := J.part.size()
	J.dia = 4
	for i in 400: Ar.fumaca()
	ve("a cápsula solta fumaça só nos três primeiros dias", n > 40 and n < 130 and J.part.size() == n, n)
	J.j = null
	J.m = MundoFalso.new()

	J.criativo = true
	J.g = Gerador.new()
	J.estado = "jogo"
	Corpo_.ceu = .8
	tela.ceu_da_camera = .8
	for c in g.tempo:
		J.t = c.hora
		J.clima = {"i": c.i, "n": int(c.n), "tipo": c.tipo, "chove": true, "t": 1e9}
		Ar._peso = {"areia": 0.0, "neve": 0.0, "chuva": 0.0}
		Ar._nivel = 1.0
		Ar._raio = 1e9
		Ar._conta_t = 0
		for i in 60:
			Laco.tempo += .1
			Ar.arBiomas()
			Ar.arTempo()
		var q := pior(c.u, tela.ceu.u)
		ve("tempestade %s, força %d" % [c.tipo, c.n], q[0] < 2e-4, q)

	J.j = {"p": Vector3(100.5, 64, 100.5), "fogueiras": []}
	Clima.mundo = J.m
	e = 0
	for c in g.som:
		for i in Clima.TUDO: Clima.topo[i * 4] = c.base
		for d in c.alto: Clima.topo[((100 + int(d[0]) & 63) + (100 + int(d[1]) & 63) * 64) * 4] = 68
		Clima.nivel = c.nivel
		Clima.peso[0] = c.chuva
		var o := Clima.ouvida()
		e = maxf(e, maxf(absf(o[0] - c.ganho), absf(o[1] - c.corte) / 9000))
	ve("quanto se ouve da chuva e onde ela abafa", e < 1e-6, e)
	J.estado = "menu"
	ve("no menu não chove no ouvido", Clima.ouvida()[0] == 0)
	J.estado = "jogo"
	J.j = null
	Clima.mundo = null
	J.t = .75
	J.clima = {"i": 1.0, "n": 3, "tipo": "chuva", "chove": true, "t": 1e9}
	Ar._peso = {"areia": 0.0, "neve": 0.0, "chuva": 0.0}
	Ar._nivel = 1.0
	Ar._raio = 6.0
	Ar._clarao = 0.0
	Ar._conta_t = 0
	e = 0
	for i in int(g.raio.cai) + 6:
		Laco.tempo += .1
		Ar.arBiomas()
		Ar.arTempo()
		var quer = g.raio.l[i - int(g.raio.cai) + 1] if i >= int(g.raio.cai) - 1 else null
		if quer: for a in 3: e = maxf(e, maxf(absf(quer[a] - tela.ceu.u.uAmb[a]), absf(quer[a + 3] - tela.ceu.u.uCorT[a])))
	ve("o raio cai no mesmo passo, com o mesmo clarão", e < 2e-4, "passo %d, erro %s" % [g.raio.cai, e])
	Ar._raio = 1e9
	Ar._clarao = 0.0

	# O ar dos biomas nasce, e some quem está debaixo d'água.
	J.clima = {"i": 0.0, "n": 1}
	for b in 8:
		J.g.bio = b
		for i in 80:
			Laco.tempo += .1
			Ar.arBiomas()
			Ar.arTempo()
			Ar.arAmbiente()
		var vivos := func(s: Gotas): return Array(s.fim).filter(func(f): return f > Laco.tempo).size()
		print("bioma %d: %d no ar, %d gases e fagulhas" % [b, vivos.call(Ar._vida), vivos.call(Ar._biomas)])
		if b >= 6 and b < 8: ve("o bioma %d enche o ar como no jogo" % b, vivos.call(Ar._biomas) > 330)
	tela.submersa = true
	Ar.arAmbiente()
	ve("debaixo d'água não há pólen", not Ar._vida.no.visible and Array(Ar._vida.fim).all(func(f): return f == 0))
	J.j = {"p": Vector3.ZERO, "fogueiras": []}
	J.pronto = true
	J.alvo = {"cx": [1, 2, 3, 2, 2.5, 4]}
	J.minera = {"p": .5}
	Ar.fecha(.016)
	ve("contorno do bloco mirado", tela._marca.visible and tela._marca.position.is_equal_approx(Vector3(1.5, 2.25, 3.5)) and tela._marca_m.get_shader_parameter("uProg") == .5)
	J.alvo = null
	Ar.fecha(.016)
	ve("sem mira, sem contorno", not tela._marca.visible)
	J.caverna = true
	Ar.arBiomas()
	ve("na caverna a névoa é a curta", is_equal_approx(tela.ceu.u.uNev, tela.nev_perto))
	J.caverna = false
	# O mapa do céu: a volta curta tem de dar no mesmo que reler tudo, andando para os quatro lados e trocando blocos.
	var tl := Telhado.new()
	J.m = tl
	Clima.refazer()
	Clima.mundo = null
	var certo := true
	var anda := Vector3.ZERO
	for i in 40:
		anda += [Vector3(3, 0, 0), Vector3(-1.4, 0, 2.2), Vector3(0, 0, -4), Vector3(-2, 0, 0)][i % 4]
		tela.camera.position = anda
		if i % 5 == 4:
			var b := Vector3i(floori(anda.x) + i % 7 - 3, 60, floori(anda.z) + i % 11 - 5)
			tl.postos[Vector2i(b.x, b.z)] = 60
			tl._guarda.erase(Vector2i(b.x >> 4, b.z >> 4))
			Clima.aoMudar(b.x, b.y, b.z)
		Clima.desenharChuva(1 / 60.0)
		for d in 64: for e2 in [Vector2i(d, 0), Vector2i(d, 63), Vector2i(0, d), Vector2i(63, d), Vector2i(29 + d % 7, 27 + d % 11)]:
			var o: Vector2i = Clima.canto + e2
			if Clima.no_mapa(o.x, o.y) != tl.altura(o.x, o.y) + 1.0: certo = false
	ve("mapa do céu certo andando e construindo", certo)
	# O construtor troca chuva por neve: sem refazer, o mapa segue com a chuva.
	J.clima = {"i": 1.0, "n": 2, "tipo": "chuva", "chove": true, "t": 1e9}
	Ar.CL_refazer()
	Clima.varrer(Clima.TUDO)
	var era := Clima.no_mapa(tela.camera.position.x, tela.camera.position.z, 1)
	J.clima.tipo = "neve"
	Clima.varrer(Clima.TUDO)
	var preso := Clima.no_mapa(tela.camera.position.x, tela.camera.position.z, 1)
	Ar.CL_refazer()
	Clima.varrer(Clima.TUDO)
	ve("trocar o tempo no construtor refaz o que cai do céu", era == 1 and preso == 1 and Clima.no_mapa(tela.camera.position.x, tela.camera.position.z, 1) == 0 and Clima.no_mapa(tela.camera.position.x, tela.camera.position.z, 2) == 1)
	J.clima = {"i": 0.0, "n": 1}
	J.lz = {"travado": .5, "tot": 1.0, "calor": 1.0, "tentou": false}
	Ar.ventilar()
	ve("ventilar na faixa verde esfria", J.lz.travado == 0 and J.lz.calor == 0)
	J.lz = {"travado": .9, "tot": 1.0, "calor": 1.0, "tentou": false}
	Ar.ventilar()
	Ar.ventilar()
	ve("fora dela custa um segundo, uma vez só", absf(J.lz.travado - 1.9) < 1e-9)
	print("%d falhas" % ruins)
	quit(1 if ruins else 0)
