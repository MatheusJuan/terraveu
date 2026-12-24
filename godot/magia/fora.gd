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
static func malhado(cx: int, cz: int) -> bool: # chunk com o chão desenhado agora: o ?.g do original
	if troca.has("pronto"): return troca.pronto.call(cx, cz)
	var q = J.m.chunk(cx, cz)
	return q != null and q.no != null and q.no.get_child(0).visible
# Colisão do jogo no próprio Dictionary { p, v, l, h, chao }. Devolve true se bateu.
static func eixo(c: Dictionary, a: int, d: float) -> bool: return true if (troca.eixo.call(c, a, d) if troca.has("eixo") else (Fisica as Script).call("eixo", J.m, c, a, d)) else false
static func degrau(c: Dictionary, a: int, antes: float, d: float) -> bool: return true if (troca.degrau.call(c, a, antes, d) if troca.has("degrau") else (Fisica as Script).call("degrau", J.m, c, a, antes, d)) else false
static func MOB(t: String) -> Dictionary: return troca.MOB[t] if troca.has("MOB") else Dados.ler("MOB")[t]
static func opcao(k: String, padrao): # J.OP do contrato
	var op = troca.OP if troca.has("OP") else (J as Script).get("OP")
	return op.get(k, padrao) if op is Dictionary else padrao
static func calmo() -> bool: return true if opcao("calmo", false) else false # movimento reduzido
static func noite() -> float:
	if troca.has("noite"): return troca.noite.call()
	var R = (J as Script).get("R")
	return R.get("noite", 0.0) if R is Dictionary else 0.0

# ---------- desenho: classe Desenho, da frente ar ----------
static func parte(modelo: String, nome: String, m: Transform3D, luz: Vector3, cor = null) -> void: _vai("parte", [modelo, nome, m, luz, 0 if cor == null else 1, cor], Desenho.parte)
static func peca(m: Transform3D, cor: Vector3, luz: Vector3, op := {}) -> void: _vai("peca", [m, cor, luz, op], Desenho.peca)
static func luzEm(p: Vector3) -> Vector3:
	var l = _vai("luzEm", [p], Ar.luzEm)
	return Vector3(l[0], l[1], l[2]) if l != null else Vector3(15, 0, 0)
static func textura(k: String) -> int: return troca.textura.call(k) if troca.has("textura") else Texturas.info.nomes.find(k)
static func camera() -> Vector3:
	if troca.has("camera"): return troca.camera.call()
	return Partes.camera().global_position
# Criatura inteira na cena, no clipe dela: classe Boneco, da frente vida.
const BONECO := "res://vida/boneco.gd"
static func boneco_existe(t: String) -> bool: return ResourceLoader.exists(BONECO) and load(BONECO).existe(t)
static func boneco(t: String) -> Node3D: return load(BONECO).novo(t)
static func nev() -> float: return troca.nev if troca.has("nev") else Tela.atual.ceu.u.get("uNev", 0.0) if is_instance_valid(Tela.atual) and Tela.atual.ceu else 0.0 # antes do primeiro quadro o céu ainda não tem névoa
static func longe() -> float: # R.q.longe: até onde vai o relevo distante
	var R = (J as Script).get("R")
	return R.get("longe", 304.0) if R is Dictionary else 304.0

# ---------- o que os chefes dividem: src/frentes/20-chefes-a-comum.js, na classe Chefes da frente veu ----------
static var _ch: Script = null
static func _chefes() -> Script:
	if _ch == null:
		for c in ProjectSettings.get_global_class_list(): if c["class"] == "Chefes": _ch = load(c.path)
	return _ch
static func CH() -> Dictionary: return troca.CH if troca.has("CH") else _chefes().get("CH")
static func ch(nome: String, a := []): return troca[nome].callv(a) if troca.has(nome) else _chefes().callv(nome, a)
static func ch_som(nome: String, a := []) -> void: # CH_som.baque(v) e os outros
	if troca.has("CH_som"): troca.CH_som.call(nome, a)
	else: _chefes().get_script_constant_map().CH_som.callv(nome, a)
static func parado(_m = null, _dt = null, _c = null) -> bool: return true # a ia de quem a própria frente move
# Põe um chefe no sistema da frente veu: CH_LUTA[t] = luta; aoFerir e ia na ficha dele em MOB; e a arena dele, que os robôs não mineram, em CH_arenas.
static func junta_chefe(t: String, luta: Dictionary, fere: Callable, arena: Callable) -> void:
	MOB(t).merge({"desenha": true, "ia": parado, "aoFerir": fere}, true) # desenha: o corpo é da frente dele, e a vida pula
	if _chefes() == null: return
	_chefes().get("CH_LUTA")[t] = luta
	var A = _chefes().get("CH_arenas")
	if A is Array: A.append(arena)

# ---------- os lugares do gerador, da frente mundo ----------
# Observatório: { x, y, z, dx, dz }. Cratera: { x, z, k, y, giro, tem, anel }.
static func observatorios(x: float, z: float, raio := 1) -> Array: return troca.observatorios.call(x, z, raio) if troca.has("observatorios") else J.g.observatoriosPerto(x, z, raio) if J.g and J.g.has_method("observatoriosPerto") else []
static func crateraEm(x: float, z: float): return troca.crateraEm.call(x, z) if troca.has("crateraEm") else J.g.crateraEm(x, z) if J.g and J.g.has_method("crateraEm") else null
static func craterasPerto(x: float, z: float) -> Array: return troca.craterasPerto.call(x, z) if troca.has("craterasPerto") else J.g.craterasPerto(x, z) if J.g and J.g.has_method("craterasPerto") else []
