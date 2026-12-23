/* ---------- Raposa das dunas: orelhas que escutam tudo e uma cauda maior que o corpo ---------- */
const FA_AREIA = materia('#eba35a', 'areia', { varia: .07 }), FA_AREIA_E = materia('#b8652f', 'areia', { varia: .09 }), FA_CREME = materia('#fff0d4', 'catre_lencol', { varia: .04 }), FA_MEIA = materia('#54354a', 'areia', { varia: .1 }), FA_OUVIDO = materia('#f0a48e', 'catre_lencol', { varia: .06 });
const FA_RAPOSA = () => {
  const dorso = (i, k) => k === 0 || k === 8 ? FA_AREIA_E : k >= 3 && k <= 5 ? FA_CREME : FA_AREIA;
  const orelha = [...haste([[0, -.03, .01, .1, .06], [.025, .08, .012, .19, .07], [.07, .23, .02, .2, .06], [.115, .38, .035, .12, .045], [.145, .51, .05, 0, 0]], (i, k) => i > 2 ? FA_MEIA : FA_AREIA_E, LOSANGO, [.25, 0, 1]), ...haste([[.015, .03, -.026, .05, .02], [.035, .11, -.036, .125, .03], [.072, .24, -.022, .125, .026], [.112, .38, .006, 0, 0]], FA_OUVIDO, LOSANGO, [.25, 0, 1])];
  return {
    corpo: [...loft('z', [[0, .02, -.29, .11, .14], [0, .01, -.22, .21, .26], [0, -.01, -.06, .23, .27], [0, .0, .1, .205, .235], [0, .02, .22, .19, .22], [0, .03, .3, .09, .11]], DORSO, dorso),
      ...[[0, -.05, -.27, .1], [.06, .0, -.25, .08], [-.06, .0, -.25, .08]].flatMap(([x, y, z, r]) => ponta([x, y + .08, z], [x * .8, y - .1, z - .015], r, .05, FA_CREME, [0, 0, 1]))],
    cabeca: [...haste([[0, -.1, .08, .1, .12], [0, -.02, .05, .15, .17], [0, .06, .02, .15, .16]], (i, k) => k > 2 && k < 6 ? FA_CREME : FA_AREIA, OITAVO, [0, 0, 1]),
      ...loft('z', [[0, .08, .13, .13, .12], [0, .09, .06, .26, .22], [0, .085, -.03, .3, .235], [0, .06, -.11, .22, .17], [0, .03, -.19, .11, .1], [0, .025, -.26, .065, .06]], CRANIO, (i, k) => i > 2 && (k === 2 || k === 3 || k === 4) ? FA_CREME : k === 0 ? FA_AREIA_E : k === 3 ? FA_CREME : FA_AREIA), ...bloco(0, .038, -.262, .05, .04, .035, OLHO, OLHO, { b: .01 }),
      ...dois([...ponta([.12, .06, -.02], [.215, .0, .07], .1, .05, FA_CREME, [0, 1, 0]), ...ponta([.1, .02, -.03], [.17, -.05, .05], .08, .045, FA_AREIA, [0, 1, 0])])],
    olhos: dois(olhao(.112, 0, 0, .085, .115, [.85, .12, -1])), orelhaD: orelha, orelhaE: espelha(orelha),
    cauda1: loft('z', [[0, 0, -.03, .07, .07], [0, 0, .05, .14, .14], [0, 0, .16, .25, .24], [0, 0, .28, .32, .3]], OITAVO, (i, k) => k > 4 ? FA_CREME : k < 2 ? FA_AREIA_E : FA_AREIA),
    cauda2: loft('z', [[0, 0, -.06, .27, .25], [0, 0, .06, .35, .33], [0, 0, .2, .32, .3], [0, 0, .35, .18, .17], [0, 0, .46, .01, .01]], OITAVO, (i, k) => i > 1 ? FA_MEIA : k > 4 ? FA_CREME : k < 2 ? FA_AREIA_E : FA_AREIA),
    ombro: loft('y', [[0, .09, 0, .06, .11], [0, .02, 0, .09, .14], [0, -.08, 0, .075, .1], [0, -.17, 0, .055, .065]], OITAVO, FA_AREIA), anca: loft('y', [[0, .09, .0, .07, .14], [0, .01, -.01, .11, .2], [0, -.09, .0, .085, .13], [0, -.17, .005, .055, .07]], OITAVO, FA_AREIA),
    canela: loft('y', [[0, .02, 0, .055, .065], [0, -.06, 0, .048, .052], [0, -.17, 0, .05, .052]], OITAVO, (i, k) => i ? FA_MEIA : FA_AREIA),
    pata: [...loft('y', [[0, .055, .0, .055, .06], [0, .03, -.015, .075, .1], [0, 0, -.018, .08, .11]], OITAVO, FA_MEIA), ...[-.022, .022].flatMap(x => bloco(x, .014, -.075, .032, .026, .03, FA_MEIA, FA_MEIA, { b: .008 }))],
  };
};
function FA_poseRaposa(e, m, t, por, M) {
  const dt = FA_passou(e, t), anda = suave(.15, 1, e.v), foge = suave(3, 4.6, e.v), ph = e.fase, onda = Math.sin(VOLTA * ph), s = e.s, ar = e.ar, senta = seguir(e, 'senta', m.senta ? 1 : 0, 6, dt) * (1 - anda), bebe = m.filhote > 0, folego = Math.sin(t * 2.4 + s), curiosa = seguir(e, 'cur', m.curiosa > 0 ? 1 : 0, 5, dt);
  // Sentada, a garupa desce até o chão e o peito sobe; as pernas de trás dobram sozinhas.
  por('corpo', null, 0, .405 - senta * .105 - e.pouso * .05 + anda * (1 - foge) * .012 * Math.cos(VOLTA * ph * 2) + foge * .05 * Math.cos(VOLTA * ph) + folego * .003, senta * .02, senta * .62 + foge * onda * .16 + ar * trava((m.v?.[1] || 0) * .06, -.35, .35), 0, anda * onda * .025);
  const p = pastar(t * 1.3, s, e) * (1 - senta) * (1 - curiosa) * (1 - ar), olha = (1 - anda) * (1 - p) * tique(t, s, 1.9) * .6 * (1 - curiosa * .7), tomba = curiosa * tique(t, s, 1.4, 29) * .42;
  por('cabeca', 'corpo', 0, .1 - p * .08, -.23 - p * .05, -senta * .56 - p * .72 - foge * .12 - foge * onda * .12 + e.dor * .4 + p * Math.sin(t * 12) * .03, olha, tomba, bebe ? 1.18 : 1); por('olhos', 'cabeca', 0, .1, -.055, 0, 0, 0, [1, e.dor > .3 ? .2 : piscar(t, s), 1]);
  // Cada orelha gira por conta própria, como antena; na fuga as duas deitam.
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) por('orelha' + n, 'cabeca', l * .085, .17, .05, -foge * .75 - e.dor * .4 + Math.sin(VOLTA * ph * 2 - .6) * .06 * anda, -l * tique(t, s + l * 2, .9, 37) * .45 * (1 - foge), -l * (.02 + foge * .3 + Math.max(0, tique(t, s + l, 1.6, 41) - .5) * .4), bebe ? .85 : 1);
  const bal = Math.sin(t * 1.7 + s) * .3 * (1 - foge) + Math.sin(VOLTA * ph) * .12 * anda; por('cauda1', 'corpo', 0, .04, .27, .5 - senta * .75 - foge * .42 + Math.sin(t * 1.1 + s) * .06 - ar * .3, bal * (.4 + senta * .6) + senta * .7, 0); por('cauda2', 'cauda1', 0, 0, .27, -.42 - curiosa * .35 + foge * .4 + senta * .3 - Math.sin(VOLTA * ph) * .12 * foge, bal * .9 + senta * .8, 0);
  FA_pernas(e, M, por, { x: .075, xt: .08, y: -.05, yt: -.03, zf: -.17, zt: .18, pf: -.19 - senta * .02, pt: .2 - senta * .1, l1: .17, l2: .17, pata: .045, alto: .07, anda, foge, ar, apoioA: .58, apoioF: .3, pes: true });
}
ESCULPIDOS.raposa = { malhas: FA_RAPOSA, pose: FA_poseRaposa, ritmo: v => 1.9 + v * .62, juntas: { corpo: 'corpo', cabeca: 'cabeca', olhos: 'olhos', orelhaD: 'orelhaD', orelhaE: 'orelhaE', cauda1: 'cauda1', cauda2: 'cauda2', ...Object.fromEntries(quatroPatas.flatMap(([l, r]) => [['u' + r + l, r ? 'anca' : 'ombro'], ['c' + r + l, 'canela'], ['p' + r + l, 'pata']])) } };
// Arisca: foge de quem chega depressa. Curiosa: de longe ela senta, inclina a cabeça e segue quem vai embora. Agachado, ela deixa chegar.
function FA_iaRaposa(m, dt, c) {
  const j = J.j, pressa = Math.hypot(j.v[0], j.v[2]), susta = j.agacha ? 1.6 : pressa > 2 ? 5.5 : 3.2; m.curiosa = Math.max(0, (m.curiosa || 0) - dt); m.senta = false;
  if (c.nada || m.manso && !(m.medo > 0) || atraido(m)) return false;
  if (c.dist < susta && !(m.medo > .8)) { m.medo = 2.6; m.curiosa = 0; Som.tom(820, 1500, .1, .14, 'triangle'); Som.tom(1300, 900, .12, .1, 'triangle', .09); } if (m.medo > 0) return false;
  if (!m.curiosa && c.dist < 15 && Math.random() < dt * .35) m.curiosa = sorte(5, 10); if (!m.curiosa) return false;
  FA_olhar(m, c.dx, c.dz); const longe = c.dh > 9; m.senta = !longe && c.dh > susta; FA_mover(m, dt, longe ? m.d.vel * .8 : 0, c, { borda: 3 }); return true;
}
FA_criar('raposa', { n: 'Raposa das dunas', teto: 5, bando: [1, 2], vida: 8, l: .27, h: .72, vel: 2.1, xp: 2, voz: [820, 1400], cai: [['couro', 0, 1], ['carne_crua', 1, 1]], ia: FA_iaRaposa, come: ['bagas', 'peixe_cru', 'racao'], pecas: FA_cores('#eba35a', '#b8652f', '#fff0d4') },
  'Escuta um passo na areia de muito longe. Foge de quem corre, mas senta e observa quem fica quieto.', 'Dunas');
