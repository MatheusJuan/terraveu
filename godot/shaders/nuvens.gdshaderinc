// Nuvens e aurora do jogo (FS_CEU). Pede comum.gdshaderinc antes.
float dens(vec3 p) { vec2 q = p.xz * .0011 + uTempo * vec2(.0009, .0004); float b = textureLod(uRuido, q, 0.).r * .68 + textureLod(uRuido, q * 3.3 + .3, 0.).g * .32, h = (p.y - 150.) / 46.; return clamp((b - .53 + uCob * .3 - .035 * uNoite - pow(abs(h - .32), 1.6) * .32) * 6., 0., 1.); }
vec4 nuvens(vec3 cam, vec3 d, int n, float j) {
	if (d.y < .025) return vec4(0.);
	float a = (150. - cam.y) / d.y, b = (196. - cam.y) / d.y, pa = (min(b, a + 420.) - a) / float(n), T = 1.; vec3 c = vec3(0.);
	float s = max(dot(d, uLuz), 0.), fase = .75 + 1.6 * pow(s, 6.);
	for (int i = 0; i < n; i++) {
		vec3 p = cam + d * (a + pa * (float(i) + j)); float k = dens(p); if (k < .01) continue; float o = dens(p + uLuz * 15.), t = exp(-k * pa * .055);
		vec3 l = uLuzCor * exp(-o * 2.4) * fase * .42 + uAmb * (1.05 + .35 * (p.y - 150.) / 46.); c += l * (1. - t) * T; T *= t; if (T < .03) break;
	}
	float v = smoothstep(.025, .2, d.y); return vec4(c * v, (1. - T) * v);
}
vec3 veu(vec3 d, int n, float j) {
	if (uNoite < .01 || d.y < .04) return vec3(0.); vec3 c = vec3(0.);
	for (int i = 0; i < n; i++) {
		float f = (float(i) + j) / float(n); vec2 p = d.xz / (d.y + .12) * (1. + f * .75); float o = textureLod(uRuido, p * .035 + uTempo * .0011, 0.).r, o2 = textureLod(uRuido, p * .13 - uTempo * .002, 0.).g;
		float r = 1. - abs(fract(p.x * .32 + p.y * .11 + o * 2.6) - .5) * 2.; r = pow(r, 9.) * smoothstep(.36, .66, o2) * (1. - f) * (.35 + f * 2.);
		c += mix(vec3(.10, 1., .62), vec3(.62, .22, 1.), smoothstep(.0, .75, f)) * r;
	}
	return c / float(n) * uNoite * 2.3 * smoothstep(.04, .3, d.y);
}
