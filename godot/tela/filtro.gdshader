shader_type canvas_item;
render_mode unshaded;
// filter: saturate() e brightness() do CSS, nas cores da tela, como o navegador faz.
uniform float sat = 1.; uniform float bri = 1.;
void fragment() { COLOR.rgb = clamp(mix(vec3(dot(COLOR.rgb, vec3(.213, .715, .072))), COLOR.rgb, sat) * bri, 0., 1.); }
