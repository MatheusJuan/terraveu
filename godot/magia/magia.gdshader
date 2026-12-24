// O shader das magias (src/frentes/45-magias-d-desenho.js), com os mesmos nomes e contas. Alfa pré-multiplicado: a mesma chamada soma luz e escurece, e o violeta não some na areia nem na neve de dia.
// Cada instância leva sete vec4, uma linha de uDados, na ordem em que MG_anel, MG_fio e MG_grao escrevem.
shader_type spatial;
render_mode unshaded, blend_premul_alpha, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled, skip_vertex_transform;
global uniform float uNev;
global uniform sampler2D uRuido : filter_linear_mipmap, repeat_enable;
uniform highp sampler2D uDados : filter_nearest, repeat_disable;
uniform highp sampler2D uMgAlt : filter_nearest, repeat_disable;
uniform sampler2D uMgSinais : filter_linear_mipmap, repeat_disable;
uniform int uInicio = 0;
uniform float uMgEmi = 1.;
uniform float uMgSol = 0.; // 1 a céu aberto de dia. Sobre neve e areia claras a magia cobre mais o fundo, senão desbota
varying flat vec4 vC;
varying vec4 vD;
varying vec4 vQ;
varying flat vec4 vF;
const vec3 VAZIO = vec3(.013, .003, .026); // o escuro do Véu

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
vec3 gira(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
// Ponto do anel no ângulo a, deslocado w dentro da faixa.
vec3 noAnel(float a, float w, float raio, float incl) { return vec3(cos(a), 0., sin(a)) * (raio + w * cos(incl)) + vec3(0., w * sin(incl), 0.); }
// Ponto do fio em k: curva pelo ponto de controle, mais a rachadura, que se mexe devagar e é presa nas pontas.
vec2 no_(float n, float s7, float fase) { float s = s7 * 7.1; return vec2(h1(n + s) - .5 + .35 * sin(fase + n * 2.3), h1(n * 3.7 + s) - .5 + .35 * cos(fase * 1.2 + n * 1.7)); }
vec3 noFio(float k, vec3 u, vec3 v, vec4 mA, vec4 mB, vec4 mE, vec4 mF, vec4 mG) {
	vec3 p = mix(mix(mA.xyz, mE.xyz, k), mix(mE.xyz, mB.xyz, k), k); float f = k * clamp(floor(length(mB.xyz - mA.xyz) * 2.1 + .5), 3., 14.), n = floor(f); vec2 q = mix(no_(n, mG.w, mF.w), no_(n + 1., mG.w, mF.w), f - n); // poucos trechos retos, conforme o comprimento
	return p + (u * q.x + v * q.y * .6) * mE.w * 2. * min(1., 6. * k * (1. - k));
}
// Devolve false para o vértice que não existe: ele vai para trás da câmera.
bool monta(vec3 pos, vec3 nor, vec2 uv, int linha, vec3 cam, float px0, out vec3 P, out vec4 c, out vec4 d4, out vec4 q4, out vec4 f4) {
	vec4 mA = texelFetch(uDados, ivec2(0, linha), 0), mB = texelFetch(uDados, ivec2(1, linha), 0), mC = texelFetch(uDados, ivec2(2, linha), 0), mD = texelFetch(uDados, ivec2(3, linha), 0), mE = texelFetch(uDados, ivec2(4, linha), 0), mF = texelFetch(uDados, ivec2(5, linha), 0), mG = texelFetch(uDados, ivec2(6, linha), 0);
	float parte = floor(uv.x * .1 + .01), alfa = mD.w; c = mC; d4 = mD; q4 = vec4(0.); f4 = vec4(parte, 0., 0., 0.); P = vec3(0.);
	if (parte > 3.5) { // grão
		P = mA.xyz + gira(mB, pos * vec3(mA.w, mA.w * mE.x, mA.w)); vec3 n = gira(mB, normalize(nor * vec3(1., 1. / mE.x, 1.))); q4 = vec4(uv.x - 40., uv.y, .5 + .5 * dot(n, normalize(vec3(.35, .8, .45))), pow(1. - abs(dot(n, normalize(cam - P))), 2.));
	} else {
		float e = pos.y, lado = pos.z, esp; vec3 T;
		if (parte < 2.5) {
			float seg = mF.w, i = pos.x; if (i > seg - .5) return false;
			float s = (i + e) / seg * 2. - 1., meio = (i + .5) / seg * 2. - 1., q = mE.w, cai = 0., ponta = 1.; vec3 solto = vec3(0.);
			if (q > 0.) { // parte-se em 6 a 8 arcos, que abrem espaço, caem e somem. Cada um afina até a ponta, como lâmina
				float n = 6. + floor(h1(mG.w) * 3.), id = floor((meio * .5 + .5) * n), h = h1(id + mG.w * 3.), k = (id + .5) / n * 2. - 1.; float i0 = ceil(id * seg / n - .5), i1 = ceil((id + 1.) * seg / n - .5);
				ponta = 1. - smoothstep(.35, 1., abs(i + e - (i0 + i1) * .5) / max((i1 - i0) * .5, .5)) * min(1., q * 7.); s = mix(k, s, 1. - .4 * q); cai = q * q * (.5 + 1.6 * h); solto = vec3(cos(k * PI + mE.x), 0., sin(k * PI + mE.x)) * (h - .3) * 1.1 * q; alfa *= 1. - smoothstep(.35 + .3 * h, 1., q);
			}
			float g = clamp(s * PI, -mE.y, mE.y), a = mE.x + g, da = .02; if (mE.y < PI - .01) ponta *= smoothstep(0., 1., (mE.y - abs(g)) * mA.w / max(mF.x * .7, .02)); // o arco que nunca fecha a volta também afina
			float w = (parte < .5 ? -.5 : parte < 1.5 ? .5 : lado * .5) * ponta; alfa *= smoothstep(0., .3, ponta); vec3 L = noAnel(a, w * mF.x, mA.w, mF.z) + solto; T = gira(mB, noAnel(a + da, w * mF.x, mA.w, mF.z) - noAnel(a - da, w * mF.x, mA.w, mF.z)); P = mA.xyz + gira(mB, L);
			// Anel no chão: cada trecho liga duas alturas, e a tangente leva o degrau em conta para a linha não fazer ponta.
			if (mG.z >= 0.) { int y = int(mG.z + .5); float ha = texelFetch(uMgAlt, ivec2(int(i + .5), y), 0).r, hb = texelFetch(uMgAlt, ivec2(int(i + 1.5), y), 0).r; P.y += mix(ha, hb, e); T.y += (hb - ha) * da * seg / PI; }
			P.y -= cai; esp = mF.y * mix(.35, 1., ponta);
			if (parte > 1.5) { float n = max(floor(mG.x), 1.); q4 = vec4((a - mE.z) / (2. * PI) * n, lado, 0., 0.); f4 = vec4(parte, mG.x, mG.y, 2. * PI * mA.w / (n * max(mF.x, .01))); }
		} else {
			float k = mix(mF.x, mF.y, (pos.x + e) / 24.), d = 1. / 24.; vec3 X = mB.xyz - mA.xyz, u = normalize(abs(X.y) > .9 * length(X) ? cross(X, vec3(1., 0., 0.)) : cross(X, vec3(0., 1., 0.))), v = normalize(cross(X, u));
			P = noFio(k, u, v, mA, mB, mE, mF, mG); T = noFio(min(k + d, 1.), u, v, mA, mB, mE, mF, mG) - noFio(max(k - d, 0.), u, v, mA, mB, mE, mF, mG); esp = mix(mA.w, mB.w, k); if (mF.z > 1.5) esp *= smoothstep(0., .3, k);
			if (mF.z > 2.5) esp = mA.w * pow(max(sin(k * PI), 0.), .8) * (1. + .12 * sin(k * 23. + mF.w * 2.)); q4 = vec4(k, lado, 0., 0.); f4 = vec4(parte, mF.z, mF.w, 0.);
		}
		if (parte < 1.5 || parte > 2.5) { // linha: virada para a câmera e nunca mais fina que um ponto da tela, o que falta de largura vira transparência
			float d = length(cam - P), px = px0 / d, L = parte < 1.5 ? esp * 2.6 : f4.y < .5 ? esp * 2.6 : esp, falta = min(L * px / 1.6, 1.); vec3 S = dot(mG.xyz, mG.xyz) > .01 && parte > 2.5 ? mG.xyz : cross(normalize(T + vec3(1e-6)), (cam - P) / d); float n = length(S);
			P += S / max(n, .05) * pos.z * L / max(falta, .02); alfa *= falta; q4.y = pos.z;
		}
	}
	float d = length(cam - P); alfa *= exp(-pow(d * uNev, 3.)) * smoothstep(.25, 1.3, d); // na névoa e colada no olho ela some
	d4.w = alfa; return true;
}
void vertex() {
	vec3 P; vec4 a, b, c, d; bool ha = monta(VERTEX, NORMAL, UV, INSTANCE_ID + uInicio, CAMERA_POSITION_WORLD, VIEWPORT_SIZE.y * .5 * abs(PROJECTION_MATRIX[1][1]), P, a, b, c, d);
	vC = a; vD = b; vQ = c; vF = d; VERTEX = ha ? (VIEW_MATRIX * vec4(P, 1.)).xyz : vec3(0., 0., 9.); NORMAL = vec3(0., 0., 1.);
}
void fragment() {
	float parte = vF.x, a = 0., x = abs(vQ.y), larg = fwidth(vQ.y); vec3 c = vec3(0.); // c: luz que soma; a: quanto cobre o fundo
	if (parte < 1.5 || (parte < 3.5 && parte > 2.5 && vF.y < .5)) { float m = smoothstep(.3, .44, x), n = smoothstep(.04, .24, x), h = (1. - x) * (1. - x) * .3; m = 1. - m; n = 1. - n; vec3 b = parte < 1.5 ? vC.rgb : mix(vC.rgb, vD.rgb, n); c = b * (m * .85 + h) + (parte < 1.5 ? mix(b, vD.rgb, .7) * .8 : b * .2 + dot(b, vec3(.2))) * n; a = max(m * mix(.85, 1., uMgSol), parte > 1.5 ? vC.w * uMgSol * (1. - smoothstep(.6, 1., x)) : 0.); } // cor cheia na beira, clara no meio
	else if (parte < 2.5) { // faixa: vazio escuro, e um sinal por casa
		a = min(vC.w * (1. + .6 * uMgSol), .94) * (1. - smoothstep(.86, 1., x)); c = vC.rgb * (pow(x, 5.) * .42 + .035);
		if (vF.y > .5) {
			float n = floor(vF.y), ve = fract(vF.y) * (1. - uMgSol), casa = floor(vQ.x), k = mod(casa, n), aceso = clamp(vF.z - k, 0., 1.); vec2 q = vec2((vQ.x - casa - .5) * vF.w * 2., vQ.y) * 1.42; // 1.42: folga entre o sinal e as linhas
			if (max(abs(q.x), abs(q.y)) < 1.24) {
				float id = mod(k * 5. + 3., 12.); vec2 o = vec2(mod(id, 4.), floor(id * .25)), uvs = (o + (q / 1.3) * .5 + .5) / vec2(4., 3.); float w = larg * 1.42, d = (.5 - textureLod(uMgSinais, uvs, clamp(log2(w * 24.6), 0., 4.)).r) * .8;
				float m = 1. - smoothstep(-w * .75, w * .75, d - .012), n2 = 1. - smoothstep(-w * .75, w * .75, d + .05), h = (1. - smoothstep(0., .34, d)) * .26; c += mix(vC.rgb * .42 + vD.rgb * .42 * ve, vD.rgb * 1.2, aceso) * (m + h * aceso) + (vD.rgb * .5 + .2) * n2 * aceso; a = max(a, m * mix(.4 + .25 * ve, .85, aceso));
			}
			// Entre um sinal e outro, um losango; junto da linha de dentro, um pespontado que anda com o anel.
			vec2 e = vec2((abs(fract(vQ.x) - .5) - .5) * vF.w * 2., vQ.y); float w2 = larg * 1.4, p = 1. - smoothstep(-w2, w2, abs(e.x) * 1.1 + abs(e.y) - .2), t = (1. - smoothstep(-w2, w2, abs(vQ.y + .74) - .035)) * smoothstep(.3, .36, abs(fract(vQ.x * 4.) - .5)); c += vC.rgb * (p * 1.3 + t * .8); a = max(a, max(p, t) * .7);
		}
	} else if (parte < 3.5) {
		float k = vQ.x;
		if (vF.y < 1.5) { float m = 1. - smoothstep(.5, 1., x), n = 1. - smoothstep(.06, .34, x); c = (vC.rgb * m * m * (.75 + .25 * sin(k * 60. - vF.z * 5. + x * 4.)) + vD.rgb * n) * .95; a = max(vC.w * m, m * .7); if (vC.w > 0.) c = vC.rgb * m * m * .6; }
		else { float beira = vF.y > 2.5 ? smoothstep(.62, .86, x) * (1. - smoothstep(.9, 1., x)) : smoothstep(.5, .8, x) * (1. - smoothstep(.82, 1., x)), dentro = 1. - smoothstep(.9, 1., x), r = textureLod(uRuido, vec2(k * .9 - vF.z * .12, x * .22 + k * .3), 2.).r; c = mix(vC.rgb, vD.rgb, beira * .35) * beira * (vF.y > 2.5 ? 1.5 : .8) + vC.rgb * dentro * .16 * smoothstep(.5, .75, r); a = vC.w * dentro; }
	} else { float b = min(vQ.x, min(vQ.y, 1. - vQ.x - vQ.y)), fio = 1. - smoothstep(.04, .13, b), clara = .45 + .75 * vQ.z; c = vC.w > .5 ? vC.rgb * clara + vD.rgb * (fio * 1.1 + vQ.w * .35) : mix(vC.rgb * clara, vD.rgb, fio * .5) * 1.25; a = vC.w > .5 ? 1. : .8; }
	a *= vD.w; if (a < .003 && dot(c, vec3(1.)) * vD.w < .003) discard;
	ALBEDO = c * vD.w * uMgEmi * (1. + .5 * uMgSol) + VAZIO * a; ALPHA = a;
}
