/* ---------- Cipó vivo: a árvore que respira ---------- */
// Fechado, é um pé de árvore rubra um pouco baixo demais. Quem repara vê a copa respirar, um rasgo que abre e fecha e folhas caindo sem vento.
// Folha e casca são as do Chorão que existir no jogo: a camuflagem acompanha o bosque.
const FA_TEXF = 'av_rosa' in Nucleo.T ? 'av_rosa' : 'folha_rubra', FA_TEXF2 = 'av_rosa2' in Nucleo.T ? 'av_rosa2' : 'folha_rubra', FA_TEXC = 'av_casca_rubra' in Nucleo.T ? 'av_casca_rubra' : 'casca_rubra';
const FA_CASCA_R = materia('#6f3a49', FA_TEXC, { varia: .1 }), FA_CASCA_RE = materia('#4a2433', FA_TEXC, { varia: .1 }), FA_FOLHA_R = { cor: null, tex: FA_TEXF, varia: .12, topo: .1 }, FA_FOLHA_RE = { cor: null, tex: FA_TEXF2, varia: .12, topo: .1 }, FA_POLPA = materia('#d8416a', 'catre_lencol', { luz: .06, varia: .12 }), FA_POLPA_E = materia('#7a1f42', 'catre_lencol', { varia: .12 }), FA_GULA = materia('#ffcf4a', null, { luz: 1, varia: .1, topo: 0 }), FA_DENTE = materia('#f4e6cf', 'casca_mar', { varia: .08 }), FA_LIANA = materia('#8a4a4f', 'casca_rubra', { varia: .12 }), FA_LIANA_C = materia('#c9606a', 'casca_rubra', { varia: .12 });
const FA_CIPO_N = 6, FA_CIPO_V = 3;
const FA_CIPO = () => {
  FA_FOLHA_R.cor = corMedia[Nucleo.T[FA_TEXF]]; FA_FOLHA_RE.cor = FA_TEXF === FA_TEXF2 ? FA_FOLHA_R.cor.map(v => v * .7) : corMedia[Nucleo.T[FA_TEXF2]]; // a mesma cor das folhas do bosque
  const raiz = (a, l) => haste([[Math.sin(a) * .08, .16, Math.cos(a) * .08, .13, .13], [Math.sin(a) * .22, .07, Math.cos(a) * .22, .11, .1], [Math.sin(a + .2) * l, .015, Math.cos(a + .2) * l, .05, .05], [Math.sin(a + .35) * (l + .14), -.03, Math.cos(a + .35) * (l + .14), 0, 0]], FA_CASCA_R, OITAVO, [0, 1, 0]);
  const folhas = (x, y, z, r, m) => { const c = r / 2; return bloco(x, y, z, r, r * .92, r, m, m, { b: r * .16 }); };
  return {
    raizes: [0, 1.25, 2.6, 3.7, 5.05].flatMap((a, i) => raiz(a, .34 + (i % 2) * .1)),
    tronco: [...loft('y', [[0, 0, 0, .3, .3], [0, .1, 0, .24, .24], [0, .42, 0, .22, .22]], OITAVO, (i, k) => k % 3 ? FA_CASCA_R : FA_CASCA_RE)], tronco2: [...loft('y', [[0, -.03, 0, .22, .22], [0, .22, 0, .2, .2], [0, .44, 0, .24, .24]], OITAVO, (i, k) => k % 3 ? FA_CASCA_R : FA_CASCA_RE), ...bloco(.1, .15, .04, .07, .09, .07, FA_CASCA_RE, FA_CASCA_R, { b: .02 })],
    // Garganta: aparece quando a copa abre.
    boca: [...loft('y', [[0, -.02, 0, .24, .24], [0, .1, 0, .44, .44], [0, .22, 0, .52, .52], [0, .24, 0, .4, .4], [0, .1, 0, .2, .2]], FA_DEZ, (i, k) => i < 2 ? FA_CASCA_RE : i === 2 ? FA_POLPA : FA_POLPA_E), ...haste([[0, .05, 0, 0, 0], [0, .13, 0, .17, .17], [0, .21, 0, 0, 0]], FA_GULA, HEX6, [0, 0, 1]), ...Array.from({ length: 10 }, (_, i) => { const a = i * .628, r = .22; return ponta([Math.sin(a) * r, .2, Math.cos(a) * r], [Math.sin(a) * (r - .13), .33 + (i % 2) * .05, Math.cos(a) * (r - .13)], .06, .05, FA_DENTE, [Math.cos(a), 0, -Math.sin(a)]); }).flat()],
    // Pétala: por fora é folhagem do bosque; por dentro, polpa com veios.
    petala: [...haste([[0, 0, .0, .16, .06], [0, .16, -.16, .4, .07], [0, .42, -.24, .46, .07], [0, .66, -.14, .28, .05], [0, .8, -.02, 0, 0]], (i, k) => k === 0 || k === 3 ? FA_POLPA : FA_CASCA_RE, LOSANGO, [0, .4, 1]), ...folhas(0, .2, -.27, .36, FA_FOLHA_RE), ...folhas(.12, .42, -.33, .36, FA_FOLHA_R), ...folhas(-.13, .45, -.3, .34, FA_FOLHA_RE), ...folhas(.0, .66, -.22, .38, FA_FOLHA_R)],
    olho: haste([[0, .14, 0, 0, 0], [0, 0, -.012, .1, .05], [0, -.14, 0, 0, 0]], FA_GULA), gomo: [...loft('z', [[0, 0, .03, .09, .09], [0, 0, -.1, .13, .13], [0, 0, -.42, .11, .11], [0, 0, -.53, .08, .08]], OITAVO, (i, k) => k % 4 ? FA_LIANA : FA_LIANA_C), ...ponta([.03, .05, -.22], [.09, .13, -.28], .05, .04, FA_DENTE), ...ponta([-.04, -.03, -.38], [-.1, -.1, -.44], .05, .04, FA_DENTE)],
    garra: [...loft('z', [[0, 0, .04, .08, .08], [0, 0, -.06, .16, .14], [0, 0, -.18, .12, .1]], OITAVO, FA_LIANA_C), ...[-1, 0, 1].flatMap(q => haste([[q * .04, 0, -.14, .06, .05], [q * .1, .03, -.27, .045, .04], [q * .07, -.02, -.4, 0, 0]], (i, k) => i ? FA_DENTE : FA_LIANA, LOSANGO, [0, 1, 0]))],
  };
};
// Curva de cada cipó: enrolado no tronco quando fechado, solto em arco quando desperto.
function FA_cipoCurva(w, k, i, t, s, arma, bate, alcance) {
  const u = i / FA_CIPO_N, a = w * 2.094 + u * 5.2 + .4, r = .15 + (1 - u) * .03, y0 = .12 + u * .92, lado = (w - 1), b = w * 2.094 + .5, onda = Math.sin(t * 2.1 + s + w * 2 - u * 3) * .16 * u;
  let x = Math.sin(b) * (.1 + u * (.95 + .2 * Math.sin(t * .8 + w))) + onda, y = 1.0 + Math.sin(u * 2.5 + .2) * (.85 + .1 * Math.sin(t * 1.3 + w)) - u * .75, z = Math.cos(b) * (.1 + u * .95) + onda * .5; // desperto
  if (w < 2) { const l = w ? 1 : -1, ax = l * (.16 + u * .5 * (1 - u * .4)), ay = 1.0 + u * 1.75 - u * u * .3, az = .1 + Math.sin(u * 2.4) * .75; x = mistura(x, ax, arma); y = mistura(y, ay, arma); z = mistura(z, az, arma); const bx = l * (.16 - u * .02) + Math.sin(u * 3.1) * .14 * l, by = 1.05 + Math.sin(u * 3) * .55 - u * .35, bz = -u * alcance; x = mistura(x, bx, bate); y = mistura(y, by, bate); z = mistura(z, bz, bate); }
  return [mistura(Math.sin(a) * r, x, k), mistura(y0, y, k), mistura(Math.cos(a) * r, z, k)];
}
function FA_poseCipo(e, m, t, por, M) {
  const dt = FA_passou(e, t), desperto = m.desperto ?? 1, k = FA_mola(e, 'abre', desperto ? 1 : 0, dt, desperto ? 210 : 70, desperto ? 15 : 17), q = trava(k), s = e.s, g = m.golpe, T = m.golpeT || 0, G = m.d?.golpes || {}, de = n => g === n ? [suave(0, G[n].arma * .7, T) * (1 - suave(G[n].arma - .05, G[n].arma + .04, T)), suave(G[n].arma - .06, G[n].arma + .04, T) * (1 - suave(G[n].arma + .22, G[n].arma + G[n].volta, T))] : [0, 0], [ac, bc] = de('chicote'), [ab, bb] = de('bocada'), alcance = trava(m.longe || 3.2, 1.4, 4.4);
  // O respiro da copa nunca para: é o primeiro sinal.
  const respira = Math.sin(t * 1.5 + s), espia = (1 - q) * suave(.8, .92, Math.sin(t * .55 + s * 2)) * (m.perto ? 1.2 : 1), balanco = Math.sin(t * 1.1 + s) * .06 * q, incl = ac * .16 - bc * .3 + ab * .22 - bb * .62 + e.dor * .3 * Math.sin(t * 40);
  por('raizes', null, 0, 0, 0, 0, 0, 0, [1, 1 + q * .25, 1]); por('tronco', null, 0, 0, 0, incl * .35, 0, balanco, 1); por('tronco2', 'tronco', 0, .42, 0, incl * .45 - q * (.3 - ac * .2), 0, balanco * 1.4 + (1 - q) * respira * .008); por('boca', 'tronco2', 0, .43, 0, incl * .5 - q * (.42 - ac * .3), 0, balanco, [1 + bb * .1, Math.max(.05, .55 + q * .45 + ab * .25), 1 + bb * .1]);
  for (let i = 0; i < 6; i++) { const a = i * 1.0472 + .3, solta = q * (.95 + ab * .35 - bb * 1.05 + Math.sin(t * 1.9 + i * 1.3 + s) * .06) + (1 - q) * (respira * .035 + espia * (i === 0 ? .08 : .02)); por('p' + i, 'boca', Math.sin(a) * -.1, .02, Math.cos(a) * -.1, -solta * 1.15 + .16 * (1 - q), a, 0, [1, 1 / Math.max(.3, .55 + q * .45 + ab * .25) * (1 - .06 * (1 - q)), 1]); }
  por('olho', 'tronco2', 0, .2, -.115, 0, 0, 0, [Math.max(.001, espia * 1.1 + q * .001), Math.max(.001, espia), 1]);
  // A base de cada cipó segue o alto do tronco quando ele se curva.
  const A = vA.set(0, .4, 0).applyMatrix4(M.tronco2), ax = A.x, ay = A.y - 1.1, az = A.z, ponto = (w, i) => { const c = FA_cipoCurva(w, q, i, t, s, ac, bc, alcance), f = q * (1 - i / FA_CIPO_N); return [c[0] + ax * f, c[1] + ay * f, c[2] + az * f]; };
  for (let w = 0; w < FA_CIPO_V; w++) { let P = ponto(w, 0); for (let i = 1; i <= FA_CIPO_N; i++) { const N = ponto(w, i), d = N.map((v, n) => v - P[n]), L = Math.hypot(...d) || .01, ry = Math.atan2(-d[0], -d[2]), rx = Math.atan2(d[1], Math.hypot(d[0], d[2])), gr = mistura(.7, 1.05 - i * .07, q); por('g' + w + i, null, ...P, rx, ry, 0, [gr, gr, L / .5]); if (i === FA_CIPO_N) por('m' + w, null, ...N, rx - .1, ry, 0, Math.max(.001, q * (1 + (w < 2 ? ac * .3 : 0)))); P = N; } }
  return q < .06 ? { boca: 1 } : { olho: 1 };
}
ESCULPIDOS.cipo = { malhas: FA_CIPO, pose: FA_poseCipo, ritmo: () => 1, juntas: { raizes: 'raizes', tronco: 'tronco', tronco2: 'tronco2', boca: 'boca', olho: 'olho', ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['p' + i, 'petala'])), ...Object.fromEntries([0, 1, 2].flatMap(w => [['m' + w, 'garra'], ...Array.from({ length: FA_CIPO_N }, (_, i) => ['g' + w + (i + 1), 'gomo'])])) } };
// Preso pela raiz. Espera alguém chegar perto, desperta com um estalo, chicoteia e puxa. Quem se afasta escapa: ele se fecha outra vez.
function FA_iaCipo(m, dt, c) {
  if (m.raiz === undefined) { m.raiz = [m.p[0], m.p[2]]; m.desperto = 0; } const j = J.j, livre = J.criativo || J.estado === 'morto'; m.oculto = !m.desperto; m.perto = c.dist < 11; m.alvoYaw = m.yaw;
  if (!m.desperto) {
    if (m.perto) { if ((m.estala = (m.estala ?? 1) - dt) <= 0) { m.estala = sorte(3.5, 6.5); Som.chiado(420, .16, .09 * (1 - c.dist / 14), 7); Som.tom(120, 70, .3, .07 * (1 - c.dist / 14), 'triangle', .1); for (let i = 0; i < 4; i++) part(m.p[0] + sorte(-.5, .5), m.p[1] + 1.6, m.p[2] + sorte(-.5, .5), corMedia[Nucleo.T[FA_TEXF]], { v: [sorte(-.4, .4), -.2, sorte(-.4, .4)], g: 1.2, vida: 1.8, tam: .1 }); } }
    m.vida = Math.min(m.d.vida, m.vida + dt); if (m.dor > 0 || m.bravo || !livre && c.dist < (j.agacha ? 2 : 3.6)) { m.desperto = 1; m.bravo = false; m.espera = .75; FA_olhar(m, c.dx, c.dz); Som.tom(90, 260, .35, .3, 'sawtooth'); Som.chiado(900, .4, .4, 2); for (let i = 0; i < 16; i++) part(m.p[0] + sorte(-.6, .6), m.p[1] + sorte(1, 2.1), m.p[2] + sorte(-.6, .6), corMedia[Nucleo.T[FA_TEXF]], { v: [sorte(-2, 2), sorte(.5, 3), sorte(-2, 2)], g: 5, vida: 1.2, tam: .12 }); }
  } else {
    FA_olhar(m, c.dx, c.dz); m.longe = m.acertou && m.golpe ? m.longe : c.dh; m.sai = c.dist > 7 || livre ? (m.sai || 0) + dt : 0; if (m.golpe) FA_golpear(m, dt, c); else if (m.sai > 3.5) { m.desperto = 0; m.sai = 0; m.yaw = m.alvoYaw; Som.chiado(500, .5, .2, 3); } else if (!livre && m.espera <= 0 && Math.abs(c.dy) < 2.6) { if (c.dh < 1.9) FA_armar(m, 'bocada'); else if (c.dh < 4.6) FA_armar(m, 'chicote'); }
  }
  FA_mover(m, dt, 0, c, { gira: m.golpe && m.acertou ? 0 : 4 }); m.p[0] = m.raiz[0]; m.p[2] = m.raiz[1]; m.v[0] = m.v[2] = 0; return true; // raiz não sai do lugar
}
FA_criar('cipo', { n: 'Cipó vivo', um: 'um Cipó vivo', mau: true, aguentaSol: true, teto: 3, vida: 24, l: .32, h: 1.95, vel: 0, dano: 4, xp: 11, voz: [110, 70], cai: [['corda', 1, 3], ['graveto', 0, 2], ['semente', 0, 2]], ia: FA_iaCipo, pecas: FA_cores('#8a4a4f', '#e2607a', '#6f3a49'),
  golpes: { chicote: { arma: .7, volta: .8, alcance: 4.5, dano: 4, empurra: -7, pausa: .9, cone: .75, alto: 2.4, som: [240, 620, .45, .16, 'sawtooth'], solta: () => Som.sopro(700, 3600, .18, .4) }, bocada: { arma: .55, volta: .7, alcance: 2.1, dano: 5, empurra: 8, pausa: .8, cone: .5, som: [90, 160, .4, .24, 'sawtooth'] } } },
  'Parece uma árvore rubra nova. Mas a copa respira, caem folhas sem vento e há um rasgo que pisca no tronco. Fica preso pela raiz.', 'Bosque rubro, entre as árvores');
