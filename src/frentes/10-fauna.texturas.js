// Cristal bruto: facetas grandes com veio claro na quina, mais fundo e escuro no meio. A luz própria acompanha as quinas.
const facetaFA = (a, b, c, s, luz) => (u, v) => {
  const w = voro(u * .999, v * .999, 3, s), q = suave(0, .09, w.borda), g = vfbm(u, v, 6, s + 3), f = .35 + .65 * w.id, fio = 1 - q;
  return { c: mescla(mescla(hex(a), hex(b), trava(f * .8 + g * .35)), hex(c), fio * .8), h: q * .6 + f * .5, e: .95, l: luz * (.35 + f * .4 + fio * 1.1) };
};
P.fa_cristal = facetaFA('#0f5f8c', '#53c9e6', '#dcfbff', 911, .3); P.fa_cristal_lilas = facetaFA('#4a2f9e', '#a98cf5', '#f0e6ff', 917, .28);
// Casca vítrea: furos finos em xadrez deixam ver o que há dentro. De longe eles se fecham sozinhos e a casca fica inteira.
P.fa_vitrea = (u, v) => { const x = u * 64 | 0, y = v * 64 | 0, furo = (x + y) % 2 === 0 && (x + y * 3) % 8 !== 0, g = vfbm(u, v, 4, 931); return { c: mescla(hex('#7fd0ea'), hex('#e6fbff'), g), h: 1, e: 1, l: .1, a: furo ? 0 : 1 }; };
