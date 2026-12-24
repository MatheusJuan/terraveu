// O terreno do jogo (VT_TERRENO e FRAG.terreno): textura por camada, relevo por paralaxe, normal, mancha larga de tom, magma vivo e vento nas plantas.
// CUSTOM0: textura, face e tipo, u, v (bytes). CUSTOM1: céu, luz quente, luz fria e oclusão. São os mesmos bytes que o jogo manda para a placa.
#include "comum.gdshaderinc"
uniform sampler2DArray uTex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2DArray uNrm : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2DArray uAlt : filter_linear_mipmap_anisotropic, repeat_disable;
uniform float uRelevo = 1.;
uniform int passos_relevo = 12;
uniform sampler2D uLava : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D uLava2 : filter_linear_mipmap_anisotropic, repeat_enable;
uniform int magma = -1;
uniform int barro = -1;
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

#include "vento.gdshaderinc"

void vertex() {
	ivec4 d = ivec4(CUSTOM0 * 255. + .5); vN = d.y & 7; vB = d.y >> 3; vUv = vec3(vec2(d.zw) / 16., float(d.x)); vL = CUSTOM1;
	vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; 
#ifdef OPACO
	vec3 v = vec3(0.);
#else
	vec3 v = balanco(vB, vW);
#endif
	vW += v; VERTEX += v * mat3(MODEL_MATRIX); NORMAL = vN == 6 && vB != 3 || vB == 1 ? uLuz * mat3(MODEL_MATRIX) : NO[vN]; /* planta: a normal só serve ao viés do motor, que não pode empurrar a copa para fora da própria sombra; a peça sólida (3) fica fora disso */ // o vento e a luz são do mundo; os chunks não giram, mas a árvore que tomba gira
}

void fragment() {
	bool planta = vN == 6, peca = planta && vB == 3, folha = planta && !peca || vB == 1; vec3 uv = vUv, cam = CAMERA_POSITION_WORLD; float cava = 0., tapa = 0.; vec2 gx = dFdx(vUv.xy) * .7, gy = dFdy(vUv.xy) * .7; vec3 face = cross(dFdx(vW), dFdy(vW)); float dist = length(cam - vW);
	if (IN_SHADOW_PASS) {
#ifndef OPACO
		if (planta && vB == 1 && length(vUv.xy - .5) > .48) discard;
		if (texture(uTex, vUv).a < .5) discard;
#endif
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
			float perto = forca / .085; tapa = clamp(tapa * 3., 0., 1.) * perto; cava *= perto;
			// Na parede, o relevo não pode dar a volta: passar da base traria o topo do desenho (a franja de capim) para baixo.
			uv.x = fract(uv.x); uv.y = vN == 2 || vN == 3 ? fract(uv.y) : clamp(uv.y, 0., 1.);
		}
		vec4 t = textureGrad(uTex, uv, gx, gy);
#ifndef OPACO
		if (planta && vB == 1) { vec2 q = vUv.xy - .5; if (dot(q, q) > .235 + .06 * sin(atan(q.y, q.x) * 7.)) discard; }
		if (t.a * (planta ? 1.25 : 1.) < .5) discard;
#endif
		vec3 alb = t.rgb * t.rgb, fixa, sol = vec3(0.), passa, junta;
		if (int(vUv.z + .5) == magma) {
			// Deitada, a lava deriva devagar; na parede, escorre. As duas pinturas se revezam em manchas, para não se ver a repetição.
			vec2 p = vN == 2 || vN == 3 ? vW.xz / 7. + uTempo * vec2(.012, .007) : vec2(vW.x + vW.z, vW.y) / 6. + vec2(0., uTempo * .05);
			vec2 torce = (vec2(texture(uRuido, p * .45 + uTempo * .004).r, texture(uRuido, p * .6 - uTempo * .006).g) - .5) * .09;
			vec3 l1 = texture(uLava, p + torce).rgb, l2 = texture(uLava2, p * .83 - torce + vec2(.37, .11) - uTempo * .004).rgb, l = mix(l1, l2, smoothstep(.38, .62, texture(uRuido, vW.xz * .021 + uTempo * .0035).r));
			fixa = l * l * vec3(2.3, 1.55, 1.); nevoa(vW, cam, 1., passa, junta);
		} else {
			vec4 m = textureGrad(uNrm, uv, gx, gy); vec2 x = (m.xy * 2. - 1.) * 1.6 * smoothstep(70., 8., dist);
			// Chão úmido só onde a coluna vê o céu: a luz cheia (15) cai já no primeiro bloco coberto.
			if (uMolha > 0. && !planta) { float s = uMolha * smoothstep(.94, 1., vL.x), cima = max(NO[vN].y, 0.), poca = s * cima * smoothstep(.46, .66, texture(uRuido, vW.xz * .037 + .21).r); alb *= 1. - s * (.2 + .18 * cima) - .14 * poca; m.z = mix(m.z, .9, s * (.25 + .25 * cima) + poca * .45); x *= 1. - .6 * poca; }
			alb *= (1. - .3 * cava) * (1. - .4 * tapa);
			vec3 N = planta ? normalize(vec3(0., 1., 0.) + normalize(cam - vW) * .35) : normalize(NO[vN] + TU[vN] * x.x + TV[vN] * x.y);
			if (peca) { N = normalize(face); if (dot(N, cam - vW) < 0.) N = -N; } // trilho, vagonete e cristal: a face de verdade recebe o sol, não a luz de folha
			// Barro perto da lava puxa para o vermelho: sem isto a luz quente o deixa laranja e ele se confunde com ela.
			if (int(vUv.z + .5) == barro) alb *= mix(vec3(1.), vec3(.8, .34, .3), smoothstep(.35, .85, vL.y));
			alb *= .72 + .56 * texture(uRuido, vW.xz * .013).r; if (folha) alb *= .8 + .4 * texture(uRuido, vW.xz * .05 + .5).g;
			iluminar(alb, N, vW, cam, vL, m.z, m.w, folha, fixa, sol); nevoa(vW, cam, vL.x, passa, junta);
			vLonge = longe_da_sombra(vW, CAMERA_POSITION_WORLD); LIGHT_VERTEX = (VIEW_MATRIX * vec4(onde_ha_sombra(vW, folha ? vec3(0., .4, 0.) : N, vLonge), 1.)).xyz;
		}
		ALBEDO = vec3(1.); EMISSION = fixa * passa + junta; vSol = sol * passa;
	}
}

void light() { DIFFUSE_LIGHT += vSol * mix(ATTENUATION, 1., smoothstep(.85, .97, vLonge)); }
