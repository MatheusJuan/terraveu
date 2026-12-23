// Pinturas das plantações e dos veios. Cada desenho cobre a face inteira da caixa, com a quina mais escura para os volumes se separarem.
// O montar cola este arquivo no trecho TEXTURAS do render.js, no lugar de //@@PLANTAS_TEXTURAS@@.
const pintaCaixa = (a, b, s, e = .14, luz = 0, beira = .09) => (u, v) => {
  const n = vfbm(u, v, 5, s), q = suave(0, beira, Math.min(u, v, 1 - u, 1 - v));
  const o = { c: mescla(hex(a), hex(b), (.25 + .75 * q) * (.35 + .65 * n)), h: q + n * .15, e }; if (luz) o.l = luz * q; return o;
};
P.pl_folha = pintaCaixa('#1f5a44', '#55b06a', 601); P.pl_folha_clara = pintaCaixa('#3f8a52', '#a3e08a', 603); P.pl_caule = pintaCaixa('#3b5f34', '#6f9a4e', 605);
P.pl_palha = pintaCaixa('#8a5f20', '#e2b552', 607); P.pl_grao = pintaCaixa('#b5741c', '#ffdc7a', 609, .5); P.pl_laranja = pintaCaixa('#a84410', '#ff9a3c', 611, .4);
P.pl_tuberculo = pintaCaixa('#6e4526', '#d3a46a', 613); P.pl_branco = pintaCaixa('#b9b4cc', '#ffffff', 615, .25);
P.pl_cristal = pintaCaixa('#127ba6', '#8fe6f5', 631, .95, .32, .2); P.pl_cristal_lilas = pintaCaixa('#5c3fbf', '#b9a2ff', 633, .95, .26, .2);
P.pl_baga = (u, v) => { const q = suave(0, .16, Math.min(u, v, 1 - u, 1 - v)), b = suave(.3, .05, Math.hypot(u - .35, v - .68)); return { c: mescla(mescla(hex('#7a1550'), hex('#e0478f'), .2 + .8 * q), hex('#ffd0e8'), b * .8), h: q, e: .75 }; };
P.pl_madeira = (u, v) => { const g = vn(u * 7, v * 3, 999, 641), q = suave(0, .12, Math.min(u, v, 1 - u, 1 - v)); return { c: mescla(hex('#4a2f22'), mescla(hex('#72503a'), hex('#a57855'), g), .35 + .65 * q), h: q + g * .2, e: .1 }; };
P.pl_ferro = pintaCaixa('#1f1c26', '#565060', 643, .6, 0, .12);
P.cg_lume = pintaCaixa('#0f6f80', '#4fd8e6', 651, .9, .28, .2); P.cg_lume_ponto = pintaCaixa('#8fe9f2', '#eaffff', 653, .8, .55, .2);
P.cg_pao = pintaCaixa('#6e4222', '#c8894a', 655, .2, 0, .2); P.cg_pao_base = pintaCaixa('#b9986a', '#eed9ad', 657, .1, 0, .1);
P.cg_amargo = pintaCaixa('#3c1a5c', '#8b47b8', 659, .5, .05, .2); P.cg_amargo_ponto = pintaCaixa('#6d9a1e', '#cdf25a', 661, .7, .22, .25);
P.mi_carvite = pintaCaixa('#0c0d14', '#3f4358', 621, .7, 0, .18); P.mi_cuprel = pintaCaixa('#7a3320', '#ffab74', 623, .9, 0, .16); P.mi_ferrite = pintaCaixa('#8a746f', '#fdf0e4', 625, .8, 0, .2);
P.mi_prisma = pintaCaixa('#14776c', '#d4fff6', 627, .95, .35, .22); P.mi_adamante = pintaCaixa('#3f9fd0', '#ffffff', 629, .95, .3, .22);
