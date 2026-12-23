/* ---------- Rã-lanterna: o papo acende quando ela canta ---------- */
const BI_RA = materia('#2f9178', 'limo', { varia: .1 }), BI_RA_E = materia('#1d5f5c', 'limo', { varia: .12 }), BI_RA_C = materia('#6cc489', 'musgo_topo', { varia: .08 }), BI_RA_V = materia('#f4e3b0', 'catre_lencol', { varia: .05, topo: .05 }), BI_RA_B = materia('#4a2338', null, { varia: 0, topo: 0 }), BI_LUME = materia('#ffcf3f', null, { luz: .8, varia: .12, topo: 0 }), BI_LUME_F = materia('#f0a63c', 'catre_lencol', { luz: .16, varia: .06, topo: 0 }), BI_IRIS = materia('#ffb63a', null, { luz: .12, varia: .05, topo: 0 });
const BI_MODELO_RA = () => {
  // Perfil achatado em cima e largo embaixo: a rã lê como uma almofada, não como uma bola.
  const P = [[-.5, -.06], [-.4, .3], [-.18, .5], [.18, .5], [.4, .3], [.5, -.06], [.34, -.46], [-.34, -.46]], pele = (i, k) => k === 2 ? BI_RA_E : k === 1 || k === 3 ? BI_RA : k === 0 || k === 4 ? BI_RA_C : BI_RA_V;
  const dedo = (x, z, a, l) => haste([[x, .018, z, .05, .035], [x + Math.sin(a) * l * .6, .016, z - Math.cos(a) * l * .6, .04, .03], [x + Math.sin(a) * l, .02, z - Math.cos(a) * l, .062, .042], [x + Math.sin(a) * (l + .03), .018, z - Math.cos(a) * (l + .03), .03, .025]], (i, k) => i > 1 ? BI_LUME_F : BI_RA_C, OITAVO, [0, 1, 0]);
  return {
    corpo: [...loft('z', [[0, -.04, .31, .16, .1], [0, -.01, .24, .4, .27], [0, .02, .08, .6, .4], [0, .04, -.1, .64, .4]], P, pele),
      // Duas fileiras de lanternas no lombo, menores para trás.
      ...dois([[.13, .225, -.03, .075], [.17, .2, .09, .062], [.14, .15, .2, .05]].flatMap(([x, y, z, r]) => bloco(x, y, z, r, .045, r, BI_LUME, BI_LUME, { b: .014, topo: .7 })))],
    // Cabeça larga com a boca de ponta a ponta. O lábio escuro é o que se lê de longe.
    cabeca: [...loft('z', [[0, .0, .1, .64, .4], [0, .01, -.06, .66, .37], [0, .0, -.17, .54, .29], [0, -.015, -.24, .32, .17]], [[-.5, -.14], [-.42, .28], [-.2, .5], [.2, .5], [.42, .28], [.5, -.14], [.36, -.2], [-.36, -.2]], (i, k) => k === 2 ? BI_RA_E : k === 1 || k === 3 ? BI_RA : BI_RA_C),
      ...loft('y', [[0, -.085, -.03, .62, .4], [0, -.055, -.03, .665, .435]], chanfro(.3), BI_RA_B), ...dois(bloco(.055, .06, -.228, .026, .02, .02, BI_RA_B, BI_RA_B, { b: .005 }))],
    queixo: [...loft('z', [[0, -.02, .12, .58, .14], [0, -.03, -.04, .62, .15], [0, -.02, -.15, .5, .12], [0, -.005, -.215, .3, .07]], CAIXA, (i, k) => k > 1 && k < 4 ? BI_RA_B : BI_RA_V)],
    // Papo cheio: gomos claros com o miolo aceso. O papo murcho é outra peça, sem luz.
    papo: loft('y', [[0, -.175, 0, .12, .11], [0, -.14, 0, .26, .24], [0, -.05, 0, .37, .34], [0, .05, 0, .37, .34], [0, .13, 0, .27, .25], [0, .165, 0, .13, .12]], OITAVO, (i, k) => k % 2 ? BI_LUME : BI_LUME_F),
    prega: loft('y', [[0, -.09, 0, .12, .08], [0, -.04, 0, .3, .17], [0, .05, 0, .3, .17], [0, .09, 0, .16, .1]], OITAVO, (i, k) => k % 2 ? BI_LUME_F : BI_RA_V),
    olho: [...loft('y', [[0, -.09, 0, .15, .15], [0, .0, 0, .2, .19], [0, .075, .005, .17, .16], [0, .11, .01, .08, .08]], OITAVO, (i, k) => i > 1 ? BI_RA_E : BI_RA), ...haste([[.03, .012, -.07, .15, .15], [.045, .012, -.108, .13, .13]], BI_IRIS, OITAVO, [0, 1, 0]), ...olhao(.047, .012, -.106, .1, .115, [.35, .02, -1])],
    coxa: haste([[0, .05, 0, .1, .1], [0, -.03, 0, .165, .18], [0, -.15, 0, .13, .13], [0, -.23, 0, .08, .08]], (i, k) => k > 2 && k < 6 ? BI_RA_C : BI_RA, OITAVO, [0, 0, 1]),
    canela: haste([[0, .03, 0, .08, .08], [0, -.06, 0, .095, .1], [0, -.17, 0, .065, .065], [0, -.23, 0, .055, .055]], (i, k) => i === 1 && k % 2 ? BI_RA_E : BI_RA_C, OITAVO, [0, 0, 1]),
    pe: [...loft('z', [[0, .028, .07, .06, .05], [0, .022, -.02, .1, .045], [0, .014, -.12, .2, .022]], CAIXA, BI_RA_C), ...dedo(-.06, -.06, -.5, .13), ...dedo(0, -.07, 0, .16), ...dedo(.06, -.06, .5, .13)],
    braco: haste([[0, .05, 0, .09, .09], [0, -.02, -.01, .105, .105], [0, -.13, -.02, .075, .075], [0, -.17, -.025, .07, .07]], (i, k) => k > 2 && k < 6 ? BI_RA_V : BI_RA_C, OITAVO, [0, 0, 1]),
    mao: [...dedo(-.015, .02, -.55, .08), ...dedo(0, .01, 0, .1), ...dedo(.015, .02, .55, .08)],
  };
};
function BI_poseRa(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, noar = e.ar, canta = FA_mola(e, 'canta', m.canta > 0 ? 1 : 0, dt, 150, 13), agacha = seguir(e, 'agacha', m.prepara > 0 ? 1 : 0, 26, dt), boia = seguir(e, 'boia', m.boia ? 1 : 0, 9, dt), solta = seguir(e, 'solta', noar > .5 ? 1 : 0, 11, dt), folego = Math.sin(t * 2.3 + s), vy = seguir(e, 'vy', m.v?.[1] || 0, 13, dt);
  const coaxo = canta > .02 ? Math.sin(BI_fase(e, 'coaxo', dt, 15)) * canta : 0, arfa = mistura(.2, trava(vy * .09, -.55, .6), noar) * (1 - boia), chuta = boia ? Math.sin(BI_fase(e, 'nado', dt, 2.5 + e.v * 5)) : 0;
  const poe = sobe => por('corpo', null, 0, sobe + .235 + canta * .035 + folego * .006 * (1 - noar) - agacha * .07 - e.pouso * .05 + noar * .05 - boia * .05, .02, arfa + agacha * .1 + canta * .2 - e.dor * .2, 0, 0, [1 + folego * .008 + e.pouso * .06, 1 - e.pouso * .1, 1]);
  // As pernas empurram: o corpo sobe o que faltar para o ponto mais baixo delas ficar no chão, tanto no impulso quanto no pouso.
  const perna = l => { const chuta_ = boia * mistura(.5, 1, chuta * l * .5 + .5), H = vA.set(l * .2, -.05, .15).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, vira = suave(0, 1, Math.max(solta, chuta_)), [s1, s2] = dobrar(hy, hz, .02, hz - .075 - agacha * .03, .23, .23, 1), a1 = mistura(s1, -1.12, vira), a2 = mistura(s2, -1.38, vira), joelho = hy - .23 * Math.cos(a1), pe = joelho - .23 * Math.cos(a2); return { hx, hy, hz, vira, a1, a2, baixo: Math.min(joelho - .105, pe, pe - Math.sin(vira * 2.7) * .27) }; };
  if (m.chao) e.y0 = m.p[1]; poe(0); const pernas = [perna(1), perna(-1)], sobe = boia < .5 ? trava(-Math.min(...pernas.map(p => p.baixo)) - (m.p[1] - (e.y0 ?? m.p[1])), 0, .5) : 0; poe(sobe);
  por('cabeca', 'corpo', 0, .045, -.12, -arfa * .55 + coaxo * .02 + tique(t, s, 2.1) * .04, tique(t, s + 2, 2.6, 33) * .12 * (1 - canta), 0); por('queixo', 'cabeca', 0, -.1, .0, -canta * .1 - e.dor * .35, 0, 0);
  // Cheio é grande e aceso; vazio, uma prega que só respira.
  const cheio = canta > .28, k = trava(canta, 0, 1.25); por('papo', 'cabeca', 0, -.13 + k * .015, -.1 - k * .1, -canta * .2, 0, 0, .42 + k * .56 + coaxo * .05); por('prega', 'cabeca', 0, -.12, -.09, .1, 0, 0, [1, 1 + folego * .07, 1 + Math.abs(folego) * .1]);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    por('olho' + n, 'cabeca', l * .2, .19, -.04, 0, 0, 0, [l, piscar(t, s + (l > 0 ? 1 : 1.02)) * (1 - e.dor * .5) * (1 - canta * .22), 1]);
    // Perna dobrada de lado quando sentada, esticada para trás no salto e no nado. Entre as duas misturam-se os ângulos: o tornozelo passaria por dentro do quadril.
    const { hx, hy, hz, vira, a1, a2 } = pernas[l > 0 ? 0 : 1], fora = mistura(.62, .22, Math.max(solta, boia));
    por('q' + n, null, hx, hy + sobe, hz, 0, -l * fora, 0); por('x' + n, 'q' + n, 0, 0, 0, a1, 0, 0); por('c' + n, 'x' + n, 0, -.23, 0, a2 - a1, 0, 0); por('p' + n, 'c' + n, 0, -.23, 0, -a2 - vira * 2.7, -l * .12, 0);
    const bx = l * .235, giro = mistura(-.05, noar ? trava(-vy * .16, -1, 1) - .25 : -1.1, Math.max(noar, boia)); por('b' + n, 'corpo', bx, -.05, -.13, giro - arfa - agacha * .3, 0, l * .2); por('m' + n, 'b' + n, 0, -.175, -.02, -giro * (1 - noar * .5), 0, -l * .2);
  }
  return { papo: !cheio, prega: cheio };
}
const BI_RA_LADOS = ['D', 'E'];
ESCULPIDOS.ra = { malhas: BI_MODELO_RA, pose: BI_poseRa, ritmo: () => 1, juntas: { corpo: 'corpo', cabeca: 'cabeca', queixo: 'queixo', papo: 'papo', prega: 'prega', ...Object.fromEntries(BI_RA_LADOS.flatMap(n => [['olho' + n, 'olho'], ['x' + n, 'coxa'], ['c' + n, 'canela'], ['p' + n, 'pe'], ['b' + n, 'braco'], ['m' + n, 'mao']])) } };
// Água por perto que ela aceite: funda ou rasa, mas de brejo. Guardada por um tempo, porque procurar é caro.
function BI_poca(m) { let melhor = null; for (let i = 0; i < 14; i++) { const a = sorte(6.28), d = sorte(1, 9), x = m.p[0] + Math.cos(a) * d, z = m.p[2] + Math.sin(a) * d, y = BI_tona(x, m.p[1], z); if (y !== null && BI_ehBrejo(J.g.coluna(Math.floor(x), Math.floor(z))) && (!melhor || d < melhor[3])) melhor = [x, y, z, d]; } return melhor; }
function BI_iaRa(m, dt, c) {
  const perto = c.dist < (J.j.agacha ? 1.7 : 3.6), susto = m.medo > 0 || perto; if (perto && !(m.medo > 0)) m.medo = 1.8; if (susto) m.pulo = Math.min(m.pulo ?? 0, .3);
  m.canta = susto ? 0 : Math.max(0, (m.canta || 0) - dt); m.pulo = (m.pulo ?? sorte(.6, 2.5)) - dt; if ((m.acha = (m.acha || 0) - dt) <= 0) { m.acha = sorte(1.5, 3); m.poca = BI_poca(m); }
  // Uma começa e as vizinhas respondem. De dia o coro é raro.
  if (!susto && (m.coro = (m.coro ?? sorte(2, 9)) - dt) <= 0) { m.coro = R.noite > .4 ? sorte(4, 9) : sorte(12, 26); m.canta = sorte(1.4, 2.4); if (c.dist < 26) efeito('ra', .8 * (1 - c.dist / 28)); for (const o of J.mobs) if (o.t === 'ra' && o !== m && !(o.canta > 0) && o.coro > .9 && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < 13) o.coro = sorte(.35, .9); }
  m.sobe = (m.sobe || 0) - dt; const tona = NIVEL[J.m.get(c.cx, Math.floor(m.p[1] + .05), c.cz)] && !(m.sobe > 0) ? BI_tona(...m.p) : null; m.boia = tona !== null;
  if (m.boia) { // na água só os olhos e o lombo ficam de fora; depois de um tempo, volta para a beira
    m.molho = (m.molho ?? sorte(4, 10)) - dt; if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = .7; m.margem = acharMargem(m); } let vel = .35;
    if (susto) { vel = 2.4; m.alvoYaw = Math.atan2(c.dx, c.dz); } else if (m.molho <= 0 && m.margem) { vel = 1.3; m.alvoYaw = Math.atan2(m.p[0] - m.margem[0], m.p[2] - m.margem[1]); } else if (m.pensa <= 0) { m.pensa = sorte(1.5, 4); m.alvoYaw = sorte(6.28); }
    BI_virar(m, dt, 5); const k = Math.min(1, dt * 3); m.v[0] += (-Math.sin(m.yaw) * vel - m.v[0]) * k; m.v[2] += (-Math.cos(m.yaw) * vel - m.v[2]) * k; m.v[1] += ((tona - .3 - m.p[1]) * 5 - m.v[1]) * Math.min(1, dt * 7);
    const topou = BI_andar(m, dt); m.chao = true; if (topou[0] || topou[2]) { if (susto || m.molho <= 0) { m.sobe = .45; m.boia = m.chao = false; m.v = [-Math.sin(m.yaw) * 2.4, SOLIDO[J.m.get(Math.floor(m.p[0] - Math.sin(m.yaw) * .8), Math.floor(tona) + 1, Math.floor(m.p[2] - Math.cos(m.yaw) * .8))] ? 8.6 : 6.6, -Math.cos(m.yaw) * 2.4]; } else m.alvoYaw += 2.2; } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
  }
  BI_virar(m, dt, m.chao ? 9 : 2);
  if (m.chao) {
    m.molho = null; m.v[0] = m.v[2] = 0;
    if (m.prepara > 0) { if ((m.prepara -= dt) <= 0) { const f = susto ? 5.2 : sorte(1.7, 2.7); m.v = [-Math.sin(m.yaw) * f, m.barrado ? 8 : susto ? 6.4 : sorte(4.4, 5.4), -Math.cos(m.yaw) * f]; m.barrado = false; m.pulo = susto ? sorte(.05, .16) : sorte(1.4, 4.5); m.pulou = true; } }
    else if (m.pulo <= 0 && !(m.canta > 0)) {
      const longe = m.poca ? m.poca[3] : 99, paraAgua = m.poca && Math.atan2(m.p[0] - m.poca[0], m.p[2] - m.poca[2]); m.alvoYaw = susto ? (m.poca && Math.abs(voltas(paraAgua - Math.atan2(c.dx, c.dz))) < 1.9 ? paraAgua : Math.atan2(c.dx, c.dz) + sorte(-.5, .5)) : longe > 4 && m.poca ? paraAgua + sorte(-.5, .5) : m.yaw + sorte(-1.6, 1.6);
      if (susto && m.barrado) m.alvoYaw += sorte(-1.5, 1.5); m.prepara = susto ? .09 : .2;
    }
  }
  const noar = !m.chao || m.pulou; m.pulou = false; m.v[1] = Math.max(-40, m.v[1] - 26 * dt); const topou = BI_andar(m, dt); if (noar && (topou[0] || topou[2])) { m.barrado = true; if (!susto && Math.random() < .5) m.alvoYaw += sorte(1.4, 2.6); } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
}
// Beira de verdade: chão seco com água de brejo ou lodo a até quatro blocos.
const BI_naBeira = l => { const c = J.g.coluna(l.x, l.z); if (NIVEL[J.m.get(l.x, l.y - 1, l.z)] || !BI_fora(l.x, l.z)) return false; if (BI_ehPantano(c)) return !!BI_perto(l.x, l.z, 4, (x, z) => J.m.get(x, J.g.coluna(x, z).h, z) === B.lodo_toxico); return !!BI_perto(l.x, l.z, 4, (x, z) => NIVEL[J.m.get(x, BI_MAR, z)] && BI_ehBrejo(J.g.coluna(x, z))); };
FA_criar('ra', { n: 'Rã-lanterna', um: 'uma Rã-lanterna', teto: 7, bando: [2, 4], vida: 5, l: .28, h: .5, vel: 1.6, xp: 2, voz: [190, 150], cai: [['musgo_lume', 0, 1], ['carne_crua', 0, 1]], ia: BI_iaRa, nasce: l => BI_naBeira(l) ? 3 : 0, pecas: FA_cores('#2f9178', '#6cc489', '#ffcf3f') }, 'Quando uma canta, o papo acende e o brejo inteiro responde. Some na água ao primeiro passo mais forte.', 'Beira dos brejos do Bosque e do lodo do Pântano');
