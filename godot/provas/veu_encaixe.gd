extends "res://provas/veu_lutas.gd"
# O que as lutas comparadas não cobrem: o sino, a fuga, salvar no meio, a recompensa que ficou por pagar, o ovo e o veneno.   node godot/ferramentas/vez.mjs leve provas/veu_encaixe.gd
var falhas := 0
var D

func _init() -> void:
	Blocos.carregar()
	Chefes.liga()
	Inimigos.liga()
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/sandworm.json"))
	_terreno(g.mundo)
	D = load("res://provas/veu_dubles.gd").new()
	Ve.duble = D
	_novo_jogo()
	var a := {"id": Blocos.num.sino_areia, "x": 0, "y": 62, "z": 0}
	confere("bloco que não é o sino segue o caminho comum", not Chefes.usar({"id": Blocos.num.areia, "x": 0, "y": 0, "z": 0}))
	for i in 2: Chefes.usar(a)
	confere("dois toques só avisam", Chefes.CH.m == null)
	for i in 13 * 60: Chefes.tick(DT)
	Chefes.usar(a)
	confere("depois de 12 s a conta recomeça", Chefes.CH.m == null and Chefes.CH.sino.n == 1)
	for i in 2: Chefes.usar(a)
	confere("três toques acordam o Sandworm", Chefes.CH.m != null and J.mobs.size() == 15 and disse("O Sandworm acordou"))
	confere("pedaço tem todo campo que a cabeça tem, e não conta como hostil", J.mobs.slice(1).all(func(s): return J.mobs[0].keys().all(func(k): return s.has(k) or k in ["ch", "_v", "_t", "boneco"]) and not s.d.mau))
	Chefes.usar(a)
	confere("com ele acordado o sino não chama outro", disse("Ele já está aqui") and J.mobs.size() == 15)
	# Veneno do laser num pedaço: um só, 2 por segundo, na vida do dono.
	var m: Dictionary = Chefes.CH.m
	J.mobs[3].veneno = 3.0
	J.mobs[4].veneno = 3.0
	for i in 200: Chefes.tick(DT)
	confere("veneno em dois pedaços tira 2 por segundo da vida do dono, três vezes", is_equal_approx(m.vida, 294) or is_equal_approx(m.vida, 296)) # o terceiro tique cai na borda
	# Salvar no meio e abrir de novo, passando por JSON como o salvamento passa.
	m.vida = 150.0
	var salvo = JSON.parse_string(JSON.stringify(Chefes.guardar()))
	_novo_jogo(salvo)
	confere("ao abrir, a luta espera", Chefes.CH.m == null and Chefes.CH.retoma != null)
	for i in 4 * 60: Chefes.tick(DT)
	confere("e volta com a mesma vida, no mesmo lugar", Chefes.CH.m != null and is_equal_approx(Chefes.CH.m.vida, 150) and disse("Sandworm ainda está aqui"))
	confere("guardar durante a luta leva a data do Guardião", Chefes.guardar().chefeDia == J.chefeDia)
	# Fuga: longe por mais de 3 s, ele desiste sem castigo.
	for i in 30 * 60:
		J.j.p = Vector3(60, 60, 60)
		Chefes.tick(DT)
		if Chefes.CH.m == null: break
	confere("fugir encerra a luta e não paga nada", Chefes.CH.m == null and J.mobs.is_empty() and not disse("solta") and not Chefes.CH.volta.has("sandworm"))
	# Golpe final dado e jogo fechado antes de ele cair: paga ao abrir.
	_novo_jogo()
	Verme.CH_acordaVerme(Vector3(0, 61, 0))
	Chefes.CH.m.ch.fatal = true
	salvo = JSON.parse_string(JSON.stringify(Chefes.guardar()))
	confere("vitória não é salva como luta", salvo.luta == null and salvo.deve.t == "sandworm")
	_novo_jogo(salvo)
	Chefes.tick(DT)
	confere("a recompensa pendente é paga uma vez", D.log.filter(func(l): return l[0] == "solta" and l[1] == "presa_sandworm").size() == 1 and Chefes.CH.volta.sandworm == J.dia + 5 and Chefes.CH.deve == null)
	Chefes.tick(DT)
	confere("e só uma", D.log.filter(func(l): return l[0] == "solta" and l[1] == "presa_sandworm").size() == 1)
	Chefes.usar(a)
	confere("o sino descansa até o dia certo", disse("A areia descansa. O sino só acorda alguém no dia 8"))
	# Chefe chamado por ovo entra na luta; um segundo não.
	_novo_jogo()
	Ve.criarMob("urso", Vector3(0, 62, 0))
	Chefes.tick(DT)
	confere("chefe de ovo entra na luta", Chefes.CH.m != null and Chefes.CH.m.has("ch"))
	Chefes.CH_some(Chefes.CH.m)
	Ve.criarMob("urso", Vector3(0, 62, 0))
	Ve.criarMob("sandworm", Vector3(5, 62, 0))
	Chefes.tick(DT)
	confere("um chefe de cada vez", J.mobs.filter(func(o): return o.d.get("chefe") and o.get("de") == null).size() == 1 and disse("Um chefe de cada vez"))
	# O motor tira o chefe do mundo: os pedaços vão junto.
	_novo_jogo()
	Verme.CH_acordaVerme(Vector3(0, 61, 0))
	Ve.tira(Chefes.CH.m)
	Chefes.tick(DT)
	confere("sem a cabeça, nenhum pedaço fica", J.mobs.is_empty() and Chefes.CH.m == null)
	J.dif = 0
	for i in 3: Chefes.usar(a)
	confere("no Calmo o sino só canta", Chefes.CH.m == null and disse("No modo Calmo, o sino só canta"))
	# Arena de outra frente, que os robôs respeitam.
	Chefes.CH_arenas.append(_arena_de_prova)
	confere("arena de outra frente vale em CH_arenaEm", Chefes.CH_arenaEm(500, 60, 500) and not Chefes.CH_arenaEm(400, 60, 400))
	Chefes.CH_arenas.clear()
	var antes: Dictionary = Chefes.CH
	Chefes.abrir(null)
	confere("abrir outro mundo mantém o mesmo CH", is_same(antes, Chefes.CH))
	var sai := range(Blocos.lista.size()).filter(Chefes.CH_areia).map(func(i): return Blocos.lista[i].k)
	var listas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/areia.json"))
	confere("o Sandworm sai pelos mesmos blocos do original", sai == listas.areia, " ".join(sai))
	Vida.carregar()
	var pedras := VidaFauna._pedras.map(func(i): return Blocos.lista[i].k)
	confere("a fauna da serra pisa nas mesmas pedras do original", pedras == listas.pedras, " ".join(pedras))
	# Manto: a queda conta no máximo 6,7 blocos.
	J.j.veste[1] = {"k": "manto_coruja"}
	J.j.pico = 120.0
	Chefes.tick(DT)
	confere("o Manto segura a queda", is_equal_approx(J.j.pico, J.j.p.y + 6.7))
	J.j.veste[1] = null
	# Arauto que some sem morrer solta os aliados, e a ficha da espécie fica intacta.
	_novo_jogo()
	var ar = Ve.criarMob("arauto", Vector3(0, 62, 8))
	var ci = Ve.criarMob("cisma", Vector3(2, 62, 6))
	var dano: float = Dados.ler("MOB").cisma.dano
	Inimigos.IN_fortalece(ci, ar)
	confere("ligado bate mais forte", is_equal_approx(ci.d.dano, dano * 1.35) and is_equal_approx(ci.d.aoFerir.call(ci, 10.0, 0, 0), 6.5))
	Ve.tira(ar)
	Inimigos.tick(DT)
	confere("solto, volta ao normal", ci.d.dano == dano and Dados.ler("MOB").cisma.dano == dano)
	# Areia no limite do jogo (240 grãos, 130 de poeira) com uma rajada inteira no ar: o teto de 320 corta só poeira, porque os torrões que ferem são desenhados antes dela.
	_novo_jogo()
	var pai := Node.new()
	Texturas.carregar()
	Desenho.abrir(pai)
	Chefes.CH_jorra(0, 62, 0, 400)
	for i in 14: Chefes.CH.tiros.append({"p": Vector3(0, 70, 0), "v": Vector3.ZERO, "t": 0.0, "T": 1.0, "x": 0.0, "z": 0.0})
	Chefes.CH_desenhaEfeitos(0.0)
	var torrao: Desenho.Grupo = Desenho._modelos.ch_solto.partes.torrao.grupos[0]
	confere("todo torrão que fere aparece, com a areia no limite", torrao.n == 254 and torrao.mm.instance_count == 320, "%d de %d" % [torrao.n, torrao.mm.instance_count])
	Chefes.CH_nuvem(0, 62, 0, 100)
	Chefes.CH.poeira = Chefes.CH.poeira.map(func(q): return q.merged({"t": q.vida * .3}, true))
	Desenho.fim_do_quadro()
	Chefes.CH_desenhaEfeitos(0.0)
	confere("e o corte começa em 320, como no jogo", torrao.n == 320)
	Desenho.soltar()
	Texturas.soltar()
	pai.free()
	print("encaixe: ", "tudo certo" if not falhas else "%d falhas" % falhas)
	quit(1 if falhas else 0)

func _novo_jogo(salvo = null) -> void:
	J.j = {"p": Vector3(0, 62, -6), "v": Vector3.ZERO, "yaw": 0.0, "l": .3, "h": 1.75, "agacha": false, "barco": null, "chao": true, "veste": [null, null, null], "vida": 20.0, "abates": 0, "pico": 0.0}
	J.mobs = []
	J.ed = {}
	J.estado = "jogo"
	J.dia = 3
	J.dif = 1
	J.chefeDia = 9
	J.clima = {"i": 0, "n": 1}
	D.log.clear()
	Chefes.abrir(salvo)
static func _arena_de_prova(x: float, _y: float, _z: float) -> bool: return x == 500
func disse(t: String) -> bool: return D.log.any(func(l): return l[0] == t or l[0] == "recado" and l[1] == t)
func confere(o_que: String, certo: bool, extra := "") -> void:
	if not certo: falhas += 1
	print("ok " if certo else "FALHOU ", o_que, " ", extra)
