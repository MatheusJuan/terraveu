class_name MagiasFeiticos
extends MagiasTempo
# Porte de src/frentes/45-magias-c-feiticos.js. Cada feitiço é traçado do zero a partir da idade e da fase: pausar ou câmera lenta dão sempre a mesma imagem.
# c, o contexto do quadro: calmo (movimento reduzido: nada gira nem treme), graos ("Partículas no ar") e chao (Callable(x, z, y): a altura do chão ali).
# Aviso nunca é grão: anéis, sinais, linhas do chão e abertura aparecem iguais com as duas opções.
# Dois roxos, sem azul: o violeta profundo do Véu no que prende, o roxo neon no que fere. saida: por onde escapar. luz: a cor no ambiente.
const MG_VEU := {"prende": Vector3(.098, .01, .42), "fere": Vector3(.36, .11, 1.25), "saida": Vector3(.9, .68, 1.45), "nucleo": Vector3(1.2, 1.02, 1.5), "luz": Vector3(.42, .1, .8)}
static func MG_x(c: Vector3, k: float) -> Vector3: return c * k
static func MG_sobe(p: Vector3, y: float) -> Vector3: return Vector3(p.x, p.y + y, p.z)
static func MG_vai(p: Vector3, d: Vector3, k: float) -> Vector3: return p + d * k
static func MG_une(v: Vector3) -> Vector3: return v / (v.length() if v.length() else 1.0)
static func _deita(x: float, y: float, z: float) -> Quaternion: return MG_olha3(MG_une(Vector3(x, y, z)))

# Tudo o que os feitiços querem saber do momento. acende: enquanto avisa; preso: 1 depois que trava; u: 0 a 1 do golpe até sumir; gira: para no instante em que trava.
static func MG_momento(m: Dictionary, c: Dictionary) -> Dictionary:
	var f := MG_fase(m)
	var antes: float = 0.0 if f.n == "nasce" else f.k if f.n == "acende" or f.n == "alinha" else 1.0
	var bateu: bool = not m.solta and (f.n == "golpe" or f.n == "fim")
	var P: Dictionary = m.paleta if m.paleta else MG_VEU
	return {"f": f, "P": P, "lume": P.get("luz", P.prende), "traco": MG_traco(m, f), "acende": .6 if m.solta else antes, "preso": 1.0 if f.n == "trava" else float(bateu), "pisca": 1 - suave(0, .6, f.k) if f.n == "trava" else 0.0, "quebra": f.k if f.n == "fim" else 0.0,
		"u": (f.t if f.n == "golpe" else m.golpe + f.t) / (m.golpe + m.fim) if bateu else 0.0, "bateu": bateu, "gira": 0.0 if c.calmo else minf(m.idade, m.para), "corre": 0.0 if c.calmo else m.idade}

# Rachaduras acesas entre dois círculos do mesmo centro, no plano (a, b). volta: quanto cada uma escorrega de lado.
static func MG_racha(p: Vector3, a: Vector3, b: Vector3, r0: float, r1: float, n: int, o: Dictionary) -> void:
	var volta: float = o.get("volta", .5)
	var alfa: float = o.get("alfa", .8)
	var ate: float = o.get("ate", 1.0)
	var s: float = o.get("s", 1.0)
	if alfa <= 0 or ate <= 0: return
	var chao = o.get("chao")
	var em := func(g: float, r: float) -> Vector3:
		var q := p + a * (cos(g) * r) + b * (sin(g) * r)
		if chao: q.y = chao.call(q.x, q.z, p.y) + .08
		return q
	for i in n:
		var g := (i + MG_h(s, i) * .6) * MG_VOLTA / n
		var v := volta * (.5 + MG_h(s + 3, i))
		MG_fio(em.call(g, r0), em.call(g + v, r1), {c = null if chao else em.call(g + v * .25, (r0 + r1) * .56), esp = o.get("esp", .02), cor = o.cor, escuro = .7, alfa = alfa * (.6 + .4 * MG_h(s + 5, i)), ate = ate, torto = o.get("torto", .2), fase = o.get("fase", 0.0), s = s + i})

# Grãos soltos: sobem, caem e somem. t em segundos desde o estouro.
static func MG_estouro(p: Vector3, n: int, t: float, vida: float, o: Dictionary) -> void:
	var abre: float = o.get("abre", 3.0)
	var sobe: float = o.get("sobe", 6.0)
	var tam: float = o.get("tam", .12)
	var s: float = o.get("s", 1.0)
	var dir = o.get("dir")
	for i in n:
		var a := MG_h(s, i) * MG_VOLTA
		var k := MG_h(s + 1, i)
		var w := MG_h(s + 2, i)
		var q := trava(t / (vida * (.5 + .5 * w)))
		if q >= 1: continue
		var v := abre * (.25 + k)
		var e := Vector3(p.x + cos(a) * v * t, p.y + sobe * (.35 + w) * t - 8 * t * t, p.z + sin(a) * v * t)
		MG_grao(MG_vai(e, dir, sobe * w * t) if dir != null else e, tam * (.4 + k) * (1 - q * q), {q = _deita(cos(a + t * 5), .3, sin(a + t * 5)), estica = 1.6, cor = o.cor})

const MG_X := Vector3(1, 0, 0)
const MG_Z := Vector3(0, 0, 1)

static func MG_desenha(lista: Array, c: Dictionary) -> void:
	for m in lista:
		match m.tipo:
			"selo": _selo(m, c)
			"feixe": _feixe(m, c)
			"chuva": _chuva(m, c)
			"portal": _portal(m, c)
			"campo": _campo(m, c)
			"coroa": _coroa(m, c)

# Selo: relógio de doze sinais no chão, dois anéis no ar que descem ao travar, coluna de anéis no golpe.
static func _selo(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var p: Vector3 = m.p
	var r: float = m.r
	var s: float = m.s
	var chao: Callable = c.chao
	var linha := mescla(P.prende, P.nucleo, w.pisca * .8)
	var acende: float = w.acende
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var u: float = w.u
	var fica := 1 - u
	MG_anel(MG_sobe(p, .07), r - .47, {larg = .9, esp = .06, seg = 40, cor = linha, sinal = P.fere, escuro = .62, giro = gira * .5, quebra = quebra, prog = traco, n = 12, acesos = 12 * acende, apagado = .9, chao = chao, s = s})
	for k in 3: MG_anel(MG_sobe(p, .09), r * .55, {larg = .18, esp = .035, seg = 30, cor = P.prende, escuro = .4, quebra = quebra, prog = traco, arco = [k * MG_VOLTA / 3 - gira * .8, .78], chao = chao, alto = .09, s = s + k})
	MG_anel(MG_sobe(p, .11), r * .29, {larg = .5, esp = .042, seg = 16, cor = linha, sinal = P.fere, escuro = .5, giro = -gira, quebra = quebra, prog = traco, n = 6, acesos = 6 * acende, apagado = .9, chao = chao, alto = .11, s = s + 4})
	MG_racha(p, MG_X, MG_Z, r * .38, r * .74, 14, {cor = P.prende, esp = .032, alfa = 1 - quebra, ate = traco, fase = corre * .5, s = s, chao = chao, torto = .24, volta = .7})
	MG_racha(p, MG_X, MG_Z, .1, r * .22, 5, {cor = P.fere, esp = .03, alfa = acende * (1 - quebra), fase = corre, s = s + 40, chao = chao, torto = .16})
	var aparece := suave(.05, .5, acende) * fica * fica * (1 - quebra)
	var solta := 5.5 * sqrt(u) if w.bateu else 0.0
	for q in [[1.05, .82, .26, 0, .7], [2.1, .5, .5, 7, -.9]]:
		var y: float = q[0]
		MG_anel(MG_sobe(p, y * (1 - .45 * w.preso) + solta * y * .5), r * q[1], {q = _deita(sin(gira * .9 + y) * .07, 1, cos(gira * .9 + y) * .07), larg = q[2], esp = .032, incl = .35 if q[3] else .9, seg = 32, cor = linha, sinal = P.fere, escuro = .35, alfa = aparece, giro = gira * q[4], n = q[3], acesos = q[3] * acende, s = s + y})
	if w.bateu and u < 1:
		var abre := minf(1, u * 3.4)
		var cor := mescla(P.nucleo, P.fere, trava(u * 9))
		var b := (1 - u) * (1 - u)
		for i in 5: MG_anel(MG_sobe(p, .25 + (i + .3) * 1.1 * abre), r * (1.02 - .13 * i) * (.92 + .14 * u), {larg = .5 - .05 * i, esp = .06 * (1 - u) + .015, incl = .5, seg = 32, cor = mescla(cor, P.prende, .75) if i % 2 else cor, sinal = P.fere, escuro = .35, n = 0 if i % 2 else 12 - i, giro = corre * (.8 if i % 2 else -.8), alfa = b, quebra = u * .55, s = s + i * 3})
		for i in 12:
			var a := i * MG_VOLTA / 12
			var x := p.x + cos(a) * r * .93
			var z := p.z + sin(a) * r * .93
			var y: float = chao.call(x, z, p.y)
			MG_fio(Vector3(x, y, z), Vector3(x, y + 4.6 * abre * (.45 + .55 * MG_h(s, i)), z), {esp = .11, espB = .01, cor = P.fere, nucleo = P.nucleo, alfa = b, forma = 1})
		MG_fio(p, MG_sobe(p, 6.5 * abre), {esp = r * .3 * b, espB = .05, cor = P.fere, nucleo = P.nucleo, alfa = b * .85, forma = 1})
		if c.graos: MG_estouro(MG_sobe(p, .3), 34, u * (m.golpe + m.fim), 1, {abre = r * 1.1, sobe = 8.0, cor = cor, s = s})
	MG_luz(m.id, MG_sobe(p, 1.4), r + 7, mescla(P.nucleo, P.fere, trava(u * 2)) if w.bateu else mescla(w.lume, P.fere, acende * .35), 2.4 * pow(fica, 2.5) if w.bateu else (.35 * traco + .55 * acende + .5 * w.pisca) * (1 - quebra))

# Feixe: disco inclinado diante das mãos, três anéis que se alinham um a um, e duas linhas no chão que mostram a faixa quando trava. p é o ponto das mãos.
static func _feixe(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var f: Dictionary = w.f
	var o: Vector3 = m.p
	var d: Vector3 = m.dir
	var r: float = m.r
	var s: float = m.s
	var livre: float = m.livre
	var pl := MG_plano(d)
	var a := pl[0]
	var b := pl[1]
	var acende: float = w.acende
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var pisca: float = w.pisca
	var preso: float = w.preso
	var torto := 1 - suave(.7, 1, acende)
	var linha := mescla(P.prende, P.nucleo, pisca * .8)
	var forte := suave(0, .1, f.k) * (1 - suave(.82, 1, f.k)) if f.n == "golpe" else 0.0
	var eixo_ := MG_une(d + a * (.34 * torto) + b * (.2 * torto))
	var disco := MG_vai(o, d, .75)
	var dpl := MG_plano(eixo_)
	var some := 1 - quebra
	MG_anel(disco, 1.2, {q = MG_olha3(eixo_), larg = .62, esp = .06, seg = 30, cor = linha, sinal = P.fere, escuro = .55, giro = gira * .8, quebra = quebra, prog = traco, n = 9, acesos = 9 * acende, s = s})
	MG_anel(MG_vai(disco, eixo_, .1), .4, {q = MG_olha3(eixo_), larg = .15, esp = .045, seg = 14, cor = linha, escuro = .3, giro = -gira, quebra = quebra, prog = traco, s = s + 1})
	MG_racha(disco, dpl[0], dpl[1], .47, .92, 13, {volta = 1.3, torto = .06, esp = .034, cor = P.prende, alfa = some, ate = traco, fase = corre, s = s})
	var pe: float = c.chao.call(o.x, o.z, o.y - 2)
	if absf(pe - o.y) < 4: MG_anel(Vector3(o.x, pe + .06, o.z), 1.7, {larg = .5, esp = .045, seg = 30, cor = P.prende, sinal = P.fere, escuro = .5, giro = -gira * .5, quebra = quebra, prog = traco, n = 10, acesos = 10 * acende, chao = c.chao, s = s + 2})
	for i in 3:
		var v: float = .5 if m.solta else acende
		var j := suave(.08 + .29 * i, .32 + .29 * i, v)
		var bate := sin(j * PI) if j > .02 and j < 1 else 0.0
		var g := MG_h(s, i + 20) * MG_VOLTA
		var fora := 1 - j
		var lado := a * cos(g) + b * sin(g)
		MG_anel(MG_vai(o, d, 1.65 + i * .85) + lado * (.55 * fora), [.92, .7, .5][i], {q = MG_olha3(MG_une(d + lado * (.9 * fora))), larg = .34 - .06 * i, esp = .045, n = 8 - i, incl = .3, sinal = P.fere, seg = 20 - i * 4, cor = mescla(mescla(P.prende, P.fere, j), P.nucleo, maxf(bate * .6, pisca * .8)), escuro = .4, alfa = suave(0, .15, v - .2 * i) * traco, giro = gira * (-1.6 if i % 2 else 1.6), quebra = quebra, s = s + 3 + i})
	var mira: float = 0.0 if m.solta else suave(.45, .9, acende) * (1 - w.u if w.bateu else 1.0) # a linha fina antes, a faixa inteira quando trava
	if mira > 0:
		MG_fio(MG_vai(o, d, 3.5), MG_vai(o, d, livre), {esp = .012 + .02 * preso, cor = P.fere, escuro = .8, alfa = mira * (.3 + .5 * preso)})
		var corre_: float = (suave(0, .45, f.k) if f.n == "trava" else 1.0) if preso else .25
		var h := hip(d.x, d.z)
		var L := h * livre
		var n := mini(24, ceili(L))
		var ux: float = d.x / (h if h else 1.0)
		var uz: float = d.z / (h if h else 1.0)
		if absf(d.y) < .8:
			var em := func(k: float, l: int) -> Vector3:
				var x := o.x + ux * k - uz * l * (r + .1)
				var z := o.z + uz * k + ux * l * (r + .1)
				return Vector3(x, c.chao.call(x, z, o.y + d.y * k - 1.5) + .07, z)
			for l in [-1, 1]:
				var i := 0
				while i < n * corre_:
					var A: Vector3 = em.call(1 + i * (L - 1) / n, l)
					var B: Vector3 = em.call(1 + (i + (1.0 if preso else .45)) * (L - 1) / n, l)
					A.y = maxf(A.y, B.y) # no degrau vale o lado alto: a linha nunca some dentro do bloco
					B.y = A.y
					if absf(A.y - o.y) < 6: MG_fio(A, B, {esp = .03 + .03 * preso, cor = mescla(P.fere, P.nucleo, pisca * .6), escuro = .9, alfa = mira * (.35 + .65 * preso)})
					i += 1
	if forte > 0:
		var g_ := r * forte * (1.0 if c.calmo else 1 + .07 * sin(m.idade * 47))
		var de := MG_vai(o, d, .8)
		var ate := MG_vai(o, d, livre)
		var fim := MG_vai(o, d, livre - .15)
		MG_fio(de, ate, {esp = g_ * 1.5, cor = MG_x(P.prende, .8), escuro = .55, alfa = .85, forma = 1})
		MG_fio(de, ate, {esp = g_ * .85, cor = P.fere, nucleo = P.nucleo, alfa = .95, forma = 1, fase = corre * 6})
		for i in 3: # raios presos ao eixo de cinco em cinco blocos
			var k := 0.0
			while k < livre:
				MG_fio(MG_vai(o, d, .8 + k), MG_vai(o, d, minf(livre, 5.8 + k)), {esp = .04, cor = P.fere if i % 2 else P.prende, nucleo = P.nucleo, torto = g_ * .75, fase = corre * 9 + i * 2 + k, s = s + i * 7 + k, alfa = .95})
				k += 5
		for i in 7:
			var k := fmod((i + corre * 3) / 7, 1.0)
			MG_anel(MG_vai(o, d, 1 + k * (livre - 1.4)), g_ * (1.2 + .35 * k), {q = MG_olha3(d), larg = .26, esp = .05, seg = 18, cor = P.prende, sinal = P.fere, escuro = .4, n = 8, alfa = sqrt(maxf(0, sin(k * PI))), giro = corre * 3, s = i})
		MG_grao(de, g_ * .5, {cor = P.nucleo, aresta = P.nucleo})
		MG_grao(fim, g_ * .7, {cor = P.nucleo, aresta = P.nucleo})
		for i in 2: MG_anel(fim, g_ * (1.3 + .6 * i), {q = MG_olha3(d), larg = .3, esp = .06, seg = 18, cor = P.prende if i else P.fere, giro = corre * (-2 if i else 2), s = s + 11 + i})
		if c.graos:
			for i in 4: MG_estouro(fim, 9, fmod(corre * 1.7 + i / 4.0, 1.0) * .7, .7, {abre = 4.0, sobe = 5.0, tam = .11, cor = P.fere, s = s + i * 5, dir = -d})
	MG_luz(m.id, MG_vai(o, d, 1.1), 9, mescla(w.lume, P.fere, preso), (.35 * traco + .6 * acende + .6 * pisca) * some + 1.1 * forte)
	if forte > 0:
		MG_luz(str(m.id) + ".1", MG_vai(o, d, maxf(1, livre - 1)), 11, mescla(P.fere, P.nucleo, .3), 1.5 * forte)
		if livre > 9: MG_luz(str(m.id) + ".2", MG_vai(o, d, livre * .5), 11, P.fere, 1.1 * forte)

# Chuva: pilha de discos no céu e marcas no chão. Em cada marca, um losango fecha do contorno ao miolo; no fim dele cai o fragmento.
static func _chuva(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var p: Vector3 = m.p
	var r: float = m.r
	var s: float = m.s
	var raio: float = m.raio
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var Y: float = p.y + m.alto
	var av := MG_aviso(m)
	var quando: float = .6 if m.solta else trava(m.t / (av if av else 1.0))
	for i in 4: MG_anel(Vector3(p.x, Y + i * 1.15, p.z), raio * (.52 - .115 * i), {q = _deita(sin(gira * .5 + i) * .05, 1, cos(gira * .5 + i) * .05), larg = .62 - .1 * i, esp = .06 - .008 * i, seg = 44 - i * 8, cor = P.prende, sinal = P.fere, escuro = .5, giro = gira * (-.5 if i % 2 else .35), quebra = quebra, prog = trava(traco * 1.6 - i * .2), n = 14 - i * 3, acesos = (14 - i * 3) * quando, s = s + i})
	for i in 3:
		for k in 3:
			var a := k * MG_VOLTA / 3 + i + gira * .3
			var q := func(j: int) -> Vector3: return Vector3(p.x + cos(a + j * .7) * raio * (.5 - .115 * (i + j)), Y + (i + j) * 1.15, p.z + sin(a + j * .7) * raio * (.5 - .115 * (i + j)))
			MG_fio(q.call(0), q.call(1), {cor = P.prende, alfa = .8 * (1 - quebra), ate = traco, torto = .16, fase = corre * .6, s = s + i * 3 + k})
	MG_luz(m.id, MG_sobe(p, 5), 15, w.lume, .6 * traco * (1 - quebra))
	var maior := 0.0
	for i in m.lista.size():
		var mk := MG_marca(m, i)
		var q: float = mk.q
		var b: float = mk.b
		if q <= 0: continue
		var L: Array = m.lista[i]
		var x: float = L[0]
		var z: float = L[1]
		var y: float = c.chao.call(x, z, L[2] if L.size() > 2 else p.y)
		var o := Vector3(x, y + .07, z)
		var e: float = s + i * 11
		var perto := suave(.5, .95, q)
		var cai := suave(.7, 1, q) # quem separa a marca que vai cair da que enche é o brilho e a espessura
		if b < 0:
			MG_anel(o, r - .25, {larg = .46, esp = .045 + .05 * perto, seg = 16, cor = mescla(mescla(P.prende, P.fere, perto), P.nucleo, cai * .8), sinal = P.fere, escuro = .85, n = 6, acesos = 6 * q, giro = (gira + i) * (.4 if i % 2 else -.4), prog = suave(0, .28, q), quebra = quebra, chao = c.chao, s = e})
			MG_anel(MG_sobe(o, .02), maxf(.12, (r - .5) * (1 - q)), {larg = .12, esp = .05 + .04 * perto, seg = 4, escuro = .85, cor = mescla(P.fere, P.nucleo, cai * .8), giro = 0.0, arco = [.785, PI], quebra = quebra, chao = c.chao, alto = .1, s = e})
			for k in 4:
				var a: float = .785 + k * PI / 2
				var C := cos(a)
				var S := sin(a)
				MG_fio(Vector3(x + C * (r - .48), o.y, z + S * (r - .48)), Vector3(x + C * (r - .5) * (1 - q), o.y, z + S * (r - .5) * (1 - q)), {esp = .028 + .03 * perto, cor = mescla(P.prende, P.fere, perto), alfa = 1 - quebra})
			var k := 1 + b / .36
			if k > 0 and not m.solta:
				var h := mistura(Y - .4, y + .7, k * k)
				MG_grao(Vector3(x, h, z), .3, {estica = 3.4, cor = MG_x(P.prende, .35), aresta = P.fere, escuro = 1.0})
				MG_fio(Vector3(x, h + .8, z), Vector3(x, h + 5.5, z), {esp = .2, espB = .01, cor = P.fere, nucleo = P.nucleo, alfa = .8, forma = 1})
			continue
		if m.solta or b > 1: continue
		var t := trava(b / .55)
		var forte := (1 - t) * (1 - t)
		MG_anel(o, r * (.45 + .65 * sqrt(t)), {larg = .16, esp = .07 * (1 - t) + .01, seg = 14, cor = mescla(P.nucleo, P.fere, trava(t * 2)), alfa = forte, chao = c.chao, s = e})
		MG_grao(Vector3(x, y + .55, z), .3 * (1 - suave(.4, 1, b)), {q = _deita(MG_h(e) - .5, 2.4, MG_h(e, 1) - .5), estica = 2.6, cor = MG_x(P.prende, .35), aresta = mescla(P.nucleo, P.fere, trava(t * 1.6)), escuro = 1.0})
		for k in 5:
			var a: float = k * MG_VOLTA / 5 + e
			var g := sqrt(t)
			MG_fio(Vector3(x + cos(a) * .3, y + .1, z + sin(a) * .3), Vector3(x + cos(a) * r * g, y + 1.3 * g * (1 - t) + .1, z + sin(a) * r * g), {esp = .06 * (1 - t), espB = .005, cor = P.fere, nucleo = P.nucleo, alfa = forte})
		if c.graos: MG_estouro(Vector3(x, y + .2, z), 9, b, .8, {abre = 3.4, sobe = 5.0, tam = .1, cor = P.fere, s = e})
		var luz := 2.1 * pow(1 - trava(b / .5), 2)
		if luz > maior:
			maior = luz
			MG_luz("%s.0%d" % [m.id, i + 1], Vector3(x, y + 1, z), 7, mescla(P.fere, P.nucleo, .3), luz)

# Portal: anel em pé de borda que vibra, com uma fenda escura. dir: para onde a criatura sai. m.dor: acabou de apanhar.
static func _portal(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var f: Dictionary = w.f
	var p: Vector3 = m.p
	var r: float = m.r
	var s: float = m.s
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var dor: float = m.get("dor", 0.0)
	var d := MG_une(Vector3(m.dir[0], 0, m.dir[2]) if m.dir != null else Vector3(0, 0, 1))
	var q := MG_olha3(d)
	var C := MG_sobe(p, r + .3)
	var lado := Vector3(d.z, 0, -d.x)
	var treme := 0.0 if c.calmo else .022 + .06 * dor
	var vibra := func(k: int) -> float: return 1 + treme * sin(m.idade * (21 + k * 5) + k * 2)
	var sai: float = 1 - f.k if f.n == "golpe" else 0.0
	var abre: float = (1 - quebra) * suave(.4, 1, m.solta.traco) if m.solta else suave(.45, 1, f.k) if f.n == "nasce" else 1 - suave(0, .6, f.k) if f.n == "fim" else 1.0
	var linha := mescla(P.prende, P.nucleo, maxf(dor, sai) * .7)
	var quando: float = f.k if f.n == "sombra" else 0.0 if f.n == "nasce" or m.solta else 1.0
	MG_anel(C, r * vibra.call(0), {q = q, larg = .32, esp = .06, seg = 24, cor = linha, sinal = P.fere, escuro = .6, giro = gira * .7, quebra = quebra, prog = traco, n = 10, acesos = 10 * quando, s = s})
	for k in 3: MG_anel(MG_vai(C, d, -.16), r * 1.2 * vibra.call(1), {q = q, larg = .1, esp = .03, seg = 30, cor = P.prende, quebra = quebra, prog = traco, arco = [k * MG_VOLTA / 3 - gira * 1.1, .72], s = s + k})
	MG_anel(MG_vai(C, d, .16), r * .8 * vibra.call(2), {q = q, larg = .1, esp = .032, incl = .5, seg = 18, cor = linha, quebra = quebra, prog = traco, giro = -gira, s = s + 5})
	if abre > 0:
		for e in [[1.0, .02, .5], [.84, -.05, .32]]: MG_fio(MG_vai(MG_sobe(C, -r * .82 * e[0]), d, e[1]), MG_vai(MG_sobe(C, r * .82 * e[0]), d, e[1]), {esp = r * e[2] * abre * (1 + .25 * sai), cor = mescla(P.prende, P.fere, quando * .4), nucleo = P.nucleo, escuro = 1.0, forma = 3, lado = lado, fase = corre * 2, s = s})
	var pl := MG_plano(d)
	MG_racha(C, pl[0], pl[1], r * .5, r * .84, 7, {volta = .7, torto = .1, cor = P.prende, alfa = abre * .9, fase = corre, s = s})
	MG_anel(MG_sobe(p, .06), .95, {larg = .24, esp = .03, seg = 18, cor = P.prende, escuro = .5, giro = gira, quebra = quebra, prog = traco, n = 7, acesos = 7 * quando, chao = c.chao, s = s + 8})
	if c.graos and abre > 0:
		for i in 16:
			var t := fmod(corre * .55 + MG_h(s, i), 1.0)
			var a := MG_h(s + 1, i) * MG_VOLTA + t * 1.4
			var R := r * (1.5 - 1.2 * t)
			MG_grao(Vector3(C.x + lado.x * cos(a) * R + d.x * .7 * (1 - t), C.y + sin(a) * R, C.z + lado.z * cos(a) * R + d.z * .7 * (1 - t)), .055 * sin(t * PI), {cor = P.prende, alfa = abre})
	MG_luz(m.id, MG_vai(C, d, .9), 8, mescla(w.lume, P.fere, quando * .3), (.75 * traco + 1.3 * sai + dor) * (1 - quebra))

# Campo: parede de anéis que fecha, fitas escuras puxadas para o meio, e a abertura entre dois postes, com setas no chão para fora. O círculo de dentro é onde o golpe final pega.
static func _campo(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var f: Dictionary = w.f
	var p: Vector3 = m.p
	var s: float = m.s
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var pisca: float = w.pisca
	var u: float = w.u
	var bateu: bool = w.bateu
	var k := MG_campo(m)
	var R: float = k.R
	var a: float = k.a
	var meio: float = k.meio
	var q := MG_aperto(m, f)
	var arco := [a + PI, PI - meio]
	var chao: Callable = c.chao
	var linha := mescla(P.prende, P.nucleo, pisca * .8)
	var some := (1 - quebra) * (1 - u if bateu else 1.0)
	var em := func(g: float, r: float, y: float) -> Vector3:
		var x := p.x + cos(g) * r
		var z := p.z + sin(g) * r
		return Vector3(x, chao.call(x, z, p.y) + y, z)
	MG_anel(MG_sobe(p, .07), R, {larg = .8, esp = .06, seg = 48, cor = linha, sinal = P.prende, escuro = .62, quebra = quebra, prog = traco, arco = arco, giro = gira * .2, n = 16, chao = chao, s = s})
	MG_anel(MG_sobe(p, 1.05), R, {larg = .5, esp = .04, incl = PI / 2, seg = 48, cor = linha, sinal = P.prende, escuro = .4, alfa = .9, quebra = quebra, prog = traco, arco = arco, giro = -gira * .3, n = 24, s = s + 1})
	MG_anel(MG_sobe(p, 2.15), R * .985, {larg = .18, esp = .03, incl = 1.2, seg = 48, cor = linha, alfa = .75, quebra = quebra, prog = traco, arco = arco, s = s + 2})
	for i in 16:
		var g: float = arco[0] + (i / 15.0 * 2 - 1) * arco[1]
		MG_fio(em.call(g, R, .1), em.call(g, R, 2.15), {esp = .016, cor = P.prende, alfa = .5 * some, ate = traco})
	for l in [-1, 1]:
		var b: Vector3 = em.call(a + l * meio, R, 0.0)
		var h := 2.7 * traco
		MG_fio(b, MG_sobe(b, h), {esp = .075, cor = P.saida, nucleo = P.nucleo, alfa = some, forma = 1})
		MG_grao(MG_sobe(b, h + .25), .17 * some, {estica = 1.7, cor = P.saida, aresta = P.nucleo})
	for i in 4:
		var r := R - 1.5 + i * .8
		var onda: float = .8 if c.calmo else .35 + .65 * maxf(0, sin(m.idade * 5 - i * 1.3))
		var g := .62 / maxf(r, .8)
		if r < .5: continue
		var o: Vector3 = em.call(a, r + .42, .09)
		for l in [-1, 1]: MG_fio(em.call(a + l * g, r, .09), o, {esp = .06, cor = P.saida, escuro = .9, alfa = onda * some * suave(.5, 1, traco)})
	MG_anel(MG_sobe(p, .1), m.rFim + .2, {larg = .12, esp = .04, escuro = .7, seg = 24, cor = mescla(P.fere, P.nucleo, pisca * .6), alfa = (.3 + .7 * q) * (1 - u if bateu else 1.0), quebra = quebra, prog = traco, chao = chao, alto = .1, s = s + 3})
	var miolo := MG_sobe(p, 1.5)
	var gordo := (.26 + .3 * q) * (maxf(0, 1 - u * 3) if bateu else 1.0) * (1 - quebra)
	for i in 8:
		var g := i * MG_VOLTA / 8 + gira * .3 + MG_h(s, i) * .5
		var r := R * 1.35 + 1.2
		var y := 1.6 + 2.6 * MG_h(s + 1, i)
		MG_fio(Vector3(p.x + cos(g) * r, p.y + y, p.z + sin(g) * r), miolo, {c = Vector3(p.x + cos(g + 1.5) * r * .62, p.y + y * .7 + 1, p.z + sin(g + 1.5) * r * .62), esp = .24, espB = .03, cor = MG_x(P.prende, .9), escuro = .92, forma = 2, ate = traco, de = trava(u * 2.5) if bateu else 0.0, alfa = 1 - quebra, torto = 0.0 if c.calmo else .07, fase = corre * 1.4 + i, s = s + i})
	MG_grao(miolo, gordo, {q = _deita(sin(gira), 1.2, cos(gira * .8)), estica = 1.25, cor = MG_x(P.prende, .16), aresta = mescla(P.prende, P.nucleo, .35 + .5 * q), escuro = 1.0})
	for i in 2:
		var v := Vector3(sin(gira * .9), .55, cos(gira * .9)) if i == 0 else Vector3(cos(gira * 1.2), -.4, sin(gira * 1.2))
		MG_anel(miolo, gordo * (2.1 + .7 * i), {q = MG_olha3(MG_une(v)), larg = .1, esp = .03, seg = 16, cor = linha, giro = gira, quebra = quebra, prog = traco, s = s + 5 + i})
	if c.graos and not bateu:
		for i in 44:
			var t := fmod(corre * (.3 + .25 * MG_h(s, i)) + MG_h(s + 2, i), 1.0)
			var g := MG_h(s + 3, i) * MG_VOLTA + t * t * 4
			var r := R * (1 - t) + .2
			MG_grao(Vector3(p.x + cos(g) * r, p.y + mistura(.2 + 2.4 * MG_h(s + 4, i), 1.5, t * t), p.z + sin(g) * r), .07 * sin(t * PI), {estica = 2.0, q = MG_olha(-sin(g), 0, cos(g)), cor = P.prende, alfa = traco * (1 - quebra)})
	if bateu and u < 1:
		var b := (1 - u) * (1 - u)
		var cor := mescla(P.nucleo, P.fere, trava(u * 9))
		for i in 4: MG_anel(MG_sobe(p, .2 + i * .85), (m.rFim + .2) * (.35 + .65 * sqrt(trava(u * 5))) * (1 - .12 * i), {larg = .5 - .06 * i, esp = .06 * (1 - u) + .012, incl = .6, seg = 28, cor = mescla(cor, P.prende, .75) if i % 2 else cor, sinal = P.fere, escuro = .35, n = 0 if i % 2 else 9, giro = corre * (1 if i % 2 else -1), alfa = b, quebra = u * .5, s = s + i})
		MG_racha(miolo, MG_X, MG_Z, .2, m.rFim * trava(u * 4), 10, {torto = .4, esp = .06 * (1 - u), cor = cor, alfa = b, s = s + 9})
		MG_grao(miolo, .8 * b, {cor = mescla(P.nucleo, P.prende, trava(u * 6)), aresta = P.nucleo, alfa = b})
		if c.graos: MG_estouro(miolo, 34, u * (m.golpe + m.fim), 1, {abre = 6.0, sobe = 5.0, tam = .13, cor = cor, s = s})
	MG_luz(m.id, MG_sobe(p, 1.8), R + 5, mescla(P.nucleo, P.fere, trava(u * 2)) if bateu else w.lume, 2.4 * pow(1 - u, 2.5) if bateu else (.5 * traco + .55 * q + .5 * pisca) * (1 - quebra))
	if not bateu: MG_luz(str(m.id) + ".1", em.call(a, R, 1.2), 4.5, P.saida, .8 * traco * some)

# Coroa: até três anéis em volta do corpo, cada um na sua altura, inclinação e velocidade. aneis: quantos, a começar pelo do meio.
static func _coroa(m: Dictionary, c: Dictionary) -> void:
	var w := MG_momento(m, c)
	var P: Dictionary = w.P
	var p: Vector3 = m.p
	var r: float = m.r
	var alto: float = m.alto
	var s: float = m.s
	var gira: float = w.gira
	var corre: float = w.corre
	var quebra: float = w.quebra
	var traco: float = w.traco
	var L := [[.12, 1.0, .36, 9, .2, .06, .5], [.54, 1.32, .42, 14, -.13, .19, -.36], [.98, .82, .28, 8, .05, -.24, .75]]
	var tem_ := func(i: int) -> bool: return [1, 0, 2].find(i) < m.aneis
	var pulsa: float = .8 if c.calmo else .7 + .3 * sin(m.idade * 2.2)
	for i in 3:
		if not tem_.call(i): continue
		var l: Array = L[i]
		var g := gira * .4 + i * 2
		var C := cos(g)
		var S := sin(g)
		MG_anel(MG_sobe(p, l[0] * alto + .15), r * l[1], {q = _deita(l[4] * C - l[5] * S, 1, l[4] * S + l[5] * C), larg = l[2], esp = .05 - .006 * i, incl = .25 + i * .25, seg = 36 - i * 6, cor = P.prende, sinal = MG_x(P.fere, pulsa), escuro = .5, giro = gira * l[6], quebra = quebra, prog = trava(traco * 1.8 - i * .4), n = l[3], s = s + i})
	for j in 2:
		if not (tem_.call(j) and tem_.call(j + 1)): continue
		for i in 4:
			var g := i * MG_VOLTA / 4 + gira * .5 + j
			var q := func(k: int) -> Vector3: return Vector3(p.x + cos(g + k * .9) * r * L[j + k][1], p.y + L[j + k][0] * alto + .15, p.z + sin(g + k * .9) * r * L[j + k][1])
			MG_fio(q.call(0), q.call(1), {esp = .022, cor = P.prende, alfa = .75 * (1 - quebra), ate = traco, torto = .2, fase = corre * .8, s = s + i + j * 5})
	if c.graos:
		for i in 18:
			var t := fmod(corre * .3 + MG_h(s, i), 1.0)
			var g := MG_h(s + 1, i) * MG_VOLTA + t * 3
			MG_grao(Vector3(p.x + cos(g) * r * 1.1, p.y + t * alto * 1.15, p.z + sin(g) * r * 1.1), .06 * sin(t * PI), {estica = 1.8, cor = P.prende if i % 3 else P.fere, alfa = traco * (1 - quebra)})
	MG_luz(m.id, MG_sobe(p, alto * .6), 10, w.lume, (.75 + .2 * pulsa) * traco * (1 - quebra))
