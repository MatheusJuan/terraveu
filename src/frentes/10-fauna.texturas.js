// Cristal bruto: facetas grandes com veio claro na quina, mais fundo e escuro no meio. A luz própria acompanha as quinas.
const facetaFA = (a, b, c, s, luz) => (u, v) => {
  const w = voro(u * .999, v * .999, 3, s), q = suave(0, .09, w.borda), g = vfbm(u, v, 6, s + 3), f = .35 + .65 * w.id, fio = 1 - q;
  return { c: mescla(mescla(hex(a), hex(b), trava(f * .8 + g * .35)), hex(c), fio * .8), h: q * .6 + f * .5, e: .95, l: luz * (.35 + f * .4 + fio * 1.1) };
};
P.fa_cristal = facetaFA('#0f5f8c', '#53c9e6', '#dcfbff', 911, .3); P.fa_cristal_lilas = facetaFA('#4a2f9e', '#a98cf5', '#f0e6ff', 917, .28);
// Vidraça da aranha: borda larga acesa, um risco de brilho e um chuvisco de pontos que tinge o meio sem tapar.
P.fa_vitrea = (u, v) => { const m = Math.min(u, v, 1 - u, 1 - v), x = u * 64 | 0, y = v * 64 | 0, risco = Math.abs(u - v - .12) < .035 && u > .3 && u < .82, borda = m < .085, tinta = x % 2 === 0 && y % 2 === 0; return { c: borda ? hex('#ffffff') : risco ? hex('#f2fdff') : hex('#8fdcef'), h: borda ? 1 : 0, e: 1, l: borda ? .22 : risco ? .2 : .1, a: borda || risco || tinta ? 1 : 0 }; };
