/* ====================== FRAGMENTO VIVO ====================== */
// Um pedaço do Véu rachado ao meio e costurado à força. Anda devagar e esmaga com os dois punhos.
// Quanto mais apanha, mais a rachadura abre; vencido, as costuras cedem e cada metade segue sozinha, aos pulos. Só uma vez, e a recompensa é a do inteiro.
const IN_META = { vida: 7, l: .3, h: .8, vel: 2.7, dano: 2, escala: .74 };
const IN_CISMA = () => {
  const MEIO = [[0, -.5], [.28, -.48], [.5, -.2], [.5, .2], [.28, .48], [0, .5]]; // meia volta: o lado reto é a rachadura
  const meta = (olho_, cristais) => ({
    corpo: [...loft('y', [[.0, .0, .02, .72, .56], [.0, .14, .01, 1.06, .8], [.0, .46, 0, 1.28, .94], [.0, .78, .02, 1.12, .82], [.0, 1.0, .05, .56, .46]], MEIO, (i, k) => k === 5 ? (i % 2 ? IN_CR_C : IN_CR) : i === 0 ? RACHADO : (i + k) % 3 ? BASALTO : LASCADO),
      // Dentes da rachadura: a borda não é lisa.
      ...[[.18, -.38, .1], [.4, -.45, .13], [.66, -.42, .1], [.3, .43, .12], [.62, .4, .12]].flatMap(([y, z, h]) => ponta([.05, y, z], [-.0 + .03, y + h, z * 1.1], .09, .09, LASCADO, [1, 0, 0])),
      ...haste([[.16, .8, -.3, 0, 0], [.22, .67, -.45, olho_ * 1.6, .06], [.24, .5, -.47, olho_ * 1.1, .06], [.22, .4, -.42, 0, 0]], OCO), ...haste([[.17, .75, -.37, 0, 0], [.22, .645, -.49, olho_, .05], [.23, .5, -.5, 0, 0]], IN_NEON),
      // Placa de osso por cima do olho e meia boca quebrada.
      ...haste([[.03, .86, -.32, .08, .06], [.2, .87, -.42, .14, .08], [.38, .78, -.36, .1, .07], [.47, .66, -.26, 0, 0]], (i, k) => k % 2 ? OSSO_VELHO : OSSO, LOSANGO, [0, 0, 1]), ...[[.06, .3], [.16, .28], [.26, .31]].flatMap(([x, y]) => ponta([x, y, -.43], [x + .01, y - .12, -.47], .07, .06, OSSO, [0, 0, 1])), ...haste([[.0, .31, -.44, .06, .05], [.16, .3, -.47, .06, .05], [.34, .35, -.4, 0, 0]], OCO, LOSANGO, [0, 0, 1]),
      ...cristais.flatMap(([x, y, z, X, Y, Z, w]) => ponta([x, y, z], [X, Y, Z], w, w * .9, IN_CR, [0, 0, 1], .35))],
    braco: [...haste([[0, .06, 0, .18, .18], [.05, -.12, 0, .25, .25], [.08, -.34, -.03, .2, .2]], (i, k) => k % 2 ? LASCADO : RACHADO, OITAVO)],
    punho: [...bloco(0, -.12, 0, .38, .34, .38, BASALTO, LASCADO, { b: .06, fundo: .84 }), ...[-.1, .05].flatMap(x => ponta([x, -.12, -.14], [x * 1.1, -.17, -.3], .13, .12, IN_CR_C, [0, 1, 0], .4))],
    perna: [...bloco(0, -.09, 0, .3, .26, .32, RACHADO, LASCADO, { b: .05 }), ...bloco(0, -.24, -.05, .36, .13, .44, BASALTO, LASCADO, { b: .04 })],
  });
  const D = meta(.13, [[.42, .84, .06, .66, 1.24, .1, .24], [.22, .96, .12, .26, 1.38, .2, .22], [.5, .6, .2, .78, .84, .34, .17], [.2, .62, .42, .26, .84, .7, .19]]), E = meta(.1, [[.38, .86, .02, .5, 1.1, .02, .26], [.24, .94, .16, .42, 1.22, .36, .18], [.3, .5, .42, .44, .66, .68, .2]]);
  return { corpoD: D.corpo, corpoE: espelha(E.corpo), bracoD: D.braco, bracoE: espelha(D.braco), punho: D.punho, perna: D.perna,
    // Costura da frente e das costas: é o que segura as duas metades.
    pontos: [...costura([[0, .84, -.4, .26, .5], [0, .58, -.5, .28, .42], [0, .2, -.45, .26, .5]]), ...move3(costura([[0, .8, -.44, .26, .5], [0, .45, -.49, .3, .42]]), 0, 0, 0, 0, Math.PI, 0)] };
};
const IN_ladoCisma = n => ['corpo' + n, 'braco' + n, 'punho' + n, 'perna' + n];
function IN_poseCisma(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, fz = m.fz || 'anda', T = m.fzT || 0, so = m.parte || 0, esc = so ? IN_META.escala : 1, ph = e.fase, anda = suave(.08, .7, e.v / esc), dor = e.dor, D = m.d || {}, gasto = so ? 0 : 1 - trava((m.vida ?? D.vida ?? 1) / (D.vida || 1));
  const arma = seguir(e, 'arma', fz === 'arma' ? 1 : 0, so ? 14 : 6, dt), bate = seguir(e, 'bate', fz === 'volta' && T < .28 ? 1 : 0, 26, dt), cansa = seguir(e, 'cansa', fz === 'volta' && T > .28 ? 1 - suave(.7, 1, T) : 0, 7, dt), folego = Math.sin(t * 1.5 + s), pulo = e.ar;
  por('raiz', null, 0, (so ? .04 : 0) - e.pouso * .05, 0, trava(-(m.v?.[1] || 0) * .03, -.2, .2) * pulo, 0, dor * .1 * Math.sin(t * 40), [esc * (1 + e.pouso * .08), esc * (1 - e.pouso * .1 + pulo * .06), esc * (1 + e.pouso * .08)]);
  // A rachadura abre com o dano; cada metade balança no próprio tempo.
  const racha = .012 + gasto * .1 + arma * .03 + dor * .05 + bate * .04;
  for (const [l, n, f] of [[1, 'D', 0], [-1, 'E', .5]]) {
    const q = passo(ph + f, .6, .34), sobe = Math.max(0, q.chao ? 0 : q.y) * anda, pe = so ? pulo * .1 : sobe * .14, centro = so ? -l * .3 : 0;
    por('corpo' + n, 'raiz', centro + l * racha, .3 + folego * .012 + pe * .5 - cansa * .07 - bate * .08, bate * -.12, arma * .16 - bate * .42 + cansa * .2 + anda * .04, 0, l * (racha * -.5 + sobe * .1) + (so ? l * .1 + Math.sin(t * 7 + s) * .03 * (1 - pulo) : Math.sin(VOLTA * ph) * .04 * anda));
    const ergue = mistura(.12 + (q.chao ? -1 : 1) * .2 * anda * l * Math.sin(VOLTA * ph), so ? 2.2 : 2.85, arma) * (1 - bate) + bate * .7 + cansa * .1; por('braco' + n, 'corpo' + n, l * .55, .62, -.02, ergue, 0, l * (.16 + arma * .12 - bate * .1)); por('punho' + n, 'braco' + n, l * .08, -.34, -.03, arma * -.5 + bate * .4, 0, 0, 1 + arma * .12);
    por('perna' + n, 'raiz', centro + l * (so ? .3 : .27), .3 + pe, q.z * anda * (so ? .3 : 1) + (so ? 0 : (1 - anda) * l * -.03), so ? pulo * -.35 : (q.chao ? 0 : -Math.sin(q.k * Math.PI) * .5 * anda), 0, 0);
  }
  const estica = 1 + racha * 5; por('pontos', 'raiz', 0, .3 + folego * .012 - cansa * .07 - bate * .08, bate * -.12, arma * .16 - bate * .42 + cansa * .2, 0, 0, [estica, 1, 1 + racha * .4]);
  return so ? Object.fromEntries([...IN_ladoCisma(so > 0 ? 'E' : 'D'), 'pontos'].map(k => [k, true])) : null;
}
ESCULPIDOS.cisma = { malhas: IN_CISMA, pose: IN_poseCisma, ritmo: v => 1.1 + v * .35, max: 24, juntas: { corpoD: 'corpoD', corpoE: 'corpoE', bracoD: 'bracoD', bracoE: 'bracoE', punhoD: 'punho', punhoE: 'punho', pernaD: 'perna', pernaE: 'perna', pontos: 'pontos' } };
/* ---------- comportamento ---------- */
// aviso, raio e distância do golpe, recuperação. O inteiro esmaga à frente; a metade pula e cai em cima.
const IN_GOLPE_C = { inteiro: { arma: .8, volta: 1.1, r: 1.7, longe: 1.25, chega: 2.5 }, meta: { arma: .5, volta: .8, r: 1, longe: 0, chega: 2.6 } };
const IN_alvoCisma = m => { const g = m.parte ? IN_GOLPE_C.meta : IN_GOLPE_C.inteiro; return m.cai || [m.p[0] - Math.sin(m.yaw) * g.longe, m.p[1], m.p[2] - Math.cos(m.yaw) * g.longe]; };
function IN_iaCisma(m, dt, c) {
  m.fz ||= 'anda'; m.fzT = (m.fzT || 0) + dt; const so = m.parte, g = so ? IN_GOLPE_C.meta : IN_GOLPE_C.inteiro, presa = IN_presa(m, c.dist, 15, 24), d = c.dh || 1; m.desperto = presa; let vel = 0;
  if (m.fz === 'nasce') { if (m.fzT > .7 && m.chao) IN_fase(m, 'anda'); }
  else if (m.fz === 'anda') {
    if (presa) { FA_olhar(m, c.dx, c.dz); vel = d > (so ? .9 : 1.3) ? m.d.vel : 0; if (m.espera <= 0 && d < g.chega && Math.abs(c.dy) < 1.8 && m.chao && FA_alcanca(m)) { IN_fase(m, 'arma'); m.cai = so ? [J.j.p[0], m.p[1], J.j.p[2]] : null; efeito('cascudo', IN_perto(m) * (so ? .5 : 1)); } } else vel = FA_passeio(m, .6);
  } else if (m.fz === 'arma') {
    if (m.fzT < g.arma * .45) { FA_olhar(m, c.dx, c.dz); m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * 6); }
    if (so && !m.pulou && m.fzT > g.arma - .3) { m.pulou = true; const q = m.cai, n = Math.hypot(q[0] - m.p[0], q[2] - m.p[2]); m.v = [(q[0] - m.p[0]) / .42, 5.2, (q[2] - m.p[2]) / .42]; m.chao = false; void n; }
    if (m.fzT >= g.arma) { IN_fase(m, 'volta'); m.pulou = false; m.bote = 1; efeito(so ? 'pPedra' : 'baque', IN_perto(m)); const a = IN_alvoCisma(m), e = Math.hypot(J.j.p[0] - a[0], J.j.p[2] - a[2]); if (e < g.r + J.j.l && Math.abs(c.dy) < 1.5 && FA_alcanca(m)) ferir(m.d.dano, `foi esmagado por ${m.d.um}`, c.dx / d * 7, c.dz / d * 7); for (let i = 0; i < (so ? 6 : 14); i++) { const q = sorte(6.28), r = sorte(g.r); part(a[0] + Math.cos(q) * r, a[1] + .1, a[2] + Math.sin(q) * r, C.roxo, { v: [Math.cos(q) * 2, sorte(1, 3.5), Math.sin(q) * 2], vida: .6, tam: .1, brilho: .5 }); } }
  } else if (m.fzT > g.volta) { m.cai = null; m.espera = so ? .5 : .7; IN_fase(m, 'anda'); }
  const p = [m.v[0], m.v[2]]; FA_mover(m, dt, vel, c, { gira: m.fz === 'anda' ? (so ? 7 : 3.5) : 0, salto: 8.3 }); if (m.fz === 'arma' && m.pulou || m.fz === 'nasce') { m.v[0] = p[0]; m.v[2] = p[1]; } // no pulo, segue a mira
  if (so && m.fz === 'anda' && vel && m.chao && m.v[1] <= 0) m.v[1] = 3.6; // só tem uma perna
  if (J.mobs.includes(m)) IN_corpoSol(m, dt, c); return true;
}
// As costuras cedem. As metades cabem no limite de hostis do jogo; onde não cabem, viram pó.
function IN_parteCisma(m) {
  if (m.parte) { J.j.abates--; registrar('cisma').vencidos--; return; } // metade vencida não conta outra vez
  const vagas = (J.dif === 2 ? 16 : 10) - J.mobs.filter(o => o !== m && o.d.mau).length; efeito('quebrou', IN_perto(m));
  for (const l of [1, -1].slice(0, Math.max(0, vagas))) { const dx = Math.cos(m.yaw) * l, dz = -Math.sin(m.yaw) * l, p = [m.p[0] + dx * .35, m.p[1] + .1, m.p[2] + dz * .35], o = criarMob('cisma', livreEm(p, IN_META.l, IN_META.h) ? p : [...m.p]); Object.assign(o, { parte: l, l: IN_META.l, h: IN_META.h, vida: IN_META.vida, yaw: m.yaw, alvoYaw: m.yaw, v: [dx * 3.4, 4.6, dz * 3.4], bravo: true, desperto: true, previa: m.previa }); IN_fase(o, 'nasce'); o.d = Object.create(MOB.cisma, { xp: { value: 0 }, cai: { value: [] }, vida: { value: IN_META.vida }, vel: { value: IN_META.vel }, dano: { value: IN_META.dano }, l: { value: IN_META.l }, h: { value: IN_META.h } }); }
}
// Onde o golpe vai cair: um círculo que enche do contorno ao meio.
function IN_marcaCisma(m, t) {
  if (m.fz !== 'arma') return; const g = m.parte ? IN_GOLPE_C.meta : IN_GOLPE_C.inteiro, k = trava(m.fzT / g.arma), a = IN_alvoCisma(m), y = MG_chao(a[0], a[2], a[1] + .5), p = [a[0], y + .07, a[2]], nasce = suave(0, .25, k);
  MG_anel(p, g.r, { larg: .22, esp: .06, seg: 22, cor: mescla(MG_VEU.prende, MG_VEU.fere, k), escuro: .5, prog: nasce, chao: MG_chao, s: 3 }); MG_anel(p, Math.max(.12, g.r * k), { larg: .16, esp: .07, seg: 18, cor: mescla(MG_VEU.fere, MG_VEU.nucleo, suave(.6, 1, k)), escuro: .4, alfa: .5 + .5 * k, chao: MG_chao, alto: .1, s: 5 });
  MG_racha(p, MG_X, MG_Z, .15, g.r * .95, m.parte ? 4 : 7, { cor: MG_VEU.fere, esp: .03, alfa: k, ate: nasce, s: 7, chao: MG_chao, torto: .24, fase: CALMO.matches ? 0 : t }); MG_luz('ic' + a[0].toFixed(1) + a[2].toFixed(1), [a[0], y + .8, a[2]], g.r + 4, MG_VEU.luz, .3 + .7 * k);
}
IN_criar('cisma', { n: 'Fragmento vivo', um: 'um Fragmento vivo', mau: true, vida: 24, l: .55, h: 1.35, vel: 1.25, dano: 5, xp: 10, teto: 2, voz: IN_VOZ('cascudo'), cai: [['pedra', 1, 3], ['lasca', 1, 2], ['essencia', 0, 2]], ia: IN_iaCisma, aoMorrer: IN_parteCisma, traca: IN_marcaCisma, pecas: FA_cores('#463f6c', '#8a44ee', '#7f74ad', '#c493ff'),
  nasce: l => l.escuro ? l.caverna ? .5 : .15 : 0 }, 'Lento e pesado. A rachadura abre conforme ele apanha; vencido, as duas metades seguem aos pulos. O círculo no chão mostra onde o golpe cai.', 'No fundo das cavernas, e às vezes na noite da superfície');
if (TESTE) queueMicrotask(() => Object.assign(window.T, { IN_META, IN_GOLPE_C }));
