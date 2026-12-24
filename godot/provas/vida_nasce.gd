extends "res://provas/vida.gd"
# Nascimento, limites, peixes e criação contra o jogo: mesma semente, mesmo lugar, nascimento a nascimento. Gabarito: node godot/vida/gabarito.mjs
#   node godot/ferramentas/vez.mjs leve provas/vida_nasce.gd
func _init() -> void:
	var pasta := "res://gerado/provas-vida/"
	var lugares: Dictionary = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(pasta + "lugares.json")))
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(pasta + "nascem.json"))
	Vida.carregar()
	VidaFora.azar = azar
	for k in ["efeito", "soltar", "ganhar", "part", "estilhaco", "tom", "bloco", "conta", "recado"]: VidaFora.troca[k] = func(_a = null, _b = null, _c = null, _d = null, _e = null): return null
	VidaFora.troca.registrar = func(_t): return {"vencidos": 0}
	VidaFora.troca.mao = func(): return null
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
	for c in g.peixes:
		_abre(mundos[c.onde], c)
		for i in 240:
			VidaPeixes.peixes(1 / 60.0)
			VidaPeixes.BI_cuidarLume(1 / 60.0)
		var porque := "" if J.peixes.size() == c.l.size() and tirou == int(c.tirou) else "%d e %d peixes, %d e %d sorteios" % [c.l.size(), J.peixes.size(), c.tirou, tirou]
		for i in mini(J.peixes.size(), c.l.size()):
			var f: Dictionary = J.peixes[i]
			var q: Array = c.l[i]
			if f.e.nome != q[0] or f.p.distance_to(Vector3(q[1], q[2], q[3])) > .01: porque = "peixe %d: %s | %s %s" % [i, q, f.e.nome, f.p]
		ruins += int(porque != "")
		print("%s peixes, %s %s: %d %s" % ["FALHOU" if porque else "ok    ", c.onde, "noite" if c.noite else "dia", c.l.size(), porque])
	# Criação
	var c: Dictionary = g.cria
	c.merge({"noite": 0, "semente": 321})
	_abre(mundos.campina, c)
	for q in c.p0: Vida.criarMob("bolim", Vector3(q[0], q[1], q[2])).merge({"manso": true, "amor": 30.0}, true)
	var quando := []
	for i in 900:
		Vida.mobs(1 / 60.0)
		VidaCriacao.criacao(1 / 60.0)
		if J.mobs.size() > 2 and not quando: quando = [i, J.mobs[2].p, J.mobs[2].l, J.mobs[2].filhote]
	var certo: bool = quando and quando[0] == int(c.quando[0]) and absf(quando[2] - c.quando[4]) < 1e-4 and J.mobs.size() == int(c.n) and tirou == int(c.tirou)
	for i in J.mobs.size(): certo = certo and (J.mobs[i].p as Vector3).distance_to(Vector3(c.fim[i][0], c.fim[i][1], c.fim[i][2])) < .02
	ruins += int(not certo)
	print("%s criação: filhote no passo %s no jogo e %s no Godot, sorteios %d e %d" % ["ok    " if certo else "FALHOU", c.quando[0], quando[0] if quando else "nunca", c.tirou, tirou])
	print("censo: ", ", ".join(censo.keys().map(func(k): return "%s %d" % [k, censo[k]])))
	print("nascimento: ", "tudo certo" if not ruins else "%d com diferença" % ruins)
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
