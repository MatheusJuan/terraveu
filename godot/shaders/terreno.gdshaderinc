// O terreno do jogo (VT_TERRENO e FRAG.terreno): textura por camada, relevo por paralaxe, normal, mancha larga de tom, magma vivo e vento nas plantas.
// CUSTOM0: textura, face e tipo, u, v (bytes). CUSTOM1: céu, luz quente, luz fria e oclusão. São os mesmos bytes que o jogo manda para a placa.
#include "comum.gdshaderinc"
uniform sampler2DArray uTex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2DArray uNrm : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2DArray uAlt : filter_linear_mipmap_anisotropic, repeat_disable;
uniform float uRelevo = 1.;
uniform int passos_relevo = 12;
uniform int magma = -1;
varying vec3 vW;
varying vec3 vUv;
varying vec4 vL;
varying flat int vN;
varying flat int vB;
varying vec3 vSol;
varying float vLonge;
const vec3 NO[7] = vec3[7](vec3(1, 0, 0), vec3(-1, 0, 0), vec3(0, 1, 0), vec3(0, -1, 0), vec3(0, 0, 1), vec3(0, 0, -1), vec3(0, 1, 0));
const vec3 TU[7] = vec3[7](vec3(0, 0, -1), vec3(0, 0, 1), vec3(1, 0, 0), vec3(1, 0, 0), vec3(1, 0, 0), vec3(-1, 0, 0), vec3(1, 0, 0));
const vec3 TV[7] = vec3[7](vec3(0, 1, 0), vec3(0, 1, 0), vec3(0, 0, -1), vec3(0, 0, 1), vec3(0, 1, 0), vec3(0, 1, 0), vec3(0, 0, 1));

vec3 vento(vec3 w, float a) { float t = uTempo; vec2 r = vec2(sin(t * 1.3 + w.x * .35 + w.z * .22), cos(t * 1.1 + w.z * .4 - w.x * .17)) + .45 * vec2(sin(t * 3.7 + w.z * 1.9 + w.y), cos(t * 3.1 + w.x * 2.1)); float g = .55 + .45 * sin(t * .37 + w.x * .05 + w.z * .04); return vec3(r.x, -abs(r.x * r.y) * .25, r.y) * a * g; }

void vertex() {
	ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vB = d.y >> 3; vUv = vec3(vec2(d.zw) / 16., float(d.x)); vL = CUSTOM1;
	vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; vec3 v = vec3(0.);
	if (vB == 1) v = vento(vW, .055); else if (vB == 6) v = vento(vW, .045); else if (vB == 2) v = vento(vW, .13);
	vW += v; VERTEX += v; NORMAL = vN == 6 || vB == 1 ? uLuz : NO[vN]; /* planta: a normal só serve ao viés do motor, que não pode empurrar a copa para fora da própria sombra */ // os chunks não giram: o que vale no mundo vale na malha
}

void fragment() {
	bool planta = vN == 6; vec3 uv = vUv, cam = CAMERA_POSITION_WORLD; float cava = 0., tapa = 0.; vec2 gx = dFdx(vUv.xy) * .7, gy = dFdy(vUv.xy) * .7; float dist = length(cam - vW);
	if (IN_SHADOW_PASS) {
		if (planta && vB == 1 && length(vUv.xy - .5) > .48) discard;
		if (texture(uTex, vUv).a < .5) discard;
	} else {
		if (uRelevo > .5 && !planta && vB == 0 && dist < 28.) {
			vec3 v = (cam - vW) / dist, vt = vec3(dot(v, TU[vN]), dot(v, TV[vN]), dot(v, NO[vN]));
			float forca = .085 * smoothstep(28., 14., dist), n = ceil(mix(float(passos_relevo), float(passos_relevo) * .35, clamp(vt.z, 0., 1.)));
			vec2 passo = -vt.xy / max(vt.z, .3) * forca / n; float camada = 0., h = textureGrad(uAlt, uv, gx, gy).r, ant = h;
			for (int i = 0; i < passos_relevo; i++) { if (camada >= h) break; uv.xy += passo; camada += 1. / n; ant = h; h = textureGrad(uAlt, uv, gx, gy).r; }
			float depois = h - camada, antes = ant - camada + 1. / n; if (depois < 0.) uv.xy -= passo * (depois / (depois - antes));
			cava = textureGrad(uAlt, uv, gx, gy).r;
			vec3 lt = vec3(dot(uLuz, TU[vN]), dot(uLuz, TV[vN]), dot(uLuz, NO[vN]));
			if (cava > .04 && lt.z > 0.) for (int i = 1; i <= 4; i++) { float f = float(i) / 4.; tapa = max(tapa, cava * (1. - f) - textureGrad(uAlt, uv + vec3(lt.xy / max(lt.z, .35) * forca * cava * f, 0.), gx, gy).r); }
			float perto = forca / .085; tapa = clamp(tapa * 3., 0., 1.) * perto; cava *= perto; uv.xy = fract(uv.xy);
		}
		vec4 t = textureGrad(uTex, uv, gx, gy);
		if (planta && vB == 1) { vec2 q = vUv.xy - .5; if (dot(q, q) > .235 + .06 * sin(atan(q.y, q.x) * 7.)) discard; }
		if (t.a * (planta ? 1.25 : 1.) < .5) discard;
		vec3 alb = t.rgb * t.rgb, fixa, sol = vec3(0.), passa, junta;
		if (int(vUv.z + .5) == magma) {
			vec2 p = vW.xz * .09 + vW.y * .07; float a = texture(uRuido, p + uTempo * .006).r, b = texture(uRuido, p * 2.1 - uTempo * .011 + a * .35).g, k = smoothstep(.36, .68, a * .55 + b * .45);
			fixa = mix(vec3(.09, .012, .006), mix(vec3(1.5, .17, .015), vec3(3.2, 1.0, .1), k * k), k); nevoa(vW, cam, 1., passa, junta);
		} else {
			vec4 m = textureGrad(uNrm, uv, gx, gy); vec2 x = (m.xy * 2. - 1.) * 1.6 * smoothstep(70., 8., dist);
			// Chão úmido só onde a coluna vê o céu: a luz cheia (15) cai já no primeiro bloco coberto.
			if (uMolha > 0. && !planta) { float s = uMolha * smoothstep(.94, 1., vL.x), cima = max(NO[vN].y, 0.), poca = s * cima * smoothstep(.46, .66, texture(uRuido, vW.xz * .037 + .21).r); alb *= 1. - s * (.2 + .18 * cima) - .14 * poca; m.z = mix(m.z, .9, s * (.25 + .25 * cima) + poca * .45); x *= 1. - .6 * poca; }
			alb *= (1. - .3 * cava) * (1. - .4 * tapa);
			vec3 N = planta ? normalize(vec3(0., 1., 0.) + normalize(cam - vW) * .35) : normalize(NO[vN] + TU[vN] * x.x + TV[vN] * x.y);
			alb *= .72 + .56 * texture(uRuido, vW.xz * .013).r; if (planta || vB == 1) alb *= .8 + .4 * texture(uRuido, vW.xz * .05 + .5).g;
			iluminar(alb, N, vW, cam, vL, m.z, m.w, planta || vB == 1, fixa, sol); nevoa(vW, cam, vL.x, passa, junta);
			vLonge = longe_da_sombra(vW, CAMERA_POSITION_WORLD); LIGHT_VERTEX = (VIEW_MATRIX * vec4(onde_ha_sombra(vW, planta || vB == 1 ? vec3(0., .4, 0.) : N, vLonge), 1.)).xyz;
		}
		ALBEDO = vec3(1.); EMISSION = fixa * passa + junta; vSol = sol * passa;
	}
}

void light() { DIFFUSE_LIGHT += vSol * mix(ATTENUATION, 1., smoothstep(.85, .97, vLonge)); }
