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
P.fl_vermelha = pintaCaixa('#8a1c14', '#ff6a4a', 671, .3, .1); P.fl_amarela = pintaCaixa('#a8730c', '#ffe25a', 673, .3, .08); P.fl_branca = pintaCaixa('#8fb4d8', '#ffffff', 675, .6, .3);
P.fl_verde = pintaCaixa('#3d6b0c', '#c8ff4a', 677, .3, .35); P.fl_ciano = pintaCaixa('#0d7f9a', '#8ffcff', 679, .6, .7);
P.fl_laranja = pintaCaixa('#a8500c', '#ffb24a', 680, .3, .08); P.fl_violeta = pintaCaixa('#4a2a9a', '#c4a8ff', 682, .5, .3);
P.chapeu_lume = pintaCaixa('#14788a', '#7ff6e6', 681, .7, .55, .05); P.talo_cogu = pintaCaixa('#8d7fa6', '#e8ddf2', 683, .15, .06, .03);
P.pl_madeira = (u, v) => { const g = vn(u * 7, v * 3, 999, 641), q = suave(0, .12, Math.min(u, v, 1 - u, 1 - v)); return { c: mescla(hex('#4a2f22'), mescla(hex('#72503a'), hex('#a57855'), g), .35 + .65 * q), h: q + g * .2, e: .1 }; };
P.pl_ferro = pintaCaixa('#1f1c26', '#565060', 643, .6, 0, .12);
// Mina: as mesmas três matérias da viga (P.viga): madeira escura, cinta de ferro e rebite de cobre.
P.mina_madeira = tabuas('#55372a', '#8c6043', 285, 1);
P.mina_ferro = (u, v) => { const n = vfbm(u, v, 9, 283), q = suave(0, .12, Math.min(u, v, 1 - u, 1 - v)); return { c: mescla(hex('#1f1c26'), hex('#4a4350'), n * .6 + q * .4), h: .85 * q + n * .1, e: .55 }; };
P.mina_cobre = pintaCaixa('#8a5a34', '#d9995f', 681, .8, 0, .2);
P.cg_lume = pintaCaixa('#0f6f80', '#4fd8e6', 651, .9, .28, .2); P.cg_lume_ponto = pintaCaixa('#8fe9f2', '#eaffff', 653, .8, .55, .2);
P.cg_pao = pintaCaixa('#6e4222', '#c8894a', 655, .2, 0, .2); P.cg_pao_base = pintaCaixa('#b9986a', '#eed9ad', 657, .1, 0, .1);
P.cg_amargo = pintaCaixa('#3c1a5c', '#8b47b8', 659, .5, .05, .2); P.cg_amargo_ponto = pintaCaixa('#6d9a1e', '#cdf25a', 661, .7, .22, .25);

{
  // Árvores do Véu. Folhagem em pinceladas largas: manchas suaves e poucas folhas claras. l: luz própria (o Lume acende à noite).
  const pinta = (a, b, c, s, l = 0) => (u, v) => { const n = vfbm(u, v, 6, s), p = Nucleo.acaso(s + 1, (u * 8 + (v * 8 | 0) * .5) | 0, v * 8 | 0); let cor = mescla(hex(a), hex(b), n); if (p > .72) cor = mescla(cor, hex(c), .75); return { c: cor, h: n * .6 + (p > .72 ? .4 : 0), e: .08, l }; };
  const casca = (a, b, s) => (u, v) => { const n = vn(u * 7, v * 2, 999, s), r = vn(u * 12, v * 1.5, 999, s + 2) > .7; return { c: mescla(mescla(hex(a), hex(b), n), hex('#140f22'), r ? .3 : 0), h: n * .5 + (r ? 0 : .3), e: .06 }; };
  P.av_casca_mar = casca('#5d6f72', '#8a9a90', 801); P.av_casca_rubra = casca('#3a2440', '#5d3a5c', 803); P.av_casca_gelo = casca('#8796b4', '#c4d2e6', 805); P.av_casca_duna = casca('#8a5f45', '#c1906a', 807);
  P.av_mar = pinta('#1d7a6e', '#35a88c', '#8fe3b4', 811); P.av_mar2 = pinta('#14605f', '#238a7c', '#55c8a4', 813);
  P.av_rosa = pinta('#c2467e', '#ea6f9c', '#ffc0cf', 815); P.av_rosa2 = pinta('#93305f', '#bd4780', '#ee7fae', 817);
  P.av_gelo = pinta('#8fb8dc', '#c3e0f2', '#ffffff', 819, .1); P.av_gelo2 = pinta('#6890bf', '#96c0e0', '#dbf2ff', 821);
  P.av_oliva = pinta('#7c8f3a', '#aab84e', '#e3df82', 823);
  P.av_lume = pinta('#7fffe0', '#d4fff0', '#ffffff', 825, 1); P.av_fruto = pinta('#e8702c', '#ffa63d', '#ffe08a', 827, .45);
}

// Fronteiras: as duas pinturas em manchas, na proporção da dose.
for (const [a, c, pa, pc] of [[0,1,"relva_topo","ouro_topo"],[0,2,"relva_topo","areia"],[0,3,"relva_topo","neve"],[1,2,"ouro_topo","areia"],[1,3,"ouro_topo","neve"],[2,3,"areia","neve"]]) for (let d = 1; d <= 3; d++) P['mix' + a + c + d] = (u, v) => {
  const A = P[pa](u, v), C = P[pc](u, v), t = Math.max(0, Math.min(1, d / 4 + (suave(.32, .68, vfbm(u, v, 5, 900 + a * 13 + c * 7)) - .5) * .5));
  return { c: mescla(A.c, C.c, t), h: A.h + (C.h - A.h) * t, e: A.e + (C.e - A.e) * t, l: 0 };
};

// Pântano tóxico e vulcão.
{
  const manchas = (a, b, s, e = .08, l = 0, f = 4) => (u, v) => { const n = vfbm(u, v, f, s), g = suave(.35, .65, n); return { c: mescla(hex(a), hex(b), g), h: g, e, l }; };
  P.limo = manchas('#1f5220', '#57a02a', 911, .08, 0, 5); P.rocha_toxica = manchas('#08090a', '#1c211e', 913, .03);
  P.musgo_toxico_lado = (u, v) => v > .72 + vn(u * 8, 0, 8, 915) * .2 ? P.limo(u, v) : P.rocha_toxica(u, v);
  P.cx_ciano = manchas('#35c8e0', '#e8ffff', 951, .35, .5, 4); P.cx_violeta = manchas('#8a4ee8', '#f2dcff', 953, .35, .5, 4); P.cx_ambar = manchas('#e89a26', '#fff2c0', 955, .35, .5, 4);
  P.cx_caixote = manchas('#7a5532', '#a57c4a', 957, .15, .2, 5); P.cx_ferro = manchas('#4a4f5c', '#8b93a3', 959, .2, .3, 4); P.cx_madeira = manchas('#4a3524', '#6e5136', 961, .15, .2, 4);
  P.lodo_toxico = manchas('#4fae12', '#d6ff4a', 917, .2, .85, 3); P.escoria = manchas('#17141a', '#3a3138', 919, .05, 0, 5); P.cinza = manchas('#201d22', '#38333a', 921, .03, 0, 8);
  P.tox_pele = manchas('#12584a', '#3fae72', 923, .25, .05, 6); P.tox_pele2 = manchas('#1c7a5a', '#7fd68a', 925, .25, .08, 6); P.tox_amarelo = manchas('#6f8f16', '#d5e24a', 927, .2, .1, 5);
  P.tox_furo = manchas('#05080a', '#132017', 929, .02); P.tox_dedo = manchas('#8fc4bc', '#effff8', 931, .3, .2, 4); P.tox_ampola = manchas('#8a3ad0', '#f0b8ff', 933, .3, .8, 4); P.tox_haste = manchas('#261b33', '#4c3560', 935, .1);
}
