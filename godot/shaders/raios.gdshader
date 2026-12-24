// Raios de sol (FRAG.raios): o brilho do céu aberto espalhado a partir do sol. No jogo é um passe de um quarto do tamanho; aqui é um plano na frente da câmera, que só existe com o sol na tela.
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, blend_add, depth_draw_never, depth_test_disabled, cull_disabled;
#include "quadra.gdshaderinc"
uniform sampler2D uCena : hint_screen_texture, filter_linear, repeat_disable;
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
uniform vec3 uTela; // lugar do sol e força
uniform int vel = 10; // os passos do jogo
uniform int passos = 5; // os daqui: a quadra os multiplica por quatro
void vertex() { POSITION = vec4(VERTEX.xy * 2., CLIP_SPACE_FAR, 1.); }
void fragment() {
	vec2 d = (uTela.xy - SCREEN_UV) / float(passos) * .85, p = SCREEN_UV + d * parte_da_quadra(FRAGCOORD.xy); float k = 1., perde = pow(.965, float(vel) / float(passos)); vec3 c = vec3(0.);
	for (int i = 0; i < passos; i++) { if (textureLod(uProf, p, 0.).r <= 0.) { float r = length((p - uTela.xy) * vec2(1.6, 1.)); c += min(textureLod(uCena, p, 0.).rgb, vec3(3.)) * k * exp(-r * 4.5); } p += d; k *= perde; }
	ALBEDO = media_da_quadra(c * uTela.z / float(passos) * .8, FRAGCOORD.xy); ALPHA = 1.;
}
