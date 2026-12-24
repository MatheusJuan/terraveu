class_name Gente
# Porte de src/gente.js e src/armaduras.js: a aparência, a pose e o desenho do viajante e dos mercadores. As malhas são as do jogo (partes.mjs).
static var minha := {} # aparência do jogador local
static var EU := {"p": Vector3.ZERO, "v": Vector3.ZERO, "yaw": 0.0, "pit": 0.0}
static var _mats := {} # aparência em texto → materiais
static var M := {} # as juntas da última pessoa posada, no espaço dela
static var _enc := {"punho": Basis(Vector3(0, 1, 0), Vector3(0, 0, -1), Vector3(-1, 0, 0)), "frente": Basis(Vector3(1, 0, 0), Vector3(0, 0, -1), Vector3(0, 1, 0)), "bico": Basis(Vector3(0, -1, 0), Vector3(0, 0, -1), Vector3(1, 0, 0))}

static func hex(h: String) -> Vector3: return Vector3(h.substr(1, 2).hex_to_int(), h.substr(3, 2).hex_to_int(), h.substr(5, 2).hex_to_int()) / 255.0
static func quad(h: String) -> Vector3: return hex(h) * hex(h)
static func v3(a) -> Vector3: return a if a is Vector3 else Vector3(a[0], a[1], a[2])

# Única porta de entrada do que vem do perfil: devolve sempre um objeto novo e completo, e nunca lança erro.
static func aparenciaValida(dados = null) -> Dictionary:
	Partes.carregar()
	var d: Dictionary = dados if dados is Dictionary else {}
	var r := {}
	for k in Partes.info.APARENCIA:
		var v = d.get(k)
		var bom: bool = v is String and (Partes.info.CORTES.has(v) if k == "corte" else v.length() == 7 and v[0] == "#" and v.substr(1).is_valid_hex_number() and not v[1] in "+-")
		r[k] = v if bom else Partes.info.APARENCIA[k]
	return r
static func usarAparencia(dados = null) -> void: minha = aparenciaValida(dados)
static func materiais(a: Dictionary) -> Array:
	var chave := ""
	for k in Partes.info.PAPEIS: chave += a[k]
	if not _mats.has(chave):
		var cores := {}
		for k in Partes.info.PAPEIS: cores[k] = quad(a[k])
		if _mats.size() > 24: _mats.clear() # quem arrasta o seletor de cor passa por centenas delas
		_mats[chave] = Partes.materiais(cores)
	return _mats[chave]
static func parteDe(junta: String, a: Dictionary) -> String:
	if junta.begins_with("cabelo"): return "gente/%s/%s" % [junta, a.corte]
	return "gente/" + Partes.info.JUNTAS[junta]

# ---------- contas ----------
static func suave(a: float, b: float, x: float) -> float:
	x = clampf((x - a) / (b - a), 0, 1)
	return x * x * (3 - 2 * x)
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
static func piscar(t: float, s: float) -> float:
	var q := fmod(t * .29 + s * .37, 1)
	return .1 + absf(q / .0175 - 1) * .9 if q < .035 else 1.0
static func tique(t: float, s: float, per: float, semente := 71) -> float:
	var q := t / per + s * 3.7
	var i := floori(q)
	var a := floori(s * 97)
	return lerpf(Blocos.acaso(semente, i - 1, a) * 2 - 1, Blocos.acaso(semente, i, a) * 2 - 1, suave(0, .16, q - i))
static func tresTempos(p: float, a: float, b: float) -> float:
	if p <= 0 or p >= 1: return 0.0
	if p < .25: return a * suave(0, .25, p)
	return lerpf(a, b, pow((p - .25) / .3, 1.6)) if p < .55 else b * (1 - suave(.55, 1, p))
static func dobrar(hy: float, hz: float, ay: float, az: float, l1: float, l2: float, joelho: float) -> Array:
	var f := hz - az
	var d := hy - ay
	var L := clampf(sqrt(f * f + d * d), absf(l1 - l2) + .003, l1 + l2 - .003)
	var th := atan2(f, d)
	var a := th + joelho * acos(clampf((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
	return [a, atan2(sin(th) * L - sin(a) * l1, cos(th) * L - cos(a) * l1)]
static func passo(fase: float, apoio: float, S: float) -> Dictionary:
	var p := fase - floorf(fase)
	if p < apoio: return {"z": S * (p / apoio - .5), "y": 0.0, "k": p / apoio, "chao": true}
	var k := (p - apoio) / (1 - apoio)
	return {"z": S * (.5 - suave(0, 1, k)), "y": sin(k * PI), "k": k, "chao": false}
static func por(nome: String, pai, x: float, y: float, z: float, rx: float, ry: float, rz: float, e := Vector3.ONE) -> void:
	var m := Mat.monta(x, y, z, rx, ry, rz, e.x, e.y, e.z)
	M[nome] = M[pai] * m if pai != null else m
static func _leva(b: Array, l: int, o: float, a: float, c: float, r: float, x: float) -> void:
	b[0] = lerpf(b[0], o, x)
	b[1] = lerpf(b[1], l * a, x)
	b[2] = lerpf(b[2], c, x)
	b[3] = lerpf(b[3], r, x)
static func _mexe(a: Array, x: float, y: float, z: float, r: float, k: float) -> void:
	a[0] = lerpf(a[0], x, k)
	a[1] = lerpf(a[1], y, k)
	a[2] = lerpf(a[2], z, k)
	a[3] = lerpf(a[3], r, k)

static func seguraDe(k: String) -> Dictionary:
	Partes.carregar()
	return Partes.info.segura[k]
static func PENDURA(k) -> bool: return seguraDe(k).j == "alca"
static func COM_CABO(k) -> bool: return k != "multi" and seguraDe(k).j in ["punho", "frente", "bico"]
static func DE_FRENTE(k) -> bool: return seguraDe(k).j in ["frente", "bico"]
static func verdade(v) -> bool: return true if v else false

# ---------- movimento ----------
# Transições de cada pessoa: giro do corpo, passo e misturas de pose. Ficam em m._e e não vão para o salvamento.
static func estadoPessoa(m: Dictionary, dt: float) -> Dictionary:
	if not m.has("_e"): m._e = {"p": m.p, "giro": float(m.yaw), "v": 0.0, "ux": 0.0, "uz": -1.0, "fase": 0.0, "passada": 0.0, "ag": 0.0, "ar": 0.0, "ch": 0.0, "ba": 0.0, "co": 0.0, "mi": 0.0, "na": 0.0, "po": 0.0, "jt": 0.0, "cai": 0.0, "s": float(m.get("semente", 0))}
	var e: Dictionary = m._e
	var k := func(v: float) -> float: return 1 - exp(-maxf(0, dt) * v)
	var d := Vector2(m.p.x - e.p.x, m.p.z - e.p.z).length()
	var v := Vector2(m.v.x, m.v.z).length()
	var anda := v > .5
	e.p = m.p
	var barco := verdade(m.get("barco"))
	var rel := voltas(atan2(-m.v.x, -m.v.z) - m.yaw) if anda else 0.0
	if absf(rel) > 1.7: rel = voltas(rel - PI)
	var folga := voltas(e.giro - m.yaw)
	var alvo: float = m.yaw if m.get("golpe", 0) > 0 or m.get("comendo") or barco or m.get("item") == "multi" else m.yaw + rel * .8 if anda else m.yaw + clampf(folga, -.8, .8)
	e.giro += voltas(alvo - e.giro) * k.call(11)
	if anda:
		var c := cos(e.giro)
		var s := sin(e.giro)
		e.ux += ((m.v.x * c - m.v.z * s) / v - e.ux) * k.call(14)
		e.uz += ((m.v.x * s + m.v.z * c) / v - e.uz) * k.call(14)
	var chao: bool = verdade(m.get("chao")) or barco
	var nada := verdade(m.get("nada"))
	var voa := verdade(m.get("voa"))
	e.v += ((v if chao and not barco else 0.0) - e.v) * k.call(12)
	e.passada = e.v / (1.6 + e.v * .28)
	if chao and d < 1.5 and e.passada > .05: e.fase = fmod(e.fase + d / e.passada, 1)
	if chao and e.ar > .5: e.po = minf(1, .35 + maxf(0, -e.cai) * .06)
	e.cai = 0.0 if chao else m.v.y
	for q in [["po", 0, 7], ["ag", 1 if m.get("agacha") and not barco and not nada else 0, 12], ["ar", 0 if chao or nada or voa else 1, 18 if chao else 10], ["ch", 1 if m.get("corre") and anda else 0, 6], ["ba", 1 if barco else 0, 9], ["co", 1 if m.get("comendo") else 0, 9], ["mi", 1 if m.get("item") == "multi" else 0, 9], ["na", 1 if nada and not chao else 0, 6], ["jt", 1 if m.get("jato") or voa and not chao else 0, 7]]:
		e[q[0]] += (q[1] - e[q[0]]) * k.call(q[2])
	return e

# Preenche M e devolve as juntas escondidas neste quadro. Ossos: coxa .26, canela .25, tornozelo a .1 do chão; braço .2, antebraço .195.
static func posePessoa(e: Dictionary, m: Dictionary, t: float) -> Dictionary:
	var ag: float = e.ag; var ar: float = e.ar; var ch: float = e.ch; var ba: float = e.ba; var co: float = e.co; var mi: float = e.mi; var na: float = e.na; var jt: float = e.jt; var po: float = e.po; var s: float = e.s
	var veste = m.get("veste")
	var folgaO := .03 if veste and veste[1] else 0.0
	var folgaP := .012 if veste and veste[2] else 0.0
	var tiro := float(m.get("tiro", 0))
	var anda := suave(.2, 1.6, e.v) * (1 - ar) * (1 - ba)
	var ph: float = e.fase
	var onda := sin(TAU * ph)
	var passos := cos(TAU * ph * 2)
	var folego := sin(t * 1.8 + s)
	var quieto := (1 - anda) * (1 - ar) * (1 - ba) * (1 - ag)
	var peso := quieto * sin(t * .42 + s)
	var sobe := suave(-1, 4, m.v.y)
	var frente: float = -e.uz
	var golpe := float(m.get("golpe", 0))
	var p := 1 - golpe if golpe > 0 else 0.0
	var item = m.get("item")
	var ferr = Dados.ler("itens")[item].get("ferr") if item else null
	var tipo: String = ferr if ferr else "multi" if item == "multi" else "mao"
	var pit := float(m.pit)
	var vh := Vector2(m.v.x, m.v.z).length()
	var olhaY := clampf(voltas(m.yaw - e.giro), -1.05, 1.05)
	var alto := .605 - ag * .19 - po * .1 - ch * .015 - anda * .012 + anda * lerpf(.02, .045, ch) * -passos + folego * .003 - ba * .3 + ar * .015
	por("quadril", null, peso * .022, alto, ag * .06 + ba * .05, -.03 * anda * frente - ch * .1 - ag * .18 + na * -1.15 - jt * .12 * frente * suave(1, 6, vh), onda * .1 * anda * frente, peso * -.03 + onda * .03 * anda)
	var tr := -(.05 * anda * frente + ch * .13 + ag * .4 + po * .3 - ba * .04) + tresTempos(p, .16, -.5 if tipo == "pa" else -.34) + ar * (sobe * .06 - (1 - sobe) * .1) + folego * .008
	var gira := -onda * .22 * anda * frente + tresTempos(p, -.75 if tipo == "esp" else -.28, .7 if tipo == "esp" else .3) + mi * -.16
	por("tronco", "quadril", 0, .065, 0, tr, gira, peso * .035 - onda * .02 * anda, Vector3(1, 1 + folego * .004, 1 + folego * .012))
	var mastiga := co * sin(t * 20) * .05
	var olhaP := clampf(pit * .72, -.62, .5)
	var giroC := olhaP - tr * .75 + ag * .12 + ch * .16 + na * .85
	var tomba := minf(1.1, absf(giroC) / .62)
	por("cabeca", "tronco", 0, .53 + .068 * tomba, -.075 * tomba, giroC + mastiga + folego * .01, olhaY - gira * .85 - (0.0 if na else onda * .02 * anda), -peso * .02 + (0.0 if na else onda * .025 * anda))
	por("olhos", "cabeca", 0, .235, 0, 0, 0, 0, Vector3(1, piscar(t, s), 1))
	# O cabelo solto na nuca acompanha as costas quando a cabeça levanta, para não entrar na mochila.
	M.cabelo = M.cabeca
	M.cabeloBaixo = M.cabeca * Mat.monta(0, .1, .12, -maxf(0, giroC)) * Mat.monta(0, -.1, -.12)
	for q0 in [[1, "D", 0.0], [-1, "E", .5]]:
		var l: int = q0[0]
		var L: String = q0[1]
		var apoio := lerpf(.46, .34, ch)
		var q := passo(ph + q0[2], apoio, e.passada * apoio)
		var sai := suave(.6, 1, q.k) if q.chao else 1 - suave(0, .4, q.k)
		var chega := 1 - suave(0, .15, q.k) if q.chao else suave(.62, 1, q.k)
		var H: Vector3 = M.quadril * Vector3(l * .125, -.01, 0)
		var a := [l * (.127 + folgaP + quieto * .008) - e.ux * q.z * anda, .1 + q.y * lerpf(.09, .16, ch) * anda, -e.uz * q.z * anda + quieto * l * -.02 + ag * (-.1 if l > 0 else .12) * (1 - anda), anda * frente * (-.6 * sai + .25 * chega) - ag * (0.0 if l > 0 else .5) * (1 - anda)]
		_mexe(a, l * .13, H.y - (lerpf(.42, .3, sobe) if l > 0 else .46), H.z + (lerpf(-.09, -.21, sobe) if l > 0 else lerpf(.11, .14, sobe)), -.15 if l > 0 else -.6, ar)
		_mexe(a, l * .135, H.y - .45, H.z + .11 + l * .04 + sin(t * 2.3 + l) * .02, -.7, jt * maxf(ar, 1 if m.get("voa") else 0))
		_mexe(a, l * .125, H.y - .12, H.z - .37, .35, ba)
		_mexe(a, l * .12, H.y + .02 + sin(t * 9 + l) * .07, H.z + .48, -1.2, na)
		var ay: float = a[1]
		var az: float = a[2]
		var pe: float = a[3]
		if m.get("chao"): ay = maxf(ay, .1)
		# Na ponta dos pés o tornozelo sobe e avança, para a sola não entrar no chão.
		if pe < 0:
			ay += sin(-pe) * .175
			az -= (1 - cos(pe)) * .17
		else: ay += sin(pe) * .115
		var ax: float = a[0]
		var lado := atan2(ax - H.x, maxf(.05, H.y - ay))
		var reto := sqrt((ax - H.x) ** 2 + (H.y - ay) ** 2) * (1 if H.y >= ay else -1)
		var dd := dobrar(reto, H.z, 0, az, .26, .25, 1)
		por("vira" + L, null, H.x, H.y, H.z, 0, 0, lado)
		por("coxa" + L, "vira" + L, 0, 0, 0, dd[0], 0, 0)
		por("canela" + L, "coxa" + L, 0, -.26, 0, dd[1] - dd[0], 0, 0)
		por("bota" + L, "canela" + L, 0, -.25, 0, pe - dd[1], 0, -lado)
		# Braços: ao contrário das pernas, cotovelo mais fechado na corrida.
		var direito := l > 0
		var k = item if direito else m.get("esq")
		var segura := 1 if k else 0
		var balanca := onda * (-1 if direito else 1) * frente * anda
		var b := [balanca * lerpf(.5, .85, ch) * (.55 if segura else 1.0) + folego * .02 + ag * .3 - ch * .1, l * (.12 + folgaO * 2.2 + folego * .012 + ag * .1), .2 + .25 * anda + ch * .95 + maxf(0, balanca) * .35 + ag * .3, 0.0]
		var pulso := 0.0
		if segura and k != "multi":
			if COM_CABO(k): _leva(b, l, b[0] + .3, .3, .85 + balanca * .15, l * (-.25 if DE_FRENTE(k) else -.95), 1)
			elif PENDURA(k): _leva(b, l, b[0] * .7 + .3, .16, .7, 0, 1)
			else: _leva(b, l, .42 + balanca * .15, .06, 1.25, l * -1.35, 1)
		_leva(b, l, lerpf(.9, 2.5, sobe) * (.8 if direito else 1.0) - .2, .55, .55, 0, ar * (1 - jt) * (.35 if segura else .9))
		_leva(b, l, -.25, .42, .45, 0, jt * maxf(ar, 1 if m.get("voa") else 0) * (.4 if segura else 1.0))
		_leva(b, l, .72 + sin(t * 2.6) * .32 * suave(.3, 1.5, vh), .12, .75 - sin(t * 2.6) * .3 * suave(.3, 1.5, vh), 0, ba)
		_leva(b, l, 2.6 + sin(t * 3.2 + (0.0 if direito else PI)) * 1.1, .35, .4, 0, na)
		if direito:
			_leva(b, l, 1.55, -.36 if folgaO else -.29, .9, -.7, co)
			_leva(b, l, 1.42 + pit * .9 - tr, -.1, .16, 0, mi)
			if mi > .5: b[2] += tresTempos(p, .25, 0) + (golpe * .35 if golpe > 0 else 0.0)
			var g = null # quanto o golpe soma a ombro, abertura, cotovelo, pulso e giro: [arma, desce] de cada um
			if p:
				if tipo == "esp": g = [[.75, .55], [.9, -.75], [.35, -.75], [0, 0], [0, 0]]
				elif tipo == "pa": g = [[-.35, .75], [0, 0], [.55, -.7], [0, 0], [0, 0]]
				elif item == "regador": g = [[.1, .5], [0, 0], [0, .15], [.1, -.95], [0, 0]]
				elif item == "vara": g = [[.5, .5], [0, 0], [.5, -.3], [.5, -.7], [0, 0]]
				elif tipo == "mao": g = [[.3, 1.5], [0, 0], [.8, -.15], [0, 0], [0, -.3]]
				elif tipo != "multi": g = [[1.95, .95], [0, 0], [.55, -.55], [.35, -.55], [-.1, .35]]
			if g:
				b[0] += tresTempos(p, g[0][0], g[0][1])
				b[1] += tresTempos(p, g[1][0], g[1][1])
				b[2] += tresTempos(p, g[2][0], g[2][1])
				pulso += tresTempos(p, g[3][0], g[3][1])
				b[3] += tresTempos(p, g[4][0], g[4][1])
		elif p and tipo != "multi": b[0] += tresTempos(p, -.15, .35) * (-1 if tipo == "esp" else 1)
		if tiro: _leva(b, l, 1.42 + pit * .9 - tr if direito else 1.25 + pit * .7 - tr, -.12 if direito else -.5, .16 if direito else 1.5, 0, suave(0, .25, tiro))
		por("braco" + L, "tronco", l * (.335 + folgaO), .4, .0, b[0], 0, b[1])
		por("ante" + L, "braco" + L, 0, -.2, 0, b[2], 0, 0)
		por("mao" + L, "ante" + L, 0, -.195, 0, pulso, b[3], 0)
		M["aberta" + L] = M["mao" + L]
	# Punho fechado é o normal; a mão só abre para levar algo na palma e para mexer nas coisas.
	var abre := func(k) -> bool: return k and k != "multi" and not COM_CABO(k) and not PENDURA(k)
	var elmo = veste[0].k if veste and veste[0] else null
	var fora := {"cabelo": elmo != null and elmo != "coroa_veu", "botaD": verdade(veste and veste[2]), "botaE": verdade(veste and veste[2])}
	fora["maoD" if abre.call(item) or not item and p > 0 else "abertaD"] = true
	fora["maoE" if abre.call(m.get("esq")) else "abertaE"] = true
	return fora

# Matriz do item na mão, já no mundo.
static func itemNaMao(k: String, lado: int, base: Transform3D) -> Transform3D:
	var mao: Transform3D = M["mao" + ("D" if lado > 0 else "E")]
	var q := seguraDe(k)
	var m: Transform3D
	var P: Array = Partes.info.PALMA
	if _enc.has(q.j): m = mao * Transform3D(_enc[q.j], Vector3(P[0] * lado, P[1], P[2]))
	else:
		var it: Dictionary = Dados.ler("itens")[k]
		var onde := mao * (Vector3(0, -.09, 0) if q.j == "alca" else Vector3(-.062 * lado, -.08, 0))
		m = Mat.monta(onde.x, onde.y, onde.z, 0, 1.35 if q.j == "alca" else PI if it.get("bloco") and Dados.ler("blocos")[it.bloco].get("vira") else -.3 * lado)
	var pega := v3(q.pega)
	return base * m * Mat.monta(0, 0, 0, 0, 0, 0, q.e3, q.e3, q.e3) * Transform3D(Basis(), -pega)

# m: { p, v, yaw, pit, chao, agacha, corre, jato, voa, nada, barco, golpe, comendo, tiro, linha, item, esq, veste, semente }. O mesmo objeto a cada quadro.
static func desenharPessoa(m: Dictionary, a: Dictionary, t: float, dt: float, luz: Vector3) -> Dictionary:
	var e := estadoPessoa(m, dt)
	var fora := posePessoa(e, m, t)
	var base := Mat.monta(m.p.x, m.p.y, m.p.z, 0, e.giro)
	var mats := materiais(a)
	for j in Partes.info.JUNTAS:
		if not fora.get(j): Partes.por(parteDe(j, a), base * M[j], luz, Partes.NO_MUNDO, null, mats)
	if m.get("veste"): desenharArmadura(m.veste, base, luz)
	if m.get("jato"):
		for x in [-.11, .11]:
			var h := .24 + sin(t * 43 + x * 40) * .06
			for q in [[.05 - h / 2, h, .12, Vector3(3.2, 1.6, .3), 1.4], [.02 - h, h * 1.2, .085, Vector3(2.6, .6, .08), 1.2]]:
				Partes.peca(base * M.tronco * Mat.monta(x, q[0], .335, 0, 0, 0, q[2], q[1], q[2]), q[3], luz, {"redondo": .95, "brilho": q[4]})
	if m.get("item"):
		var mi := itemNaMao(m.item, 1, base)
		Corpo_.pecaItem(m.item, mi, luz, false, m.get("linha") if m.item == "vara" else base * (M.maoE * Vector3(0, -.09, 0)) if m.get("tiro") else null)
	if m.get("esq"): Corpo_.pecaItem(m.esq, itemNaMao(m.esq, -1, base), luz)
	return e

# Do Mk II em diante a peça ganha luzes na cor do nível, a mesma da multiferramenta.
static func desenharArmadura(veste: Array, base: Transform3D, luz: Vector3) -> void:
	for i in veste.size():
		var s = veste[i]
		if not s: continue
		for j in Partes.info.JUNTAS: Partes.por("armadura/%s/%s" % [Partes.info.base[s.k], j], base * M[j], luz)
		if s.get("mk", 0) and s.mk > 1 and s.k != "coroa_veu":
			for q in Partes.info.LUZ_MK[i]: Partes.peca(base * M[q[0]] * Mat.monta(q[1], q[2], q[3], 0, 0, 0, q[4], q[5], q[6]), v3(Partes.info.COR_MK[s.mk]), luz, {"redondo": .3, "brilho": 1.1})

# ---------- mercadores ----------
# Braço que alcança um ponto: o cotovelo sai para o lado de "polo". Tudo no espaço da pessoa.
static func alcancar(L: String, ombro: Vector3, alvo: Vector3, polo: Vector3, polegar: Vector3) -> void:
	const A := .2
	const B := .195
	var S: Vector3 = M.tronco * ombro
	var d := alvo - S
	var n := clampf(d.length(), .06, A + B - .004)
	var u := d.normalized()
	var a := (A * A - B * B + n * n) / (2 * n)
	var q := (polo - u * u.dot(polo)).normalized()
	var E := S + u * a + q * sqrt(maxf(0, A * A - a * a))
	_osso("braco" + L, S, E, Vector3(0, 0, -1))
	_osso("ante" + L, E, S + u * n, polegar)
	por("mao" + L, "ante" + L, 0, -B, 0, 0, 0, 0)
static func _osso(nome: String, de: Vector3, para: Vector3, frente: Vector3) -> void:
	var Y := (de - para).normalized()
	var Z := -(frente - Y * Y.dot(frente)).normalized()
	M[nome] = Transform3D(Basis(Y.cross(Z), Y, Z), de)
# m: { tipo, falando, semente }. Só visual: não decide nada da conversa nem da troca.
static func desenharMercador(m: Dictionary, lugar: Vector3, giro: float, t: float, luz: Vector3) -> void:
	var dt := clampf(t - m.get("t0", t), 0, .1)
	m.t0 = t
	if not m.has("giro"): m.giro = giro
	if not m.has("fala"): m.fala = 0.0
	var falta := voltas(giro - m.giro)
	m.giro += falta * (1 - exp(-dt * 4))
	m.fala += ((1 if m.get("falando") else 0) - m.fala) * (1 - exp(-dt * 8))
	var s: float = m.semente
	var f: float = m.fala
	var faz: bool = m.tipo == "fazendeiro"
	var folego := sin(t * 1.6 + s)
	var peso := sin(t * .4 + s)
	var gesto := sin(t * 2.4 + s)
	var silaba := f * maxf(0, sin(t * 17) * .6 + sin(t * 11.3) * .5)
	var olha := clampf(falta, -.7, .7) + (1 - f) * tique(t, s, 3.8) * .2
	var limpa := (1 - f) * suave(-.1, .35, sin(t * .5 + s)) if faz else 0.0
	por("pernas", null, 0, 0, 0, 0, 0, 0)
	por("tronco", null, peso * .012, .635 + folego * .005, 0, -.02 - (0.0 if faz else .06) + f * gesto * .025, peso * .05 + falta * .2, peso * -.025, Vector3(1, 1 + folego * .006, 1 + folego * .012))
	por("cabeca", "tronco", 0, .515, 0, (0.0 if faz else .05) + folego * .014 + f * sin(t * 3.1) * .06 - limpa * .3, olha + f * sin(t * 1.3) * .1, f * sin(t * 1.9) * .07 + (1 - f) * peso * .03)
	por("olhos", "cabeca", 0, .235, 0, 0, 0, 0, Vector3(1, piscar(t, s), 1))
	por("boca", "cabeca", 0, .062, 0, 0, 0, 0, Vector3(1, .35 + silaba * 1.6, 1))
	if faz: # esfrega as mãos para tirar a terra; falando, abre os braços
		var esf := sin(t * 8) * .03 * limpa
		for q in [[1, "D"], [-1, "E"]]:
			var l: int = q[0]
			var A := Vector3(l * .39, .632, -.02).lerp(Vector3(l * .125, .86 + l * esf, -.25), limpa).lerp(Vector3(l * (.4 + gesto * .04 * l), .9 + sin(t * 2.4 + (0.0 if l > 0 else 1.7)) * .09, -.22), f * (1.0 if l > 0 else .8))
			alcancar(q[1], Vector3(l * .345, .385, 0), A, Vector3(l * .35, -.3, lerpf(1, .3, limpa)), Vector3(lerpf(0, l * .9, f), lerpf(.05, .8, limpa), -1))
	else: # as duas mãos no cabo da picareta; falando, a direita gesticula
		por("apoio", null, 0, 0, -.3, .03, .45, peso * .012)
		var solta := f * suave(-.3, .5, sin(t * .9 + s))
		alcancar("E", Vector3(-.345, .385, 0), Vector3(-.1, .855 + folego * .004, -.22), Vector3(-.9, -.5, .3), Vector3(.6, .8, -.3))
		alcancar("D", Vector3(.345, .385, 0), Vector3(lerpf(.1, .4, solta), lerpf(.9, .98 + gesto * .06, solta), lerpf(-.2, -.24, solta)), Vector3(.9, -.6, .3), Vector3(lerpf(-.6, .1, solta), .8, -.4))
	var base := Mat.monta(lugar.x, lugar.y, lugar.z, 0, m.giro, 0, 1.07, 1.07, 1.07) # a altura dos originais, para aparecerem por cima do balcão
	for j in Partes.info.JUNTAS_POSTO[m.tipo]:
		if j != "boca" or f >= .05: Partes.por("posto/%s/%s" % [m.tipo, Partes.info.JUNTAS_POSTO[m.tipo][j]], base * M[j], luz)
