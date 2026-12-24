/* ---------- Eremita de cristal: um geodo com inquilino ---------- */
const BI_PEDRA = materia('#947b86', 'rocha', { varia: .14 }), BI_PEDRA_E = materia('#5c4659', 'rocha', { varia: .16 }), BI_PEDRA_C = materia('#b9a296', 'rocha', { varia: .1 }), BI_MARFIM = materia('#f3dfc2', 'areia', { varia: .06 }), BI_CASCO = materia('#f1c9ae', 'casca_mar', { varia: .08 }), BI_CASCO_E = materia('#cf8f86', 'casca_mar', { varia: .1 }), BI_AMEIXA = materia('#7a4a66', 'casca_rubra', { varia: .12 }), BI_ROSA = materia('#ff86ad', 'gelo', { luz: .3, varia: .35, topo: .1 }), BI_ROSA_E = materia('#c94f8c', 'gelo', { luz: .16, varia: .35, topo: .1 }), BI_ROSA_C = materia('#ffb0ca', 'gelo', { luz: .24, varia: .2, topo: .06 });
const BI_EREMITA = () => {
  const cristal = (a, b, w) => BI_lasca(a, b, w, BI_ROSA, BI_ROSA_E, BI_ROSA_C);
  return {
    // A concha manda na silhueta: três voltas de pedra tombadas para trás, cada uma com o seu sulco, e o geodo aberto de um lado.
    concha: [...loft('y', [[0, -.13, .02, .3, .3], [0, -.05, .05, .56, .54], [.01, .06, .08, .66, .62], [.015, .15, .11, .5, .47], [.0, .2, .13, .54, .5], [-.015, .29, .17, .48, .44], [-.01, .35, .2, .32, .3], [.0, .39, .22, .34, .32], [.01, .47, .26, .25, .23], [.005, .56, .31, .1, .1], [0, .61, .34, 0, 0]], OITAVO, (i, k) => i === 2 || i === 3 || i === 5 || i === 6 ? BI_PEDRA_E : k % 2 ? BI_PEDRA_C : BI_PEDRA),
      // Boca da concha: um lábio claro em volta do escuro.
      ...loft('z', [[0, .0, -.06, .5, .44], [0, .0, -.21, .47, .42], [0, .0, -.25, .4, .35]], OITAVO, (i, k) => i > 0 ? BI_PEDRA_C : BI_PEDRA), ...loft('z', [[0, 0, -.2, .3, .26], [0, 0, -.262, .33, .29]], OITAVO, OCO),
      ...cristal([.16, .12, .14], [.44, .42, .2], .15), ...cristal([.2, .02, .16], [.5, .14, .26], .12), ...cristal([.1, .22, .16], [.27, .58, .22], .13), ...cristal([.18, .1, .02], [.4, .24, -.04], .09), ...cristal([-.14, .22, .2], [-.34, .46, .3], .11), ...cristal([-.18, .06, .22], [-.38, .16, .38], .09), ...cristal([.03, .3, .28], [.08, .5, .5], .1)],
    corpo: [...loft('z', [[0, .0, .14, .22, .2], [0, .0, .02, .3, .25], [0, -.005, -.09, .29, .22], [0, -.02, -.17, .17, .13]], OITAVO, (i, k) => k > 4 ? BI_MARFIM : k === 2 ? BI_CASCO_E : BI_CASCO), ...dois(bloco(.05, .075, -.09, .05, .03, .05, BI_CASCO_E, BI_CASCO_E, { b: .01 })), ...dois(haste([[.03, -.06, -.17, .025, .03], [.035, -.1, -.19, .02, .02], [.02, -.13, -.18, 0, 0]], BI_AMEIXA, OITAVO, [0, 0, 1]))],
    // Olhos altos e juntos, com íris: o caranguejo da costa tem duas bolas pretas.
    olho: [...loft('y', [[0, -.03, 0, .035, .035], [0, .12, 0, .03, .03]], OITAVO, BI_CASCO_E), ...loft('y', [[0, .105, 0, .06, .06], [0, .135, 0, .115, .11], [0, .19, 0, .115, .11], [0, .225, 0, .05, .05]], OITAVO, BI_CASCO), ...haste([[0, .162, -.04, .1, .1], [0, .162, -.062, .088, .088]], BI_ROSA_E, OITAVO, [0, 1, 0]), ...olhao(0, .162, -.062, .066, .076, [.1, .02, -1])],
    antena: haste([[0, 0, 0, .02, .02], [.05, .12, -.08, .016, .016], [.13, .19, -.2, .013, .013], [.2, .17, -.34, 0, 0]], (i, k) => i % 2 ? BI_CASCO_E : BI_AMEIXA, OITAVO, [0, 1, 0]),
    // Garra-porta: um escudo redondo do tamanho da boca da concha, com a pinça na borda.
    porta: [...loft('z', [[0, .0, .05, .16, .14], [0, .0, .0, .27, .25], [0, .0, -.045, .29, .27], [0, .0, -.075, .2, .19]], OITAVO, (i, k) => i > 1 ? BI_MARFIM : k % 2 ? BI_CASCO_E : BI_CASCO), ...haste([[.05, -.12, -.03, .08, .07], [.02, -.2, -.05, .07, .06], [-.05, -.24, -.05, 0, 0]], BI_MARFIM, OITAVO, [0, 0, 1]), ...haste([[-.06, -.11, -.03, .06, .06], [-.09, -.18, -.045, .05, .045], [-.05, -.235, -.05, 0, 0]], BI_CASCO, OITAVO, [0, 0, 1]), ...bloco(.0, .03, -.08, .07, .07, .03, BI_CASCO_E, BI_CASCO_E, { b: .015, topo: .7 })],
    pinca: [...loft('z', [[0, 0, .03, .07, .07], [0, 0, -.05, .12, .1], [0, 0, -.12, .08, .07]], OITAVO, BI_CASCO), ...haste([[.02, .01, -.1, .045, .045], [.03, .01, -.17, .035, .035], [.005, .0, -.22, 0, 0]], BI_MARFIM, OITAVO, [0, 1, 0]), ...haste([[-.025, -.01, -.1, .035, .035], [-.03, -.01, -.16, .03, .03], [-.005, -.005, -.21, 0, 0]], BI_CASCO_E, OITAVO, [0, 1, 0])],
    braco: haste([[0, 0, .02, .06, .06], [0, 0, -.06, .075, .075], [0, 0, -.14, .06, .06]], BI_AMEIXA, OITAVO, [0, 1, 0]),
    coxa: haste([[0, .02, 0, .05, .05], [0, -.05, 0, .07, .08], [0, -.17, 0, .055, .06]], (i, k) => k % 3 ? BI_AMEIXA : BI_CASCO_E, OITAVO, [0, 0, 1]), pata: haste([[0, .02, 0, .05, .055], [0, -.07, 0, .05, .055], [0, -.16, 0, .03, .035], [0, -.23, 0, 0, 0]], (i, k) => i > 1 ? BI_MARFIM : i ? BI_CASCO : BI_AMEIXA, OITAVO, [0, 0, 1]),
  };
};
const BI_QUATRO = [[1, 0], [-1, 0], [1, 1], [-1, 1]];
function BI_poseEremita(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, anda = suave(.05, .5, e.v), ph = e.fase, fecha = FA_mola(e, 'fecha', m.fecha > 0 ? 1 : 0, dt, 260, 24), espia = seguir(e, 'espia', m.espia > 0 ? 1 : 0, 6, dt), dentro = trava(fecha - espia * .32, 0, 1), folego = Math.sin(t * 1.8 + s), bam = Math.sin(VOLTA * ph * 2), lustra = (1 - anda) * (1 - dentro) * suave(.35, .7, Math.sin(t * .43 + s * 2));
  // Ao se fechar, a concha desce até o chão e o corpo some dentro dela. Andando, ela balança atrasada, como carga nas costas.
  por('concha', null, bam * .012 * anda, .215 + dentro * .008 - e.pouso * .04 + Math.abs(bam) * .018 * anda, .06, .1 + dentro * .1 + Math.sin(VOLTA * ph * 2 - .9) * .05 * anda + e.dor * .1, 0, Math.sin(VOLTA * ph - .5) * .07 * anda + e.dor * Math.sin(t * 40) * .04);
  const k = 1 - dentro * .3; por('corpo', null, 0, .185 - dentro * .02 + folego * .004 * (1 - dentro) + Math.abs(bam) * .01 * anda, -.17 + dentro * .27, .06 * (1 - dentro) + lustra * -.12, Math.sin(VOLTA * ph) * .05 * anda, 0, k);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    const q = tique(t, s + l * 2, 1.5, 61); por('olho' + n, 'corpo', l * .072, .08 + espia * .06, -.08 - espia * .16, -.1 - q * .2 - dentro * .9 + espia * .68 + e.dor * .5, q * .25, l * (-.1 - q * .06) * (1 - dentro), [l, (1 - e.dor * .4) * piscar(t, s + (l > 0 ? 0 : .04)), 1]);
    por('antena' + n, 'corpo', l * .035, .05, -.16, .1 + Math.sin(t * 1.9 + s + l * 1.3) * .16 + Math.sin(t * 3.7 + l) * .05 - dentro * .6, l * -.12 + Math.sin(t * 1.3 + s) * .1, 0, [l * (1 - dentro * .6), 1 - dentro * .6, 1 - dentro * .75]);
  }
  // A garra grande fica dobrada na frente do peito e, na hora de fechar, tampa a boca da concha.
  por('bG', 'corpo', .15 * (1 - dentro), -.03, -.1, .1, -.75 * (1 - dentro), 0); const A = vA.set(0, 0, -.15).applyMatrix4(M.bG), gx = mistura(A.x + .015, 0, dentro), gy = mistura(A.y - .015 + anda * Math.max(0, Math.sin(VOLTA * ph)) * .02, .205 - espia * .05, dentro), gz = mistura(A.z, -.225, dentro); por('porta', null, gx, gy, gz, mistura(.1 + folego * .03, .02, dentro), mistura(-.35, 0, dentro), mistura(.15, 1.5, dentro), .78 + dentro * .38);
  por('bP', 'corpo', -.12, -.03, -.09, .05 + lustra * .5, .55 - lustra * .25, 0, 1 - dentro * .5); por('pinca', 'bP', 0, 0, -.13, .1 + lustra * (.5 + Math.sin(t * 9) * .25), -.6 - lustra * .3, 0);
  for (const [l, r] of BI_QUATRO) { // duas de cada lado, e ele anda para a frente
    const n = r + '' + l, q = passo(ph + (r === (l > 0 ? 1 : 0) ? .5 : 0), .6, e.passada * .6), H = vA.set(l * .1, -.05, r ? .03 : -.07).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, x = l * mistura(r ? .33 : .27, .1, dentro), z = mistura((r ? .02 : -.3) + q.z, -.06, dentro), y = q.y * .05 * anda + dentro * .1, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .17, .23, 1);
    por('r' + n, null, hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + n, 'r' + n, 0, 0, 0, a1, 0, 0); por('t' + n, 'f' + n, 0, -.17, 0, a2 - a1, 0, 0);
  }
  const fora = {}; if (dentro > .55) for (const [l, r] of BI_QUATRO) fora['f' + r + l] = fora['t' + r + l] = 1; if (dentro > .75) Object.assign(fora, { olhoD: 1, olhoE: 1, antenaD: 1, antenaE: 1, bP: 1, pinca: 1, bG: 1 }); return fora;
}
ESCULPIDOS.eremita = { malhas: BI_EREMITA, pose: BI_poseEremita, ritmo: v => 2.6 + v * 1.6, juntas: { concha: 'concha', corpo: 'corpo', olhoD: 'olho', olhoE: 'olho', antenaD: 'antena', antenaE: 'antena', bG: 'braco', porta: 'porta', bP: 'braco', pinca: 'pinca', ...Object.fromEntries(BI_QUATRO.flatMap(([l, r]) => [['f' + r + l, 'coxa'], ['t' + r + l, 'pata']])) } };
// Fecha a porta quando alguém chega. Se a pessoa fica parada, espia; se ela vai embora, segue a vida.
function BI_iaEremita(m, dt, c) {
  if (c.nada) return false; const perto = c.dist < (J.j.agacha ? 1.3 : 2.9), quieto = Math.hypot(J.j.v[0], J.j.v[2]) < .6; m.espia = Math.max(0, (m.espia || 0) - dt);
  if (perto && !(m.fecha > 0) || m.medo > 0) { if (!(m.fecha > 0) && c.dist < 16) Som.tom(240, 120, .09, .16, 'square'); m.fecha = Math.max(m.fecha || 0, 3.2); m.quieto = 0; m.medo = 0; } else if (m.fecha > 0) { m.quieto = quieto || c.dist > 6 ? (m.quieto || 0) + dt : 0; if (c.dist > 4.6 || m.espia > 0) m.fecha -= dt; if (m.quieto > 1.8 && c.dist > 1.6 && !(m.espia > 0)) m.espia = 2.6; if (!quieto && c.dist < 4) { m.espia = 0; m.fecha = Math.max(m.fecha, 1.5); } }
  let vel = 0; if (!(m.fecha > 0)) { m.espia = 0; vel = FA_passeio(m, .55) * 1.6; if (vel && !caminhoSeco(m, m.alvoYaw)) { m.alvoYaw += 1.7; vel = 0; } } FA_mover(m, dt, vel, c, { gira: 3, borda: 2 }); return true;
}
FA_criar('eremita', { n: 'Eremita de cristal', um: 'um Eremita de cristal', gruta: true, teto: 4, bando: [1, 2], vida: 9, l: .3, h: .7, vel: .9, xp: 3, voz: [240, 160], cai: [['lasca', 1, 3], ['peixe_cru', 0, 1]], ia: BI_iaEremita, aoFerir: (m, d) => m.fecha > 0 && !(m.espia > 0) ? d * .25 : d, nasce: l => FA_naGruta(l.x, l.y, l.z) ? 2.6 : 0, pecas: FA_cores('#ff86ad', '#f1c9ae', '#b59b8c') }, 'Carrega um geodo nas costas e fecha a porta com a garra. Espere quieto e ele espia para ver se você já foi.', 'Cavernas de cristal');
// povoar() só tenta de 24 blocos para longe, e o salão mal passa disso: quem ficasse no centro dele não veria nenhum. Aqui a busca é dentro do salão, no chão.
BI_NASCEM.push({ t: 'eremita', tenta(vagas) {
  const j = J.j, s = Math.random() < .12 && J.g.cavernasPerto(j.p[0], j.p[2]).find(s => s.tipo === 'cristal' && Math.hypot((j.p[0] - s.x) / s.ax, (j.p[2] - s.z) / s.az) < 1.5 && j.p[1] < s.y + s.alto + 8); if (!s) return;
  for (let i = 0; i < 12 && vagas > 0; i++) {
    const a = sorte(6.28), d = Math.sqrt(Math.random()) * .85, x = Math.floor(s.x + Math.cos(a) * s.ax * d), z = Math.floor(s.z + Math.sin(a) * s.az * d); if (!J.m.chunk(x >> 4, z >> 4)) continue; let y = Math.floor(s.y) + 8; while (y > s.y - 4 && !SOLIDO[J.m.get(x, y - 1, z)]) y--;
    const p = [x + .5, y + .02, z + .5]; if (J.m.get(x, y, z) || J.m.get(x, y + 1, z) || !FA_naGruta(x, y, z) || Math.hypot(...p.map((v, k) => v - j.p[k])) < 16 || !livreEm(p, .45, 1) || sobreAgua(...p)) continue; criarMob('eremita', p); return;
  }
} });
