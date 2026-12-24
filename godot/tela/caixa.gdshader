shader_type canvas_item;
render_mode unshaded;
// A caixa de um elemento: sombra, camadas de fundo, sombra de dentro e borda, na ordem em que o navegador pinta. Cores como estão no CSS, sem conversão.
uniform vec2 tam;
uniform vec4 raio;   // cantos: cima-esquerda, cima-direita, baixo-direita, baixo-esquerda
uniform vec4 bor;    // cima, direita, baixo, esquerda
uniform vec4 bco[4];
uniform int ns = 0;
uniform vec4 som[4];  // x, y, desfoque, folga
uniform vec4 somc[4];
uniform float somd[4]; // 1 = de dentro
uniform int nc = 0;
uniform vec4 cam[10]; // tipo (0 cor, 1 linear, 2 radial, 3 cônico), primeira parada, quantas, repete
uniform vec4 geo[10]; // retângulo da camada
uniform vec4 dir[10]; // linear: direção e comprimento; radial: centro e raios; cônico: centro e giro
uniform vec4 cor[48];
uniform float pos[48];
uniform int masn = 0; // 1 = a camada 0 é a máscara
uniform float masx = 1.0; // quem herda a máscara do pai e está esticado por scaleX
varying vec2 p;

void vertex() { p = VERTEX; }

float ret(vec2 q, vec2 a, vec2 b, vec4 r) { // distância até o retângulo arredondado de a a b
	vec2 m = (a + b) * .5, h = (b - a) * .5; q -= m;
	float k = q.x > 0. ? (q.y > 0. ? r.z : r.y) : (q.y > 0. ? r.w : r.x);
	k = min(k, min(h.x, h.y));
	vec2 d = abs(q) - h + k;
	return min(max(d.x, d.y), 0.) + length(max(d, vec2(0.))) - k;
}
float erf_(float x) { float s = sign(x); x = abs(x); float t = 1. / (1. + .47047 * x); return s * (1. - t * (.3480242 + t * (-.0958798 + t * .7478556)) * exp(-x * x)); }
float mancha(float d, float desf) { return desf < .5 ? clamp(.5 - d, 0., 1.) : .5 - .5 * erf_(d / (desf * .7071)); }
vec4 sobre(vec4 f, vec4 c, float a) { c.a *= a; c.rgb *= c.a; return c + f * (1. - c.a); }

vec4 parada(int i, float t) {
	int a = int(cam[i].y), n = int(cam[i].z);
	if (cam[i].w > .5) { float ini = pos[a], per = pos[a + n - 1] - ini; t = ini + mod(t - ini, max(per, 1e-5)); }
	vec4 c = cor[a]; c.rgb *= c.a;
	if (t <= pos[a]) return c;
	for (int k = a + 1; k < a + n; k++) {
		vec4 d = cor[k]; d.rgb *= d.a;
		if (t < pos[k]) return mix(c, d, (t - pos[k - 1]) / max(pos[k] - pos[k - 1], 1e-5));
		c = d;
	}
	return c;
}
vec4 camada(int i, vec2 o) {
	vec4 g = geo[i]; vec2 q = o - g.xy; int k = int(cam[i].x);
	if (k == 0) { vec4 c = cor[int(cam[i].y)]; c.rgb *= c.a; return c; }
	float t;
	if (k == 1) t = dot(q - g.zw * .5, dir[i].xy) / dir[i].z + .5;
	else if (k == 2) t = length((q - dir[i].xy) / max(dir[i].zw, vec2(1e-3)));
	else t = fract((atan(q.x - dir[i].x, -(q.y - dir[i].y)) - dir[i].z) / TAU);
	vec2 b = clamp(q + .5, 0., 1.) * clamp(g.zw - q + .5, 0., 1.);
	return parada(i, t) * b.x * b.y;
}

void fragment() {
	vec4 o = vec4(0.);
	float fora = ret(p, vec2(0.), tam, raio), cobre = clamp(.5 - fora, 0., 1.);
	for (int i = ns - 1; i >= 0; i--) if (somd[i] < .5) {
		vec4 s = som[i]; vec4 r = raio + vec4(s.w) * step(vec4(.01), raio);
		float d = ret(p - s.xy, vec2(-s.w), tam + s.w, max(r, vec4(0.)));
		o = sobre(o, somc[i], mancha(d, s.z) * (1. - cobre));
	}
	vec4 f = vec4(0.);
	for (int i = nc - 1; i >= 0; i--) { if (i == 0 && masn > 0) break; vec4 c = camada(i, p); f = c + f * (1. - c.a); }
	vec2 a = bor.wx, b = tam - bor.yz;
	vec4 ri = max(raio - vec4(max(bor.x, bor.w), max(bor.x, bor.y), max(bor.z, bor.y), max(bor.z, bor.w)), vec4(0.));
	float dentro = ret(p, a, b, ri), miolo = clamp(.5 - dentro, 0., 1.);
	for (int i = ns - 1; i >= 0; i--) if (somd[i] > .5) {
		vec4 s = som[i]; float d = ret(p - s.xy, a + s.w, b - s.w, max(ri - vec4(s.w), vec4(0.)));
		f = sobre(f, somc[i], (1. - mancha(d, s.z)) * miolo);
	}
	if (bor.x + bor.y + bor.z + bor.w > 0.) {
		// O lado é o de quem está mais perto, na proporção da largura de cada borda.
		vec4 d = vec4(p.y, tam.x - p.x, tam.y - p.y, p.x) / max(bor, vec4(1e-4)); vec4 c = bco[0]; float m = d.x;
		if (d.y < m) { m = d.y; c = bco[1]; } if (d.z < m) { m = d.z; c = bco[2]; } if (d.w < m) { c = bco[3]; }
		f = sobre(f, c, 1. - miolo);
	}
	o = f * cobre + o * (1. - f.a * cobre);
	if (masn > 0) o *= camada(0, vec2(p.x * masx, p.y)).a;
	COLOR = vec4(o.rgb / max(o.a, 1e-4), o.a * COLOR.a);
}
