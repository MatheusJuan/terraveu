class_name Ceu
# Hora do dia → cores do céu, da luz e da névoa. É a conta de Render.ceu e do ar dos biomas (src/render.js e src/jogo.js).
# conta() só enche u; quem muda o ar (biomas, tempestade) mexe em u, e publica() manda tudo para os sombreadores uma vez por quadro.
# t de 0 a 1: 0 nasce o sol, .25 meio-dia, .5 põe-se.

var sol := Vector3.UP
var luz := Vector3.UP
var luz_cor := Vector3.ZERO
var dia := 1.0
var noite := 0.0
var por := 0.0
var u := {} # os uniformes do jogo, com os mesmos nomes
const PANTANO := {"uZen": [Vector3(.015, .16, .055), .94], "uHor": [Vector3(.22, .62, .12), .94], "uAmb": [Vector3(.12, .3, .1), .7], "uSolCor": [Vector3(1.4, 2.6, .7), .8], "uLuzCor": [Vector3(1.1, 1.9, .65), .55]}
const VULCAO := {"uZen": [Vector3(.10, .008, .006), .94], "uHor": [Vector3(.72, .10, .025), .94], "uAmb": [Vector3(.3, .09, .06), .7], "uSolCor": [Vector3(3.2, .75, .25), .8], "uLuzCor": [Vector3(1.9, .62, .35), .55]}

# nev: densidade da névoa pela distância de visão.
func conta(t: float, nev: float) -> void:
	var a := t * TAU
	var e := sin(a)
	sol = Vector3(cos(a), e, .32).normalized()
	dia = smoothstep(-.04, .34, sol.y)
	noite = 1.0 - smoothstep(-.16, .06, sol.y)
	por = exp(-pow((sol.y - .02) / .15, 2))
	var mistura := func(n: Vector3, p: Vector3, d: Vector3) -> Vector3: return n * (1 - dia) * (1 - por * .6) + d * dia + p * por * (1 - dia * .65)
	u = {
		"uZen": mistura.call(Vector3(.006, .010, .032), Vector3(.07, .09, .24), Vector3(.085, .25, .60)),
		"uHor": mistura.call(Vector3(.014, .028, .058), Vector3(.34, .22, .26), Vector3(.42, .66, .84)),
		"uAmb": mistura.call(Vector3(.034, .050, .098), Vector3(.18, .15, .20), Vector3(.27, .37, .50)),
		"uPor": Vector3(1.15, .40, .16) * por * .75,
		"uSolCor": Vector3(3.3, 2.75 - por * 1.1, 2.15 - por * 1.5) * smoothstep(-.1, .12, sol.y),
	}
	var de_dia := sol.y > -.03
	luz = sol if de_dia else -sol
	if not de_dia: luz.y = maxf(luz.y, .12)
	luz = luz.normalized()
	u.uLuzCor = Vector3(2.25, 1.95 - por * .7, 1.55 - por) * smoothstep(-.03, .2, sol.y) * .95 if de_dia else Vector3(.17, .24, .42) * (1.0 - smoothstep(-.2, -.05, sol.y))
	u.merge({"uSol": sol, "uLuz": luz, "uNoite": noite, "uNev": nev, "uBruma": .1 + por * .4 + noite * .16, "uFecha": 0.0, "uCob": 0.0, "uCorT": Vector3.ZERO})

# O ar de um bioma raro: f de 0 a 1. ar: { uniforme: [cor, peso] }.
func tinge(ar: Dictionary, f: float, nev: float) -> void:
	for k in ar: u[k] = u[k].lerp(ar[k][0] * maxf(.25, dia), f * ar[k][1])
	u.uNev = lerpf(u.uNev, maxf(u.uNev, nev), f)
	u.uBruma = lerpf(u.uBruma, .75, f)

func publica() -> void:
	luz_cor = u.uLuzCor
	for k in u: RenderingServer.global_shader_parameter_set(k, u[k])

# Tudo de uma vez, para quem não tem tempestade. vulcao: quanto do ar do vulcão chega aqui, de 0 a 1.
func aplicar(t: float, nev: float, vulcao := 0.0) -> void:
	conta(t, nev)
	if vulcao > .01: tinge(VULCAO, vulcao, .0085)
	publica()
