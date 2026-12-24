extends "res://provas/veu_lutas.gd"
# As lutas de veu_lutas.gd no terreno gerado de verdade: o Urso acorda com passos na toca dele, e o Sandworm, com três toques no sino.   node godot/ferramentas/vez.mjs leve provas/veu_mundo.gd
var toques := []
var sino := {}
func _init() -> void:
	Blocos.carregar()
	Chefes.liga()
	Inimigos.liga()
	var ruins := 0
	var quais := OS.get_cmdline_user_args()
	for nome in quais if quais else PackedStringArray(["toca_real", "sino_real", "sino_fronteira", "derruba"]):
		if nome == "derruba":
			ruins += _derruba()
			continue
		var c: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/%s.json" % nome)).cena
		toques = c.get("toques", []).map(func(v): return int(v))
		sino = {"id": int(c.sino.id), "x": int(c.sino.x), "y": int(c.sino.y), "z": int(c.sino.z)}
		ruins += _cena(nome)
	quit(1 if ruins else 0)
# O golpe derruba a Bulbeira natural do caminho e deixa em pé a que tem obra ao lado: todo bloco mudado, igual ao do original.
func _derruba() -> int:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/derruba.json"))
	_terreno(g.mundo)
	J.ed = {}
	J.quedas = []
	J.estado = "jogo"
	J.j = Base.novoJogador(Vector3(g.mundo.centro[0], 90, g.mundo.centro[1]))
	Ve.duble = null
	Chefes.abrir(null)
	var erro := ""
	var tombou := 0
	for k in g.golpes.size():
		var q: Dictionary = g.golpes[k]
		if q.obra: Blocar.por(int(q.obra[0]), int(q.obra[1]), int(q.obra[2]), int(q.obra[3]))
		Chefes.CH.solo.clear()
		J.quedas.clear()
		Chefes.CH_derruba(q, 27)
		if J.quedas: tombou += 1
		var ed := []
		for c in J.ed:
			for i in J.ed[c]: ed.append("%d,%d,%d,%d" % [((c >> 16) - 32768) * 16 + (i & 15), i >> 8, ((c & 65535) - 32768) * 16 + (i >> 4 & 15), J.ed[c][i]])
		ed.sort()
		var quer: Array = q.ed.duplicate()
		quer.sort()
		if ed != quer or J.quedas.size() != int(q.quedas): erro = "golpe %d: %d células e %d quedas, eram %d e %d" % [k, ed.size(), J.quedas.size(), quer.size(), q.quedas]
		if erro: break
	print("%s derruba: %d Bulbeiras, %d tombaram %s" % ["FALHOU" if erro else "ok", g.golpes.size(), tombou, erro])
	return 1 if erro else 0
func _terreno(g: Dictionary) -> void:
	J.protege = {}
	J.seed = int(g.seed)
	J.g = Blocar.gerador(J.seed)
	J.m = Mundo.new()
	var cx := int(g.centro[0]) >> 4
	var cz := int(g.centro[1]) >> 4
	for a in range(-int(g.raio), int(g.raio) + 1):
		for b in range(-int(g.raio), int(g.raio) + 1):
			var u: PackedInt32Array = J.g._n.gerar(cx + a, cz + b)
			J.m.entrar(cx + a, cz + b, u.slice(0, 36864), u[36864])
func _poe(anda: Array, i: int) -> void:
	var a: Array = anda[i]
	var b: Array = anda[maxi(0, i - 1)]
	J.j.p = Vector3(a[0], a[2], a[1])
	J.j.v = Vector3((a[0] - b[0]) * 60, 0, (a[1] - b[1]) * 60)
	J.j.yaw = i * .01
	if i in toques: Chefes.usar(sino)
