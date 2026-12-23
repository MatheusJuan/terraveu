/* ====================== OFICINA: MODELOS ====================== */
// Mesma família dos robôs: casca creme, junta de grafite, aço e a luz ciano da estação. Frente = -z, y = 0 no chão do bloco da estação.
const OF_CIANO = tom('#35d6c8', { luz: .55, varia: 0 }), OF_AMBAR = tom('#e8a33a', { varia: .05, topo: .12 }), OF_AMBARE = tom('#a86f1c');

/* ---------- Terminal de pesquisa: uma prancheta que nasce do berço da estação ---------- */
const OF_TERMINAL = () => {
  const M = RO_M;
  return {
    // Pé redondo encaixado na mesa de luz, com quatro travas viradas para as garras da estação, e o pescoço em arco.
    pe: [...loft('y', [[0, .17, .06, .5, .5], [0, .2, .06, .56, .56], [0, .25, .06, .5, .5], [0, .285, .06, .3, .3]], RO_12, (i, k) => i === 1 ? k % 3 ? M.casca : M.sombra : i < 1 ? M.graf : M.acoC), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + Math.PI / 4; return [...haste([[Math.cos(a) * .22, .225, .06 + Math.sin(a) * .22, .07, .05], [Math.cos(a) * .36, .245, .06 + Math.sin(a) * .36, .055, .045], [Math.cos(a) * .43, .3, .06 + Math.sin(a) * .43, .045, .035]], M.graf, CAIXA, [0, 1, 0]), ...RO_bola(Math.cos(a) * .36, .265, .06 + Math.sin(a) * .36, .026, M.acoC)]; }),
      ...haste([[0, .26, .06, .15, .15], [0, .38, .13, .115, .115], [0, .52, .175, .1, .1], [0, .66, .165, .11, .11], [0, .74, .12, .13, .13]], (i, k) => k % 3 === 0 ? M.acoC : M.graf, RO_12, [0, 0, 1]), ...[[.38, .135, .075], [.5, .175, .066], [.62, .175, .066]].flatMap(([y, z, r]) => RO_pino([0, y - .016, z], [0, y + .016, z], r, M.aco, .008))],
    // Prancheta inclinada: moldura de casca com cantos âmbar, vidro escuro e três canaletas, uma por ramo.
    painel: [...cubo(0, 0, 0, .74, .06, .46, M.casca, { r: .024 }), ...cubo(0, -.036, 0, .6, .03, .34, M.graf, { r: .012 }), ...cubo(0, .031, 0, .64, .012, .36, M.vidro, { r: .005 }), ...[-1, 1].flatMap(x => [-1, 1].flatMap(z => cubo(x * .345, .006, z * .205, .062, .07, .062, OF_AMBAR, { r: .014 }))), ...[-.2, 0, .2].flatMap(x => cubo(x, .037, 0, .022, .004, .3, M.graf, { r: .0015 })), ...cubo(0, .01, -.243, .22, .034, .02, OF_AMBARE, { r: .006 }), ...RO_pino([-.06, -.02, .03], [-.06, -.09, .0], .032, M.graf), ...RO_pino([.06, -.02, .03], [.06, -.09, .0], .032, M.graf)],
    // Projetor atrás: braço curto e um anel deitado, de onde sai a imagem do autômato em estudo.
    projetor: [...haste([[0, 0, 0, .07, .06], [0, .1, .06, .055, .05], [0, .19, .055, .05, .05]], M.graf, CAIXA, [0, 0, 1]), ...move3([...RO_anel(.17, .05, .045, (i, k) => i % 5 === 0 ? OF_AMBAR : k % 2 ? M.casca : M.sombra, 20), ...RO_anel(.145, .012, .05, OF_CIANO, 20)], 0, .23, -.1), ...[0, 1, 2].flatMap(i => { const a = i * VOLTA / 3 + .5; return RO_pino([Math.cos(a) * .17, .21, -.1 + Math.sin(a) * .17], [Math.cos(a) * .17, .275, -.1 + Math.sin(a) * .17], .02, M.aco, .006, RO_8); })],
  };
};
Object.assign(ESCULPIDOS, { of_terminal: { max: 6, malhas: OF_TERMINAL, ritmo: () => 1, juntas: { pe: 'pe', painel: 'painel', projetor: 'projetor' }, pose: (e, r, t, por) => { por('pe', null, 0, 0, 0, 0, 0, 0); por('painel', 'pe', 0, .8, .0, -.56, 0, 0); por('projetor', 'pe', 0, .72, .2, 0, 0, 0); } } });
const OF_LUZ = [15, 15, 15];
// Luz lisa numa junta: um ponto ou traço que não depende da hora.
function OF_ponto(M_, x, y, z, a, b, c, cor, brilho, redondo = .5) { monta(mB, x, y, z, 0, 0, 0, a, b, c); mB.premultiply(M_); R.peca(mB, cor, OF_LUZ, { redondo, brilho }); }
// O terminal com a árvore de verdade: nove luzes, uma por projeto, na ordem dos três ramos.
function OF_desenhaTerminal(e, yaw, o, t) {
  const F = prepararModelo(ESCULPIDOS.of_terminal), p = [e[0] + .5, e[1], e[2] + .5], luz = luzEm([p[0], p[1] + .9, p[2]]), base = monta(M(), ...p, 0, yaw, 0, 1, 1, 1); F.pose(null, null, t, F.por, F.M); desenharJuntas(F, base, luz);
  const painel = new THREE.Matrix4().multiplyMatrices(base, F.M.painel); Object.values(OF_RAMOS).forEach(([, l], x) => l.forEach((q, i) => {
    const feito = OF_feito(o, q), agora = o.estudo?.t === q, X = (x - 1) * -.2, Z = -.12 + i * .12, liga = i && OF_feito(o, l[i - 1]), pulso = agora ? .8 + Math.sin(t * 5) * .5 : 1; // -z é a frente: o primeiro do ramo fica perto de quem lê
    OF_ponto(painel, X, .044, Z, .05, .014, .05, feito ? [.3, 1.5, 1.2] : agora ? [1.9, 1.1, .3] : [.16, .2, .27], feito || agora ? 1.1 * pulso : .15, .9); if (i) OF_ponto(painel, X, .042, Z - .06, .014, .008, .06, liga ? [.25, 1.1, .9] : [.13, .16, .22], liga ? .8 : .1, .2);
  }));
  // Imagem do autômato em estudo: cresce junta por junta, de baixo para cima, conforme o estudo anda.
  const s = o.estudo; if (!s) return; const k = 1 - s.resta / OF_PROJETOS[s.t].seg, G = prepararModelo(ESCULPIDOS['robo_' + s.t]), q = OF_boneco(s.t); q.yaw = 0; const fora = { ...G.pose(estadoVisual(q, 0, G.ritmo), q, t, G.por, G.M) }, js = Object.keys(G.juntas).filter(j => !fora[j]).sort((a, b) => G.M[a].elements[13] - G.M[b].elements[13]);
  js.forEach((j, i) => { if (i / js.length > k) fora[j] = true; }); const holo = monta(M(), 0, .3 + Math.sin(t * 1.4) * .012, -.1, 0, t * .7, 0, .42, .42, .42); holo.premultiply(F.M.projetor).premultiply(base); desenharJuntas(G, holo, OF_LUZ, [.16, .95, .86, .75 + Math.sin(t * 9) * .06], fora);
}
// Robô de mentira, só para posar: pousado e quieto, como na estação dele.
const OF_bonecos = {}; const OF_boneco = (t, est = 'esperando', onde = '') => { const b = OF_bonecos[t + onde] ||= { t, k: 'of', e: [0, 0, 0], p: [.5, RO_PISO, .5], yaw: 0, bat: 50, vida: 24, slots: [], cel: [null], tarefa: null, lig: true, op: {}, falta: [], agua: 0, _: { pensa: 0, s: 1.3 } }; b.est = est; return b; };
// Figuras dos módulos na mochila e na mão.
const OF_figura = t => facesDoModelo(t); const OF_noItem = (t, esc = .8, alto = .55) => () => OF_figura(t).map(({ v, cor, luz }) => ({ v: v.map(([x, y, z]) => [x * esc, (y - alto) * esc, z * esc]), m: { cor, luz: luz && Math.min(luz, 1), chapa: true, varia: .03, topo: .12 } }));
ITEM3D.modulo_pesquisa = OF_noItem('of_terminal'); { let img; Object.defineProperty(icones, 'modulo_pesquisa', { get: () => img ||= RO_retrato('', OF_figura('of_terminal')), configurable: true, enumerable: true }); }
// Registro: uma caderneta de campo com capa de couro, elástico e a silhueta de um visor na capa.
ITEM3D.registro_automato = () => { const couro = tom('#7a4a30', { topo: .16, varia: .1 }), folha = tom('#efe3c4', { varia: .12 }), M = RO_M; return [...cubo(0, 0, -.045, .5, .66, .035, couro, { r: .014 }), ...cubo(0, 0, .045, .5, .66, .035, couro, { r: .014 }), ...cubo(.012, 0, 0, .455, .61, .06, folha, { r: .006 }), ...RO_pino([-.25, -.32, 0], [-.25, .32, 0], .056, couro), ...cubo(.16, 0, 0, .034, .675, .132, OF_AMBAR, { r: .01 }), ...RO_pino([-.04, .06, .05], [-.04, .06, .075], .13, M.acoC), ...RO_pino([-.04, .06, .065], [-.04, .06, .082], .098, M.vidro), ...[-1, 1].flatMap(l => cubo(-.04 + l * .04, .075, .085, .022, .05, .012, OF_CIANO, { r: .004 })), ...cubo(-.04, -.18, .066, .2, .024, .01, folha, { r: .003 }), ...cubo(-.04, -.23, .066, .14, .024, .01, folha, { r: .003 })]; };
