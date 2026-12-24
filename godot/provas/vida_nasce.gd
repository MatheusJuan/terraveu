extends "res://provas/vida.gd"
# Nascimento e limites contra o jogo: mesma semente, mesmo lugar, nascimento a nascimento. Gabarito: node godot/vida/gabarito.mjs (com "veu", os inimigos do Véu entram no sorteio)
#   node godot/ferramentas/vez.mjs leve provas/vida_nasce.gd
func _initialize() -> void:
	var pasta := "res://gerado/provas-vida/"
	var lugares: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(pasta + "lugares.json")))
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(pasta + "nascem.json"))
	Vida.carregar()
	if g.veu: Inimigos.liga() # os inimigos do Véu disputam as mesmas vagas
	VidaFora.azar = azar
	for k in ["efeito", "soltar", "ganhar", "part", "estilhaco", "tom", "bloco", "conta", "recado"]: VidaFora.troca[k] = func(_a = null, _b = null, _c = null, _d = null, _e = null): return null
	VidaFora.troca.registrar = func(_t): return {"vencidos": 0}
	VidaFora.troca.mao = func(): return null
	VidaFora.troca.atraido = func(_m): return null
	VidaFora.troca.naEsquerda = func(): return null
	var ruins := 0
	var mundos := {}
	var censo := {}
	for c in g.nascem:
		if not mundos.has(c.onde): mundos[c.onde] = _mundo(pasta, c.onde, lugares[c.onde])
		_abre(mundos[c.onde], c)
		J.dif = int(c.dif)
		VidaBiomas.FREQ.espera = 0.0
		var l := []
		for i in (120 if c.cheio else 50):
			if not c.cheio: J.mobs.clear()
			var n: int = J.mobs.size()
			Vida.povoar()
			VidaBiomas.BI_nascer()
			l.append_array(J.mobs.slice(n if c.cheio else 0))
		var porque := "" if l.size() == c.l.size() else "%d no jogo, %d no Godot" % [c.l.size(), l.size()]
		for i in mini(l.size(), c.l.size()):
			var q: Array = c.l[i]
			if l[i].t != q[0] or (l[i].p as Vector3).distance_to(Vector3(q[1], q[2], q[3])) > .01:
				porque = "nascimento %d: %s no jogo, %s %s no Godot" % [i, q, l[i].t, l[i].p]
				break
			var chave := "%s %s" % [c.onde, l[i].t]
			censo[chave] = censo.get(chave, 0) + 1
		if not porque and tirou != int(c.tirou): porque = "%d sorteios no jogo, %d no Godot" % [c.tirou, tirou]
		var maus := 0
		for m in J.mobs: maus += int(m.d.get("mau", false))
		if maus > Vida.limite(): porque += " passou do limite: %d hostis" % maus
		ruins += int(porque != "")
		print("%s %s %s%s: %d nascimentos%s" % ["FALHOU" if porque else "ok    ", c.onde, "noite" if c.noite else "dia", (", até encher, " + ("Duro" if c.dif == 2 else "Normal")) if c.cheio else "", c.l.size(), " | " + porque if porque else ", %d hostis no fim" % maus if c.cheio else ""])
	for onde in g.fujoes:
		J.m = mundos[onde][0]
		J.ed = {}
		var l: Dictionary = lugares[onde]
		var achados := []
		for x in range(l.cx * 16, (l.cx + l.n) * 16):
			for z in range(l.cz * 16, (l.cz + l.n) * 16):
				for y in range(1, Mundo.H - 1):
					if VidaFauna.FA_ehCogu(J.m.pegar(x, y, z)) and VidaFauna.FA_ehFujao(x, y, z): achados.append([x, y, z])
		var certo: bool = achados == Dados.inteiros(g.fujoes[onde])
		if achados: # brota: o bloco sai do mundo e a criatura fica no lugar dele
			var q: Array = achados[0]
			VidaFora.troca.por = func(x, y, z, id): J.m.mudar(x, y, z, id)
			var m := VidaFauna.FA_brotar(q[0], q[1], q[2])
			certo = certo and J.m.pegar(q[0], q[1], q[2]) == 0 and m.solta and VidaFauna.FA_ehCogu(Blocos.num[m.tipo])
		ruins += int(not certo)
		print("%s fujões, %s: %d no jogo, %d no Godot" % ["ok    " if certo else "FALHOU", onde, g.fujoes[onde].size(), achados.size()])
	print("censo: ", ", ".join(censo.keys().map(func(k): return "%s %d" % [k, censo[k]])))
	print("nascimento: ", "tudo certo" if not ruins else "%d com diferença" % ruins)
	Vida.solta()
	quit(1 if ruins else 0)
func _abre(w: Array, c: Dictionary) -> void:
	J.m = w[0]
	J.g = w[1]
	var noite: bool = c.noite > 0
	VidaFora.troca.dia = func(): return 0.0 if noite else 1.0
	VidaFora.troca.noite = func(): return 1.0 if noite else 0.0
	J.t = .75 if noite else .25
	J.gen = 4
	J.dif = 1
	J.criativo = false
	J.estado = "jogo"
	J.livre = false
	J.seed = 2024
	J.mobs = []
	J.peixes = []
	J.rebanho = []
	J.j = {"p": Vector3(c.p[0], c.p[1], c.p[2]), "v": Vector3.ZERO, "vida": 20.0, "agacha": false, "barco": null, "chao": true, "yaw": 0.0, "h": 1.75, "abates": 0, "diario": {}}
	sem = int(c.semente)
	tirou = 0
