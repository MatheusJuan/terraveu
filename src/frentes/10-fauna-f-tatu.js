/* ---------- Tatu de pedra: um calhau que resolveu andar ---------- */
const FA_PED = materia('#a8937c', 'rocha', { varia: .2 }), FA_PED_C = materia('#d6c6a8', 'rocha', { varia: .16 }), FA_PED_E = materia('#75645a', 'rocha', { varia: .18 }), FA_LIQ = materia('#e0a13f', 'relva_topo', { varia: .14 }), FA_COURO_T = materia('#d29c86', 'areia', { varia: .1 }), FA_COURO_TE = materia('#a8705f', 'areia', { varia: .1 });
const FA_ARCO = [[-.5, -.42], [-.48, .0], [-.32, .34], [0, .5], [.32, .34], [.48, .0], [.5, -.42]];
const FA_TATU = () => {
  // Uma faixa do casco: a borda de trás é clara e passa por cima da seguinte.
  const faixa = (z, c, w0, w1, h0, h1, y0 = 0, y1 = 0) => loft('z', [[0, y0, z, w0 * .95, h0 * .95], [0, y0, z + c * .2, w0, h0], [0, y1, z + c * .85, w1 * 1.02, h1 * 1.02], [0, y1, z + c, w1 * .95, h1 * .95]], FA_ARCO, (i, k) => k === 6 ? FA_PED_E : i === 2 ? FA_PED_C : k === 0 || k === 5 ? FA_PED_E : (i + k) % 3 ? FA_PED : FA_PED_E), placa = (x, y, z, r, m = FA_PED_C, w = .1) => move3(bloco(0, 0, 0, w, .05, w, m, FA_PED, { b: .018, topo: .7 }), x, y, z, 0, 0, r);
  // Enrolado: nove gomos em volta de um miolo escuro, como uma laranja de pedra.
  const R = .3, gomo = (a0, a1, m, m2, sobra = 0) => tubo(Array.from({ length: 7 }, (_, i) => { const f = .14 + i / 6 * (Math.PI - .28), x = Math.cos(f) * R * .94, q = Math.sin(f) * (R + sobra); return [[a0, .74], [a0, .97], [a0 * .72 + a1 * .28, 1.03], [a0 * .28 + a1 * .72, 1.03], [a1, .97], [a1, .74]].map(([a, k]) => [x, Math.cos(a) * q * k, Math.sin(a) * q * k]); }), (i, k) => k === 1 || k === 3 ? m2 : k === 2 ? (i % 2 ? m : FA_PED) : FA_PED_E);
  const bola = [...loft('y', [[0, -.24, 0, .16, .16], [0, -.15, 0, .4, .4], [0, 0, 0, .5, .5], [0, .15, 0, .4, .4], [0, .24, 0, .16, .16]], OITAVO, FA_COURO_TE), ...Array.from({ length: 9 }, (_, i) => gomo(i * .698 + .035, i * .698 + .663, i === 4 ? FA_PED_C : i % 3 ? FA_PED : FA_PED_E, i % 2 ? FA_PED_C : FA_PED, i % 4 === 0 ? .012 : 0)).flat(), ...[[.06, 1.0], [-.08, 3.1], [.1, 5]].flatMap(([x, a]) => move3(bloco(0, 0, 0, .12, .03, .1, FA_LIQ, FA_LIQ, { b: .012 }), x, Math.cos(a) * R * .99, Math.sin(a) * R * .99, a, 0, 0))];
  const orelha = haste([[0, -.02, 0, .05, .035], [.02, .06, .01, .085, .035], [.03, .13, .02, 0, 0]], FA_COURO_T, LOSANGO, [.2, 0, 1]);
  return {
    barriga: loft('z', [[0, -.02, -.34, .24, .2], [0, -.05, -.2, .42, .26], [0, -.06, .1, .46, .27], [0, -.03, .32, .28, .2]], OITAVO, (i, k) => k > 3 ? FA_COURO_T : FA_COURO_TE),
    frente: [...faixa(-.38, .2, .36, .52, .28, .37, .0, .02), ...placa(0, .185, -.26, 0), ...dois(placa(.13, .15, -.24, -.5)), ...placa(.05, .2, -.21, 0, FA_LIQ, .08)],
    faixa: faixa(-.05, .115, .54, .55, .385, .385),
    tras: [...faixa(0, .15, .55, .5, .385, .36), ...faixa(.12, .17, .48, .3, .35, .22, -.005, -.04), ...placa(0, .19, .07, 0), ...dois(placa(.14, .155, .08, -.5)), ...placa(-.06, .165, .17, .2, FA_LIQ, .09)],
    cabeca: [...loft('z', [[0, .0, .1, .14, .14], [0, .01, .0, .21, .19], [0, .0, -.1, .17, .15], [0, -.03, -.22, .085, .085], [0, -.045, -.31, .055, .055]], OITAVO, (i, k) => k > 3 ? FA_COURO_T : FA_COURO_TE), ...bloco(0, -.044, -.315, .05, .045, .03, OLHO, OLHO, { b: .01 }), ...loft('z', [[0, .085, .05, .12, .03], [0, .115, -.02, .19, .05], [0, .075, -.12, .13, .04], [0, .035, -.18, .06, .02]], CAIXA, (i, k) => k % 2 ? FA_PED_C : FA_PED)],
    olhos: dois(olhao(.088, 0, 0, .045, .06, [1, .1, -.7])), orelhaD: orelha, orelhaE: espelha(orelha),
    cauda: [0, .09, .18, .27].flatMap((z, i) => loft('z', [[0, -i * .008, z, .13 - i * .03, .12 - i * .028], [0, -i * .008, z + .08, .15 - i * .032, .14 - i * .03], [0, -i * .008, z + .1, .1 - i * .028, .1 - i * .026]], OITAVO, (q, k) => q ? FA_PED_C : k > 4 ? FA_PED_E : FA_PED)),
    perna: loft('y', [[0, .1, 0, .1, .12], [0, .0, 0, .13, .15], [0, -.1, 0, .1, .11], [0, -.135, 0, .09, .1]], OITAVO, FA_COURO_TE), pe: [...loft('y', [[0, .06, .0, .09, .1], [0, .03, -.01, .12, .14], [0, 0, -.012, .12, .15]], OITAVO, FA_COURO_T), ...[-.038, 0, .038].flatMap(x => ponta([x, .025, -.07], [x * 1.15, .004, -.135], .034, .035, FA_PED_C, [0, 1, 0]))], bola,
  };
};
function FA_poseTatu(e, m, t, por, M) {
  const dt = FA_passou(e, t), k = FA_mola(e, 'enrola', m.bola > 0 ? 1 : 0, dt, 330, 24), s = e.s, anda = suave(.1, .7, e.v), ph = e.fase, onda = Math.sin(VOLTA * ph), q = trava(k), bebe = m.filhote > 0, folego = Math.sin(t * 1.9 + s), p = pastar(t * 1.2, s, e) * (1 - q);
  if (k > .55) { // rola pela distância de verdade
    const d = Math.hypot(m.p[0] - (e.bx ?? m.p[0]), m.p[2] - (e.bz ?? m.p[2])); if (d < 1) e.gira = (e.gira || 0) - d / .3; const a = .82 + .18 * trava((k - .55) / .45) + Math.max(0, k - 1) * .3; por('bola', null, 0, .3 * a, 0, e.gira || 0, 0, e.dor * Math.sin(t * 50) * .06, a);
  } else e.gira = Math.round((e.gira || 0) / VOLTA) * VOLTA; e.bx = m.p[0]; e.bz = m.p[2];
  const curva = q * .9; por('barriga', null, 0, .3 + anda * Math.abs(onda) * .012 - q * .06 + folego * .003 - e.pouso * .04, 0, p * -.05, anda * onda * .04, anda * onda * .03, [1, 1 - q * .15, 1 - q * .35]); por('frente', 'barriga', 0, .03, q * .06, curva * -.6 + folego * .01, 0, 0); for (let i = 0; i < 3; i++) por('f' + i, 'barriga', 0, .035 + q * .05, -.13 + i * .1, curva * (-.25 + i * .25), 0, 0, 1 + (i % 2) * .012); por('tras', 'barriga', 0, .03, .165 - q * .05, curva * .65 - folego * .01, 0, 0);
  por('cabeca', 'barriga', 0, -.0 - p * .05 - q * .1, -.38 + q * .16, -.1 - p * .5 - q * 1.5 + p * Math.sin(t * 13) * .05 + e.dor * .3, (1 - anda) * (1 - q) * tique(t, s, 2.1) * .5, 0, bebe ? 1.16 : 1); por('olhos', 'cabeca', 0, .025, -.09, 0, 0, 0, [1, q > .2 ? .15 : piscar(t, s), 1]); for (const [l, n] of [[1, 'D'], [-1, 'E']]) por('orelha' + n, 'cabeca', l * .07, .08, .05, -.15 - anda * .2, l * tique(t, s + l, 1.1, 37) * .3, -l * .3);
  por('cauda', 'barriga', 0, -.02, .4 - q * .12, .28 + q * 1.6 + Math.sin(t * 1.3 + s) * .05, onda * .16 * anda, 0);
  for (const [l, r] of quatroPatas) { const u = passo(ph + (l > 0 === !r ? 0 : .5) + r * .08, .6, e.passada * .6), n = r + '' + l, y = u.y * .08 * anda + e.ar * .05, z = (r ? .19 : -.2) + u.z; por('pe' + n, null, l * .15, y, z, u.chao ? 0 : -.4 * Math.sin(u.k * Math.PI) * anda, l * -.1, 0, 1 - q * .4); por('p' + n, null, l * .15, .185 + (y) * .6, (r ? .19 : -.2) + u.z * .5, 0, 0, 0, 1 - q * .4); }
  if (k > .55) { const f = {}; for (const j in ESCULPIDOS.tatu.juntas) if (j !== 'bola') f[j] = 1; return f; } return { bola: 1 };
}
ESCULPIDOS.tatu = { malhas: FA_TATU, pose: FA_poseTatu, ritmo: v => 2.6 + v * .9, juntas: { barriga: 'barriga', frente: 'frente', ...FA_juntas([], ''), f0: 'faixa', f1: 'faixa', f2: 'faixa', tras: 'tras', cabeca: 'cabeca', olhos: 'olhos', orelhaD: 'orelhaD', orelhaE: 'orelhaE', cauda: 'cauda', bola: 'bola', ...Object.fromEntries(FA_QUATRO.flatMap(n => [['pe' + n, 'pe'], ['p' + n, 'perna']])) } };
// Assustado, enrola e sai rolando para longe de quem chegou. Enrolado quase não se machuca, e uma pancada o joga adiante.
function FA_iaTatu(m, dt, c) {
  const j = J.j; if (!(m.bola > 0)) { const susta = j.agacha ? 1.3 : 3; if (c.nada || !(m.medo > 0 || m.dor > 0 || !m.manso && c.dist < susta)) return false; m.bola = 3; m.rola = true; const n = c.dh || 1; if (m.chao) { m.v[0] -= c.dx / n * 4.6; m.v[2] -= c.dz / n * 4.6; } Som.bloco(B.rocha, true); }
  m.bola -= dt; m.medo = 0; if (m.bola <= 0 && c.dist < 5 && !m.manso && !j.agacha) m.bola = .6; if (m.bola <= 0 || c.nada) { m.bola = 0; return false; }
  // Bola: conserva o embalo, quica de leve na parede e para aos poucos.
  const f = 1 - Math.min(1, dt * (m.chao ? .9 : .1)); m.v[0] *= f; m.v[2] *= f; const v = Math.hypot(m.v[0], m.v[2]); if (v > .15) m.yaw = m.alvoYaw = Math.atan2(-m.v[0], -m.v[2]); m.v[1] = Math.max(-40, m.v[1] - 26 * dt);
  for (const a of [0, 2]) if (eixo(m, a, m.v[a] * dt)) { m.v[a] *= -.45; if (v > 2) Som.bloco(B.rocha, false); } m.chao = false; const cai = m.v[1]; if (eixo(m, 1, cai * dt)) { if (cai < 0) m.chao = true; m.v[1] = cai < -4 ? -cai * .3 : 0; } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
}
FA_criar('tatu', { n: 'Tatu de pedra', teto: 4, bando: [1, 1], vida: 12, l: .3, h: .56, vel: 1.2, xp: 3, voz: [240, 170], cai: [['pedra', 1, 3], ['couro', 0, 1]], ia: FA_iaTatu, come: ['cogu_amargo', 'bagas', 'racao'], pecas: FA_cores('#a8937c', '#d6c6a8', '#75645a'),
  aoFerir: (m, d) => m.bola > 0 ? d * .25 : d }, 'Vira uma bola de pedra quando alguém chega perto, e aí quase nada o machuca. Uma pancada o manda rolando.', 'Rocha à mostra, nos Picos e na serra');
