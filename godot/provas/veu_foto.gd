extends "res://provas/veu_lutas.gd"
# Fotos das criaturas em luta, com as classes de verdade das outras frentes: roda até o momento pedido e fotografa. Serve também de prova de que nada quebra na emenda.
#   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/na-mesa.mjs <godot> --path godot --resolution 960x540 -s res://provas/veu_foto.gd -- [cena ...]"     Sai em godot/saida/veu/
const Z := Vector3.ZERO
var CENAS := {
	"vigia_trava": {"cria": [["vigia", 0, 0]], "ate": func(): return J.mobs[0].fz == "trava" and J.mobs[0].fzT > .4, "camera": [3.2, 2.4, 6.5], "olha": [0, 1.2, 1]},
	"vulto_rasgo": {"cria": [["vulto", 0, -5]], "ate": func(): return J.mobs[0].fz == "surge" and J.mobs[0].fzT > .2, "perto": 0, "camera": [3.4, 1.6, 3.4], "olha": [0, .9, 0]},
	"vulto_arma": {"cria": [["vulto", 0, -5]], "ate": func(): return J.mobs[0].fz == "arma" and J.mobs[0].fzT > .3, "perto": 0, "camera": [2.6, 1.5, 2.6], "olha": [0, .9, 0]},
	"cisma_arma": {"cria": [["cisma", 0, 2]], "ate": func(): return J.mobs[0].fz == "arma" and J.mobs[0].fzT > .5, "perto": 0, "vida": 6.0, "camera": [2.6, 2.2, 3.0], "olha": [0, .6, .3]},
	"arauto_fios": {"cria": [["arauto", 0, -5], ["cisma", 2.5, -1], ["vigia", -2.5, -1]], "ate": func(): return J.mobs[0].get("fios", []).size() == 2 and J.mobs[1].get("fio") and J.mobs[2].get("fio"), "camera": [4, 3.2, 5], "olha": [0, 1, -2]},
	"sandworm_arco": {"chefe": "sandworm", "ate": func(): return _golpe_em("arco", .5), "perto": 0, "camera": [13, 7, 13], "olha": [0, 2, 0]},
	"sandworm_aberto": {"chefe": "sandworm", "ate": func(): return Chefes.CH.m.ch.aberto, "perto": 0, "camera": [5, 3.5, -7], "olha": [0, .5, 0]},
	"urso_rugido": {"chefe": "urso", "vida": 200.0, "ate": func(): return Chefes.CH.m.ch.estado == "rugido" and Chefes.CH.m.ch.t > 1.6, "perto": 0, "camera": [5, 3, -8], "olha": [0, 2.2, 0], "salao": true},
	"urso_dorme": {"toca": true, "ate": func(): return Chefes.CH.vigia.dorme, "camera": [-4, 63, 4], "olha": [-9, 61, 0], "salao": true, "fixa": true, "jogador": Vector3(12, 60, 0)},
}
static func _golpe_em(tipo: String, k: float) -> bool:
	var g = Chefes.CH.m.ch.golpe
	return Chefes.CH.m.ch.estado == "golpe" and g.tipo == tipo and Chefes.CH.m.ch.t > g.marcos.cai * k
# Vida pelos dublês, até ela chegar à base; a magia é a de verdade.
class Meio:
	extends "res://provas/veu_dubles.gd"
	func MG_encerra(m) -> void: Magias.MG_encerra(m)
	func MG_lanca(tipo: String, p: Vector3, o: Dictionary) -> Dictionary: return Magias.MG_lanca(tipo, p, o)
var D := Meio.new()
var tela := Tela.new()

func _init() -> void: _roda.call_deferred()
func _roda() -> void:
	root.size = Vector2i(960, 540)
	tela.escala = 1.0
	root.add_child(tela)
	Blocos.carregar()
	tela.mundo.add_child(MagiasDesenho.new())
	Laco.liga()
	Ve.duble = D
	DirAccess.make_dir_recursive_absolute("res://saida/veu")
	var a := OS.get_cmdline_user_args()
	for nome in a if a else PackedStringArray(CENAS.keys()): await _foto(nome, CENAS[nome])
	tela.queue_free()
	await process_frame
	Texturas.soltar()
	quit()
func _foto(nome: String, c: Dictionary) -> void:
	seed(7)
	_terreno(JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/%s.json" % ("urso" if c.get("salao") else "sandworm"))).mundo)
	if c.get("salao"): J.g.toca = {"x": 0, "y": 60, "z": 0, "h": 90, "d": 30, "dx": 1.0, "dz": 0.0}
	for q in J.m.c.values(): # noite com um pouco de luz fria, para o corpo se ler
		q.l[0].fill(9)
		q.l[2].fill(7)
	J.j = {"l": .3, "h": 1.75, "agacha": false, "barco": null, "chao": true, "veste": [null, null, null], "vida": 20.0, "abates": 0, "pico": 0.0, "yaw": PI, "pit": 0.0, "v": Z, "p": c.get("jogador", _no_chao(0, 5)), "inv0": 1e9}
	J.ed = {}
	J.mobs = []
	J.part = []
	J.raios = []
	J.proj = []
	J.estado = "jogo"
	J.criativo = false
	J.dia = 3
	J.dif = 1
	J.t = .75
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	Chefes.abrir(null)
	for q in c.get("cria", []): D.criarMob(q[0], _no_chao(q[1], q[2]))
	if c.get("chefe") == "sandworm": Verme.CH_acordaVerme(_no_chao(0, 0))
	if c.get("chefe") == "urso": Urso.CH_acordaUrso(Vector3(0, 60, 0))
	if c.has("vida"): J.mobs[0].vida = c.vida
	tela.ceu.aplicar(J.t, .0043)
	J.R.dia = 0.0
	J.R.noite = 1.0
	var t := 0.0
	var i := 0
	while i < 3600 and not (i > 5 and c.ate.call()):
		i += 1
		t += DT
		_passo(D)
		Magias.tick(DT)
		Ar.particulas(DT)
	var alvo: Vector3 = J.mobs[c.perto].p if c.has("perto") else _no_chao(0, 0)
	if c.has("perto"): alvo.y = J.g.coluna(floori(alvo.x), floori(alvo.z)).h + 1
	if c.get("fixa"): alvo = Z
	tela.camera.position = alvo + Vector3(c.camera[0], c.camera[1], c.camera[2])
	tela.camera.look_at(alvo + Vector3(c.olha[0], c.olha[1], c.olha[2]))
	for k in 24: # a pose e as luzes assentam com a luta parada
		RenderingServer.global_shader_parameter_set("uTempo", t)
		_chao(alvo, c.get("salao", false))
		for f in Frentes.lista:
			if f.nome in ["magias", "inimigos", "chefes"]: f.desenhar.call(t)
		Desenho.fim_do_quadro()
		tela.exposicao = 1.05 + .85
		tela.atualizar(0, tela.exposicao)
		t += DT
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("res://saida/veu/%s.png" % nome)
	print("foto %s no quadro %d, %d criaturas" % [nome, i, J.mobs.size()])
func _no_chao(x: float, z: float) -> Vector3: return Vector3(x, J.g.coluna(floori(x), floori(z)).h + 1.02, z)
func _chao(p: Vector3, salao: bool) -> void: # o terreno da prova não tem malha: o topo de cada coluna em volta vira uma peça
	var tex := Corpo_.T("gelo" if salao else "areia")
	for x in range(floori(p.x) - 24, floori(p.x) + 24):
		for z in range(floori(p.z) - 24, floori(p.z) + 24): Desenho.peca(Mat.monta(x + .5, J.g.coluna(x, z).h + .5, z + .5), Vector3.ONE, Vector3(9, 0, 7), {"lado": tex, "redondo": 0.0})
