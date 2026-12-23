/* ====================== ESPREITADOR ESPECTRAL ====================== */
// Um manto vazio que anda por rasgos do Véu. Ronda, fecha-se num rasgo, e outro se abre onde ele vai sair, quase sempre nas costas de quem ele caça.
// O rasgo que se abre é o aviso: saia de perto, ou bata assim que ele surgir. Apanhando nessa hora, o golpe não sai.
const IN_VULTO_T = { ronda: 2, some: .45, brilho: 1, surge: .4, arma: .4, golpe: .25, recua: 1.2, atordoa: 1.6 };
// Pano com um fio de luz própria: de noite ele se lê, sem brilhar.
const IN_MANTO = materia('#5a4590', 'casca_rubra', { varia: .14, luz: .07 }), IN_MANTO_E = materia('#3b2d66', 'casca_rubra', { varia: .12, luz: .05 });
const IN_VULTO = () => {
  const CAPUZ = [[-.2, .42], [0, .54], [.2, .42], [.48, .1], [.42, -.32], [.18, -.5], [-.18, -.5], [-.42, -.32], [-.48, .1]];
  const manga = [...haste([[0, .06, 0, .13, .13], [0, -.14, 0, .18, .17], [0, -.36, -.01, .27, .23], [0, -.4, -.01, .2, .17]], (i, k) => i > 1 ? OCO : k % 2 ? IN_MANTO : IN_MANTO_E, OITAVO)];
  const foice = (x, a, l) => haste([[x, .02, 0, .055, .06], [x * 1.5, -.16, -.03, .065, .07], [x * 2 + a * .05, -.16 - l * .5, -.12, .05, .055], [x * 1.7, -.16 - l, -.3, 0, 0]], (i, k) => i > 1 ? OSSO : k % 2 ? OSSO : OSSO_VELHO, LOSANGO, [1, 0, 0]);
  return {
    // Peito aberto: o manto se abre na frente e mostra costelas em volta de uma chama do Véu.
    tronco: [...loft('y', [[0, -.1, .02, .32, .28], [0, .1, .02, .44, .38], [0, .32, .02, .64, .44], [0, .46, .04, .44, .34]], OITAVO, (i, k) => k === 6 || k === 5 && i < 2 ? OCO : k % 2 ? IN_MANTO_E : IN_MANTO), ...haste([[0, .36, -.17, 0, 0], [0, .2, -.22, .3, .05], [0, .02, -.2, .22, .05], [0, -.1, -.14, 0, 0]], OCO), ...haste([[0, .28, -.2, 0, 0], [.01, .16, -.255, .11, .05], [-.01, .06, -.245, .08, .04], [0, -.04, -.2, 0, 0]], IN_NEON),
      ...dois([.27, .16, .05].flatMap((y, i) => haste([[.2 - i * .02, y + .03, -.12, .04, .04], [.15 - i * .015, y, -.245, .05, .045], [.035, y - .035, -.29, 0, 0]], i % 2 ? OSSO_VELHO : OSSO, LOSANGO, [0, 1, 0]))),
      ...dois(haste([[.1, .47, -.1, .09, .07], [.27, .41, -.05, .14, .1], [.36, .3, .0, .07, .06], [.37, .2, .01, 0, 0]], (i, k) => k % 2 ? LASCADO : BASALTO, LOSANGO, [0, .5, 1]))],
    // Capuz fundo, com a ponta virada para trás como um gancho.
    capuz: [...loft('z', [[0, .2, .34, .2, .22], [0, .2, .2, .5, .54], [0, .2, 0, .66, .76], [0, .19, -.2, .64, .78], [0, .17, -.33, .52, .66], [0, .17, -.29, .42, .54], [0, .17, -.08, .36, .44]], CAPUZ, (i, k) => i > 3 ? OCO : i === 3 ? FORRO : k === 0 || k === 1 ? IN_MANTO : (i + k) % 3 ? IN_MANTO_E : IN_MANTO), ...haste([[0, .44, .1, .4, .34], [0, .64, .28, .28, .26], [0, .74, .52, .17, .17], [0, .66, .74, .1, .1], [0, .52, .84, 0, 0]], (i, k) => k % 2 ? IN_MANTO : IN_MANTO_E, LOSANGO, [0, .6, 1])],
    // Máscara lisa, sem boca: dois rasgos compridos e uma rachadura.
    rosto: [...haste([[0, .43, -.22, 0, 0], [0, .3, -.33, .27, .07], [0, .1, -.375, .25, .08], [0, -.06, -.33, .13, .07], [0, -.17, -.25, 0, 0]], (i, k) => i > 1 ? OSSO_VELHO : OSSO), ...dois([...haste([[.05, .29, -.34, 0, 0], [.075, .18, -.395, .075, .04], [.05, .02, -.385, 0, 0]], OCO), ...haste([[.053, .26, -.365, 0, 0], [.074, .18, -.415, .045, .04], [.055, .06, -.4, 0, 0]], IN_NEON)]), ...haste([[-.03, .42, -.27, 0, 0], [.01, .34, -.345, .022, .03], [-.02, .27, -.365, 0, 0]], OCO)],
    mangaD: manga, foices: [...foice(-.05, -1, .34), ...foice(0.001, 0, .44), ...foice(.05, 1, .36)],
    // Barra do manto: tiras soltas em duas juntas, com a ponta acesa.
    fita: haste([[0, .1, 0, .24, .07], [0, -.12, .01, .33, .06], [0, -.31, 0, .3, .05]], (i, k) => k % 2 ? IN_MANTO : IN_MANTO_E), ponta: haste([[0, .02, 0, .3, .05], [0, -.12, .01, .24, .045], [.02, -.24, 0, .12, .035], [.04, -.36, -.01, 0, 0]], (i, k) => i > 1 ? VEU : i ? VEU_FRACO : k % 2 ? IN_MANTO : IN_MANTO_E),
  };
};
const IN_TIRAS = 7;
// Quanto do corpo já passou pelo rasgo: 1 inteiro, 0 sumido.
const IN_inteiro = m => m.fz === 'some' ? 1 - suave(.05, 1, (m.fzT || 0) / IN_VULTO_T.some) : m.fz === 'brilho' ? 0 : m.fz === 'surge' ? suave(0, .8, (m.fzT || 0) / IN_VULTO_T.surge) : 1;
const IN_SUMIDO = Object.fromEntries(['tronco', 'capuz', 'rosto', 'mangaD', 'mangaE', 'foicesD', 'foicesE', ...Array.from({ length: IN_TIRAS }, (_, i) => ['fita' + i, 'ponta' + i]).flat()].map(k => [k, true]));
function IN_poseVulto(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, fz = m.fz || 'ronda', T = m.fzT || 0, k = IN_inteiro(m); if (k < .02) return IN_SUMIDO;
  const arma = seguir(e, 'arma', fz === 'arma' ? 1 : fz === 'surge' ? .55 : 0, fz === 'arma' ? 16 : 10, dt), corta = seguir(e, 'corta', fz === 'golpe' ? 1 : 0, fz === 'golpe' ? 34 : 7, dt), mole = seguir(e, 'mole', fz === 'atordoa' ? 1 : fz === 'recua' ? .35 : 0, 7, dt), vf = seguir(e, 'vf', -((m.v?.[0] || 0) * Math.sin(m.yaw || 0) + (m.v?.[2] || 0) * Math.cos(m.yaw || 0)), 4, dt), onda = Math.sin(t * 1.7 + s), dor = e.dor;
  // Ao passar pelo rasgo ele se estreita até virar uma linha em pé.
  por('raiz', null, dor * Math.sin(t * 42) * .04, .72 + onda * .05 - mole * .16 + arma * .1 - corta * .12 - (m.degrau || 0), 0, 0, 0, 0, [Math.max(.03, k), 1 + (1 - k) * .35, Math.max(.03, k)]);
  por('tronco', 'raiz', 0, 0, 0, trava(vf * -.09, -.3, .3) + arma * .24 - corta * .5 + mole * -.38 + onda * .03, corta * .28, mole * .16 * Math.sin(t * 5)); por('capuz', 'tronco', 0, .44, -.02, arma * -.12 + corta * .3 + mole * -.42 + Math.sin(t * .9 + s) * .05, Math.sin(t * .6 + s) * .16 * (1 - arma) * (1 - corta), mole * .22 + Math.sin(t * 1.1 + s) * .04); por('rosto', 'capuz', 0, 0, 0, 0, 0, 0);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) { const sobe = mistura(.42 + .1 * Math.sin(t * 1.4 + s + l), 2.7, arma) * (1 - corta) + corta * .55 - mole * .3, abre = l * (.34 + arma * .3 - corta * .5 + mole * .15); por('manga' + n, 'tronco', l * .3, .37, -.02, sobe, 0, abre); por('foices' + n, 'manga' + n, 0, -.36, -.01, mistura(.35, -.5, arma) + corta * .9, 0, abre * -.4, 1 + arma * .15); }
  for (let i = 0; i < IN_TIRAS; i++) { const a = i * VOLTA / IN_TIRAS + .22, q = Math.sin(t * 2.1 + i * 1.7 + s); por('fita' + i, 'tronco', Math.sin(a) * .17, -.08, Math.cos(a) * .15, -(.24 + q * .06) + Math.cos(a) * (trava(vf * -.12, -.5, .5) + corta * .5), a, 0); por('ponta' + i, 'fita' + i, 0, -.3, 0, .16 + q * .14 + Math.cos(a) * trava(vf * -.1, -.4, .4), 0, q * .1); }
}
ESCULPIDOS.vulto = { malhas: IN_VULTO, pose: IN_poseVulto, ritmo: () => 1, max: 12, juntas: { tronco: 'tronco', capuz: 'capuz', rosto: 'rosto', mangaD: 'mangaD', mangaE: 'mangaD', foicesD: 'foices', foicesE: 'foices', ...FA_juntas(Array.from({ length: IN_TIRAS }, (_, i) => i), 'fita', 'ponta') } };
/* ---------- comportamento ---------- */
// Onde sair: nas costas de quem ele caça, ou no lado livre mais perto delas. Sem lugar, volta de onde sumiu.
function IN_saida(m) {
  const j = J.j; for (const d of [2.2, 2.9]) for (const o of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.5, -2.5]) { const a = j.yaw + o, p = IN_chao(j.p[0] + Math.sin(a) * d, j.p[2] + Math.cos(a) * d, j.p[1], m.d.l, m.d.h); if (p && Math.abs(p[1] - j.p[1]) < 1.6 && IN_ve([p[0], p[1] + 1, p[2]], IN_peito())) return p; } return [...m.p];
}
function IN_iaVulto(m, dt, c) {
  m.fz ||= 'ronda'; m.fzT = (m.fzT || 0) + dt; const presa = IN_presa(m, c.dist, 16, 26), fim = IN_VULTO_T[m.fz], passou = m.fzT >= fim, d = c.dh || 1; let vx = 0, vz = 0; if (presa) m.desperto = true; else if (m.fz === 'ronda') m.desperto = false;
  if (m.fz === 'ronda') {
    if (!presa) { const v = FA_passeio(m, .7); m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * 3); vx = -Math.sin(m.yaw) * v; vz = -Math.cos(m.yaw) * v; m.fzT = Math.min(m.fzT, fim * .4); }
    else { m.lado ||= Math.random() < .5 ? 1 : -1; const fora = trava((d - 6.5) * .5, -1, 1); vx = (c.dx / d * fora - c.dz / d * m.lado * .8) * m.d.vel; vz = (c.dz / d * fora + c.dx / d * m.lado * .8) * m.d.vel; IN_vira(m, c.dx, c.dz, dt, 6); if (passou && c.dist < 14) { IN_fase(m, 'some'); efeito('espreita', IN_perto(m)); } }
  } else if (m.fz === 'some') { if (passou) { m.de = [...m.p]; m.p = IN_saida(m); m.v = [0, 0, 0]; m.degrau = 0; m.oculto = true; m.l = m.h = .01; IN_fase(m, 'brilho'); efeito('cheio', IN_perto(m)); } } // sumido, não é alvo de nada
  else if (m.fz === 'brilho') { if (passou) { m.oculto = false; m.l = m.d.l; m.h = m.d.h; m.yaw = m.alvoYaw = Math.atan2(-c.dx, -c.dz); IN_fase(m, 'surge'); efeito('ferramenta', IN_perto(m)); } }
  else if (m.fz === 'surge') { IN_vira(m, c.dx, c.dz, dt, 8); if (passou) IN_fase(m, 'arma'); }
  else if (m.fz === 'arma') { if (m.fzT < .12) IN_vira(m, c.dx, c.dz, dt, 8); if (passou) { IN_fase(m, 'golpe'); m.bote = 1; efeito('espada', IN_perto(m)); const frente_ = (-Math.sin(m.yaw) * c.dx - Math.cos(m.yaw) * c.dz) / d; if (presa && c.dh < 2.7 && Math.abs(c.dy) < 1.7 && frente_ > .45 && FA_alcanca(m)) ferir(m.d.dano, `foi ceifado por ${m.d.um}`, c.dx / d * 6, c.dz / d * 6); } }
  else if (m.fz === 'golpe') { vx = -Math.sin(m.yaw) * 3; vz = -Math.cos(m.yaw) * 3; if (passou) IN_fase(m, 'recua'); }
  else if (m.fz === 'recua') { vx = Math.sin(m.yaw) * 1.6; vz = Math.cos(m.yaw) * 1.6; if (passou) { m.lado = -m.lado || 1; IN_fase(m, 'ronda'); } }
  else if (passou) IN_fase(m, 'ronda'); // atordoa
  if (m.fz !== 'brilho') IN_desliza(m, dt, vx, vz); IN_corpo(m, dt, c); return true;
}
// Dentro do rasgo nada o alcança. Surgindo, ele apanha mais e perde o golpe.
function IN_fereVulto(m, d) {
  if (m.fz === 'brilho') return 0; if (m.fz === 'surge' || m.fz === 'arma') { IN_fase(m, 'atordoa'); m.v = [-Math.sin(m.yaw) * -4, 2, -Math.cos(m.yaw) * -4]; efeito('quebrou', .7); return d * 1.5; } return d;
}
// O rasgo: uma fenda em pé de beira acesa, um anel no chão e a luz que o denuncia pelas costas.
function IN_rasgoVulto(m, t) {
  const calmo = CALMO.matches, traça = (p, k, forte) => {
    if (k < .02) return; const y = MG_chao(p[0], p[2], p[1] + .5), a = 1.05 * k, meio = y + 1.05, treme = calmo ? 0 : Math.sin(t * 23) * .02 * forte; for (const l of [-1, 1]) MG_fio([p[0], meio - a, p[2]], [p[0], meio + a, p[2]], { c: [p[0] + Math.cos(m.yaw) * l * (.16 * k + treme), meio, p[2] - Math.sin(m.yaw) * l * (.16 * k + treme)], esp: .05, espB: .05, cor: MG_VEU.fere, nucleo: MG_VEU.nucleo, escuro: .5, alfa: k, torto: .1, fase: calmo ? 0 : t * 2, s: l + 3 });
    MG_fio([p[0], meio - a * .9, p[2]], [p[0], meio + a * .9, p[2]], { esp: .2 * k, espB: .2 * k, cor: MG_VEU.prende, escuro: .95, alfa: k * .9, forma: 2, s: 9 }); MG_anel([p[0], y + .06, p[2]], .35 + .75 * k, { larg: .3, esp: .05, seg: 18, cor: MG_VEU.prende, sinal: MG_VEU.fere, escuro: .5, n: 6, acesos: 6 * forte, apagado: .7, giro: calmo ? 0 : t * 1.2, alfa: k, chao: MG_chao, s: 2 });
    MG_luz('in' + p[0].toFixed(1) + p[2].toFixed(1), [p[0], y + 1.2, p[2]], 7, mescla(MG_VEU.luz, MG_VEU.fere, forte), .35 * k + 1.1 * forte * k); if (OP.particulas) for (let i = 0; i < 8; i++) { const q = (t * .7 + i / 8) % 1, g = i * 2.4; MG_grao([p[0] + Math.cos(g) * (.9 - q * .7), y + .2 + q * 1.7, p[2] + Math.sin(g) * (.9 - q * .7)], .05 * Math.sin(q * Math.PI) * k, { cor: MG_VEU.fere, estica: 2 }); }
  };
  const T = m.fzT || 0; if (m.fz === 'some') traça(m.p, suave(0, .5, T / IN_VULTO_T.some), .3); else if (m.fz === 'brilho') { traça(m.p, suave(0, .75, T / IN_VULTO_T.brilho), suave(.2, 1, T / IN_VULTO_T.brilho)); if (m.de) traça(m.de, 1 - suave(0, .3, T / IN_VULTO_T.brilho), 0); } else if (m.fz === 'surge') traça(m.p, 1 - .3 * suave(.4, 1, T / IN_VULTO_T.surge), 1); else if (m.fz === 'arma') traça(m.p, .7 * (1 - suave(0, .8, T / IN_VULTO_T.arma)), .5);
}
IN_criar('vulto', { n: 'Espreitador espectral', um: 'um Espreitador espectral', mau: true, vida: 14, l: .36, h: 1.7, vel: 2.7, dano: 4, xp: 8, teto: 2, voz: IN_VOZ('espreita'), cai: [['essencia', 1, 2]], ia: IN_iaVulto, aoFerir: IN_fereVulto, traca: IN_rasgoVulto, pecas: FA_cores('#4a3a70', '#b14bff', '#30264f', '#bdb1c0'),
  nasce: l => l.escuro ? l.caverna ? .2 : .4 : 0 }, 'Some por um rasgo e sai por outro, nas suas costas. O brilho no chão mostra onde: saia de perto, ou bata assim que ele surgir.', 'No escuro da noite, e às vezes nas cavernas');
if (TESTE) queueMicrotask(() => Object.assign(window.T, { IN_VULTO_T, IN_saida, IN_inteiro }));
