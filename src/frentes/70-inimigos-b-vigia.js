/* ====================== SENTINELA PRISMÁTICA ====================== */
// Um olho de prisma dentro de um aro de pedra partido, cravado no chão por três garras. Não anda: mira, trava e dispara um feixe reto, o mesmo das magias do Véu.
// Sair da linha ou pôr um bloco no meio resolve. Depois do tiro as pálpebras caem e ela demora a mirar de novo: é a hora de bater.
const IN_OLHO_V = 1.2; // altura do olho
const IN_VIGIA = () => {
  // Uma pálpebra é meia máscara de osso em cunha, que abre como viseira. s: 1 a de cima, -1 a de baixo.
  const palpebra = s => dois(tubo([[[0, .66, .02], [.55, .02, .02], [.45, .02, .02], [0, .54, .02]], [[0, .6, -.24], [.49, .02, -.24], [.38, .02, -.24], [0, .47, -.24]], [[0, .34, -.52], [.27, .02, -.52], [.13, .02, -.5], [0, .17, -.5]]].map(a => a.map(([x, y, z]) => [x, y * s, z])), (i, k) => i === 1 && k === 0 ? OSSO : k === 0 ? OSSO_VELHO : i === 2 ? OSSO : OSSO_VELHO));
  const garra = a => { const c = Math.cos(a), s = Math.sin(a), em = (r, y, w, d) => [s * r, y, c * r, w, d]; return haste([em(.16, .3, .24, .2), em(.46, .4, .25, .21), em(.7, .23, .2, .17), em(.8, .01, .03, .03)], (i, k) => i === 2 ? OSSO_VELHO : k % 2 ? LASCADO : BASALTO, OITAVO, [c, 0, -s]); };
  const arco = .78, passos = 3, R_ = .85, ponto = (k, r = R_) => { const a = -arco + 2 * arco * k / passos; return [Math.sin(a) * r, Math.cos(a) * r]; };
  return {
    base: [...loft('y', [[0, 0, 0, .76, .72], [0, .1, 0, .9, .86], [0, .24, 0, .7, .66], [0, .36, 0, .44, .42]], HEX6, (i, k) => k % 2 || i === 2 ? LASCADO : BASALTO), ...[1, 3, 5].flatMap(k => garra(k * Math.PI / 3)),
      ...[0, 2, 4].flatMap(k => { const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); return haste([[s * .26, .3, c * .24, 0, 0], [s * .375, .21, c * .355, .09, .03], [s * .425, .1, c * .4, .06, .03], [s * .4, .01, c * .38, 0, 0]], VEU, LOSANGO, [s, 0, c]); })],
    // Pescoço curto, rachado de cima a baixo e costurado como o peito do Guardião.
    coluna: [...loft('y', [[0, 0, 0, .3, .28], [0, .1, .01, .36, .34], [0, .3, .02, .26, .26], [0, .44, .02, .34, .3]], OITAVO, (i, k) => k % 2 ? RACHADO : i === 2 ? LASCADO : BASALTO), ...haste([[.01, .4, -.12, 0, 0], [-.02, .28, -.145, .07, .04], [.03, .15, -.18, .08, .04], [0, .03, -.15, 0, 0]], VEU), ...costura([[-.005, .27, -.16, .16, .5], [.02, .14, -.195, .18, .45]])],
    // O prisma: losango comprido, com a cara da frente cortada para a lente.
    prisma: loft('z', [[0, 0, .5, 0, 0], [0, 0, .3, .5, .62], [0, 0, .04, .86, 1.06], [0, 0, -.2, .8, .98], [0, 0, -.44, .36, .46]], LOSANGO, (i, k) => i === 4 ? OCO : i === 2 ? (k % 2 ? IN_CR : IN_CR_C) : (i + k) % 3 === 0 ? IN_CR_C : (i + k) % 2 ? IN_CR : IN_CR_E),
    lente: [...haste([[0, .22, -.43, 0, 0], [0, 0, -.475, .25, .07], [0, -.22, -.43, 0, 0]], IN_NEON), ...haste([[0, .13, -.475, 0, 0], [0, 0, -.52, .07, .04], [0, -.13, -.475, 0, 0]], materia('#f3e4ff', null, { luz: 1.3, varia: 0, topo: 0 }))],
    palC: palpebra(1), palB: palpebra(-1),
    // Um terço do aro: quatro pedras em arco, com uma ponta de cristal em cada extremo.
    aro: [...Array.from({ length: passos }, (_, k) => { const [x0, y0] = ponto(k + .06), [x1, y1] = ponto(k + .94), m = k % 2 ? BASALTO : RACHADO; return haste([[x0, y0, 0, .17, .24], [(x0 + x1) / 2 * 1.03, (y0 + y1) / 2 * 1.03, 0, k === 1 ? .27 : .22, .3], [x1, y1, 0, .17, .24]], (i, q) => q % 2 ? LASCADO : m, OITAVO, [0, 0, 1]); }).flat(),
      ...[[0, -1], [passos, 1]].flatMap(([k, s]) => { const [x, y] = ponto(k), a = -arco + 2 * arco * k / passos + s * .24; return ponta([x, y, 0], [Math.sin(a) * R_ * 1.04, Math.cos(a) * R_ * 1.04, 0], .17, .19, IN_CR_C, [0, 0, 1], .3); }),
      ...(() => { const [x, y] = ponto(1.5, R_ + .11); return ponta([x, y, 0], [x * 1.27, y * 1.27, .05], .22, .2, IN_CR, [0, 0, 1], .3); })()],
  };
};
// Olho aberto e aro alinhado enquanto mira; parado quando trava; coice no disparo; pálpebra caída e aro bambo enquanto esfria.
function IN_poseVigia(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, fz = m.fz || 'dorme', T = m.fzT || 0, mira = fz === 'mira' || fz === 'trava', tiro = fz === 'dispara', esfria = fz === 'esfria', dor = e.dor;
  const abre = seguir(e, 'abre', mira || tiro ? 1 : fz === 'desperta' ? .75 : esfria ? .3 : .06, tiro ? 20 : 8, dt), alinha = seguir(e, 'alinha', fz === 'mira' ? suave(.2, 1.2, T) : fz === 'trava' || tiro ? 1 : 0, 9, dt), coice = tiro ? suave(0, .06, T) * (1 - .6 * suave(.1, .6, T)) : 0, folego = Math.sin(t * 1.3 + s), solto = 1 - alinha;
  por('base', null, 0, 0, 0, 0, 0, 0); por('coluna', 'base', 0, .3, 0, coice * .1, 0, 0, [1 + folego * .012, 1, 1 + folego * .012]);
  // A cabeça gira livre no pescoço; o corpo não sai do lugar. m.olha: [giro, inclinação] no mundo.
  const [gy, gx] = m.olha || [m.yaw || 0, 0], cai = esfria ? .3 * suave(0, .3, T) * (1 - suave(1, 1.5, T)) : 0; e.gy = (e.gy ?? 0) + voltas(gy - (m.yaw || 0) - (e.gy ?? 0)) * (1 - Math.exp(-dt * (mira || tiro ? 24 : 6))); e.gx = (e.gx ?? 0) + (gx - (e.gx ?? 0)) * (1 - Math.exp(-dt * (mira || tiro ? 24 : 6)));
  const treme = fz === 'trava' ? Math.sin(t * 55) * .012 : 0; por('cabeca', 'base', treme + dor * Math.sin(t * 40) * .03, IN_OLHO_V + folego * .025 * solto, coice * .16, 0, e.gy, 0); por('prisma', 'cabeca', 0, 0, 0, e.gx - cai + folego * .03 * solto + dor * .15, 0, 0, 1 + (fz === 'trava' ? .04 : 0));
  por('lente', 'prisma', 0, 0, 0, 0, 0, 0, [.55 + abre * .75 + coice * .5, .6 + abre * .4, 1]);
  for (const [n, l] of [['palC', 1], ['palB', -1]]) por(n, 'prisma', 0, l * abre * .05, .06 + abre * .04, l * abre * .98, 0, 0);
  e.giro = (e.giro || 0) + dt * (.35 + 2.6 * (fz === 'mira' ? 1 - alinha : 0)) * (fz === 'trava' || tiro ? 0 : 1); const enquadra = Math.round(e.giro / (VOLTA / 3)) * VOLTA / 3, g = mistura(e.giro, enquadra, alinha);
  for (let i = 0; i < 3; i++) { const bambo = solto * (.05 * Math.sin(t * .9 + i * 2.1 + s) + (esfria ? .16 * Math.sin(i * 2 + 1) : 0)), fora = 1 - .07 * alinha + coice * .16 + dor * .06; por('aro' + i, 'prisma', 0, 0, .04 + bambo * .6 + coice * .1, bambo, 0, g + i * VOLTA / 3, [fora, fora, 1]); }
}
ESCULPIDOS.vigia = { malhas: IN_VIGIA, pose: IN_poseVigia, ritmo: () => 1, max: 12, juntas: { base: 'base', coluna: 'coluna', prisma: 'prisma', lente: 'lente', palC: 'palC', palB: 'palB', aro0: 'aro', aro1: 'aro', aro2: 'aro' } };
/* ---------- comportamento ---------- */
const IN_dirDe = ([gy, gx]) => [-Math.sin(gy) * Math.cos(gx), Math.sin(gx), -Math.cos(gy) * Math.cos(gx)], IN_giroDe = d => [Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))];
// O feixe nasce atrás da cabeça: assim o disco da magia fica em volta do aro de pedra, e não na frente do corpo. Com parede ali, nasce na lente.
const IN_lente = m => { const d = IN_dirDe(m.olha), em = k => [m.p[0] + d[0] * k, m.p[1] + IN_OLHO_V + d[1] * k, m.p[2] + d[2] * k]; return SOLIDO[J.m.get(...em(-.62).map(Math.floor))] ? em(.4) : em(-.62); };
function IN_iaVigia(m, dt, c) {
  m.fz ||= 'dorme'; m.olha ||= [m.yaw, 0]; m.fzT = (m.fzT || 0) + dt; m.v[0] = m.v[2] = 0; m.v[1] = Math.max(-40, m.v[1] - 26 * dt); m.chao = false; if (eixo(m, 1, m.v[1] * dt)) { if (m.v[1] < 0) m.chao = true; m.v[1] = 0; } // cravada: golpe nenhum a empurra
  const olho_ = [m.p[0], m.p[1] + IN_OLHO_V, m.p[2]], alvo = IN_peito(), presa = IN_presa(m, c.dist, 17, 22), ve = presa && IN_ve(olho_, alvo), segue = v => { const g = IN_giroDe(alvo.map((q, i) => q - olho_[i])), k = 1 - Math.exp(-dt * v); m.olha = [m.olha[0] + voltas(g[0] - m.olha[0]) * k, m.olha[1] + (g[1] - m.olha[1]) * k]; };
  if (m.fz === 'dorme') { m.desperto = false; m.olha[1] *= 1 - Math.min(1, dt * 2); m.olha[0] += Math.sin(m.fase * .5) * dt * .25; if (ve) { m.desperto = true; IN_fase(m, 'desperta'); efeito('lascado', IN_perto(m)); } }
  else if (m.fz === 'desperta') { segue(5); if (!presa || m.fzT > 6) IN_fase(m, 'dorme'); else if (ve && m.fzT > .6) IN_mira(m); }
  else if (m.mg) { m.olha = IN_giroDe(m.mg.dir); if (!J.criativo && J.estado === 'morto') MG_encerra(m.mg); }
  else if (m.fz === 'esfria' && m.fzT > 1.7) IN_fase(m, presa ? 'desperta' : 'dorme');
  IN_corpo(m, dt, c); m.anda = 0; return true;
}
function IN_mira(m) {
  IN_fase(m, 'mira'); m.mg = MG_lanca('feixe', IN_lente(m), { dono: m, dir: IN_dirDe(m.olha), r: .5, alcance: 22.6, segue: 1.9, dano: m.d.dano, golpe: .5, fim: .45, aviso: [['nasce', .3], ['alinha', 1.05], ['trava', .7]], mira: IN_peito, onde: () => IN_lente(m), motivo: `foi atravessado por ${m.d.um}`,
    aoMudar: f => { if (f === 'trava') IN_fase(m, 'trava'); else if (f === 'golpe') { IN_fase(m, 'dispara'); m.bote = 1; } else if (f === 'fim') { m.mg = null; IN_fase(m, 'esfria'); } } });
}
IN_criar('vigia', { n: 'Sentinela prismática', um: 'uma Sentinela prismática', mau: true, vida: 20, l: .5, h: 1.85, vel: 0, dano: 6, xp: 9, teto: 2, voz: IN_VOZ('lascado'), cai: [['lasca', 1, 3], ['essencia', 0, 2]], ia: IN_iaVigia, pecas: FA_cores('#8a44ee', '#c493ff', '#463f6c', '#bdb1c0'),
  nasce: l => l.escuro ? l.caverna ? .35 : .25 : 0 }, 'Não sai do lugar. Traça uma linha, trava e dispara: saia da linha ou ponha um bloco no meio. Depois do tiro, as pálpebras caem.', 'No escuro, na superfície e no fundo das cavernas');
if (TESTE) queueMicrotask(() => Object.assign(window.T, { IN_NO_JOGO, IN_fase, IN_ve, IN_lente, IN_dirDe, IN_giroDe, IN_mira }));
