/* ====================== ARMADURA VESTIDA ====================== */
// Camada por cima do viajante, uma malha por junta: acompanha o corpo e não mexe nas cores escolhidas por baixo.
// O jogo tem três peças: elmo, peitoral (com ombreiras, braçadeiras e coxotes) e botas (com caneleiras e joelheiras).
const FERRAGEM = tom('#2b2638'), luzMat = mat => mat === 'prisma' ? { luz: .07 } : {};
const ARMADURA = {
  elmo(c, g, e, mat) {
    const casco = [...cubo(0, .4, .012, .575, .21, .54, c, { r: .078, topo: .9 }), ...cubo(0, .195, .205, .565, .3, .15, c, { r: .045 }), ...cubo(0, .328, -.215, .56, .07, .115, e, { r: .024 })], lado = (y, h, z, d, m) => dois(cubo(.262, y, z, .075, h, d, m, { r: .028 }));
    if (mat === 'couro') return { cabeca: [...casco, ...lado(.17, .3, .045, .3, c), ...cubo(0, .5, .012, .11, .035, .5, g, { r: .014 }), ...[-.18, -.06, .06, .18].flatMap(z => cubo(0, .512, z, .15, .02, .022, CORDA_, { r: .006 })), ...dois(cubo(.303, .17, .045, .012, .2, .02, CORDA_, { r: .004 }))] };
    if (mat === 'cobre') return { cabeca: [...casco, ...lado(.19, .28, .03, .34, c), ...lado(.17, .13, -.155, .09, g), ...cubo(0, .515, .012, .09, .075, .52, g, { r: .028 }), ...dois(cubo(.2, .33, -.275, .035, .035, .02, g, { r: .01 }))] };
    if (mat === 'ferro') return { cabeca: [...casco, ...lado(.17, .33, .015, .37, c), ...cubo(0, .245, -.262, .046, .15, .035, g, { r: .012 }), ...cubo(0, .52, .02, .06, .1, .5, g, { r: .02 }), ...lado(.05, .07, .015, .39, e)] };
    return { cabeca: [...casco, ...lado(.19, .28, .02, .36, c), ...dois(ponta([.27, .28, -.08], [.36, .5, .1], .08, .09, g, [0, 0, 1])), ...[[0, .46, -.02, 0, .76, .06, .13], [.13, .45, 0, .2, .65, .07, .1], [-.13, .45, 0, -.2, .65, .07, .1]].flatMap(([x, y, z, X, Y, Z, w]) => ponta([x, y, z], [X, Y, Z], w, w, g))] };
  },
  peito(c, g, e, mat) {
    const tronco = [...cubo(0, .325, -.168, .5, .335, .135, c, { r: .05 }), ...cubo(0, .13, -.155, .45, .075, .08, g, { r: .024 }), ...dois(cubo(.258, .27, -.02, .04, .3, .3, c, { r: .016 })), ...cubo(0, .497, 0, .45, .07, .41, e, { r: .03 }), ...cubo(0, .03, 0, .475, .06, .336, TIRA, { r: .024 }), ...cubo(0, .034, -.168, .09, .06, .02, g, { r: .008 })];
    if (mat === 'couro') tronco.push(...[.24, .32, .4].flatMap(y => cubo(0, y, -.24, .13, .02, .02, CORDA_, { r: .006 })), ...dois(cubo(.16, .33, -.238, .02, .24, .016, e, { r: .005 })));
    else if (mat === 'cobre') tronco.push(...cubo(0, .4, -.24, .36, .05, .03, g, { r: .014 }), ...dois(cubo(.13, .28, -.238, .17, .14, .03, g, { r: .014 })));
    else if (mat === 'ferro') tronco.push(...cubo(0, .32, -.242, .085, .32, .035, g, { r: .014 }), ...dois([...cubo(.15, .37, -.238, .17, .15, .03, g, { r: .014 }), ...cubo(.15, .22, -.238, .17, .09, .03, e, { r: .014 })]));
    else tronco.push(...ponta([0, .17, -.225], [0, .49, -.245], .15, .06, g, [0, 0, 1]), ...dois(ponta([.05, .2, -.225], [.22, .45, -.235], .1, .05, g, [0, 0, 1])));
    const ombro = [...cubo(.036, .045, 0, .235, .165, .275, c, { r: .06, topo: .86 }), ...cubo(.045, -.04, 0, .236, .045, .285, e, { r: .018 }), ...(mat === 'couro' ? cubo(.05, .13, 0, .16, .02, .02, CORDA_, { r: .006 }) : mat === 'cobre' ? cubo(.06, .06, 0, .21, .05, .29, g, { r: .02 }) : mat === 'ferro' ? [...cubo(.05, -.085, 0, .22, .06, .27, g, { r: .022 }), ...cubo(.05, .13, 0, .15, .03, .2, g, { r: .012 })] : [...ponta([.07, .09, 0], [.21, .33, 0], .12, .12, g), ...ponta([.12, .02, 0], [.29, .13, 0], .09, .1, g)])];
    const braco = [...cubo(.052, -.082, .012, .11, .13, .2, c, { r: .026 }), ...cubo(.062, -.082, .012, .1, .035, .212, g, { r: .012 })], coxa = [...cubo(.018, -.15, -.016, .215, .115, .247, c, { r: .034 }), ...cubo(.022, -.188, -.018, .216, .034, .252, e, { r: .014 })];
    return { tronco, bracoD: ombro, bracoE: espelha(ombro), anteD: braco, anteE: espelha(braco), coxaD: coxa, coxaE: espelha(coxa) };
  },
  bota(c, g, e, mat) {
    const canela = [...cubo(.004, -.155, -.008, .222, .17, .258, c, { r: .046 }), ...cubo(0, -.066, 0, .234, .036, .268, e, { r: .014 }), ...cubo(0, -.005, -.108, .15, .088, .07, g, { r: .026 }), ...(mat === 'couro' ? [-.12, -.175].flatMap(y => cubo(.004, y, -.008, .23, .02, .266, CORDA_, { r: .006 })) : mat === 'prisma' ? ponta([0, -.23, -.135], [0, -.08, -.15], .09, .04, g, [0, 0, 1]) : cubo(0, -.155, -.14, mat === 'ferro' ? .06 : .13, .15, .025, g, { r: .01 }))];
    const pe = [...cubo(0, -.01, -.04, .25, .175, .35, c, { r: .05, topo: .94 }), ...cubo(0, -.0855, -.04, .254, .029, .362, FERRAGEM, { r: .01 }), ...cubo(0, -.025, -.18, .246, .1, .1, mat === 'couro' ? e : g, { r: .034 })];
    return { canelaD: canela, canelaE: espelha(canela), botaD: pe, botaE: espelha(pe) };
  },
};
// A coroa pousa em cima do cabelo, com a pedra para a frente.
const coroaVestida = () => ({ cabeca: ITEM3D.coroa_veu().map(q => ({ ...q, v: q.v.map(([x, y, z]) => [-x * .96, y * .9 + .615, -z * 1.02 + .012]) })) });
const armaduras = new Map(); // uma malha por junta de cada peça, dividida entre todas as pessoas
function armaduraDe(k) {
  k = baseDe(k); let r = armaduras.get(k); if (r) return r; const { veste, mat } = itens[k], cores = PANO_V[mat].map(h => tom(h, luzMat(mat)));
  r = Object.fromEntries(Object.entries(k === 'coroa_veu' ? coroaVestida() : ARMADURA[['elmo', 'peito', 'bota'][veste]](...cores, mat)).map(([j, tris]) => [j, novaParte(tris, 32)])); armaduras.set(k, r); return r;
}
// Do Mk II em diante a peça ganha luzes na cor do nível, a mesma da multiferramenta: [junta, x, y, z, largura, altura, fundo].
const LUZ_MK = [[['cabeca', 0, .33, -.279, .1, .036, .02]], [['tronco', 0, .43, -.262, .085, .05, .02], ['bracoD', .045, -.04, -.146, .13, .022, .012], ['bracoE', -.045, -.04, -.146, .13, .022, .012]], [['canelaD', 0, -.066, -.138, .11, .02, .014], ['canelaE', 0, -.066, -.138, .11, .02, .014]]];
function desenharArmadura(veste, F, base, luz) {
  veste.forEach((s, i) => { if (!s) return;
    for (const [j, parte] of Object.entries(armaduraDe(s.k))) porParte(parte, mC.multiplyMatrices(base, F.M[j]), luz);
    if (s.mk > 1 && s.k !== 'coroa_veu') for (const [j, x, y, z, l, a, f] of LUZ_MK[i]) { monta(mB, x, y, z, 0, 0, 0, l, a, f); mB.premultiply(F.M[j]).premultiply(base); R.peca(mB, COR_MK[s.mk], luz, { redondo: .3, brilho: 1.1 }); }
  });
}
