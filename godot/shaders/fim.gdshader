// O último passe do jogo (FRAG.fim): nitidez, bloom, raios de sol, luz no ar, exposição, saturação, curva de tela, vinheta e contraste.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
#include "comum.gdshaderinc"
uniform sampler2D cena : filter_linear, repeat_disable;
uniform sampler2D uB : filter_linear, repeat_disable; // bloom, raios e luz no ar
uniform sampler2D uR : filter_linear, repeat_disable;
uniform sampler2D uV : filter_linear, repeat_disable;
uniform bool raia = false;
uniform bool uVol = false;
uniform float uExp = 1.;
uniform float uBrilho = 1.;
uniform float uDano = 0.;
uniform vec2 uPx;
void fragment() {
	vec2 uv = UV; if (uAgua > .5) uv += vec2(sin((1. - uv.y) * 22. + uTempo * 2.2), cos(uv.x * 19. + uTempo * 1.9)) * .0022;
	vec3 c = texture(cena, uv).rgb, viz = (texture(cena, uv + vec2(uPx.x, 0.)).rgb + texture(cena, uv - vec2(uPx.x, 0.)).rgb + texture(cena, uv + vec2(0., uPx.y)).rgb + texture(cena, uv - vec2(0., uPx.y)).rgb) * .25;
	c = max(c + clamp(c - viz, -.12, .12) * .55, 0.) + texture(uB, uv).rgb * .22;
	if (raia) c += (texture(uR, uv + uPx * vec2(3., 1.)).rgb + texture(uR, uv + uPx * vec2(-1., 3.)).rgb + texture(uR, uv + uPx * vec2(-3., -1.)).rgb + texture(uR, uv + uPx * vec2(1., -3.)).rgb) * .2;
	if (uVol) { vec2 o = uPx * 2.; c += (texture(uV, uv + o * vec2(1., .4)).rgb + texture(uV, uv + o * vec2(-.4, 1.)).rgb + texture(uV, uv + o * vec2(-1., -.4)).rgb + texture(uV, uv + o * vec2(.4, -1.)).rgb) * .25; }
	c *= uExp;
	float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.12);
	c = c * (1. + c * .055) / (1. + c * .62) * 1.02; l = dot(c, vec3(.2126, .7152, .0722)); c += mix(vec3(-.006, .002, .014), vec3(.016, .006, -.012), smoothstep(0., .7, l));
	vec2 q = UV - .5; c *= 1. - dot(q, q) * .62; c = mix(c, vec3(.55, .03, .05) * (l + .15), uDano * smoothstep(.1, .55, length(q)));
	c = pow(clamp(c * uBrilho, 0., 1.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .32); COLOR = vec4(c + (ign(FRAGCOORD.xy) - .5) / 255., 1.);
}
