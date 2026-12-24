extends "res://provas/veu_lutas.gd"
# As criaturas da véu com as classes de verdade das outras frentes, sem dublê (precisa da frente vida na base): nada pode dar erro de script, e o programa fecha com 0. Quem compara com o original é veu_lutas.gd.
#   node godot/ferramentas/vez.mjs leve provas/veu_junto.gd
func _init() -> void:
	Blocos.carregar()
	Tela_.T = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/tela/tabelas.json"))) # a cena da tela é quem carrega
	if "so_estas" in OS.get_cmdline_user_args(): Laco.frentes = ["Magias", "Vida", "Inimigos", "Chefes"]
	Laco.liga()
	_terreno(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/sandworm.json")).mundo)
	J.j = Base.novoJogador(Vector3(0, 62, 4))
	J.j.inv0 = 1e9
	var quais := OS.get_cmdline_user_args() # uma cena por vez cabe em meio minuto
	for cena in [["sandworm", 1500], ["inimigos", 1500], ["urso", 900]]:
		if quais.is_empty() or quais == PackedStringArray(["so_estas"]) or cena[0] in quais: _roda(cena[0], cena[1])
	Vida.solta() # sem isto as funções da tabela de criaturas derrubam o programa ao fechar
	quit()
func _roda(nome: String, n: int) -> void:
	J.mobs = []
	J.ed = {}
	J.estado = "jogo"
	J.criativo = false
	J.dia = 3
	J.dif = 1
	J.R.dia = 0.0
	J.clima = {"chove": true, "i": 1.0, "n": 3, "t": 1e9}
	Chefes.abrir(null)
	if nome == "sandworm": Verme.CH_acordaVerme(Vector3(0, 62, 0))
	elif nome == "urso": Vida.criarMob("urso", Vector3(0, 63, 0))
	else:
		for k in 4: Vida.criarMob(Inimigos.IN_NO_JOGO[k], Vector3(k * 2 - 3, 63, -5))
	var estados := {}
	var vida0: float = J.mobs[0].vida
	for i in n:
		J.j.p = Vector3(5 * sin(i * .01), J.g.coluna(floori(5 * sin(i * .01)), 4).h + 1, 4)
		J.j.vida = 20.0
		J.estado = "jogo"
		Laco.tempo += DT
		Vida.mobs(DT)
		Ar.particulas(DT)
		for f in Frentes.lista:
			if f.nome in ["magias", "inimigos", "chefes"]: f.tick.call(DT)
		for f in Frentes.lista:
			if f.nome in ["magias", "vida_desenho", "inimigos", "chefes"]: f.desenhar.call(Laco.tempo)
		if i % 40 == 20 and J.mobs: Vida.ferirMob(J.mobs[(i / 40) % J.mobs.size()], 2.0, 1.0, 0.0)
		for m in J.mobs: estados[m.t + ":" + (m.ch.estado if m.get("ch") else m.get("fz", "pedaço"))] = true
	print("junto %s: %d quadros, %d criaturas, vida da primeira de %.0f a %.0f, partículas %d; %s" % [nome, n, J.mobs.size(), vida0, J.mobs[0].vida if J.mobs else 0.0, J.part.size(), " ".join(estados.keys())])
