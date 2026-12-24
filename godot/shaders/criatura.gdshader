// O shader das peças do jogo (FRAG.peca) para os modelos importados. CUSTOM0 traz a cor exata e a luz própria de cada vértice: a cor de vértice do Godot tem só 8 bits e não passa de 1.
shader_type spatial;
render_mode ambient_light_disabled, specular_disabled, fog_disabled;
#include "comum.gdshaderinc"
uniform sampler2D cor_tex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D orm_tex : filter_linear_mipmap_anisotropic, repeat_disable; // vermelho: luz própria; verde: 1 - brilho
uniform bool tem_textura = false;
instance uniform vec3 luz_do_lugar = vec3(1., 0., 0.); // céu, quente e fria onde a criatura está, de 0 a 1
instance uniform vec4 pisca = vec4(0.); // cor e força do vermelho de quem apanha
varying vec3 vW;
varying vec3 vN;
varying vec4 vC;
varying vec3 vSol;
varying float vLonge;

void vertex() { vC = CUSTOM0; vW = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; vN = MODEL_NORMAL_MATRIX * NORMAL; }

void fragment() {
	vec3 alb = vC.rgb, fixa, sol, passa, junta; float e = .25, l = vC.a;
	if (tem_textura) { vec4 t = texture(cor_tex, UV); if (t.a < .5) discard; vec3 m = texture(orm_tex, UV).rgb; alb *= t.rgb * t.rgb; e = 1. - m.g; l += m.r; }
	if (pisca.a > 0.) { alb = pisca.rgb; l = pisca.a; e = .25; }
	iluminar(alb, normalize(vN), vW, CAMERA_POSITION_WORLD, vec4(luz_do_lugar, 1.), e, l, false, fixa, sol);
	nevoa(vW, CAMERA_POSITION_WORLD, luz_do_lugar.x, passa, junta);
	ALBEDO = vec3(1.); EMISSION = fixa * passa + junta; vSol = sol * passa;
	vLonge = longe_da_sombra(vW, CAMERA_POSITION_WORLD); LIGHT_VERTEX = (VIEW_MATRIX * vec4(onde_ha_sombra(vW, normalize(vN), vLonge), 1.)).xyz;
}

void light() { DIFFUSE_LIGHT += vSol * mix(ATTENUATION, 1., smoothstep(.85, .97, vLonge)); }
