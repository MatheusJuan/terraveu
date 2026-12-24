class_name Salvar
# Porte de src/jogo.js e de desktop/mundos.cjs: criar, salvar, abrir, exportar e importar mundos, no mesmo JSON do jogo.
# Cada chave do localStorage é um arquivo de `pasta`: opcoes.json, saves/mundos.json e saves/m-<id>.json. O arquivo anterior fica em .bak.

const FORMATO := "terraveu-mundos"
static var pasta := "user://"
static var ok := true # false: o último salvamento falhou (o aviso #aviso)

# ---------- arquivos ----------
static func arquivo(k: String) -> String:
	if k == "opcoes": return pasta.path_join("opcoes.json")
	return pasta.path_join("saves").path_join("mundos.json" if k == "mundos" else "m-%s.json" % k.trim_prefix("m:"))

static func _ilegivel(a: String): # o texto lido como JSON, ou null
	if not FileAccess.file_exists(a): return null
	var q := JSON.new()
	return Dados.inteiros(q.data) if q.parse(FileAccess.get_file_as_string(a)) == OK else null

# Arquivo ilegível nunca é jogado fora: vai para o lado e a cópia anterior assume.
static func ler(k: String, p = null):
	escoar()
	return _ler(k, p)

static func _ler(k: String, p = null):
	var a := arquivo(k)
	var bom = _ilegivel(a)
	if bom != null: return bom
	if FileAccess.file_exists(a): DirAccess.rename_absolute(a, "%s.ilegivel-%d" % [a, Time.get_ticks_usec() + int(Time.get_unix_time_from_system() * 1000)])
	var copia = _ilegivel(a + ".bak")
	if copia != null:
		DirAccess.copy_absolute(a + ".bak", a)
		return copia
	# Sem lista, o jogo gravaria uma nova por cima e esconderia os mundos que ainda existem.
	if k == "mundos":
		var l := _refazerLista()
		if l:
			_gravar(k, l)
			return l
	return p

static func _refazerLista() -> Array:
	var l := []
	var dir := pasta.path_join("saves")
	if not DirAccess.dir_exists_absolute(dir): return l
	for n in DirAccess.get_files_at(dir):
		if not (n.begins_with("m-") and n.ends_with(".json")): continue
		var s = _ilegivel(dir.path_join(n))
		if s is Dictionary and s.get("j") is Dictionary: l.append({"id": n.trim_prefix("m-").trim_suffix(".json"), "nome": "Mundo recuperado", "seed": s.get("seed"), "dif": s.get("dif"), "criativo": s.get("criativo"), "dia": s.get("dia"), "nivel": s.j.get("nivel", 0), "em": FileAccess.get_modified_time(dir.path_join(n)) * 1000})
	l.sort_custom(func(a, b): return a.em > b.em)
	return l

# Grava ao lado e troca o arquivo de uma vez: queda no meio não estraga o anterior.
static func gravar(k: String, v) -> bool:
	escoar()
	return _gravar(k, v)

static func _gravar(k: String, v) -> bool:
	var a := arquivo(k)
	DirAccess.make_dir_recursive_absolute(a.get_base_dir())
	var f := FileAccess.open(a + ".tmp", FileAccess.WRITE)
	if not f: return false
	var certo := f.store_string(JSON.stringify(plano(v), "", false, true))
	f.close()
	if not certo: return false
	if FileAccess.file_exists(a): DirAccess.rename_absolute(a, a + ".bak")
	return DirAccess.rename_absolute(a + ".tmp", a) == OK

static func apagar(id: String) -> void:
	escoar()
	for a in [arquivo("m:" + id), arquivo("m:" + id) + ".bak"]:
		if FileAccess.file_exists(a): DirAccess.remove_absolute(a)
	gravar("mundos", ler("mundos", []).filter(func(w): return w.id != id))

# Cópia só com o que o JSON do jogo conhece: vetor vira lista; objeto e função ficam de fora, como o undefined.
static func plano(v):
	match typeof(v):
		TYPE_VECTOR3, TYPE_VECTOR3I: return [v.x, v.y, v.z]
		TYPE_VECTOR2, TYPE_VECTOR2I: return [v.x, v.y]
		TYPE_FLOAT: return v if is_finite(v) else null
		TYPE_ARRAY: return v.map(plano)
		TYPE_PACKED_BYTE_ARRAY, TYPE_PACKED_INT32_ARRAY, TYPE_PACKED_INT64_ARRAY, TYPE_PACKED_FLOAT32_ARRAY, TYPE_PACKED_FLOAT64_ARRAY, TYPE_PACKED_STRING_ARRAY: return Array(v).map(plano)
		TYPE_DICTIONARY:
			var d := {}
			for k in v:
				if not (v[k] is Object or v[k] is Callable): d[str(k)] = plano(v[k])
			return d
		TYPE_OBJECT, TYPE_CALLABLE: return null
	return v

static func _pares(d: Dictionary) -> Array: return d.keys().map(func(k): return [k, d[k]]) # [...Map]
static func _mapa(l) -> Dictionary: # new Map(l)
	var d := {}
	if l:
		for q in l: d[q[0]] = q[1]
	return d
# Ponto e velocidade voltam a ser Vector3.
static func _vivos(l) -> Array:
	if not l: return []
	for o in l:
		for k in ["p", "v"]:
			if o.get(k) is Array: o[k] = Jogador_.v3(o[k])
	return l

# ---------- trocas de bloco (guardarEd e abrirEd, em src/nucleo.js) ----------
# `ed` leva 3 bytes por troca, dois do lugar e um do bloco. Bloco acima de 255 vai em `edAlto`, com 4. Todo chunk mexido aparece em `ed`, mesmo vazio.
static func guardarEd(ed: Dictionary) -> Dictionary:
	var s := {"ed": {}}
	for k in ed:
		var baixo := PackedByteArray()
		var alto := PackedByteArray()
		for p: int in ed[k]:
			var id: int = ed[k][p]
			if id < 256: baixo.append_array([p & 255, p >> 8, id])
			else: alto.append_array([p & 255, p >> 8, id & 255, id >> 8])
		s.ed[str(k)] = Marshalls.raw_to_base64(baixo) if baixo else "" # vazio faz o Godot escrever erro no log
		if alto:
			if not s.has("edAlto"): s.edAlto = {}
			s.edAlto[str(k)] = Marshalls.raw_to_base64(alto)
	return s

static func abrirEd(s: Dictionary) -> Dictionary:
	var ed := {}
	for q in [["ed", 3], ["edAlto", 4]]:
		for k in s.get(q[0], {}):
			var t := Marshalls.base64_to_raw(s[q[0]][k])
			var m: Dictionary = ed.get_or_add(int(k), {})
			for i in range(0, t.size() - q[1] + 1, q[1]): m[t[i] | t[i + 1] << 8] = t[i + 2] | t[i + 3] << 8 if q[1] > 3 else t[i + 2]
	return ed

# ---------- mundo ----------
# O que já estava construído quando uma frente chega ao mundo fica como está, para sempre. A lista de cada uma se fecha na primeira vez em que o mundo abre com ela.
static func protecao(tinha = null, construido := []) -> Dictionary:
	var p: Dictionary = tinha.duplicate() if tinha else {}
	for n in Dados.ler("FRENTES_GERAR"):
		if not p.get(n) is Array: p[n] = construido
	return p

static func abrirMundo(seed_: int, gen := 4, protege = null) -> void:
	if protege == null: protege = protecao()
	J.seed = seed_
	J.gen = gen
	J.protege = protege
	J.epoca += 1
	J.m = Mundo.new()
	J.g = Laco.tente(Blocar, "gerador", [seed_, gen, protege])
	J.lz = Base.novaArma()
	J.clima = Oficios.novoClima()
	if J.clima == null: J.clima = {"chove": false, "i": 0, "n": 1, "t": Base.sorte(300, 700)}
	for q in J.quedas:
		if q.get("malha") is Node: q.malha.queue_free() # árvore ainda tombando no mundo que se fecha
	for k in ["frentes", "mapa", "cont", "ed", "cresce", "plantas", "solo", "fluxo", "fluxoLava"]: _J.set(k, {})
	for k in ["mobs", "solto", "proj", "part", "quedas", "raios", "peixes", "barcos", "rebanho"]: _J.set(k, [])
	for k in ["tiro", "bau", "pesca", "chegada", "aveC", "lista", "alvo", "alvoMob", "minera", "hor", "dorme", "comendo"]: _J.set(k, null)
	J.chefeDia = 0
	J.criativo = false
	J.voa = false
	J.pronto = false
	J.horPede = false
	J.livre = true
static var _J: GDScript = load("res://base/estado.gd")

# atras: converte e grava em outra linha de execução, para o salvamento automático não engasgar o quadro. Quem lê ou grava depois espera a vez.
static var _tarefa := -1
static func escoar() -> void: # espera o que ainda está sendo gravado
	if _tarefa < 0: return
	WorkerThreadPool.wait_for_task_completion(_tarefa)
	_tarefa = -1

static func salvar(atras := false) -> bool:
	if not J.id or not J.j: return false
	for f in Frentes.lista:
		if not f.has("guardar"): continue
		var d = f.guardar.call()
		if d != null: J.frentes[f.nome] = d # frente que ainda não guarda não apaga o que o mundo trouxe
	var solto: Array = J.solto.duplicate()
	for q in J.quedas: solto.append_array(Construir.madeiraNoChao(q))
	if J.cursor: solto.append({"s": J.cursor, "p": Jogador_.olho(), "v": [0, 0, 0], "l": .13, "h": .26, "id": 0})
	var rebanho: Array = J.rebanho.duplicate()
	for m in J.mobs:
		if not m.get("manso"): continue
		var g := {} # guardaMob, de src/vida.js
		for k in ["t", "p", "vida", "filhote", "pelado", "cria"]:
			if m.get(k) != null: g[k] = m[k]
		rebanho.append(g)
	var s := {"seed": J.seed, "gen": J.gen, "protege": J.protege, "frentes": J.frentes, "dif": J.dif, "t": J.t, "dia": J.dia, "j": J.j}
	s.merge({"cont": _pares(J.cont), "mapa": _pares(J.mapa), "barcos": J.barcos, "clima": J.clima, "criativo": J.criativo, "voa": J.voa, "chefeDia": 0 if J.mobs.any(func(m): return m.d.get("chefe")) else J.chefeDia, "rebanho": rebanho, "cresce": _pares(J.cresce), "plantas": _pares(J.plantas), "solo": _pares(J.solo), "solto": solto, "ed": J.ed})
	escoar()
	if atras: _tarefa = WorkerThreadPool.add_task(_gravarMundo.bind(J.id, s.duplicate(true)))
	else: _gravarMundo(J.id, s)
	J.mudou = false
	return ok

static func _gravarMundo(id: String, s: Dictionary) -> void:
	s.merge(guardarEd(s.ed), true)
	ok = _gravar("m:" + id, s)
	var l: Array = _ler("mundos", [])
	for w in l:
		if w.id != id: continue
		w.dia = s.dia
		w.nivel = s.j.nivel
		w.em = _hoje()
		_gravar("mundos", l)
		break

static func _hoje() -> int: return int(Time.get_unix_time_from_system() * 1000)
static func _base36(n: int) -> String:
	var t := ""
	while n:
		t = "0123456789abcdefghijklmnopqrstuvwxyz"[n % 36] + t
		n /= 36
	return t

static func carregar(id: String) -> bool:
	var s = ler("m:" + id)
	var w = null
	for q in ler("mundos", []):
		if q.id == id: w = q
	if not s is Dictionary or not w or not s.get("j") is Dictionary or not s.get("ed") is Dictionary:
		Tela_.aviso("Não foi possível ler este mundo.")
		return false
	abrirMundo(s.seed, s.gen if s.get("gen") else 1, protecao(s.get("protege"), s.ed.keys().map(func(k): return int(k))))
	J.frentes = s.frentes if s.get("frentes") else {}
	J.id = id
	J.dif = s.dif
	J.t = s.t
	J.dia = s.dia
	J.cont = _mapa(s.get("cont"))
	J.mapa = _mapa(s.get("mapa"))
	J.cresce = _mapa(s.get("cresce"))
	J.plantas = _mapa(s.get("plantas"))
	J.solo = _mapa(s.get("solo"))
	J.solto = _vivos(s.get("solto"))
	J.barcos = _vivos(s.get("barcos"))
	J.rebanho = _vivos(s.get("rebanho"))
	if s.get("clima"): J.clima = s.clima
	J.chefeDia = s.get("chefeDia", 0)
	J.criativo = true if s.get("criativo") else false
	J.voa = true if s.get("voa") else false
	J.j = Base.novoJogador([0, 60, 0])
	J.j.merge(s.j, true)
	var mod := Itens.modulosNovos()
	mod.merge(J.j.mod, true)
	J.j.mod = mod
	_vivos([J.j])
	J.ed = abrirEd(s)
	preservarBaus()
	if J.j.inv.size() == 32: J.j.inv.insert(8, null) # a barra ganhou o nono espaço sem empurrar a mochila
	var antigo: bool = not s.j.has("fab")
	if antigo: atualizarTraje()
	darMulti()
	if not s.j.has("cama") and J.g:
		var ini = J.g.nascer()
		var n = J.j.nasce # Vector3 ou lista
		if Vector2(n[0] - ini[0], n[2] - ini[2]).length() > 2: J.j.cama = [floori(n[0]), floori(n[1] - 1), floori(n[2])]
	Laco.abrirFrentes()
	Tela_.entrarJogo(w.nome, J.j.vida <= 0)
	if antigo: Tela_.recado("Suas ferramentas também liberaram módulos da multiferramenta")
	return true

# Um baú de mina já aberto continua existindo mesmo que a geração atual não o coloque mais ali (src/mercado.js).
static func preservarBaus() -> void:
	for k in J.cont:
		var c: Dictionary = J.cont[k]
		if c.t != "bau" or c.slots.size() != 24: continue
		var p := Construir.deChave(k)
		if p[1] > 30: continue
		var ed: Dictionary = J.ed.get_or_add(Construir.chave(p[0] >> 4, p[2] >> 4), {})
		var i: int = p[0] & 15 | (p[2] & 15) << 4 | p[1] << 8
		if not ed.has(i): ed[i] = Jogador_.B.bau

# A multiferramenta faz parte do traje: quem não a tem recebe de novo.
static func darMulti() -> void:
	var inv: Array = J.j.inv
	if J.criativo or inv.any(func(s): return s and s.k == "multi"): return
	var i := inv.find(null)
	if i < 0:
		i = Receitas.BARRA - 1
		Jogador_.soltar(inv[i], J.j.p, Vector3.ZERO)
	inv[i] = Itens.novo("multi")

static func atualizarTraje() -> void:
	var j: Dictionary = J.j
	j.mod = Itens.modulosNovos()
	j.fab = 3
	Itens.converter(j.mod, [j.inv] + J.cont.values().map(func(c): return c.get("slots")).filter(func(l): return l != null))
	if not J.criativo and Itens.guardar(j.inv, Itens.novo("fabricador")): Jogador_.soltar(Itens.novo("fabricador"), j.p, Vector3.ZERO)

static func criarMundo(nome: String, semente := "", dif := 1, criativo := false, historia := false) -> void:
	semente = semente.strip_edges()
	var seed_ := Itens.sementeDe(semente) if semente else randi() & 0x7FFFFFFF
	var id := _base36(_hoje())
	var l: Array = ler("mundos", [])
	abrirMundo(seed_)
	l.push_front({"id": id, "nome": nome, "seed": seed_, "dif": dif, "criativo": int(criativo), "dia": 1, "nivel": 0, "em": _hoje()})
	gravar("mundos", l)
	J.id = id
	J.dif = dif
	J.t = .045
	J.dia = 1
	J.j = Base.novoJogador(J.g.nascer() if J.g else _inicioDoRecorte())
	J.criativo = criativo
	if criativo: Oficios.kitConstrutor()
	if historia: J.j.capPend = true
	Laco.abrirFrentes()
	Tela_.entrarJogo(nome, false, historia)
	salvar()
	if historia: Tela_.abertura()

# Sem o gerador da frente mundo só existe o recorte da POC, e o jogador nasce no começo dele.
static func _inicioDoRecorte() -> Array:
	Falta.em("Blocar.gerador: nasce no recorte da POC")
	Regiao.carregar()
	return Regiao.info.inicio

# ---------- exportar e importar (desktop/mundos.cjs) ----------
static func exportar() -> Dictionary:
	var mundos := []
	for info in ler("mundos", []):
		var d = ler("m:" + info.id)
		if d != null: mundos.append({"info": info, "dados": d})
	return {"formato": FORMATO, "versao": 1, "jogo": Dados.ler("VERSAO"), "mundos": mundos}

static func exportarPara(a: String) -> bool:
	var f := FileAccess.open(a, FileAccess.WRITE)
	return f != null and f.store_string(JSON.stringify(plano(exportar()), "", false, true))

static func _maior(a: String, b: String) -> bool:
	var x := a.split(".")
	var y := b.split(".")
	for i in 3:
		var m := int(x[i]) if i < x.size() else 0
		var n := int(y[i]) if i < y.size() else 0
		if m != n: return m > n
	return false

static func _numero(v) -> bool: return v is int or (v is float and is_finite(v))

# O que há de errado num mundo do arquivo, ou vazio.
static func _inteiro(q) -> bool:
	if not q is Dictionary or not q.get("info") is Dictionary or not q.get("dados") is Dictionary: return false
	var d: Dictionary = q.dados
	if not q.info.get("nome") is String or not _numero(d.get("seed")) or not d.get("j") is Dictionary: return false
	var p = d.j.get("p")
	return p is Array and p.size() == 3 and p.all(_numero) and d.get("ed") is Dictionary and d.get("cont") is Array

# Sempre cria mundos novos: nada que já existe é substituído, e o arquivo de origem só é lido. Confere tudo antes de gravar o primeiro.
# Devolve { n: quantos entraram, erro: por que recusou, ou vazio }.
static func importar(texto: String) -> Dictionary:
	var q := JSON.new()
	if q.parse(texto) != OK: return {"n": 0, "erro": "O arquivo não é um JSON válido."}
	var p = Dados.inteiros(q.data)
	if not p is Dictionary or p.get("formato") != FORMATO or p.get("versao") != 1 or not p.get("mundos") is Array or not p.mundos: return {"n": 0, "erro": "O arquivo não tem mundos do Terravéu."}
	var aqui: String = Dados.ler("VERSAO")
	if p.get("jogo") and _maior(str(p.jogo), aqui): return {"n": 0, "erro": "Estes mundos são da versão %s do jogo original, mais nova que a %s, que esta edição acompanha." % [p.jogo, aqui]}
	if not p.mundos.all(_inteiro): return {"n": 0, "erro": "Há um mundo incompleto no arquivo. Nada foi importado."}
	var lista: Array = ler("mundos", [])
	var usados := lista.map(func(m): return m.id)
	var n := _hoje()
	var novos := []
	for m in p.mundos:
		var id := _base36(n)
		while id in usados or FileAccess.file_exists(arquivo("m:" + id)):
			n += 1
			id = _base36(n)
		usados.append(id)
		if not gravar("m:" + id, m.dados): return {"n": 0, "erro": "Não foi possível gravar os mundos."}
		var info: Dictionary = m.info.duplicate()
		info.merge({"id": id, "nome": m.info.nome.left(30), "seed": m.dados.seed}, true)
		novos.append(info)
	if not gravar("mundos", novos + lista): return {"n": 0, "erro": "Não foi possível gravar os mundos."}
	return {"n": novos.size(), "erro": ""}

static func importarDe(a: String) -> Dictionary:
	if not FileAccess.file_exists(a): return {"n": 0, "erro": "O arquivo não foi encontrado."}
	return importar(FileAccess.get_file_as_string(a))
