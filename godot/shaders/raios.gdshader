// Raios de sol (FRAG.raios): o brilho do céu aberto espalhado a partir do sol; o que tapa o céu (copa, tronco, morro) corta o feixe. Um quarto do tamanho, como no jogo.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
#include "comum.gdshaderinc"
uniform sampler2D cena : filter_linear, repeat_disable;
uniform sampler2D fundo : filter_nearest, repeat_disable; // a mesma imagem, sem misturar a profundidade dos vizinhos
uniform vec3 uTela; // lugar do sol e força
uniform int passos = 10;
void fragment() {
	vec2 d = (uTela.xy - UV) / float(passos) * .85, p = UV + d * ign(FRAGCOORD.xy); float k = 1.; vec3 c = vec3(0.);
	for (int i = 0; i < passos; i++) { if (textureLod(fundo, p, 0.).a <= 0.) { float r = length((p - uTela.xy) * vec2(1.6, 1.)); c += min(textureLod(cena, p, 0.).rgb, vec3(3.)) * k * exp(-r * 4.5); } p += d; k *= .965; }
	COLOR = vec4(c * uTela.z / float(passos), 1.);
}
