extends SceneTree
# Guardião e Fênix na tela, num chão liso, em cada golpe da luta: corpo, magias, marcas e fogo.  node godot/ferramentas/vez.mjs tela "node godot/provas/magia-tela.mjs <pasta> [nomes]"   com PROVA=magia_cena
const M := preload("res://magia/magias.gd")
const P := Vector3(100.5, 40, 100.5)
var tela := Tela.new()
var fotos := {}
var CH := {"m": null, "volta": {}, "deve": null, "retoma": null}
var saida := ""
var so := PackedStringArray()
var t := 40.0
func _init() -> void: _vai.call_deferred()
func _vai() -> void:
	var a := OS.get_cmdline_user_args()
	saida = a[0]
	so = a.slice(1)
	DirAccess.make_dir_recursive_absolute(saida)
	root.size = Vector2i(1280, 720)
	tela.escala = 1.0
	root.add_child(tela)
	await process_frame
	Malhas.preparar(18)
	Desenho.abrir(tela.mundo)
	Boneco.raiz = Node3D.new()
	tela.mundo.add_child(Boneco.raiz)
	tela.mundo.add_child(MagiasDesenho.new())
	var chao := MeshInstance3D.new()
	chao.mesh = _chao(26)
	tela.mundo.add_child(chao)
	Blocos.carregar()
	J.estado = "jogo"
	J.dif = 1
	J.dia = 3
	J.criativo = false
	J.j = {"p": P + Vector3(7, 0, 4), "v": Vector3.ZERO, "h": 1.75, "l": .3, "inv0": 9.0, "chao": true, "vida": 20.0}
	seed(7)
	var cratera := {"x": 100, "z": 100, "k": "100,100", "y": 40, "giro": .6, "tem": true, "anel": true}
	MagiaFora.troca = {"CH": CH, "bloco": func(_x, y, _z): return Blocos.num.pedra if y < 40 else 0, "pronto": func(_a, _b): return true, "mirar": func(_o, _d, _l): return null, "ferir": func(_a, _b, _c, _d, _e): pass, "tom": func(_a, _b): pass, "efeito": func(_a, _b): pass, "recado": func(_t): pass, "livreEm": func(_a, _b, _c): return true, "eixo": eixo, "degrau": func(_a, _b, _c, _d): return false, "part": func(_x, _y, _z, _c, _o): pass, "luzEm": func(_p): return Vector3(15, 0, 0), "stats": func(): return {},
		"noite": func(): return tela.ceu.noite, "camera": func(): return tela.camera.position, "observatorios": func(_x, _z, _r): return [{"x": 100, "y": 39, "z": 100, "dx": 1, "dz": 0}], "crateraEm": func(_x, _z): return cratera, "craterasPerto": func(_x, _z): return [cratera],
		"CH_outro": func(): return null, "CH_alto": func(_p, _l = 0): return .5, "CH_treme": func(_v, _p = null): pass, "CH_som": func(_n, _a): pass, "CH_cabe": func(_p, _l, _h): return true, "CH_chefe": func(m, c):
			m.ch = c
			c.veneno = 0.0
			return c, "CH_pedaco": func(m, k): return {"t": m.t, "de": m, "i": k, "p": m.p, "d": {"chefe": true}}, "CH_some": func(_m): CH.m = null, "criarMob": func(q, p):
			var d: Dictionary = Dados.ler("MOB")[q]
			var m := {"t": q, "d": d, "p": p, "v": Vector3.ZERO, "l": d.l, "h": d.h, "vida": float(d.vida), "yaw": 0.0, "alvoYaw": 0.0, "pensa": 0.0, "anda": 0.0, "fase": 1.0, "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": true}
			J.mobs.append(m)
			return m}
	# Guardião: [nome, golpe, fração da vida, segundos depois de pedido]
	for q in [["gu-parado", "", 1.0, 0.0], ["gu-selo", "selo", 1.0, 1.75], ["gu-feixe", "feixe", 1.0, 2.75], ["gu-campo", "campo", .6, 3.4], ["gu-chuva", "chuva", .6, 2.75], ["gu-portal", "portais", .6, 2.2], ["gu-final", "selo+feixe", .3, 1.45], ["gu-soco", "soco", 1.0, .72], ["gu-passo", "passo", 1.0, .6]]:
		if so and not q[0] in so: continue
		Guardiao.abrir()
		Magias.abrir()
		J.mobs = []
		J.j.p = P + Vector3(0, 0, 4)
		var m: Dictionary = Guardiao.GU_acorda(P, 1900 * q[2])
		_anda(3.2, func(): m.p = P + Vector3(0, 0, -4))
		if q[1] == "soco" or q[1] == "passo": Guardiao.GU_novo(m.ch, q[1], {"de": m.p, "para": P + Vector3(5, .05, 1) if q[1] == "passo" else null})
		elif q[1]:
			m.ch.ordem = q[1]
			Guardiao.GU_novo(m.ch, "anda", {"t": .3, "vez": 1})
		_anda(q[3], func():
			if q[1] != "passo": m.p = Vector3(P.x, m.p.y, P.z - 4))
		await _foto(q[0], P + Vector3(9.6, 3.1, 0), P + Vector3(-.2, 1.6, -.2), 64)
	J.mobs = []
	CH.m = null
	if not so or "gu-entrada" in so:
		GuardiaoModelo._relogio = t
		Guardiao.abrir()
		J.j.p = P + Vector3(24, 0, 0)
		_anda(1)
		await _foto("gu-entrada", P + Vector3(26.5, 2.4, 2.6), P + Vector3(19, 2.4, .6), 62)
	# Fênix: [nome, golpe, segundos, renascida, câmera, mira]
	for q in [["fx-ovo", "", .7, 0], ["fx-voa", "ronda", 1.2, 0], ["fx-mergulho", "mergulho", 1.9, 0], ["fx-rajada", "rajada", 2.3, 0], ["fx-sopro", "sopro", 3.9, 0], ["fx-colunas", "colunas", 4.0, 1], ["fx-cansada", "pousa", 4.0, 0]]:
		if so and not q[0] in so: continue
		Fenix.abrir({"crateras": {"100,100": 2} if q[3] else {}})
		J.mobs = []
		var g: Vector3 = P + Vector3(14, 0, 6)
		J.j.p = g
		var m: Dictionary = Fenix.FX_acorda(P)
		if q[1]:
			_anda(4.2, func(): J.j.p = g)
			m.ch.t = 0.0
			if q[1] == "pousa":
				m.ch.ordem = "rajada"
				while m.ch.estado != "cansada": _anda(.1, func(): J.j.p = g)
				_anda(1.4, func(): J.j.p = g)
			elif q[1] != "ronda":
				m.ch.ordem = q[1]
				_anda(q[2], func(): J.j.p = g)
			else: _anda(q[2], func(): J.j.p = g)
		else: _anda(q[2], func(): J.j.p = g)
		var de := P + Vector3(27, 12, 15)
		var para: Vector3 = (m.p + P + Vector3(0, 4, 0)) / 2
		if q[1] == "pousa":
			para = m.p + Vector3(0, 3, 0)
			de = para + (P + Vector3(0, 6, 0) - para).normalized() * 15 + Vector3(0, 2, 0)
		if q[1] == "":
			para = P + Vector3(0, 1.5, 0)
			de = P + Vector3(8, 4, 5)
		await _foto(q[0], de, para, 60)
	MagiaFora.troca = {} # função anônima viva no fechamento derruba o Godot
	J.mobs = []
	await process_frame # a última foto acorda dentro do desenho; soltar a cena ali derruba o Godot
	tela.free() # solta Ar e Desenho; o resto é o que a cena principal solta ao sair
	Malhas.materiais.clear()
	Texturas.soltar()
	quit()
func _anda(seg: float, cada = null) -> void:
	for i in int(seg * 60):
		if cada: cada.call()
		if CH.m:
			var k: String = CH.m.t
			(Guardiao.GU_pensa if k == "guardiao" else Fenix.FX_pensa).call(CH.m, 1 / 60.0)
		Magias.tick(1 / 60.0)
		Guardiao.GU.obs = {"x": 100, "y": 39, "z": 100, "dx": 1, "dz": 0} if CH.m == null or CH.m.t == "guardiao" else null
		if CH.m and CH.m.t == "fenix":
			Fenix.FX_golpes(1 / 60.0)
			FenixCena.FX_cenaTick(1 / 60.0)
			FenixModelo.FX_poseAve(FenixModelo.FX_visual(CH.m, 1 / 60.0), CH.m, t)
		elif CH.m: GuardiaoModelo.estadoVisual(CH.m, 1 / 60.0)
		t += 1 / 60.0
func _foto(nome: String, de: Vector3, para: Vector3, campo: float) -> void:
	tela.camera.fov = campo
	tela.camera.position = de
	tela.camera.look_at(para)
	for i in 5:
		RenderingServer.global_shader_parameter_set("uTempo", t)
		tela.ceu.aplicar(.72, .006)
		var e: float = 1.05 + tela.ceu.noite * .85
		tela.exposicao = e
		tela.atualizar(0, e)
		Magias.desenhar(t)
		if CH.m and CH.m.t == "fenix":
			FenixCena.FX_desenha(CH.m, t)
			FenixCena.FX_desenhaCena(t)
		else:
			if CH.m: GuardiaoModelo.desenha(CH.m, t)
			Guardiao.desenhar(t)
		Desenho.fim_do_quadro()
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [saida, nome], .9)
	print("foto ", nome, " ", CH.m.ch.estado if CH.m else "", " luzes ", M.MG_luzN, " sombras ", M.MG_vultos.size())
func eixo(c, a, d) -> bool:
	c.p[a] += d
	if a == 1 and c.p.y < 40:
		c.p.y = 40.0001
		return true
	return false
func _chao(r: int) -> ArrayMesh:
	var p := PackedVector3Array()
	var d := PackedByteArray()
	var l := PackedByteArray()
	var T: Array = Texturas.info.nomes
	for x in range(-r, r):
		for z in range(-r, r):
			var e := Vector2(x + .5, z + .5).length()
			var tex := T.find("basalto" if [1.6, 5.0, 10.0, 15.0].any(func(q): return absf(e - q) < .5) else "tijolo")
			for c in [[0, 1, 0, 0], [1, 1, 16, 0], [1, 0, 16, 16], [0, 0, 0, 16]]:
				p.append(P + Vector3(x + c[0] - .5, 0, z + c[1] - .5))
				d.append_array([maxi(tex, 0), 2, c[2], c[3]])
				l.append_array([255, 0, 0, 255])
	var m := ArrayMesh.new()
	Malhas.juntar(m, p, d, l, "terreno")
	return m
