// O céu do jogo (FRAG.ceu): sol, luas, planeta com anéis, estrelas, meteoros e as nuvens por cima.
shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled; // opaco de propósito: a água e os raios leem a cena pronta, e só o que é opaco está nela
#include "comum.gdshaderinc"
uniform sampler2D uNuv : filter_linear, repeat_disable;
uniform vec2 uNPx;
varying vec3 vD;
void vertex() { POSITION = vec4(VERTEX.xy * 2., CLIP_SPACE_FAR, 1.); vD = mat3(INV_VIEW_MATRIX) * (INV_PROJECTION_MATRIX * vec4(VERTEX.xy * 2., 1., 1.)).xyz; }
float h13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 lua(vec3 d, vec3 m, float r, vec3 k, vec3 fundo) { float c = dot(d, m), a = smoothstep(cos(r), cos(r * .965), c); vec3 u = normalize(cross(m, vec3(0, 0, 1))), v = cross(u, m); vec2 q = vec2(dot(d, u), dot(d, v)) / r; float n = texture(uRuido, q * .11 + .3).r; vec3 s = k * (.55 + .75 * n) * (.55 + .45 * sqrt(max(1. - dot(q, q), 0.))); return mix(fundo + k * .05 * pow(max(c, 0.), 90.) * uNoite, s, a * uNoite); }
vec3 planeta(vec3 d, vec3 c) {
	vec3 m = normalize(vec3(-.55, .42, -.72)); float cd = dot(d, m); if (cd < .8) return c;
	vec3 u = normalize(cross(m, vec3(0, 1, 0))), w = cross(u, m); const float R = .17;
	vec2 q = vec2(dot(d, u), dot(d, w)) / (R * cd), k = vec2(q.x * .95 + q.y * .31, -q.x * .31 + q.y * .95);
	float forca = mix(.55, 1., uNoite) * smoothstep(-.02, .2, d.y), raio = length(vec2(k.x, k.y * 3.4)), r = length(q);
	float faixa = smoothstep(1.34, 1.42, raio) * smoothstep(2.3, 2.16, raio) * (.55 + .45 * texture(uRuido, vec2(raio * .83, .37)).r) * (1. - .75 * smoothstep(.05, .0, abs(raio - 1.86) - .03));
	if (r < 1.) {
		float z = sqrt(1. - r * r); vec3 n = u * q.x + w * q.y - m * z; float luz = smoothstep(-.25, .55, dot(n, uSol));
		float b = texture(uRuido, vec2(q.x * .04 + uTempo * .0004, k.y * .42 + texture(uRuido, q * .15).g * .09)).r;
		vec3 s = mix(vec3(.20, .14, .38), vec3(.93, .60, .42), smoothstep(.34, .66, b)) * (.16 + 1.05 * luz) * mix(1., .62, uNoite) + vec3(.25, .45, .9) * pow(1. - z, 3.) * (.3 + luz);
		c = mix(c, mix(c * .45 + s * .75, s, uNoite), smoothstep(1., .985, r) * forca);
	}
	if (faixa > .001 && (r >= 1. || k.y < 0.)) c = mix(c, vec3(.86, .74, .62) * mix(.95, .75, uNoite), faixa * forca * .8);
	return c;
}
vec3 meteoros(vec3 d) {
	vec3 c = vec3(0.);
	for (int i = 0; i < 2; i++) {
		float t = uTempo / (5. + float(i) * 3.) + float(i) * .37, n = floor(t), f = fract(t) * 4.; if (f > 1.) continue;
		vec3 a = normalize(vec3(h13(vec3(n, 1., float(i))) - .5, .35 + .4 * h13(vec3(n, 2., float(i))), h13(vec3(n, 3., float(i))) - .5)), v = normalize(cross(a, vec3(h13(vec3(n, 4., float(i))) - .5, 1., .3))); v *= v.y > 0. ? -1. : 1.;
		vec3 p = d - a; float s = clamp(dot(p, v), max(f * .5 - .12, 0.), f * .5), l = length(p - v * s); c += vec3(1., .85, .65) * smoothstep(.0026, .0, l) * (1. - (f * .5 - s) / .12) * (1. - f) * 3.;
	}
	return c * uNoite * smoothstep(.02, .2, d.y);
}
void fragment() {
	vec3 d = normalize(vD), cam = CAMERA_POSITION_WORLD;
	if (uAgua > .5) { vec3 passa, junta; nevoa(cam + d * 90., cam, 1., passa, junta); ALBEDO = junta; }
	else {
		vec3 c = ceuBase(d);
		if (uNoite > .01 && d.y > 0.) { vec3 g = d * 170., i = floor(g); float h = h13(i); if (h > .9965) { vec3 f = fract(g) - .5; c += mix(vec3(.6, .8, 1.), vec3(1., .8, .7), fract(h * 913.)) * smoothstep(.36, .0, length(f)) * (.6 + .4 * sin(uTempo * 2. + h * 900.)) * uNoite * 1.6 * smoothstep(0., .2, d.y); } }
		c = lua(d, normalize(-uSol + vec3(.12, 0., .1)), .075, vec3(.95, .86, 1.1), c); c = lua(d, normalize(vec3(-uSol.x, -uSol.y * .8, -uSol.z) + vec3(-.42, .1, .5)), .032, vec3(.35, .95, .9), c);
		c = planeta(d, c); if (uNoite > .01) c += meteoros(d);
		c += uSolCor * smoothstep(.99935, .9997, dot(d, uSol)) * 9.;
		vec4 n = vec4(0.); for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) n += texture(uNuv, SCREEN_UV + (vec2(float(x), float(y)) * 2. - 1.) * uNPx) * .25;
		c = c * (1. - n.a) + n.rgb;
		if (uFecha > 0.) { float m = texture(uRuido, d.xz / (abs(d.y) + .45) * .22 + uTempo * vec2(.011, .004)).r; c = mix(c, uCorT * (.62 + .8 * m), uFecha); }
		ALBEDO = c * mix(.02, 1., uCeuCam);
	}
}
