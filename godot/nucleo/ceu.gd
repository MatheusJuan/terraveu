class_name Ceu
# Hora do dia → cores do céu, da luz e da névoa. É a conta de Render.ceu e do ar dos biomas (src/render.js e src/jogo.js).
# t de 0 a 1: 0 nasce o sol, .25 meio-dia, .5 põe-se.

var sol := Vector3.UP
var luz := Vector3.UP
var luz_cor := Vector3.ZERO
var dia := 1.0
var noite := 0.0
const VULCAO := {"uZen": [Vector3(.10, .008, .006), .94], "uHor": [Vector3(.72, .10, .025), .94], "uAmb": [Vector3(.3, .09, .06), .7], "uSolCor": [Vector3(3.2, .75, .25), .8], "uLuzCor": [Vector3(1.9, .62, .35), .55]}

# nev: densidade da névoa pela distância de visão. vulcao: quanto do ar do vulcão chega aqui, de 0 a 1.
func aplicar(t: float, nev: float, vulcao := 0.0) -> void:
	var a := t * TAU
	var e := sin(a)
	sol = Vector3(cos(a), e, .32).normalized()
	dia = smoothstep(-.04, .34, sol.y)
	noite = 1.0 - smoothstep(-.16, .06, sol.y)
	var por := exp(-pow((sol.y - .02) / .15, 2))
	var mistura := func(n: Vector3, p: Vector3, d: Vector3) -> Vector3: return n * (1 - dia) * (1 - por * .6) + d * dia + p * por * (1 - dia * .65)
	var v := {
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
	v.uLuzCor = Vector3(2.25, 1.95 - por * .7, 1.55 - por) * smoothstep(-.03, .2, sol.y) * .95 if de_dia else Vector3(.17, .24, .42) * (1.0 - smoothstep(-.2, -.05, sol.y))
	var bruma := .1 + por * .4 + noite * .16
	if vulcao > .01:
		for k in VULCAO: v[k] = v[k].lerp(VULCAO[k][0] * maxf(.25, dia), vulcao * VULCAO[k][1])
		nev = lerpf(nev, maxf(nev, .0085), vulcao)
		bruma = lerpf(bruma, .75, vulcao)
	luz_cor = v.uLuzCor
	v.merge({"uSol": sol, "uLuz": luz, "uNoite": noite, "uNev": nev, "uBruma": bruma})
	for k in v: RenderingServer.global_shader_parameter_set(k, v[k])
