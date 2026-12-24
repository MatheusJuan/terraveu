// Os três ares feitos de pontos (criarAr, criarAmbiente e criarTempo, em src/jogo.js). No jogo a CPU anda cada ponto a cada quadro; aqui a mesma conta, já somada, sai do tempo de vida.
// A matriz da instância leva números, não um lugar: velocidade; giro, semente e pisca; vida, tamanho ao nascer e ao morrer; onde nasceu. INSTANCE_CUSTOM.x: quando nasceu.
#include "comum.gdshaderinc"
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
uniform float forca = 1.;
uniform float escala = 1.; // da imagem para a janela: o ponto do jogo é medido na janela
uniform vec3 cor = vec3(1.);
varying vec4 vC;
varying float vS;

void vertex() {
	vec3 v0 = MODEL_MATRIX[0].xyz, a = MODEL_MATRIX[1].xyz, b = MODEL_MATRIX[2].xyz, p = MODEL_MATRIX[3].xyz; float t = uTempo - INSTANCE_CUSTOM.x, q = t / max(b.x, 1e-3);
	VERTEX = vec3(0., 0., 1e5); vC = COLOR; vS = a.y;
	if (q >= 0. && q <= 1. && b.x > 0.) {
		p += v0 * t; float alfa, perto, teto;
#if defined(AMBIENTE)
		float w1 = a.x * 2., w2 = a.x * 1.7; p.x += .3 * (cos(a.y) - cos(t * w1 + a.y)) / w1; p.z += .3 * (sin(t * w2 + a.y) - sin(a.y)) / w2;
		alfa = min(1., q * 5.) * min(1., (1. - q) * 4.) * (a.z > 0. ? max(0., sin(t * a.z + a.y)) : 1.); perto = .5; teto = 40.;
#elif defined(BIOMAS)
		p.x += .25 * (cos(a.y * 9.) - cos(t * 1.3 + a.y * 9.)) / 1.3; p.z += .25 * (sin(t * 1.1 + a.y * 7.) - sin(a.y * 7.)) / 1.1;
		alfa = min(1., q * 5.) * (1. - q) * min(1., forca * 1.4); perto = 1.; teto = 520.;
#else
		alfa = forca * min(1., min(q * 4., (1. - q) * 3.)); vC.rgb = cor; perto = 1.; teto = 520.;
#endif
		vec3 v = (VIEW_MATRIX * vec4(p, 1.)).xyz; float d = max(perto, -v.z), f = abs(PROJECTION_MATRIX[1][1]) * .5, px = min(teto, mix(b.y, b.z, q) * VIEWPORT_SIZE.y / escala * f / d);
#ifdef AMBIENTE
		vC.a *= alfa * smoothstep(.5, 2., d);
#else
		vC.a *= alfa * smoothstep(2., 9., d);
#endif
		if (v.z < 0.) VERTEX = v + vec3((UV.x - .5), (.5 - UV.y), 0.) * px * -v.z / (VIEWPORT_SIZE.y * f);
	}
}

void fragment() {
	if (FRAGCOORD.z < textureLod(uProf, SCREEN_UV, 0.).r) discard; // atrás do terreno. Não pelo teste da placa: a água e o vidro gravam profundidade e o tapariam
	vec2 p = UV - .5; float a, corte = .01;
#if defined(AMBIENTE)
	a = smoothstep(.5, .15, length(p));
#elif defined(BIOMAS)
	a = smoothstep(.5, .08, length(p) + (texture(uRuido, p * .55 + vec2(vS, vS * 1.7)).r - .5) * .35); corte = .004;
#else
	a = smoothstep(.5, .06, length(p) + (texture(uRuido, p * .6 + vec2(vS, vS * 1.7)).r - .5) * .5);
#endif
	a *= vC.a; if (a < corte) discard; ALBEDO = vC.rgb; ALPHA = a;
}
