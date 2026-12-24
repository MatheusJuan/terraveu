// O alisamento de serrilhado do jogo (FRAG.fxaa), sobre a imagem já pronta e na passagem da escala interna para a janela.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D cena : filter_linear, repeat_disable;
uniform vec2 uPx;
float l(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
void fragment() {
	vec3 m = texture(cena, UV).rgb; float a = l(texture(cena, UV + vec2(-.5, -.5) * uPx).rgb), b = l(texture(cena, UV + vec2(.5, -.5) * uPx).rgb), c = l(texture(cena, UV + vec2(-.5, .5) * uPx).rgb), d = l(texture(cena, UV + vec2(.5, .5) * uPx).rgb), e = l(m), mi = min(e, min(min(a, b), min(c, d))), ma = max(e, max(max(a, b), max(c, d)));
	if (ma - mi < max(.035, ma * .11)) COLOR = vec4(m, 1.);
	else {
		vec2 g = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * .03, .008)), -6., 6.) * uPx;
		vec3 A = .5 * (texture(cena, UV - g / 6.).rgb + texture(cena, UV + g / 6.).rgb), B = A * .5 + .25 * (texture(cena, UV - g * .5).rgb + texture(cena, UV + g * .5).rgb); float k = l(B); COLOR = vec4(k < mi || k > ma ? A : B, 1.);
	}
}
