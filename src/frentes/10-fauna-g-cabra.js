/* ---------- Cabra dos picos: equilibrista de cornos anelados ---------- */
const FA_LANA = materia('#e2d5c4', 'catre_lencol', { varia: .06, topo: .06 }), FA_LANA_S = materia('#b9a9b4', 'catre_lencol', { varia: .08 }), FA_SELA = materia('#80739a', 'casca_gelo', { varia: .1, topo: .06 }), FA_LANA_E = materia('#5c5070', 'casca_gelo', { varia: .1 }), FA_CORNO = materia('#8d7a68', 'casca_mar', { varia: .14 }), FA_CORNO_C = materia('#cdb996', 'casca_mar', { varia: .12 }), FA_AMBAR = materia('#ffb52e', null, { varia: 0, topo: 0 });
const FA_CABRA = () => {
  const mecha = (x, y, z, h, r, m = FA_LANA, dx = 0, dz = 0) => ponta([x, y, z], [x + dx, y - h, z + dz], r, r * .55, m, [0, 0, 1]);
  // Corno em arco para trás, com um anel a cada passo.
  const corno = haste(Array.from({ length: 13 }, (_, i) => { const a = i / 12, g = a * 2.5, r = .27 + a * .02; return [.055 + a * .17, .1 + Math.sin(g) * r, .0 + (1 - Math.cos(g)) * r * .92, (.115 - a * .085) * (i % 2 ? .82 : 1.08) * (i === 12 ? 0 : 1), (.13 - a * .1) * (i % 2 ? .82 : 1.08) * (i === 12 ? 0 : 1)]; }), (i, k) => i % 2 ? FA_CORNO_C : FA_CORNO, OITAVO, [1, 0, 0]);
  const orelha = haste([[0, 0, 0, .04, .035], [.09, -.01, .01, .085, .03], [.19, -.05, .03, .05, .025], [.24, -.08, .04, 0, 0]], (i, k) => k < 2 ? FA_LANA_S : FA_LANA, LOSANGO, [0, .3, 1]);
  return {
    corpo: [...loft('z', [[0, .07, -.44, .2, .28], [0, .04, -.34, .36, .46], [0, .02, -.1, .4, .5], [0, .02, .16, .38, .46], [0, .05, .36, .34, .4], [0, .08, .46, .18, .22]], DORSO, (i, k) => k === 0 || k === 8 ? (i > 0 && i < 4 ? FA_SELA : FA_LANA) : k >= 3 && k <= 5 ? FA_LANA_S : FA_LANA),
      // Saia de pelo comprido, juba no peito e um tufo no lombo.
      ...dois([-.32, -.2, -.07, .06, .19, .31].flatMap((z, i) => mecha(.155 - (i % 2) * .02, -.06, z, .2 + (i % 3) * .03, .17, i % 2 ? FA_LANA_S : FA_LANA, .015, .01))), ...[[0, .02, -.44, .3, .15], [.09, .06, -.41, .26, .12], [-.09, .06, -.41, .26, .12], [0, .18, -.43, .24, .13]].flatMap(([x, y, z, h, r]) => mecha(x, y, z, h, r, FA_LANA, 0, -.02)), ...[-.28, -.12, .04, .2].flatMap((z, i) => ponta([0, .22, z], [(i % 2 - .5) * .05, .33, z + .1], .13, .07, FA_SELA, [0, 0, 1]))],
    pescoco: haste([[0, -.12, .06, .16, .19], [0, -.03, .03, .23, .27], [0, .1, -.02, .2, .23], [0, .24, -.07, .16, .18], [0, .3, -.09, .1, .12]], (i, k) => k > 2 && k < 6 ? FA_LANA_S : FA_LANA, DORSO, [0, 0, 1]),
    cabeca: [...loft('z', [[0, .02, .12, .13, .15], [0, .04, .03, .22, .23], [0, .02, -.08, .19, .2], [0, -.03, -.2, .135, .145], [0, -.05, -.29, .12, .12], [0, -.055, -.32, .08, .08]], CRANIO, (i, k) => k === 0 ? FA_LANA_E : i > 3 ? FA_LANA_S : FA_LANA), ...bloco(0, -.03, -.318, .075, .04, .03, FA_LANA_E, FA_LANA_E, { b: .01 }), corno, espelha(corno), mecha(0, -.1, -.2, .2, .09, FA_LANA, 0, .02), mecha(0, -.09, -.14, .14, .08, FA_LANA_S, 0, .03), ponta([0, .13, -.04], [0, .1, -.17], .1, .05, FA_LANA, [0, 1, 0])].flat(),
    olhos: dois([...haste([[.09, 0, 0, .06, .06], [.108, .002, -.006, .052, .052]], FA_AMBAR, OITAVO, [0, 1, 0]), ...bloco(.111, .003, -.007, .008, .016, .045, OLHO, OLHO, { b: .003 })]), orelhaD: orelha, orelhaE: espelha(orelha),
    ombro: loft('y', [[0, .12, 0, .07, .16], [0, .02, 0, .125, .21], [0, -.14, 0, .1, .13], [0, -.29, 0, .07, .08]], OITAVO, FA_LANA), anca: loft('y', [[0, .12, .0, .08, .2], [0, .0, -.01, .145, .28], [0, -.15, .01, .11, .17], [0, -.29, .01, .07, .085]], OITAVO, FA_LANA),
    canela: [...loft('y', [[0, .03, 0, .07, .08], [0, -.1, 0, .055, .06], [0, -.27, 0, .058, .062]], OITAVO, FA_LANA_E), ...dois(bloco(.02, -.325, -.012, .042, .075, .1, CASCO_BICHO, CASCO_BICHO, { b: .012, topo: .8 }))],
    cauda: haste([[0, 0, -.02, .07, .05], [0, .07, .05, .1, .05], [0, .17, .06, .06, .035], [0, .23, .04, 0, 0]], (i, k) => k < 2 ? FA_LANA : FA_LANA_S, LOSANGO, [0, .3, 1]),
  };
};
function FA_poseCabra(e, m, t, por, M) {
  const dt = FA_passou(e, t), anda = suave(.1, 1, e.v), foge = suave(2.8, 4.4, e.v), ph = e.fase, onda = Math.sin(VOLTA * ph), s = e.s, ar = e.ar, bebe = m.filhote > 0, G = m.golpe === 'cabecada', T = m.golpeT || 0, arma = G ? suave(0, .4, T) * (1 - suave(.66, .74, T)) : 0, corre = G ? suave(.68, .78, T) * (1 - suave(1.3, 1.6, T)) : 0, pre = seguir(e, 'pre', m.preparo > 0 ? 1 : 0, 16, dt), vy = m.v?.[1] || 0, p = pastar(t, s, e) * (1 - ar) * (1 - arma) * (1 - corre), folego = Math.sin(t * 1.6 + s), cava = arma * Math.max(0, Math.sin(t * 11));
  por('corpo', null, 0, .78 - pre * .13 - e.pouso * .1 - arma * .05 + anda * (1 - foge) * .014 * Math.cos(VOLTA * ph * 2) + foge * .06 * Math.cos(VOLTA * ph) + folego * .004, arma * .1, ar * trava(vy * .055, -.5, .55) + foge * onda * .12 - p * .1 - corre * .12 + arma * .1, 0, anda * (1 - foge) * onda * .02);
  const olha = (1 - anda) * (1 - p) * (1 - arma) * tique(t, s, 2.8) * .7; por('pescoco', 'corpo', 0, .12, -.34, -p * 1.85 - arma * 1.15 - corre * 1.35 - foge * .25 + ar * trava(-vy * .04, -.3, .3) + anda * Math.sin(VOLTA * ph * 2) * .05, olha * .4, 0); por('cabeca', 'pescoco', 0, .3, -.1, p * .95 + arma * .2 - corre * .1 + e.dor * .4 + foge * .15 + p * Math.sin(t * 9) * .03, olha * .6, olha * .1, bebe ? 1.15 : 1);
  por('olhos', 'cabeca', 0, .055, -.05, 0, 0, 0, [1, piscar(t, s), 1]); for (const [l, n] of [[1, 'D'], [-1, 'E']]) por('orelha' + n, 'cabeca', l * .09, .07, .05, 0, l * (.1 + .4 * foge), l * (.1 - Math.max(0, tique(t, s + l, 1.3, 37) - .4) * .9 + arma * .3));
  por('cauda', 'corpo', 0, .16, .42, -.3 - foge * .4 + Math.max(0, tique(t, s, .8, 53) - .5) * .9, 0, Math.sin(t * 9 + s) * .25 * (1 - anda) * suave(.2, .8, Math.sin(t * .8 + s)));
  FA_pernas(e, M, por, { x: .125, xt: .13, y: -.08, yt: -.06, zf: -.28, zt: .3, pf: -.3, pt: .34, l1: .29, l2: .27, pata: .09, alto: .13, anda, foge, ar, abre: ar * .05 - pre * .04, ergue: (l, r) => !r && l > 0 ? cava * .09 : 0 });
}
ESCULPIDOS.cabra = { malhas: FA_CABRA, pose: FA_poseCabra, ritmo: v => 1.25 + v * .42, juntas: { corpo: 'corpo', pescoco: 'pescoco', cabeca: 'cabeca', olhos: 'olhos', orelhaD: 'orelhaD', orelhaE: 'orelhaE', cauda: 'cauda', ...Object.fromEntries(quatroPatas.flatMap(([l, r]) => [['u' + r + l, r ? 'anca' : 'ombro'], ['c' + r + l, 'canela']])) } };
// Um ponto onde pousar: outro degrau por perto, de preferência mais alto, com espaço para o corpo e seco.
function FA_poleiro(m, sobe) {
  for (let i = 0; i < 10; i++) { const a = m.yaw + sorte(-1.4, 1.4), d = sorte(2.2, 5), x = Math.floor(m.p[0] - Math.sin(a) * d) + .5, z = Math.floor(m.p[2] - Math.cos(a) * d) + .5, y0 = Math.floor(m.p[1] + .1); for (let y = y0 + 3; y >= y0 - 4; y--) if (SOLIDO[J.m.get(Math.floor(x), y - 1, Math.floor(z))]) { if (y !== y0 && (!sobe || y > y0) && livreEm([x, y + .02, z], m.l, m.h) && !sobreAgua(x, y + .1, z) && livreEm([(x + m.p[0]) / 2, Math.max(y, y0) + 1, (z + m.p[2]) / 2], .3, 1)) return [x, y, z]; break; } }
  return null;
}
function FA_iaCabra(m, dt, c) {
  if (m.voo) { m.v[1] -= 26 * dt; for (const a of [0, 2]) if (eixo(m, a, m.v[a] * dt)) m.v[a] = 0; const cai = m.v[1]; m.chao = false; if (eixo(m, 1, cai * dt)) { m.v[1] = 0; if (cai < 0) { m.chao = true; m.voo = false; m.v[0] *= .2; m.v[2] *= .2; Som.bloco(B.rocha, false); } } if (c.nada) m.voo = false; FA_corpo(m, dt, c.cx, c.cy, c.cz); return true; }
  if (m.preparo > 0) { m.preparo -= dt; const [x, y, z] = m.alvoP, dx = x - m.p[0], dz = z - m.p[2], dy = y + .05 - m.p[1]; m.alvoYaw = Math.atan2(-dx, -dz); FA_mover(m, dt, 0, c, { gira: 12 }); if (m.preparo <= 0 && m.chao) { const vy = Math.sqrt(52 * (Math.max(dy, 0) + .9)), T = (vy + Math.sqrt(Math.max(0, vy * vy - 52 * dy))) / 26; m.v = [dx / T, vy, dz / T]; m.voo = true; m.chao = false; } return true; }
  // Só revida: quem bate nela leva duas cabeçadas, sempre com aviso, e depois ela vai embora.
  if (m.provoca > 0 && !m.manso && !(m.filhote > 0) && !J.criativo && J.estado !== 'morto') {
    m.provoca -= dt; m.medo = 0; if (c.dist > 14) m.provoca = 0; let vel = 0;
    if (m.golpe) { const g = m.d.golpes.cabecada; if (m.golpeT < g.arma - .1) FA_olhar(m, c.dx, c.dz); const batia = m.pegou; FA_golpear(m, dt, c); if (m.golpe && m.golpeT > g.arma && m.golpeT < g.arma + g.corre && !m.pegou) vel = 6.6; if (m.pegou && !batia) m.v[0] = m.v[2] = 0; if (!m.golpe && (m.cabecadas = (m.cabecadas || 0) + 1) >= 2) { m.provoca = 0; m.cabecadas = 0; m.medo = 5; } }
    else { FA_olhar(m, c.dx, c.dz); if (m.espera <= 0 && c.dh < 7 && Math.abs(c.dy) < 1.6) FA_armar(m, 'cabecada'); else if (c.dh > 6) vel = m.d.vel * 1.4; }
    FA_mover(m, dt, vel, c, { gira: 9, borda: 4 }); return true;
  }
  if (!c.nada && m.chao && !atraido(m) && (m.pulaT = (m.pulaT ?? sorte(2, 6)) - dt) <= 0) { m.pulaT = m.medo > 0 ? sorte(.6, 1.4) : sorte(4, 10); const q = FA_poleiro(m, Math.random() < .6); if (q) { m.alvoP = q; m.preparo = .28; return true; } }
  return false;
}
FA_criar('cabra', { n: 'Cabra dos picos', vida: 14, l: .38, h: 1.25, vel: 1.9, xp: 3, voz: [330, 250], cai: [['couro', 1, 2], ['carne_crua', 1, 2], ['felpa', 0, 1]], ia: FA_iaCabra, um: 'uma Cabra dos picos', come: ['tufo_gelo', 'espiga', 'maca', 'racao'], pecas: FA_cores('#e2d5c4', '#b9a9b4', '#5c5070'),
  golpes: { cabecada: { arma: .7, volta: .95, corre: .6, alcance: 1.3, dano: 2, empurra: 6.5, pausa: 1, som: [210, 150, .35, .2, 'sawtooth'] } }, aoFerir: (m, d) => { if (!(m.filhote > 0)) m.provoca = 9; return Math.max(d, .01); } },
  'Salta de pedra em pedra sem olhar para baixo. Mansa, a não ser que apanhe: aí baixa a cabeça, risca o chão e vem.', 'Topo dos Picos');
