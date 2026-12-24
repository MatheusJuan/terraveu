extends SceneTree
# Blocar.por(), agua() e lava() contra o jogo inteiro no Node, e o gerador com chunks protegidos.
#   node godot/provas/mundo-por.mjs   e depois   node godot/ferramentas/vez.mjs leve provas/mundo_por.gd
var falhas := 0
func diz(ok: bool, o: String, extra = "") -> void:
	falhas += int(not ok)
	print("ok " if ok else "FALHOU ", o, " ", "" if ok else extra)

func _foto() -> Dictionary:
	var e := []
	var ks := J.ed.keys()
	ks.sort()
	for k in ks:
		var l := []
		var ps: Array = J.ed[k].keys()
		ps.sort()
		for p in ps: l.append([p, J.ed[k][p]])
		e.append([k, l])
	var c := J.cont.keys()
	c.sort()
	return {"ed": e, "cont": c, "fluxo": J.fluxo.size(), "lava": J.fluxoLava.size()}

func _difere(a: Dictionary, b: Dictionary) -> String:
	for k in b:
		if a[k] != b[k]: return "%s: %s em vez de %s" % [k, str(a[k]).left(300), str(b[k]).left(300)]
	return ""

func _init() -> void:
	Blocos.carregar()
	Texturas.carregar()
	var r: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/mundo/por.json")))
	J.seed = 100
	J.m = Mundo.new()
	J.g = Blocar.gerador(100, 4, {})
	J.j = Base.novoJogador([0, 80, 0])
	var n = J.g.nativo()
	for a in range(-2, 3):
		for b in range(-2, 3):
			var u: PackedInt32Array = n.gerar(a, b)
			J.m.entrar(a, b, u.slice(0, 36864), u[36864])
	for p in r.pedidos: Blocar.por(p[0], p[1], p[2], p[3])
	J.cont["10,102,4"] = {"t": "forno", "slots": [null, {"k": "carvao", "n": 3}, null], "fogo": 0, "total": 0, "prog": 0, "xp": 0}
	var e := ""
	for i in 60:
		Blocar.agua()
		if i % 3 == 2: Blocar.lava()
		if i % 10 == 9 and not e:
			e = _difere(_foto(), r.voltas[i / 10])
			if e: e = "volta %d, %s" % [i, e]
	diz(not e, "água e lava se encontram e viram basalto, em 60 voltas", e)
	for p in r.tira: Blocar.por(p[0], p[1], p[2], p[3])
	e = _difere(_foto(), r.fim)
	diz(not e, "espinheiro, flor, baú e fornalha sem apoio ou tirados", e)
	diz(J.solto.map(func(s): return "%s %d" % [s.s.k, s.s.n]).filter(func(s): return s.begins_with("carvao")) == r.solto, "o que estava na fornalha cai", J.solto)
	var g := Blocar.gerador(100, 4, r.protege)
	for q in r.protegidos:
		var h := HashingContext.new()
		h.start(HashingContext.HASH_MD5)
		h.update(g._n.gerar(q.cx, q.cz).slice(0, 36864).to_byte_array())
		diz(h.finish().hex_encode() == q.guardado, "onde já havia obra o terreno fica como está: " + q.k)
	print("por: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	Frentes.lista.clear()
	quit(1 if falhas else 0)
