// Obsidiana: vidro negro lascado. Fraturas em concha, com o brilho frio da lasca e uma aresta clara. O tom vem do material de cada placa.
P.fx_obsidiana = (u, v) => {
  const n = vfbm(u, v, 3, 951), k = voro(u + n * .1, v, 3, 953), onda = Math.sin((k.d * 9 + n * 1.5) * 6.283) * .5 + .5, r = suave(0, .045, k.borda);
  return { c: mescla(mescla(hex('#4b5264'), hex('#7a839a'), k.id * .55 + onda * .3), hex('#c3cbe0'), (1 - r) * .55), h: k.id * .5 + onda * .18 + r * .25, e: 1 };
};
