// O chão sem recorte nem balanço: sem discard, a placa descarta antes de pintar o que está tapado.
shader_type spatial;
render_mode ambient_light_disabled, specular_disabled, fog_disabled;
#define OPACO
#include "terreno.gdshaderinc"
