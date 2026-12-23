// Pinturas das plantações e dos veios. Cada desenho cobre a face inteira da caixa, com a quina mais escura para os volumes se separarem.
// O montar cola este arquivo no trecho TEXTURAS do render.js, no lugar de //@@PLANTAS_TEXTURAS@@.
const pintaCaixa = (a, b, s, e = .14, luz = 0, beira = .09) => (u, v) => {
  const n = vfbm(u, v, 5, s), q = suave(0, beira, Math.min(u, v, 1 - u, 1 - v));
  const o = { c: mescla(hex(a), hex(b), (.25 + .75 * q) * (.35 + .65 * n)), h: q + n * .15, e }; if (luz) o.l = luz * q; return o;
};
P.pl_folha = pintaCaixa('#1f5a44', '#55b06a', 601); P.pl_folha_clara = pintaCaixa('#3f8a52', '#a3e08a', 603); P.pl_caule = pintaCaixa('#3b5f34', '#6f9a4e', 605);
P.pl_palha = pintaCaixa('#8a5f20', '#e2b552', 607); P.pl_grao = pintaCaixa('#b5741c', '#ffdc7a', 609, .5); P.pl_laranja = pintaCaixa('#a84410', '#ff9a3c', 611, .4);
P.pl_tuberculo = pintaCaixa('#6e4526', '#d3a46a', 613); P.pl_branco = pintaCaixa('#b9b4cc', '#ffffff', 615, .25);
P.mi_carvite = pintaCaixa('#0c0d14', '#3f4358', 621, .7, 0, .18); P.mi_cuprel = pintaCaixa('#7a3320', '#ffab74', 623, .9, 0, .16); P.mi_ferrite = pintaCaixa('#8a746f', '#fdf0e4', 625, .8, 0, .2);
P.mi_prisma = pintaCaixa('#14776c', '#d4fff6', 627, .95, .35, .22); P.mi_adamante = pintaCaixa('#3f9fd0', '#ffffff', 629, .95, .3, .22);
