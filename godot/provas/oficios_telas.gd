extends SceneTree
# As telas dos ofícios sobre o mundo, para olhar: node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs '' oficios_telas"  → godot/saida/oficios/tela-*.png
var tela := Tela.new()
var saida := ""
class Chao: # um piso liso e nada em cima
	func pegar(_x, y, _z) -> int: return 1 if y < 40 else 0
	func luz(_x, _y, _z, k: int) -> int: return [15, 0, 0][k]
	func chunk(_x, _z): return true
class Gerador:
	func coluna(_x, _z) -> Dictionary: return {"bio": 0, "h": 39}
	func estruturasPerto(_x, _z) -> Array: return [{"tipo": "fazendeiro", "x": 0, "h": 39, "z": -4}]
	func sumidouro(_x, _z): return null
func foto(nome: String, seg := .6) -> void:
	for i in int(seg * 30):
		tela.ceu.aplicar(.2, .004)
		tela.atualizar(0, 1.05)
		Laco.tempo += .033
		if J.j:
			tela.camera.position = J.j.p + Vector3(0, 1.6, 0)
			tela.camera.rotation = Vector3(J.j.pit, J.j.yaw, 0)
		Corpo_.desenharPecas(.033)
		if J.j: Oficios.linha(0)
		Oficios.chefe()
		Desenho.fim_do_quadro()
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/tela-%s.png" % [saida, nome])
	print("foto ", nome)
func clica(onde: String) -> void: Tela_.pagina.clicar(Tela_.S("#tela").achar(onde), {"shift": false})
func _initialize() -> void:
	for a in OS.get_cmdline_user_args(): if a.begins_with("--saida="): saida = a.trim_prefix("--saida=")
	Salvar.pasta = "user://prova-oficios"
	AudioServer.set_bus_mute(0, true)
	tela.escala = 1.0
	root.add_child(tela)
	await process_frame
	Blocos.carregar()
	Malhas.preparar(18)
	Partes.cam = tela.camera
	J.OP.qual = "media"
	Tela_.monta(root)
	J.m = Chao.new()
	J.g = Gerador.new()
	J.j = Base.novoJogador([.5, 40, .5])
	J.j.yaw = 0.0
	J.t = .2
	J.livre = true
	J.pronto = true
	J.clima = Oficios.novoClima()
	J.j.inv[1] = Itens.novo("espiga", 24)
	J.j.inv[2] = Itens.novo("cobre", 9)
	J.j.inv[3] = Itens.novo("vara")
	Tela_.S("#menu").oculto = true
	Tela_.S("#carga").oculto = true
	Tela_.estado("jogo")
	J.cont["2,40,-3"] = {"t": "placa", "texto": "Baú de minérios"}
	J.mobs = [{"t": "guardiao", "d": {"chefe": true, "n": "Guardião do Véu", "vida": 100}, "vida": 62, "p": Vector3(0, -90, 0), "h": 3.0, "l": 1.0, "dor": 0, "fase": 0}]
	await foto("letreiros")
	J.mobs = []
	J.pesca = {"p": Vector3(2, 40, -2), "t": 1.0, "janela": 0.0, "k": 3, "e": null}
	J.j.sel = 3
	Oficios.fisgar(J.pesca)
	J.pesca.jogo.merge({"zona": .35, "f": .5, "prog": .6}, true)
	await foto("pesca")
	J.pesca = null
	Oficios.linha(0)
	Tela_.abrirTela("troca", Mercado.registrarPosto(J.g.estruturasPerto(0, 0)[0]))
	await foto("mercador", 1.6)
	clica('[data-ver="trocas"]')
	await foto("trocas", 1.6)
	Tela_.fecharTela()
	Tela_.abrirTela("placa", "2,40,-3")
	await foto("placa")
	Tela_.fecharTela()
	J.criativo = true
	Oficios.kitConstrutor()
	Tela_.abrirTela("criativo")
	await foto("construtor")
	clica('[data-vista="clima"]')
	await foto("construtor-clima")
	Tela_.fecharTela()
	J.j = null
	Tela_.S("#menu").oculto = false
	Tela_.estado("menu")
	J.OP.pessoa = Gente.aparenciaValida().merged({"corte": "moicano", "cabelo": "#7ff0cf"}, true)
	Tela_.mostrar("personagem")
	await foto("personagem", 1.6)
	Partes.soltar()
	quit()
