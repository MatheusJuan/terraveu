// VERT.peca e FRAG.peca do jogo (src/render.js). MAO: em primeira pessoa, sempre à frente do mundo. PARTE: malha esculpida, em vez da caixa que se arredonda.
// INSTANCE_CUSTOM: x, a luz do lugar em três bytes; y, o arredondado da caixa ou, na parte, 1 quando a cor é única; z e w, a textura do lado e a do topo.
uniform sampler2DArray uTex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2DArray uNrm : filter_linear_mipmap_anisotropic, repeat_disable;
varying vec3 vW;
varying vec3 vN;
varying vec3 vL;
varying vec4 vC;
varying flat vec2 vT;
varying float vCima;
varying vec3 vSol;
varying float vLonge;

void vertex() {
	vec3 p = VERTEX, n = NORMAL; mat3 m = mat3(MODEL_MATRIX); float l = INSTANCE_CUSTOM.x;
	vL = vec3(mod(l, 256.), mod(floor(l / 256.), 256.), floor(l / 65536.)) / 255.; vCima = n.y;
#ifdef PARTE
	bool lisa = INSTANCE_CUSTOM.y > .5; vC = lisa ? COLOR : CUSTOM0; vT = vec2(lisa ? -1. : UV2.x);
#else
	float r = INSTANCE_CUSTOM.y; vec3 e = normalize(p); p = mix(p, e * .5 * mix(1., 1.12, 1. - r), r); n = normalize(mix(n, e, r)); vC = COLOR; vT = INSTANCE_CUSTOM.zw;
#endif
	n /= vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2])) + 1e-6; vN = normalize(m * n); vW = (MODEL_MATRIX * vec4(p, 1.)).xyz;
	VERTEX = (VIEW_MATRIX * vec4(vW, 1.)).xyz; NORMAL = mat3(VIEW_MATRIX) * vN;
#ifdef MAO
	POSITION = PROJECTION_MATRIX * vec4(VERTEX, 1.); POSITION.z = POSITION.z * .04 + POSITION.w * .9575; // a faixa do jogo (z * .04 - w * .955), com a profundidade invertida do Godot
#endif
}

void fragment() {
	vec3 N = normalize(vN), alb = vC.rgb, fixa, sol; float e = .25, l = vC.a;
	if (vT.x >= 0.) { float k = abs(vCima) > .5 ? vT.y : vT.x; vec4 t = texture(uTex, vec3(UV, k)); if (t.a < .5) discard; alb *= t.rgb * t.rgb; vec4 m = texture(uNrm, vec3(UV, k)); e = m.z; l += m.w; }
	iluminar(alb, N, vW, CAMERA_POSITION_WORLD, vec4(vL, 1.), e, l, false, fixa, sol); ALBEDO = vec3(1.);
	vLonge = longe_da_sombra(vW, CAMERA_POSITION_WORLD); LIGHT_VERTEX = (VIEW_MATRIX * vec4(onde_ha_sombra(vW, N, vLonge), 1.)).xyz;
#ifdef MAO
	// Luz presa à câmera e borda chanfrada, para o volume ler em qualquer direção.
	float s = 1.; if (vT.x < 0.) { s = .5 + .7 * max(dot(normalize(mat3(VIEW_MATRIX) * N), normalize(vec3(-.45, .72, .53))), 0.); float b = min(min(UV.x, 1. - UV.x), min(UV.y, 1. - UV.y)); s *= mix(.66, 1., smoothstep(.02, .11, b)); }
	EMISSION = fixa * s; vSol = sol * s;
#else
	vec3 passa, junta; nevoa(vW, CAMERA_POSITION_WORLD, vL.x, passa, junta); EMISSION = fixa * passa + junta; vSol = sol * passa;
#endif
}

void light() { DIFFUSE_LIGHT += vSol * mix(ATTENUATION, 1., smoothstep(.85, .97, vLonge)); }
