// O contorno do bloco na mira e a rachadura de quem está sendo quebrado (FRAG.marca).
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, depth_draw_never;
#include "comum.gdshaderinc"
uniform float uProg = 0.;
uniform vec3 uTam = vec3(1.);
varying vec3 vP;
void vertex() { vP = VERTEX; }
void fragment() {
	vec3 q = abs(vP) * 2., b = step(vec3(1.) - .045 / uTam, q); float bor = step(1.5, b.x + b.y + b.z), canto = step(.62, min(max(q.x, q.y), min(max(q.y, q.z), max(q.x, q.z))));
	vec2 p = q.x > .999 ? vP.yz : q.y > .999 ? vP.xz : vP.xy; float f = texture(uRuido, p * .42 + .5).b + texture(uRuido, p * .9).g * .14, r = uProg > 0. ? smoothstep(uProg * .42 + .05, uProg * .2, f) : 0.;
	vec3 c = vec3(1.6, .72, .2) * r * (1. + uProg * 2.5) + vec3(1., .86, .6) * bor * canto * .9; float a = max(r * .92, bor * canto * .85); if (a < .02) discard; ALBEDO = c; ALPHA = a;
}
