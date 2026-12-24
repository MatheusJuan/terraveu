class_name MagiaFora
# Tudo o que magias, Guardião e Fênix pedem às outras frentes passa por aqui, no mesmo jeito da VidaFora. Em jogo vai para a classe dona; na prova, `troca` põe outra função no lugar.
# O sorteio também: `azar` recebe um gerador igual ao do Node, e a mesma semente dá a mesma luta nos dois.
static var troca := {} # nome → Callable
static var azar := Callable()
static func r() -> float: return azar.call() if azar.is_valid() else randf()
static func sorte(a := 1.0, b = null) -> float: return r() * a if b == null else a + r() * (b - a)
static func _vai(nome: String, a: Array, dono: Callable): return troca[nome].callv(a) if troca.has(nome) else dono.callv(a)

# ---------- sons: os tons do original, feitos na hora ----------
static func efeito(nome: String, ganho := 1.0) -> void: _vai("efeito", [nome, ganho], Som.efeito)
static func tom(a: Array) -> void: _vai("tom", ["tom", a], _som)
static func sopro(a: Array) -> void: _vai("tom", ["sopro", a], _som)
static func chiado(a: Array) -> void: _vai("tom", ["chiado", a], _som)
static var _tons := {}
static func _tem(classe: Script, f: String) -> bool:
	var k := str(classe.resource_path, f)
	if not _tons.has(k): _tons[k] = classe.get_script_method_list().any(func(q): return q.name == f)
	return _tons[k]
static func _som(jeito: String, a: Array) -> void: if _tem(Som, jeito): (Som as Script).callv(jeito, a) # entram quando a frente do som as criar

# ---------- jogador, mundo e telas ----------
static func part(x: float, y: float, z: float, cor: Vector3, o := {}) -> void: _vai("part", [x, y, z, cor, o], Ar.part)
static func ferir(d: float, motivo: String, kx := 0.0, kz := 0.0, direto := false) -> void: _vai("ferir", [d, motivo, kx, kz, direto], Jogador_.ferir)
static func ganhar(n: float) -> void: _vai("ganhar", [n], Jogador_.ganhar)
static func recado(t: String) -> void: _vai("recado", [t], Tela_.recado)
static func salvar() -> void: _vai("salvar", [], Salvar.salvar)
static func conta(k: String) -> void: _vai("conta", [k], Oficios.conta)
static func stats() -> Dictionary:
	var s = _vai("stats", [], Oficios.stats)
	return s if s is Dictionary else {}
static func criarMob(t: String, p: Vector3) -> Dictionary: return _vai("criarMob", [t, p], Vida.criarMob)
static func livreEm(p: Vector3, l: float, h: float) -> bool: return true if _vai("livreEm", [p, l, h], Jogador_.livreEm) else false
static func olho() -> Vector3: return _vai("olho", [], Jogador_.olho)
static func frente() -> Vector3: return _vai("frente", [], Jogador_.frente)
# O bloco na linha de o, na direção d, até longe: { t: distância, ... } ou null.
static func mirar(o: Vector3, d: Vector3, longe: float):
	var q = _vai("mirar", [o, d, longe], Jogador_.mirar)
	return q if q else null
static func bloco(x: int, y: int, z: int) -> int: return troca.bloco.call(x, y, z) if troca.has("bloco") else J.m.pegar(x, y, z)
static func solido(id: int) -> bool: return troca.solido.call(id) if troca.has("solido") else Blocos.SOLIDO[id] != 0
static func nivel(id: int) -> bool: return troca.nivel.call(id) if troca.has("nivel") else Blocos.NIVEL[id] != 0
static func lava(id: int) -> bool: return troca.lava.call(id) if troca.has("lava") else Blocos.LAVA[id] != 0
static func ficha(id: int) -> Dictionary: return troca.ficha.call(id) if troca.has("ficha") else Blocos.lista[id]
static func pronto(cx: int, cz: int) -> bool: return troca.pronto.call(cx, cz) if troca.has("pronto") else J.m.chunk(cx, cz) != null
# Colisão do jogo num corpo que é Dictionary { p, l, h }. Devolve true se bateu.
static var _c := Fisica.Corpo.new()
static func eixo(c: Dictionary, a: int, d: float) -> bool:
	if troca.has("eixo"): return troca.eixo.call(c, a, d)
	_c.p = c.p
	_c.l = c.l
	_c.h = c.h
	var bateu := Fisica.eixo(J.m, _c, a, d)
	c.p = _c.p
	return bateu
static func degrau(c: Dictionary, a: int, antes: float, d: float) -> bool:
	if troca.has("degrau"): return troca.degrau.call(c, a, antes, d)
	_c.p = c.p
	_c.l = c.l
	_c.h = c.h
	var subiu := Fisica.degrau(J.m, _c, a, antes, d)
	c.p = _c.p
	return subiu
static func MOB(t: String) -> Dictionary: return troca.MOB[t] if troca.has("MOB") else Dados.ler("MOB")[t]
static func opcao(k: String, padrao): # OP do jogo: quem guarda é a frente tela
	if troca.has("OP"): return troca.OP.get(k, padrao)
	var op = (Tela_ as Script).get("OP")
	return op.get(k, padrao) if op is Dictionary else padrao
static func calmo() -> bool: return true if opcao("calmo", false) else false # movimento reduzido
