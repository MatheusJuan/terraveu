/* ====================== ANIMAIS ESCULPIDOS ====================== */
// Bolim, Galhudo, Pipoco, peixes e aves. Aqui as cores são claras e vivas: máscara de osso e luz violeta são só do Véu.
const LA = materia('#f7e9cb', 'catre_lencol', { varia: .03, topo: .1, esc: 1.5 }), LA_SOMBRA = materia('#e6d2a8', 'catre_lencol', { varia: .03, topo: .1, esc: 1.5 }), MUSGO = materia('#7fcfa4', 'relva_topo', { varia: .06 }), FOLHA_VERDE = materia('#3f9c72', 'espinheiro', { esc: 1.6 }), FOLHA_CLARA = materia('#93dcb4', 'espinheiro', { esc: 1.6 }), ROSA = materia('#eb9d9c', 'catre_lencol', { varia: .1 }), ROSA_ESC = materia('#c8706f', 'catre_lencol', { varia: .1 });
const OLHO = materia('#17131f', null, { varia: 0, topo: 0 }), LUZ_OLHO = materia('#ffffff', null, { varia: 0, topo: 0, luz: .05 }), ESCLERA = materia('#f2ece2', null, { varia: 0, topo: 0 });
// Olho grande com o brilho em cima, para piscar é só achatar a junta.
const olhao = (x, y, z, l, a, dir = [1, .1, -1.4]) => { const d = norma(dir), q = i => [x + d[0] * i, y + d[1] * i, z + d[2] * i]; return [...haste([[...q(-.02), l, a], [...q(.012), l * .82, a * .82], [...q(.02), l * .4, a * .45]], OLHO, OITAVO, [0, 1, 0]), ...haste([[x + d[0] * .012 + d[2] * l * .14, y + a * .2, z + d[2] * .012 - d[0] * l * .14, l * .3, a * .3], [x + d[0] * .027 + d[2] * l * .14, y + a * .2, z + d[2] * .027 - d[0] * l * .14, l * .22, a * .22]], LUZ_OLHO, OITAVO, [0, 1, 0])]; };
// Movimento em saltos curtos, como cabeça de passarinho: para, vira rápido, para.
const tique = (t, s, per, semente = 71) => { const q = t / per + s * 3.7, i = Math.floor(q), a = Math.floor(s * 97), v = k => acaso(semente, k, a) * 2 - 1; return mistura(v(i - 1), v(i), suave(0, .16, q - i)); };
// Piscada: 1 aberto, perto de 0 fechado.
const piscar = (t, s) => { const q = (t * .29 + s * .37) % 1; return q < .035 ? .1 + Math.abs(q / .0175 - 1) * .9 : 1; };
// Fração do tempo em que o bicho parado baixa a cabeça para comer.
const pastar = (t, s, e) => (1 - suave(.05, .4, e.v)) * suave(.35, .6, Math.sin(t * .31 + s * 5));
const quatroPatas = [[1, 0], [-1, 0], [1, 1], [-1, 1]];

/* ---------- Bolim: um novelo que criou musgo ---------- */
// Um tufo de lã apontando para fora do corpo.
const HEXA = [[-.5, 0], [-.27, .46], [.27, .46], [.5, 0], [.27, -.46], [-.27, -.46]];
function tufo(p, d, r, mat, alto = .62) { const q = i => p.map((v, e) => v + d[e] * r * i); return haste([[...q(-.75), r * 1.5, r * 1.5], [...q(-.25), r * 2.1, r * 2.1], [...q(alto * .35), r * 1.95, r * 1.95], [...q(alto * .8), r * 1.35, r * 1.35], [...q(alto), r * .5, r * .5]], (i, k) => i > 1 ? mat[0] : mat[1], HEXA, Math.abs(d[1]) > .8 ? [0, 0, 1] : [0, 1, 0]); }
const BOLIM = () => {
  const tufos = []; [[-.19, 5, .1], [.02, 6, .34], [.23, 6, .1], [.37, 4, .3]].forEach(([z, n, giro], l) => { for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - .5) * 3.9 + (l % 2 ? .18 : 0), f = Math.sqrt(Math.max(.1, 1 - ((z - .07) / .48) ** 2)), d = norma([Math.sin(a) * 1.05, Math.cos(a), (z - .07) * 2]), p = [Math.sin(a) * .31 * f, Math.cos(a) * .29 * f, z];
    tufos.push(...tufo(p, d, .165 + acaso(5, l, i) * .03, Math.abs(a) < .55 ? [MUSGO, FOLHA_CLARA] : [LA, LA_SOMBRA])); } });
  const orelha = [...haste([[0, -.02, 0, .07, .05], [.02, .08, .0, .17, .055], [.05, .24, .015, .23, .05], [.085, .38, .04, .19, .04], [.105, .46, .06, .08, .025]], FOLHA_VERDE, LOSANGO, [.2, 0, 1]), ...haste([[.012, .06, -.025, .05, .02], [.045, .22, -.022, .14, .03], [.078, .35, .005, .1, .02], [.095, .42, .03, 0, 0]], FOLHA_CLARA, LOSANGO, [.2, 0, 1])];
  return {
    corpo: [...loft('z', [[0, 0, .44, .3, .3], [0, 0, .34, .6, .56], [0, 0, .08, .74, .68], [0, 0, -.16, .7, .64], [0, .01, -.3, .46, .44]], OITAVO, LA_SOMBRA), ...tufos, ...tufo([0, .1, .55], [0, .6, .8], .1, [LA, LA_SOMBRA], .9)],
    // Depois da tosa: magrinho, rosado, com restos de lã nas pontas.
    tosado: [...loft('z', [[0, -.05, .4, .2, .2], [0, -.04, .3, .42, .4], [0, -.05, .06, .5, .46], [0, -.03, -.18, .46, .42], [0, .0, -.32, .32, .3]], OITAVO, (i, k) => k >= 2 && k <= 3 ? ROSA_ESC : ROSA),
      // Paletas e coxas: cobrem o encaixe das pernas. O pescoço acompanha a cabeça quando ela desce.
      ...dois([-.2, .25].flatMap(z => loft('y', [[.17, .06, z, .1, .13], [.185, -.04, z, .19, .25], [.185, -.15, z, .185, .22], [.185, -.22, z, .13, .15]], OITAVO, ROSA))), ...loft('z', [[0, .01, -.24, .32, .32], [0, .03, -.36, .29, .28], [0, .02, -.43, .19, .18]], OITAVO, ROSA), ...tufo([0, .06, .4], [0, .5, .86], .085, [LA, LA_SOMBRA], .9), ...[[-.14, .1], [.13, .02], [-.05, -.06], [.09, .22]].flatMap(([x, z]) => tufo([x, .15, z], [x, 1, 0], .035, [LA, LA_SOMBRA])), ...tufo([0, .16, .1], [0, 1, 0], .05, [MUSGO, FOLHA_CLARA])],
    cabeca: [...loft('z', [[0, .0, .16, .3, .28], [0, .0, .04, .48, .42], [0, -.01, -.1, .5, .42], [0, -.03, -.2, .4, .34], [0, -.05, -.235, .26, .24]], OITAVO, (i, k) => k === 6 || k === 5 || k === 7 ? LA_SOMBRA : LA),
      // Focinho largo de duas partes, narinas e bochechas.
      ...loft('z', [[0, -.075, -.18, .32, .25], [0, -.08, -.26, .3, .22], [0, -.075, -.315, .2, .145]], OITAVO, (i, k) => k >= 5 ? ROSA_ESC : ROSA), ...dois(ponta([.05, -.045, -.3], [.056, -.05, -.327], .03, .045, ROSA_ESC, [0, 1, 0])), ...dois(haste([[.215, -.09, -.15, 0, 0], [.2, -.09, -.185, .07, .045], [.155, -.095, -.225, 0, 0]], ROSA, LOSANGO, [0, 1, 0]))],
    topete: [...tufo([0, .16, -.1], [0, .9, -.45], .12, [LA, LA_SOMBRA], .8), ...dois(tufo([.13, .13, -.06], [.5, .85, -.2], .1, [LA, LA_SOMBRA])), ...dois(tufo([.235, -.02, .0], [1, .1, 0], .1, [LA, LA_SOMBRA])), ...ponta([0, .24, -.12], [.04, .42, -.1], .09, .03, (i, k) => k < 2 ? FOLHA_CLARA : FOLHA_VERDE, [0, 0, 1])],
    olhos: dois(olhao(.198, .02, -.168, .12, .185, [1, .08, -.95])),
    orelhaD: orelha, orelhaE: espelha(orelha),
    // A perna vai do tornozelo até o quadril, e o pé fica sempre plano no chão.
    perna: loft('y', [[0, 1, 0, .1, .11], [0, .86, 0, .145, .155], [0, .2, 0, .14, .15], [0, -.08, 0, .125, .135]], OITAVO, ROSA),
    pe: [...loft('y', [[0, .125, .005, .13, .14], [0, .085, -.005, .175, .2], [0, .015, -.01, .19, .22], [0, .0, -.01, .16, .19]], OITAVO, ROSA_ESC), ...ponta([0, .06, -.09], [0, .015, -.125], .03, .07, ROSA_ESC, [0, 1, 0])],
  };
};
function poseBolim(e, m, t, por, M) {
  const anda = suave(.1, .8, e.v), foge = suave(2, 3.2, e.v), ph = e.fase, onda = Math.sin(VOLTA * ph), s = e.s, ar = e.ar, p = pastar(t, s, e), folego = Math.sin(t * 2.2 + s), bebe = m.filhote > 0;
  const sobe = Math.abs(Math.sin(VOLTA * ph)) * .035 * anda + Math.max(0, onda) * .06 * foge, mole = 1 - e.pouso * .12 + folego * .012;
  por('corpo', null, 0, .47 + sobe - e.pouso * .05 - p * .02, .02, onda * .12 * foge - p * .08 + ar * trava((m.v?.[1] || 0) * .06, -.3, .3), 0, Math.sin(VOLTA * ph) * .055 * anda * (1 - foge), [2 - mole, mole, 1]);
  por('tosado', 'corpo', 0, 0, 0, 0, 0, 0);
  // Parado ele rumina e olha em volta; com fome baixa a cabeça até a relva.
  const masca = p * Math.sin(t * 11) * .035, olha = (1 - anda) * (1 - p) * tique(t, s, 2.6) * .5;
  por('cabeca', 'corpo', 0, .1 - p * .17 + sobe * .3 + (bebe ? .03 : 0), -.38 - p * .15 - (bebe ? .05 : 0), -p * .62 + masca + e.dor * .4 - onda * .1 * foge, olha, onda * -.05 * anda + olha * .25, bebe ? 1.22 : 1);
  por('topete', 'cabeca', 0, 0, 0, 0, 0, 0); por('olhos', 'cabeca', 0, .035, 0, 0, 0, 0, [1, e.dor > .3 ? .25 : piscar(t, s), 1]);
  const tras = -.5 * foge - .25 * ar, mola = Math.sin(VOLTA * (ph * 2 - .15)) * .14 * anda; for (const l of [1, -1]) por(l > 0 ? 'orelhaD' : 'orelhaE', 'cabeca', l * .15, .16, .02, tras + mola + Math.max(0, tique(t, s + l, 1.7, 37) - .55) * .6, 0, -l * (.12 + .35 * p + .3 * foge + folego * .03), bebe ? .8 : 1);
  const apoio = mistura(.56, .4, foge); for (const [l, r] of quatroPatas) { const q = passo(ph + mistura(l > 0 === !r ? 0 : .5, r * .5 + (l > 0 ? 0 : .1), foge), apoio, e.passada * apoio), n = r + '' + l, H = vA.set(l * .185, -.13, r ? .25 : -.2).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, z = mistura((r ? .27 + foge * .04 : -.17 + p * .05 - foge * .03) + q.z, hz + (r ? .07 : -.06), ar), y = mistura(q.y * .06 * anda, hy - .31, ar), vira = q.chao ? 0 : -.4 * Math.sin(q.k * Math.PI) * anda;
    por('t' + n, null, l * .19, y, z, vira - ar * .35, 0, 0); const A = vA.set(0, .08, 0).applyMatrix4(M['t' + n]), dx = hx - A.x, dy = hy - A.y, dz = hz - A.z, L = Math.hypot(dx, dy, dz); por('p' + n, null, A.x, A.y, A.z, Math.atan2(dz, dy), 0, -Math.asin(dx / L), [1, L, 1]); }
  return m.pelado > 0 ? { corpo: 1, topete: 1 } : { tosado: 1 };
}

/* ---------- Galhudo: alto, arisco, galhada com gelo nas pontas ---------- */
const PELO = materia('#6a5da6', 'casca_gelo', { varia: .1 }), PELO_ESC = materia('#4b417f', 'casca_gelo', { varia: .12 }), PELO_CLARO = materia('#e6dac6', 'casca_mar', { varia: .08 }), GALHO = materia('#d9c6a4', 'casca_mar', { varia: .14 }), GELO_VIVO = materia('#8ff0ff', 'gelo', { luz: .5, varia: .4 }), CASCO_BICHO = materia('#2b2540', 'rocha');
const GALHUDO = () => {
  // A anca é clara em volta da cauda, no adulto e no filhote.
  const lombo = (i, k) => i > 4 ? PELO_CLARO : k === 0 || k === 8 ? PELO_ESC : k >= 3 && k <= 5 ? PELO_CLARO : PELO, orelha = haste([[0, 0, 0, .05, .04], [.09, .035, .01, .11, .035], [.2, .05, .04, .085, .03], [.29, .04, .08, 0, 0]], (i, k) => k < 2 ? PELO_ESC : PELO_CLARO, LOSANGO, [0, .3, 1]);
  const gelo = (a, b) => ponta(a, b, .075, .075, GELO_VIVO, [0, 0, 1], .42), galho = (l, e) => haste(l.map(([x, y, z], i) => [x, y, z, e * (1 - i / l.length * .55), e * (1 - i / l.length * .55)]), GALHO, LOSANGO);
  // Os dois lados da galhada crescem diferentes, como em bicho de verdade.
  const galhada = [...galho([[.06, .1, .02], [.13, .26, .07], [.27, .42, .06], [.36, .62, -.02], [.35, .8, -.1]], .062), ...galho([[.13, .25, .07], [.15, .42, -.08], [.13, .54, -.17]], .045), ...galho([[.3, .47, .05], [.46, .56, .08], [.54, .7, .05]], .045), ...gelo([.35, .77, -.09], [.33, 1.0, -.17]), ...gelo([.132, .52, -.16], [.12, .68, -.25]), ...gelo([.53, .67, .055], [.6, .87, .03]),
    ...galho([[-.06, .1, .02], [-.14, .24, .08], [-.29, .37, .08], [-.4, .55, .0], [-.42, .7, -.1]], .062), ...galho([[-.14, .24, .08], [-.17, .4, -.05], [-.16, .5, -.14]], .045), ...galho([[-.4, .53, .01], [-.5, .66, .08]], .04), ...gelo([-.42, .68, -.09], [-.42, .9, -.18]), ...gelo([-.162, .48, -.13], [-.15, .63, -.21]), ...gelo([-.5, .64, .075], [-.57, .81, .11])];
  const pintas = [[.05, .19, -.12], [.13, .15, -.02], [.05, .2, .08], [.14, .15, .2], [.06, .22, .3], [.16, .13, .4]].flatMap(([x, y, z]) => haste([[x, y, z - .035, 0, 0], [x + .004, y + .012, z, .05, .02], [x, y, z + .035, 0, 0]], PELO_CLARO, LOSANGO, [x, .22, 0]));
  return {
    corpo: [...loft('z', [[0, .1, -.5, .16, .24], [0, .04, -.42, .34, .46], [0, .0, -.22, .42, .54], [0, .0, .04, .4, .48], [0, .03, .28, .37, .43], [0, .05, .46, .4, .44], [0, .07, .6, .22, .26]], DORSO, lombo), ...dois(pintas),
      // Gola de pelo claro no peito.
      ...[[0, -.02, -.47, .13], [.1, .04, -.44, .1], [-.1, .04, -.44, .1], [0, .13, -.5, .11]].flatMap(([x, y, z, r]) => ponta([x, y + .08, z], [x * 1.1, y - .13, z - .05], r, .06, PELO_CLARO, [0, 0, 1]))],
    // Base arredondada em volta do encaixe: gira até o chão sem mostrar quina no ombro.
    pescoco: [...haste([[0, -.14, .03, .12, .14], [0, -.08, .03, .215, .25], [0, .03, .01, .225, .27], [0, .15, -.04, .195, .225], [0, .3, -.1, .165, .19], [0, .47, -.16, .145, .165], [0, .52, -.175, .09, .11]], (i, k) => k >= 3 && k <= 5 ? PELO_CLARO : k === 0 || k === 8 ? PELO_ESC : PELO, DORSO, [0, 0, 1])],
    cabeca: [...loft('z', [[0, .02, .13, .13, .14], [0, .03, .03, .22, .23], [0, .02, -.08, .2, .2], [0, -.015, -.22, .13, .13], [0, -.03, -.33, .11, .1], [0, -.03, -.37, .07, .06]], CRANIO, (i, k) => i > 2 ? PELO_CLARO : k === 0 ? PELO_ESC : k === 3 ? PELO_CLARO : PELO), ...bloco(0, .0, -.365, .075, .055, .04, OLHO, OLHO, { b: .012 })], galhada,
    olhos: dois(olhao(.097, .0, -.06, .055, .085, [1, .1, -.45])), orelhaD: orelha, orelhaE: espelha(orelha),
    ombro: loft('y', [[0, .16, .0, .06, .16], [0, .04, -.01, .13, .24], [0, -.16, .0, .12, .15], [0, -.48, .01, .075, .085], [0, -.53, .0, .085, .095]], OITAVO, (i, k) => i > 2 ? PELO_ESC : PELO),
    anca: loft('y', [[0, .16, .0, .07, .22], [0, .03, -.02, .15, .34], [0, -.18, .01, .13, .24], [0, -.47, .03, .08, .1], [0, -.53, .02, .085, .11]], OITAVO, (i, k) => i > 2 ? PELO_ESC : PELO),
    canela: [...loft('y', [[0, .03, .0, .075, .085], [0, -.12, .0, .058, .062], [0, -.36, .0, .056, .06], [0, -.42, -.005, .08, .085]], OITAVO, (i, k) => i > 1 ? PELO_CLARO : PELO_ESC), ...dois(bloco(.024, -.462, -.02, .046, .085, .12, CASCO_BICHO, CASCO_BICHO, { b: .012, topo: .8 }))],
    // Cauda clara com uma risca escura por fora: aparece por trás e de lado, parada ou erguida na fuga.
    cauda: [...haste([[0, .01, -.03, .1, .08], [0, -.06, .085, .17, .075], [0, -.2, .125, .13, .055], [0, -.33, .11, 0, 0]], PELO_CLARO, LOSANGO, [0, .4, 1]), ...haste([[0, .03, .02, .05, .04], [0, -.045, .115, .075, .045], [0, -.17, .15, 0, 0]], PELO_ESC, LOSANGO, [0, .4, 1])],
  };
};
function poseGalhudo(e, m, t, por, M) {
  const anda = suave(.1, 1.2, e.v), foge = suave(3, 4.6, e.v), ph = e.fase, onda = Math.sin(VOLTA * ph), s = e.s, ar = e.ar, p = pastar(t, s, e) * (1 - ar), folego = Math.sin(t * 1.5 + s), bebe = m.filhote > 0;
  por('corpo', null, 0, 1.045 - p * .055 - e.pouso * .08 + (1 - foge) * anda * .02 * Math.cos(VOLTA * ph * 2) + foge * (.07 * Math.cos(VOLTA * ph) - .03) + folego * .006, .06, foge * onda * .13 - p * .2 + ar * trava((m.v?.[1] || 0) * .06, -.35, .35), 0, anda * (1 - foge) * onda * .02);
  // Parado fica de cabeça alta e atento; às vezes desce para farejar.
  const olha = (1 - anda) * (1 - p) * tique(t, s, 3.4) * .75, balanca = Math.sin(VOLTA * ph * 2) * .05 * anda;
  por('pescoco', 'corpo', 0, .14, -.36, -p * 2 - .12 - foge * .3 + balanca - foge * onda * .14 + folego * .015, olha * .45, 0); por('cabeca', 'pescoco', 0, .5, -.17, p * .8 + .1 + foge * .22 - balanca * .6 + e.dor * .4 + p * Math.sin(t * 9) * .03, olha * .6, olha * .12, bebe ? 1.12 : 1);
  por('galhada', 'cabeca', 0, bebe ? .07 : 0, 0, 0, 0, 0, bebe ? .32 : 1); por('olhos', 'cabeca', 0, .045, 0, 0, 0, 0, [1, piscar(t, s), 1]); for (const l of [1, -1]) por(l > 0 ? 'orelhaD' : 'orelhaE', 'cabeca', l * .085, .09, .06, 0, l * (.25 + .5 * foge + Math.max(0, tique(t, s + l, 1.3, 37) - .4) * .9), l * (.28 - .4 * foge));
  por('cauda', 'corpo', 0, .13, .58, foge * 1.9 + Math.sin(t * 3 + s) * .06 + Math.max(0, tique(t, s, .9, 53) - .6) * 1.2, 0, Math.sin(t * 7 + s) * .12 * (1 - anda));
  // Andando são quatro batidas; fugindo, galope.
  const apoio = mistura(.62, .34, foge); for (const [l, r] of quatroPatas) {
    const q = passo(ph + mistura((r ? 0 : .25) + (l > 0 ? .5 : 0), (r ? .55 : 0) + (l > 0 ? 0 : .12), foge), apoio, e.passada * apoio), n = r + '' + l, y = mistura(q.y * mistura(.16, .3, foge) * anda, .34, ar), z = mistura((r ? .5 : -.34) + q.z + (1 - anda) * l * (r ? -.04 : .05) + (r ? 0 : p * (l > 0 ? -.17 : .05)), r ? .8 : -.62, ar); /* pastando, uma pata avança e abre espaço para a cabeça */
    const H = vA.set(l * (r ? .13 : .15), r ? -.02 : -.06, r ? .38 : -.26).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, inclina = dobrar(hy, hz, y, z, .53, .505, r ? -1 : 1)[1];
    // O casco inclina com a canela: sobe o canto que entraria no chão.
    const [a1, a2] = dobrar(hy, hz, y + .085 * Math.abs(Math.sin(inclina)), z, .53, .505, r ? -1 : 1);
    por('u' + n, null, hx, hy, hz, a1, 0, 0); por('c' + n, 'u' + n, 0, -.53, 0, a2 - a1, 0, 0); }
}

/* ---------- Pipoco: bola de penas aos pulinhos ---------- */
const PENA = materia('#ec6a52', 'areia', { varia: .1 }), PENA_ESC = materia('#c4453f', 'areia', { varia: .14 }), PENUGEM = materia('#ffd2b0', 'catre_lencol', { varia: .05 }), BICO = materia('#ffb23a', 'espinho', { varia: .1 }), BICO_ESC = materia('#d98a1e', 'espinho', { varia: .1 });
const PIPOCO = () => {
  const DEZ = Array.from({ length: 10 }, (_, i) => [Math.sin(i * VOLTA / 10) * .5, -Math.cos(i * VOLTA / 10) * .5]), asa = [...haste([[-.01, .05, -.13, .03, .07], [.03, .0, -.02, .05, .2], [.03, -.04, .1, .04, .18], [.012, -.07, .19, .02, .09]], PENA, LOSANGO, [0, 1, 0]), ...[0, 1, 2].flatMap(i => haste([[.034, .0 - i * .05, .02 + i * .01, .035, .06], [.044, -.045 - i * .045, .14 - i * .02, .028, .075], [.02, -.08 - i * .04, .25 - i * .045, 0, 0]], PENA_ESC, LOSANGO, [0, 1, 0]))];
  return {
    corpo: [...loft('y', [[0, -.22, .0, .18, .2], [0, -.17, .0, .34, .38], [0, -.05, .0, .45, .5], [0, .08, -.01, .44, .47], [0, .18, -.02, .33, .35], [0, .24, -.02, .16, .17]], DEZ, (i, k) => (k < 2 || k > 7) && i < 3 ? PENUGEM : i === 5 ? PENA_ESC : PENA),
      // Peito em camadas e bochechas claras.
      ...[-.09, 0, .09].flatMap((x, i) => ponta([x, .0 - (i % 2) * .03, -.225 + Math.abs(x) * .3], [x * .9, -.1 - (i % 2) * .03, -.215 + Math.abs(x) * .3], .085, .03, PENUGEM, [0, 0, 1])),
      ...loft('z', [[0, .055, -.2, .13, .1], [0, .05, -.27, .095, .07], [0, .035, -.345, .02, .02]], LOSANGO, (i, k) => k === 1 || k === 2 ? BICO_ESC : BICO),
      // Crista de três penas.
      ...[[0, .27, .1], [.045, .22, .13], [-.045, .2, .14]].flatMap(([x, h, z], i) => haste([[x * .5, .2, -.03, .03, .02], [x, .2 + h * .55, .0 + z * .3, .07, .022], [x * 1.3, .2 + h, z, 0, 0]], (a, k) => k % 2 ? BICO : BICO_ESC, LOSANGO, [0, .3, 1]))],
    olhos: dois(olhao(.135, 0, -.175, .075, .095, [.75, .1, -1])), asaD: asa, asaE: espelha(asa),
    cauda: [-.4, 0, .4].flatMap(a => haste([[Math.sin(a) * .01, 0, 0, .05, .025], [Math.sin(a) * .1, .035, Math.cos(a) * .11, .085, .02], [Math.sin(a) * .17, .08, Math.cos(a) * .19, 0, 0]], a ? PENA_ESC : BICO, LOSANGO, [0, 1, 0])),
    perna: [...loft('y', [[0, .2, .0, .05, .05], [0, .1, .012, .036, .036], [0, .02, .0, .045, .045]], OITAVO, BICO_ESC), ...[-.5, 0, .5].flatMap(a => haste([[0, .02, 0, .035, .03], [-Math.sin(a) * .06, .014, -Math.cos(a) * .06, .032, .026], [-Math.sin(a) * .1, .004, -Math.cos(a) * .1, 0, 0]], BICO, LOSANGO, [0, 1, 0])), ...ponta([0, .02, .01], [0, .004, .06], .03, .028, BICO, [0, 1, 0])],
  };
};
function posePipoco(e, m, t, por, M) {
  const s = e.s, ar = e.ar, vy = m.v?.[1] || 0, quieto = (1 - ar) * (1 - e.pouso), p = pastar(t * 1.8, s, e) * quieto, bica = p * Math.max(0, Math.sin(t * 13)) * .5, folego = Math.sin(t * 3.4 + s), amassa = e.pouso * .2 - ar * trava(vy * .03, -.1, .12);
  // O corpo redondo é a cabeça também: inclina de um lado para o outro em estalos, como passarinho.
  por('corpo', null, 0, .37 - e.pouso * .08 + ar * .02 - p * .03, 0, -p * .55 - bica + ar * trava(vy * .09, -.35, .35) + e.dor * .4, quieto * (1 - p) * tique(t, s, .85) * .6, quieto * (1 - p) * tique(t, s, 1.15, 31) * .28, [1 + amassa * .5, 1 - amassa + folego * .012, 1 + amassa * .5]);
  por('olhos', 'corpo', 0, .1, 0, 0, 0, 0, [1, piscar(t * 1.4, s), 1]); const bate = ar * (.55 + Math.sin(t * 34) * .75) + quieto * Math.max(0, tique(t, s, 1.9, 43) - .7) * 1.6; for (const l of [1, -1]) por(l > 0 ? 'asaD' : 'asaE', 'corpo', l * .215, .04, -.03, 0, l * bate * -.2, l * (bate + .06));
  por('cauda', 'corpo', 0, -.02, .21, .25 + ar * trava(-vy * .08, -.5, .5) + quieto * Math.max(0, tique(t, s, .7, 47) - .5) * .8, 0, 0); for (const l of [1, -1]) por(l > 0 ? 'pD' : 'pE', null, l * .085, ar * .045, ar * .05, -ar * .7, l * -.12, 0);
}

/* ---------- peixes ---------- */
// Uma forma por espécie, tirada das medidas do jogo. Todo peixe carrega o brilho leve que o jogo já dava embaixo d'água.
const LENTE = [[0, .5], [.34, .3], [.5, .02], [.36, -.3], [0, -.5], [-.36, -.3], [-.5, .02], [-.34, .3]], escama = (cor, f = 1, o = {}) => ({ cor: cor.map(v => Math.min(1, v * f)), tex: 'areia', esc: 2.6, luz: .16, varia: .14, ...o });
function esculpirPeixe(e) {
  const [lx, ly, lz] = e.t, meio = escama(e.cor), dorso = escama(e.cor, .5), barriga = escama(mescla(e.cor, [1, 1, .95], .55)), nada = escama(e.rabo, 1, { tex: 'espinheiro' }), listra = e.faixa && escama(e.faixa, 1, { tex: null }), olho = (x, y, z, r) => dois([...haste([[x - .014, y, z, r * 1.6, r * 1.6], [x - .002, y, z, r * 1.4, r * 1.4]], { ...ESCLERA, luz: .16 }, OITAVO, [0, 1, 0]), ...haste([[x - .006, y, z, r, r], [x + .003, y, z - .002, r * .8, r * .8]], OLHO, OITAVO, [0, 1, 0])]);
  if (e.chao) { // arraia: um losango que voa rente ao fundo
    const asa = pano(4, 4, (u, v) => { const c = Math.sin(v * Math.PI) ** .8, x = u * lx * .5 * (.35 + .65 * c); return [x, .028 * (1 - u) - u * u * .03, (v - .5) * lz * (1 - u * .72) + u * lz * .08]; }, (i, j) => (i + j) % 3 ? meio : dorso, barriga, .025);
    return { corpo: [...loft('z', [[0, .0, -lz * .52, lx * .08, .03], [0, .02, -lz * .34, lx * .22, .08], [0, .025, -.02, lx * .26, .1], [0, .02, lz * .32, lx * .13, .06], [0, .01, lz * .5, lx * .05, .035]], LENTE, (i, k) => k >= 3 && k <= 4 ? barriga : dorso), ...dois(ponta([lx * .09, .05, -lz * .3], [lx * .1, .1, -lz * .27], .05, .05, dorso)), ...olho(lx * .11, .075, -lz * .3, .025), ...[-.05, .06, .15].flatMap(z => ponta([0, .06, z], [0, .1, z + .04], .025, .05, barriga, [0, 0, 1]))],
      asaD: asa, asaE: espelha(asa), rabo: [...haste([[0, 0, 0, .04, .03], [0, .01, lz * .5, .022, .02], [0, .03, lz * 1.05, 0, 0]], dorso), ...ponta([0, .015, lz * .42], [0, .07, lz * .62], .02, .05, nada, [0, 0, 1])] };
  }
  const gordo = e.espinhos, S = gordo ? [[-.5, .3, .28], [-.4, .72, .66], [-.14, 1, 1], [.16, .94, .92], [.36, .42, .46], [.48, .2, .28]] : [[-.5, .2, .16], [-.41, .62, .5], [-.27, .9, .82], [-.17, 1, .96], [.06, .98, 1], [.15, .9, .92], [.33, .5, .52], [.48, .22, .3]], aneis = S.map(([z, w, h]) => [0, (z + .5) * ly * (gordo ? 0 : -.02), z * lz, w * lx, h * ly]);
  const corpo = [...loft('z', aneis, LENTE, (i, k) => listra && !gordo && (i === 2 || i === 4) ? listra : k === 0 || k === 7 ? dorso : k === 3 || k === 4 ? barriga : meio), ...olho(lx * (gordo ? .36 : .4), ly * .12, -lz * .34, Math.min(.034, ly * .11)),
    // Boca, nadadeira de cima em gomos, de baixo e as do lado.
    ...bloco(0, -ly * .04, -lz * .5, lx * .3, ly * .1, lz * .06, dorso, dorso, { b: .004 }), ...(gordo ? [] : [-.16, -.04, .08, .19].flatMap((z, i) => haste([[0, ly * .38, z * lz, lx * .16, lz * .17], [0, ly * (.66 - i * .06), (z + .06) * lz, lx * .1, lz * .13], [0, ly * (.76 - i * .08), (z + .13) * lz, 0, 0]], i % 2 ? nada : dorso, LOSANGO, [0, 0, 1]))), ...ponta([0, -ly * .4, lz * .12], [0, -ly * .72, lz * .26], lz * .14, lx * .14, nada, [1, 0, 0]),
    ...dois(haste([[lx * .44, -ly * .1, -lz * .14, .012, ly * .12], [lx * .72, -ly * .2, -lz * .0, .01, ly * .2], [lx * .85, -ly * .28, lz * .1, 0, 0]], nada, LOSANGO, [0, 1, 0]))];
  if (gordo) for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r * .9]; if (d[2] < -.72 || Math.hypot(Math.abs(d[0]) - .75, d[1] - .2, d[2] + .62) < .5) continue; /* longe da boca e dos olhos */ corpo.push(...ponta([d[0] * lx * .42, d[1] * ly * .42, d[2] * lz * .36], [d[0] * lx * .74, d[1] * ly * .74, d[2] * lz * .6], .03, .03, { ...PELO_CLARO, luz: .16 })); }
  const leque = ly * (gordo ? .36 : .56); return { corpo, rabo: [...haste([[0, 0, -.01, lx * .2, ly * .16], [0, leque * .4, lz * .15, lx * .12, ly * .2], [0, leque, lz * .32, 0, 0]], nada, LOSANGO, [0, 1, 0]), ...haste([[0, 0, -.01, lx * .2, ly * .16], [0, -leque * .4, lz * .15, lx * .12, ly * .2], [0, -leque * .92, lz * .3, 0, 0]], nada, LOSANGO, [0, 1, 0]), ...ponta([0, 0, .0], [0, 0, lz * .2], ly * .22, lx * .1, dorso, [1, 0, 0])] };
}
const cardume = new Map(); // esculpido na primeira vez que a espécie aparece
function desenharPeixes() {
  for (const f of J.peixes) {
    let F = cardume.get(f.e.nome); if (!F) { const malhas = (f.e.molde || esculpirPeixe)(f.e); cardume.set(f.e.nome, F = prepararModelo({ malhas: () => malhas, juntas: Object.fromEntries(Object.keys(malhas).map(k => [k, k])), max: 60 })); }
    const [, , lz] = f.e.t, r = Math.sin(f.fase), por = F.por; monta(mA, ...f.p, 0, f.yaw, 0, f.tam, f.tam, f.tam);
    if (f.e.pose) f.e.pose(f, por);
    else if (f.e.chao) { const onda = Math.sin(f.fase * .6); por('corpo', null, 0, onda * .02, 0, onda * .04, 0, 0); por('asaD', 'corpo', .06, 0, 0, 0, 0, onda * .38); por('asaE', 'corpo', -.06, 0, 0, 0, 0, onda * -.38); por('rabo', 'corpo', 0, .01, lz * .48, Math.sin(f.fase * .6 - 1) * .1, r * .16, 0); }
    else { por('corpo', null, 0, 0, 0, 0, r * .1, 0); por('rabo', 'corpo', 0, 0, lz * .47, 0, Math.sin(f.fase - .7) * -.45, 0); }
    desenharJuntas(F, mA, luzEm(f.p));
  }
}

/* ---------- aves ---------- */
const bando = []; // uma escultura por cor
function esculpirAve(cor) {
  const c = { cor, tex: 'areia', varia: .1 }, esc = { cor: cor.map(v => v * .5), tex: 'areia', varia: .14 }, claro = { cor: mescla(cor, [1, 1, 1], .5), tex: 'areia', varia: .08 };
  return {
    corpo: [...loft('z', [[0, .1, -.4, .09, .09], [0, .1, -.32, .17, .17], [0, .06, -.2, .14, .15], [0, .0, -.04, .22, .2], [0, .0, .12, .17, .15], [0, .02, .28, .06, .05]], DORSO, (i, k) => k >= 3 && k <= 5 ? claro : k === 0 || k === 8 ? esc : c), ...loft('z', [[0, .095, -.38, .07, .055], [0, .085, -.46, .035, .03], [0, .07, -.52, 0, 0]], LOSANGO, BICO), ...dois(olhao(.075, .125, -.34, .03, .035, [1, .1, -.4])),
      ...[-.32, 0, .32].flatMap(a => haste([[Math.sin(a) * .02, .02, .24, .05, .015], [Math.sin(a) * .13, .02, .24 + Math.cos(a) * .15, .08, .015], [Math.sin(a) * .2, .015, .24 + Math.cos(a) * .27, 0, 0]], a ? esc : c, LOSANGO, [0, 1, 0]))],
    // Asa igual para a frente e para trás: serve aos dois lados, só girando.
    asa: [...haste([[-.02, 0, 0, .22, .045], [.18, .035, 0, .24, .035], [.38, .015, .0, .17, .025], [.6, -.05, 0, 0, 0]], (i, k) => i > 1 ? esc : k < 2 ? c : claro, LOSANGO, [0, 1, 0])],
  };
}
function desenharAve(b, x, y, z, yaw, t, i) {
  const F = bando[b] || (bando[b] = prepararModelo({ malhas: () => esculpirAve(AVES[b]), juntas: { corpo: 'corpo', asaD: 'asa', asaE: 'asa' }, max: 40 })), f = t * 8 + i * 1.9 + b, plana = suave(-.2, .5, Math.sin(t * .5 + i * 1.3 + b * 2)), bate = mistura(Math.sin(f) * .75, .12, plana);
  monta(mA, x, y, z, 0, yaw, 0, 1.4, 1.4, 1.4); F.por('corpo', null, 0, -Math.sin(f) * .03 * (1 - plana), 0, Math.sin(t * .9 + i) * .06, 0, Math.sin(t * .7 + i * 2) * .12); F.por('asaD', 'corpo', .08, .03, -.03, 0, 0, bate); F.por('asaE', 'corpo', -.08, .03, -.03, 0, Math.PI, bate); desenharJuntas(F, mA, [14, 0, 0]);
}

Object.assign(ESCULPIDOS, {
  bolim: { malhas: BOLIM, pose: poseBolim, ritmo: v => 2.4 + v * .75, juntas: { corpo: 'corpo', tosado: 'tosado', cabeca: 'cabeca', topete: 'topete', olhos: 'olhos', orelhaD: 'orelhaD', orelhaE: 'orelhaE', ...Object.fromEntries(quatroPatas.flatMap(([l, r]) => [['p' + r + l, 'perna'], ['t' + r + l, 'pe']])) } },
  galhudo: { malhas: GALHUDO, pose: poseGalhudo, ritmo: v => .75 + v * .3, juntas: { corpo: 'corpo', pescoco: 'pescoco', cabeca: 'cabeca', galhada: 'galhada', olhos: 'olhos', orelhaD: 'orelhaD', orelhaE: 'orelhaE', cauda: 'cauda', ...Object.fromEntries(quatroPatas.flatMap(([l, r]) => [['u' + r + l, r ? 'anca' : 'ombro'], ['c' + r + l, 'canela']])) } },
  pipoco: { malhas: PIPOCO, pose: posePipoco, ritmo: v => 3 + v, juntas: { corpo: 'corpo', olhos: 'olhos', asaD: 'asaD', asaE: 'asaE', cauda: 'cauda', pD: 'perna', pE: 'perna' } },
});
