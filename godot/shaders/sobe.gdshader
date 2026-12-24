// Bloom, na subida (FRAG.sobe): o nível de baixo, borrado, somado ao deste. No jogo a soma é da mistura; aqui, na mesma conta.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D cena : filter_linear, repeat_disable; // o nível de baixo
uniform sampler2D este : filter_nearest, repeat_disable;
uniform vec2 uPx;
void fragment() { vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) c += textureLod(cena, UV + vec2(float(x), float(y)) * uPx, 0.).rgb * float((2 - abs(x)) * (2 - abs(y))); COLOR = vec4(textureLod(este, UV, 0.).rgb + c / 16., 1.); }
