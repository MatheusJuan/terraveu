// Quatro pontos vizinhos dividem a caminhada: cada um parte de um quarto diferente do passo, e a média dos quatro vale por quatro vezes mais passos.
// O jogo faz esses passes num quadro menor e os borra depois; aqui não há quadro menor, e o ruído por ponto apareceria como grão.
float parte_da_quadra(vec2 p) { vec2 q = mod(floor(p), 2.); return (q.x * 2. + abs(q.x - q.y)) * .25 + .125; }
vec3 media_da_quadra(vec3 v, vec2 p) { vec2 s = .5 - mod(floor(p), 2.); v += s.x * dFdxFine(v); return v + s.y * dFdyFine(v); }
