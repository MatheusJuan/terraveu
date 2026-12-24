// Guarda a profundidade da cena opaca no alfa da imagem, sem tocar na cor, para os passes de tela lerem. Multiplicar por 1 deixa a cor como está; no alfa, que vale 1, fica o valor daqui.
// No Godot a profundidade é invertida: 1 perto, 0 no céu. O número de 16 bits guarda bem os pequenos.
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, blend_mul, depth_draw_never, depth_test_disabled, cull_disabled;
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
void vertex() { POSITION = vec4(VERTEX.xy * 2., CLIP_SPACE_FAR, 1.); }
void fragment() { ALBEDO = vec3(1.); ALPHA = textureLod(uProf, SCREEN_UV, 0.).r; }
