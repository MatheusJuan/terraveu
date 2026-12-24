// Criaturas, robôs, itens e peças vistos do sol (pecS): só a distância.
shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled;
#include "sol.gdshaderinc"
varying float vD;
void vertex() { vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); vD = -v.z; vec4 p = PROJECTION_MATRIX * v; p.xy = dobra(p.xy); POSITION = p; }
void fragment() { ALBEDO = guarda(vD); }
