/* ---------- Sanguessuga do brejo: ergue a boca da água antes de saltar ---------- */
const BI_VINHO = materia('#7a2f49', 'lodo', { varia: .12 }), BI_VINHO_E = materia('#451a36', 'lodo', { varia: .14 }), BI_VINHO_C = materia('#c9667a', 'catre_lencol', { varia: .08 }), BI_FAIXA = materia('#f0a035', 'catre_lencol', { luz: .1, varia: .08 }), BI_GULA = materia('#ff8d8f', 'catre_lencol', { luz: .08, varia: .06 });
const BI_SANGUESSUGA = () => {
  // Anel gordo no meio: visto de longe, o corpo é uma fileira de gomos, e a faixa âmbar corre dos dois lados.
  const P = chanfro(.36), pele = (i, k) => k === 0 || k === 4 ? BI_FAIXA : k > 4 ? BI_VINHO_C : k === 2 ? BI_VINHO_E : BI_VINHO, anel = (z, r, l) => loft('z', [[0, 0, z - l * .5, r * 1.6, r * 1.45], [0, 0, z - l * .18, r * 2.1, r * 1.9], [0, 0, z + l * .18, r * 2.1, r * 1.9], [0, 0, z + l * .5, r * 1.6, r * 1.45]], P, pele);
  return {
    cabeca: [...loft('z', [[0, 0, .1, .19, .17], [0, 0, .0, .245, .22], [0, 0, -.1, .25, .23], [0, 0, -.17, .29, .27], [0, 0, -.2, .27, .25]], P, (i, k) => i === 3 ? BI_VINHO_C : pele(i, k)), ...loft('z', [[0, 0, -.12, .12, .11], [0, 0, -.203, .22, .2]], OITAVO, BI_GULA), ...loft('z', [[0, 0, -.13, .08, .075], [0, 0, -.206, .1, .095]], OITAVO, OCO),
      // Coroa de dentes virada para dentro.
      ...Array.from({ length: 8 }, (_, i) => { const a = i * .7854 + .39, x = Math.sin(a), y = Math.cos(a); return ponta([x * .108, y * .1, -.2], [x * .05, y * .046, -.225], .035, .026, BI_DENTE, [0, 0, 1]); }).flat(),
      ...dois([...bloco(.075, .105, -.06, .07, .05, .07, BI_VINHO_E, BI_VINHO_E, { b: .016, topo: .8 }), ...olhao(.09, .125, -.08, .052, .06, [.7, .5, -1])])],
    gomo: [...anel(.0, .105, .13), ...anel(.12, .1, .12)],
    rabo: [...anel(.0, .078, .12), ...loft('z', [[0, 0, .05, .11, .1], [0, 0, .12, .08, .07], [0, 0, .16, .15, .14], [0, 0, .185, .13, .12]], P, (i, k) => i > 1 ? BI_VINHO_C : pele(i, k))],
  };
};
const BI_GOMOS = ['g1', 'g2', 'g3'];
function BI_poseSanguessuga(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, g = m.golpe ? m.d.golpes[m.golpe] : null, ergue = FA_mola(e, 'ergue', g && m.golpeT < g.arma ? 1 : 0, dt, 170, 16), salta = seguir(e, 'salta', g && m.golpeT >= g.arma && m.golpeT < g.arma + g.corre ? 1 : 0, 14, dt), presa = seguir(e, 'presa', m.presa > 0 ? 1 : 0, 9, dt), cheia = seguir(e, 'cheia', m.cheia || 0, 3, dt), nada = seguir(e, 'nadando', m.nadando ? 1 : 0, 5, dt) * (1 - presa), seca = 1 - Math.max(nada, presa);
  // A onda é de cima para baixo e cresce para a cauda. No fundo ela só respira, como uma sanfona.
  const f = BI_fase(e, 'onda', dt, 3 + e.v * 2.6 + ergue * 3), onda = k => Math.sin(f - k) * (nada * .3 + .05) * (1 - ergue * .5) * (1 - salta * .8), gole = BI_fase(e, 'gole', dt, 7), incha = k => 1 + cheia * .35 + presa * Math.max(0, Math.sin(gole - k)) * .16 + seca * Math.sin(t * 1.6 + s - k) * .04;
  por('cabeca', null, 0, .14 + ergue * .2 + onda(-.6) * .12 * nada, -.26 + ergue * .16, ergue * .75 + salta * .1 + onda(0) * .7 - presa * .15 + e.dor * .4, Math.sin(t * .8 + s) * .1 * (1 - presa), 0, 1 + ergue * .12 + Math.sin(t * 17) * .025 * ergue);
  // A escala do pai passa para o filho: cada gomo desconta a do anterior.
  let pai = 'cabeca', antes = 1; BI_GOMOS.forEach((n, i) => { const q = incha(i * .9) * (1 - i * .07), k = q / antes; antes = q; por(n, pai, 0, 0, i ? .24 : .14, onda(.9 + i * .9) - (i === 0 ? ergue * .1 : i === 1 ? ergue * .22 : i === 2 ? ergue * .3 : 0) + presa * (i ? .3 : .15) + salta * -.05, Math.sin(t * .8 + s - i) * .1 * seca, 0, [k, k, 1]); pai = n; });
  por('rabo', pai, 0, 0, .22, onda(3.6) * 1.2 + presa * .3, Math.sin(t * .8 + s - 3) * .14 * seca, 0, [1 / antes, 1 / antes, 1]);
}
ESCULPIDOS.sanguessuga = { malhas: BI_SANGUESSUGA, pose: BI_poseSanguessuga, ritmo: () => 1, juntas: { cabeca: 'cabeca', g1: 'gomo', g2: 'gomo', g3: 'gomo', rabo: 'rabo' } };
function BI_soltar(m) { m.presa = 0; m.golpe = null; m.espera = 3; m.farta = sorte(4, 7); const j = J.j; m.v = [Math.sin(j.yaw) * -3, 2.5, Math.cos(j.yaw) * -3]; }
function BI_iaSanguessuga(m, dt, c) {
  const j = J.j, agua = BI_molhado(m), tona = agua ? BI_tona(...m.p) : null; m.nadando = agua; m.farta = Math.max(0, (m.farta || 0) - dt); m.cheia = Math.max(0, (m.cheia || 0) - (m.presa > 0 ? 0 : dt * .06));
  if (m.presa > 0) { // grudada no peito: bebe uma vez por segundo. Bater nela, sair da água por um tempo ou esperar ela encher solta
    m.presa -= dt; m.seca = NIVEL[J.m.get(Math.floor(j.p[0]), Math.floor(j.p[1] + .2), Math.floor(j.p[2]))] ? 0 : (m.seca || 0) + dt; const s = Math.sin(j.yaw), k = Math.cos(j.yaw); m.p = [j.p[0] - s * .55 + k * .22, j.p[1] + .85, j.p[2] - k * .55 - s * .22]; m.v = [0, 0, 0]; m.yaw = m.alvoYaw = j.yaw + Math.PI;
    if ((m.gole = (m.gole || 0) - dt) <= 0) { m.gole = 1; const v = j.vida; ferir(1, 'foi vencido por uma Sanguessuga do brejo'); if (j.vida < v) { m.vida = Math.min(m.d.vida, m.vida + 1); m.cheia = Math.min(1, (m.cheia || 0) + .26); } }
    if (m.dor > 0 || m.presa <= 0 || m.seca > 2.2 || J.estado === 'morto' || J.criativo) BI_soltar(m); FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
  }
  const g = m.golpe && m.d.golpes[m.golpe], molhado = NIVEL[J.m.get(Math.floor(j.p[0]), Math.floor(j.p[1] + .1), Math.floor(j.p[2]))], alcanca = j.barco == null && !m.farta && (molhado || c.dh < 2.6 && Math.abs(c.dy) < 1.8), caca = FA_caca(m, dt, c, 10, 18, 4) && alcanca;
  if (g) { // boca para fora d'água e bolhas: é o aviso. Depois salta reto para onde a presa estava
    if (m.golpeT < g.arma) { if (m.golpeT < g.arma - .2) FA_olhar(m, c.dx, c.dz); BI_virar(m, dt, 9); m.v = [m.v[0] * .9, tona !== null ? (tona - .32 - m.p[1]) * 6 : m.v[1] - 20 * dt, m.v[2] * .9]; BI_andar(m, dt); if (tona !== null && Math.random() < dt * 26) part(m.p[0] + sorte(-.3, .3), tona + .03, m.p[2] + sorte(-.3, .3), [.85, .95, 1], { v: [0, sorte(.5, 1.5), 0], g: 5, vida: .5, tam: .07, brilho: .3 }); const n = Math.hypot(c.dx, c.dz) || 1; if (m.golpeT < g.arma - .2 || !m.risco) m.risco = [c.dx / n, c.dz / n, trava(n * 1.9, 3.2, 6.5)]; } else { if (!m.saltou) { m.saltou = true; m.v = [m.risco[0] * m.risco[2], trava(c.dy * 2 + 4.4, 3.4, 6.5), m.risco[1] * m.risco[2]]; if (c.dist < 18) efeito('pescou', .35); } m.v[1] -= (BI_molhado(m) && m.golpeT > g.arma + .15 ? 6 : 15) * dt; BI_andar(m, dt); }
    FA_golpear(m, dt, c); if (!m.golpe) m.saltou = false; FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
  }
  if (!agua) { // em terra ela se arrasta para a água mais perto
    if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = 1; m.poca = null; for (let i = 0, d = 99; i < 24; i++) { const a = sorte(6.28), r = sorte(1, 12), x = m.p[0] + Math.cos(a) * r, z = m.p[2] + Math.sin(a) * r; if (r < d && BI_tona(x, m.p[1], z) !== null) { d = r; m.poca = [x, z]; } } } if (m.poca) m.alvoYaw = Math.atan2(m.p[0] - m.poca[0], m.p[2] - m.poca[1]); FA_mover(m, dt, m.poca ? .8 : 0, { ...c, nada: false }, { gira: 4 }); return true;
  }
  let quer; if (caca) { const n = Math.hypot(c.dx, c.dz) || 1, vel = n > 1.9 ? m.d.vel : -.6; quer = [c.dx / n * vel, trava((Math.min(tona ?? m.p[1], j.p[1] + .8) - .6 - m.p[1]) * 2, -1.5, 1.5), c.dz / n * vel]; if (m.espera <= 0 && n < 3.4 && Math.abs(c.dy) < 2.2 && FA_alcanca(m)) { FA_armar(m, 'bote'); m.risco = null; if (c.dist < 16) efeito('sanguessuga', .7); } }
  else { if (m.pensa <= 0) { m.pensa = sorte(2.5, 6); m.passeia = Math.random() < .6 || m.farta > 0; m.rumo = m.farta > 0 ? Math.atan2(c.dx, c.dz) : sorte(6.28); } const v = m.passeia ? .7 + (m.farta > 0 ? 1.6 : 0) : 0; quer = [-Math.sin(m.rumo || 0) * v, -.8, -Math.cos(m.rumo || 0) * v]; }
  if (BI_nadar(m, dt, quer, { gira: caca ? 6 : 2.5 }) && !caca) { m.rumo = (m.rumo || 0) + 2.1; m.pensa = Math.max(m.pensa, 1); } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
}
FA_criar('sanguessuga', { n: 'Sanguessuga do brejo', um: 'uma Sanguessuga do brejo', mau: true, aguentaSol: true, teto: 5, vida: 8, l: .2, h: .36, vel: 2.3, dano: 2, xp: 6, voz: [160, 90], cai: [['essencia', 0, 1], ['couro', 0, 1]], ia: BI_iaSanguessuga, golpes: { bote: { arma: .85, corre: .7, volta: 1.5, alcance: .95, dano: 1, empurra: 0, pausa: 1.6, efeito: m => { m.presa = 5.2; m.gole = 1; m.seca = 0; m.golpe = null; } } }, pecas: FA_cores('#7a2f49', '#f0a035', '#c9667a') }, 'Ergue a boca para fora da água antes de saltar. Se grudar, bata nela ou saia do brejo: fora da água ela não aguenta.', 'Água dos brejos do Bosque rubro');
// No fundo dos brejos, longe da vista. De noite há mais.
BI_NASCEM.push({ t: 'sanguessuga', tenta() {
  if (Math.random() > (R.noite > .4 ? .5 : .2)) return null; const j = J.j; for (let i = 0; i < 5; i++) { const a = sorte(6.28), d = sorte(16, 36), x = Math.floor(j.p[0] + Math.cos(a) * d), z = Math.floor(j.p[2] + Math.sin(a) * d); if (!J.m.chunk(x >> 4, z >> 4)) continue; const c = J.g.coluna(x, z), y = c.h + 1; if (!BI_ehBrejo(c) || c.h > BI_MAR - 2 || !BI_naAgua(x, y, z) || !BI_naAgua(x, y + 1, z) || Math.hypot(x + .5 - j.p[0], y - j.p[1], z + .5 - j.p[2]) < 15) continue; return criarMob('sanguessuga', [x + .5, y + .05, z + .5]); } return null;
} });
