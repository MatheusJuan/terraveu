/* ====================== ROBÔS: MODELOS DA 2ª LEVA ====================== */
// Mesma família da 1ª: casca marfim, juntas de grafite, uma cor por ofício e o rosto no visor. Cada um tem um corpo que os outros não têm.
const RO_COR = (a, b) => [tom(a, { varia: .06, topo: .12 }), tom(b)];
// Roda deitada no eixo x, com cravos na banda.
// Caixa seca, para as peças miúdas e repetidas: um oitavo dos triângulos do cubo de cantos arredondados.
const RO_caixa = (x, y, z, w, h, d, mat) => haste([[x, y, z - d / 2, w, h], [x, y, z + d / 2, w, h]], mat, CAIXA, [0, 1, 0]);
const RO_rodaDe = (r, l, cubo_, n = 10) => [...RO_pino([-l, 0, 0], [l, 0, 0], r, RO_M.borr, .02, RO_12), ...RO_pino([-l - .012, 0, 0], [l + .012, 0, 0], r * .55, cubo_, .01, RO_12), ...Array.from({ length: n }, (_, i) => { const a = i / n * VOLTA; return move3(RO_caixa(0, 0, 0, l * 1.7, .022, r * .34, RO_M.graf), 0, Math.cos(a) * r, Math.sin(a) * r, a, 0, 0); }).flat()];
const RO_tempo = (e, t) => { const dt = trava(t - (e.t0 ?? t), 0, .1); e.t0 = t; return dt; }, RO_dorme = r => +(!!r._ && RO_naDoca(r) && /carregando|desligado|sem_energia/.test(r.est) || r.est === 'sem_bateria'), RO_triste = r => +!!RO_ESTADOS[r.est]?.[4], RO_faz = r => r.tarefa?.f ? r.tarefa.a : '';
const RO_quanto = r => r.slots ? r.slots.reduce((n, s) => n + (s ? s.n : 0), 0) : 0;

/* ---------- Escavador: um tanquinho com nariz de broca ---------- */
const RO_ESCAVADOR = () => {
  const [c, cE] = RO_COR('#eeb21c', '#a97408'), M = RO_M, R_ = .105, arco = (z, a, b) => [0, 1, 2, 3, 4, 5].map(i => { const q = a + (b - a) * i / 5; return [0, .115 + Math.sin(q) * R_, z + Math.cos(q) * R_, .036, .15]; });
  const volta_ = [...arco(.2, -Math.PI / 2, Math.PI / 2), ...arco(-.2, Math.PI / 2, Math.PI * 1.5)], esteira = [...haste([...volta_, volta_[0]], (i, k) => i % 2 ? M.borr : M.graf, CAIXA, [1, 0, 0]), ...cubo(0, .115, 0, .1, .1, .36, M.aco, { r: .03 }), ...Array.from({ length: 14 }, (_, i) => { const p = volta_[i % volta_.length]; return i < volta_.length ? RO_caixa(0, p[1] + (p[1] - .115) * .26, p[2] + Math.sign(p[2]) * Math.max(0, Math.abs(p[2]) - .2) * .26, .16, .03, .034, M.graf) : []; }).flat()];
  return {
    esteira, roda: RO_pino([-.082, 0, 0], [.082, 0, 0], .05, (i, k) => k % 3 ? M.acoC : c, .01),
    corpo: [...loft('z', [[0, 0, -.27, .3, .16], [0, .01, -.22, .4, .24], [0, .02, 0, .43, .27], [0, .02, .2, .4, .25], [0, .01, .27, .3, .18]], RO_CASCO, (i, k) => k >= 7 && k <= 10 ? M.graf : i === 1 && k >= 1 && k <= 4 ? c : i === 4 ? M.sombra : M.casca), ...dois([...cubo(.2, .1, 0, .13, .035, .5, c, { r: .014 }), ...cubo(.2, .075, -.26, .13, .06, .05, cE, { r: .014 })]),
      // Caçamba atrás, com grade e para-choque.
      ...cubo(0, .155, .17, .36, .06, .27, M.graf, { r: .02 }), ...[-1, 1].flatMap(s => cubo(s * .175, .24, .17, .028, .15, .28, M.casca, { r: .01 })), ...cubo(0, .24, .305, .36, .15, .028, M.casca, { r: .01 }), ...cubo(0, .315, .305, .38, .03, .04, c, { r: .01 }), ...[-.09, 0, .09].flatMap(x => cubo(x, .23, .322, .02, .09, .012, M.graf, { r: .004 }))],
    cabeca: [...loft('z', [[0, 0, .1, .22, .2], [0, .005, .06, .34, .29], [0, .005, -.05, .37, .33], [0, .005, -.09, .34, .31]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.sombra : M.casca), ...RO_visor(.005, -.1, .13, c, cE), ...RO_pino([0, -.17, .02], [0, -.1, .02], .09, M.graf),
      // Capacete de mina com farolete.
      ...loft('y', [[0, .13, 0, .36, .32], [0, .15, 0, .4, .36], [0, .175, 0, .33, .29], [0, .225, .005, .24, .21], [0, .245, .01, .12, .1]], RO_12, (i, k) => i === 0 ? cE : c), ...RO_pino([0, .19, -.1], [0, .19, -.185], .045, M.graf), ...RO_pino([0, .19, -.18], [0, .19, -.192], .034, M.acoC, .004)],
    braco: [...RO_pino([-.07, 0, 0], [.07, 0, 0], .05, M.graf), ...RO_pino([0, 0, .02], [0, 0, -.1], .062, M.aco), ...RO_pino([0, 0, -.085], [0, 0, -.125], .115, c), ...dois(RO_pino([.05, .035, .02], [.085, .04, -.1], .014, M.acoC, .004, RO_8))],
    // Broca cônica: anéis que se deslocam, para o giro aparecer.
    broca: [...Array.from({ length: 7 }, (_, i) => { const q = i / 7, r = .105 * (1 - q) + .012, z = -i * .045; return loft('z', [[Math.cos(i * 1.9) * .008, Math.sin(i * 1.9) * .008, z, r * 1.7, r * 1.7], [Math.cos(i * 1.9) * .012, Math.sin(i * 1.9) * .012, z - .014, r * 2.1, r * 2.1], [0, 0, z - .05, r * 1.5, r * 1.5]], RO_8, (j, k) => (k + i) % 4 === 0 ? M.graf : j === 1 ? M.acoC : M.aco); }).flat(), ...ponta([0, 0, -.3], [0, 0, -.38], .04, .04, M.acoC)],
    minerio: [[-.08, .02, -.04, .075], [.07, .015, .03, .085], [0, .06, .08, .07], [-.05, .07, .02, .06], [.05, .075, -.05, .06]].flatMap(([x, y, z, r], i) => RO_bola(x, y, z, r, (j, k) => (j + k + i) % 5 === 0 ? tom(['#e88a55', '#f0d9c8', '#24252f'][i % 3]) : tom('#7d849a', { varia: .2 }))),
  };
};
function RO_poseEscavador(e, r, t, por) {
  const dt = RO_tempo(e, t), s = e.s, cava = seguir(e, 'cava', RO_faz(r) === 'minerar' ? 1 : 0, 9, dt), dorme = seguir(e, 'dorme', RO_dorme(r), 4, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt), anda = suave(.05, .6, e.v), treme = cava * Math.sin(t * 61) * .005; e.roda = (e.roda || 0) - e.v * dt / .05; e.giro = (e.giro || 0) + dt * (2 + cava * 34) * (1 - dorme);
  const alto = r.tarefa?.p ? trava(r.tarefa.p[1] + .5 - r.p[1], -1, 1) : 0; e.mira = mistura(e.mira || 0, cava ? alto : 0, 1 - Math.exp(-dt * 8));
  por('corpo', null, treme, .315 - dorme * .03 + Math.sin(t * 2 + s) * .004 + Math.abs(Math.sin(t * 17)) * .006 * anda, cava * .05, cava * -.05 * (e.mira < 0 ? 1 : -.4) + anda * Math.sin(t * 9) * .008, 0, Math.sin(t * 15) * .006 * anda);
  for (const [l, L] of [[1, 'D'], [-1, 'E']]) { por('est' + L, null, l * .2, 0, 0, 0, 0, 0); for (const [i, z] of [-.19, 0, .19].entries()) por('ro' + L + i, 'est' + L, 0, i === 1 ? .1 : .115, z, e.roda, 0, 0); }
  por('cabeca', 'corpo', 0, .27 - dorme * .05, -.09, dorme * -.2 - trist * .18 + cava * -.1, (1 - cava) * (1 - anda) * (1 - dorme) * Math.sin(t * .7 + s) * .4, (1 - cava) * Math.sin(t * .9 + s) * .05); por('visor', 'cabeca', 0, .005, -.143, 0, 0, 0, .13);
  por('braco', 'corpo', 0, -.02, -.25 - cava * (.05 + Math.sin(t * 9) * .02), -.12 + e.mira * .55 - dorme * .25, 0, 0); por('broca', 'braco', 0, 0, -.12, 0, 0, e.giro); por('carga', 'corpo', 0, .19, .17, 0, 0, 0); return { carga: RO_quanto(r) < 4 };
}

/* ---------- Carregador: um carrinho que cabe em qualquer corredor ---------- */
const RO_CARREGADOR = () => {
  const [c, cE] = RO_COR('#8b62d6', '#5b3b9c'), M = RO_M, pacote = (cor, fita) => [...cubo(0, 0, 0, .16, .13, .15, cor, { r: .014 }), ...cubo(0, 0, 0, .165, .134, .03, fita, { r: .006 })];
  return {
    chassi: [...loft('z', [[0, 0, -.34, .24, .09], [0, 0, -.29, .34, .13], [0, 0, .27, .34, .13], [0, 0, .32, .24, .09]], RO_CASCO, (i, k) => k >= 7 && k <= 10 ? M.graf : M.casca), ...cubo(0, .0, .325, .3, .05, .03, c, { r: .012 }), ...dois([-.2, .19].flatMap(z => [...RO_pino([.1, -.03, z], [.2, -.03, z], .03, M.graf), ...cubo(.235, .095, z, .1, .03, .25, c, { r: .012 }), ...cubo(.235, .06, z - .125, .1, .06, .025, cE, { r: .008 }), ...cubo(.235, .06, z + .125, .1, .06, .025, cE, { r: .008 })])),
      // Caixa aberta com ripas e cantoneiras.
      ...cubo(0, .085, .13, .38, .035, .36, M.graf, { r: .012 }), ...dois([.13, .215].flatMap(y => RO_caixa(.185, y, .13, .024, .055, .36, M.casca))), ...[-.045, .305].flatMap(z => [.13, .215].flatMap(y => RO_caixa(0, y, z, .38, .055, .024, M.casca))), ...dois([-.045, .305].flatMap(z => cubo(.185, .175, z, .04, .18, .04, c, { r: .01 })))],
    roda: RO_rodaDe(.115, .045, c),
    cabeca: [...RO_pino([0, -.19, .02], [0, -.08, .02], .05, M.graf), ...loft('z', [[0, 0, .1, .2, .2], [0, .005, .06, .32, .3], [0, .005, -.045, .36, .34], [0, .005, -.085, .33, .32]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.sombra : k === 2 || k === 3 ? c : M.casca), ...RO_visor(.005, -.095, .13, c, cE), ...dois([...RO_pino([.16, .02, .0], [.195, .02, .0], .05, M.graf), ...RO_pino([.19, .02, .0], [.2, .02, .0], .032, c, .004)])],
    garfo: [...dois([...cubo(.09, -.02, -.12, .05, .022, .24, M.aco, { r: .008 }), ...cubo(.09, .05, -.005, .05, .15, .03, M.aco, { r: .008 })]), ...cubo(0, .1, 0, .28, .04, .035, c, { r: .012 })],
    mastro: [...RO_pino([0, 0, 0], [0, .03, 0], .022, M.graf, .006, RO_8), ...haste([[0, .02, 0, .012, .012], [0, .34, .02, .01, .01]], M.aco, RO_8, [0, 0, 1])],
    bandeira: pano(3, 1, (u, v) => [.002 + Math.sin(u * 3) * .012, -.005 - v * .09 * (1 - u * .8) - u * .035, u * .16], c, cE, .012),
    pacote0: pacote(tom('#b98a5c'), c), pacote1: pacote(tom('#a5764e'), M.acoC), pacote2: pacote(tom('#d9c7a4'), c),
  };
};
function RO_poseCarregador(e, r, t, por) {
  const dt = RO_tempo(e, t), s = e.s, anda = suave(.05, .8, e.v), mexe = seguir(e, 'mexe', /pegar|entregar/.test(RO_faz(r)) ? 1 : 0, 9, dt), dorme = seguir(e, 'dorme', RO_dorme(r), 4, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt); e.roda = (e.roda || 0) - e.v * dt / .115; e.arr = mistura(e.arr || 0, trava((e.v - (e.vAnt ?? e.v)) / Math.max(dt, .01) * .05, -.12, .12), 1 - Math.exp(-dt * 6)); e.vAnt = e.v;
  por('chassi', null, 0, .185 + Math.abs(Math.sin(t * 13)) * .008 * anda - dorme * .02, 0, e.arr + mexe * -.05, 0, Math.sin(t * 11) * .012 * anda); for (const [l, L] of [[1, 'D'], [-1, 'E']]) for (const [i, z] of [-.2, .19].entries()) por('r' + L + i, null, l * .235, .115, z, e.roda, 0, 0);
  por('cabeca', 'chassi', 0, .28 - dorme * .05, -.17, -trist * .2 - dorme * .2 + anda * .04, (1 - anda) * (1 - dorme) * (1 - mexe) * Math.sin(t * .8 + s) * .5, Math.sin(t * 1.1 + s) * .06 * (1 - mexe)); por('visor', 'cabeca', 0, .005, -.138, 0, 0, 0, .13);
  por('garfo', 'chassi', 0, -.06 + mexe * (.02 + Math.sin(t * 5) * .04), -.33, 0, 0, 0); por('mastro', 'chassi', .15, .22, .29, -e.arr * 1.5 - anda * .12, 0, Math.sin(t * 2.3 + s) * .04); por('bandeira', 'mastro', 0, .335, .02, 0, Math.sin(t * (3 + anda * 9) + s) * .3 * (.4 + anda), 0);
  const n = RO_quanto(r); for (const [i, x, y, z, g] of [[0, -.085, .165, .04, .1], [1, .08, .165, .21, -.15], [2, .02, .285, .12, .35]]) por('p' + i, 'chassi', x, y, z, 0, g, 0); return { p0: n < 1, p1: n < 40, p2: n < 120 };
}

/* ---------- Explorador: um vaga-lume com sonar ---------- */
const RO_EXPLORADOR = () => {
  const [c, cE] = RO_COR('#b7d334', '#77901a'), M = RO_M;
  return {
    corpo: [...loft('z', [[0, 0, -.17, .27, .27], [0, 0, -.135, .36, .36], [0, 0, -.02, .43, .42], [0, 0, .1, .39, .38], [0, .005, .19, .26, .25], [0, .01, .23, .15, .15]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.graf : i === 3 ? c : i > 3 ? M.sombra : M.casca), ...RO_visor(.01, -.175, .13, c, cE), ...dois(RO_pino([.19, 0, .0], [.265, 0, .0], .032, M.graf, .008)),
      // Farol grande embaixo do visor, com aro.
      ...RO_pino([0, -.165, .02], [0, -.175, -.13], .062, M.graf), ...RO_pino([0, -.174, -.11], [0, -.178, -.16], .085, c), ...RO_pino([0, .19, .03], [0, .235, .03], .05, M.graf), ...RO_pino([0, .225, .03], [0, .25, .03], .034, c, .006)],
    lente: RO_pino([0, 0, 0], [0, -.002, -.014], .066, RO_LUZ, .006),
    // Aro do giroscópio: gira solto em volta do corpo, atrás do visor, para nunca tapar o rosto.
    aro: [...haste(Array.from({ length: 29 }, (_, i) => { const a = i / 28 * VOLTA; return [Math.cos(a) * .29, Math.sin(a) * .29, 0, .026, .05]; }), (i, k) => i % 7 === 0 ? c : k % 2 ? M.aco : M.acoC, CAIXA, [0, 0, 1]), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + .4; return RO_bola(Math.cos(a) * .29, Math.sin(a) * .29, 0, .034, i % 2 ? M.graf : c); })],
    asa: haste([[0, 0, 0, .03, .01], [.07, .015, .01, .09, .012], [.2, .03, .03, .1, .01], [.31, .03, .05, .05, .008], [.35, .025, .055, 0, 0]], (i, k) => k === 0 || k === 3 ? tom('#e6f4f0', { luz: .12, topo: .1 }) : tom('#b9d8d6', { luz: .08 }), LOSANGO, [0, 1, 0]),
    cauda: [...haste([[0, 0, 0, .07, .07], [0, .02, .08, .05, .05], [0, .035, .16, .035, .035]], (i, k) => i % 2 ? M.graf : M.aco, RO_8, [0, 1, 0])],
    prato: [...RO_pino([0, 0, -.01], [0, 0, .03], .024, M.graf, .006, RO_8), ...loft('z', [[0, 0, .02, .06, .06], [0, 0, .035, .15, .15], [0, 0, .065, .21, .21], [0, 0, .06, .18, .18], [0, 0, .042, .1, .1]], RO_12, (i, k) => i < 2 ? c : M.acoC), ...RO_pino([0, 0, .04], [0, 0, .1], .012, M.graf, .004, RO_8), ...RO_bola(0, 0, .105, .02, c)],
  };
};
function RO_poseExplorador(e, r, t, por) {
  const dt = RO_tempo(e, t), s = e.s, no = r._ ? RO_naDoca(r) || r.est === 'sem_bateria' : false, pousa = seguir(e, 'pousa', +no, 5, dt), voo = 1 - pousa, sonda = seguir(e, 'sonda', r._?.eco > 0 ? 1 : 0, 6, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt); e.giro = (e.giro || 0) + dt * (.7 + voo * 1.6 + sonda * 7);
  por('corpo', null, 0, mistura(.5 + Math.sin(t * 2.1 + s) * .03 * voo, .31, pousa), 0, trava(e.v * -.09, -.32, 0) - trist * .15, Math.sin(t * .8 + s) * .2 * voo * (1 - sonda), Math.sin(t * 1.5 + s) * .06 * voo); por('visor', 'corpo', 0, .01, -.218, 0, 0, 0, .13); por('lente', 'corpo', 0, -.178, -.158, 0, 0, 0);
  por('aro', 'corpo', 0, 0, -.03, .16 + Math.sin(t * .9 + s) * .08, Math.cos(t * .7 + s) * .08 + sonda * Math.sin(t * 7) * .1, e.giro);
  const bate = Math.sin(t * 46) * .55 * voo; for (const [l, L] of [[1, 'D'], [-1, 'E']]) for (const [i, z, a] of [[0, .02, -.12], [1, .1, .5]]) por('asa' + L + i, 'corpo', l * .05, .2, z, 0, l > 0 ? -a : Math.PI + a, .35 + (i ? -bate : bate) - pousa * .5 - trist * .2);
  por('cauda', 'corpo', 0, .02, .2, .2 + Math.sin(t * 1.7 + s) * .08 * voo - pousa * .15, Math.sin(t * 1.3 + s) * .15 * voo, 0); por('prato', 'cauda', 0, .04, .16, sonda * Math.sin(t * 5) * .5, sonda * Math.cos(t * 5) * .5 + Math.sin(t * .6 + s) * .2, 0);
}

/* ---------- Pescador: uma boia com vara ---------- */
const RO_PESCADOR = () => {
  const [c, cE] = RO_COR('#e8649c', '#a53a69'), M = RO_M;
  return {
    boia: [...haste(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * VOLTA; return [Math.cos(a) * .235, 0, Math.sin(a) * .235, .15, .15]; }), (i, k) => Math.floor(i / 2.5) % 2 ? c : M.casca, RO_8, [0, 1, 0]), ...dois([...cubo(.315, .0, 0, .02, .05, .09, M.graf, { r: .008 })]), ...RO_pino([0, -.03, .28], [0, -.03, .36], .03, M.graf)],
    helice: [0, 1, 2].flatMap(i => move3(haste([[.015, 0, 0, .03, .012], [.055, 0, 0, .05, .01], [.085, 0, 0, .03, .008]], M.acoC, LOSANGO, [0, 0, 1]), 0, 0, 0, .0, 0, i * VOLTA / 3)),
    corpo: [...loft('y', [[0, -.1, 0, .28, .28], [0, -.06, 0, .36, .36], [0, .1, 0, .39, .37], [0, .24, 0, .36, .34], [0, .32, 0, .26, .25]], RO_12, (i, k) => i === 0 ? M.graf : i === 1 && k % 3 === 0 ? M.sombra : M.casca), ...RO_visor(.13, -.175, .13, c, cE),
      // Boné de aba curta e âncora de lado.
      ...loft('y', [[0, .3, .01, .35, .33], [0, .32, .01, .37, .35], [0, .38, .015, .34, .32], [0, .415, .02, .18, .17]], RO_12, (i, k) => i ? c : cE), ...move3(loft('z', [[0, 0, 0, .3, .02], [0, 0, -.07, .27, .024], [0, -.006, -.115, .16, .016]], CAIXA, cE), 0, .322, -.15, -.12, 0, 0), ...RO_bola(0, .425, .02, .03, M.acoC),
      // Cesto de vime atrás.
      ...loft('y', [[0, -.02, .23, .22, .15], [0, .02, .235, .26, .18], [0, .13, .24, .29, .2], [0, .15, .24, .27, .18]], RO_12, (i, k) => (i + k) % 2 ? tom('#c79a63', { varia: .12 }) : tom('#a5764e', { varia: .12 })), ...RO_pino([.19, .15, 0], [.24, .15, 0], .045, M.graf)],
    braco: [...RO_bola(0, 0, 0, .04, M.graf), ...cubo(0, 0, -.07, .06, .06, .14, M.casca, { r: .018 }), ...RO_pino([-.045, .01, -.13], [.045, .01, -.13], .045, c), ...RO_pino([.045, .01, -.13], [.075, .01, -.13], .014, M.acoC, .004, RO_8)],
    vara: haste([[0, 0, .06, .034, .034], [0, .01, -.05, .03, .03], [0, .1, -.26, .022, .022], [0, .15, -.46, .015, .015], [0, .15, -.6, .01, .01]], (i, k) => i ? k % 2 ? tom('#b0743f') : tom('#8a5a34') : M.graf, RO_8, [0, 1, 0]),
    peixe: [...haste([[0, 0, 0, .02, .03], [0, .06, 0, .06, .1], [0, .12, .0, .04, .06], [0, .15, .0, .02, .025]], tom('#6fb8d8', { topo: .2 }), LOSANGO, [1, 0, 0]), ...dois(ponta([0, .14, 0], [0, .22, .07], .05, .02, tom('#4a90b8'), [1, 0, 0]))],
  };
};
function RO_posePescador(e, r, t, por, M) {
  const dt = RO_tempo(e, t), s = e.s, no = r._ ? RO_naDoca(r) || r.est === 'sem_bateria' : false, pousa = seguir(e, 'pousa', +no, 5, dt), f = r.tarefa, lanca = RO_faz(r) === 'pescar', pesca = seguir(e, 'pesca', lanca ? 1 : 0, 5, dt), fisga = seguir(e, 'fisga', lanca && f.dur - f.t < 1.6 ? 1 : 0, 9, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt), anda = suave(.1, 1, e.v); e.giro = (e.giro || 0) + dt * (2 + anda * 26);
  const onda = Math.sin(t * 1.9 + s) * .022 * (1 - pousa); por('boia', null, 0, mistura(.1 + onda - pesca * .15, .085, pousa), 0, Math.sin(t * 1.6 + s) * .04 * (1 - pousa) - anda * .08 + fisga * -.16, 0, Math.sin(t * 1.2 + s) * .05 * (1 - pousa)); por('helice', 'boia', 0, -.03, .37, 0, 0, e.giro);
  por('corpo', 'boia', 0, .13, 0, trist * -.12 + fisga * .1, (1 - pesca) * (1 - anda) * Math.sin(t * .7 + s) * .35, 0); por('visor', 'corpo', 0, .13, -.218, 0, 0, 0, .13);
  const puxa = fisga * (.55 + Math.sin(t * 16) * .14); por('braco', 'corpo', .24, .15, -.02, mistura(.75, .1, pesca) + puxa, mistura(.3, .12, pesca), 0); por('vara', 'braco', 0, .01, -.13, 0, 0, 0); por('peixe', 'corpo', .03, .1, .24, 0, .4, Math.sin(t * 9) * .1); return { peixe: !(r.slots || []).some(q => q && /^peixe/.test(q.k)) };
}

/* ---------- Construtor: um pedreiro de dois pés ---------- */
const RO_CONSTRUTOR = () => {
  const [c, cE] = RO_COR('#d95f35', '#993a1b'), M = RO_M, braco = [...RO_bola(0, 0, 0, .06, M.graf), ...cubo(0, -.08, 0, .085, .12, .1, M.casca, { r: .026 })], ante = [...RO_bola(0, 0, 0, .042, M.graf), ...cubo(0, -.075, 0, .095, .12, .105, M.casca, { r: .028 }), ...cubo(0, -.105, 0, .104, .03, .114, c, { r: .01 }), ...RO_pino([0, -.125, 0], [0, -.165, 0], .032, M.graf)];
  return {
    // O corpo é a cabeça: um bloco largo com o visor no peito e o capacete por cima.
    tronco: [...loft('y', [[0, -.17, 0, .3, .24], [0, -.12, 0, .43, .34], [0, .06, 0, .48, .38], [0, .17, 0, .44, .34], [0, .2, 0, .34, .26]], RO_CASCO, (i, k) => i === 0 ? M.graf : i === 1 && (k < 2 || k > 9) ? M.sombra : M.casca), ...RO_visor(.03, -.175, .145, c, cE), ...dois(RO_pino([.2, .06, 0], [.25, .06, 0], .06, M.graf)),
      ...loft('y', [[0, .175, -.01, .47, .4], [0, .195, -.01, .5, .43], [0, .215, 0, .42, .35], [0, .29, .01, .33, .27], [0, .325, .015, .17, .14]], RO_12, (i, k) => i === 0 ? cE : c), ...cubo(0, .3, .0, .06, .07, .3, M.casca, { r: .02 }),
      // Mochila com régua e rolo de planta.
      ...cubo(0, .02, .2, .32, .27, .09, M.graf, { r: .03 }), ...cubo(0, .1, .25, .24, .04, .03, c, { r: .01 }), ...move3(cubo(0, 0, 0, .035, .42, .012, tom('#e4c08c'), { r: .004 }), .1, .1, .262, 0, 0, .12), ...RO_pino([-.13, -.04, .275], [.05, .01, .275], .035, tom('#8fc4ea', { topo: .2 }), .008)],
    bacia: [...cubo(0, 0, 0, .22, .09, .17, M.graf, { r: .03 }), ...dois(RO_bola(.095, -.02, 0, .052, M.aco))],
    braco, ante,
    maoD: [...cubo(0, -.02, 0, .075, .05, .075, M.graf, { r: .016 }), ...RO_pino([0, -.03, -.02], [0, -.03, -.11], .016, tom('#8a5a34'), .004, RO_8), ...haste([[0, -.03, -.1, .02, .016], [0, -.032, -.14, .1, .014], [0, -.034, -.22, .075, .012], [0, -.036, -.28, 0, 0]], M.acoC, LOSANGO, [0, 1, 0])],
    maoE: [...cubo(0, -.015, 0, .085, .04, .085, M.graf, { r: .014 }), ...[-1, 1].flatMap(s => cubo(s * .038, -.055, 0, .018, .06, .06, M.aco, { r: .006 }))],
    tijolo: [...cubo(0, 0, 0, .15, .1, .11, tom('#b5583c', { varia: .1 }), { r: .012 }), ...cubo(0, .045, 0, .1, .02, .07, tom('#8f4129'), { r: .006 })],
    coxa: [...cubo(0, -.06, 0, .1, .11, .115, M.casca, { r: .028 })], canela: [...RO_bola(0, 0, 0, .046, M.graf), ...cubo(0, -.06, 0, .11, .1, .125, M.casca, { r: .026 }), ...cubo(0, -.045, -.066, .07, .06, .014, c, { r: .005 })],
    pe: [...cubo(0, .035, -.025, .14, .07, .21, M.borr, { r: .024, topo: .86 }), ...cubo(0, .03, -.125, .12, .046, .03, c, { r: .012 })],
  };
};
function RO_poseConstrutor(e, r, t, por, M) {
  const dt = RO_tempo(e, t), s = e.s, anda = suave(.08, .8, e.v), f = r.tarefa, a = RO_faz(r), poe = seguir(e, 'poe', a === 'assentar' ? 1 : 0, 9, dt), dorme = seguir(e, 'dorme', RO_dorme(r), 4, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt), ph = e.fase, onda = Math.sin(VOLTA * ph), alto = a === 'assentar' && f.p ? trava(f.p[1] + .5 - r.p[1] - .5, -.6, 3) : 0; e.alto = mistura(e.alto || 0, alto, 1 - Math.exp(-dt * 7));
  const golpe = poe * Math.max(0, Math.sin(t * 9)), pula = poe * trava(e.alto - .6, 0, 2.4); // para o alto ele sobe na ponta dos pés, no jato das solas
  por('bacia', null, onda * .02 * anda, .275 - dorme * .09 - .012 * anda * Math.cos(VOLTA * ph * 2) + pula * .5 + Math.sin(t * 1.8 + s) * .004, 0, -.03 * anda, 0, onda * .05 * anda); por('tronco', 'bacia', 0, .215, 0, -anda * .06 - trist * .14 - dorme * .12 + poe * -.05, onda * -.12 * anda + (1 - anda) * (1 - poe) * (1 - dorme) * Math.sin(t * .7 + s) * .25, (1 - poe) * Math.sin(t * 1.1 + s) * .02); por('visor', 'tronco', 0, .03, -.218, 0, 0, 0, .145);
  const sobe = mistura(.35, 1.5, trava(e.alto * .5 + .4)); for (const [l, L] of [[1, 'D'], [-1, 'E']]) { const lev = l > 0 ? poe * (sobe + golpe * .35) : poe * (sobe - .1), balanca = -l * onda * .55 * anda; por('braco' + L, 'tronco', l * .285, .07, 0, balanca + lev, 0, l * (.14 + dorme * -.06)); por('ante' + L, 'braco' + L, 0, -.15, 0, .28 + poe * .4 + anda * .2, 0, 0); por('mao' + L, 'ante' + L, 0, -.165, 0, l > 0 ? -.3 + golpe * .5 : 0, 0, 0); }
  por('tijolo', 'maoE', 0, -.1, 0, 0, 0, 0); for (const [l, L, g] of [[1, 'D', 0], [-1, 'E', .5]]) { const q = passo(ph + g, .58, e.passada * .58), H = vA.set(l * .095, -.03, 0).applyMatrix4(M.bacia), hx = H.x, hy = H.y, hz = H.z, y = q.y * .07 * anda + pula * .5, z = q.z * anda, [a1, a2] = dobrar(hy, hz, y + .075, z, .13, .13, 1); por('coxa' + L, null, hx, hy, hz, a1, 0, 0); por('canela' + L, 'coxa' + L, 0, -.13, 0, a2 - a1, 0, 0); por('pe' + L, null, hx, y, z, q.chao ? 0 : -anda * Math.sin(q.k * Math.PI) * .35, 0, 0); }
  if (pula > .1 && r._ && Math.random() < .5) part(r.p[0] + sorte(-.12, .12), r.p[1] + pula * .5, r.p[2] + sorte(-.12, .12), [2.4, 1.2, .3], { v: [0, -1.6, 0], g: 0, vida: .25, tam: .07, brilho: 1.1 }); return { tijolo: RO_quanto(r) < 1 };
}

/* ---------- Cuidador: um pastor de pescoço comprido ---------- */
const RO_CUIDADOR = () => {
  const [c, cE] = RO_COR('#b9793c', '#7c4a1e'), M = RO_M, la = tom('#f7ecd2', { varia: .05, topo: .16 }), laS = tom('#e2d2ad', { varia: .05 }), novelo = l => l.flatMap(([x, y, z, r], i) => RO_bola(x, y, z, r, i % 3 ? la : laS));
  const coxa = [...RO_bola(0, 0, 0, .05, M.graf), ...cubo(.01, -.08, 0, .085, .14, .1, M.casca, { r: .028, fundo: .8 })], orelha = [...haste([[0, 0, 0, .05, .035], [.05, .06, .01, .085, .03], [.1, .1, .025, .07, .025], [.15, .1, .04, 0, 0]], (i, k) => k === 0 || k === 3 ? M.casca : c, LOSANGO, [0, 0, 1])];
  return {
    corpo: [...loft('z', [[0, 0, -.25, .24, .22], [0, .005, -.2, .34, .31], [0, .01, 0, .37, .34], [0, .01, .18, .35, .32], [0, .005, .25, .24, .22]], RO_CASCO, (i, k) => k >= 7 && k <= 10 ? M.sombra : M.casca),
      // Manta de lã no lombo e alforjes com fivela.
      ...novelo([[-.1, .16, -.08, .075], [.1, .165, -.06, .078], [0, .185, 0, .085], [-.1, .165, .08, .078], [.1, .16, .1, .075], [0, .175, .15, .075], [0, .175, -.14, .075]]), ...dois([...cubo(.2, -.01, .05, .09, .19, .22, c, { r: .03 }), ...cubo(.215, .075, .05, .1, .055, .235, cE, { r: .02 }), ...cubo(.262, .03, .05, .014, .07, .04, M.acoC, { r: .005 })])],
    pescoco: [...RO_pino([0, -.02, 0], [0, .24, -.03], .062, (i, k) => M.graf), ...[.04, .1, .16].flatMap(y => RO_pino([0, y, -.005 - y * .1], [0, y + .03, -.009 - y * .1], .076, y === .1 ? c : M.aco, .008)), ...novelo(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * VOLTA; return [Math.cos(a) * .1, -.005, Math.sin(a) * .1, .066]; })), ...RO_pino([0, .0, -.13], [0, -.06, -.14], .04, tom('#ffc94d', { topo: .2 }), .012, RO_12, .03)],
    cabeca: [...loft('z', [[0, 0, .1, .18, .18], [0, .005, .06, .29, .27], [0, .005, -.045, .34, .32], [0, .005, -.085, .31, .3]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.sombra : M.casca), ...RO_visor(.005, -.095, .125, c, cE), ...novelo([[0, .16, .02, .065], [-.065, .15, .03, .05], [.065, .15, .03, .05], [0, .19, .05, .045]])],
    orelhaD: orelha, orelhaE: espelha(orelha), cauda: novelo([[0, 0, .03, .06], [0, .03, .08, .055], [.02, -.01, .08, .045]]),
    coxaD: coxa, coxaE: espelha(coxa), canela: [...RO_bola(0, 0, 0, .04, M.graf), ...RO_pino([0, 0, 0], [0, -.14, 0], .03, M.graf, .01)], pata: [...cubo(0, .03, -.008, .09, .06, .11, M.borr, { r: .02, topo: .8 }), ...cubo(0, .062, -.002, .082, .016, .09, c, { r: .006 })],
  };
};
function RO_poseCuidador(e, r, t, por, M) {
  const dt = RO_tempo(e, t), s = e.s, anda = suave(.08, .8, e.v), a = RO_faz(r), trata = seguir(e, 'trata', /tratar|tosar|juntar/.test(a) ? 1 : 0, 7, dt), dorme = seguir(e, 'dorme', RO_dorme(r), 4, dt), trist = seguir(e, 'trist', RO_triste(r), 4, dt), ph = e.fase, onda = Math.sin(VOLTA * ph * 2);
  por('corpo', null, 0, .43 - dorme * .13 + Math.abs(onda) * .014 * anda + Math.sin(t * 1.8 + s) * .004, 0, trata * -.05, 0, Math.sin(VOLTA * ph) * .03 * anda);
  por('pescoco', 'corpo', 0, .1, -.2, -.1 - anda * .12 - trata * .75 - dorme * 1.0 - trist * .25 + Math.sin(VOLTA * ph * 2) * .06 * anda, (1 - trata) * (1 - anda) * (1 - dorme) * Math.sin(t * .6 + s) * .35, 0); por('cabeca', 'pescoco', 0, .32, -.045, .1 + anda * .12 + trata * (.55 + Math.sin(t * 8) * .12) + dorme * .95 + trist * .1, 0, Math.sin(t * .9 + s) * .07 * (1 - trata)); por('visor', 'cabeca', 0, .005, -.137, 0, 0, 0, .125);
  const abana = Math.sin(t * 2.4 + s) * .1 + tique(t, s, 1.3) * .2; for (const [l, L] of [[1, 'D'], [-1, 'E']]) por('orelha' + L, 'cabeca', l * .12, .1, .03, 0, 0, l * (abana - trist * .8 - dorme * .6)); por('cauda', 'corpo', 0, .06, .25, -.3, Math.sin(t * (3 + 8 * trata) + s) * (.25 + .4 * trata), 0);
  for (const [l, tras, f] of [[1, 0, 0], [-1, 0, .5], [1, 1, .5], [-1, 1, 0]]) { const q = passo(ph + f, .56, e.passada * .56), n = (tras ? 't' : 'f') + (l > 0 ? 'D' : 'E'), H = vA.set(l * .125, -.09, tras ? .17 : -.17).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, y = q.y * .08 * anda, z = (tras ? .18 : -.18) + q.z * anda, [a1, a2] = dobrar(hy, hz, y + .06, z, .165, .155, tras ? 1 : -1); por('c' + n, null, hx, hy, hz, a1, 0, 0); por('b' + n, 'c' + n, l * .008, -.165, 0, a2 - a1, 0, 0); por('p' + n, null, hx + l * .008, y, z, q.chao ? 0 : -anda * Math.sin(q.k * Math.PI) * .3, 0, 0); }
}

/* ---------- registro ---------- */
const RO_quatroPatas = { cfD: 'coxaD', cfE: 'coxaE', ctD: 'coxaD', ctE: 'coxaE', bfD: 'canela', bfE: 'canela', btD: 'canela', btE: 'canela', pfD: 'pata', pfE: 'pata', ptD: 'pata', ptE: 'pata' };
Object.assign(ESCULPIDOS, {
  robo_escavador: { max: 18, malhas: RO_ESCAVADOR, pose: RO_poseEscavador, ritmo: () => 1, juntas: { corpo: 'corpo', cabeca: 'cabeca', braco: 'braco', broca: 'broca', carga: 'minerio', estD: 'esteira', estE: 'esteira', ...Object.fromEntries(['D', 'E'].flatMap(L => [0, 1, 2].map(i => ['ro' + L + i, 'roda']))) } },
  robo_carregador: { max: 18, malhas: RO_CARREGADOR, pose: RO_poseCarregador, ritmo: () => 1, juntas: { chassi: 'chassi', cabeca: 'cabeca', garfo: 'garfo', mastro: 'mastro', bandeira: 'bandeira', rD0: 'roda', rD1: 'roda', rE0: 'roda', rE1: 'roda', p0: 'pacote0', p1: 'pacote1', p2: 'pacote2' } },
  robo_explorador: { max: 18, malhas: RO_EXPLORADOR, pose: RO_poseExplorador, ritmo: () => 1, juntas: { corpo: 'corpo', aro: 'aro', cauda: 'cauda', prato: 'prato', asaD0: 'asa', asaD1: 'asa', asaE0: 'asa', asaE1: 'asa' } },
  robo_pescador: { max: 18, malhas: RO_PESCADOR, pose: RO_posePescador, ritmo: () => 1, juntas: { boia: 'boia', helice: 'helice', corpo: 'corpo', braco: 'braco', vara: 'vara', peixe: 'peixe' } },
  robo_construtor: { max: 18, malhas: RO_CONSTRUTOR, pose: RO_poseConstrutor, ritmo: v => 1.3 + v * .7, juntas: { tronco: 'tronco', bacia: 'bacia', bracoD: 'braco', bracoE: 'braco', anteD: 'ante', anteE: 'ante', maoD: 'maoD', maoE: 'maoE', tijolo: 'tijolo', coxaD: 'coxa', coxaE: 'coxa', canelaD: 'canela', canelaE: 'canela', peD: 'pe', peE: 'pe' } },
  robo_cuidador: { max: 18, malhas: RO_CUIDADOR, pose: RO_poseCuidador, ritmo: v => 1.3 + v * .8, juntas: { corpo: 'corpo', pescoco: 'pescoco', cabeca: 'cabeca', orelhaD: 'orelhaD', orelhaE: 'orelhaE', cauda: 'cauda', ...RO_quatroPatas } },
});
Object.assign(RO_LUZES, { escavador: [['cabeca', 0, .19, -.195, .05], ['corpo', 0, .2, .325, .045]], carregador: [['mastro', 0, .35, .02, .045], ['chassi', .12, 0, .345, .04], ['chassi', -.12, 0, .345, .04]], explorador: [['prato', 0, 0, .105, .045], ['corpo', 0, .255, .03, .045]], pescador: [['corpo', 0, .43, .02, .05]], construtor: [['tronco', .1, -.06, .25, .04], ['tronco', -.1, -.06, .25, .04]], cuidador: [['pescoco', 0, .1, .07, .04], ['corpo', 0, -.02, .255, .045]] });
