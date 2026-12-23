/* ---------- voo comum ---------- */
// alvo: velocidade desejada [x, y, z]. Quem voa contorna o chão e a parede em vez de cair ou pular.
function FA_voar(m, dt, alvo, c, { ganho = 3, gira = 5 } = {}) {
  const r = Math.min(1, dt * ganho); for (let i = 0; i < 3; i++) m.v[i] += (alvo[i] - m.v[i]) * r; const h = Math.hypot(m.v[0], m.v[2]); if (h > .3) m.alvoYaw = Math.atan2(-m.v[0], -m.v[2]); m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * gira);
  let bate = false; for (let i = 0; i < 3; i++) if (eixo(m, i, m.v[i] * dt)) { m.v[i] *= -.3; bate = true; } m.chao = false; FA_corpo(m, dt, c.cx, c.cy, c.cz); return bate;
}

/* ---------- Mariposa luminosa: atraída por qualquer luz ---------- */
const FA_ASA = materia('#3fd0c9', 'folha_gelo', { luz: .3, varia: .3, topo: 0 }), FA_ASA_E = materia('#2a6f9c', 'casca_gelo', { luz: .1, varia: .2, topo: 0 }), FA_ASA_L = materia('#c59bff', null, { luz: .75, varia: .15, topo: 0 }), FA_ASA_B = materia('#eafff6', null, { luz: .9, varia: 0, topo: 0 }), FA_PLUMA = materia('#f3ecff', 'catre_lencol', { varia: .06 }), FA_PLUMA_E = materia('#9c8fd0', 'catre_lencol', { varia: .1 });
const FA_MARIPOSA = () => {
  const lamina = (pts, m) => { const t = [], n = pts.length, c = pts.reduce((s, p) => s.map((v, i) => v + p[i] / n), [0, 0, 0]); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], q = typeof m === 'function' ? m(i) : m; t.push({ v: [a, b, c], m: q }, { v: [c, b, a].map(p => [p[0], p[1] - .012, p[2]]), m: q }); } return t; };
  const asaC = [[0, 0, .05], [.05, .0, -.1], [.2, .015, -.27], [.42, .02, -.36], [.56, .01, -.3], [.52, .0, -.12], [.36, .0, .04], [.16, .0, .1]], asaB = [[0, 0, -.02], [.14, .0, -.02], [.32, .0, .06], [.4, -.005, .22], [.3, -.01, .3], [.27, -.01, .46], [.18, -.01, .32], [.04, 0, .16]], miudo = (l, k, y) => { const c = l.reduce((s, p) => s.map((v, i) => v + p[i] / l.length), [0, 0, 0]); return l.map(p => [c[0] + (p[0] - c[0]) * k, y, c[2] + (p[2] - c[2]) * k]); }, disco = (x, z, r, y, m) => lamina(Array.from({ length: 7 }, (_, i) => [x + Math.cos(i * .8976) * r, y, z + Math.sin(i * .8976) * r]), m), doisLados = (f, y) => [...f(y), ...f(-y - .012 + .012)];
  return {
    corpo: [...loft('z', [[0, 0, -.13, .08, .08], [0, .01, -.08, .14, .14], [0, .01, 0, .16, .15], [0, 0, .08, .11, .11], [0, -.01, .2, .09, .09], [0, -.02, .31, .02, .02]], OITAVO, (i, k) => i > 2 && i % 2 ? FA_PLUMA_E : FA_PLUMA), ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * 1.047; return ponta([Math.sin(a) * .06, Math.cos(a) * .06, -.02], [Math.sin(a) * .1, Math.cos(a) * .1, .07], .06, .04, FA_PLUMA, [0, 0, 1]); }), ...dois(olhao(.052, .015, -.125, .05, .06, [.8, .1, -1]))],
    antena: [...haste([[0, 0, 0, .014, .014], [.05, .07, -.08, .012, .012], [.12, .12, -.13, 0, 0]], FA_PLUMA_E), ...[.3, .5, .7, .88].flatMap(k => [1, -1].flatMap(s => haste([[.12 * k, .12 * k + .01, -.15 * k, .012, .012], [.12 * k + s * .035, .12 * k + .03, -.15 * k - .03, 0, 0]], FA_PLUMA)))],
    // Asa com borda escura, miolo aceso e um olho falso em cada uma.
    asaC: [...lamina(asaC, i => i % 2 ? FA_ASA_E : FA_ASA_E), ...doisLados(y => lamina(miudo(asaC, .78, y + .008), FA_ASA), .006), ...doisLados(y => disco(.36, -.17, .075, y + .012, FA_ASA_L), .008), ...doisLados(y => disco(.36, -.17, .035, y + .016, FA_ASA_B), .01)],
    asaB: [...lamina(asaB, FA_ASA_E), ...doisLados(y => lamina(miudo(asaB, .76, y + .008), FA_ASA), .006), ...doisLados(y => disco(.22, .17, .05, y + .012, FA_ASA_L), .008)],
  };
};
function FA_poseMariposa(e, m, t, por) {
  const s = e.s, dt = FA_passou(e, t), pousa = m.d ? seguir(e, 'pousa', m.pousada ? 1 : 0, 4, dt) : 1 /* retrato: asas erguidas */, v = seguir(e, 'ritmoV', Math.hypot(...(m.v || [0, 0, 0])), 3, dt), sobe = seguir(e, 'sobe', trava((m.v?.[1] || 0) * .12, -.4, .4), 5, dt);
  // A batida é somada quadro a quadro. Multiplicar o relógio do jogo pela velocidade fazia a asa saltar a cada mudança dela.
  const f = (e.batida = (e.batida || 0) + dt * (7 + Math.min(2.5, v))) + s * 3, bate = mistura(Math.sin(f) * .85 + .25, 1.12 + Math.sin(t * 1.3 + s) * .18, pousa);
  // A asa de trás acompanha a da frente sempre por baixo, com folga: atrasa na subida e nunca a atravessa.
  const tras = bate - mistura(.2 + Math.cos(f) * .1, .12 + Math.sin(t * 1.3 + s) * .03, pousa);
  por('corpo', null, 0, .2 - Math.sin(f) * .035 * (1 - pousa) - pousa * .12, 0, .16 - pousa * .16 + sobe, 0, Math.sin(t * 2.3 + s) * .1 * (1 - pousa));
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) { por('an' + n, 'corpo', l * .025, .04, -.11, Math.sin(t * 3 + s + l) * .1, 0, 0, [l, 1, 1]); por('ac' + n, 'corpo', l * .045, .045, -.02, 0, 0, l * bate, [l, 1, 1]); por('ab' + n, 'corpo', l * .045, .035, .05, 0, 0, l * tras, [l, 1, 1]); }
}
ESCULPIDOS.mariposa = { malhas: FA_MARIPOSA, pose: FA_poseMariposa, ritmo: () => 1, juntas: { corpo: 'corpo', ...FA_juntas([], ''), anD: 'antena', anE: 'antena', acD: 'asaC', acE: 'asaC', abD: 'asaB', abE: 'asaB' } };
// A luz mais atraente por perto: a lanterna de alguém, ou o lado para onde fica mais claro.
function FA_luzPerto(m) {
  const j = J.j; if ((naEsquerda() || mao()?.k === 'lanterna') && Math.hypot(...j.p.map((v, i) => v - m.p[i])) < 13) return [j.p[0], j.p[1] + 1.5, j.p[2]];
  // Sobe a claridade: sonda em volta e segue para o ponto mais aceso, como quem não vê o que brilha, só o brilho.
  const clara = p => { const c = p.map(Math.floor); return SOLIDO[J.m.get(...c)] ? 0 : Math.max(J.m.luz(...c, 1), J.m.luz(...c, 2)); }; let melhor = m.p, forca = clara(m.p); for (let i = 0; i < 16; i++) { const p = m.p.map((v, k) => v + sorte(-5, 5) * (k === 1 ? .6 : 1)), l = clara(p); if (l > forca) { forca = l; melhor = p; } } return forca > 3 ? [...melhor] : null;
}
function FA_iaMariposa(m, dt, c) {
  if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = sorte(.8, 1.6); const l = FA_luzPerto(m); if (l) { m.foco = l; m.esquece = 6; } } if ((m.esquece = (m.esquece || 0) - dt) <= 0) m.foco = null;
  if (m.pousada) { m.pousada -= dt; if (m.pousada <= 0 || m.dor > 0 || c.dist < 1.6) m.pousada = 0; else { m.v = [0, -.5, 0]; eixo(m, 1, -.5 * dt); m.chao = true; FA_corpo(m, dt, c.cx, c.cy, c.cz); return true; } }
  m.giro = (m.giro ?? sorte(6.28)) + dt * (1.1 + Math.sin(m.fase * .7) * .6); const tremor = [Math.sin(m.fase * 2.3) * .7, Math.sin(m.fase * 3.1 + 1) * .9, Math.cos(m.fase * 1.9) * .7]; let q;
  if (m.medo > 3.5) q = [-c.dx, 3, -c.dz].map((v, i) => i === 1 ? 2 : v / (c.dh || 1) * 3); else if (m.foco) { const R = 1.1 + Math.sin(m.fase * .4) * .5, a = [m.foco[0] + Math.cos(m.giro) * R, m.foco[1] + .5 + Math.sin(m.giro * 1.7) * .6, m.foco[2] + Math.sin(m.giro) * R].map((v, i) => v - m.p[i]), n = Math.hypot(...a) || 1; q = a.map(v => v / n * Math.min(2.6, n * 1.8)); } else { let ch = 0; while (ch < 4 && !SOLIDO[J.m.get(c.cx, c.cy - ch, c.cz)]) ch++; q = [Math.cos(m.giro * .5) * 1.1, ch < 2 ? .7 : ch > 3 ? -.5 : 0, Math.sin(m.giro * .5) * 1.1]; }
  FA_voar(m, dt, q.map((v, i) => v + tremor[i]), c, { ganho: 3.5 }); if (Math.random() < dt * 3) part(m.p[0] + sorte(-.2, .2), m.p[1] + .2, m.p[2] + sorte(-.2, .2), [.5, 1.7, 1.5], { v: [0, -.25, 0], g: 0, vida: 1.1, tam: .035, brilho: 1.2 });
  if (!m.foco && !(m.medo > 0) && Math.random() < dt * .08 && SOLIDO[J.m.get(c.cx, c.cy - 1, c.cz)]) m.pousada = sorte(3, 7); return true;
}
FA_criar('mariposa', { n: 'Mariposa luminosa', gruta: true, teto: 5, bando: [1, 2], voa: true, vida: 3, l: .22, h: .4, vel: 2, xp: 1, voz: [2100, 2600], cai: [['felpa', 0, 1]], ia: FA_iaMariposa, nasce: l => l.bio >= 6 ? 0 : FA_naGruta(l.x, l.y, l.z) ? 3 : l.caverna ? .5 : 0, pecas: FA_cores('#3fd0c9', '#c59bff', '#f3ecff') }, 'Dança em volta de qualquer luz. No escuro do fundo, segui-la costuma levar a um cristal ou a uma lanterna.', 'Cavernas, perto do que brilha');

/* ---------- Coruja das neves: gira a cabeça, voa sem som ---------- */
const FA_NEVE = materia('#dbe2f0', 'catre_lencol', { varia: .05, topo: .06 }), FA_NEVE_S = materia('#a3adcb', 'catre_lencol', { varia: .08 }), FA_NEVE_E = materia('#4d5677', 'casca_gelo', { varia: .1 }), FA_OURO = materia('#ffc42e', null, { luz: .22, varia: 0, topo: 0 });
const FA_CORUJA = () => {
  const pena = (a, b, w, m) => ponta(a, b, w, .03, m, [0, 0, 1]), DEZ = FA_DEZ;
  // Asa aberta em dois lances: o braço e a mão com as penas longas.
  const braco = [...haste([[-.02, 0, -.02, .16, .06], [.14, .02, -.03, .22, .055], [.32, .01, -.01, .2, .04], [.38, .0, .0, .14, .03]], (i, k) => k < 2 ? FA_NEVE : FA_NEVE_S, LOSANGO, [0, 1, 0]), ...[.04, .13, .22, .31].flatMap((x, i) => haste([[x, -.005, .04, .09, .02], [x + .01, -.012, .17, .085, .016], [x + .02, -.018, .28, 0, 0]], i % 2 ? FA_NEVE_S : FA_NEVE, LOSANGO, [0, 1, 0]))];
  const mao_ = [...haste([[-.03, 0, -.01, .16, .035], [.12, .0, .0, .15, .03], [.24, .0, .03, .08, .02]], (i, k) => k < 2 ? FA_NEVE : FA_NEVE_S, LOSANGO, [0, 1, 0]), ...[0, 1, 2, 3, 4].flatMap(i => { const a = .15 + i * .3; return haste([[.05 + (4 - i) * .035, 0, .02, .07, .018], [.08 + (4 - i) * .035 + Math.cos(a) * .15, .0, .04 + Math.sin(a) * .15, .075, .014], [.08 + (4 - i) * .035 + Math.cos(a) * .3, .01, .04 + Math.sin(a) * .28, 0, 0]], (q, k) => q ? FA_NEVE_E : FA_NEVE, LOSANGO, [0, 1, 0]); })];
  return {
    corpo: [...loft('y', [[0, -.22, .03, .14, .15], [0, -.17, .02, .28, .29], [0, -.02, .0, .37, .36], [0, .12, .0, .34, .32], [0, .21, .0, .22, .22]], DEZ, (i, k) => k < 2 || k > 7 ? FA_NEVE : k > 3 && k < 6 ? (i % 2 ? FA_NEVE_E : FA_NEVE_S) : i % 2 ? FA_NEVE_S : FA_NEVE), ...[[-.08, .06], [.08, .06], [0, -.01], [-.11, -.07], [.11, -.07], [.0, .13], [-.05, -.13], [.06, -.13]].flatMap(([x, y], i) => ponta([x, y + .03, -.175 + Math.abs(x) * .32], [x, y - .035, -.182 + Math.abs(x) * .32], .045, .016, i % 3 ? FA_NEVE_E : FA_NEVE_S, [0, 0, 1]))],
    // Disco do rosto em duas conchas, olhos de ouro e bico curto.
    cabeca: [...loft('y', [[0, -.08, .02, .2, .2], [0, -.02, .0, .33, .31], [0, .09, .0, .36, .33], [0, .18, .01, .28, .26], [0, .235, .02, .12, .12]], DEZ, (i, k) => k > 2 && k < 7 ? (i % 2 ? FA_NEVE_S : FA_NEVE_E) : i === 3 ? FA_NEVE_S : FA_NEVE), ...dois(haste([[.075, .19, -.115, 0, 0], [.09, .1, -.158, .15, .035], [.055, .0, -.15, 0, 0]], FA_NEVE_S, OITAVO, [0, 0, 1])), ...haste([[0, .075, -.16, .035, .03], [0, .045, -.2, .045, .04], [0, -.005, -.195, 0, 0]], (i, k) => k < 2 ? BICO_ESC : OLHO, LOSANGO, [0, 0, 1]), ...dois(ponta([.09, .19, -.03], [.125, .27, .0], .06, .04, FA_NEVE_E, [0, 0, 1])), ...[[.1, .16, .12], [-.08, .12, .155], [.02, .19, .12]].flatMap(([x, y, z]) => bloco(x, y, z, .04, .03, .03, FA_NEVE_E, FA_NEVE_E, { b: .008 }))],
    olhos: dois([...haste([[.082, 0, .012, .1, .1], [.083, 0, -.008, .092, .092]], FA_OURO, OITAVO, [0, 1, 0]), ...haste([[.081, 0, -.004, .05, .056], [.08, 0, -.014, .046, .052]], OLHO, OITAVO, [0, 1, 0]), ...bloco(.092, .02, -.016, .018, .018, .006, LUZ_OLHO, LUZ_OLHO, { b: .002 })]),
    asaF: [...haste([[-.005, .13, -.02, .05, .16], [.03, .0, .0, .06, .25], [.015, -.15, .06, .045, .2], [-.03, -.31, .14, 0, 0]], (i, k) => i > 1 ? FA_NEVE_E : k === 0 || k === 3 ? FA_NEVE : FA_NEVE_S, LOSANGO, [0, .0, 1]), ...[[.05, .05, -.03], [.055, -.03, .03], [.05, -.09, .0]].flatMap(([x, y, z]) => bloco(x, y, z, .015, .035, .05, FA_NEVE_E, FA_NEVE_E, { b: .005 }))], asaA: braco, asaM: mao_,
    cauda: [-.3, 0, .3].flatMap(a => haste([[Math.sin(a) * .03, 0, 0, .08, .025], [Math.sin(a) * .1, -.05, .11, .1, .02], [Math.sin(a) * .15, -.1, .22, .04, .012]], a ? FA_NEVE_S : FA_NEVE_E, LOSANGO, [0, 1, 0])),
    perna: [...loft('y', [[0, .16, .0, .09, .09], [0, .07, .0, .1, .1], [0, .03, .0, .07, .07]], OITAVO, FA_NEVE), ...[-.5, 0, .5].flatMap(a => haste([[0, .03, 0, .035, .03], [-Math.sin(a) * .05, .02, -Math.cos(a) * .055, .034, .03], [-Math.sin(a) * .085, .002, -Math.cos(a) * .095, 0, 0]], (i, k) => i ? OLHO : FA_NEVE_S, LOSANGO, [0, 1, 0]))],
  };
};
function FA_poseCoruja(e, m, t, por) {
  const dt = FA_passou(e, t), voa = seguir(e, 'voa', m.voando ? 1 : 0, 7, dt), s = e.s, vy = m.v?.[1] || 0, noite = m.alerta ?? 1, folego = Math.sin(t * 1.4 + s), plana = suave(-.3, .4, Math.sin(t * .8 + s)) * (vy < .6 ? 1 : 0), f = t * 7.5 + s, bate = mistura(Math.sin(f) * .7, .1, plana), quieto = 1 - voa;
  // Pousada fica em pé; voando o corpo deita para a frente e a cabeça continua olhando adiante.
  por('corpo', null, 0, .36 - Math.sin(f) * .03 * voa * (1 - plana) - e.pouso * .05 + voa * .04, 0, -voa * (1.15 - trava(vy * .12, -.4, .4)) + e.dor * .3, 0, voa * trava((m.curva || 0) * .3, -.5, .5), [1 + folego * .012 * quieto, 1, 1 + folego * .012 * quieto]);
  const vira = seguir(e, 'vira', m.olhar || 0, 9, dt), solto = tique(t, s, noite ? 1.7 : 4.5) * (noite ? 1.5 : .5) * (m.olhar ? 0 : 1); por('cabeca', 'corpo', 0, .235, -.0, voa * .95 + (m.sono ? -.28 : 0) * quieto, (vira + solto) * quieto, tique(t, s, 2.6, 31) * .35 * quieto); por('olhos', 'cabeca', 0, .1, -.168, 0, 0, 0, [1, m.sono ? .16 : piscar(t * .8, s), 1]);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) { por('af' + n, 'corpo', l * .175, .03, .02, 0, 0, l * (.05 + e.pouso * .5 + e.dor * .6), [l, 1, 1]); por('aa' + n, 'corpo', l * .15, .1, .03, FA_ANG * voa, 0, l * bate, [l, 1, 1]); por('am' + n, 'aa' + n, .36, 0, 0, 0, 0, bate * .7 - .08, 1); por('pe' + n, voa > .5 ? 'corpo' : null, l * .08, voa > .5 ? -.26 : 0, voa > .5 ? -.07 : -.02, voa > .5 ? .7 : 0, l * -.12, 0); }
  por('cauda', 'corpo', 0, -.16, .13, .25 + voa * 1.1 + trava(-vy * .08, -.3, .3) * voa, 0, 0, 1 + voa * .25); return voa > .4 ? { afD: 1, afE: 1 } : { aaD: 1, aaE: 1, amD: 1, amE: 1 };
}
ESCULPIDOS.coruja = { malhas: FA_CORUJA, pose: FA_poseCoruja, ritmo: () => 1, juntas: { corpo: 'corpo', cabeca: 'cabeca', olhos: 'olhos', afD: 'asaF', afE: 'asaF', aaD: 'asaA', aaE: 'asaA', amD: 'asaM', amE: 'asaM', cauda: 'cauda', peD: 'perna', peE: 'perna' } };
// Um pouso em volta: pedra, pico de gelo ou neve, seco e livre. A árvore do Véu não serve: o caule acaba dentro da copa e a coruja sumiria nela.
function FA_pouso(m, longe = 16) { let melhor = null; for (let i = 0; i < 9; i++) { const a = sorte(6.28), d = sorte(6, longe), x = Math.floor(m.p[0] + Math.cos(a) * d), z = Math.floor(m.p[2] + Math.sin(a) * d); if (!J.m.chunk(x >> 4, z >> 4)) continue; let y = Math.min(Nucleo.H - 3, Math.floor(m.p[1]) + 14); while (y > 3 && !SOLIDO[J.m.get(x, y - 1, z)] && !NIVEL[J.m.get(x, y - 1, z)]) y--; if (NIVEL[J.m.get(x, y - 1, z)] || blocos[J.m.get(x, y - 1, z)].tronco || !livreEm([x + .5, y + .02, z + .5], .3, .8)) continue; const w = y + sorte(4); if (!melhor || w > melhor.w) melhor = { w, p: [x + .5, y + .02, z + .5] }; } return melhor?.p; }
function FA_iaCoruja(m, dt, c) {
  const noite = R.noite > .4, j = J.j; m.alerta = noite ? 1 : 0; m.sono = !noite && !m.voando && c.dist > 9; m.prazo = (m.prazo ?? sorte(3, 10)) - dt * (noite ? 1 : .22);
  if (m.voando) {
    const [x, y, z] = m.alvoP, dx = x - m.p[0], dz = z - m.p[2], dy = y - m.p[1], n = Math.hypot(dx, dz), v = n > 3.5 ? 5 : Math.max(.8, n * 1.5), sobe = trava((y + (n > 5 ? 2.5 : n > .6 ? .9 : 0) - m.p[1]) * 2, -2.6, 3); m.tempoV = (m.tempoV || 0) + dt; m.curva = voltas(Math.atan2(-dx, -dz) - m.yaw);
    if (FA_voar(m, dt, [dx / (n || 1) * v, sobe, dz / (n || 1) * v], c, { ganho: n < 3.5 ? 7 : 2.6, gira: 4 })) m.v[1] = Math.max(m.v[1], 2.4); if (n < .45 && Math.abs(dy) < .45) { m.voando = false; m.p = [x, y, z]; m.v = [0, 0, 0]; m.prazo = sorte(9, 18); } else if (m.tempoV > 9) { m.tempoV = 0; const q = FA_pouso(m); if (q) m.alvoP = q; } return true;
  }
  const susta = m.dor > 0 || c.dist < (j.agacha ? 1.6 : Math.hypot(j.v[0], j.v[2]) > 5 ? 6 : 3.6) || c.nada; if (susta || m.prazo <= 0) { const q = FA_pouso(m, susta ? 24 : 16); m.prazo = sorte(4, 9); if (q) { m.alvoP = q; m.voando = true; m.tempoV = 0; m.v[1] = 3.4; m.chao = false; return true; } }
  // Só a cabeça acompanha quem passa, até quase olhar para trás.
  m.olhar = c.dist < 14 ? trava(voltas(Math.atan2(-c.dx, -c.dz) - m.yaw), -2.7, 2.7) : 0; if (noite && c.dist < 26 && Math.random() < dt * .07) { Som.tom(390, 350, .28, .07 * (1 - c.dist / 30), 'sine'); Som.tom(350, 300, .5, .08 * (1 - c.dist / 30), 'sine', .42); }
  m.alvoYaw = m.yaw; FA_mover(m, dt, 0, c); return true;
}
FA_criar('coruja', { n: 'Coruja das neves', voa: true, teto: 4, bando: [1, 1], vida: 6, l: .24, h: .74, vel: 4, xp: 2, voz: [390, 320], cai: [['felpa', 1, 2]], ia: FA_iaCoruja, pecas: FA_cores('#dbe2f0', '#a3adcb', '#4d5677') }, 'A cabeça gira quase uma volta inteira e o voo não faz som nenhum. De dia cochila; à noite não para.', 'Geada e Picos, mais ativa à noite');
