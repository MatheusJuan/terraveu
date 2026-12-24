// Luz no ar (FRAG.volume): caminha pelo raio de visão perguntando se o sol chega ali. No jogo a resposta vem do mapa de sombra; o Godot não o empresta a um passe assim.
// Aqui ela vem do mapa do céu (Clima.topo): de cada ponto, quatro passos na direção do sol, e está na sombra quem passa por baixo do topo de uma coluna.
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, blend_add, depth_draw_never, depth_test_disabled, cull_disabled;
#include "comum.gdshaderinc"
#include "quadra.gdshaderinc"
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
uniform sampler2D uTopo : filter_nearest, repeat_enable;
uniform float uForca = 0.;
uniform int passos = 10;
uniform bool tapa = false; // o mapa do céu já descreve este mundo
void vertex() { POSITION = vec4(VERTEX.xy * 2., CLIP_SPACE_FAR, 1.); }
void fragment() {
	vec4 p = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2. - 1., max(textureLod(uProf, SCREEN_UV, 0.).r, 1e-6), 1.); vec3 cam = CAMERA_POSITION_WORLD, v = (INV_VIEW_MATRIX * vec4(p.xyz / p.w, 1.)).xyz - cam; float d = length(v); vec3 dir = v / max(d, 1e-4);
	float passo = min(d, 64.) / float(passos), j = parte_da_quadra(FRAGCOORD.xy), sol = 0., ar = 0.;
	for (int i = 0; i < passos; i++) {
		vec3 q = cam + dir * passo * (float(i) + j); float luz = 1.;
		if (tapa) for (int k = 0; k < 4; k++) { vec3 s = q + uLuz * (1.2 + float(k * k) * 2.6 + j); vec2 longe = abs(s.xz - cam.xz); if (max(longe.x, longe.y) < 31. && s.y < abs(texelFetch(uTopo, ivec2(floor(s.xz)) & ivec2(63), 0).x)) { luz = 0.; break; } }
		float dens = exp(-max(q.y - 40., 0.) * .07); sol += luz * dens * passo; ar += dens * passo;
	}
	float g = max(dot(dir, uLuz), 0.), fase = .3 + 2.4 * g * g * g;
	ALBEDO = media_da_quadra((uLuzCor * sol * fase * .0062 + uAmb * ar * .0006) * uForca, FRAGCOORD.xy); ALPHA = 1.;
}
