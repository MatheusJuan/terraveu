shader_type canvas_item;
render_mode unshaded;
// O passe do modo fotografia (src/foto.js): desfoque pela profundidade e ajustes de imagem, por cima do quadro pronto do jogo. Exposição e bloom entram antes, no passe final dele.
// O sorteio usa a altura contada de baixo, como no original: assim o grão e o giro das amostras são os mesmos, ponto a ponto.
uniform sampler2D atras : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D uZ : repeat_disable, filter_nearest; // a cena: o alfa é a profundidade, invertida (shaders/profundidade.gdshader)
uniform vec2 uPlanos = vec2(.07, 700.);
uniform float uFoco = 10.; uniform float uAbr = 0.; uniform float uPico = 0.;
uniform float uBri = 0.; uniform float uCon = 1.; uniform float uSat = 1.; uniform float uTemp = 0.; uniform float uMat = 0.; uniform float uNit = 0.;
uniform float uVin = 0.; uniform float uGrao = 0.; uniform float uSep = 0.; uniform float uBarra = 0.; uniform float uT = 0.;
float acaso(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float dist(vec2 u) { return uPlanos.x * uPlanos.y / (uPlanos.x + textureLod(uZ, u, 0.).a * (uPlanos.y - uPlanos.x)); }
float circulo(float d, float raio) { return min(1., abs(1. - uFoco / d)) * raio; }
void fragment() {
	vec2 u = SCREEN_UV, px = SCREEN_PIXEL_SIZE, tam = 1. / px, ponto = vec2(u.x, 1. - u.y) * tam; vec3 c = textureLod(atras, u, 0.).rgb;
	if (uNit > 0.) { vec3 v = (textureLod(atras, u + vec2(px.x, 0.), 0.).rgb + textureLod(atras, u - vec2(px.x, 0.), 0.).rgb + textureLod(atras, u + vec2(0., px.y), 0.).rgb + textureLod(atras, u - vec2(0., px.y), 0.).rgb) * .25; c = max(vec3(0.), c + (c - v) * uNit); }
	float zc = dist(u), raio = uAbr * tam.y * .022, rc = circulo(zc, raio);
	if (raio > .5) {
		float peso = 1., giro = acaso(ponto) * 6.283;
		for (int i = 1; i < 80; i++) {
			float r = sqrt(float(i) / 80.) * raio, a = float(i) * 2.39996 + giro; vec2 q = u + vec2(cos(a), -sin(a)) * r * px;
			float z = dist(q), rs = circulo(z, raio); if (z > zc) rs = min(rs, rc * 2.);
			float w = smoothstep(r - 1.5, r + 1.5, rs); c += mix(c / peso, textureLod(atras, q, 0.).rgb, w); peso += 1.;
		}
		c /= peso;
	}
	if (uPico > 0. && abs(1. - uFoco / zc) < .04) c = mix(c, vec3(.56, 1., .86), .45);
	c = (c - .5) * uCon + .5 + uBri;
	float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, uSat);
	c *= vec3(1. + uTemp * .16, 1., 1. - uTemp * .16); c *= vec3(1. + uMat * .08, 1. - uMat * .1, 1. + uMat * .12);
	c = mix(c, vec3(l) * vec3(1.16, 1., .78), uSep);
	c *= 1. - uVin * smoothstep(.25, .8, length(u - .5));
	c += (acaso(ponto + uT) - .5) * uGrao * .18;
	if (uBarra > 0.) { float a = tam.x / tam.y; vec2 m = a > uBarra ? vec2(uBarra / a, 1.) : vec2(1., a / uBarra); if (any(greaterThan(abs(u - .5), m * .5))) c = vec3(0.); }
	COLOR = vec4(clamp(c, 0., 1.), 1.);
}
