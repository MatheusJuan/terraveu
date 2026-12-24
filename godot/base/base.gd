class_name Base
# Contas curtas que todo mundo usa. Porte das linhas 9 a 29, 262 e 1671 de src/jogo.js.
const ESPACOS := 33
const BARRA := 9
const BAT := 100
const RESERVA := 30
const CUSTO_TIRO := 4
static var _nomes: Array = []

static func sorte(a = 1.0, b = null) -> float: return randf() * a if b == null else a + randf() * (b - a)
static func pega(a: Array): return a[randi() % a.size()] if a else null
static func tal(k: String) -> int: return int(J.j.tal.get(k, 0)) if J.j else 0
static func vidaMax() -> int: return 20 + tal("vigor") * 2
static func arMax() -> float: return 12 * (1 + tal("folego") * .4)
static func xpPara(n: int) -> int: return 8 + n * 6
static func jatoMax() -> float: return 3 + tal("jato") * 1.5
static func novaArma() -> Dictionary: return {"calor": 0.0, "travado": 0.0, "tot": 1.0, "espera": 0.0, "pausa": 0.0, "tentou": false, "rel": 0.0, "ger": null}
static func ehProcessador(k: String) -> bool: return k.begins_with("fornalha") or k.begins_with("refinador")
static func nomeDoBloco(id: int) -> String:
	if not _nomes: _nomes = Dados.ler("blocos").map(func(b): return b.k)
	return _nomes[id] if id >= 0 and id < _nomes.size() else ""
static func estagio() -> int: return 3 if J.criativo else int(J.j.get("fab", 0)) if J.j else 0
static func novoJogador(p) -> Dictionary:
	var o := Vector3(p[0], p[1], p[2])
	var inv: Array = [Itens.novo("multi")]
	inv.resize(ESPACOS)
	return {"bat": BAT, "p": o, "v": Vector3.ZERO, "l": .3, "h": 1.75, "yaw": .6, "pit": -.05, "vida": 20, "fome": 20, "sac": 6, "exa": 0, "ar": 12, "fogueiras": [], "xp": 0, "nivel": 0, "pontos": 0, "tal": {}, "inv": inv, "fab": 0, "mod": Itens.modulosNovos(), "veste": [null, null, null], "mao2": [null], "cama": null, "diario": {}, "sel": 0, "nasce": o, "chao": false, "pico": o.y, "feitos": 0, "abates": 0}
