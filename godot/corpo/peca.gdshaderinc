// FRAG.peca do jogo para as esculturas de partes.gd: textura por camada e cor por papel, para a aparência trocar sem refazer malha.
#include "res://shaders/comum.gdshaderinc"
uniform sampler2DArray uTex : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray uNrm : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 paleta[8]; // papel 0 é sempre 1: a cor está na malha
instance uniform vec3 luz_do_lugar = vec3(1., 0., 0.);
instance uniform vec4 lisa = vec4(0.); // uma cor só, com a força da luz própria: dano e luz de módulo
varying vec3 vW;
varying vec3 vN;
varying vec4 vC;
varying vec3 vSol;

void vertex() {
	vC = CUSTOM0; vC.rgb *= paleta[int(UV2.y + .5)]; vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; vN = MODEL_NORMAL_MATRIX * NORMAL;
#ifdef NA_MAO
	// O jogo espreme a profundidade da mão para a frente de tudo: z' = z * .04 - w * .955, em -w..w. Aqui a profundidade vai de w (perto) a 0 (longe).
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(vW, 1.); POSITION.z = POSITION.z * .04 + POSITION.w * .9575;
#endif
}

void fragment() {
	vec3 alb = vC.rgb, fixa, sol, passa = vec3(1.), junta = vec3(0.); float e = .25, l = vC.a;
	if (lisa.a > 0.) { alb = lisa.rgb; l = lisa.a; }
	else if (UV2.x > -.5) { vec3 c = vec3(UV, floor(UV2.x + .5)); vec4 t = texture(uTex, c), m = texture(uNrm, c); if (t.a < .5) discard; alb *= t.rgb * t.rgb; e = m.z; l += m.w; }
	iluminar(alb, normalize(vN), vW, CAMERA_POSITION_WORLD, vec4(luz_do_lugar, 1.), e, l, false, fixa, sol);
#ifdef NA_MAO
	if (UV2.x < 0.) { vec3 nv = normalize(mat3(VIEW_MATRIX) * vN); float k = .5 + .7 * max(dot(nv, normalize(vec3(-.45, .72, .53))), 0.), b = min(min(UV.x, 1. - UV.x), min(UV.y, 1. - UV.y)); k *= mix(.66, 1., smoothstep(.02, .11, b)); fixa *= k; sol *= k; }
#else
	nevoa(vW, CAMERA_POSITION_WORLD, luz_do_lugar.x, passa, junta);
#endif
	ALBEDO = vec3(1.); EMISSION = fixa * passa + junta; vSol = sol * passa;
}

void light() { DIFFUSE_LIGHT += vSol * ATTENUATION; }
