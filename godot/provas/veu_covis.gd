extends SceneTree
# Os covis consertados na 1.57.1, com o corpo do jogador e o terreno gerado, contra godot/ferramentas/veu-covis.mjs: subir andando até o pátio do observatório e sair do magma da Fênix do pior ponto.
#   node godot/ferramentas/vez.mjs leve provas/veu_covis.gd
const DT := 1.0 / 60
var ruins := 0
func _init() -> void:
	Blocos.carregar()
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/covis.json"))
	var sobem := 0
	var pior := 0.0
	var lugar := ""
	for q in g.observatorios:
		var onde := "%s,%s,%s" % [q.seed, q.x, q.z]
		if onde != lugar:
			lugar = onde
			_mundo(int(q.seed), Vector2(q.x + q.dx * 24, q.z + q.dz * 24))
			var o = _mesmo(J.g.observatoriosPerto(q.x, q.z), q)
			confere("observatório %s no mesmo lugar" % lugar, o != null and int(o.y) == int(q.y) and int(o.dx) == int(q.dx) and int(o.dz) == int(q.dz))
		_nasce(_v(q.p))
		J.j.yaw = atan2(q.dx, q.dz)
		var t := -1.0
		var antes: Vector3 = J.j.p
		for i in 25 * 60:
			var preso: bool = i > 5 and Vector2(J.j.p.x - antes.x, J.j.p.z - antes.z).length() < .01
			antes = J.j.p
			J.tecla = {"KeyW": true, "Space": true} if preso else {"KeyW": true}
			Jogador_.jogador(DT)
			if (J.j.p.x - q.x - .5) * q.dx + (J.j.p.z - q.z - .5) * q.dz < 16:
				t = (i + 1) * DT
				break
		if t > 0: sobem += 1
		pior = maxf(pior, J.j.p.distance_to(_v(q.onde)))
		if (t < 0) != (q.chega == null) or q.chega != null and absf(t - q.chega) > .06: confere("subida em %s, faixa %s" % [lugar, q.v], false, "%.2f s, eram %s" % [t, q.chega])
	confere("subidas iguais às do original", pior < .2, "%d de %d chegam ao pátio; onde param difere até %.3f blocos" % [sobem, g.observatorios.size(), pior])
	for q in g.magmas:
		_mundo(int(q.seed), Vector2(q.x, q.z))
		var c = J.g.crateraEm(q.x, q.z)
		confere("cratera %s,%s com Fênix" % [q.x, q.z], c != null and c.tem)
		confere("a pedra fica tão perto quanto no original", absf(_longe(q) - q.longe) < .01, "%.2f blocos do pior ponto, %d de magma" % [_longe(q), _celulas])
		_nasce(_v(q.p))
		J.j.yaw = q.yaw
		var t := -1.0
		for i in 600:
			J.tecla = {"KeyW": true, "Space": true}
			Jogador_.jogador(DT)
			if not Blocos.LAVA[J.m.pegar(floori(J.j.p.x), floori(J.j.p.y), floori(J.j.p.z))] and J.j.chao:
				t = (i + 1) * DT
				break
			if J.j.vida <= 0: break
		confere("quem cai no magma sai vivo", absf(t - q.sai) < .06 and absf(J.j.vida - q.vida) < 1.01, "em %.2f s com %.0f de vida; eram %.2f s e %.0f" % [t, J.j.vida, q.sai, q.vida])
	print("covis: ", "tudo certo" if not ruins else "%d falhas" % ruins)
	Fecho.soltar()
	quit(1 if ruins else 0)
func confere(o_que: String, certo: bool, extra := "") -> void:
	if not certo: ruins += 1
	print("ok " if certo else "FALHOU ", o_que, " ", extra)
func _v(l: Array) -> Vector3: return Vector3(l[0], l[1], l[2])
func _mesmo(l: Array, q: Dictionary):
	for o in l: if int(o.x) == int(q.x) and int(o.z) == int(q.z): return o
	return null
func _mundo(seed_: int, em: Vector2) -> void:
	J.protege = {}
	if J.g == null or J.seed != seed_: J.g = Blocar.gerador(seed_)
	J.seed = seed_
	J.ed = {}
	J.mobs = []
	J.m = Mundo.new()
	var c := Vector2i(floori(em.x) >> 4, floori(em.y) >> 4)
	for a in range(-2, 3):
		for b in range(-2, 3):
			var u: PackedByteArray = J.g._n.gerar(c.x + a, c.y + b)
			J.m.entrar(c.x + a, c.y + b, u.slice(0, 36864), u[36864])
func _nasce(p: Vector3) -> void:
	J.j = Base.novoJogador(p)
	J.j.chao = true
	J.j.pico = p.y
	J.j.inv0 = 0.0
	J.estado = "jogo"
	J.criativo = false
	J.voa = false
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	J.tecla = {}
# Do ponto de magma mais longe da pedra em que se sobe, quantos blocos: a mesma conta do Node, sobre os blocos deste lado.
var _celulas := 0
func _longe(q: Dictionary) -> float:
	var lava := []
	var pedra := []
	for a in range(-13, 14):
		for b in range(-13, 14):
			var x := int(q.x) + a
			var z := int(q.z) + b
			for y in range(int(q.y) + 4, int(q.y) - 6, -1):
				var id: int = J.m.pegar(x, y, z)
				if Blocos.LAVA[id]:
					if Vector2(a, b).length() < 10.2: lava.append(Vector3(x, y, z))
					break
				if Blocos.SOLIDO[id]:
					if not Blocos.SOLIDO[J.m.pegar(x, y + 1, z)] and not Blocos.SOLIDO[J.m.pegar(x, y + 2, z)]: pedra.append(Vector3(x, y, z))
					break
	_celulas = lava.size()
	var pior := 0.0
	for l in lava:
		var m := INF
		for s in pedra: if s.y - l.y <= 1: m = minf(m, Vector2(s.x - l.x, s.z - l.z).length())
		if m < INF: pior = maxf(pior, m)
	return pior
