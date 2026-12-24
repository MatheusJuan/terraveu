// Bloom, na descida (FRAG.desce): cada nível com metade do anterior. O primeiro deixa passar só o que brilha mais que uLim.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D cena : filter_linear, repeat_disable;
uniform vec2 uPx;
uniform float uLim = 0.;
vec3 s(vec2 u) { return min(textureLod(cena, u, 0.).rgb, vec3(24.)); }
void fragment() {
	vec3 c = s(UV) * .25 + (s(UV + uPx) + s(UV + vec2(-uPx.x, uPx.y)) + s(UV + vec2(uPx.x, -uPx.y)) + s(UV - uPx)) * .1875;
	if (uLim > 0.) { float l = max(c.r, max(c.g, c.b)); c *= max(l - uLim, 0.) / max(l, .001); } COLOR = vec4(c, 1.);
}
