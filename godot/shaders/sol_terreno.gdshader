// O chão visto do sol (terrenoS): só a distância. Sem textura: bloco vazado conta como cheio, e a placa descarta cedo o que está atrás.
shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled; // as duas faces, como solS: na borda do que está carregado, o morro só tem a de trás
#include "sol.gdshaderinc"
varying float vD;
void vertex() { vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); vD = -v.z; vec4 p = PROJECTION_MATRIX * v; p.xy = dobra(p.xy); POSITION = p; }
void fragment() { ALBEDO = guarda(vD); }
