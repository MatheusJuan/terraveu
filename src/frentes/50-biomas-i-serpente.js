/* ---------- Serpente marinha: a barbatana ronda, o pescoço sobe, e só então vem o bote ---------- */
const BI_ESCAMA = materia('#1f7784', 'folha_gelo', { varia: .12 }), BI_ESCAMA_E = materia('#124a5e', 'folha_gelo', { varia: .14 }), BI_ESCAMA_C = materia('#46b39c', 'folha_gelo', { varia: .1 }), BI_BARRIGA = materia('#e9efc8', 'areia', { varia: .06 }), BI_LEQUE = materia('#ff7f5e', 'catre_lencol', { luz: .08, varia: .1 }), BI_LEQUE_E = materia('#c94a4c', 'catre_lencol', { luz: .04, varia: .1 }), BI_LUZ_MAR = materia('#8dffe0', null, { luz: .6, varia: .08, topo: 0 }), BI_BOCA = materia('#a8325a', 'catre_lencol', { varia: .08 });
const BI_ANEIS = 11, BI_PASSO_S = .8;
const BI_SERPENTE = () => {
  const P = [[0, .5], [.36, .34], [.5, 0], [.36, -.36], [.14, -.5], [-.14, -.5], [-.36, -.36], [-.5, 0], [-.36, .34]], pele = (i, k) => k === 0 || k === 8 ? BI_ESCAMA_E : k === 1 || k === 7 ? BI_ESCAMA : k === 2 || k === 6 ? BI_ESCAMA_C : BI_BARRIGA;
  // Leque de espinhos ligados por pele: serve de crista, de barbatana e de cauda.
  const leque = (l, e = .045) => l.slice(0, -1).flatMap(([a, b], i) => { const [c, d] = l[i + 1]; return [...haste([[...a, e, e * .8], [...a.map((v, q) => v + (b[q] - v) * .6), e * .8, e * .6], [...b, 0, 0]], BI_LEQUE_E, LOSANGO, [1, 0, 0]), ...[1, -1].map(s => ({ v: s > 0 ? [a, b, c] : [c, b, a], m: BI_LEQUE })), ...[1, -1].map(s => ({ v: s > 0 ? [b, d.map((v, q) => (v + b[q]) / 2 * .97 + c[q] * .03), c] : [c, d.map((v, q) => (v + b[q]) / 2 * .97 + c[q] * .03), b], m: BI_LEQUE })), ...[1, -1].map(s => ({ v: s > 0 ? [d.map((v, q) => (v + b[q]) / 2 * .97 + c[q] * .03), d, c] : [c, d, d.map((v, q) => (v + b[q]) / 2 * .97 + c[q] * .03)], m: BI_LEQUE }))]; });
  return {
    cabeca: [...loft('z', [[0, 0, .42, .5, .52], [0, .03, .15, .66, .6], [0, .06, -.15, .7, .56], [0, .04, -.45, .52, .38], [0, .0, -.75, .4, .27], [0, -.02, -.93, .26, .18]], [[0, .5], [.36, .38], [.5, .02], [.42, -.42], [-.42, -.42], [-.5, .02], [-.36, .38]], (i, k) => k === 0 || k === 6 ? BI_ESCAMA_E : k === 1 || k === 5 ? BI_ESCAMA : BI_ESCAMA_C),
      ...loft('y', [[0, -.17, -.4, .5, .92], [0, -.125, -.4, .53, .96]], chanfro(.3), BI_BOCA), ...[-.85, -.7, -.55].flatMap((z, i) => dois(ponta([.1 + i * .045, -.14, z], [.1 + i * .04, -.3 + i * .02, z + .02], .055, .05, BI_DENTE, [0, 0, 1]))),
      // Olhos grandes de peixe do fundo, com um aro aceso, e sobrancelhas de coral.
      ...dois([...haste([[.27, .12, -.24, .24, .22], [.325, .12, -.27, .21, .19]], BI_LUZ_MAR, OITAVO, [0, 1, 0]), ...olhao(.325, .12, -.27, .15, .16, [1, .08, -.6]), ...ponta([.24, .27, -.3], [.36, .36, .06], .1, .06, BI_LEQUE_E, [0, 1, 0])]), ...dois(bloco(.09, .07, -.88, .05, .035, .04, OCO, OCO, { b: .01 })),
      ...dois(haste([[.13, -.1, -.86, .045, .045], [.3, -.2, -.98, .035, .035], [.42, -.42, -.86, .025, .025], [.4, -.6, -.66, 0, 0]], BI_ESCAMA_C, OITAVO, [0, 0, 1]))],
    crista: leque([[[0, .02, -.18], [0, .3, -.12]], [[0, .05, -.02], [0, .56, .12]], [[0, .04, .16], [0, .62, .42]], [[0, .0, .32], [0, .5, .66]], [[0, -.05, .42], [0, .26, .78]]]),
    guelra: leque([[[0, .12, 0], [.24, .32, .1]], [[0, .02, .03], [.42, .12, .2]], [[0, -.1, .03], [.38, -.14, .24]], [[0, -.2, 0], [.2, -.34, .18]]], .04),
    queixo: [...loft('z', [[0, -.02, .12, .5, .16], [0, -.05, -.15, .5, .2], [0, -.04, -.5, .36, .15], [0, -.01, -.78, .2, .08]], CAIXA, (i, k) => k === 2 ? BI_BOCA : BI_BARRIGA), ...[-.68, -.5].flatMap((z, i) => dois(ponta([.09 + i * .05, .02, z], [.09 + i * .045, .15, z], .045, .04, BI_DENTE, [0, 0, 1])))],
    // As pontas entram no gomo vizinho: na curva do pescoço, o ventre não abre.
    anel: [...loft('z', [[0, 0, -.6, .5, .54], [0, .01, -.2, .68, .72], [0, .01, .2, .68, .72], [0, 0, .6, .5, .54]], P, pele), ...dois(bloco(.335, .03, 0, .05, .09, .13, BI_LUZ_MAR, BI_LUZ_MAR, { b: .02 }))],
    vela: leque([[[0, .3, -.4], [0, .56, -.3]], [[0, .34, -.14], [0, .86, .02]], [[0, .34, .14], [0, .9, .34]], [[0, .3, .4], [0, .6, .62]]]),
    remo: leque([[[0, .05, -.1], [.5, -.12, -.1]], [[0, .02, .06], [.78, -.24, .22]], [[0, -.02, .2], [.7, -.3, .56]], [[0, -.05, .3], [.4, -.24, .7]]]),
    cauda: [...loft('z', [[0, 0, -.6, .5, .56], [0, 0, .1, .3, .38], [0, 0, .5, .1, .16]], P, pele), ...leque([[[0, .12, .1], [0, .62, .5]], [[0, .08, .34], [0, .8, 1.05]], [[0, .02, .5], [0, .36, 1.2]], [[0, -.02, .52], [0, -.1, 1.12]], [[0, -.06, .44], [0, -.52, .98]], [[0, -.1, .2], [0, -.42, .5]]])],
  };
};
// Ponto do rastro a tantos blocos atrás da cabeça, no espaço dela. Sem rastro (laboratório e retrato), o corpo ondula reto para trás.
function BI_rastro(m, d) {
  const T = m.trilha; if (!T || T.length < 2) return [0, 0, d]; let a = m.p, r = d; for (const b of T) { const n = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (n >= r && n > 1e-4) { const k = r / n; a = a.map((v, i) => v + (b[i] - v) * k); r = 0; break; } r -= n; a = b; }
  if (r > 0) { const u = T.at(-1), w = T.at(-2), n = Math.hypot(u[0] - w[0], u[1] - w[1], u[2] - w[2]) || 1; a = a.map((v, i) => v + (u[i] - w[i]) / n * r); }
  const x = a[0] - m.p[0], z = a[2] - m.p[2], s = Math.sin(m.yaw), c = Math.cos(m.yaw); return [x * c - z * s, a[1] - m.p[1], x * s + z * c];
}
function BI_poseSerpente(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, g = m.golpe ? m.d.golpes[m.golpe] : null, ergue = seguir(e, 'ergue', g && m.golpeT < g.arma ? 1 : 0, g ? 5 : 3, dt), bote = seguir(e, 'bote_', g && m.golpeT >= g.arma && m.golpeT < g.arma + g.corre ? 1 : 0, 13, dt), f = BI_fase(e, 'onda', dt, 1.6 + e.v * .55), alto = trava(ergue + bote * .25, 0, 1), sil = Math.sin(t * 2.1 + s), abre = trava(ergue * 1.2 + bote, 0, 1);
  // O que sobe no pescoço sai do comprimento do corpo: sem o desconto, abriria um vão entre os dois.
  const pts = [[0, .34 + alto * 2.15, -.35 - bote * .5 + ergue * .1]]; for (let i = 0; i < BI_ANEIS; i++) { const p = BI_rastro(m, .52 + i * BI_PASSO_S - (i > 3 ? alto * 1.5 : 0)), w = Math.min(1, (i + 1) / 4), q = [p[0] + Math.sin(f - i * .62) * .2 * w * (1 - alto * .5), p[1] + .34 + Math.sin(f * .7 - i * .5) * .07 * w, p[2]]; if (i < 4 && alto > .001) { const r = BI_rastro(m, [.12, .36, .78, 1.42][i]), N = [r[0], [1.72, 1.02, .38, -.08][i], r[2]], sw = Math.sin(t * 1.6 + s - i * .7) * .12; for (let k = 0; k < 3; k++) q[k] = mistura(q[k], N[k] + (k === 0 ? sw * (1 - i / 3) : k === 1 ? .34 : 0), alto); } pts.push(q); }
  const olha = Math.sin(t * .7 + s) * .12 * (1 - ergue); por('cabeca', null, pts[0][0], pts[0][1], pts[0][2], ergue * -.12 + sil * .03 + e.dor * .3, olha + Math.sin(f) * .08, 0); por('crista', 'cabeca', 0, .27, .02, (1 - abre) * .75, 0, 0, [1, .55 + abre * .55 + sil * .03, 1]); por('queixo', 'cabeca', 0, -.17, .0, -(ergue * .42 + bote * .75 + Math.max(0, sil) * .04 + e.dor * .3), 0, 0);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) por('guelra' + n, 'cabeca', l * .3, .0, .3, 0, l * (.5 - abre * .75 + sil * .05), 0, [l * (.7 + abre * .45), .8 + abre * .35, 1]);
  for (let i = 0; i < BI_ANEIS; i++) {
    const a = pts[i], b = pts[i + 1], d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], n = Math.hypot(...d) || 1, k = [.86, .94, 1, 1, .98, .92, .84, .75, .66, .56, .47][i], rx = Math.asin(trava(d[1] / n, -1, 1)), ry = Math.atan2(-d[0], -d[2]); por(i === BI_ANEIS - 1 ? 'cauda' : 's' + i, null, b[0], b[1], b[2], rx, ry, 0, [k, k, Math.max(k, .82, n / (i ? .9 : .72))]); // estica com a distância: no bote, os gomos se afastam
    if (i < 8 && i % 2 === 1) por('v' + i, 's' + i, 0, 0, 0, 0, 0, Math.sin(f - i) * .06); if (i === 2) for (const [l, q] of [[1, 'D'], [-1, 'E']]) por('r' + q, 's2', l * .3, -.08, 0, Math.sin(f * 1.3) * .2, l * -.1, l * Math.sin(f * 1.3 + 1) * .35, [l, 1, 1]);
  }
}
ESCULPIDOS.serpente = { malhas: BI_SERPENTE, pose: BI_poseSerpente, ritmo: () => 1, juntas: { cabeca: 'cabeca', crista: 'crista', queixo: 'queixo', guelraD: 'guelra', guelraE: 'guelra', ...Object.fromEntries(Array.from({ length: BI_ANEIS - 1 }, (_, i) => ['s' + i, 'anel'])), v1: 'vela', v3: 'vela', v5: 'vela', v7: 'vela', rD: 'remo', rE: 'remo', cauda: 'cauda' } };
// Mar fundo de verdade: nove blocos de água no ponto e em toda a volta. Praia, enseada e lago ficam de fora.
const BI_fundoAqui = (x, z, f = 8) => { const c = J.g.coluna(Math.floor(x), Math.floor(z)); return !!c.mar && c.h <= BI_MAR - f; }, BI_marFundo = (x, z, r = 10) => { for (let i = 0; i < 17; i++) if (!BI_fundoAqui(x + (i ? Math.cos(i * .3927) * r : 0), z + (i ? Math.sin(i * .3927) * r : 0), i ? 8 : 9)) return false; return true; };
// Vezes por segundo que ela aparece para quem navega no fundo: em média a cada sete, três ou um minuto. Hualter escolhe na prévia.
const BI_FREQ = { opcoes: { rara: 1 / 420, media: 1 / 180, frequente: 1 / 60 }, qual: 'media', espera: 0 };
const BI_nadando = () => J.j.barco != null || !!NIVEL[J.m.get(Math.floor(J.j.p[0]), Math.floor(J.j.p[1] + .1), Math.floor(J.j.p[2]))];
function BI_iaSerpente(m, dt, c) {
  const j = J.j, tona = BI_MAR + 1, pode = (x, y, z) => BI_naAgua(x, y, z) && BI_fundoAqui(x, z); m.trilha ||= []; const rastro = () => { const u = m.trilha[0]; if (!u || Math.hypot(...m.p.map((v, i) => v - u[i])) > .22) { m.trilha.unshift([...m.p]); if (m.trilha.length > 60) m.trilha.length = 60; } FA_corpo(m, dt, c.cx, c.cy, c.cz); return true; };
  if (!pode(...m.p)) { // fora do lugar, pelo ovo do Construtor: se debate um pouco e some
    m.fora = (m.fora || 0) + dt; if (m.fora > 5) { for (let i = 0; i < 14; i++) part(m.p[0] + sorte(-.6, .6), m.p[1] + sorte(1), m.p[2] + sorte(-.6, .6), [.6, .85, 1], { v: [sorte(-1, 1), 2.4, sorte(-1, 1)], g: 6, vida: .8, tam: .1 }); FA_sumir(m); return true; } if (m.pensa <= 0) { m.pensa = .8; m.alvoYaw = sorte(6.28); } FA_mover(m, dt, 0, { ...c, nada: false }, { gira: 4 }); return rastro();
  }
  m.fora = 0; const g = m.golpe && m.d.golpes[m.golpe], presa = !J.criativo && J.estado !== 'morto' && BI_nadando() && j.p[1] < tona + 3 && c.dist < 46 && BI_marFundo(j.p[0], j.p[2], 6); m.h = g && m.golpeT < g.arma + g.corre ? 2.7 : 1.1;
  if (g) {
    if (m.golpeT < g.arma) { // para, sobe o pescoço e encara. A linha fica marcada um pouco antes do fim
      if (m.golpeT < g.arma - .3) FA_olhar(m, c.dx, c.dz); BI_virar(m, dt, 5); m.v = [m.v[0] * .92, (tona - .55 - m.p[1]) * 3, m.v[2] * .92]; BI_nadar(m, dt, [0, (tona - .55 - m.p[1]) * 3, 0], { ganho: 6, gira: 0, pode }); if (m.golpeT < g.arma - .3 || !m.risco) { const n = c.dh || 1; m.risco = [c.dx / n, c.dz / n]; } if (Math.random() < dt * 30) part(m.p[0] + sorte(-.7, .7), tona + .05, m.p[2] + sorte(-.7, .7), [.85, .95, 1], { v: [sorte(-.5, .5), sorte(1, 2.6), sorte(-.5, .5)], g: 7, vida: .7, tam: .1, brilho: .3 });
    } else if (m.golpeT < g.arma + g.corre) { m.alvoYaw = Math.atan2(-m.risco[0], -m.risco[1]); BI_nadar(m, dt, [m.risco[0] * 12.5, (tona - .6 - m.p[1]) * 3, m.risco[1] * 12.5], { ganho: 9, gira: 8, folga: .8, pode }); if (Math.random() < dt * 50) part(m.p[0] + sorte(-.6, .6), tona + .05, m.p[2] + sorte(-.6, .6), [.85, .95, 1], { v: [sorte(-1, 1), sorte(1.5, 3.5), sorte(-1, 1)], g: 8, vida: .7, tam: .12, brilho: .3 }); }
    else BI_nadar(m, dt, [-Math.sin(m.yaw) * 6, -2.6, -Math.cos(m.yaw) * 6], { ganho: 2.5, gira: 3, folga: .8, pode });
    FA_golpear(m, dt, c); if (!m.golpe) { m.botes = (m.botes || 0) + 1; m.ronda = 0; m.pressa = sorte(8, 13); m.risco = null; } return rastro();
  }
  if (!presa || m.botes >= 3 || m.vida < m.d.vida * .35 || m.indo) { // perdeu a presa, cansou ou apanhou demais: afunda e vai embora
    m.indo = (m.indo || 0) + dt; if (presa && m.botes < 3 && m.vida >= m.d.vida * .35 && m.indo < 4) m.indo = 0; const n = c.dh || 1; if (BI_nadar(m, dt, [-c.dx / n * 5.5, m.p[1] > J.g.coluna(c.cx, c.cz).h + 3 ? -1.1 : 0, -c.dz / n * 5.5], { gira: 2.2, folga: .9, pode })) m.alvoYaw += dt * 5; if (m.indo > 7 && (c.dist > 26 || m.indo > 14)) FA_sumir(m); return J.mobs.includes(m) ? rastro() : true;
  }
  // Ronda em volta, cada vez mais perto, com a barbatana cortando a água.
  m.ronda = (m.ronda || 0) + dt; m.pressa ??= sorte(9, 14); m.lado ??= Math.random() < .5 ? 1 : -1; const raio = mistura(16, 8.5, suave(0, m.pressa, m.ronda)); m.giro = (m.giro ?? Math.atan2(-c.dz, -c.dx)) + m.lado * dt * 5.4 / raio; const ax = j.p[0] + Math.cos(m.giro) * raio - m.p[0], az = j.p[2] + Math.sin(m.giro) * raio - m.p[2], n = Math.hypot(ax, az) || 1, vel = Math.min(m.d.vel, n * 1.6);
  if (BI_nadar(m, dt, [ax / n * vel, (tona - 1.15 - m.p[1]) * 1.4, az / n * vel], { ganho: 2.4, gira: 3.4, folga: .9, pode })) m.lado *= Math.random() < dt * 4 ? -1 : 1; if (c.dist < 30 && (m.canto = (m.canto ?? 1) - dt) <= 0) { m.canto = sorte(6, 10); efeito('serpente', .8 * (1 - c.dist / 32)); }
  if (m.ronda > m.pressa && c.dh > 4.5 && c.dh < 11 && Math.abs(c.dy) < 3 && FA_alcanca(m)) { FA_armar(m, 'bote'); efeito('serpente', 1); } return rastro();
}
FA_criar('serpente', { n: 'Serpente marinha', um: 'uma Serpente marinha', mau: true, aguentaSol: true, teto: 1, vida: 44, l: .5, h: 1.1, vel: 6.2, dano: 6, xp: 30, voz: [150, 62], cai: [['essencia', 1, 2], ['lasca', 2, 4], ['peixe_cru', 1, 3]], ia: BI_iaSerpente, golpes: { bote: { arma: 1.4, corre: .85, volta: 3, alcance: 1.75, dano: 6, empurra: 7, pausa: 1 } }, pecas: FA_cores('#1f7784', '#ff7f5e', '#8dffe0') }, 'A barbatana ronda em círculos cada vez menores. Quando o pescoço sai da água, saia da linha. Não quebra o barco nem chega à praia.', 'Mar aberto e fundo');
BI_NASCEM.push({ t: 'serpente', tenta() {
  const j = J.j; if ((BI_FREQ.espera = Math.max(0, BI_FREQ.espera - 1)) > 0 || !BI_nadando() || Math.random() > BI_FREQ.opcoes[BI_FREQ.qual] * (R.noite > .4 ? 1.6 : 1) || !BI_marFundo(j.p[0], j.p[2])) return null; return BI_chamarSerpente();
} });
function BI_chamarSerpente(perto = 24, longe = 36) { const j = J.j; for (let i = 0; i < 20; i++) { const a = sorte(6.28), d = sorte(perto, longe), x = j.p[0] + Math.cos(a) * d, z = j.p[2] + Math.sin(a) * d; if (!J.m.chunk(Math.floor(x) >> 4, Math.floor(z) >> 4) || !BI_marFundo(x, z)) continue; BI_FREQ.espera = 150; const m = criarMob('serpente', [x, BI_MAR - 4, z]); m.yaw = m.alvoYaw = Math.atan2(x - j.p[0], z - j.p[2]); m.trilha = Array.from({ length: 40 }, (_, q) => [x + Math.sin(m.yaw) * q * .25, BI_MAR - 4, z + Math.cos(m.yaw) * q * .25]); return m; } return null; }
