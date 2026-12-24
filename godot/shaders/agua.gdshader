// Água e vidro do jogo (VERT.agua e FRAG.agua): ondas, refração, absorção pela profundidade, espuma, cáusticas, céu refletido e, na Média, o reflexo da própria cena.
// A cor é linear na sombra do sol; por isso ela sai em duas partes, com e sem sol, e o motor escolhe entre as duas em light().
shader_type spatial;
render_mode ambient_light_disabled, specular_disabled, fog_disabled, cull_disabled, depth_draw_always;
#include "comum.gdshaderinc"
#include "nuvens.gdshaderinc"
uniform sampler2D uCena : hint_screen_texture, filter_linear, repeat_disable;
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
uniform sampler2DArray uTex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform int ssr = 14;
varying vec3 vW;
varying vec3 vUv;
varying vec4 vL;
varying flat int vN;
varying flat int vB;
varying vec3 vSol;
varying float vLonge;
const vec3 K[6] = vec3[6](vec3(1, 0, 0), vec3(-1, 0, 0), vec3(0, 1, 0), vec3(0, -1, 0), vec3(0, 0, 1), vec3(0, 0, -1));

void vertex() {
	ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vB = d.y >> 3; vUv = vec3(vec2(d.zw) / 16., float(d.x)); vL = CUSTOM1; vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
	if (vB != 4 && (vN == 2 || VERTEX.y - floor(VERTEX.y) > .01)) { float s = (sin(vW.x * .7 + uTempo * 1.4) + sin(vW.z * .9 - uTempo * 1.1)) * .022 - .03; vW.y += s; VERTEX.y += s; }
	NORMAL = K[vN];
}
float onda(vec2 p) { return texture(uRuido, p * .021 + uTempo * vec2(.0065, .004)).r * 1.5 + texture(uRuido, p * .06 - uTempo * vec2(.006, .011)).g * .62 + texture(uRuido, p * .17 + uTempo * vec2(.013, -.01)).g * .16; }
// Anéis dos pingos de chuva: um por célula, cada um no seu tempo.
vec2 aneis(vec2 p) { vec2 s = vec2(0.); for (int k = 0; k < 3; k++) { vec2 q = p * (1.25 + float(k) * .55) + float(k) * 7.3, c = floor(q), f = fract(q) - .5; float h = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453), u = uTempo * (.9 + .5 * h) + h * 9., t = fract(u), v = fract(sin(h * 91.7 + floor(u) * 3.17) * 7919.31); vec2 d = f - (vec2(v, fract(v * 57.)) - .5) * .5; float r = length(d), R = t * .3; s += d / max(r, .01) * sin((r - R) * 46.) * smoothstep(.09, 0., abs(r - R)) * (1. - t) * step(fract(v * 31.), uPingo); } return s; }
float caust(vec2 p) { float a = texture(uRuido, p * .045 + uTempo * .009).b, b = texture(uRuido, p * .057 - uTempo * .008 + .4).b; return pow(1. - min(a, b), 7.) * 2.4; }
vec3 mundo_de(vec2 uv, float z, mat4 inv_p, mat4 inv_v) { vec4 p = inv_p * vec4(uv * 2. - 1., z, 1.); return (inv_v * vec4(p.xyz / p.w, 1.)).xyz; }

// Profundidade do Godot: 1 perto, 0 longe. As comparações saem viradas em relação ao original.
void fragment() {
	vec2 uv = SCREEN_UV; vec3 cam = CAMERA_POSITION_WORLD, V = normalize(vW - cam); float z0 = textureLod(uProf, uv, 0.).r, dist = length(vW - cam), ceu = vL.x * vL.x; vec3 passa, junta, cor0, cor1; nevoa(vW, cam, vL.x, passa, junta);
	if (vB == 4) {
		vec3 n = K[vN]; if (dot(n, V) > 0.) n = -n; vec2 q = abs(n.y) > .5 ? vW.xz : vec2(vW.x + vW.z, vW.y);
		vec2 o = vec2(texture(uRuido, q * .31).r, texture(uRuido, q * .31 + .41).r) - .5; o += (vec2(texture(uRuido, q * 1.1).g, texture(uRuido, q * 1.1 + .27).g) - .5) * .3;
		vec2 suv = clamp(uv + o * .045 / (1. + dist * .09), .002, .998); if (textureLod(uProf, suv, 0.).r > FRAGCOORD.z) suv = uv;
		vec3 c = textureLod(uCena, suv, 0.).rgb * vec3(.86, .96, .95) + (uAmb * ceu + uLuzCor * .08 * ceu) * vec3(.02, .04, .045);
		c = mix(c, ceuBase(normalize(reflect(V, n) + vec3(o * .15, 0.))) * ceu, .05 + .55 * pow(1. - abs(dot(V, n)), 4.));
		float risco = smoothstep(.93, 1., sin((q.x + q.y) * 4.2)); c += risco * (uAmb * ceu + vec3(.05)) * .05;
		if (texture(uTex, vUv).a > .5) { vec2 e = abs(fract(vUv.xy) - .5); c = mix(c, vec3(.5, .72, .78) * (uAmb * 1.3 * ceu + uLuzCor * .3 * ceu + vec3(1.4, .85, .4) * vL.y * vL.y + .02), max(e.x, e.y) > .41 ? 1. : .18); }
		cor0 = cor1 = c;
	} else {
		vec3 N;
		if (vN == 2) { float e = .22, a = onda(vW.xz); N = normalize(vec3(a - onda(vW.xz + vec2(e, 0.)), e * 1.15, a - onda(vW.xz + vec2(0., e)))); N = normalize(mix(N, vec3(0., 1., 0.), smoothstep(20., 140., dist) * .75)); if (uPingo > 0. && dist < 26.) N = normalize(N + vec3(aneis(vW.xz), 0.).xzy * .6 * smoothstep(26., 8., dist) * smoothstep(.94, 1., vL.x)); }
		else { float a = onda(vec2(vW.x + vW.z, vW.y * .5 + uTempo * 1.6) * 1.4); N = normalize(K[vN] + (a - 1.1) * .35); }
		bool baixo = vN == 2 ? cam.y < vW.y : uAgua > .5; if (baixo) N = -N; float vn = dot(V, N); if (vn > -.02) N = normalize(N - V * (vn + .02));
		vec3 fundo = mundo_de(uv, z0, INV_PROJECTION_MATRIX, INV_VIEW_MATRIX); float esp = length(fundo - vW); vec2 desvio = N.xz * .055 * min(esp * .5, 1.) / (1. + dist * .06); vec2 suv = clamp(uv + vec2(desvio.x, -desvio.y), .002, .998);
		float z1 = textureLod(uProf, suv, 0.).r; if (z1 > FRAGCOORD.z) { suv = uv; z1 = z0; }
		fundo = mundo_de(suv, z1, INV_PROJECTION_MATRIX, INV_VIEW_MATRIX); esp = length(fundo - vW); vec3 c = textureLod(uCena, suv, 0.).rgb;
		if (!baixo) {
			float fz = max(vW.y - fundo.y, 0.), luz_fundo = z1 > 0. ? caust(fundo.xz + uLuz.xz * fz) * exp(-fz * .16) * min(dot(uLuzCor, vec3(.3)), 1.) * smoothstep(0., .6, fz) : 0.;
			vec3 some = exp(-esp * vec3(.42, .12, .085)), agua = vec3(.012, .115, .13) * (1. - exp(-esp * .3));
			cor0 = c * some + agua * (uAmb * 1.5 * ceu + vec3(1.3, .7, .3) * vL.y * vL.y * .25); cor1 = cor0 + c * luz_fundo * some + agua * uLuzCor * .16;
			vec3 R = reflect(V, N), corR = vec3(0.); R.y = abs(R.y); float peso = 0.;
			if (ssr > 0) {
				float t = .25, j = ign(FRAGCOORD.xy); mat4 pv = PROJECTION_MATRIX * VIEW_MATRIX;
				for (int i = 0; i < ssr; i++) {
					float pa = .18 + t * .17; t += pa * (i == 0 ? j : 1.); vec3 q = vW + R * t; vec4 h = pv * vec4(q, 1.); if (h.w <= 0.) break; vec3 s = vec3(h.xy / h.w * .5 + .5, h.z / h.w); if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. || s.z < 0.) break;
					float zc = textureLod(uProf, s.xy, 0.).r; if (zc > s.z) { vec3 hit = mundo_de(s.xy, zc, INV_PROJECTION_MATRIX, INV_VIEW_MATRIX); if (length(hit - q) < pa * 2.2 + .6) { vec2 b = abs(s.xy * 2. - 1.); peso = (1. - smoothstep(.75, 1., max(b.x, b.y))) * (1. - float(i) / float(ssr) * .5); corR = textureLod(uCena, s.xy, 0.).rgb; } break; }
				}
			}
			vec3 cr = ceuBase(R); if (ssr > 0) { vec4 nv = nuvens(cam, R, 3, .5); cr = cr * (1. - nv.a) + nv.rgb; cr += veu(R, 5, .5); }
			cr *= ceu; corR = mix(cr, corR, peso); float fr = .025 + .975 * pow(1. - max(dot(-V, N), 0.), 5.);
			cor0 = mix(cor0, corR, fr); cor1 = mix(cor1, corR, fr) + uLuzCor * pow(max(dot(reflect(V, N), uLuz), 0.), 420.) * 14.;
			float esc = vN == 2 ? 1. - smoothstep(.02, .38, esp * max(-V.y, .25)) : 0.; esc *= smoothstep(.42, .75, texture(uRuido, vW.xz * .22 + uTempo * .02).g + esc * .3) * .75;
			vec3 espuma = (uAmb * ceu + vec3(1.2, .6, .25) * vL.y * vL.y) * .85; cor0 = mix(cor0, espuma, esc); cor1 = mix(cor1, espuma + uLuzCor * .55 * .85, esc);
		} else { float fr = smoothstep(.35, .75, 1. - abs(dot(V, N))); cor0 = cor1 = mix(c, vec3(.02, .16, .19) * (uAmb * 1.5 + uLuzCor * .1) * ceu, fr * .85); }
	}
	ALBEDO = vec3(1.); EMISSION = cor0 * passa + junta; vSol = vL.x > .4 ? (cor1 - cor0) * passa : vec3(0.);
	vLonge = longe_da_sombra(vW, CAMERA_POSITION_WORLD); LIGHT_VERTEX = (VIEW_MATRIX * vec4(onde_ha_sombra(vW, vec3(0., 1., 0.), vLonge), 1.)).xyz;
}

void light() { DIFFUSE_LIGHT += vSol * mix(ATTENUATION, 1., smoothstep(.85, .97, vLonge)); }
