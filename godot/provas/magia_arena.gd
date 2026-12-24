extends SceneTree
# O Observatório, a cratera e as duas lutas dentro da cena principal, com o terreno de verdade. Mesmas câmeras, golpes e tempos de laboratorio/guardiao/fotos.mjs.
#   PROVA=magia_arena node godot/ferramentas/vez.mjs tela "node godot/provas/magia-tela.mjs --direto=2024 --teste --qualidade=media --pasta=<pasta> --parte=lugar|luta|fenix|olhos"
const DT := 1 / 60.0
const LUGAR := [["1-longe-noite", .72, [70, 26, 15], [0, 0, 9]], ["2-frente-dia", .2, [43, 2.5, 6], [4, 0, 6]], ["3-frente-noite", .72, [43, 2.5, 6], [4, 0, 6]], ["4-selo-noite", .72, [26.5, -2.6, 2.4], [19, .6, 2.4]], ["6-arena-noite", .72, [12, 5, 9], [-6, -1, 2]]]
const LUTA := [["selo", 1.0, 1.75, "10-primeira-fase-selo"], ["feixe", 1.0, 2.75, "12-primeira-fase-feixe"], ["chuva", .6, 2.75, "13-segunda-fase-chuva"], ["campo", .6, 3.4, "14-segunda-fase-campo"], ["portais", .6, 2.3, "15-segunda-fase-portais"], ["selo+feixe", .3, 1.45, "16-fase-final-selo-e-feixe"]]
const FENIX := [["ovo", 0.0, "20-ovo"], ["ronda", 1.2, "21-ronda"], ["rajada", 2.3, "22-rajada"], ["sopro", 3.9, "23-sopro"]]
# laboratorio/fenix/video.mjs, VISTA: nome, hora, golpe, ângulo a partir do giro da cratera, raio, altura e campo
const VISTA := [["dia-sobre-a-cratera", .2, "", 2.6, 27.0, 9.0, 64.0], ["noite-sobre-a-cratera", .72, "", 2.6, 27.0, 9.0, 64.0], ["noite-sopro", .72, "sopro", 1.7, 19.0, 9.0, 66.0]]
var alfa: Control
static var vista: Camera3D
static func _vista() -> Vector3: return vista.global_position # o sinal da cratera e as garras ao longe medem da câmera da foto
var op := {}
var meio: Vector3
var dir := Vector2(1, 0) # para onde a entrada aponta
var hora := .72
var olho := [] # de, para e campo da câmera
func em(u: float, v := 0.0, y := 0.0) -> Vector3: return meio + Vector3(u * dir.x - v * dir.y, y, u * dir.y + v * dir.x)
func parado(p: Vector3) -> void:
	J.j.merge({"p": p, "v": Vector3.ZERO, "vida": 20.0, "inv0": 9.0, "pico": p.y, "fogo": 0.0, "pit": 0.0}, true)
	J.t = hora
	J.estado = "jogo"
# Um quadro inteiro do jogo, com a câmera da foto no lugar da câmera do jogador.
func quadro(dt := DT) -> void:
	var c: Camera3D = alfa.tela.camera
	if op.parte != "olhos":
		c.fov = olho[2]
		c.position = olho[0]
		c.look_at(olho[1])
	Laco.quadro(dt)
	alfa.terreno.atualizar(c.position)
	await process_frame
func anda(p: Vector3, seg: float, cada = null) -> void:
	for i in roundi(seg * 60):
		parado(p)
		if cada: cada.call()
		Laco.tempo += DT
		Vida.mobs(DT)
		Ar.particulas(DT)
		for f in Frentes.lista: if f.nome in ["magias", "chefes", "guardiao", "fenix"] and f.has("tick"): f.tick.call(DT)
func chega(p: Vector3) -> void: # espera o terreno em volta
	var ini := Time.get_ticks_msec()
	alfa.terreno.cheio = false
	while Time.get_ticks_msec() - ini < 25000 and not alfa.terreno.cheio:
		parado(p)
		alfa.terreno.atualizar(p)
		await process_frame
	print("terreno em %d ms, cheio %s" % [Time.get_ticks_msec() - ini, alfa.terreno.cheio])
func foto(nome: String, p: Vector3) -> void:
	for i in 3:
		parado(p)
		await quadro()
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [op.pasta, nome], .9)
	await process_frame
	print("foto ", nome, " ", Chefes.CH.m.ch.estado if Chefes.CH.m else "", " luzes ", Magias.MG_luzN, " criaturas ", J.mobs.size())
func limpa() -> void:
	Magias.abrir()
	J.mobs = []
	Chefes.abrir(null)

func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	for a in OS.get_cmdline_user_args():
		var q := a.trim_prefix("--").split("=", true, 1)
		op[q[0]] = q[1] if q.size() > 1 else "1"
	DirAccess.make_dir_recursive_absolute(op.pasta)
	alfa = load("res://cenas/alfa.tscn").instantiate()
	root.add_child(alfa)
	while alfa.terreno == null: await process_frame
	alfa.set_process(false) # daqui em diante quem anda o quadro é a prova
	if op.parte != "olhos": Partes.cam = Camera3D.new() # a câmera do jogador vai para uma que ninguém vê
	if op.parte != "olhos": alfa.tela.mundo.add_child(Partes.cam) # no mesmo mundo: o corpo do jogador é pendurado no dela
	vista = alfa.tela.camera
	MagiaFora.troca = {"camera": _vista}
	J.pronto = true
	J.vista = 0 if op.parte == "olhos" else 1
	J.dia = 3
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	if op.parte == "fenix": await _fenix()
	else: await _guardiao()
	print("faltas: ", ", ".join(Falta.vistas.keys()))
	await process_frame
	alfa.sair()

func acostuma(p: Vector3) -> void: # a exposição se ajusta à hora
	for i in 25:
		parado(p)
		await quadro(.1)
func _guardiao() -> void:
	var l: Array = J.g.observatoriosPerto(0, 0, 3)
	l.sort_custom(func(a, b): return Vector2(a.x, a.z).length() < Vector2(b.x, b.z).length())
	var o: Dictionary = l[0]
	print("Observatório em ", o)
	meio = Guardiao.GU_meio(o)
	dir = Vector2(o.dx, o.dz)
	await chega(em(8, 3, .05))
	if op.parte == "lugar":
		J.criativo = true
		for q in LUGAR:
			hora = q[1]
			olho = [em(q[2][0], q[2][1], q[2][2]), em(q[3][0], q[3][1], q[3][2]), 62.0]
			var p := em(q[2][0] + 3, q[2][1], q[2][2] + 6)
			limpa()
			await acostuma(p)
			J.mobs = []
			await foto(q[0], p)
		return
	var lado := em(0, 4, .05)
	olho = [em(9.6, 0, 3.1), em(0, -.2, 1.6), 64.0]
	await acostuma(lado)
	for q in LUTA:
		limpa()
		var m: Dictionary = Guardiao.GU_acorda(meio, 1900 * q[1])
		anda(lado, 3.17)
		m.p = em(0, -4, .05)
		m.v = Vector3.ZERO
		m.ch.manda.call(q[0])
		m.ch.merge({"estado": "anda", "t": .3, "vez": 1}, true)
		J.j.yaw = atan2(-(m.p.x - lado.x), -(m.p.z - lado.z))
		if q[0] == "campo":
			anda(lado, q[2] - .7)
			for i in 39: anda(J.j.p, DT)
		else: anda(lado, q[2] - .05)
		await foto(q[3], J.j.p if q[0] == "campo" else lado)
func _fenix() -> void:
	var l: Array = J.g.craterasPerto(0, 0, 6).filter(func(c): return c.anel and c.tem)
	l.sort_custom(func(a, b): return Vector2(a.x, a.z).length() < Vector2(b.x, b.z).length())
	var c: Dictionary = l[0]
	print("Cratera em ", c.k)
	meio = Vector3(c.x + .5, c.y, c.z + .5)
	var p := em(14, 6, 1)
	await chega(p)
	olho = [em(27, 15, 12), em(0, 0, 3), 60.0]
	await acostuma(p)
	for q in FENIX:
		limpa()
		Fenix.abrir()
		anda(p, 1)
		if q[0] == "ovo":
			olho = [em(8, 5, 4), em(0, 0, 1), 60.0]
			await foto(q[2], p)
			continue
		var m: Dictionary = Fenix.FX_acorda(meio)
		anda(p, 4.2)
		m.ch.t = 0.0
		if q[0] != "ronda": m.ch.ordem = q[0]
		anda(p, q[1])
		olho = [em(27, 15, 12), (m.p + meio + Vector3(0, 4, 0)) / 2, 60.0]
		await foto(q[2], p)
	for q in VISTA:
		limpa()
		Fenix.abrir()
		var L: Dictionary = Fenix.FX_lugar(meio)
		p = Vector3(L.x + cos(L.giro + .5) * 14, L.y + .05, L.z + sin(L.giro + .5) * 14)
		hora = q[1]
		var b: float = L.giro + q[3]
		olho = [Vector3(L.x + cos(b) * q[4], L.y + q[5], L.z + sin(b) * q[4]), Vector3(L.x, L.y + 7, L.z), q[6]]
		await acostuma(p)
		limpa()
		Fenix.abrir()
		var m: Dictionary = Fenix.FX_acorda(meio)
		for i in 900:
			if m.ch.estado == "ronda" and m.ch.t > 1.2: break
			anda(p, DT)
		if q[2]:
			m.ch.ordem = q[2]
			for i in 900:
				if m.ch.estado == q[2] and m.ch.t > 4.4: break
				anda(p, DT)
		J.part = []
		anda(p, .8)
		olho[1] = Vector3(L.x, L.y + 4.5, L.z) if q[2] else Vector3((L.x + m.p.x) / 2, L.y + 7, (L.z + m.p.z) / 2)
		await foto(q[0], p)
	# O sinal que chama de longe: 1-sinal, de laboratorio/fenix/video.mjs, aos três segundos.
	limpa()
	Fenix.abrir()
	hora = .44
	J.criativo = true
	J.voa = true
	var a: float = c.giro + Fenix.TERCO / 4 # RAMPA, no original
	p = Vector3(c.x + cos(a) * 132, 58, c.z + sin(a) * 132)
	olho = [Vector3(c.x + cos(a + .05) * 138, 69, c.z + sin(a + .05) * 138), Vector3(c.x, 78, c.z), 58.0]
	await chega(p)
	await acostuma(p)
	await foto("1-sinal", p)
