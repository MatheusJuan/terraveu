// O relevo distante do jogo (FRAG.longe): colunas de 8 blocos com a cor do terreno. Some onde há chunk carregado.
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled;
#include "comum.gdshaderinc"
uniform sampler2DArray uTex : filter_linear_mipmap, repeat_disable;
uniform vec3 uCorte = vec3(0., 0., -1.);
uniform float raio = 304.;
uniform int agua = -1;
varying vec3 vW;
varying vec3 vUv;
varying float vAo;
varying flat int vN;
const vec3 NO[7] = vec3[7](vec3(1, 0, 0), vec3(-1, 0, 0), vec3(0, 1, 0), vec3(0, -1, 0), vec3(0, 0, 1), vec3(0, 0, -1), vec3(0, 1, 0));
void vertex() { ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vUv = vec3(vec2(d.zw) / 16., float(d.x)); vAo = CUSTOM1.a; vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	vec3 cam = CAMERA_POSITION_WORLD; if (length(floor((vW.xz - NO[vN].xz * .5) / 16.) - uCorte.xy) <= uCorte.z || length(vW.xz - cam.xz) > raio) discard;
	vec3 t = textureLod(uTex, vec3(fract(vUv.xy * 3.), vUv.z), 3.).rgb, alb = t * t * (.72 + .56 * texture(uRuido, vW.xz * .013).r), fixa, sol, passa, junta;
	iluminar(alb, NO[vN], vW, cam, vec4(1., 0., 0., vAo), .85, 0., false, fixa, sol); vec3 c = fixa + sol; // longe demais para sombra, como no jogo
	if (int(vUv.z + .5) == agua) { vec3 v = normalize(vW - cam), r = reflect(v, vec3(0., 1., 0.)); float f = .04 + .96 * pow(1. - max(-v.y, 0.), 5.); c = mix(c * .45, ceuBase(r), f); }
	nevoa(vW, cam, 1., passa, junta); ALBEDO = c * passa + junta;
}
