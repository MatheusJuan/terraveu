class_name VidaFora
# Tudo o que a vida pede às outras frentes passa por aqui. Em jogo, vai para a classe dona; na prova, `troca` põe outra função no lugar.
# O sorteio também: `azar` recebe um gerador igual ao do Node, e a mesma semente dá a mesma criatura nos dois.
static var troca := {} # nome → Callable
static var azar := Callable()

static func r() -> float: return azar.call() if azar.is_valid() else randf()
static func sorte(a := 1.0, b = null) -> float: return r() * a if b == null else a + r() * (b - a)
static func pega(l: Array): return l[int(r() * l.size())]
static func _vai(nome: String, a: Array, dono: Callable): return troca[nome].callv(a) if troca.has(nome) else dono.callv(a)

static func efeito(nome: String, ganho := 1.0) -> void: _vai("efeito", [nome, ganho], Som.efeito)
# Som.tom, Som.sopro, Som.chiado e Som.bloco do original: tons feitos na hora. A frente do som decide como tocar.
static func tom(a: Array) -> void: _vai("tom", ["tom", a], _som)
static func sopro(a: Array) -> void: _vai("tom", ["sopro", a], _som)
static func chiado(a: Array) -> void: _vai("tom", ["chiado", a], _som)
static func bloco(id: int, forte: bool) -> void: _vai("bloco", [id, forte], Som.efeitoBloco)
static func _som(jeito: String, a: Array) -> void:
	if _som_visto < 0: # as funções de tom entram quando a frente do som as criar
		_som_visto = 0
		_som_dono = load("res://som/som.gd")
		for f in _som_dono.get_script_method_list():
			if f.name == "sopro": _som_visto = 1
	if _som_visto == 1: _som_dono.call(jeito, a)
static var _som_visto := -1
static var _som_dono: Script
static func part(x: float, y: float, z: float, cor, o := {}) -> void: _vai("part", [x, y, z, cor, o], Ar.part)
static func estilhaco(x: int, y: int, z: int, id: int, n: int) -> void: _vai("estilhaco", [x, y, z, id, n], Ar.estilhaco)
static func soltar(s, p: Vector3) -> void: _vai("soltar", [s, p], Jogador_.soltar)
static func novo(k: String, n := 1): return _vai("novo", [k, n], _novo)
static func _novo(k: String, n: int): return {"k": k, "n": n}
static func ferir(d: float, motivo: String, kx := 0.0, kz := 0.0, direto := false) -> void: _vai("ferir", [d, motivo, kx, kz, direto], Jogador_.ferir)
static func ganhar(n: float) -> void: _vai("ganhar", [n], Jogador_.ganhar)
static func registrar(t: String) -> Dictionary:
	var q = _vai("registrar", [t], Tela_.registrar)
	return q if q is Dictionary else {"vencidos": 0}
static func conta(k: String) -> void: _vai("conta", [k], Oficios.conta)
static func recado(t: String) -> void: _vai("recado", [t], Tela_.recado)
static func mirar(o: Vector3, d: Vector3, longe: float): return _vai("mirar", [o, d, longe], Jogador_.mirar)
static func por(x: int, y: int, z: int, id: int) -> void: _vai("por", [x, y, z, id], Blocar.por)
static func mao(): return _vai("mao", [], Jogador_.mao)
static func naEsquerda(): return _vai("naEsquerda", [], Jogador_.naEsquerda)
static func gastarMao() -> void: _vai("gastarMao", [], Jogador_.gastarMao)

# R.dia e R.noite do original (ceu(), em src/render.js), direto da hora: a altura do sol entre dois limites.
static func suave(a: float, b: float, x: float) -> float:
	x = clampf((x - a) / (b - a), 0, 1)
	return x * x * (3 - 2 * x)
static func _sol() -> float:
	var e := sin(J.t * TAU)
	return e / sqrt(1 + .32 * .32)
static func dia() -> float: return troca.dia.call() if troca.has("dia") else suave(-.04, .34, _sol())
static func noite() -> float: return troca.noite.call() if troca.has("noite") else suave(.06, -.16, _sol())
