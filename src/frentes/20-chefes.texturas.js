// Pinturas dos chefes. Rodam também nos Workers: só usam o que há no trecho TEXTURAS e o núcleo.
// Arenito: camadas de cores diferentes, onduladas, com a linha escura entre elas.
P.arenito = (u, v) => {
  const w = vfbm(u, v, 3, 701), y = (v + (w - .5) * .16 + Math.sin(u * 6.283) * .025) * 6, i = ((Math.floor(y) % 6) + 6) % 6, f = y - Math.floor(y), g = vfbm(u, v, 18, 703), cor = ['#c79a62', '#d6ae74', '#bd8c56', '#dcba84', '#c2935c', '#d0a56c'][i], junta = suave(0, .12, f) * suave(1, .9, f);
  return { c: mescla(hex('#a4703f'), mescla(hex(cor), hex('#efd3a0'), g * .35), .4 + .6 * junta), h: junta * .7 + g * .25, e: .1 };
};
// Osso antigo: liso, com veios compridos e poros gastos pela areia.
P.costela = (u, v) => {
  const n = vfbm(u, v, 4, 711), veio = vn(u * 14, v * 3, 14, 713), k = voro(u, v, 4, 715), poro = suave(.16, .05, k.d) * (k.id > .6 ? 1 : 0);
  return { c: mescla(mescla(hex('#d3c096'), hex('#f3e8cc'), n * .6 + veio * .4), hex('#8f7850'), Math.max(poro * .7, suave(.78, .95, veio) * .3)), h: n * .3 + veio * .25 - poro * .5, e: .2 };
};
