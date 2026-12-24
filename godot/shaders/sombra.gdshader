// Quem faz a sombra do chão opaco (Malhas.sombra): só posição, as duas faces, sem textura. Nunca aparece na cena.
shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled;
void fragment() { ALBEDO = vec3(0.); }
