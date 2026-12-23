// Pinturas dos chefes. Rodam também nos Workers: só usam o que há no trecho TEXTURAS e o núcleo.
// Arenito: camadas de cores diferentes, onduladas, com a linha escura entre elas.
P.arenito = (u, v) => {
  const w = vfbm(u, v, 3, 701), y = (v + (w - .5) * .16 + Math.sin(u * 6.283) * .025) * 6, i = ((Math.floor(y) % 6) + 6) % 6, f = y - Math.floor(y), g = vfbm(u, v, 18, 703), cor = ['#c79a62', '#d6ae74', '#bd8c56', '#dcba84', '#c2935c', '#d0a56c'][i], junta = suave(0, .12, f) * suave(1, .9, f);
  return { c: mescla(hex('#a4703f'), mescla(hex(cor), hex('#efd3a0'), g * .35), .4 + .6 * junta), h: junta * .7 + g * .25, e: .1 };
};
// Osso antigo: liso, com veios compridos e poros gastos pela areia.
P.costela = (u, v) => {
  const n = vfbm(u, v, 4, 711), veio = vn(u * 14, v * 3, 14, 713), k = voro(u, v, 4, 715), poro = suave(.16, .05, k.d) * (k.id > .6 ? 1 : 0);
  return { c: mescla(mescla(hex('#e0bd7c'), hex('#ffedbd'), n * .6 + veio * .4), hex('#96733f'), Math.max(poro * .7, suave(.78, .95, veio) * .3)), h: n * .3 + veio * .25 - poro * .5, e: .2 };
};
// Gelo antigo: azul fundo, com fraturas claras. O aceso tem um cristal no miolo.
P.gelo_antigo = (u, v) => {
  const n = vfbm(u, v, 3, 721), k = voro(u + n * .12, v, 3, 723), f = voro(u, v + n * .1, 6, 725), r = suave(0, .05, k.borda), r2 = suave(0, .03, f.borda);
  return { c: mescla(mescla(hex('#4f86ad'), hex('#8fc0da'), n * .7 + k.id * .3), hex('#d9f2fb'), (1 - r) * .75 + (1 - r2) * .2), h: r * .5 + n * .25, e: .85 };
};
P.gelo_lume = (u, v) => { const o = P.gelo_antigo(u, v), k = voro(u, v, 2, 731), d = suave(.42, .08, k.d); return { c: mescla(o.c, hex('#b9f6ff'), d * .85), h: o.h + d * .3, e: .9, l: d * .85 }; };
// Ninho: galhos compridos cruzados, claros por cima e escuros no vão, com penugem branca presa no meio.
P.ninho = (u, v) => {
  const a = Math.abs(Math.sin((u * 2 + v) * 12.566 + vn(u * 4, v * 4, 4, 741) * 2)), b_ = Math.abs(Math.sin((u - v * 2) * 12.566 + vn(u * 4, v * 4, 4, 743) * 2)), cima = vn(u * 5, v * 5, 5, 747) > .5, g = suave(.35, .9, cima ? a : b_), pena = suave(.6, .74, vfbm(u, v, 4, 745));
  return { c: mescla(mescla(hex('#5a3426'), hex(cima ? '#dc9a6e' : '#b87852'), g), hex('#f2f6fc'), pena * .85), h: g * .8 + pena * .5, e: .08 };
};
