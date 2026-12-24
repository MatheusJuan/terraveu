class_name Css
# Lê a folha de estilo da própria pagina.html e resolve o estilo de cada elemento. Cobre o que o jogo usa, não o CSS inteiro.

const HERDA := ["color", "font-size", "font-weight", "font-style", "font-family", "line-height", "letter-spacing", "text-align", "text-transform", "white-space", "text-shadow", "visibility", "cursor", "pointer-events", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "list-style", "font-variant-numeric"]
# O que o navegador já traz pronto para cada etiqueta.
const BASE := """
html,body,div,p,section,header,footer,nav,article,h1,h2,h3,h4,ul,li,form,fieldset,legend,details,summary,dl,dt,dd{display:block}
script,style{display:none}
h1,h2,h3,h4,b,strong{font-weight:bolder}h1{font-size:2em}h2{font-size:1.5em}h3{font-size:1.17em}
small{font-size:smaller}sup{font-size:smaller;vertical-align:super}em,i{font-style:italic}s{text-decoration:line-through}u{text-decoration:underline}a{color:#9ecbff;text-decoration:underline;cursor:pointer}
button,input,img,svg,canvas,select{display:inline-block}button{text-align:center;padding:1px 6px;cursor:default}
button,input,select{letter-spacing:normal;text-transform:none;text-shadow:none;text-align:left}button{text-align:center}li,summary{display:list-item}
ul{padding-left:40px}dd{margin-left:40px}label{cursor:default}
"""
static var vw := 1280.0
static var vh := 720.0
var regras: Array = []
var por_chave := {}
var quadros := {}
var com_sobre := {} # chaves que aparecem com :hover ou :active: só esses elementos mudam quando o cursor passa
var _peso := 0
var _cache := {}
var _relativas := {} # chave → regras que olham para irmãos ou filhos: essas são conferidas uma a uma
var com_pseudo := {} # chaves que têm ::before ou ::after
var _atributos := {} # atributos que algum seletor cita
var _casados := {} # assinatura → [regras, número]
var _assina := {}
var _conta := 0

# As regras do navegador (BASE) perdem de qualquer regra da página, por mais simples que ela seja.
func ler(texto: String, do_navegador := false) -> void:
	_peso = 0 if do_navegador else 10000000
	limpar()
	var t := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/").sub(texto, "", true)
	_bloco(t, INF)

func _bloco(t: String, largo_max: float) -> void:
	var i := 0
	while true:
		var a := t.find("{", i)
		if a < 0: return
		var cab := t.substr(i, a - i).strip_edges()
		var n := 1
		var f := a + 1
		while n > 0 and f < t.length():
			var c := t.unicode_at(f)
			if c == 123: n += 1
			elif c == 125: n -= 1
			f += 1
		var corpo := t.substr(a + 1, f - a - 2)
		i = f
		if cab.begins_with("@media"):
			var m := RegEx.create_from_string("max-width:\\s*([\\d.]+)px").search(cab)
			if m: _bloco(corpo, m.get_string(1).to_float())
		elif cab.begins_with("@keyframes"): _quadros(cab.substr(10).strip_edges(), corpo)
		elif not cab.begins_with("@"): _regra(cab, corpo, largo_max)

func _quadros(nome: String, corpo: String) -> void:
	var l := []
	for m in RegEx.create_from_string("([^{}]+)\\{([^{}]*)\\}").search_all(corpo):
		for q in m.get_string(1).split(","):
			q = q.strip_edges()
			l.append([0.0 if q == "from" else 1.0 if q == "to" else q.to_float() / 100.0, declara(m.get_string(2))[0]])
	l.sort_custom(func(a, b): return a[0] < b[0])
	quadros[nome] = l

func _regra(cab: String, corpo: String, largo_max: float) -> void:
	var d := declara(corpo)
	for s in separa(cab, ","):
		var sel := seletor(s.strip_edges())
		var r := {"sel": sel.partes, "esp": sel.esp + _peso, "ordem": regras.size(), "d": d[0], "imp": d[1], "pseudo": sel.pseudo, "largo": largo_max, "n": _conta}
		_conta += 1
		regras.append(r)
		var c: Dictionary = sel.partes[0][1]
		var k := chave_de(c)
		if sel.pseudo in ["before", "after"]: com_pseudo[k] = true
		var alvo := _relativas if _relativa(sel.partes) else por_chave
		if not alvo.has(k): alvo[k] = []
		alvo[k].append(r)
		for parte in sel.partes:
			for ps in parte[1].ps:
				if ps[0] == "hover" or ps[0] == "active": com_sobre[chave_de(parte[1])] = true

func _relativa(partes: Array) -> bool:
	var sim := false
	for parte in partes:
		if parte[0] in ["+", "~"]: sim = true
		for a in parte[1].at: _atributos[a[0]] = true
		for ps in parte[1].ps:
			match ps[0]:
				"empty", "last-child", "first-child", "nth-child", "has": sim = true
				"not": for x in ps[1]: if _relativa(x): sim = true
				"disabled", "enabled": _atributos["disabled"] = true
			if ps[0] == "has": for x in ps[1]: _relativa(x)
	return sim
static func chave_de(c: Dictionary) -> String: return "#" + c.id if c.id else "." + c.cl[0] if c.cl else c.tag if c.tag else "*"
func muda_com_cursor(e: Elem) -> bool: return _tem_chave(com_sobre, e)
func tem_pseudo(e: Elem) -> bool: return _tem_chave(com_pseudo, e)
static func _tem_chave(l: Dictionary, e: Elem) -> bool:
	if l.has("*") or l.has(e.tag) or e.id and l.has("#" + e.id): return true
	for c in e.classes: if l.has("." + c): return true
	return false

# Corta no separador, sem entrar em parênteses nem aspas.
static func separa(t: String, sep: String) -> PackedStringArray:
	var r := PackedStringArray()
	var n := 0
	var ini := 0
	var aspas := 0
	var alvo := sep.unicode_at(0)
	for i in t.length():
		var c := t.unicode_at(i)
		if aspas:
			if c == aspas: aspas = 0
		elif c == 34 or c == 39: aspas = c
		elif c == 40 or c == 91: n += 1
		elif c == 41 or c == 93: n -= 1
		elif c == alvo and n == 0:
			if alvo != 32 or i > ini: r.append(t.substr(ini, i - ini))
			ini = i + 1
	if ini < t.length() or alvo != 32: r.append(t.substr(ini))
	return r

# [normais, importantes], com os atalhos já abertos.
static func declara(corpo: String) -> Array:
	var d := {}
	var imp := {}
	for x in separa(corpo, ";"):
		var k := x.find(":")
		if k < 1: continue
		var p := x.substr(0, k).strip_edges()
		var v := x.substr(k + 1).strip_edges()
		if v.ends_with("!important"): abre(p, v.trim_suffix("!important").strip_edges(), imp)
		else: abre(p, v, d)
	return [d, imp]

const LADOS := ["top", "right", "bottom", "left"]
static func _quatro(v: String) -> PackedStringArray:
	var l := separa(v, " ")
	return PackedStringArray([l[0], l[1] if l.size() > 1 else l[0], l[2] if l.size() > 2 else l[0], l[3] if l.size() > 3 else l[1] if l.size() > 1 else l[0]])

static func _borda(v: String) -> Array: # [largura, cor]
	var w := "0px"
	var c := "currentColor"
	for x in separa(v, " "):
		if x == "0" or x[0].is_valid_int() or x[0] == ".": w = x if x != "0" else "0px"
		elif x == "none": w = "0px"
		elif x != "solid": c = x
	return [w, c]

static func abre(p: String, v: String, o: Dictionary) -> void:
	match p:
		"margin", "padding":
			var q := _quatro(v)
			for i in 4: o[p + "-" + LADOS[i]] = q[i]
		"inset":
			var q := _quatro(v)
			for i in 4: o[LADOS[i]] = q[i]
		"padding-block", "margin-block":
			o[p.replace("block", "top")] = v
			o[p.replace("block", "bottom")] = v
		"border":
			var b := _borda(v)
			for l in LADOS:
				o["border-%s-width" % l] = b[0]
				o["border-%s-color" % l] = b[1]
		"border-top", "border-right", "border-bottom", "border-left":
			var b := _borda(v)
			o[p + "-width"] = b[0]
			o[p + "-color"] = b[1]
		"border-block":
			var b := _borda(v)
			for l in ["top", "bottom"]:
				o["border-%s-width" % l] = b[0]
				o["border-%s-color" % l] = b[1]
		"border-color", "border-width":
			var q := _quatro(v)
			for i in 4: o["border-%s-%s" % [LADOS[i], p.substr(7)]] = q[i]
		"font":
			if v == "inherit":
				for k in ["font-size", "font-weight", "font-style", "font-family", "line-height"]: o[k] = "inherit"
				return
			o["font-weight"] = "400"
			o["font-style"] = "normal"
			var achou := false
			for x in separa(v, " "):
				if achou: break
				if x.contains("px"):
					var s := x.split("/")
					o["font-size"] = s[0]
					o["line-height"] = s[1] if s.size() > 1 else "normal"
					achou = true
				elif x.is_valid_int(): o["font-weight"] = x
		"flex":
			if v == "none": v = "0 0 auto"
			var l := separa(v, " ")
			o["flex-grow"] = l[0]
			o["flex-shrink"] = l[1] if l.size() > 1 else "1"
			o["flex-basis"] = l[2] if l.size() > 2 else "0px"
		"gap":
			var l := separa(v, " ")
			o["row-gap"] = l[0]
			o["column-gap"] = l[1] if l.size() > 1 else l[0]
		"place-items", "place-content":
			var l := separa(v, " ")
			var q := p.substr(6)
			o["align-" + q] = l[0]
			o["justify-" + q] = l[1] if l.size() > 1 else l[0]
		"overflow": o["overflow"] = v
		"background-image", "background-size", "background-position", "background-repeat": o[p] = v
		"background":
			for k in ["background-image", "background-size", "background-position"]: o.erase(k)
			o[p] = v
		_: o[p] = v

# Partes da direita para a esquerda: [combinador que liga à parte anterior, composto].
func seletor(s: String) -> Dictionary:
	var partes := []
	var esp := 0
	var pseudo := ""
	var i := 0
	var comb := ""
	var n := s.length()
	while i < n:
		var ch := s[i]
		if ch == " " or ch == ">" or ch == "+" or ch == "~":
			var c := " "
			while i < n and s[i] in " >+~":
				if s[i] != " ": c = s[i]
				i += 1
			comb = c
			continue
		var cp := {"tag": "", "id": "", "cl": [], "at": [], "ps": []}
		while i < n and not s[i] in " >+~":
			var c := s[i]
			if c == "#" or c == ".":
				var f := i + 1
				while f < n and not s[f] in " >+~#.[:": f += 1
				var nome := s.substr(i + 1, f - i - 1)
				if c == "#":
					cp.id = nome
					esp += 10000
				else:
					cp.cl.append(nome)
					esp += 100
				i = f
			elif c == "[":
				var f := s.find("]", i)
				var x := s.substr(i + 1, f - i - 1).split("=")
				cp.at.append([x[0], x[1].replace("\"", "").replace("'", "") if x.size() > 1 else null])
				esp += 100
				i = f + 1
			elif c == ":":
				var dois := i + 1 < n and s[i + 1] == ":"
				var f := i + (2 if dois else 1)
				var ini := f
				while f < n and not s[f] in " >+~#.[:(": f += 1
				var nome := s.substr(ini, f - ini)
				var arg = null
				if f < n and s[f] == "(":
					var p := 1
					var g := f + 1
					while p > 0:
						if s[g] == "(": p += 1
						elif s[g] == ")": p -= 1
						g += 1
					arg = s.substr(f + 1, g - f - 2)
					f = g
				i = f
				if nome == "before" or nome == "after": pseudo = nome
				elif dois: pseudo = "outro" # -webkit-…: não existe aqui
				else:
					if nome == "not" or nome == "has":
						var l := []
						for q in separa(arg, ","):
							var z := q.strip_edges()
							var x := seletor(z.trim_prefix(">").strip_edges())
							l.append(x.partes)
							esp += x.esp
						arg = l
					else: esp += 100
					cp.ps.append([nome, arg])
			elif c == "*": i += 1
			else:
				var f := i
				while f < n and not s[f] in " >+~#.[:": f += 1
				cp.tag = s.substr(i, f - i)
				esp += 1
				i = f
		partes.push_front([comb, cp])
		comb = " "
	return {"partes": partes, "esp": esp, "pseudo": pseudo}

static func casa(e: Elem, partes: Array, k := 0) -> bool:
	if not _um(e, partes[k][1]): return false
	if k + 1 >= partes.size(): return true
	match partes[k][0]:
		">": return e.pai != null and casa(e.pai, partes, k + 1)
		"+":
			var a := e.irmao(-1)
			return a != null and casa(a, partes, k + 1)
		"~":
			var a := e.irmao(-1)
			while a:
				if casa(a, partes, k + 1): return true
				a = a.irmao(-1)
			return false
		_:
			var p := e.pai
			while p:
				if casa(p, partes, k + 1): return true
				p = p.pai
			return false

static func _um(e: Elem, c: Dictionary) -> bool:
	if c.tag and c.tag != e.tag: return false
	if c.id and c.id != e.id: return false
	for x in c.cl: if not e.classes.has(x): return false
	for a in c.at:
		if not e.atr.has(a[0]) or a[1] != null and str(e.atr[a[0]]) != a[1]: return false
	for p in c.ps:
		match p[0]:
			"hover": if not e.sobre: return false
			"active": if not e.preso: return false
			"focus-visible", "focus": if not e.foco: return false
			"checked": if not e.marcado: return false
			"disabled": if not e.atr.has("disabled"): return false
			"enabled": if e.atr.has("disabled"): return false
			"empty": if e.filhos.any(func(f): return not f.pseudo): return false
			"root": if e.pai: return false
			"last-child": if e.irmao(1): return false
			"first-child": if e.irmao(-1): return false
			"nth-child":
				var i := 1
				var a := e.irmao(-1)
				while a:
					i += 1
					a = a.irmao(-1)
				if i != int(p[1]): return false
			"not": for s in p[1]: if casa(e, s): return false
			"has":
				var ok := false
				for s in p[1]: if _tem(e, s): ok = true
				if not ok: return false
			_: return false
	return true
static func _tem(e: Elem, s: Array) -> bool:
	for f in e.filhos: if not f.pseudo and (casa(f, s) or _tem(f, s)): return true
	return false

func limpar() -> void:
	_cache.clear()
	_casados.clear() # a largura da janela decide o @media

# As regras que valem para o elemento, da mais fraca para a mais forte: [regras, número]. O número é o mesmo quando a lista é a mesma.
# Elementos com a mesma etiqueta, classes, atributos e estado, sob pais iguais, casam com as mesmas regras: a conta é feita uma vez.
func casar(e: Elem, pseudo := "") -> Array:
	if pseudo == "":
		var eu := "%d>%s#%s.%s|%d" % [e.pai._sig if e.pai else 0, e.tag, e.id, ".".join(e.classes.keys()), int(e.sobre) | int(e.preso) << 1 | int(e.foco) << 2 | int(e.marcado) << 3]
		for a in e.atr: if _atributos.has(a): eu += "[%s=%s" % [a, e.atr[a]]
		if not _assina.has(eu): _assina[eu] = _assina.size() + 1
		e._sig = _assina[eu]
	var chaves := ["*", e.tag]
	if e.id: chaves.append("#" + e.id)
	for c in e.classes: chaves.append("." + c)
	var ch := str(e._sig) + pseudo
	var base: Array
	if _casados.has(ch): base = _casados[ch]
	else:
		var l := []
		for k in chaves:
			if por_chave.has(k):
				for r in por_chave[k]:
					if r.pseudo == pseudo and vw <= r.largo and casa(e, r.sel): l.append(r)
		l.sort_custom(_ordena)
		base = [l, ch]
		_casados[ch] = base
	var mais := []
	for k in chaves:
		if _relativas.has(k):
			for r in _relativas[k]:
				if r.pseudo == pseudo and vw <= r.largo and casa(e, r.sel): mais.append(r)
	if mais.is_empty(): return base
	var l: Array = base[0] + mais
	l.sort_custom(_ordena)
	return [l, ch + "+" + ",".join(mais.map(func(r): return str(r.n)))]
static func _ordena(a: Dictionary, b: Dictionary) -> bool: return a.esp < b.esp if a.esp != b.esp else a.ordem < b.ordem

# O estilo resolvido é dividido por todos os elementos que casam com as mesmas regras sob o mesmo pai: não escreva nele.
# Quem tem style="" (e tudo dentro dele) fica fora da divisão: a HUD troca --v a cada quadro e encheria a memória.
func resolve(casadas: Array, linha: Dictionary, pai: Dictionary) -> Dictionary:
	var l: Array = casadas[0]
	var puro: bool = (linha.is_empty() or pai.is_empty()) and pai.get("_puro", true) # o corpo tem style="" com as opções, e muda pouco: sem ele no cache, ninguém embaixo entra
	var ch := ""
	if puro:
		ch = "%d:%s" % [pai.get("_id", 0), casadas[1]] + (str(linha) if linha else "")
		if _cache.has(ch): return _cache[ch]
	var d := {}
	for r in l: d.merge(r.d, true)
	d.merge(linha, true)
	for r in l: if r.imp: d.merge(r.imp, true)
	var cs := _computa(d, pai)
	cs["_puro"] = puro
	if puro:
		_ids += 1
		cs["_id"] = _ids
		_cache[ch] = cs
	return cs

static var _ids := 0
static func _computa(d: Dictionary, pai: Dictionary) -> Dictionary:
	var v: Dictionary = pai.get("_v", {})
	var meu := false
	for k: String in d:
		if k.begins_with("--"):
			if not meu:
				v = v.duplicate()
				meu = true
			v[k] = d[k]
	if meu: # variável que cita variável
		for k in d: if k.begins_with("--") and str(v[k]).contains("var("): v[k] = com_var(str(v[k]), v, pai.get("_v", {}), k)
	var cs := {"_v": v}
	for k in HERDA: if pai.has(k): cs[k] = pai[k]
	var fs: float = pai.get("font-size", 16.0)
	if d.has("font-size"):
		var s := com_var(str(d["font-size"]), v)
		if s == "smaller": fs /= 1.2
		elif s != "inherit": fs = medida(s, fs, fs)
	cs["font-size"] = fs
	for k: String in d:
		if k.begins_with("--") or k == "font-size": continue
		var s := str(d[k])
		if s.contains("var("): s = com_var(s, v)
		if s == "inherit":
			if pai.has(k): cs[k] = pai[k]
			continue
		match k:
			"color": cs[k] = cor(s, pai.get("color", Color.BLACK))
			"font-weight": cs[k] = 700 if s == "bold" or s == "bolder" and int(pai.get(k, 400)) < 600 else 900 if s == "bolder" else 400 if s == "normal" else int(s)
			"letter-spacing": cs[k] = medida(s, 0, fs) if s != "normal" else 0.0
			"line-height": cs[k] = Vector2(float(s), 0) if s.is_valid_float() else Vector2(-1, 0) if s == "normal" else Vector2(0, medida(s, fs, fs))
			_: cs[k] = s
	return cs

static func com_var(s: String, v: Dictionary, antes = null, eu := "") -> String:
	var g := 0
	while g < 20:
		g += 1
		var i := s.find("var(")
		if i < 0: break
		var n := 1
		var f := i + 4
		while n > 0 and f < s.length():
			if s[f] == "(": n += 1
			elif s[f] == ")": n -= 1
			f += 1
		var p := separa(s.substr(i + 4, f - i - 5), ",")
		var nome := p[0].strip_edges()
		var r: String = str(antes.get(nome, "")) if eu == nome else str(v[nome]) if v.has(nome) else ",".join(p.slice(1))
		s = s.substr(0, i) + r + s.substr(f)
	return s

# ---------- medidas ----------
static var _arv := {}
# NAN quando é automática. base = 100%.
static func medida(s, base: float, fs := 15.0) -> float:
	if s == null: return NAN
	if s is float or s is int: return float(s)
	if not _arv.has(s): _arv[s] = _expr(s)
	return _val(_arv[s], base, fs)
static func _val(a, base: float, fs: float) -> float:
	if a == null: return NAN
	match a[0]:
		0:
			match a[2]:
				"px", "": return a[1]
				"%": return a[1] * base / 100.0
				"em": return a[1] * fs
				"rem": return a[1] * 15.0
				"ch": return a[1] * fs * .55176
				"vw": return a[1] * vw / 100.0
				"vh": return a[1] * vh / 100.0
				"vmin": return a[1] * minf(vw, vh) / 100.0
				"deg": return deg_to_rad(a[1])
			return a[1]
		1: return _val(a[1], base, fs) + _val(a[2], base, fs)
		2: return _val(a[1], base, fs) - _val(a[2], base, fs)
		3: return _val(a[1], base, fs) * _val(a[2], base, fs)
		4: return _val(a[1], base, fs) / _val(a[2], base, fs)
		5:
			var r := INF
			for x in a[1]: r = minf(r, _val(x, base, fs))
			return r
		6:
			var r := -INF
			for x in a[1]: r = maxf(r, _val(x, base, fs))
			return r
	return NAN
static func _expr(s: String):
	s = s.strip_edges()
	if s == "" or s in ["auto", "none", "normal", "fit-content", "max-content", "min-content"]: return null
	if s.begins_with("calc("): return _soma(s.substr(5, s.length() - 6))
	for f in [["min(", 5], ["max(", 6], ["clamp(", 7]]:
		if s.begins_with(f[0]) and _fecha(s, f[0].length()) == s.length():
			var l := Array(separa(s.substr(f[0].length(), s.length() - f[0].length() - 1), ",")).map(func(x): return _soma(x))
			return [f[1], l] if f[1] < 7 else [6, [l[0], [5, [l[1], l[2]]]]]
	if s.begins_with("(") and _fecha(s, 1) == s.length(): return _soma(s.substr(1, s.length() - 2))
	var m := RegEx.create_from_string("^([+-]?[\\d.]+)([a-z%]*)$").search(s)
	return [0, m.get_string(1).to_float(), m.get_string(2)] if m else null
static func _fecha(s: String, i: int) -> int:
	var n := 1
	while n > 0 and i < s.length():
		if s[i] == "(": n += 1
		elif s[i] == ")": n -= 1
		i += 1
	return i
static func _soma(s: String):
	s = s.strip_edges()
	var n := 0
	for i in range(s.length() - 1, 0, -1): # soma e subtração pedem espaço dos dois lados
		var c := s[i]
		if c == ")": n += 1
		elif c == "(": n -= 1
		elif n == 0 and c in "+-" and s[i - 1] == " " and i + 1 < s.length() and s[i + 1] == " ": return [1 if c == "+" else 2, _soma(s.substr(0, i)), _soma(s.substr(i + 1))]
	n = 0
	for i in range(s.length() - 1, 0, -1):
		var c := s[i]
		if c == ")": n += 1
		elif c == "(": n -= 1
		elif n == 0 and c in "*/": return [3 if c == "*" else 4, _soma(s.substr(0, i)), _soma(s.substr(i + 1))]
	return _expr(s)

# ---------- cores ----------
static var _cores := {}
static func cor(s: String, atual := Color.WHITE) -> Color:
	s = s.strip_edges()
	if s == "currentColor" or s == "inherit": return atual
	if _cores.has(s): return _cores[s]
	var c := Color.TRANSPARENT
	if s.begins_with("#"): c = Color.html(s)
	elif s.begins_with("rgb"):
		var l := s.substr(s.find("(") + 1).trim_suffix(")").replace(" ", "").split(",")
		c = Color(l[0].to_float() / 255, l[1].to_float() / 255, l[2].to_float() / 255, l[3].to_float() if l.size() > 3 else 1.0)
	elif s != "transparent" and s != "none": c = Color.from_string(s, Color.TRANSPARENT)
	_cores[s] = c
	return c
static func eh_cor(s: String) -> bool: return s.begins_with("#") or s.begins_with("rgb") or s in ["transparent", "currentColor", "white", "black"]
