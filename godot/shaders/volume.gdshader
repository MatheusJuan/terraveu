// Luz no ar (FRAG.volume): caminha pelo raio de visão perguntando ao mapa do sol onde ele chega. É o que recorta os feixes entre copas, troncos e barrancos. Metade do tamanho, como no jogo.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
#include "comum.gdshaderinc"
#include "sol.gdshaderinc"
uniform sampler2D cena : filter_nearest, repeat_disable; // no alfa, a profundidade
uniform sampler2D uMapa : filter_nearest, repeat_disable;
uniform mat4 uSM;
uniform mat4 uOlho; // da câmera para o mundo
uniform vec2 uTang; // tangente de meio campo de visão, na largura e na altura
uniform vec2 uPlanos; // perto e longe da câmera
uniform float uForca = 0.;
uniform int passos = 10;
float luz_em(vec3 q) {
	vec3 c = (uSM * vec4(q, 1.)).xyz; c.xy = dobra(c.xy); if (any(greaterThan(abs(c.xy), vec2(1.))) || c.z < 1. || c.z > 420.) return 1.;
	vec2 g = textureLod(uMapa, vec2(.5 + .5 * c.x, .5 - .5 * c.y), 0.).rg; float d = g.r + g.g; return d <= 0. || c.z - .84 <= d ? 1. : 0.; // .84: o .002 do jogo em 419 blocos
}
void fragment() {
	float z = textureLod(cena, UV, 0.).a; vec3 cam = uOlho[3].xyz, v = mat3(uOlho) * vec3((UV.x * 2. - 1.) * uTang.x, (1. - UV.y * 2.) * uTang.y, -1.); float r = length(v), d = uPlanos.x * uPlanos.y / (z * (uPlanos.y - uPlanos.x) + uPlanos.x) * r; vec3 dir = v / r;
	float passo = min(d, 64.) / float(passos), j = ign(FRAGCOORD.xy), sol = 0., ar = 0.;
	for (int i = 0; i < passos; i++) { vec3 q = cam + dir * (passo * (float(i) + j)); float dens = exp(-max(q.y - 40., 0.) * .07); sol += luz_em(q) * dens * passo; ar += dens * passo; }
	float g = max(dot(dir, uLuz), 0.), fase = .3 + 2.4 * g * g * g;
	COLOR = vec4((uLuzCor * sol * fase * .0062 + uAmb * ar * .0006) * uForca, 1.);
}
