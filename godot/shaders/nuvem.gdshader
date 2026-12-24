// As nuvens saem num quadro menor (um terço), como no jogo, e o céu as lê borradas.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
#include "comum.gdshaderinc"
#include "nuvens.gdshaderinc"
uniform mat4 para_mundo; // da tela para a direção no mundo
uniform vec3 cam;
uniform int passos = 14;
void fragment() {
	vec4 p = para_mundo * vec4(UV.x * 2. - 1., 1. - UV.y * 2., 1., 1.); vec3 d = normalize(p.xyz); float j = ign(FRAGCOORD.xy);
	vec4 n = nuvens(cam, d, passos, j); COLOR = vec4(n.rgb + veu(d, passos, j) * (1. - n.a), n.a);
}
