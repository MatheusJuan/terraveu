class_name PosesVeu
# Porte das poses de src/frentes/70-inimigos-*.js: IN_poseVigia, IN_poseVulto, IN_poseCisma e IN_poseArauto.
# Cada uma escreve as matrizes das juntas em M e devolve as juntas escondidas. e: estado visual, só do desenho.

const TIRAS := 7
static var SUMIDO := {} # vem antes de JUNTAS: _juntas() a preenche
static var JUNTAS := _juntas() # tipo → junta → peça
static var POSES := {"vigia": vigia, "vulto": vulto, "cisma": cisma, "arauto": arauto}
static var RITMO := {"cisma": ritmo_cisma}
static func _juntas() -> Dictionary:
	var vu := {"tronco": "tronco", "capuz": "capuz", "rosto": "rosto", "mangaD": "mangaD", "mangaE": "mangaD", "foicesD": "foices", "foicesE": "foices"}
	for i in TIRAS: vu.merge({"fita%d" % i: "fita", "ponta%d" % i: "ponta"})
	for j in vu: SUMIDO[j] = true
	return {
		"vigia": {"base": "base", "coluna": "coluna", "prisma": "prisma", "lente": "lente", "palC": "palC", "palB": "palB", "aro0": "aro", "aro1": "aro", "aro2": "aro"},
		"vulto": vu,
		"cisma": {"corpoD": "corpoD", "corpoE": "corpoE", "bracoD": "bracoD", "bracoE": "bracoE", "punhoD": "punho", "punhoE": "punho", "pernaD": "perna", "pernaE": "perna", "pontos": "pontos"},
		"arauto": {"manto": "manto", "gola": "gola", "cabeca": "cabeca", "haste": "haste", "bandeira": "pano", "mangaD": "manga", "mangaE": "manga", "maoD": "mao", "maoE": "mao"},
	}
static func um(_v: float) -> float: return 1.0
static func ritmo_cisma(v: float) -> float: return 1.1 + v * .35
static func desenha(m: Dictionary, t: float) -> void:
	var dt := Ve.trava(t - m.get("_t", t), 0, .1)
	m._t = t
	var e := Ve.visual(m, dt, RITMO.get(m.t, um))
	var fora: Dictionary = POSES[m.t].call(e, m, t, e.M)
	Ve.desenha(m.t, JUNTAS[m.t], e.M, Mat.monta(m.p[0], m.p[1], m.p[2], 0, m.yaw, 0), Ve.luz(m.p[0], m.p[1] + m.h * .6, m.p[2]), fora, Ve.DOR if m.dor > 0 else null)
static func _passou(e: Dictionary, t: float) -> float:
	var dt := Ve.trava(t - e.get("t0", t), 0, .1)
	e.t0 = t
	return dt
static func _frente(m: Dictionary) -> float:
	var v: Vector3 = m.get("v", Vector3.ZERO)
	return -(v.x * sin(m.get("yaw", 0)) + v.z * cos(m.get("yaw", 0)))

# Olho aberto e aro alinhado enquanto mira; parado quando trava; coice no disparo; pálpebra caída e aro bambo enquanto esfria.
static func vigia(e: Dictionary, m: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _passou(e, t)
	var s: float = e.s
	var fz: String = m.get("fz", "dorme")
	var T: float = m.get("fzT", 0.0)
	var mira := fz in ["mira", "trava"]
	var tiro := fz == "dispara"
	var esfria := fz == "esfria"
	var dor: float = e.dor
	var abre := Ve.seguir(e, "abre", 1.0 if mira or tiro else .75 if fz == "desperta" else .3 if esfria else .06, 20 if tiro else 8, dt)
	var alinha := Ve.seguir(e, "alinha", Ve.suave(.2, 1.2, T) if fz == "mira" else 1.0 if fz == "trava" or tiro else 0.0, 9, dt)
	var coice := Ve.suave(0, .06, T) * (1 - .6 * Ve.suave(.1, .6, T)) if tiro else 0.0
	var folego := sin(t * 1.3 + s)
	var solto := 1 - alinha
	Ve.por(M, "base", "", 0, 0, 0)
	Ve.por(M, "coluna", "base", 0, .3, 0, coice * .1, 0, 0, Vector3(1 + folego * .012, 1, 1 + folego * .012))
	# A cabeça gira livre no pescoço; o corpo não sai do lugar. m.olha: [giro, inclinação] no mundo.
	var yaw: float = m.get("yaw", 0.0)
	var olha: Array = m.get("olha", [yaw, 0.0])
	var cai := .3 * Ve.suave(0, .3, T) * (1 - Ve.suave(1, 1.5, T)) if esfria else 0.0
	var k := 1 - exp(-dt * (24 if mira or tiro else 6))
	var gy: float = e.get("gy", 0.0)
	e.gy = gy + Ve.voltas(olha[0] - yaw - gy) * k
	e.gx = e.get("gx", 0.0) + (olha[1] - e.get("gx", 0.0)) * k
	var treme := sin(t * 55) * .012 if fz == "trava" else 0.0
	Ve.por(M, "cabeca", "base", treme + dor * sin(t * 40) * .03, IN_OLHO_V + folego * .025 * solto, coice * .16, 0, e.gy, 0)
	Ve.por(M, "prisma", "cabeca", 0, 0, 0, e.gx - cai + folego * .03 * solto + dor * .15, 0, 0, 1 + (.04 if fz == "trava" else 0.0))
	Ve.por(M, "lente", "prisma", 0, 0, 0, 0, 0, 0, Vector3(.55 + abre * .75 + coice * .5, .6 + abre * .4, 1))
	for l in [1, -1]: Ve.por(M, "palC" if l > 0 else "palB", "prisma", 0, l * abre * .05, .06 + abre * .04, l * abre * .98)
	e.giro = e.get("giro", 0.0) + dt * (.35 + 2.6 * (1 - alinha if fz == "mira" else 0.0)) * (0 if fz == "trava" or tiro else 1)
	var g := Ve.mistura(e.giro, floorf(e.giro / (Ve.VOLTA / 3) + .5) * Ve.VOLTA / 3, alinha)
	for i in 3:
		var bambo := solto * (.05 * sin(t * .9 + i * 2.1 + s) + (.16 * sin(i * 2 + 1) if esfria else 0.0))
		var fora := 1 - .07 * alinha + coice * .16 + dor * .06
		Ve.por(M, "aro%d" % i, "prisma", 0, 0, .04 + bambo * .6 + coice * .1, bambo, 0, g + i * Ve.VOLTA / 3, Vector3(fora, fora, 1))
	return {}
const IN_OLHO_V := 1.2

static func vulto(e: Dictionary, m: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _passou(e, t)
	var s: float = e.s
	var fz: String = m.get("fz", "ronda")
	var k := Inimigos.IN_inteiro(m)
	if k < .02: return SUMIDO
	var arma := Ve.seguir(e, "arma", 1.0 if fz == "arma" else .55 if fz == "surge" else 0.0, 16 if fz == "arma" else 10, dt)
	var corta := Ve.seguir(e, "corta", 1.0 if fz == "golpe" else 0.0, 34 if fz == "golpe" else 7, dt)
	var mole := Ve.seguir(e, "mole", 1.0 if fz == "atordoa" else .35 if fz == "recua" else 0.0, 7, dt)
	var vf := Ve.seguir(e, "vf", _frente(m), 4, dt)
	var onda := sin(t * 1.7 + s)
	# Ao passar pelo rasgo ele se estreita até virar uma linha em pé.
	Ve.por(M, "raiz", "", e.dor * sin(t * 42) * .04, .72 + onda * .05 - mole * .16 + arma * .1 - corta * .12 - m.get("degrau", 0.0), 0, 0, 0, 0, Vector3(maxf(.03, k), 1 + (1 - k) * .35, maxf(.03, k)))
	Ve.por(M, "tronco", "raiz", 0, 0, 0, Ve.trava(vf * -.09, -.3, .3) + arma * .24 - corta * .5 + mole * -.38 + onda * .03, corta * .28, mole * .16 * sin(t * 5))
	Ve.por(M, "capuz", "tronco", 0, .44, -.02, arma * -.12 + corta * .3 + mole * -.42 + sin(t * .9 + s) * .05, sin(t * .6 + s) * .16 * (1 - arma) * (1 - corta), mole * .22 + sin(t * 1.1 + s) * .04)
	Ve.por(M, "rosto", "capuz", 0, 0, 0)
	for l: int in [1, -1]:
		var n := "D" if l > 0 else "E"
		var sobe := Ve.mistura(.42 + .1 * sin(t * 1.4 + s + l), 2.7, arma) * (1 - corta) + corta * .55 - mole * .3
		var abre := l * (.34 + arma * .3 - corta * .5 + mole * .15)
		Ve.por(M, "manga" + n, "tronco", l * .3, .37, -.02, sobe, 0, abre)
		Ve.por(M, "foices" + n, "manga" + n, 0, -.36, -.01, Ve.mistura(.35, -.5, arma) + corta * .9, 0, abre * -.4, 1 + arma * .15)
	for i in TIRAS:
		var a := i * Ve.VOLTA / TIRAS + .22
		var q := sin(t * 2.1 + i * 1.7 + s)
		Ve.por(M, "fita%d" % i, "tronco", sin(a) * .17, -.08, cos(a) * .15, -(.24 + q * .06) + cos(a) * (Ve.trava(vf * -.12, -.5, .5) + corta * .5), a, 0)
		Ve.por(M, "ponta%d" % i, "fita%d" % i, 0, -.3, 0, .16 + q * .14 + cos(a) * Ve.trava(vf * -.1, -.4, .4), 0, q * .1)
	return {}

static func cisma(e: Dictionary, m: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _passou(e, t)
	var s: float = e.s
	var fz: String = m.get("fz", "anda")
	var T: float = m.get("fzT", 0.0)
	var so: int = m.get("parte", 0)
	var esc: float = Inimigos.IN_META.escala if so else 1.0
	var ph: float = e.fase
	var anda := Ve.suave(.08, .7, e.v / esc)
	var dor: float = e.dor
	var cheia: float = m.d.vida if m.get("d") else 1.0
	var gasto := 0.0 if so else 1 - Ve.trava(m.get("vida", cheia) / cheia)
	var arma := Ve.seguir(e, "arma", 1.0 if fz == "arma" else 0.0, 14 if so else 6, dt)
	var bate := Ve.seguir(e, "bate", 1.0 if fz == "volta" and T < .28 else 0.0, 26, dt)
	var cansa := Ve.seguir(e, "cansa", 1 - Ve.suave(.7, 1, T) if fz == "volta" and T > .28 else 0.0, 7, dt)
	var folego := sin(t * 1.5 + s)
	var pulo: float = e.ar
	var pouso: float = e.pouso
	var vy: float = m.v[1] if m.get("v") != null else 0.0
	Ve.por(M, "raiz", "", 0, (.04 if so else 0.0) - pouso * .05, 0, Ve.trava(-vy * .03, -.2, .2) * pulo, 0, dor * .1 * sin(t * 40), Vector3(esc * (1 + pouso * .08), esc * (1 - pouso * .1 + pulo * .06), esc * (1 + pouso * .08)))
	# A rachadura abre com o dano; cada metade balança no próprio tempo.
	var racha := .012 + gasto * .1 + arma * .03 + dor * .05 + bate * .04
	for l: int in [1, -1]:
		var n := "D" if l > 0 else "E"
		var q := Ve.passo(ph + (0.0 if l > 0 else .5), .6, .34)
		var sobe: float = maxf(0, 0.0 if q.chao else q.y) * anda
		var pe := pulo * .1 if so else sobe * .14
		var centro := -l * .3 if so else 0.0
		Ve.por(M, "corpo" + n, "raiz", centro + l * racha, .3 + folego * .012 + pe * .5 - cansa * .07 - bate * .08, bate * -.12, arma * .16 - bate * .42 + cansa * .2 + anda * .04, 0, l * (racha * -.5 + sobe * .1) + (l * .1 + sin(t * 7 + s) * .03 * (1 - pulo) if so else sin(Ve.VOLTA * ph) * .04 * anda))
		var ergue := Ve.mistura(.12 + (-1 if q.chao else 1) * .2 * anda * l * sin(Ve.VOLTA * ph), 2.2 if so else 2.85, arma) * (1 - bate) + bate * .7 + cansa * .1
		Ve.por(M, "braco" + n, "corpo" + n, l * .55, .62, -.02, ergue, 0, l * (.16 + arma * .12 - bate * .1))
		Ve.por(M, "punho" + n, "braco" + n, l * .08, -.34, -.03, arma * -.5 + bate * .4, 0, 0, 1 + arma * .12)
		Ve.por(M, "perna" + n, "raiz", centro + l * (.3 if so else .27), .3 + pe, q.z * anda * (.3 if so else 1.0) + (0.0 if so else (1 - anda) * l * -.03), pulo * -.35 if so else 0.0 if q.chao else -sin(q.k * PI) * .5 * anda, 0, 0)
	Ve.por(M, "pontos", "raiz", 0, .3 + folego * .012 - cansa * .07 - bate * .08, bate * -.12, arma * .16 - bate * .42 + cansa * .2, 0, 0, Vector3(1 + racha * 5, 1, 1 + racha * .4))
	if not so: return {}
	var o := "E" if so > 0 else "D"
	return {"corpo" + o: true, "braco" + o: true, "punho" + o: true, "perna" + o: true, "pontos": true}

static func arauto(e: Dictionary, m: Dictionary, t: float, M: Dictionary) -> Dictionary:
	var dt := _passou(e, t)
	var s: float = e.s
	var fz: String = m.get("fz", "guia")
	var liga := Ve.seguir(e, "liga", 1.0 if m.get("fios") else 0.0, 5, dt)
	var mole := Ve.seguir(e, "mole", 1.0 if fz == "atordoa" else 0.0, 9, dt)
	var sopra := Ve.seguir(e, "sopra", 1.0 if fz == "sopra" else 0.0, 8, dt)
	var solta := Ve.seguir(e, "solta", 1.0 if fz == "soprou" else 0.0, 26, dt)
	var vf := Ve.seguir(e, "vf", _frente(m), 4, dt)
	var folego := sin(t * 1.5 + s)
	var rege := sin(t * 3.1 + s)
	var pende := Ve.trava(vf * .07, -.2, .2)
	Ve.por(M, "manto", "", e.dor * sin(t * 41) * .03, .05 + folego * .02 - mole * .04 - m.get("degrau", 0.0), 0, pende + mole * .22 - sopra * .16 + solta * .2, 0, sin(t * 1.1 + s) * .03 + mole * .1 * sin(t * 6), Vector3(1 + folego * .012, 1 - mole * .06, 1 + folego * .012))
	Ve.por(M, "gola", "manto", 0, .92, .02)
	Ve.por(M, "cabeca", "gola", 0, .06, -.02, -.1 - liga * .14 - sopra * .3 + solta * .34 + mole * .55 + folego * .03, sin(t * .7 + s) * .2 * (1 - liga) * (1 - sopra), mole * .2, 1 + solta * .12)
	# A mão direita segura o estandarte; a esquerda rege quem está ligado.
	var ergue := liga * .16 + .02 * folego - mole * .1
	Ve.por(M, "haste", "manto", Inimigos.IN_X_HASTE, 1.02 + ergue, -.1, -.05 + mole * -.3 + solta * .3 - pende, 0, mole * -.3 - sin(t * 1.1 + s) * .03)
	Ve.por(M, "bandeira", "haste", 0, .57, -.02, .05 + Ve.trava(vf * .16, -.6, .6) + sin(t * 1.9 + s) * .07, sin(t * 1.2 + s) * .08, 0)
	Ve.por(M, "mangaD", "manto", .27, .82, -.02, 1.0 + ergue * .8, 0, .5)
	Ve.por(M, "maoD", "mangaD", 0, -.3, 0, .2)
	Ve.por(M, "mangaE", "manto", -.27, .82, -.02, Ve.mistura(.5, 1.9 + rege * .3, liga) + sopra * .6 - mole * .4, 0, -.3 - liga * (.25 + .2 * cos(t * 3.1 + s)))
	Ve.por(M, "maoE", "mangaE", 0, -.3, 0, -.3 * liga + rege * .3 * liga)
	return {}
