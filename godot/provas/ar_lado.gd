extends SceneTree
# O lado do Godot de godot/ar/lado.mjs: desenha as peças do roteiro, sem mundo, e guarda as fotos.
var tela := Tela.new()

func _init() -> void: _roda.call_deferred()

func _roda() -> void:
	var r: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0].trim_prefix("--roteiro=")))
	root.size = Vector2i(r.janela[0], r.janela[1])
	tela.escala = 1.0
	root.add_child(tela)
	tela.sol.directional_shadow_max_distance = 112
	RenderingServer.directional_shadow_atlas_set_size(1536, false)
	if r.cenas.any(func(c): return c.has("mundo")): await _abre_mundo()
	r.cenas = r.cenas.filter(func(c): return not c.has("alfa"))
	for c in r.cenas:
		if c.has("mundo"):
			_poe_vitrine({})
			await _no_mundo(c)
		else:
			if terreno: terreno.visible = false
			_poe_vitrine(c)
			for i in 8:
				_monta(c)
				await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/%s.png" % [r.saida, c.nome])
		if c.has("mapa"): await _guarda_mapa("%s/%s.mapa.png" % [r.saida, c.nome])
		print("foto ", c.nome)
	tela.queue_free()
	await process_frame
	Texturas.soltar()
	quit()

# Coluna do mundo sem o gerador: bioma do recorte e o chão que está carregado.
class Chao:
	var m: Mundo
	var finge := 0
	var real: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/ar/colunas.json"))
	func coluna(x: int, z: int) -> Dictionary:
		var i := Vector2i(x - int(real.de[0]), z - int(real.de[1]))
		if not finge and Regiao.bioma(x, z) == 7 and i.x >= 0 and i.y >= 0 and i.x < real.n and i.y < real.n:
			var v := int(real.l[i.y * int(real.n) + i.x])
			return {"h": v & 255, "bio": 7, "brasa": v > 255, "centro": real.centro}
		var c := m.chunk(x >> 4, z >> 4)
		var h := 36
		if c:
			h = mini(c.topo, 143)
			while h > 1 and (not Blocos.SOLIDO[c.b[x & 15 | (z & 15) << 4 | h << 8]] or Blocos.lista[c.b[x & 15 | (z & 15) << 4 | h << 8]].tronco): h -= 1
		return {"h": h, "bio": finge if finge else Regiao.bioma(x, z), "poca": true}

var terreno: Terreno
var _chao := Chao.new()
var _real
var _nivel := ""
func _abre_mundo() -> void:
	Regiao.carregar()
	Blocos.carregar()
	Malhas.preparar(12, 14)
	_real = Blocar.gerador(int(Regiao.info.semente), int(Regiao.info.geracao))
	J.g = _real
	terreno = Terreno.new()
	terreno.abrir({})
	tela.mundo.add_child(terreno)
	terreno.mudar_qualidade(7, true, 304.0)
	J.m = terreno.mundo
	_chao.m = terreno.mundo
	J.g = _real
	J.estado = "foto" # como do outro lado: a geada é uma camada à parte, que a foto do jogo não pega
	J.criativo = true

# As malhas de vitrine.mjs, sombreadas como as do terreno.
var _vitrines := {}
var _vitrine: Node3D
func _poe_vitrine(c: Dictionary) -> void:
	if _vitrine: _vitrine.free()
	_vitrine = null
	if not c.has("vitrine"): return
	if _vitrines.is_empty(): _vitrines = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/ar/vitrine.json"))
	Texturas.carregar()
	_no_nivel(c.get("qual", "media"))
	_vitrine = Node3D.new()
	tela.mundo.add_child(_vitrine)
	for q in _vitrines[c.vitrine]:
		var b := func(k: String) -> PackedByteArray: return Marshalls.base64_to_raw(q[k])
		var m := ArrayMesh.new()
		Malhas.juntar(m, b.call("p").to_vector3_array(), b.call("d"), b.call("l"), "terreno" if q.k == "sol" else "planta")
		var i := MeshInstance3D.new()
		i.mesh = m
		i.position = Vector3(q.cx * 16, 0, q.cz * 16)
		if c.has("tomba") and q.k == "arv": i.transform = Transform3D(Basis.IDENTITY, _v(c.piv)) * Transform3D(Basis(Vector3.RIGHT, c.tomba), Vector3.ZERO) * Transform3D(Basis.IDENTITY, -_v(c.piv)) * i.transform
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED if q.k == "sol" or Terreno.sombra_das_plantas() else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_vitrine.add_child(i)
		MapaSol.espelha(i, "terreno" if q.k == "sol" else "planta")

# O que o sol vê (MapaSol), no mesmo cinza de MAPA em lado.mjs: 1/8 de bloco por tom, a partir de 184 blocos.
func _guarda_mapa(arquivo: String) -> void:
	var s := tela.sol_no_mapa
	for i in 8:
		s.atualizar(tela.camera.position, tela.ceu.luz, true)
		await process_frame
	await RenderingServer.frame_post_draw
	var im := s.get_texture().get_image()
	var o := Image.create_empty(im.get_width(), im.get_height(), false, Image.FORMAT_L8)
	for y in im.get_height():
		for x in im.get_width():
			var p := im.get_pixel(x, y)
			o.set_pixel(x, y, Color.from_hsv(0, 0, clampf(roundf((p.r + p.g - 184) * 8), 0, 255) / 255))
	o.save_png(arquivo)

func _no_nivel(nivel: String) -> void:
	if nivel != _nivel:
		_nivel = nivel
		J.OP.qual = nivel
		var q := tela.qualidade(nivel, 7)
		tela._escala_cheia = 0.0
		tela.escala = 1.0
		tela.ajustar()
		Malhas.preparar(q.relevo, q.ssr)
		if terreno: terreno.mudar_qualidade(7, q.mato, q.longe)

func _no_mundo(c: Dictionary) -> void:
	terreno.visible = true
	_no_nivel(c.get("qual", "media"))
	tela.camera.position = _v(c.p)
	tela.camera.rotation = Vector3(c.olhar, c.giro, 0)
	tela.camera.fov = 74
	J.j = {"p": _v(c.pe), "fogueiras": []}
	J.t = c.hora
	J.part.clear()
	terreno.cheio = false
	for i in 3000:
		terreno.atualizar(_v(c.pe))
		await process_frame
		if terreno.cheio and i > 12: break
	J.clima = {"chove": true, "i": 1.0, "n": int(c.clima[1]), "t": 1e9, "tipo": c.clima[0]} if c.clima else {"chove": false, "i": 0.0, "n": 1, "t": 1e9}
	Laco.tempo = c.tempo - 6
	Clima.refazer()
	Clima.molha = 0.0 # seco: a cena anterior pode ter sido um temporal
	_chao.finge = int(c.get("finge", 0))
	J.g = _chao if _chao.finge else _real
	var olho := _v(c.p)
	Corpo_.ceu = (Ar.luzEm(olho).x / 15) ** 2
	Ar.semente = 0
	var gasto := 0
	var passos := 90
	if c.has("raio"): passos = 170
	var n := 0
	for i in passos: # trinta quadros de verdade, para medir; depois, seis segundos em passos largos
		var dt := .1 if i >= 30 else 1 / 60.0
		if i == 30:
			Laco.tempo = c.tempo - 6
			if c.has("semente"): _do_zero(c)
		Laco.tempo += dt
		RenderingServer.global_shader_parameter_set("uTempo", Laco.tempo)
		terreno.atualizar(_v(c.pe))
		var t := Time.get_ticks_usec()
		Ar.particulas(dt)
		Ar.arBiomas()
		Ar.arTempo()
		Ar.arAmbiente()
		Ar.desenharPart()
		Desenho.fim_do_quadro()
		Ar.fecha(dt)
		var so := int(c.get("so", 0)) # 1: nada no ar além das lufadas; 2: nem elas
		if so:
			for o in [Ar._vida.no, Ar._biomas.no, Clima.no]: o.visible = false
			if so == 2: Ar._lufadas.no.visible = false
			J.part.clear()
		if i >= 5 and i < 30: gasto += Time.get_ticks_usec() - t
		await process_frame
		n = i - 29
		if c.has("raio") and i >= 30 and Ar._clarao > 0: break # o quadro em que ele cai
	Ar.semente = 0
	var diz := {}
	for k in ["uFecha", "uCob", "uCorT", "uNev", "uBruma", "uAmb", "uLuzCor", "uMolha", "uPingo", "uMao"]: diz[k] = tela.ceu.u[k]
	print("godot %s uCeuCam %.4f %s exp %.3f passos %d desenha %d olho %s; ar em %.2f ms por quadro" % [c.nome, tela.ceu_da_camera, diz, tela.exposicao, n, Clima.no.multimesh.visible_instance_count if Clima.no.visible else 0, Ar.luzEm(olho), gasto / 25000.0])

# O estado de criarTempo recém-criado, com o sorteio que a prova repete.
func _do_zero(c: Dictionary) -> void:
	Ar.semente = int(c.semente)
	Ar._antes = Laco.tempo
	Ar._nivel = 1.0
	Ar._raio = 6.0
	Ar._clarao = 0.0
	Ar._trovao = []
	Ar._conta_t = 0
	for k in Ar._peso: Ar._peso[k] = 0.0
	Ar._lufadas.esvazia()
	Clima.molha = 0.0

func _mat(l: Array) -> Transform3D: return Transform3D(Vector3(l[0], l[4], l[8]), Vector3(l[1], l[5], l[9]), Vector3(l[2], l[6], l[10]), Vector3(l[3], l[7], l[11]))
func _v(l: Array) -> Vector3: return Vector3(l[0], l[1], l[2])

func _monta(c: Dictionary) -> void:
	tela.volume = false
	tela.camera.position = _v(c.p)
	tela.camera.rotation = Vector3(c.olhar, c.giro, 0)
	tela.camera.fov = c.get("campo", 74)
	RenderingServer.global_shader_parameter_set("uTempo", c.get("tempo", 3.0))
	for p in c.get("pecas", []): Desenho.peca(_mat(p[0]), _v(p[1]), _v(p[2]), p[3] if p.size() > 3 else {})
	for p in c.get("partes", []): Desenho.parte(p[0], p[1], _mat(p[2]), _v(p[3]), int(p[4]) if p.size() > 4 else 0, p[5] if p.size() > 5 else null)
	Desenho.fim_do_quadro()
	tela.ceu.conta(c.hora, .0043)
	var l: Array = c.get("magia", [])
	tela.ceu.u.merge({"uMao": c.get("uMao", 0.0), "uMaoP": tela.camera.position, "uMgN": l.size()})
	for i in l.size():
		tela.ceu.u["uMgP%d" % i] = Vector4(l[i][0][0], l[i][0][1], l[i][0][2], l[i][0][3])
		tela.ceu.u["uMgC%d" % i] = Vector4(l[i][1][0], l[i][1][1], l[i][1][2], l[i][1][3])
	tela.ceu.publica()
	tela.exposicao = 1.05 + tela.ceu.noite * .85
	tela.atualizar(0, tela.exposicao)
