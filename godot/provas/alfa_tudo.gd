extends SceneTree
# Passa por tudo pela cena principal, com as classes de verdade: nada pode dar erro de script. Não compara com o original; isso é das provas de cada frente.
#   node godot/ferramentas/vez.mjs leve provas/alfa_tudo.gd [-- criaturas | chefes | robos | telas | clima | viagem]
class Ouvido extends Logger:
	var erros := {}
	func _log_error(_f: String, arq: String, linha: int, codigo: String, porque: String, _e: bool, tipo: int, pilha: Array[ScriptBacktrace]) -> void:
		if tipo != Logger.ERROR_TYPE_SCRIPT: return
		var onde := "%s:%d" % [arq.get_file(), linha]
		if pilha and pilha[0].get_frame_count(): onde = "%s:%d" % [pilha[0].get_frame_file(0).get_file(), pilha[0].get_frame_line(0)]
		var k := onde + " " + (porque if porque else codigo)
		erros[k] = erros.get(k, 0) + 1
var ouvido := Ouvido.new()
var ruins := 0
var casa: Vector3

func _initialize() -> void:
	OS.add_logger(ouvido)
	Salvar.pasta = OS.get_environment("TEMP").path_join("terraveu-prova-tudo-%d" % OS.get_process_id()) # as partes rodam ao mesmo tempo
	roda()

func quadros(n: int, cada := Callable()) -> void:
	for i in n:
		J.j.vida = 20.0
		J.j.fome = 20.0
		if cada.is_valid(): cada.call(i)
		await process_frame

func fecha(nome: String, extra = "") -> void:
	var e: Dictionary = ouvido.erros.duplicate()
	ouvido.erros.clear()
	print("  ", "certo  " if e.is_empty() else "ERRADO ", nome, " ", extra)
	for k in e: print("      %d× %s" % [e[k], k.left(200)])
	if e: ruins += 1

func roda() -> void:
	var partes := Array(OS.get_cmdline_user_args())
	var cena: Node = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(cena)
	await quadros_livres(5)
	fecha("menu")
	Salvar.criarMundo("Tudo", "100", 1)
	for i in 1500:
		if J.pronto: break
		await process_frame
	J.estado = "jogo"
	await quadros(40)
	casa = J.j.p
	fecha("mundo novo", "pronto" if J.pronto else "NÃO ficou pronto")
	for p in ["criaturas", "chefes", "robos", "telas", "clima", "viagem"]:
		if partes.is_empty() or partes.has(p): await call(p)
	Salvar.salvar()
	fecha("salvar com tudo dentro")
	print("alfa inteira %s: %s | falta: %s" % [" ".join(partes), "tudo certo" if not ruins else "%d partes com erro" % ruins, ", ".join(Falta.vistas.keys())])
	J.id = null
	cena.queue_free()
	await process_frame
	quit(1 if ruins else 0)

func quadros_livres(n: int) -> void:
	for i in n: await process_frame

func perto(d := 6.0) -> Vector3:
	var f := Vector3(-sin(J.j.yaw), 0, -cos(J.j.yaw))
	return casa + f * d + Vector3.UP

func criaturas() -> void:
	J.mobs = []
	for t in Dados.ler("MOB"):
		if t in ["sandworm", "urso", "fenix", "guardiao"]: continue
		J.R.noite = 1.0
		var m := Vida.criarMob(t, perto())
		var tinha := J.mobs.size()
		await quadros(45)
		var anda: float = m.p.distance_to(perto())
		for g in 60:
			if not Lista.tem(J.mobs, m): break
			Vida.ferirMob(m, 5.0, 1.0, 0.0)
			await quadros(1)
		await quadros(20)
		fecha("criatura " + t, "andou %.1f, %s" % [anda, "vive depois de 60 golpes" if Lista.tem(J.mobs, m) else "vencida"] if tinha else "não entrou em J.mobs")
		J.mobs = []

func chefes() -> void:
	for c in [["sandworm", Verme.CH_acordaVerme], ["fenix", Fenix.FX_acorda], ["guardiao", Guardiao.GU_acorda], ["urso", Urso.CH_acordaUrso]]:
		J.mobs = []
		var onde := perto(10)
		var lugar = _toca() if c[0] == "urso" else _sino() if c[0] == "sandworm" else null # um só acorda na região da toca; o outro foge fora da areia do sino
		if lugar != null: onde = lugar
		J.j.p = casa if lugar == null else onde + Vector3(9, 3, 0)
		J.pronto = false # o mundo recarrega em volta, como numa viagem
		await process_frame
		for i in 1500:
			if J.pronto: break
			await process_frame
		c[1].call(onde)
		var m = null
		for q in J.mobs: if q.t == c[0] and q.get("de") == null: m = q
		var antes: float = m.vida if m else 0.0
		var fases := {}
		var fim := Time.get_ticks_msec() + 30000 # a chegada dura segundos, e nela o chefe não leva dano
		while m and Time.get_ticks_msec() < fim and not (fases.size() > 2 and m.vida < antes):
			await quadros(20, func(_i): if m.get("ch"): fases[str(m.ch.get("estado"))] = true)
			if Lista.tem(J.mobs, m): Vida.ferirMob(m, 4.0, 0.0, 0.0)
		fecha("chefe " + c[0], "vida de %.0f a %.0f, estados %s" % [antes, m.vida, " ".join(fases.keys())] if m else "NÃO ACORDOU")
		if m == null or m.vida >= antes:
			print("  ERRADO chefe %s não lutou" % c[0])
			ruins += 1
	J.mobs = []

func _toca() -> Vector3:
	var t = J.g.tocaDaRegiao(-42, 417)
	return Vector3(t.x + .5, t.h + 1, t.z + .5)
func _sino() -> Vector3:
	for r in range(0, 6000, 250):
		for a in 12:
			for e in J.g.sinosPerto(casa.x + cos(a * TAU / 12) * r, casa.z + sin(a * TAU / 12) * r): return Vector3(e.x + .5, J.g.coluna(e.x, e.z).h + 1, e.z + .5)
	return casa

func robos() -> void:
	var i := 0
	for t in Dados.ler("RO_TIPOS"):
		var e := [floori(casa.x) + 2 + i % 3 * 3, floori(casa.y), floori(casa.z) + 2 + i / 3 * 3]
		i += 1
		Blocar.por(e[0], e[1], e[2], Dados.ler("B").robo_estacao)
		var r := Robos.RO_criar(t, e, {"dono": J.j.get("nome", ""), "area": {"x0": e[0] - 6, "x1": e[0] + 6, "z0": e[2] - 6, "z1": e[2] + 6, "y": e[1]}})
		await quadros(120)
		fecha("robô " + t, r.get("est") if Lista.tem(Robos.lista, r) else "saiu da lista")

func telas() -> void:
	var k := "%d,%d,%d" % [floori(casa.x) + 1, floori(casa.y), floori(casa.z)]
	for c in [["mochila"], ["mapa"], ["diario"], ["bau", {"t": "bau", "slots": vagas(24)}], ["forno", {"t": "forno", "slots": vagas(3), "fogo": 0, "total": 0, "prog": 0, "xp": 0}], ["fab", {"t": "fab", "fab": true}]]:
		if c.size() > 1: J.cont[k] = c[1]
		Tela_.abrirTela(c[0], k if c.size() > 1 else null)
		await quadros(6)
		Tela_.fecharTela()
		await quadros(3)
		J.cont.erase(k)
		fecha("tela " + c[0], J.estado)
	J.estado = "jogo"
	Tela_.pausar()
	await quadros(5)
	fecha("pausa")
	J.estado = "jogo"

func vagas(n: int) -> Array:
	var l := []
	l.resize(n)
	return l

func clima() -> void:
	for n in [1, 2, 3]:
		J.clima = {"chove": true, "i": 1.0, "n": n, "t": 1e9}
		await quadros(60)
		fecha("chuva %d" % n)
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	for h in [.02, .25, .5, .75, .97]:
		J.t = h
		await quadros(40)
		fecha("hora %.2f" % h)

# Viajar entre fogueiras: o mundo recarrega longe dali, e o jogo volta a andar.
func viagem() -> void:
	J.j.p = casa
	J.j.pontos = 5
	var p := [floori(casa.x) + 400, 90, floori(casa.z)]
	var fogo := [floori(casa.x) + 1, floori(casa.y), floori(casa.z)]
	Blocar.por(fogo[0], fogo[1], fogo[2], Dados.ler("B").fogueira)
	J.j.fogueiras = [{"p": fogo, "nome": "Casa", "cor": 0, "icone": 0}]
	Oficios.viajar(p, 1)
	var saiu: bool = not J.pronto
	for i in 1500:
		if J.pronto and J.chegada == null: break
		await process_frame
	await quadros(300)
	var firme: bool = J.j.chao or Blocos.NIVEL[J.m.pegar(floori(J.j.p.x), floori(J.j.p.y), floori(J.j.p.z))] > 0 # no chão ou na água
	fecha("viagem", "saiu %s, pronto %s, a %.0f blocos, em %s, firme %s" % [saiu, J.pronto, J.j.p.x - casa.x, J.j.p, firme])
	if not (saiu and J.pronto and J.j.p.x - casa.x > 380 and firme):
		print("  ERRADO viagem não chegou")
		ruins += 1
