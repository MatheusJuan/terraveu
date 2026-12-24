extends SceneTree
# O Boneco de cada criatura: nasce, troca de clipe conforme o estado e deixa as juntas onde o jogo as põe.
#   node godot/ferramentas/vez.mjs leve provas/vida_boneco.gd
const ESTADOS := { # criatura → [campos, clipe esperado]
	"bolim": [[{}, "parado"], [{"anda": 1.0}, "anda"], [{"anda": 3.4}, "foge"]], "pipoco": [[{}, "parado"], [{"chao": false}, "ar"]], "galhudo": [[{"anda": 4.8}, "foge"]],
	"espreita": [[{"anda": 4.5}, "corre"], [{"bote": 1.0}, "bote"]], "lascado": [[{"espera": 1.0}, "atira"], [{"espera": -1.0}, "parado"]], "cascudo": [[{"investe": 1.0, "anda": 5.0}, "investe"], [{"bote": .5}, "bote"]],
	"fujao": [[{"solta": false, "tipo": "cogumelo"}, "disfarce"], [{"solta": true, "susto": .3}, "susto"], [{"solta": true, "anda": 4.4}, "foge"]], "raposa": [[{"senta": true}, "senta"], [{"anda": 4.8}, "foge"]],
	"escorpiao": [[{"golpe": "ferrao", "golpeT": .5}, "ferrao"], [{"golpe": "garra", "golpeT": .5}, "garra"], [{"anda": 2.7}, "corre"]], "aranha": [[{"parede": [2, -1.0], "anda": 2.1}, "parede"], [{"golpe": "salto", "golpeT": .8}, "salto"]],
	"tatu": [[{"bola": 1.0}, "bola"], [{"bola": 1.0, "anda": 3.0}, "rola"]], "cabra": [[{"preparo": .1}, "preparo"], [{"voo": true, "chao": false}, "ar"], [{"golpe": "cabecada", "golpeT": .4}, "cabecada"]],
	"caranguejo": [[{"lado": -1, "anda": 1.4}, "anda_e"], [{"lado": 1, "ameaca": .3}, "ameaca"]], "mariposa": [[{}, "voa"], [{"pousada": 2.0}, "pousada"]], "coruja": [[{"voando": true}, "voa"], [{"sono": true}, "sono"]],
	"lobo": [[{"uiva": 1.0}, "uiva"], [{"raiva": 5.0, "anda": 2.4}, "cerca"], [{"golpe": "mordida", "golpeT": .3}, "mordida"]], "cipo": [[{}, "disfarce"], [{"desperto": 1}, "desperta"], [{"desperto": 1, "golpe": "bocada", "golpeT": .3}, "bocada"]],
	"ra": [[{"canta": 1.0}, "canta"], [{"boia": true}, "nada"], [{"chao": false}, "ar"]], "salamandra": [[{"boia": true}, "banho"], [{"apaga": 5.0}, "fria_parada"], [{"anda": 3.4}, "foge"]], "eremita": [[{"fecha": 2.0}, "esconde"], [{"fecha": 2.0, "espia": 1.0}, "espia"]],
	"morcego": [[{"dorme": true}, "dorme"], [{"golpe": "rasante", "golpeT": .8}, "rasante"], [{"anda": 5.0}, "corre"]], "sanguessuga": [[{"nadando": true, "anda": 2.0}, "nada"], [{"presa": 3.0, "cheia": 1.0}, "cheia"]],
	"golem": [[{}, "dorme"], [{"dorme": false, "golpe": "pancada", "golpeT": 1.0}, "pancada"], [{"dorme": false, "anda": 1.7}, "anda"]], "serpente": [[{}, "parado"], [{"golpe": "bote", "golpeT": 1.0}, "bote"]], "peixelume": [[{}, "nada"]],
}
class Luz:
	func pegar(_x, _y, _z): return 0
	func luz(_x, _y, _z, k): return 0 if k else 15
	func chunk(_x, _z): return true
func _initialize() -> void:
	await process_frame
	Vida.liga()
	J.m = Luz.new()
	J.livre = false
	J.clima = {"i": 0.0}
	J.j = {"p": Vector3(0, 0, 3), "v": Vector3.ZERO, "vida": 20.0, "diario": {}}
	var raiz := Node3D.new()
	root.add_child(raiz)
	Boneco.raiz = raiz
	var ruins := 0
	var t := 10.0
	for k in ESTADOS:
		var certo := []
		for e in ESTADOS[k]:
			J.mobs = []
			var m := Vida.criarMob(k, Vector3.ZERO)
			m.merge({"chao": true, "espera": 0.0}, true)
			m.merge(e[0], true)
			var andou := 0.0
			for q in 30:
				m.p.x += m.anda / 60
				t += 1 / 60.0
				VidaDesenho.desenhar(t)
			var b: Boneco = m.boneco
			var torta := false
			for i in b.esq.get_bone_count():
				if not b.esq.get_bone_global_pose(i).is_finite(): torta = true
			if b.clipe != e[1] or torta: certo.append("%s: tocou %s%s" % [e[1], b.clipe, ", junta sem número" if torta else ""])
		if certo: ruins += 1
		print("%s %s: %d estados%s" % ["FALHOU" if certo else "ok    ", k, ESTADOS[k].size(), " " + "; ".join(certo) if certo else ""])
	# Dor: a cabeça do Bolim desce o que a pose do jogo manda, e volta.
	J.mobs = []
	var m := Vida.criarMob("bolim", Vector3.ZERO)
	m.chao = true
	var alturas := []
	for passo in [0.0, .3, 0.0]:
		for q in 24:
			t += 1 / 60.0
			m.dor = passo
			VidaDesenho.desenhar(t)
		alturas.append(m.boneco.junta("cabeca").basis.z.normalized().y)
	var encolhe := absf(asin(alturas[1]) - asin(alturas[0]))
	var bom: bool = encolhe > .25 and encolhe < .55 and absf(asin(alturas[2]) - asin(alturas[0])) < .15
	print("%s a dor inclina a cabeça do Bolim %.2f rad e passa" % ["ok    " if bom else "FALHOU", encolhe])
	if not bom: ruins += 1
	J.mobs = []
	for q in 3:
		t += .02
		VidaDesenho.desenhar(t)
		await process_frame
	print("%s ninguém sobra na cena depois que as criaturas somem: %d" % ["ok    " if raiz.get_child_count() == 0 else "FALHOU", raiz.get_child_count()])
	if raiz.get_child_count(): ruins += 1
	# Custo: 24 criaturas perto, andando.
	for i in 24: Vida.criarMob(["lobo", "bolim", "raposa", "golem", "aranha", "ra"][i % 6], Vector3(i % 6, 0, i / 6)).merge({"chao": true, "anda": 2.0}, true)
	for q in 10: VidaDesenho.desenhar(t + q * .016)
	var ini := Time.get_ticks_usec()
	for q in 120: VidaDesenho.desenhar(t + 1 + q * .016)
	print("       desenho de 24 criaturas: %.2f ms por quadro, sem janela" % ((Time.get_ticks_usec() - ini) / 120000.0))
	print("boneco: ", "tudo certo" if not ruins else "%d com falha" % ruins)
	Vida.solta()
	quit(1 if ruins else 0)
