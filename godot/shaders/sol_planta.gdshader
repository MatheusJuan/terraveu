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
vec3 vento(vec3 w, float a) { float t = uTempo; vec2 r = vec2(sin(t * 1.3 + w.x * .35 + w.z * .22), cos(t * 1.1 + w.z * .4 - w.x * .17)) + .45 * vec2(sin(t * 3.7 + w.z * 1.9 + w.y), cos(t * 3.1 + w.x * 2.1)); float g = .55 + .45 * sin(t * .37 + w.x * .05 + w.z * .04); return vec3(r.x, -abs(r.x * r.y) * .25, r.y) * a * g; }
void vertex() {
	ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vB = d.y >> 3; vUv = vec3(vec2(d.zw) / 16., float(d.x));
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; if (vB == 1) w += vento(w, .055); else if (vB == 6) w += vento(w, .045); else if (vB == 2) w += vento(w, .13);
	vec4 v = VIEW_MATRIX * vec4(w, 1.); vD = -v.z; vec4 p = PROJECTION_MATRIX * v; p.xy = dobra(p.xy); POSITION = p;
}
void fragment() { if (vN == 6 && vB == 1 && length(vUv.xy - .5) > .48) discard; if (texture(uTex, vUv).a < .5) discard; ALBEDO = guarda(vD); }
