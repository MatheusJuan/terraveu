shader_type canvas_item;
render_mode unshaded;
// Os ajustes de imagem do modo fotografia (src/foto.js), por cima do quadro pronto. O desfoque é o da câmera do Godot.
uniform sampler2D atras : hint_screen_texture, repeat_disable, filter_linear;
uniform float uEv = 0.; uniform float uBri = 0.; uniform float uCon = 1.; uniform float uSat = 1.; uniform float uTemp = 0.; uniform float uMat = 0.; uniform float uNit = 0.;
uniform float uVin = 0.; uniform float uGrao = 0.; uniform float uSep = 0.; uniform float uBarra = 0.; uniform float uT = 0.;
float acaso(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 u = SCREEN_UV, px = SCREEN_PIXEL_SIZE, tam = 1. / px; vec3 c = texture(atras, u).rgb;
	if (uNit > 0.) { vec3 v = (texture(atras, u + vec2(px.x, 0.)).rgb + texture(atras, u - vec2(px.x, 0.)).rgb + texture(atras, u + vec2(0., px.y)).rgb + texture(atras, u - vec2(0., px.y)).rgb) * .25; c = max(vec3(0.), c + (c - v) * uNit); }
	c = pow(pow(c, vec3(2.2)) * exp2(uEv), vec3(1. / 2.2));
	c = (c - .5) * uCon + .5 + uBri;
	float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, uSat);
	c *= vec3(1. + uTemp * .16, 1., 1. - uTemp * .16); c *= vec3(1. + uMat * .08, 1. - uMat * .1, 1. + uMat * .12);
	c = mix(c, vec3(l) * vec3(1.16, 1., .78), uSep);
	c *= 1. - uVin * smoothstep(.25, .8, length(u - .5));
	c += (acaso(u * tam + uT) - .5) * uGrao * .18;
	if (uBarra > 0.) { float a = tam.x / tam.y; vec2 m = a > uBarra ? vec2(uBarra / a, 1.) : vec2(1., a / uBarra); if (any(greaterThan(abs(u - .5), m * .5))) c = vec3(0.); }
	COLOR = vec4(clamp(c, 0., 1.), 1.);
}
