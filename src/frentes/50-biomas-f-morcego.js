/* ---------- Morcego de prisma: pendurado, passa por cristal do teto ---------- */
const BI_PELO = materia('#76508f', 'catre_lencol', { varia: .1 }), BI_PELO_E = materia('#4d3568', 'catre_lencol', { varia: .12 }), BI_PELO_C = materia('#bd8ec2', 'catre_lencol', { varia: .08 }), BI_OSSO = materia('#33224a', 'casca_rubra', { varia: .1 }), BI_VID1 = materia('#6c4be6', 'gelo', { luz: .3, varia: .3, topo: .05 }), BI_VID2 = materia('#e04fbf', 'gelo', { luz: .3, varia: .3, topo: .05 }), BI_VID3 = materia('#ffa348', 'gelo', { luz: .3, varia: .25, topo: .05 }), BI_AMBAR = materia('#ffb84a', null, { luz: .3, varia: .05, topo: 0 }), BI_OUVE = materia('#f26fb8', 'catre_lencol', { luz: .12, varia: .08 }), BI_DENTE = materia('#fff3e2', null, { varia: 0 });
// Placa fina com as duas faces: cada gomo da asa é um vidro de cor própria, do violeta da raiz ao dourado da ponta.
const BI_placa = (pts, m, e = .014) => { const c = pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), t = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; t.push({ v: [a, b, c], m }, { v: [c, b, a].map(p => [p[0], p[1] - e, p[2]]), m }); }); return t; };
const BI_MORCEGO = () => {
  const osso = (a, b, w = .028) => haste([[...a, w, w], [...a.map((v, i) => (v + b[i]) / 2 + (i === 1 ? .012 : 0)), w * .8, w * .8], [...b, w * .35, w * .35]], BI_OSSO, OITAVO, [0, 1, 0]);
  return {
    corpo: [...loft('z', [[0, 0, .2, .07, .08], [0, .0, .12, .17, .17], [0, .0, .0, .24, .23], [0, .01, -.1, .25, .25], [0, .015, -.17, .15, .16]], OITAVO, (i, k) => k > 4 ? BI_PELO_C : k === 2 ? BI_PELO_E : BI_PELO), ...[[-.08, .1], [0, .12], [.08, .1]].flatMap(([x, r]) => ponta([x, -.05, -.13], [x * 1.2, -.15, -.08], r, .05, BI_PELO_C, [0, 0, 1])), ...dois(haste([[.05, -.06, .15, .04, .04], [.06, -.12, .2, .03, .03], [.055, -.15, .17, 0, 0]], BI_OSSO, OITAVO, [1, 0, 0]))],
    cabeca: [...loft('z', [[0, .0, .06, .18, .18], [0, .015, -.03, .31, .27], [0, .005, -.12, .26, .21], [0, -.025, -.18, .13, .11]], OITAVO, (i, k) => k > 4 ? BI_PELO_C : k === 2 ? BI_PELO_E : BI_PELO),
      // Focinho curto com uma folha de cristal, e dois dentes que aparecem sempre.
      ...haste([[0, -.01, -.18, .06, .03], [0, .04, -.2, .07, .03], [0, .095, -.185, 0, 0]], BI_AMBAR, LOSANGO, [0, 0, 1]), ...dois(ponta([.03, -.07, -.165], [.032, -.125, -.17], .028, .024, BI_DENTE, [0, 0, 1])), ...bloco(0, -.025, -.19, .05, .03, .02, BI_OSSO, BI_OSSO, { b: .006 })],
    olhos: dois([...haste([[.09, 0, -.1, .125, .125], [.116, 0, -.13, .11, .11]], BI_AMBAR, OITAVO, [0, 1, 0]), ...olhao(.116, 0, -.129, .072, .086, [.75, .05, -1])]),
    orelha: [...haste([[0, -.02, 0, .1, .05], [.03, .09, .0, .19, .06], [.075, .22, .015, .17, .045], [.12, .36, .04, 0, 0]], (i, k) => k < 2 ? BI_PELO_E : BI_PELO, LOSANGO, [.2, 0, 1]), ...haste([[.012, .02, -.03, .05, .015], [.036, .1, -.038, .11, .02], [.075, .21, -.018, .095, .018], [.112, .32, .018, 0, 0]], BI_OUVE, LOSANGO, [.2, 0, 1])],
    asa1: [...osso([0, 0, 0], [.32, .05, -.06], .042), ...BI_placa([[0, 0, -.02], [.16, .03, -.045], [.17, .01, .17], [.02, -.005, .16]], BI_VID1), ...BI_placa([[.16, .03, -.045], [.32, .05, -.06], [.33, .015, .22], [.17, .01, .17]], BI_VID1), ...osso([.32, .05, -.06], [.33, .02, .22], .02)],
    asa2: [...osso([0, 0, 0], [.4, .0, -.02], .034), ...osso([0, 0, 0], [.36, -.02, .2], .022), ...osso([0, 0, 0], [.2, -.03, .3], .02), ...BI_placa([[0, 0, 0], [.4, 0, -.02], [.43, -.01, .09], [.36, -.02, .2]], BI_VID3), ...BI_placa([[0, 0, 0], [.36, -.02, .2], [.27, -.03, .22], [.2, -.03, .3]], BI_VID2), ...BI_placa([[0, 0, 0], [.2, -.03, .3], [.1, -.035, .24], [.01, -.03, .28]], BI_VID2), ...ponta([0, .005, -.02], [.03, .06, -.07], .03, .03, BI_DENTE, [0, 1, 0])],
  };
};
function BI_poseMorcego(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, dorme = seguir(e, 'dorme', m.dorme ? 1 : 0, m.dorme ? 5 : 9, dt), g = m.golpe ? m.d.golpes[m.golpe] : null, avisa = seguir(e, 'avisa', g && m.golpeT < g.arma ? 1 : 0, 14, dt), mergulha = seguir(e, 'mergulha', g && m.golpeT >= g.arma && m.golpeT < g.arma + g.corre ? 1 : 0, 12, dt), solto = (1 - dorme), folego = Math.sin(t * 1.3 + s), vy = seguir(e, 'vy', m.v?.[1] || 0, 8, dt), vira = seguir(e, 'vira', trava(voltas((m.alvoYaw ?? m.yaw ?? 0) - (m.yaw ?? 0)), -1, 1), 6, dt);
  // Bate asa somando a fase; no mergulho as asas param recolhidas, no aviso ficam abertas e altas.
  const f = BI_fase(e, 'batida', dt, 12.5 + avisa * 3) + s, bate = Math.sin(f) * .72 * (1 - mergulha * .9) * (1 - avisa * .35) + .12 + avisa * .55 - mergulha * .15, ponta_ = Math.sin(f - 1.05) * .6 * (1 - mergulha) + avisa * .3;
  por('raiz', null, 0, mistura(.24 - Math.sin(f) * .045 * (1 - mergulha), .31 + folego * .004, dorme), 0, mistura(avisa * .55 - mergulha * .3 - vy * .05, 0, dorme), 0, mistura(vira * -.45, Math.PI, dorme)); por('corpo', 'raiz', 0, 0, 0, mistura(.12, 1.45, dorme), 0, Math.sin(t * .9 + s) * .06 * dorme, [1 + folego * .012, 1, 1]);
  por('cabeca', 'corpo', 0, .03, -.17, mistura(-.1 - avisa * .2 + mergulha * .15, -1.15, dorme) + solto * tique(t, s, 1.2) * .08 + e.dor * .3, solto * (tique(t, s + 1, 1, 47) * .3 - vira * .4), 0);
  por('olhos', 'cabeca', 0, .04, 0, 0, 0, 0, [1, Math.max(.1, piscar(t, s) * (1 - dorme * .9) * (1 - e.dor * .5)), 1]);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    por('orelha' + n, 'cabeca', l * .085, .095, .0, -mergulha * .8 + avisa * .2 - dorme * .3 + Math.max(0, tique(t, s + l * 2, .8, 37)) * -.25 * solto, l * tique(t, s + l, 1.1, 39) * .3, l * -(.12 + mergulha * .2), [l * (1 + avisa * .12), 1 + avisa * .15, 1]);
    // Pendurado, as asas dão a volta no corpo e fecham na frente: é o casulo de cristal. Pés e pontas param no teto, a .52 da base.
    por('a' + n, 'corpo', l * .1, .045, -.05, mistura(mergulha * .15, .1, dorme), l * mistura(-mergulha * .75, .35 + folego * .015, dorme), l * mistura(bate, -1.12, dorme), [l, 1, 1]); por('b' + n, 'a' + n, .32, .05, -.06, 0, mistura(-mergulha * .7, .3, dorme), mistura(ponta_ - .1, -1.75, dorme));
  }
}
ESCULPIDOS.morcego = { malhas: BI_MORCEGO, pose: BI_poseMorcego, ritmo: () => 1, juntas: { corpo: 'corpo', cabeca: 'cabeca', olhos: 'olhos', orelhaD: 'orelha', orelhaE: 'orelha', aD: 'asa1', aE: 'asa1', bD: 'asa2', bE: 'asa2' } };
// Teto logo acima deste ponto, até tantos blocos: o y do bloco sólido.
function BI_tetoEm(x, y, z, max = 40) { x = Math.floor(x); z = Math.floor(z); for (let q = Math.floor(y); q < y + max; q++) if (SOLIDO[J.m.get(x, q, z)]) return q; return null; }
function BI_iaMorcego(m, dt, c) {
  const j = J.j; m.susto = Math.max(0, (m.susto || 0) - dt);
  if (m.dorme) { // só acorda com gente perto, pancada ou o grito de outro
    m.oculto = true; m.chao = true; m.v = [0, 0, 0]; const ve = !J.criativo && J.estado !== 'morto' && c.dh < (j.agacha ? 4 : 8.5) && Math.abs(c.dy) < 26, solto = !SOLIDO[J.m.get(c.cx, Math.floor(m.p[1] + m.h + .15), c.cz)];
    if (ve || m.bravo || m.dor > 0 || solto) { m.dorme = false; m.oculto = false; m.raiva = 9; m.bravo = false; m.espera = 1.6; m.v[1] = -1; if (c.dist < 26) efeito('morcego', .8); for (const o of J.mobs) if (o.t === 'morcego' && o.dorme && Math.hypot(...o.p.map((v, i) => v - m.p[i])) < 7) { o.dorme = o.oculto = false; o.raiva = 9; o.espera = sorte(2, 3.6); } } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
  }
  m.oculto = false; const caca = FA_caca(m, dt, c, 15, 34, 7), g = m.golpe && m.d.golpes[m.golpe];
  if (g) { // aviso parado no ar. A linha fica marcada um pouco antes do fim dele: quem sai do lugar escapa. Depois risca reto, passa e sobe
    if (m.golpeT < g.arma) { FA_voar(m, dt, [0, .25, 0], c, { ganho: 6, gira: 9 }); if (m.golpeT < g.arma - .24) FA_olhar(m, c.dx, c.dz); if (m.golpeT < g.arma - .24 || !m.risco) { const q = [c.dx, c.dy + .9 - m.h * .5, c.dz], n = Math.hypot(...q) || 1; m.risco = q.map(v => v / n * 11); } } else if (m.golpeT < g.arma + g.corre) { if (FA_voar(m, dt, m.risco, c, { ganho: 14, gira: 12 })) m.golpeT = g.arma + g.corre; } else FA_voar(m, dt, [-Math.sin(m.yaw) * 3, 3.4, -Math.cos(m.yaw) * 3], c, { ganho: 3, gira: 3 });
    FA_golpear(m, dt, c); return true;
  }
  if (caca) {
    m.volta = (m.volta ?? sorte(6.28)) + dt * 1.15; const R_ = 5.2, quer = [Math.cos(m.volta) * R_ + c.dx, 2.9 + Math.sin(m.volta * 2) * .5 + c.dy, Math.sin(m.volta) * R_ + c.dz], n = Math.hypot(...quer) || 1; FA_voar(m, dt, quer.map(v => v / n * Math.min(m.d.vel, n * 2)), c, { ganho: 3, gira: 5 });
    // Um por vez: os outros esperam rodando.
    if (m.espera <= 0 && c.dist < 9 && Math.abs(c.dy) < 5 && FA_alcanca(m) && !J.mobs.some(o => o !== m && o.t === 'morcego' && o.golpe)) { FA_armar(m, 'rasante'); if (c.dist < 20) efeito('morcego', .7); } return true;
  }
  // Perdeu a presa: sobe até o teto e se pendura de novo.
  const y = BI_tetoEm(...m.p); if (y === null) { FA_voar(m, dt, [Math.cos(m.fase * .3) * 2, .6, Math.sin(m.fase * .3) * 2], c); if ((m.perdido = (m.perdido || 0) + dt) > 14 && c.dist > 20) FA_sumir(m); return true; }
  m.perdido = 0; m.v = [m.v[0] * .9, 2.6, m.v[2] * .9]; if (BI_andar(m, dt)[1]) { if (SOLIDO[J.m.get(Math.floor(m.p[0]), Math.floor(m.p[1] + m.h + .15), Math.floor(m.p[2]))]) { m.dorme = m.chao = true; m.v = [0, 0, 0]; } else { m.v[0] = (Math.floor(m.p[0]) + .5 - m.p[0]) * 3; m.v[2] = (Math.floor(m.p[2]) + .5 - m.p[2]) * 3; } } // encostou só numa quina: vai para o meio do vão e continua subindo
  FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
}
FA_criar('morcego', { n: 'Morcego de prisma', um: 'um Morcego de prisma', mau: true, aguentaSol: true, voa: true, teto: 4, vida: 9, l: .24, h: .5, vel: 5, dano: 3, xp: 7, voz: [2400, 1500], cai: [['lasca', 1, 2], ['couro', 0, 1]], ia: BI_iaMorcego, golpes: { rasante: { arma: .7, corre: .75, volta: 1.5, alcance: 1.05, dano: 3, empurra: 5, pausa: 1.4 } }, pecas: FA_cores('#e04fbf', '#6c4be6', '#ffae57') }, 'Pendurado, parece um cristal do teto. Quando para no ar com as asas abertas, saia da linha: o rasante vem reto.', 'Teto das cavernas de cristal e dos lagos subterrâneos');
// Dois ou três no teto de um salão, longe do jogador e de luz de gente. A vila subterrânea fica sem eles.
BI_NASCEM.push({ t: 'morcego', tenta(vagas) {
  const j = J.j, s = J.g.cavernasPerto(j.p[0], j.p[2]).find(s => s.tipo !== 'vila' && Math.hypot((j.p[0] - s.x) / s.ax, (j.p[2] - s.z) / s.az) < 1.5 && j.p[1] < s.y + s.alto + 8); if (!s || Math.random() > .3) return null;
  const a = sorte(6.28), d = Math.sqrt(Math.random()) * .7, x0 = s.x + Math.cos(a) * s.ax * d, z0 = s.z + Math.sin(a) * s.az * d; let nasceu = null; for (let i = 0, n = Math.min(vagas, 2 + (Math.random() < .5)); i < n; i++) {
    const x = Math.floor(x0 + (i && sorte(-2.5, 2.5))), z = Math.floor(z0 + (i && sorte(-2.5, 2.5))); if (!J.m.chunk(x >> 4, z >> 4)) continue; const y = BI_tetoEm(x, s.y + 6, z, s.alto + 4), p = y && [x + .5, y - .52, z + .5]; if (!p || y < s.y + 9 || y > s.y + s.alto + 2 || Math.hypot(...p.map((v, k) => v - j.p[k])) < 15 || J.m.get(x, y - 1, z) || J.m.get(x, y - 2, z) || FA_luzDeGente(x, y - 3, z)) continue;
    const m = criarMob('morcego', p); m.dorme = m.oculto = true; m.chao = true; nasceu = m; } return nasceu;
} });
