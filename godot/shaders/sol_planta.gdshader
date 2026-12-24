// Planta e árvore vistas do sol (terrenoS e alfa): o mesmo vento, e furo onde a textura é vazada.
shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled;
#include "sol.gdshaderinc"
global uniform float uTempo;
uniform sampler2DArray uTex : filter_linear_mipmap, repeat_disable;
varying vec3 vUv;
varying flat int vN;
varying flat int vB;
varying float vD;
#include "vento.gdshaderinc"
void vertex() {
	ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vB = d.y >> 3; vUv = vec3(vec2(d.zw) / 16., float(d.x));
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; w += balanco(vB, w);
	vec4 v = VIEW_MATRIX * vec4(w, 1.); vD = -v.z; vec4 p = PROJECTION_MATRIX * v; p.xy = dobra(p.xy); POSITION = p;
}
void fragment() { if (vN == 6 && vB == 1 && length(vUv.xy - .5) > .48) discard; if (texture(uTex, vUv).a < .5) discard; ALBEDO = guarda(vD); }
