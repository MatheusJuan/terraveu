// O mapa do sol: apertado para sobrar detalhe perto do jogador (DOBRA em src/render.js), e a distância guardada em dois canais, porque 16 bits não bastam para 420 blocos.
vec2 dobra(vec2 p) { return p / (length(p) * .86 + .14); }
vec3 guarda(float d) { return vec3(floor(d), fract(d), 0.); }
