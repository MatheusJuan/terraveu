// Obsidiana: vidro negro lascado. Fraturas em concha, com o brilho frio da lasca e uma aresta clara. O tom vem do material de cada placa.
P.fx_obsidiana = (u, v) => {
  const n = vfbm(u, v, 3, 951), k = voro(u + n * .1, v, 3, 953), onda = Math.sin((k.d * 9 + n * 1.5) * 6.283) * .5 + .5, r = suave(0, .045, k.borda);
  return { c: mescla(mescla(hex('#4b5264'), hex('#7a839a'), k.id * .55 + onda * .3), hex('#c3cbe0'), (1 - r) * .55), h: k.id * .5 + onda * .18 + r * .25, e: .38 + k.id * .16 };
};
// Chão em brasa das marcas de golpe: placas escuras e rachaduras acesas. As rachaduras são brancas, e a cor vem de quem desenha.
P.fx_brasa = (u, v) => {
  const n = vfbm(u, v, 4, 961), a = voro(u + n * .08, v, 2, 963), b = voro(u, v + n * .06, 5, 965), r = 1 - suave(.015, .13, a.borda), fina = (1 - suave(0, .05, b.borda)) * .55, q = Math.max(r, fina);
  return { c: mescla(mescla(hex('#1c1210'), hex('#4a2c24'), n * .6 + a.id * .3), hex('#ffffff'), q), h: 1 - q, e: .15, l: q };
};
