/* ====================== OFICINA: MESA, PONTE E GARRA ====================== */
// Medidas a partir do centro do bloco da estação, com a travessa de viga atrás (z = -2). A mesma família dos robôs: casca, grafite, aço, âmbar de máquina e luz ciano.
const OF_MESA = () => {
  const M = RO_M, faixa = (x, z, g) => move3(cubo(0, 0, 0, .3, .03, .035, OF_AMBAR, { r: .008 }), x, .225, z, 0, g, 0);
  return {
    base: [...loft('y', [[0, .17, 0, .66, .66], [0, .195, 0, .8, .8], [0, .245, 0, .8, .8], [0, .272, 0, .7, .7]], RO_CASCO, (i, k) => i === 0 ? M.graf : i === 1 ? k % 3 ? M.casca : M.sombra : M.aco), faixa(0, .4, 0), faixa(0, -.4, 0), faixa(.4, 0, Math.PI / 2), faixa(-.4, 0, Math.PI / 2)].flat(),
    disco: [...RO_pino([0, .262, 0], [0, .32, 0], .3, (i, k) => i === 1 ? k % 2 ? M.aco : M.acoC : M.graf, .012, RO_16), ...RO_anel(.24, .022, .012, OF_CIANO, 24).map(q => ({ ...q, v: q.v.map(([x, y, z]) => [x, y + .322, z]) })), ...RO_pino([0, .315, 0], [0, .334, 0], .12, M.graf, .006), ...[0, 1, 2].flatMap(i => { const a = i * VOLTA / 3; return cubo(Math.cos(a) * .185, .325, Math.sin(a) * .185, .04, .012, .04, OF_AMBARE, { r: .005 }); })],
    // Presilha: ombro, braço curto e a sapata de borracha que segura o pé do chassi. Abre para fora na dobradiça.
    presilha: [...RO_pino([-.045, 0, 0], [.045, 0, 0], .038, M.graf, .01, RO_8), ...haste([[0, .0, 0, .06, .05], [0, .09, -.015, .05, .042], [0, .15, -.07, .045, .038]], (i, k) => k % 2 ? M.casca : M.sombra, CAIXA, [1, 0, 0]), ...cubo(0, .152, -.092, .075, .05, .03, M.borr, { r: .01 }), ...RO_pino([-.03, .15, -.066], [.03, .15, -.066], .022, M.acoC, .005, RO_8)],
  };
};
const OF_PONTE = () => {
  const M = RO_M, perfil = (x, y, z, w, d, eixo) => eixo === 'x' ? [...cubo(x, y, z, w, .13, .04, M.graf, { r: .006 }), ...cubo(x, y + .06, z, w, .026, d, M.acoC, { r: .006 }), ...cubo(x, y - .06, z, w, .026, d, M.aco, { r: .006 })] : [];
  return {
    // Trilho de trás preso na travessa; o da frente vai de coluna a coluna, com mãos-francesas aparafusadas.
    trilhos: [...perfil(0, 2.5, -1.44, 3, .12, 'x'), ...[-1.2, -.4, .4, 1.2].flatMap(x => cubo(x, 2.5, -1.485, .1, .2, .03, M.graf, { r: .008 })), ...perfil(0, 2.5, 1.98, 3, .17, 'x'), ...cubo(0, 2.428, 1.98, 2.6, .012, .05, OF_CIANO, { r: .003 }), ...dois([...cubo(1.47, 2.5, 1.98, .06, .34, .34, M.graf, { r: .016 }), ...[[-.11, -.11], [.11, .11], [-.11, .11], [.11, -.11]].flatMap(([a, b]) => RO_pino([1.43, 2.5 + a, 1.98 + b], [1.452, 2.5 + a, 1.98 + b], .022, M.acoC, .005, RO_8)), ...haste([[1.46, 2.22, 1.98, .05, .06], [1.2, 2.44, 1.98, .05, .06]], M.graf, CAIXA, [0, 0, 1])])],
    // Ponte: duas vigas de casca com faixas âmbar, unidas nas pontas pelos carros de roda.
    ponte: [...dois([...cubo(.13, 2.68, .27, .065, .13, 3.36, M.casca, { r: .018 }), ...[-1, -.35, .3, .95, 1.6].flatMap(z => cubo(.13, 2.68, z, .07, .134, .1, OF_AMBAR, { r: .012 })), ...cubo(.13, 2.752, .27, .03, .016, 3.1, M.aco, { r: .004 })]), ...[-1.44, 1.98].flatMap(z => [...cubo(0, 2.655, z, .46, .09, .13, M.graf, { r: .02 }), ...[-.16, .16].flatMap(x => RO_pino([x, 2.6, z - .045], [x, 2.6, z + .045], .042, M.acoC, .01))]), ...RO_pino([.225, 2.69, -1.2], [.225, 2.69, -.95], .05, M.graf), ...RO_pino([.225, 2.69, -.97], [.225, 2.69, -.93], .038, OF_AMBARE)],
    carrinho: [...cubo(0, 2.775, 0, .37, .05, .3, M.graf, { r: .014 }), ...cubo(0, 2.835, .02, .26, .09, .22, M.casca, { r: .03 }), ...cubo(0, 2.835, -.115, .16, .06, .03, OF_AMBAR, { r: .01 }), ...RO_pino([-.075, 2.67, 0], [.075, 2.67, 0], .055, (i, k) => i === 1 ? k % 2 ? M.aco : M.acoC : M.graf), ...dois(RO_pino([.075, 2.67, 0], [.092, 2.67, 0], .072, M.graf)), ...[-1, 1].flatMap(x => [-1, 1].flatMap(z => RO_pino([x * .13 - .02, 2.765, z * .11], [x * .13 + .02, 2.765, z * .11], .026, M.acoC, .006, RO_8)))],
    cabo: [...RO_pino([-.035, -1, 0], [-.035, 0, 0], .009, M.aco, .001, RO_8), ...RO_pino([.035, -1, 0], [.035, 0, 0], .009, M.aco, .001, RO_8)],
    // Cabeça da garra: moitão com duas roldanas em cima e o prato giratório de onde saem os três dedos.
    garra: [...cubo(0, .0, 0, .13, .09, .05, M.graf, { r: .014 }), ...dois(RO_pino([.034, .005, -.034], [.034, .005, .034], .036, M.acoC, .008)), ...loft('y', [[0, -.185, 0, .16, .16], [0, -.17, 0, .25, .25], [0, -.115, 0, .27, .27], [0, -.07, 0, .2, .2], [0, -.04, 0, .1, .1]], RO_12, (i, k) => i === 1 ? k % 4 < 2 ? OF_AMBAR : M.graf : i === 0 ? M.graf : M.casca), ...RO_pino([0, -.205, 0], [0, -.18, 0], .05, OF_CIANO, .006)],
    dedo: [...RO_pino([-.032, 0, 0], [.032, 0, 0], .03, M.graf, .008, RO_8), ...haste([[0, .01, 0, .045, .04], [0, -.08, .055, .042, .036], [0, -.17, .045, .036, .03], [0, -.225, .005, .03, .022]], (i, k) => k % 2 ? M.acoC : M.aco, CAIXA, [1, 0, 0]), ...RO_pino([-.026, -.085, .054], [.026, -.085, .054], .022, OF_AMBARE, .005, RO_8), ...cubo(0, -.228, -.002, .036, .03, .02, M.borr, { r: .006 })],
  };
};
// Bateria: o mesmo desenho da célula reserva, em peça de encaixe, com alça e contatos.
const OF_BATERIA = () => { const M = RO_M; return { pilha: [...loft('y', [[0, -.13, 0, .13, .11], [0, -.12, 0, .16, .135], [0, .07, 0, .16, .135], [0, .085, 0, .13, .11]], RO_CASCO, (i, k) => i === 1 ? k % 3 ? M.casca : M.sombra : M.graf), ...cubo(0, -.02, -.069, .085, .1, .012, OF_CIANO, { r: .006 }), ...cubo(0, -.02, .069, .085, .1, .012, OF_CIANO, { r: .006 }), ...dois(cubo(.045, .095, 0, .026, .03, .05, M.acoC, { r: .006 })), ...haste([[-.05, .08, 0, .018, .024], [-.045, .13, 0, .018, .024], [.045, .13, 0, .018, .024], [.05, .08, 0, .018, .024]], OF_AMBAR, CAIXA, [0, 0, 1])] }; };
Object.assign(ESCULPIDOS, {
  of_mesa: { max: 6, malhas: OF_MESA, ritmo: () => 1, juntas: { base: 'base', disco: 'disco', p0: 'presilha', p1: 'presilha', p2: 'presilha', p3: 'presilha' }, pose: (e, r, t, por) => OF_poseMesa(por, 0, .9) },
  of_ponte: { max: 6, malhas: OF_PONTE, ritmo: () => 1, juntas: { trilhos: 'trilhos', ponte: 'ponte', carrinho: 'carrinho', cabo: 'cabo', garra: 'garra', d0: 'dedo', d1: 'dedo', d2: 'dedo' }, pose: (e, r, t, por) => OF_posePonte(por, { x: 0, z: 0, y: 2.2, aberta: 1 }, 0) },
  of_bateria: { max: 8, malhas: OF_BATERIA, ritmo: () => 1, juntas: { pilha: 'pilha' }, pose: (e, r, t, por) => por('pilha', null, 0, .3, 0, 0, 0, 0) },
});
function OF_poseMesa(por, giro, abre) { por('base', null, 0, 0, 0, 0, 0, 0); por('disco', null, 0, 0, 0, 0, giro, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; por('g' + i, null, 0, .25, 0, 0, a, 0); por('p' + i, 'g' + i, 0, 0, .385, abre * .95, 0, 0); } }
function OF_posePonte(por, c, balanco) {
  por('trilhos', null, 0, 0, 0, 0, 0, 0); por('ponte', null, c.x, 0, 0, 0, 0, 0); por('carrinho', 'ponte', 0, 0, c.z, 0, 0, 0); const L = 2.64 - c.y; por('cabo', 'carrinho', 0, 2.67, 0, balanco * .5, 0, balanco, [1, L, 1]); por('garra', null, c.x + Math.sin(balanco) * L, c.y, c.z - Math.sin(balanco * .5) * L, balanco * .5, 0, balanco);
  for (let i = 0; i < 3; i++) { por('e' + i, 'garra', 0, -.13, 0, 0, i * VOLTA / 3, 0); por('d' + i, 'e' + i, 0, 0, .1, -.12 - Math.min(1, c.aberta) * .75, 0, 0); }
}
ITEM3D.modulo_montagem = OF_noItem('of_mesa', .95, .28);
for (const [k, f] of [['modulo_montagem', () => OF_figura('of_mesa')], ['registro_automato', () => ITEM3D.registro_automato().map(q => ({ v: q.v, cor: q.m.cor, luz: q.m.luz }))]]) { let img; Object.defineProperty(icones, k, { get: () => img ||= RO_retrato('', f()), configurable: true, enumerable: true }); }
