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
	for nome in quais if quais else PackedStringArray(["toca_real", "sino_real"]):
		var c: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/%s.json" % nome)).cena
		toques = c.get("toques", []).map(func(v): return int(v))
		sino = {"id": int(c.sino.id), "x": int(c.sino.x), "y": int(c.sino.y), "z": int(c.sino.z)}
		ruins += _cena(nome)
	quit(1 if ruins else 0)
func _terreno(g: Dictionary) -> void:
	J.protege = {}
	J.seed = int(g.seed)
	J.g = Blocar.gerador(J.seed)
	J.m = Mundo.new()
	var cx := int(g.centro[0]) >> 4
	var cz := int(g.centro[1]) >> 4
	for a in range(-int(g.raio), int(g.raio) + 1):
		for b in range(-int(g.raio), int(g.raio) + 1):
			var u: PackedByteArray = J.g._n.gerar(cx + a, cz + b)
			J.m.entrar(cx + a, cz + b, u.slice(0, 36864), u[36864])
func _poe(anda: Array, i: int) -> void:
	var a: Array = anda[i]
	var b: Array = anda[maxi(0, i - 1)]
	J.j.p = Vector3(a[0], a[2], a[1])
	J.j.v = Vector3((a[0] - b[0]) * 60, 0, (a[1] - b[1]) * 60)
	J.j.yaw = i * .01
	if i in toques: Chefes.usar(sino)
