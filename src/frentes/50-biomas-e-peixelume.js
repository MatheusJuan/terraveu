/* ---------- Peixe-lume: acende os lagos do fundo da terra ---------- */
// Não é criatura solta: é uma espécie da lista PEIXES, em vida.js, que usa os ganchos opcionais onde, molde, pose e pescou. MOB.peixelume guarda só a ficha do diário e do ovo.
const BI_ANIL = materia('#34459c', 'areia', { luz: .1, varia: .14, esc: 2.6 }), BI_ANIL_E = materia('#1d2560', 'areia', { luz: .08, varia: .14, esc: 2.6 }), BI_ANIL_C = materia('#7aa6e8', 'areia', { luz: .16, varia: .1, esc: 2.6 }), BI_AGUA = materia('#5ff0d0', null, { luz: .55, varia: .12, topo: 0 }), BI_AGUA_C = materia('#c9fff0', null, { luz: .7, varia: .06, topo: 0 }), BI_VEU_P = materia('#5b7fe0', 'gelo', { luz: .24, varia: .3 });
// Redondo e cabeçudo, com um farolzinho na testa, uma fileira de luzes de cada lado e cauda de véu.
function BI_moldeLume() {
  const boia = (x, y, z, r) => bloco(x, y, z, r * .6, r, r, BI_AGUA_C, BI_AGUA, { b: r * .22 });
  return {
    corpo: [...loft('z', [[0, -.01, -.2, .07, .08], [0, .0, -.165, .16, .17], [0, .0, -.08, .205, .225], [0, .0, .02, .19, .21], [0, .005, .12, .11, .13], [0, .005, .19, .045, .07]], OITAVO, (i, k) => k === 2 ? BI_ANIL_E : k > 4 ? BI_ANIL_C : BI_ANIL),
      ...dois([...haste([[.07, .025, -.125, .1, .1], [.098, .025, -.137, .088, .088]], BI_AGUA, OITAVO, [0, 1, 0]), ...olhao(.098, .025, -.137, .068, .076, [1, .05, -.75])]),
      ...dois([[.101, -.02, -.02, .034], [.094, -.012, .045, .03], [.07, -.004, .1, .026], [.045, .002, .145, .02]].flatMap(q => boia(...q))),
      // O farol: haste curva saindo da testa, com a gota acesa na ponta.
      ...haste([[0, .1, -.1, .022, .022], [0, .17, -.15, .016, .016], [0, .19, -.225, .012, .012], [0, .16, -.27, .01, .01]], BI_ANIL_E, OITAVO, [1, 0, 0]), ...loft('y', [[0, .1, -.275, .02, .02], [0, .125, -.275, .066, .066], [0, .155, -.275, .05, .05], [0, .18, -.275, .012, .012]], OITAVO, (i, k) => k % 2 ? BI_AGUA_C : BI_AGUA),
      ...haste([[0, .09, -.02, .02, .1], [0, .15, .05, .016, .08], [0, .17, .12, 0, 0]], BI_VEU_P, LOSANGO, [0, 0, 1]), ...bloco(0, -.035, -.2, .06, .02, .02, BI_ANIL_E, BI_ANIL_E, { b: .005 }),
      ...dois(haste([[.09, -.04, -.03, .016, .05], [.16, -.075, .03, .012, .075], [.19, -.1, .09, 0, 0]], BI_VEU_P, LOSANGO, [0, 1, 0]))],
    rabo: [...ponta([0, 0, -.02], [0, 0, .08], .05, .035, BI_ANIL, [1, 0, 0]), ...[[1, .13], [-1, .12]].flatMap(([l, h]) => haste([[0, l * .01, 0, .03, .04], [0, l * h * .55, .09, .022, .085], [0, l * h, .2, .014, .06], [0, l * h * .85, .27, 0, 0]], (i, k) => i > 1 ? BI_AGUA : BI_VEU_P, LOSANGO, [0, 1, 0])), ...haste([[0, 0, .02, .02, .05], [0, 0, .13, .016, .06], [0, 0, .2, 0, 0]], BI_VEU_P, LOSANGO, [0, 1, 0])],
  };
}
// Lago de caverna a qualquer hora; mar aberto e fundo só à noite. l: { x, z, prof, gruta }.
const BI_ondeLume = l => l.gruta ? !!J.g.cavernasPerto?.(l.x, l.z).some(s => s.tipo === 'lago' && Math.hypot((l.x - s.x) / s.ax, (l.z - s.z) / s.az) < 1) : R.noite > .5 && l.prof >= 9 && !!J.g.coluna(l.x, l.z).mar;
const BI_poseLume = (f, por) => { por('corpo', null, 0, Math.sin(f.fase * .37) * .03, 0, Math.sin(f.fase * .29) * .06, Math.sin(f.fase) * .09, Math.sin(f.fase * .5) * .05); por('rabo', 'corpo', 0, .004, .18, Math.sin(f.fase * .6) * .08, Math.sin(f.fase - .8) * -.5, 0); };
const BI_pescouLume = () => { registrar('peixelume').vencidos++; ganhar(4); recado('Você pescou: Peixe-lume'); };
ESCULPIDOS.peixelume = { malhas: BI_moldeLume, pose: (e, m, t, por) => { por('corpo', null, 0, .2, 0, 0, 0, 0); por('rabo', 'corpo', 0, .004, .18, 0, Math.sin(t * 5) * .4, 0); }, ritmo: () => 1, juntas: { corpo: 'corpo', rabo: 'rabo' } };
// O ovo do Construtor solta um peixe de verdade na água; em terra ele só pula e se vai.
function BI_iaPeixelume(m, dt, c) {
  if (BI_molhado(m)) { J.peixes.push({ p: [m.p[0], m.p[1] + .1, m.p[2]], e: PEIXES.find(e => e.nome === 'lume'), yaw: m.yaw, fase: sorte(9), tam: 1, vira: 1, solto: true }); FA_sumir(m); return true; }
  if ((m.fora = (m.fora || 0) + dt) > 6) { FA_sumir(m); return true; } if (m.chao && m.pensa <= 0) { m.pensa = sorte(.5, .9); m.v = [sorte(-1.2, 1.2), 3.4, sorte(-1.2, 1.2)]; m.alvoYaw = sorte(6.28); } BI_virar(m, dt, 6); m.v[1] = Math.max(-40, m.v[1] - 26 * dt); if (BI_andar(m, dt) && m.chao) m.v[0] = m.v[2] = 0; FA_corpo(m, dt, c.cx, c.cy, c.cz); return true;
}
FA_criar('peixelume', { n: 'Peixe-lume', um: 'um Peixe-lume', teto: 0, vida: 2, l: .12, h: .3, vel: 1, xp: 1, voz: [900, 1300], cai: [['peixe_cru', 1, 1]], ia: BI_iaPeixelume, pecas: FA_cores('#5ff0d0', '#34459c', '#7aa6e8') }, 'Leva o próprio farol na testa. O cardume desenha os lagos do fundo no escuro, e de noite sobe do mar aberto. Dá para pescar.', 'Lagos subterrâneos; mar fundo, à noite');
// Quem chega a 7 blocos do cardume anota no diário. De manhã, os do mar afundam e somem.
function BI_cuidarLume(dt) {
  const o = olho(); J.peixes = J.peixes.filter(f => { if (f.e.nome !== 'lume') return true; if (!J.j.diario.peixelume && Math.hypot(...f.p.map((v, i) => v - o[i])) < 7) registrar('peixelume'); if (f.solto || f.p[1] < BI_MAR - 14 || R.noite > .35) return true; f.p[1] -= dt * .5; return (f.tam -= dt * .12) > .15; });
}
