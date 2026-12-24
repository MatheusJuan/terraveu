extends SceneTree
# Nativo.repartir() contra Nativo.malhar(): as mesmas faces do chão, nenhuma a mais nem a menos, e Terreno._vira() só esconde face de costas para a câmera.
#   node godot/ferramentas/vez.mjs leve provas/mundo_repartir.gd
var falhas := 0

func diz(certo: bool, texto: String) -> void:
	if not certo: falhas += 1
	print("ok " if certo else "FALHOU ", texto)

func faces(p: PackedVector3Array, d: PackedByteArray, l: PackedByteArray, conta: Dictionary, soma: int) -> void:
	for f in range(0, p.size(), 4):
		var k := hash([p.slice(f, f + 4), d.slice(f * 4, f * 4 + 16), l.slice(f * 4, f * 4 + 16)])
		conta[k] = conta.get(k, 0) + soma

func _initialize() -> void:
	Blocos.carregar()
	Texturas.carregar()
	Malhas.preparar(12)
	var g := GeradorMundo.new(4242, 4)
	var total := 0
	var sombra := 0
	var vistas := 0
	var erradas := 0
	var sobra := 0
	var sorte := RandomNumberGenerator.new()
	sorte.seed = 7
	for lugar in [Vector2i(0, 0), Vector2i(60, -45), Vector2i(-130, 88), Vector2i(210, 190)]:
		var m := Mundo.new()
		for i in range(-2, 3): for j in range(-2, 3):
			var b: PackedInt32Array = g.nativo().gerar(lugar.x + i, lugar.y + j)
			var topo := b[36864]
			b.resize(36864)
			m.entrar(lugar.x + i, lugar.y + j, b, topo)
		for i in range(-1, 2): for j in range(-1, 2):
			var volta := m.volta(lugar.x + i, lugar.y + j)
			var a: Array = Nativo.n.malhar(volta, lugar.x + i, lugar.y + j, true)
			var r: Array = Nativo.n.repartir(volta, lugar.x + i, lugar.y + j, true, Texturas.recorte)
			var conta := {}
			faces(a[0], a[1], a[2], conta, 1)
			for k in 7: if r[1 + k * 3] != null: faces(r[1 + k * 3], r[2 + k * 3], r[3 + k * 3], conta, -1)
			sobra += conta.values().filter(func(v): return v != 0).size()
			for k in range(3, 18): if a[k] != r[k + 19]: sobra += 1
			total += a[0].size() / 4
			sombra += r[0].size() / 4
			var q := Mundo.Chunk.new() # a mesma conta de Terreno, com câmeras ao acaso
			q.no = Node3D.new()
			for n in 7: q.no.add_child(Node3D.new())
			var t := Terreno.new()
			for d in 6:
				var c := AABB(r[1 + d * 3][0], Vector3.ZERO) if r[1 + d * 3] != null else AABB()
				if r[1 + d * 3] == null: continue
				for v in r[1 + d * 3]: c = c.expand(v)
				q.lim[d] = (c.end if d & 1 else c.position)[d >> 1]
			for k in 12:
				t._olho = Vector3(sorte.randf_range(-40, 56), sorte.randf_range(4, 110), sorte.randf_range(-40, 56))
				t._vira(q)
				for d in 6:
					var p = r[1 + d * 3]
					if p == null: continue
					if q.no.get_child(1 + d).visible: vistas += p.size() / 4
					else: for f in range(0, p.size(), 4):
						var frente: Vector3 = (p[f + 1] - p[f]).cross(p[f + 2] - p[f]) # a ordem do jogo: a normal sai para o lado de quem vê
						if frente.dot(t._olho - p[f]) > 0: erradas += 1
			t.free()
			q.no.free()
	diz(sobra == 0, "as mesmas faces, com os mesmos bytes: %d no chão, %d diferentes" % [total, sobra])
	diz(erradas == 0, "nenhuma face de frente para a câmera foi escondida: %d" % erradas)
	diz(sombra < total, "fazem sombra %d%% das faces" % (100 * sombra / total))
	diz(vistas < total * 12, "vão para a placa %d%% das faces, em 432 vistas" % (100 * vistas / (total * 12)))
	print("repartir: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	Malhas.materiais.clear()
	Texturas.soltar()
	quit(falhas)
