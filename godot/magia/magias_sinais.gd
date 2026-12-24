class_name MagiasSinais
# Porte de src/frentes/45-magias-a-sinais.js: conta pura, sem mundo nem tela. Use tudo pela classe Magias.
# Ponto, direção e cor são Vector3; giro é Quaternion. As opções de MG_anel, MG_fio e MG_grao são um Dictionary com os nomes do original: { larg = .4, cor = ... }.
const MG_SEG := 64
const MG_PASSOS := 24
const MG_VOLTA := TAU

static func trava(x: float, a := 0.0, b := 1.0) -> float: return minf(b, maxf(a, x))
static func suave(a: float, b: float, x: float) -> float:
	x = trava((x - a) / (b - a))
	return x * x * (3 - 2 * x)
static func mistura(a: float, b: float, t: float) -> float: return a + (b - a) * t
static func voltas(a: float) -> float: return atan2(sin(a), cos(a))
static func mescla(a: Vector3, b: Vector3, t: float) -> Vector3: return a + (b - a) * t
static func hip(x: float, y: float, z := 0.0) -> float: return sqrt(x * x + y * y + z * z) # Math.hypot em 64 bits: Vector3.length() tem 32
# Dictionary se compara por conteúdo no Godot. Onde o original pergunta "é este objeto?", use estes.
static func tem(l: Array, x) -> bool:
	for o in l:
		if is_same(o, x): return true
	return false
static func sem(l: Array, x) -> Array:
	var r := []
	for o in l:
		if not is_same(o, x): r.append(o)
	return r

static func MG_h(a: float, b := 0.0) -> float:
	var s := sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453
	return s - floorf(s)

# ---------- os doze sinais ----------
# Um véu rasgado e costurado: 3 miolos × 4 cascas. Nada aqui é letra.
const MG_SINAIS := 12
const MG_TRACO := .085
static func MG_sinal(i: int) -> Dictionary:
	var tracos := []
	var pontos := []
	var g := i * .62 + .3
	var vira: float = [0.0, 1.57, .6, -.6][i % 4]
	var C := cos(vira)
	var S := sin(vira)
	var linha := func(l: Array) -> void:
		for k in range(1, l.size()): tracos.append([l[k - 1][0], l[k - 1][1], l[k][0], l[k][1]])
	var polar := func(a: float, r: float) -> Array: return [cos(a) * r, sin(a) * r]
	var miolo := func(l: Array) -> void: linha.call(l.map(func(q): return [q[0] * C - q[1] * S, q[0] * S + q[1] * C]))
	var ponto := func(a: float, r: float, s: float) -> void: pontos.append(polar.call(a, r) + [s])
	var arco := func(a: float, abre: float) -> void: # facetado, como o resto do jogo
		var n := maxi(2, floori(abre / .42 + .5))
		var l := []
		for k in n + 1: l.append(polar.call(a - abre / 2 + abre * k / n, .94))
		linha.call(l)
	if i % 3 == 0:
		miolo.call([[-.44, 0.0], [0.0, .6], [.44, 0.0], [.3, -.19]])
		miolo.call([[.13, -.42], [0.0, -.6], [-.44, 0.0]])
		pontos.append([0.0, 0.0, .15])
	elif i % 3 == 1:
		miolo.call([[-.04, .68], [-.2, .3], [-.11, 0.0], [-.23, -.3], [-.05, -.62]])
		miolo.call([[.05, .56], [.21, .22], [.13, -.06], [.24, -.34], [.04, -.7]])
		for q in [[-.34, .26], [.35, .18], [-.38, -.28], [.38, -.36]]: miolo.call([[q[0] - .1, q[1] + .03], [q[0] + .1, q[1] - .03]])
	else:
		miolo.call([[-.5, .1], [-.12, .6], [.3, .1], [-.5, .1]])
		miolo.call([[-.3, -.12], [.5, -.12], [.12, -.62], [-.3, -.12]])
	match i % 4:
		0:
			arco.call(g, 1.3)
			arco.call(g + PI, 1.3)
		1:
			for k in 3:
				arco.call(g + k * MG_VOLTA / 3, .9)
				ponto.call(g + (k + .5) * MG_VOLTA / 3, .92, .13)
		2:
			arco.call(g, 3.5)
			ponto.call(g + PI, .92, .17)
		3:
			for k in 4:
				var a := g + k * PI / 2
				linha.call([polar.call(a, .78), polar.call(a + .12, 1.08)])
				if k % 2: ponto.call(a + PI / 4, .88, .1)
	return {"tracos": tracos, "pontos": pontos}

# Distância até o sinal, em unidades dele. Negativa é dentro do traço.
static func MG_distSinal(s: Dictionary, x: float, y: float) -> float:
	var d := 9.0
	for q in s.tracos:
		var a: float = q[0]
		var b: float = q[1]
		var u: float = q[2] - a
		var v: float = q[3] - b
		var k := clampf(((x - a) * u + (y - b) * v) / (u * u + v * v), 0.0, 1.0)
		var e := x - a - u * k
		var f := y - b - v * k
		d = minf(d, sqrt(e * e + f * f) - MG_TRACO)
	for q in s.pontos: d = minf(d, (absf(x - q[0]) + absf(y - q[1]) - q[2]) * .7071)
	return d

# Os doze num quadro só, 4 × 3 células de 64 pontos, guardando a distância: o traço fica nítido de perto e de longe.
const MG_CEL := 64
const MG_LADO := 1.3
const MG_FAIXA := .4
static func MG_atlas() -> PackedByteArray:
	var L := MG_CEL * 4
	var d := PackedByteArray()
	d.resize(L * MG_CEL * 3)
	for i in MG_SINAIS:
		var s := MG_sinal(i)
		var X := i % 4 * MG_CEL
		var Y := (i >> 2) * MG_CEL
		for y in MG_CEL:
			for x in MG_CEL: d[(Y + y) * L + X + x] = int(trava(.5 - MG_distSinal(s, ((x + .5) / MG_CEL * 2 - 1) * MG_LADO, ((y + .5) / MG_CEL * 2 - 1) * MG_LADO) / (2 * MG_FAIXA)) * 255)
	return d

# ---------- malhas ----------
# Vértice: (passo ao longo, ponta do passo, lado). uv.x guarda a parte × 10: 0 linha de dentro, 1 linha de fora, 2 faixa dos sinais, 3 fio, 4 grão.
static func MG_malha(partes: Array, passos: int) -> Array:
	var p := PackedVector3Array()
	var n := PackedVector3Array()
	var uv := PackedVector2Array()
	var idx := PackedInt32Array()
	for q in partes:
		for i in passos:
			var o := p.size()
			for c in [[0, -1], [0, 1], [1, -1], [1, 1]]:
				p.append(Vector3(i, c[0], c[1]))
				n.append(Vector3(0, 0, 1))
				uv.append(Vector2(q * 10, 0))
			idx.append_array([o, o + 1, o + 2, o + 2, o + 1, o + 3])
	return _malha(p, n, uv, idx)
# O grão é um octaedro: partícula quando pequeno, fragmento de cristal quando esticado. uv traz o canto do triângulo, para acender a aresta.
static func MG_malhaGrao() -> Array:
	var p := PackedVector3Array()
	var n := PackedVector3Array()
	var uv := PackedVector2Array()
	var idx := PackedInt32Array()
	var r := 1 / sqrt(3.0)
	for sx in [1, -1]:
		for sy in [1, -1]:
			for sz in [1, -1]:
				for k in 3:
					idx.append(p.size())
					p.append([Vector3(sx, 0, 0), Vector3(0, sy, 0), Vector3(0, 0, sz)][k])
					n.append(Vector3(sx, sy, sz) * r)
					uv.append(Vector2(40 + int(k == 0), int(k == 1)))
	return _malha(p, n, uv, idx)
static func _malha(p, n, uv, idx) -> Array:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_NORMAL] = n
	a[Mesh.ARRAY_TEX_UV] = uv
	a[Mesh.ARRAY_INDEX] = idx
	return a

# ---------- traço ----------
# Tudo é escrito de novo a cada quadro nestas listas; magias_desenho.gd desenha. Passou do teto, o que sobra não aparece.
# Uma lista só, na ordem anel, fio e grão: cada um começa na linha MG_INICIO. São 28 números por instância, os mesmos do original.
const MG_N := 28
const MG_TETO := {"anel": 96, "fio": 420, "grao": 720}
const MG_INICIO := {"anel": 0, "fio": 96, "grao": 516}
const MG_TOTAL := 1236
const MG_LINHAS := 64
const MG_COL := MG_SEG + 1
static var nAnel := 0
static var nFio := 0
static var nGrao := 0
static var nAlt := 0
static var MG_dados := _zeros(MG_TOTAL * MG_N)
static var MG_alt := _zeros(MG_LINHAS * MG_COL)
static var MG_luzes: Array[Dictionary] = []
static func _zeros(n: int) -> PackedFloat32Array:
	var a := PackedFloat32Array()
	a.resize(n)
	return a
static func MG_limpa() -> void:
	nAnel = 0
	nFio = 0
	nGrao = 0
	nAlt = 0
	MG_luzes.clear()
const MG_DEITADO := Quaternion(0, 0, 0, 1)
# Giro que leva o eixo do anel (para cima) até a direção dada, que tem de ter tamanho 1.
static func MG_olha(x: float, y: float, z: float) -> Quaternion:
	if y < -.9999: return Quaternion(1, 0, 0, 0)
	var n := hip(z, x, 1 + y)
	return Quaternion(z / n, 0, -x / n, (1 + y) / n)
static func MG_olha3(d: Vector3) -> Quaternion: return MG_olha(d.x, d.y, d.z)
# Dois eixos no plano de quem olha para d, na mesma volta que o shader dá em MG_olha.
static func MG_plano(d: Vector3) -> Array[Vector3]:
	var q := MG_olha3(d)
	var u := Vector3(q.x, q.y, q.z)
	var r: Array[Vector3] = []
	for v: Vector3 in [Vector3(1, 0, 0), Vector3(0, 0, 1)]: r.append(v + 2.0 * u.cross(u.cross(v) + q.w * v))
	return r

# Anel de raio r em p: duas linhas e, com n sinais, a faixa entre elas.
# Opções: q (giro), larg .4, esp .045, incl 0 (deitada) a PI/2 (em pé), seg 40, cor, sinal = cor, escuro 0, alfa 1, giro 0, quebra 0, arco [centro, metade], prog 1, n 0, acesos 99, apagado 0, chao (Callable(x, z, y) -> altura), alto .07, s 1.
static func MG_anel(p: Vector3, r: float, o: Dictionary) -> void:
	var alfa: float = o.get("alfa", 1.0)
	var prog: float = o.get("prog", 1.0)
	if nAnel >= 96 or alfa < .004 or prog <= 0 or r <= .01: return
	var i := nAnel * MG_N
	nAnel += 1
	var larg: float = o.get("larg", .4)
	var seg: int = o.get("seg", 40)
	var s: float = o.get("s", 1.0)
	var arco = o.get("arco")
	var c: float = arco[0] if arco else s * 2.4
	var meio: float = (arco[1] if arco else PI) * prog
	var lin := -1
	var chao = o.get("chao")
	if chao and nAlt < MG_LINHAS:
		lin = nAlt
		nAlt += 1
		var alto: float = o.get("alto", .07) - p.y
		var r0 := r - larg / 2
		var r1 := r + larg / 2
		var h := 0.0
		for k in MG_COL:
			if k <= seg: # daí em diante o original repete o último ponto
				var a := c + (k / float(seg) * 2 - 1) * PI
				var x := cos(a)
				var z := sin(a)
				h = maxf(chao.call(p.x + x * r0, p.z + z * r0, p.y), chao.call(p.x + x * r1, p.z + z * r1, p.y)) + alto
			MG_alt[lin * MG_COL + k] = h
	var q: Quaternion = o.get("q", MG_DEITADO)
	var cor: Vector3 = o.cor
	var sinal: Vector3 = o.get("sinal", cor)
	var n: float = o.get("n", 0)
	if n: n += o.get("apagado", 0.0)
	var d := MG_dados
	MG_dados = PackedFloat32Array() # solta a referência: escrever numa lista compartilhada copiaria tudo
	d[i] = p.x; d[i + 1] = p.y; d[i + 2] = p.z; d[i + 3] = r
	d[i + 4] = q.x; d[i + 5] = q.y; d[i + 6] = q.z; d[i + 7] = q.w
	d[i + 8] = cor.x; d[i + 9] = cor.y; d[i + 10] = cor.z; d[i + 11] = o.get("escuro", 0.0)
	d[i + 12] = sinal.x; d[i + 13] = sinal.y; d[i + 14] = sinal.z; d[i + 15] = alfa
	d[i + 16] = c; d[i + 17] = meio; d[i + 18] = o.get("giro", 0.0); d[i + 19] = o.get("quebra", 0.0)
	d[i + 20] = larg; d[i + 21] = o.get("esp", .045); d[i + 22] = o.get("incl", 0.0); d[i + 23] = seg
	d[i + 24] = n; d[i + 25] = o.get("acesos", 99.0); d[i + 26] = lin; d[i + 27] = s
	MG_dados = d

# Fio de a até b. Opções: c (ponto por onde dobra), esp .03, espB = esp, cor, nucleo = cor, escuro 0, alfa 1, de 0, ate 1, torto 0 (rachadura), forma 0 linha, 1 feixe, 2 fita escura de beira acesa, 3 fenda, fase 0, s 1, lado (direção da largura; sem ele, a fita olha para a câmera).
static func MG_fio(a: Vector3, b: Vector3, o: Dictionary) -> void:
	var alfa: float = o.get("alfa", 1.0)
	var de: float = o.get("de", 0.0)
	var ate: float = o.get("ate", 1.0)
	if nFio >= 420 or alfa < .004 or ate <= de: return
	var i := (96 + nFio) * MG_N
	nFio += 1
	var esp: float = o.get("esp", .03)
	var cor: Vector3 = o.cor
	var nucleo: Vector3 = o.get("nucleo", cor)
	var c = o.get("c")
	var m: Vector3 = c if c != null else (a + b) / 2
	var lado: Vector3 = o.get("lado", Vector3.ZERO)
	var d := MG_dados
	MG_dados = PackedFloat32Array()
	d[i] = a.x; d[i + 1] = a.y; d[i + 2] = a.z; d[i + 3] = esp
	d[i + 4] = b.x; d[i + 5] = b.y; d[i + 6] = b.z; d[i + 7] = o.get("espB", esp)
	d[i + 8] = cor.x; d[i + 9] = cor.y; d[i + 10] = cor.z; d[i + 11] = o.get("escuro", 0.0)
	d[i + 12] = nucleo.x; d[i + 13] = nucleo.y; d[i + 14] = nucleo.z; d[i + 15] = alfa
	d[i + 16] = m.x; d[i + 17] = m.y; d[i + 18] = m.z; d[i + 19] = o.get("torto", 0.0)
	d[i + 20] = de; d[i + 21] = ate; d[i + 22] = o.get("forma", 0); d[i + 23] = o.get("fase", 0.0)
	d[i + 24] = lado.x; d[i + 25] = lado.y; d[i + 26] = lado.z; d[i + 27] = o.get("s", 1.0)
	MG_dados = d

# Grão em p. Opções: q, estica 1 (quantas vezes mais comprido no eixo q), cor, aresta = cor, escuro 0 (1: cristal de corpo fechado e aresta acesa), alfa 1.
static func MG_grao(p: Vector3, tam: float, o: Dictionary) -> void:
	var alfa: float = o.get("alfa", 1.0)
	if nGrao >= 720 or alfa < .004 or tam < .002: return
	var i := (516 + nGrao) * MG_N
	nGrao += 1
	var q: Quaternion = o.get("q", MG_DEITADO)
	var cor: Vector3 = o.cor
	var aresta: Vector3 = o.get("aresta", cor)
	var d := MG_dados
	MG_dados = PackedFloat32Array()
	d[i] = p.x; d[i + 1] = p.y; d[i + 2] = p.z; d[i + 3] = tam
	d[i + 4] = q.x; d[i + 5] = q.y; d[i + 6] = q.z; d[i + 7] = q.w
	d[i + 8] = cor.x; d[i + 9] = cor.y; d[i + 10] = cor.z; d[i + 11] = o.get("escuro", 0.0)
	d[i + 12] = aresta.x; d[i + 13] = aresta.y; d[i + 14] = aresta.z; d[i + 15] = alfa
	d[i + 16] = o.get("estica", 1.0)
	MG_dados = d

# ---------- luzes ----------
# Quem conjura pede quantas quiser; acendem as quatro que mais pesam perto de quem olha. fundo: luz de um lugar, não de um feitiço. Tem vaga própria, a quinta.
const MG_LUZES := 4
static func MG_luz(id, p: Vector3, raio: float, cor: Vector3, forca: float, fundo := false) -> void:
	if forca > .003: MG_luzes.append({"id": str(id), "p": p, "raio": raio, "cor": cor, "forca": forca, "fundo": fundo})
static func MG_vagas(vagas: Array, pedidos: Array, olho: Vector3, dt: float) -> Array:
	var quer := []
	for i in pedidos.size():
		var l: Dictionary = pedidos[i]
		if l.get("fundo", false): continue
		var d := hip(l.p.x - olho.x, l.p.y - olho.y, l.p.z - olho.z)
		var ja := vagas.any(func(v): return v.id == l.id)
		quer.append([l.forca * l.raio / (3 + maxf(0, d - l.raio * .5)) * (1.25 if ja else 1.0), i, l])
	quer.sort_custom(func(a, b): return a[0] > b[0] or a[0] == b[0] and a[1] < b[1])
	quer = quer.slice(0, MG_LUZES).map(func(q): return q[2])
	var passo := 1 - exp(-dt * 16)
	var fica := []
	for v in vagas:
		var l = null
		for q in quer:
			if q.id == v.id:
				l = q
				break
		if l: v.merge(l, true)
		v.k += ((1.0 if l else 0.0) - v.k) * passo
		if l or v.k > .02: fica.append(v)
	for l in quer:
		if fica.size() < MG_LUZES and not fica.any(func(v): return v.id == l.id):
			var n: Dictionary = l.duplicate()
			n.k = passo
			fica.append(n)
	return fica
