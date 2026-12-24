// A conta de luz, céu e névoa do jogo (src/render.js, COMUM e LUZES), escrita para o Godot com os mesmos nomes e números.
// O que muda: a sombra é a do motor. Por isso a luz sai em duas partes: a fixa vai em EMISSION e a do sol espera a sombra em light().
global uniform float uTempo;
global uniform vec3 uSol;
global uniform vec3 uLuz;
global uniform vec3 uLuzCor;
global uniform vec3 uSolCor;
global uniform vec3 uAmb;
global uniform vec3 uZen;
global uniform vec3 uHor;
global uniform vec3 uPor;
global uniform float uNev;
global uniform float uBruma;
global uniform float uAgua;
global uniform float uNoite;
global uniform float uCeuCam;
global uniform sampler2D uRuido : filter_linear_mipmap, repeat_enable;

float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

vec3 ceuBase(vec3 d) {
	float y = max(d.y, 0.), s = max(dot(d, uSol), 0.);
	vec3 c = mix(uHor, uZen, 1. - exp(-y * 3.4));
	c += uPor * (pow(s, 3.) * .8 + .2) * exp(-y * 5.5);
	return c + uSolCor * (pow(s, 260.) * .22 + pow(s, 24.) * .05);
}

// Névoa como multiplicação e soma (cor * passa + junta), para valer também sobre a luz do sol, que chega depois.
void nevoa(vec3 w, vec3 cam, float ceu, out vec3 passa, out vec3 junta) {
	vec3 v = w - cam; float d = length(v); vec3 dir = v / d; float luz = max(ceu, uCeuCam);
	if (uAgua > .5) {
		passa = exp(-d * vec3(.16, .055, .04));
		junta = vec3(.012, .115, .14) * (uAmb * 1.6 + uLuzCor * .12 + .01) * (.15 + .85 * uCeuCam) * (1. - exp(-d * .085));
		return;
	}
	float f = 1. - exp(-pow(d * uNev, 3.)), b = (1. - exp(-d * .02)) * exp(-max(w.y - 37., 0.) * .11) * uBruma, k = clamp(max(f, b), 0., 1.);
	dir.y = max(dir.y, .015); passa = vec3(1. - k); junta = ceuBase(normalize(dir)) * luz * luz * k;
}

// L: céu, luz quente, luz fria e oclusão do canto, de 0 a 1. fixa: tudo o que não depende da sombra. sol: o que ela pode apagar.
void iluminar(vec3 alb, vec3 N, vec3 w, vec3 cam, vec4 L, float esp, float emi, bool planta, out vec3 fixa, out vec3 sol) {
	vec3 V = normalize(cam - w); float ceu = L.x * L.x * (.35 + .65 * L.x), ao = L.a, nl = dot(N, uLuz), dif = planta ? .42 + .3 * max(nl, 0.) : max(nl, 0.);
	vec3 amb = uAmb * mix(.62, 1.12, N.y * .5 + .5) * ceu * ao + uLuzCor * .045 * ceu * max(0., -N.y * .5 + .6);
	float q = L.y * L.y * (.25 + .75 * L.y), f = L.z * L.z * (.25 + .75 * L.z); q *= .94 + .06 * sin(uTempo * 9. + w.x * 2. + sin(uTempo * 5.));
	vec3 bl = (vec3(1.95, 1.15, .56) * q + vec3(.32, 1.0, 1.45) * f) * (.35 + .65 * ao);
	fixa = alb * (amb + bl + vec3(.012, .013, .02) * ao) + alb * emi * 3.2;
	fixa += ceuBase(normalize(reflect(-V, N) * vec3(1., .8, 1.) + vec3(0., .15, 0.))) * pow(1. - max(dot(N, V), 0.), 5.) * esp * ceu * ao * .6;
	sol = alb * uLuzCor * dif; float g = mix(10., 150., esp * esp);
	if (planta) sol += alb * uLuzCor * pow(max(dot(-V, uLuz), 0.), 5.) * .9;
	else sol += uLuzCor * pow(max(dot(N, normalize(V + uLuz)), 0.), g) * esp * esp * g * .012;
	sol *= smoothstep(.45, .9, L.x);
}
