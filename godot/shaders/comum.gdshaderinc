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
global uniform float uFecha; // quanto o tempo fechou o céu, e com que cor
global uniform vec3 uCorT;
global uniform float uCob;
global uniform float uMolha;
global uniform float uPingo;
global uniform float uMao; // a lanterna na mão e onde ela está
global uniform vec3 uMaoP;
global uniform int uMgN; // luzes de magia: lugar e 1 / raio², cor. O Godot não aceita lista em uniforme global.
global uniform vec4 uMgP0;
global uniform vec4 uMgP1;
global uniform vec4 uMgP2;
global uniform vec4 uMgP3;
global uniform vec4 uMgP4;
global uniform vec4 uMgC0;
global uniform vec4 uMgC1;
global uniform vec4 uMgC2;
global uniform vec4 uMgC3;
global uniform vec4 uMgC4;
global uniform sampler2D uRuido : filter_linear_mipmap, repeat_enable;

global uniform float uAlcance; // até onde vai a sombra: min(chunks × 16, 120), o R do jogo

// De onde o motor consulta a sombra, com o viés de sombra() em src/render.js: um pouco na direção da face, um quarto de bloco na do sol, e mais com a distância. O viés do motor cresce dez vezes de uma faixa para a outra; por isso fica em zero.
// l: distância à câmera no plano da luz, de 0 a 1. De .85 em diante a sombra some.
float longe_da_sombra(vec3 w, vec3 cam) { vec3 v = w - cam; return length(v - uLuz * dot(v, uLuz)) / uAlcance; }
vec3 onde_ha_sombra(vec3 w, vec3 n, float l) { return w + n * (.035 + .3 * l) + uLuz * (.2514 + .5028 * l); }

float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

vec3 ceuBase(vec3 d) {
	float y = max(d.y, 0.), s = max(dot(d, uSol), 0.);
	vec3 c = mix(uHor, uZen, 1. - exp(-y * 3.4));
	c += uPor * (pow(s, 3.) * .8 + .2) * exp(-y * 5.5);
	return mix(c + uSolCor * (pow(s, 260.) * .22 + pow(s, 24.) * .05), uCorT, uFecha);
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

vec3 magia(vec4 p, vec4 c, vec3 w, vec3 N, bool planta) { vec3 d = p.xyz - w; float r = dot(d, d), k = 1. - r * p.w; return k > 0. ? c.rgb * k * k * (planta ? .55 : .12 + .88 * max(dot(N, d) * inversesqrt(r + .02), 0.)) : vec3(0.); }

// L: céu, luz quente, luz fria e oclusão do canto, de 0 a 1. fixa: tudo o que não depende da sombra. sol: o que ela pode apagar.
void iluminar(vec3 alb, vec3 N, vec3 w, vec3 cam, vec4 L, float esp, float emi, bool planta, out vec3 fixa, out vec3 sol) {
	vec3 V = normalize(cam - w); float ceu = L.x * L.x * (.35 + .65 * L.x), ao = L.a, nl = dot(N, uLuz), dif = planta ? .42 + .3 * max(nl, 0.) : max(nl, 0.);
	vec3 amb = uAmb * mix(.62, 1.12, N.y * .5 + .5) * ceu * ao + uLuzCor * .045 * ceu * max(0., -N.y * .5 + .6);
	float q = L.y * L.y * (.25 + .75 * L.y), f = L.z * L.z * (.25 + .75 * L.z); q *= .94 + .06 * sin(uTempo * 9. + w.x * 2. + sin(uTempo * 5.));
	float dm = length(uMaoP - w), lm = uMao * clamp(1. - dm / 13., 0., 1.) * mix(.45, 1., smoothstep(.8, 3., dm)) * (1. - .6 * ceu * (1. - uNoite)); q = max(q, lm * lm * (.3 + .7 * lm) * (.55 + .45 * max(dot(N, V), 0.)));
	vec3 bl = (vec3(1.95, 1.15, .56) * q + vec3(.32, 1.0, 1.45) * f) * (.35 + .65 * ao);
	fixa = alb * (amb + bl + vec3(.012, .013, .02) * ao) + alb * emi * 3.2;
	fixa += ceuBase(normalize(reflect(-V, N) * vec3(1., .8, 1.) + vec3(0., .15, 0.))) * pow(1. - max(dot(N, V), 0.), 5.) * esp * ceu * ao * .6;
	if (uMgN > 0) {
		vec3 mg = magia(uMgP0, uMgC0, w, N, planta); if (uMgN > 1) mg += magia(uMgP1, uMgC1, w, N, planta); if (uMgN > 2) mg += magia(uMgP2, uMgC2, w, N, planta); if (uMgN > 3) mg += magia(uMgP3, uMgC3, w, N, planta); if (uMgN > 4) mg += magia(uMgP4, uMgC4, w, N, planta);
		fixa += alb * mg / (1. + .22 * max(mg.r, max(mg.g, mg.b))) * (.45 + .55 * ao);
	}
	sol = alb * uLuzCor * dif; float g = mix(10., 150., esp * esp);
	if (planta) sol += alb * uLuzCor * pow(max(dot(-V, uLuz), 0.), 5.) * .9;
	else sol += uLuzCor * pow(max(dot(N, normalize(V + uLuz)), 0.), g) * esp * esp * g * .012;
	sol *= smoothstep(.45, .9, L.x);
}
