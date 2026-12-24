// Chuva, neve, areia e respingos de uma vez só: CL_VS e CL_FS de src/frentes/40-clima.js. Cada instância é um retângulo; o número dela decide o que é, onde nasce e a velocidade.
// O lugar vem do tempo e do vento, preso ao mundo e repetido em três caixas em volta da câmera (11, 22 e 44 blocos): perto, meio e longe.
shader_type spatial;
render_mode unshaded, fog_disabled, shadows_disabled, cull_disabled, depth_draw_never, depth_test_disabled, skip_vertex_transform;
#include "comum.gdshaderinc"
uniform sampler2D uProf : hint_depth_texture, filter_nearest, repeat_disable;
uniform sampler2D uTopo : filter_nearest, repeat_enable;
uniform vec3 uDesl[3];
uniform vec3 uVel[3];
uniform vec4 uAte;
uniform vec4 uQtd;
varying vec3 vP;
varying vec2 vQ;
varying flat vec4 vC;
varying flat vec4 vT;
vec3 sorte(int a, int b, int c) { uvec3 v = uvec3(uint(a), uint(b), uint(c)) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> uvec3(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v >> uvec3(8u)) / 16777216.; }
vec4 coluna(vec2 p) { return texelFetch(uTopo, ivec2(floor(p)) & ivec2(63), 0); }

void vertex() {
	vec2 lugar = VERTEX.xy, canto = lugar * .5; vec3 cam = CAMERA_POSITION_WORLD; VERTEX = vec3(0., 0., 1e5); vC = vec4(0.); vT = vec4(0.); vP = vec3(0.); vQ = lugar;
	int id = INSTANCE_ID, k = id < int(uAte.x) ? 0 : id < int(uAte.y) ? 1 : id < int(uAte.z) ? 2 : 3, i = k == 0 ? id : id - int(uAte[k - 1]);
	vec3 a = sorte(i, k, 7), b = sorte(i, k, 19); float n = uQtd[k], alfa = clamp((n - float(i)) / (n * .2 + 1.), 0., 1.); // as últimas entram e saem aos poucos
	vec3 luz = uAmb * 1.2 + uLuzCor * .24, ar = mix(uHor, uCorT, uFecha); // ar: a cor do horizonte com o tempo fechando
	if (k == 3) { // respingo: anel deitado ou gotículas que saltam
		float u = uTempo * (2.1 + b.x) + b.y * 9., t = fract(u); vec3 s = sorte(i, k + int(floor(u)) % 4096, 31); vec2 q = cam.xz + mod(s.xy * 26. - cam.xz, 26.) - 13.; vec4 C = coluna(q); bool agua = C.x < 0.; float y = abs(C.x), d = length(vec3(q.x, y, q.y) - cam);
		alfa *= C.y * (1. - t) * smoothstep(13., 6., d);
		if (alfa >= .01) {
			bool anel = agua || b.z < .45; float r = anel ? mix(.03, agua ? .17 : .1, sqrt(t)) : .13; vec2 c = canto * 2. * r;
			vec3 lado = normalize(cross(vec3(0., 1., 0.), cam - vec3(q.x, y, q.y) + vec3(1e-3))); vP = anel ? vec3(q.x + c.x, y + .025, q.y + c.y) : vec3(q.x, y + r * .9, q.y) + lado * c.x + vec3(0., c.y, 0.);
			vT = vec4(3., anel ? 0. : 1., t, b.x); vC = vec4(mix(luz, ar, .45) * 1.5, alfa * (anel ? .34 : .5)); VERTEX = (VIEW_MATRIX * vec4(vP, 1.)).xyz;
		}
	} else {
		float caixa = b.x < .14 ? 11. : b.x < .48 ? 22. : 44.; vec3 cx = vec3(caixa, min(caixa, 22.), caixa); float f = (k == 0 ? 13. + floor(b.y * 7.) : 10. + floor(b.y * 13.)) / 16.; vec3 meio = cam + vec3(0., k == 2 ? 0. : cx.y * .16, 0.), rel = mod(a * cx + uDesl[k] * f - meio, cx) - cx * .5, p = meio + rel, v = uVel[k] * f;
		bool leve = k == 1; float s, L; if (k == 0) { s = .0075; L = length(v) * mix(.02, .032, b.z); } else if (leve) { s = mix(.04, .095, b.z * b.z); L = max(length(v) - 2.6, 0.) * .017; } else { s = mix(.01, .024, b.z); L = length(v) * mix(.02, .045, b.y); }
		// A deriva entra depois da conta da caixa, então nunca salta.
		if (leve) p += vec3(sin(uTempo * (.5 + b.z) + a.x * 40.), .35 * sin(uTempo * (.8 + a.z) + a.y * 50.), cos(uTempo * (.4 + a.y) + a.z * 40.)) * .32;
		else if (k == 2) { // a areia corre rente ao chão, acompanhando as dunas
			vec2 e = vec2(1.6, -1.6); float chao = (abs(coluna(p.xz).x) * 2. + abs(coluna(p.xz + e.xx).x) + abs(coluna(p.xz + e.yy).x) + abs(coluna(p.xz + e.xy).x) + abs(coluna(p.xz + e.yx).x)) / 6.;
			p.y = chao + .06 + a.y * a.y * a.y * 5.5 + sin(uTempo * (2. + b.z * 3.) + a.x * 50. + p.x * .4) * .12; rel.y = 0.;
		}
		vec4 C = coluna(p.xz), D = coluna(p.xz + (a.yz - .5) * 14.); float topo = abs(C.x), d = length(p - cam); // o tipo é lido um pouco ao lado: na divisa os dois tempos se misturam
		alfa *= D[k + 1] * smoothstep(.5, .36, max(abs(rel.x), abs(rel.z)) / caixa) * smoothstep(.5, .4, abs(rel.y) / cx.y) * smoothstep(.5, leve ? 2.4 : 1.7, d) * exp(-pow(d * uNev, 3.));
		if (alfa >= .01 && p.y + L >= topo) {
			vec3 dir = normalize(v), olho = (cam - p) / d, lado = normalize(cross(dir, olho) + vec3(1e-5)), junto = leve ? normalize(mix(cross(olho, lado), dir, clamp(L * 9., 0., 1.))) : dir;
			// Nunca mais fina que um ponto da tela: o que faltar de largura vira transparência, e nada pisca ao longe.
			float px = VIEWPORT_SIZE.y * .5 * abs(PROJECTION_MATRIX[1][1]) * s / d, falta = min(px / 1.25, 1.); s /= falta; alfa *= pow(falta, leve ? 1.5 : .8);
			vP = p + lado * canto.x * s + junto * canto.y * (L + s); vT = vec4(float(k), L / s, b.y * 6.28 + uTempo * (b.x - .5) * 1.6, a.z);
			float mao = uMao * clamp(1. - length(uMaoP - p) / 9., 0., 1.); luz += vec3(.9, .55, .27) * mao * mao;
			vC = k == 0 ? vec4(mix(luz * vec3(.92, 1., 1.08), ar, .4) * 1.5 + vec3(.012, .016, .022), alfa * mix(.7, .58, smoothstep(3., 18., d))) : leve ? vec4(luz * vec3(1.2, 1.24, 1.32) + uCorT * uFecha * .85, alfa * .92) : vec4((mix(luz * vec3(1.75, 1.3, .78), uCorT * 1.45, uFecha) + vec3(.03, .021, .011)) * (a.z < .4 ? .42 : 1.15), alfa * mix(.75, .5, a.y));
			VERTEX = (VIEW_MATRIX * vec4(vP, 1.)).xyz;
		}
	}
}

void fragment() {
	if (FRAGCOORD.z < textureLod(uProf, SCREEN_UV, 0.).r) discard; // atrás do terreno; à frente da água e do vidro
	if (vT.x < 2.5 && vP.y < abs(texelFetch(uTopo, ivec2(floor(vP.xz)) & ivec2(63), 0).x)) discard; // debaixo de teto ou chão, ponto a ponto
	float a;
	if (vT.x < .5) a = (1. - vQ.x * vQ.x) * smoothstep(-1., -.55, vQ.y) * smoothstep(1., -.1, vQ.y);
	else if (vT.x < 2.5) { // floco ou grão: uma cápsula de borda irregular, esticada pelo vento
		vec2 q = vec2(vQ.x, vQ.y * (vT.y + 1.)); q.y -= clamp(q.y, -vT.y, vT.y); float g = atan(q.y, q.x) + vT.z, r = length(q);
		if (vT.x < 1.5) r *= 1. + (.13 * sin(g * 2. + vT.w * 20.) + .1 * sin(g * 5. - vT.w * 31.)) * smoothstep(3., .5, vT.y); a = smoothstep(1., .1, r) * mix(1., smoothstep(1., .2, abs(vQ.y)), clamp(vT.y * .4, 0., 1.));
	} else if (vT.y < .5) { float r = length(vQ); a = smoothstep(.28, 0., abs(r - .72)); }
	else { a = 0.; for (int j = 0; j < 4; j++) { float h = fract(vT.w * (7.3 + float(j) * 3.1) + float(j) * .37), x = (h - .5) * 2. * vT.z, y = vT.z * (1.7 + h) * (1. - vT.z) * 1.6 - 1.; a = max(a, smoothstep(.17, .03, length(vQ - vec2(x, y)))); } }
	a *= vC.a; if (a < .004) discard; ALBEDO = vC.rgb; ALPHA = a;
}
