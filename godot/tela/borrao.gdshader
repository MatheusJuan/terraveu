shader_type canvas_item;
render_mode unshaded;
// backdrop-filter: blur(5px): o que está atrás, lido de um nível menor da imagem e espalhado em doze pontos.
uniform sampler2D atras : hint_screen_texture, repeat_disable, filter_linear_mipmap;
void fragment() {
	vec2 px = SCREEN_PIXEL_SIZE; vec3 s = textureLod(atras, SCREEN_UV, 2.).rgb * 2.; float n = 2.;
	for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = 2.6 * sqrt(float(i) + 1.); float w = exp(-r * r / 60.); s += textureLod(atras, SCREEN_UV + vec2(cos(a), sin(a)) * r * px, 2.).rgb * w; n += w; }
	COLOR = vec4(s / n, COLOR.a);
}
