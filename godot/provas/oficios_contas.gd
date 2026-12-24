extends SceneTree
# Segue o roteiro de godot/oficios/gabarito.mjs e compara, passo a passo, o que cada função devolve e como o estado fica.
#   node godot/oficios/gabarito.mjs && node godot/ferramentas/vez.mjs leve provas/oficios_contas.gd [-- parte do nome da cena]
const PASTA := "res://gerado/provas/oficios/"
const L := 36864
var G: Dictionary
var bytes: PackedByteArray
var ruins := 0
var daCena := 0
var contas := 0
var maior := 0.0
var fora := {} # o que não se compara porque a frente dona já trocou o dublê
var ondeEsta := {}
static var recados := []
static var aves := []

class Gerador:
	var postos: Array
	func coluna(x: int, z: int) -> Dictionary: return {"bio": posmod(floori(x / 40.0) + 3 * floori(z / 40.0), 9), "h": Dados.ler("MAR") + posmod(x, 5), "brasa": posmod(x, 7) == 0}
	func sumidouro(_x, _z): return null
	func estruturasPerto(_x, _z) -> Array: return postos
	func cavernasPerto(_x, _z) -> Array: return []

# Função de outra frente que ainda não chegou ganha aqui a conta do original, só para esta prova.
func duble(arq: String, troca: Dictionary) -> void:
	var s: GDScript = load(arq)
	var fonte := s.source_code
	for f in troca:
		var falta := 'return Falta.em("%s.%s")' % [s.get_global_name(), f]
		if falta in fonte: fonte = fonte.replace(falta, troca[f])
		else: fora[f] = true
	if fonte == s.source_code: return
	s.source_code = fonte
	if s.reload(true) != OK: print("dublê não compilou: ", arq)
func dubles() -> void:
	var b: GDScript = load("res://base/base.gd")
	b.source_code = b.source_code.replace("randf()", "_r.call()") + "\nstatic var _r := Callable()\n"
	b.reload(true)
	duble("res://mundo/blocar.gd", {"por": "return load(\"res://provas/oficios_contas.gd\").por(x, y, z, id, sinc)"})
	duble("res://tela/tela.gd", {"recado": "load(\"res://provas/oficios_contas.gd\").recados.append(t)", "abrirTela": "J.estado = \"tela\"\n\tJ.tela = {\"t\": t, \"k\": k}\n\tif t == \"troca\": Mercado.telaTroca(k)", "fecharTela": "J.tela = null\n\tJ.estado = \"jogo\""})
	duble("res://vida/vida.gd", {"criarMob": "var d: Dictionary = Dados.ler(\"MOB\")[t]\n\tvar m := {\"t\": t, \"d\": d, \"p\": Vector3(p[0], p[1], p[2]), \"v\": Vector3.ZERO, \"l\": d.l, \"h\": d.h, \"vida\": d.vida, \"yaw\": Base.sorte(6.28), \"alvoYaw\": Base.sorte(6.28), \"fase\": Base.sorte(9)}\n\tJ.mobs.append(m)\n\treturn m"})
	var v: GDScript = load("res://vida/vida.gd")
	if v.source_code.contains("func desenharAve("): fora.aves = true
	else:
		v.source_code += "\nstatic func desenharAve(b, x, y, z, yaw, t, i): load(\"res://provas/oficios_contas.gd\").aves.append([b, x, y, z, yaw, t, i])\n"
		v.reload(true)
static func por(x: int, y: int, z: int, id: int, sinc := true) -> bool:
	var era: int = J.m.pegar(x, y, z)
	if not J.m.mudar(x, y, z, id): return false
	J.ed.get_or_add(((x >> 4) + 32768) * 65536 + (z >> 4) + 32768, {})[x & 15 | (z & 15) << 4 | y << 8] = id
	J.mudou = true
	if Oficios.ehFogo(era) and not Oficios.ehFogo(id): J.j.fogueiras = J.j.fogueiras.filter(func(f): return f.p != [x, y, z])
	if sinc: Oficios.vizinhanca(x, y, z)
	return true
func sorteia(n: int) -> void: load("res://base/base.gd").set("_r", Itens.sorteio(n))

func _initialize() -> void:
	G = Dados.inteiros(JSON.parse_string(FileAccess.get_file_as_string(PASTA + "contas.json")))
	bytes = FileAccess.get_file_as_bytes(PASTA + "mundo.bin")
	Blocos.carregar()
	if not Texturas.info: Texturas.info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/texturas/info.json")) # a cor dos estilhaços
	Partes.carregar()
	dubles()
	for q in [Oficios, Fazenda, Mercado]:
		for m in q.get_script_method_list(): ondeEsta[m.name] = q
	var so := " ".join(OS.get_cmdline_user_args())
	var cenasRuins := 0
	for c in G.cenas:
		if so and not c.nome.contains(so): continue
		daCena = 0
		cena(c)
		if daCena: cenasRuins += 1
	if not so:
		catalogo()
		await desenho()
	print("%d cenas, %d com diferença; %d comparações, %d diferenças, maior desvio aceito %.6f" % [G.cenas.size(), cenasRuins, contas, ruins, maior])
	if fora: print("de fora, porque a função real já chegou: ", fora.keys())
	print("oficios: ", "TUDO IGUAL" if not ruins else "HÁ DIFERENÇAS")
	Partes.soltar()
	quit(1 if ruins else 0)

func erro(onde: String, a, b) -> void:
	ruins += 1
	daCena += 1
	if daCena <= 4: print("  ", onde, ": aqui ", str(a).left(230), " | no jogo ", str(b).left(230))
func num(v) -> bool: return v is float or v is int or v is bool
# a: daqui; b: do original.
func igual(onde: String, a, b, tol := 2e-3) -> void:
	contas += 1
	if num(a) and num(b):
		var d := absf(float(a) - float(b))
		if d > tol: erro(onde, a, b)
		else: maior = maxf(maior, d)
	elif a is Array and b is Array:
		if a.size() != b.size(): erro(onde + " (tamanho)", a, b)
		else:
			for i in a.size(): igual("%s[%d]" % [onde, i], a[i], b[i], tol)
	elif a is Dictionary and b is Dictionary:
		for k in b: igual("%s.%s" % [onde, k], a.get(k, a.get(int(k)) if str(k).is_valid_int() else null), b[k], tol)
		if a.size() > b.size(): erro(onde + " (a mais)", a, b)
	elif a is Vector3 or a is Vector3i: igual(onde, [a.x, a.y, a.z], b, tol)
	elif typeof(a) != typeof(b) or a != b: erro(onde, a, b)

func estado() -> Dictionary:
	var j: Dictionary = J.j
	var pesca = null
	if J.pesca:
		var g = J.pesca.get("jogo")
		pesca = {"p": J.pesca.p, "t": J.pesca.t, "janela": J.pesca.janela, "e": J.pesca.e.nome if J.pesca.get("e") else null, "jogo": ["tipo", "zona", "vz", "f", "alvo", "troca", "prog", "dentro", "total"].map(func(k): return g[k]) if g else null}
	return {
		"p": j.p, "v": j.v, "yaw": j.yaw, "pit": j.pit, "pico": j.pico, "golpe": J.golpe, "stats": j.stats if j.get("stats") else {}, "inv": j.inv.map(func(s): return [s.k, s.n, s.get("d")] if s else null), "pontos": j.pontos, "xp": j.xp, "nivel": j.nivel, "sel": j.sel, "barco": j.get("barco"), "ar": j.ar, "feitas": [j.missoes.keys() if j.get("missoes") else [], j.metas.keys() if j.get("metas") else []],
		"solto": J.solto.map(func(o): return [o.s.k, o.s.n, o.p.x, o.p.y, o.p.z]), "cresce": J.cresce, "plantas": J.plantas, "solo": J.solo, "clima": [J.clima.chove, J.clima.i, J.clima.n, J.clima.t], "cont": J.cont, "ed": J.ed,
		"pesca": pesca, "peixes": J.peixes.map(func(f): return [f.p.x, f.p.y, f.p.z, f.yaw, f.fase, f.tam, f.vira, f.e.nome]), "barcos": J.barcos.map(func(b): return [b.p.x, b.p.y, b.p.z, b.yaw, b.v]),
		"mobs": J.mobs.map(func(m): return [m.t, m.p.x, m.p.y, m.p.z, m.l, m.h, m.vida, true if m.get("manso") else false] + ["amor", "cria", "pelado", "filhote"].map(func(k): return m[k] if m.get(k) != null and m[k] > 0 else 0)), "rebanho": J.rebanho.map(func(m): return [m.t, m.p[0], m.p[1], m.p[2]]),
		"postos": j.postos if j.get("postos") else [], "fav": j.get("postoFav"), "trocas": j.get("trocas"), "tela": ["t", "k", "lista", "pagina", "confianca", "ola", "dica", "falou", "aba"].map(func(k): return J.tela.get(k)) if J.tela else null, "dito": J.tela.get("dito") if J.tela else null, "t": J.t, "estado": J.estado, "chegada": J.chegada, "recados": recados}
# O mesmo formato em que o gabarito guarda o que cada função devolve.
func feitio(f: String, v):
	match f:
		"telaMissoes": return v.missoes.map(func(m): return [m.id, m.feita, m.texto, m.detalhe]) if v else []
		"telaPlantio": return [v.metas.map(func(m): return [m.id, m.feita, m.texto, m.detalhe]), v.culturas.map(func(c): return [c.c, c.feita, c.n, c.detalhe])]
		"botaoViagem": return [v.texto, v.pode] if v else []
		"mercadorNaMira", "postoDe", "favorito": return v.tipo if v else null
		"fogoPerto", "especiePara": return v.nome if v else null
		"tempoEm": return v if v else null
	return null if v is Dictionary else v

func lugar(ini: Dictionary) -> void:
	var m := Mundo.new()
	J.m = m
	for n in G.ordem.size():
		var q: PackedStringArray = G.ordem[n].split(",")
		var c := Mundo.Chunk.new()
		c.cx = int(q[0])
		c.cz = int(q[1])
		c.topo = Dados.ler("MAR") + 7
		c.b = bytes.slice(n * L, n * L + L)
		for k in 3:
			var l := PackedByteArray()
			l.resize(L)
			c.l.append(l)
		m.c[Vector2i(c.cx, c.cz)] = c
	J.g = Gerador.new()
	J.g.postos = G.postos
	J.j = Base.novoJogador(ini.get("p", [.5, Dados.ler("MAR") + 1, .5]))
	J.criativo = ini.get("criativo", false)
	J.t = .2
	J.dia = 1
	J.livre = true
	J.estado = "jogo"
	J.pronto = true
	J.golpe = 0.0
	J.clima = {"chove": false, "i": 0.0, "n": 1, "t": 400.0}
	J.tecla = {}
	J.rato = [false, false, false]
	for k in ["relFogo", "relPlantio", "relRemo"]: Salvar._J.set(k, 0.0)
	for k in ["alvo", "alvoMob", "tela", "pesca", "chegada", "cursor", "bau", "lista"]: Salvar._J.set(k, null)
	for k in ["mobs", "solto", "barcos", "rebanho", "peixes"]: Salvar._J.set(k, [])
	for k in ["cont", "ed", "cresce", "plantas", "solo", "fluxo", "fluxoLava"]: Salvar._J.set(k, {})
	Mercado._noPosto = {}
	recados.clear()
	sorteia(7)

func escreve(onde: String, v) -> void:
	var q := onde.split(".")
	if q.size() == 1: Salvar._J.set(q[0], v)
	else:
		var o = Salvar._J.get(q[0])
		for i in range(1, q.size() - 1): o = o[int(q[i])] if o is Array else o[q[i]]
		o[q[-1]] = Vector3(v[0], v[1], v[2]) if q[-1] == "p" else v

func cena(c: Dictionary) -> void:
	lugar(c.ini)
	var quer := {}
	for n in c.passos.size():
		var f: String = c.passos[n][0]
		var a: Array = c.passos[n][1].duplicate(true) if c.passos[n].size() > 1 else []
		var volta = null
		match f:
			"sorte": sorteia(a[0])
			"mao": J.j.inv[J.j.sel] = Itens.novo(a[0], a[1] if a.size() > 1 else 1) if a[0] else null
			"alvo": J.alvo = {"x": a[0], "y": a[1], "z": a[2], "id": J.m.pegar(a[0], a[1], a[2]), "n": a[3] if a.size() > 3 else [0, 1, 0], "t": 2.0}
			"mob": Vida.criarMob(a[0], a[1])
			"bloco": Blocar.por(a[0], a[1], a[2], Fazenda.B(a[3]))
			"fogueira":
				Blocar.por(a[0][0], a[0][1], a[0][2], Fazenda.B("fogueira"))
				J.j.fogueiras.append({"p": a[0], "nome": a[1], "cor": 0, "icone": 0})
			"pescador":
				for q in a[0]:
					if not J.pesca: break
					var g: Dictionary = J.pesca.jogo
					if q % a[1] == 0: J.rato[2] = g.f > g.zona + .14
					Oficios.linha(1 / 64.0)
			_:
				if f.begins_with("="): escreve(f.substr(1), a[0])
				else:
					a = a.map(func(x): return J.mobs[int(x.substr(4))] if x is String and x.begins_with("@mob") else x)
					for q in c.passos[n][2] if c.passos[n].size() > 2 else 1: volta = ondeEsta[f].callv(f, a)
					volta = feitio(f, volta)
		var foto: Dictionary = c.fotos[n]
		var onde := "%s, passo %d (%s)" % [c.nome, n, f]
		if foto.volta != null or volta != null: igual(onde + " devolve", volta, foto.volta)
		quer.merge(foto.muda, true)
		var tem := estado()
		for k in quer:
			if k == "recados" and fora.has("recado"): continue
			igual("%s, %s" % [onde, k], tem[k], quer[k])
		if daCena: # o resto da cena só repetiria o mesmo erro
			return

func catalogo() -> void:
	for q in G.catalogo:
		Oficios.catAtual = q[0]
		Oficios.catBusca = q[1]
		daCena = 0
		igual("catálogo %s '%s'" % [q[0], q[1]], Oficios.pecasCatalogo().map(func(p): return p.k), q[2])

func pecas(f: Callable) -> Array:
	Partes.anota = []
	f.call()
	var l: Array = Partes.anota.map(func(p): return [[p[1].basis.x.x, p[1].basis.x.y, p[1].basis.x.z, p[1].basis.y.x, p[1].basis.y.y, p[1].basis.y.z, p[1].basis.z.x, p[1].basis.z.y, p[1].basis.z.z, p[1].origin.x, p[1].origin.y, p[1].origin.z], [p[3].x, p[3].y, p[3].z], p[4].get("redondo"), p[4].get("brilho")])
	Partes.anota = null
	return l
func desenho() -> void:
	daCena = 0
	lugar({})
	var MAR: int = Dados.ler("MAR")
	J.barcos = [{"p": Vector3(12.5, MAR + .86, 3.25), "yaw": .7, "v": 0.0}, {"p": Vector3(20, MAR + .86, -8), "yaw": -2.2, "v": 1.0}]
	J.pesca = {"p": Vector3(10.5, MAR + .9, .5), "janela": 0.0}
	for q in G.desenho:
		igual("barcos em %s" % q[0], pecas(Oficios.desenharBarcos.bind(q[0])), q[1])
		J.pesca.janela = float(q[2])
		igual("linha em %s" % q[0], pecas(Oficios.desenharLinha.bind(q[0])), q[3])
	if fora.has("aves"): return
	await process_frame # antes do primeiro quadro a câmera ainda não vale
	var cam := Camera3D.new()
	root.add_child(cam)
	cam.current = true
	cam.position = Vector3(100, 72, -40)
	J.j.p = Vector3(100, 70, -40)
	J.aveC = null
	J.R.dia = 1.0
	for q in G.aves:
		aves.clear()
		if q[0] > 60: J.j.p = Vector3(130, 70, -40)
		Oficios.desenharAves(q[0])
		igual("aves em %s" % q[0], aves, q[1])
