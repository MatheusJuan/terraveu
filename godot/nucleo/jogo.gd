extends Control
# A cena jogável da POC. Junta o mundo, o jogador, as criaturas exportadas, a barra de blocos e o salvamento.
# Argumentos depois de "--": --teste (não prende o mouse), --pasta=<onde salvar>, --qualidade=media|baixa, --bancada=<roteiro.json> (fotos e medidas, em roteiros/bancada.gd)

const QUALIDADES := { # os números de QUAL, em src/render.js
	"media": {"nome": "Média", "relevo": 12, "dist": 7, "longe": 304.0, "sombra": 1536, "nuvens": 14, "raios": 10, "ssr": 14, "escala": .8, "mato": true, "fxaa": true},
	"baixa": {"nome": "Baixa", "relevo": 8, "dist": 5, "longe": 208.0, "sombra": 1024, "nuvens": 10, "raios": 6, "ssr": 0, "escala": .7, "mato": false, "fxaa": false},
}
const DIA := 840.0 # segundos de um dia, como no jogo
const INICIAIS := [["tabua", 60], ["tijolo", 60], ["pedra", 60], ["vidro", 30], ["lanterna", 20], ["lume", 10], null, null, null]
const RODA := [[0, 0, 1.0], [30, 0, .9], [21, 21, .9], [0, 30, .9], [-21, 21, .9], [-30, 0, .9], [-21, -21, .9], [0, -30, .9], [21, -21, .9], [65, 0, .7], [46, 46, .7], [0, 65, .7], [-46, 46, .7], [-65, 0, .7], [-46, -46, .7], [0, -65, .7], [46, -46, .7]]

var op := {}
var qual := "media"
var tela := Tela.new()
var terreno := Terreno.new()
var j := Jogador.new()
var hora := .15
var inv: Array = []
var sel := 0
var alvo := {}
var quebra := {} # { k, p }: o bloco que está sendo quebrado e quanto falta
var estado := "carregando" # carregando, pausa ou jogo
var bichos: Array[Criatura] = []
var eu: Node3D # o corpo, visto em terceira pessoa
var itens: Dictionary
var vulcao := 0.0 # quanto do ar do vulcão chega aqui
var parado := false # a bancada conduz a câmera e o tempo
var tempo := 0.0
var _eu_anim: AnimationPlayer
var _eu_malha: MeshInstance3D
var _marca := MeshInstance3D.new()
var _marca_m := ShaderMaterial.new()
var _espera := 0.0 # entre um clique e outro com o botão preso
var _salva := 0.0
var _mudou := false
var _hud: Hud
var _musica := AudioStreamPlayer.new()
var _aviso_inicial := ""

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE # senão a raiz engole o clique, e o botão direito não chega ao jogo
	for a in OS.get_cmdline_user_args():
		var p := a.trim_prefix("--").split("=", true, 1)
		op[p[0]] = p[1] if p.size() > 1 else "1"
	if op.has("pasta"):
		DirAccess.make_dir_recursive_absolute(op.pasta)
		Guardado.pasta = op.pasta
	get_tree().auto_accept_quit = false
	itens = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/mundo/itens.json"))
	Regiao.carregar()
	Blocos.carregar()
	add_child(tela)
	Malhas.preparar(12)
	var d := Guardado.ler()
	if d.has("jogador"):
		var g: Dictionary = d.jogador
		j.corpo.p = Vector3(g.p[0], g.p[1], g.p[2])
		j.giro = g.giro
		j.olhar = g.olhar
		inv = g.inv
		sel = int(g.sel)
		hora = d.hora
		qual = d.get("qualidade", "media")
		terreno.abrir(d.ed)
	else:
		_do_zero()
		if d.has("ilegivel"): _aviso_inicial = "O mundo salvo não pôde ser lido. Ele foi guardado de lado e este começou do zero."
	if op.has("qualidade"): qual = op.qualidade
	tela.mundo.add_child(terreno)
	aplicar_qualidade()
	_monta_marca()
	eu = load("res://gerado/modelos/jogador.glb").instantiate()
	_eu_anim = eu.find_children("*", "AnimationPlayer")[0]
	_eu_anim.playback_default_blend_time = .12
	_eu_malha = eu.find_children("*", "MeshInstance3D")[0]
	eu.visible = false
	tela.mundo.add_child(eu)
	_hud = Hud.new()
	_hud.jogo = self
	add_child(_hud)
	_musica.stream = load("res://gerado/musica/tema.mp3")
	_musica.stream.loop = true
	_musica.volume_linear = 0
	add_child(_musica)
	if op.has("teste"): AudioServer.set_bus_mute(0, true)
	_musica.play()
	terreno.pronto.connect(_chegou, CONNECT_ONE_SHOT)
	if op.has("bancada"):
		var b: Node = load("res://roteiros/bancada.gd").new()
		b.jogo = self
		add_child(b)

# Texturas e materiais guardados em classes viveriam mais que a placa de vídeo, e o programa cairia ao fechar.
func _exit_tree() -> void:
	tela.queue_free()
	Malhas.materiais.clear()
	Texturas.soltar()

func _do_zero() -> void:
	var i: Dictionary = Regiao.info
	j.corpo.p = Vector3(i.inicio[0], i.inicio[1], i.inicio[2])
	j.giro = i.giro
	j.olhar = -.12
	hora = .15
	sel = 0
	inv = INICIAIS.map(func(s): return {"k": s[0], "n": s[1]} if s else null)

func _chegou() -> void:
	if bichos.is_empty(): _povoa()
	if estado == "carregando": pausar()
	if _aviso_inicial: _hud.recado(_aviso_inicial, 8)
	print("pronto em %d ms" % Time.get_ticks_msec())

func aplicar_qualidade() -> void:
	var q: Dictionary = QUALIDADES[qual]
	Malhas.preparar(q.relevo, q.ssr)
	RenderingServer.directional_shadow_atlas_set_size(q.sombra, false)
	tela.escala = q.escala
	tela.alisa = q.fxaa
	tela.passos_nuvem = q.nuvens
	tela.passos_raio = q.raios
	tela.sol.directional_shadow_max_distance = q.dist * 16
	if tela.is_node_ready(): tela.ajustar()
	terreno.mudar_qualidade(q.dist, q.mato, q.longe)

# As cinco criaturas exportadas, perto do começo e no vulcão.
func _povoa() -> void:
	var i := Vector3(Regiao.info.inicio[0], 0, Regiao.info.inicio[2])
	var v := Vector3(Regiao.info.vulcao[0], 0, Regiao.info.vulcao[1])
	for b in [["bolim", i + Vector3(6, 0, 9)], ["bolim", i + Vector3(9, 0, 5)], ["bolim", i + Vector3(-7, 0, 8)], ["lenhador", i + Vector3(3, 0, 5)], ["espreita", i + Vector3(-22, 0, 20)], ["guardiao", i + (v - i) * .3]]:
		var c := criar(b[0], Vector3(b[1].x, chao(b[1].x, b[1].z), b[1].z))
		c.solto = 9.0 if b[0] == "lenhador" else 14.0
	var f := criar("fenix", Vector3(v.x, chao(v.x, v.z) + 14, v.z))
	f.passo(0, terreno.mundo, j.corpo.p)

func criar(tipo: String, p: Vector3) -> Criatura:
	var c := Criatura.new().montar(tipo, p, bichos.size() * 7919 + 13)
	bichos.append(c)
	tela.mundo.add_child(c)
	return c

func chao(x: float, z: float) -> float:
	for y in range(143, 0, -1):
		var id := terreno.mundo.pegar(floori(x), y, floori(z))
		if Blocos.SOLIDO[id] and not Blocos.lista[id].tronco: return y + 1
	return 64

func jogar() -> void:
	estado = "jogo"
	if not op.has("teste"): Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	_hud.mostrar_pausa(false)

func pausar() -> void:
	estado = "pausa"
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	_hud.mostrar_pausa(true)
	if _mudou: salvar()

func salvar() -> bool:
	var p := j.corpo.p
	var certo := Guardado.gravar({"semente": Regiao.info.semente, "geracao": Regiao.info.geracao, "hora": hora, "qualidade": qual, "jogador": {"p": [p.x, p.y, p.z], "giro": j.giro, "olhar": j.olhar, "inv": inv, "sel": sel}}, terreno.ed)
	_mudou = not certo
	_salva = 0
	if not certo: _hud.recado("Não consegui salvar: confira o espaço em disco", 6)
	return certo

func sair() -> void:
	if not op.has("bancada") and estado != "carregando" and not salvar(): # se não deu para salvar, avisa antes de fechar; a segunda tentativa fecha
		if not has_meta("insistiu"):
			set_meta("insistiu", true)
			return
	get_tree().quit()

func recomecar() -> void:
	DirAccess.rename_absolute(Guardado.pasta.path_join("mundo.json"), Guardado.pasta.path_join("mundo-anterior.json"))
	get_tree().reload_current_scene()

func _notification(q: int) -> void:
	if q == NOTIFICATION_WM_CLOSE_REQUEST: sair()
	elif q == NOTIFICATION_APPLICATION_FOCUS_OUT and estado == "jogo" and not op.has("teste"): pausar()

func _unhandled_input(e: InputEvent) -> void:
	if parado: return
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_ESCAPE:
				if _hud.mochila_aberta(): _hud.abrir_mochila(false)
				elif estado == "jogo": pausar()
				elif estado == "pausa": jogar()
			KEY_F12:
				if op.has("relato"): get_viewport().get_texture().get_image().save_png(op.relato.path_join("foto-%d.png" % Time.get_ticks_msec()))
			KEY_F3: _hud.dados = not _hud.dados
			KEY_F11: get_window().mode = Window.MODE_WINDOWED if get_window().mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_E:
				if estado == "jogo": _hud.abrir_mochila(not _hud.mochila_aberta())
			KEY_V, KEY_F5:
				if estado == "jogo":
					j.vista = (j.vista + 1) % 3
					_hud.recado(["Primeira pessoa", "Terceira pessoa", "Vendo de frente"][j.vista])
		if estado == "jogo" and e.physical_keycode >= KEY_1 and e.physical_keycode <= KEY_9: sel = e.physical_keycode - KEY_1
	if estado != "jogo" or _hud.mochila_aberta(): return
	if e is InputEventMouseMotion: j.virar(e.relative)
	elif e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: sel = (sel + 8) % 9
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN: sel = (sel + 1) % 9
		elif e.button_index == MOUSE_BUTTON_LEFT:
			j.golpe = 1
			_assusta()
		elif e.button_index == MOUSE_BUTTON_RIGHT:
			_espera = 0
			_usar()

func _process(dt: float) -> void:
	dt = minf(dt, .1)
	tempo += dt
	RenderingServer.global_shader_parameter_set("uTempo", tempo)
	var joga := estado == "jogo" and not parado
	if joga:
		hora += dt / DIA
		if hora >= 1: hora -= 1
		var livre := not _hud.mochila_aberta()
		var quer := Vector2(int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)), int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))) if livre else Vector2.ZERO
		j.passo(dt, terreno.mundo, quer, livre and Input.is_physical_key_pressed(KEY_SPACE), livre and Input.is_physical_key_pressed(KEY_C), livre and Input.is_physical_key_pressed(KEY_SHIFT))
		alvo = Fisica.mirar(terreno.mundo, j.olho(), j.frente(), 5)
		if livre: _minerar(dt)
		_salva += dt
		if _salva > 25: salvar()
	if not parado: j.camera(dt, terreno.mundo, tela.camera, 74)
	if estado != "carregando":
		for b in bichos:
			if joga or b.tipo == "fenix" and not parado: b.passo(dt, terreno.mundo, j.corpo.p)
	_mostra_eu(dt)
	terreno.atualizar(j.corpo.p)
	_ar(dt)
	_mostra_marca()
	if op.has("relato"): _relata(dt)
	_musica.volume_linear = move_toward(_musica.volume_linear, .5 if estado != "jogo" else 0.0, dt * .5) # o tema toca no menu e some no jogo, como lá
	_hud.atualizar(dt)

func _ar(dt: float) -> void:
	var p := tela.camera.global_position
	var quanto := 0.0
	for r in RODA:
		if Regiao.bioma(p.x + r[0], p.z + r[1]) == 7: quanto = maxf(quanto, r[2])
	vulcao += (quanto - vulcao) * (1.0 if parado else minf(1, dt * 1.4))
	var q: Dictionary = QUALIDADES[qual]
	tela.ceu_da_camera = j.ceu
	tela.submersa = Blocos.NIVEL[terreno.mundo.pegar(floori(p.x), floori(p.y), floori(p.z))] > 0
	tela.ceu.aplicar(hora, 1.3 / q.longe, vulcao * j.ceu)
	tela.atualizar(dt, (1.05 + tela.ceu.noite * .85) * j.ceu + 1.9 * (1 - j.ceu))

func _mostra_eu(_dt: float) -> void:
	eu.visible = j.vista > 0 and estado != "carregando"
	if not eu.visible: return
	var v := Vector2(j.corpo.v.x, j.corpo.v.z).length()
	eu.position = j.corpo.p
	eu.rotation.y = lerp_angle(eu.rotation.y, j.giro if v < .5 or absf(angle_difference(atan2(-j.corpo.v.x, -j.corpo.v.z), j.giro)) > 1.7 else lerp_angle(j.giro, atan2(-j.corpo.v.x, -j.corpo.v.z), .8), .25)
	var clipe := "golpe" if j.golpe > 0 else "pula" if not j.corpo.chao and not j.nada else "corre" if v > 5 else "anda" if v > .5 else "parado"
	if _eu_anim.current_animation != clipe or clipe == "golpe" and j.golpe > .97: _eu_anim.play(clipe)
	_eu_anim.speed_scale = clampf(v / (6.1 if clipe == "corre" else 4.3), .4, 1.3) if clipe in ["anda", "corre"] else 1.0
	_eu_malha.set_instance_shader_parameter("luz_do_lugar", Fisica.luz_em(terreno.mundo, j.corpo.p + Vector3.UP))

# Para a prova do executável (ferramentas/prova-exe.mjs): diz o estado quatro vezes por segundo.
var _fala := 0.0
func _relata(dt: float) -> void:
	_fala -= dt
	if _fala > 0: return
	_fala = .25
	var p := j.corpo.p
	var n := 0
	var postos := []
	for k: Vector2i in terreno.ed:
		n += terreno.ed[k].size()
		for i: int in terreno.ed[k]:
			var o := Vector3i(k.x * 16 + (i & 15), i >> 8, k.y * 16 + (i >> 4 & 15))
			postos.append([o.x, o.y, o.z, Blocos.lista[terreno.mundo.pegar(o.x, o.y, o.z)].k])
	print("@", JSON.stringify({"estado": estado, "p": [snappedf(p.x, .001), snappedf(p.y, .001), snappedf(p.z, .001)], "giro": snappedf(j.giro, .0001), "olhar": snappedf(j.olhar, .0001), "chao": j.corpo.chao, "vista": j.vista, "sel": sel, "inv": inv, "trocas": n, "postos": postos, "mochila": _hud.mochila_aberta(), "alvo": [alvo.x, alvo.y, alvo.z, Blocos.lista[alvo.id].k] if alvo else null, "refazer_ms": terreno.medidas.refazer / maxi(1, terreno.medidas.refeitos), "espera_ms": terreno.medidas.espera, "bichos": bichos.map(func(b): return [b.tipo, b.anim.current_animation, snappedf(b.position.x, .1), snappedf(b.position.z, .1)])}))

# Quem leva um tapa foge. Não há dano na POC.
func _assusta() -> void:
	for b in bichos:
		var c := b.corpo
		var h := Fisica.raio_caixa(j.olho(), j.frente(), c.p - Vector3(c.l, 0, c.l), c.p + Vector3(c.l, c.h, c.l))
		if h and h[0] < minf(3.6, alvo.get("t", 9.0)): b.susto = 3

func _tempo_de(b: Dictionary) -> float: return b.dureza * (.5 if b.ferr else 2.4 if b.mk else 1.0) * (2.5 if j.submerso else 1.0) * .8 # a multiferramenta no Mk I

func _minerar(dt: float) -> void:
	_espera -= dt
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) and _espera <= 0 and _espera > -9: _usar()
	if not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) or not alvo or Blocos.lista[alvo.id].dureza < 0:
		quebra = {}
		return
	var k := Vector3i(alvo.x, alvo.y, alvo.z)
	if quebra.get("k") != k: quebra = {"k": k, "p": 0.0}
	quebra.p += dt / _tempo_de(Blocos.lista[alvo.id])
	if j.golpe <= 0: j.golpe = 1
	if quebra.p >= 1:
		quebrar(k.x, k.y, k.z)
		quebra = {}

func quebrar(x: int, y: int, z: int) -> void:
	var m := terreno.mundo
	var id := m.pegar(x, y, z)
	var b: Dictionary = Blocos.lista[id]
	if not id: return
	if b.tronco: return _derrubar(x, y, z, b)
	terreno.por(x, y, z, Blocos.num.agua if Blocos.NIVEL[id] and b.tipo == 2 else 0)
	_mudou = true
	if b.drop and (not b.mk or b.ferr and b.mk <= 1): guardar(b.drop, 1)
	_sem_apoio(x, y + 1, z)

# A árvore sai inteira, com a madeira de cada gomo. A queda animada do jogo não foi portada.
func _derrubar(x: int, y: int, z: int, b: Dictionary) -> void:
	var m := terreno.mundo
	while y > 1 and Blocos.lista[m.pegar(x, y, z)].oca and Blocos.lista[m.pegar(x, y - 1, z)].tronco == b.tronco: y -= 1
	var n := 0
	while Blocos.lista[m.pegar(x, y + n, z)].tronco == b.tronco and (n == 0 or Blocos.lista[m.pegar(x, y + n, z)].oca):
		terreno.por(x, y + n, z, 0)
		n += 1
	guardar(b.drop, n)
	_mudou = true

# Planta sem chão cai, e árvore também.
func _sem_apoio(x: int, y: int, z: int) -> void:
	var id := terreno.mundo.pegar(x, y, z)
	var b: Dictionary = Blocos.lista[id]
	if b.tipo == 2 and b.k != "corda" or b.arvore and b.tronco: quebrar(x, y, z)

func guardar(k: String, n: int) -> void:
	if not itens.has(k): return
	for s in inv:
		if s and s.k == k and s.n < 60:
			var c := mini(n, 60 - int(s.n))
			s.n += c
			n -= c
			if not n: return
	for i in inv.size():
		if not inv[i]:
			inv[i] = {"k": k, "n": n}
			return
	if inv.size() < 27: inv.append({"k": k, "n": n})
	else: _hud.recado("Mochila cheia")

func _usar() -> void:
	_espera = .22
	var s = inv[sel]
	if not alvo or not s: return
	var id := int(itens[s.k].bloco)
	if not id: return _hud.recado("%s não se coloca no mundo" % itens[s.k].n)
	var m := terreno.mundo
	var x: int = alvo.x
	var y: int = alvo.y
	var z: int = alvo.z
	if not Blocos.lista[alvo.id].troca:
		x += alvo.n.x
		y += alvo.n.y
		z += alvo.n.z
	if s.k == "lanterna" and alvo.n.y == 0 and Blocos.VEDA[alvo.id]: # apontada para uma parede vira tocha de parede
		id = Blocos.num["tocha_w%d" % [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)].find(Vector2i(-alvo.n.x, -alvo.n.z))]
	elif s.k == "placa_vidro" and absf(sin(j.giro)) > .7: id = Blocos.num.placa_z
	var b: Dictionary = Blocos.lista[id]
	var era := m.pegar(x, y, z)
	if era and Blocos.TIPO[era] != 3 and not Blocos.lista[era].troca or y >= Mundo.H - 1: return _hud.recado("Não há espaço para isso aqui")
	if b.tipo == 2 and not Blocos.SOLIDO[m.pegar(x, y - 1, z)]: return
	if Blocos.SOLIDO[id]:
		for c: Fisica.Corpo in [j.corpo] + bichos.map(func(q): return q.corpo):
			if c.p.x + c.l > x and c.p.x - c.l < x + 1 and c.p.y + c.h > y and c.p.y < y + 1 and c.p.z + c.l > z and c.p.z - c.l < z + 1: return
	if terreno.por(x, y, z, id):
		s.n -= 1
		if s.n <= 0: inv[sel] = null
		j.golpe = 1
		_mudou = true

func _monta_marca() -> void:
	_marca.mesh = BoxMesh.new()
	_marca_m.shader = preload("res://shaders/marca.gdshader")
	_marca.material_override = _marca_m
	_marca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_marca.visible = false
	tela.mundo.add_child(_marca)

func _mostra_marca() -> void:
	_marca.visible = estado == "jogo" and not alvo.is_empty() and not parado
	if not _marca.visible: return
	var t: Vector3 = alvo.b1 - alvo.b0
	_marca.position = (alvo.b0 + alvo.b1) / 2
	_marca.scale = t + Vector3.ONE * .006
	_marca_m.set_shader_parameter("uTam", t)
	_marca_m.set_shader_parameter("uProg", quebra.get("p", 0.0))
