/* ---------- Salamandra de brasa: as guelras são chamas, e a lava é a banheira dela ---------- */
const BI_CARVAO = materia('#4a3540', 'basalto', { varia: .16 }), BI_CARVAO_E = materia('#2f2230', 'basalto', { varia: .16 }), BI_CARVAO_C = materia('#6d4c50', 'escoria', { varia: .14 }), BI_FERRUGEM = materia('#ff9a4e', 'barro', { varia: .08, luz: .06 }), BI_CREME = materia('#ffcf94', 'barro', { varia: .06 }), BI_CHAMA = materia('#f4430c', null, { luz: .5, varia: .12, topo: 0 }), BI_CHAMA_C = materia('#ff9d1f', null, { luz: .55, varia: .1, topo: 0 }), BI_FRIA = materia('#7a5a5c', 'escoria', { varia: .14 });
const BI_SALAMANDRA = () => {
  const pele = (i, k) => k === 2 ? BI_CARVAO_E : k === 1 || k === 3 ? BI_CARVAO : k === 0 || k === 4 ? BI_CARVAO_C : BI_CREME, pinta = (x, y, z, r) => bloco(x, y, z, r, .035, r * 1.25, BI_CHAMA_C, BI_CHAMA, { b: .014, topo: .6 });
  // Um tufo de cada lado: três línguas, a do meio maior. Acesa e apagada têm a mesma forma.
  const tufo = (fora, meio) => [[.1, .16, .03, .15, .075], [.17, .09, .06, .2, .085], [.14, -.015, .07, .15, .07]].flatMap(([x, y, z, l, w]) => haste([[0, y * .25, 0, w * .55, w * .5], [x * .45, y * .6, z * .4, w, w * .7], [x, y, z, w * .7, w * .5], [x + l * .4, y + l * .42, z + l * .55, 0, 0]], (i, k) => i === 0 || k % 2 ? fora : meio, LOSANGO, [0, 0, 1]));
  return {
    peito: [...loft('z', [[0, 0, .07, .25, .17], [0, .005, -.06, .31, .205], [0, .012, -.19, .3, .2], [0, .015, -.31, .2, .15]], OITAVO, pele), ...pinta(0, .1, -.02, .07), ...dois([...pinta(.085, .088, -.11, .055), ...pinta(.09, .078, .03, .045)])],
    quadril: [...loft('z', [[0, 0, -.06, .26, .17], [0, 0, .08, .27, .18], [0, 0, .2, .2, .155], [0, .002, .27, .15, .13]], OITAVO, pele), ...pinta(0, .087, .11, .06), ...dois(pinta(.075, .075, .17, .04))],
    // Cabeça achatada, mais larga que o corpo, com um sorriso escuro de canto a canto.
    cabeca: [...loft('z', [[0, .0, .1, .22, .15], [0, .016, .0, .42, .22], [0, .02, -.13, .49, .225], [0, .012, -.25, .4, .18], [0, .0, -.32, .2, .1]], [[-.5, -.18], [-.42, .26], [-.2, .5], [.2, .5], [.42, .26], [.5, -.18], [.36, -.24], [-.36, -.24]], (i, k) => k === 2 ? BI_CARVAO_E : k === 1 || k === 3 ? BI_CARVAO : BI_CARVAO_C), ...loft('y', [[0, -.045, -.1, .43, .4], [0, -.02, -.1, .475, .44]], chanfro(.3), BI_RA_B), ...dois(haste([[.2, -.034, -.17, .035, .03], [.235, .0, -.12, .03, .026], [.238, .03, -.09, 0, 0]], BI_RA_B, OITAVO, [1, 0, 0])), ...dois(bloco(.045, .03, -.312, .022, .016, .02, BI_RA_B, BI_RA_B, { b: .004 })), ...pinta(0, .125, -.05, .05)],
    queixo: loft('z', [[0, -.03, .08, .2, .08], [0, -.035, -.02, .4, .11], [0, -.03, -.14, .44, .1], [0, -.02, -.26, .3, .07]], CAIXA, BI_CREME),
    olho: [...loft('y', [[0, -.05, 0, .12, .13], [0, .02, 0, .145, .15], [0, .068, .004, .08, .09]], OITAVO, (i, k) => i ? BI_CARVAO_E : BI_CARVAO), ...haste([[.045, .012, -.03, .125, .125], [.063, .012, -.045, .108, .108]], BI_IRIS, OITAVO, [0, 1, 0]), ...olhao(.066, .012, -.046, .085, .096, [1, .05, -.75])],
    guelra: tufo(BI_CHAMA, BI_CHAMA_C), guelraF: tufo(BI_FRIA, BI_CARVAO_C),
    rabo1: [...loft('z', [[0, 0, -.04, .14, .125], [0, .004, .1, .135, .14], [0, .01, .24, .1, .13]], OITAVO, pele), ...pinta(0, .068, .1, .045)],
    ...Object.fromEntries([['', BI_CHAMA, BI_CHAMA_C], ['F', BI_FRIA, BI_CARVAO_C]].flatMap(([f, fora, meio]) => [
    // A ponta vira nadadeira em chama: escura no meio, acesa na borda. Na água vale a apagada.
    ['rabo2' + f, [...loft('z', [[0, .01, -.04, .105, .13], [0, .015, .1, .085, .125], [0, .02, .22, .055, .1]], OITAVO, pele), ...haste([[0, .07, -.02, .03, 0], [0, .12, .1, .035, .1], [0, .13, .24, .03, .12], [0, .2, .36, 0, 0]], (i, k) => i > 1 ? meio : fora, LOSANGO, [0, 1, 0])]],
    ['rabo3' + f, [...haste([[0, .02, -.04, .05, .09], [0, .03, .1, .055, .2], [0, .05, .22, .045, .16], [0, .1, .4, 0, 0]], (i, k) => i > 1 ? meio : k % 2 ? fora : BI_CARVAO, LOSANGO, [0, 1, 0])]]])),
    coxa: haste([[0, .03, 0, .07, .07], [0, -.03, 0, .095, .1], [0, -.12, 0, .07, .075]], (i, k) => k > 2 && k < 6 ? BI_CARVAO_C : BI_CARVAO, OITAVO, [0, 0, 1]), canela: haste([[0, .025, 0, .07, .07], [0, -.05, 0, .065, .07], [0, -.115, 0, .05, .055]], (i, k) => i ? BI_FERRUGEM : BI_CARVAO_C, OITAVO, [0, 0, 1]),
    pe: [...loft('z', [[0, .022, .045, .05, .036], [0, .02, -.02, .085, .04], [0, .013, -.075, .1, .026]], CAIXA, BI_FERRUGEM), ...[-.45, 0, .45].flatMap(a => haste([[Math.sin(a) * .05, .014, -.05, .036, .026], [Math.sin(a) * .12, .013, -.05 - Math.cos(a) * .07, .042, .028], [Math.sin(a) * .135, .012, -.05 - Math.cos(a) * .09, .02, .018]], BI_CREME, OITAVO, [0, 1, 0]))],
  };
};
function BI_poseSalamandra(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, anda = suave(.08, .8, e.v), corre = suave(2.6, 4, e.v), ph = e.fase, chapa = FA_mola(e, 'chapa', m.achata > 0 ? 1 : 0, dt, 300, 20), boia = seguir(e, 'boia', m.boia ? 1 : 0, 7, dt), fria = m.apaga > 0, folego = Math.sin(t * 1.7 + s), nado = BI_fase(e, 'nado', dt, 2 + e.v * 3), rema = Math.sin(nado);
  // Uma onda de lado corre do focinho à cauda, cada vez mais larga: é ela que empurra o corpo.
  const onda = k => Math.sin(VOLTA * ph - k) * anda * (.2 + corre * .06) * (1 - boia) + Math.sin(nado * .8 - k) * boia * .2 + Math.sin(t * .9 + s - k) * .05 * (1 - anda) * (1 - boia), a0 = onda(0) * .7, a1 = onda(1.15), a2 = onda(2.1) * 1.5, a3 = onda(3) * 1.9, a4 = onda(3.8) * 2.2;
  por('peito', null, 0, .17 + folego * .004 - chapa * .075 - e.pouso * .05 + corre * .015 - boia * .02, 0, boia * .12 + e.ar * trava((m.v?.[1] || 0) * .06, -.4, .4), a0, onda(.6) * -.25, [1 + chapa * .16, 1 - chapa * .22 + folego * .012, 1]); por('quadril', 'peito', 0, -.004, .05, -boia * .1, a1 - a0, 0);
  const olha = (1 - anda) * (1 - chapa); por('cabeca', 'peito', 0, .02, -.31, -boia * .22 - chapa * .04 + olha * (tique(t, s, 2.3) * .1 - .05) + e.dor * .3, -a0 * .9 + olha * tique(t, s + 1, 1.9, 53) * .4, olha * tique(t, s + 3, 2.9, 59) * .12, 1.1); por('queixo', 'cabeca', 0, -.005, 0, -.03 - e.dor * .3 - Math.max(0, folego) * .02 - chapa * .05, 0, 0);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    por('olho' + n, 'cabeca', l * .165, .105, -.12, 0, 0, 0, [l, piscar(t, s + (l > 0 ? 0 : .03)) * (1 - e.dor * .5), 1]);
    // Labareda: duas ondas de ritmo fixo, uma lenta e uma rápida. Assustada, elas se abrem.
    const lab = Math.sin(t * 7.3 + s + l) * .06 + Math.sin(t * 12.1 + s * 2 + l * 2) * .04, g = [l * (1 + lab + chapa * .35 - anda * .06), 1 + lab * 1.6 + chapa * .4, 1 + Math.sin(t * 5 + l) * .06]; por((fria ? 'gf' : 'g') + n, 'cabeca', l * .17, .03, .05, -.1 - corre * .3 + chapa * .25, l * (-.15 - corre * .45 + chapa * .15), 0, fria ? [l * .85, .7, .9] : g);
  }
  por('rabo1', 'quadril', 0, .0, .26, .03 - chapa * .06 + boia * .06, a2 - a1, 0); const f = fria ? 'F' : ''; por('rabo2' + f, 'rabo1', 0, .008, .24, -.04 + folego * .02, a3 - a2, 0); por('rabo3' + f, 'rabo2' + f, 0, .01, .22, -.1 + Math.sin(t * 1.3 + s) * .06, a4 - a3, 0, [1, 1 + Math.sin(t * 8 + s) * .07, 1 + Math.sin(t * 6 + s) * .05]);
  for (const [l, r] of quatroPatas) {
    // Patas em diagonal. O pé fica fincado enquanto apoia; o joelho aponta para fora, como em todo lagarto.
    const n = r + '' + l, q = passo(ph + (r === (l > 0 ? 1 : 0) ? .5 : 0), .58, e.passada * .58), H = vA.set(l * .11, -.03, r ? .15 : -.17).applyMatrix4(M[r ? 'quadril' : 'peito']), hx = H.x, hy = H.y, hz = H.z, vai = Math.sin(nado + (r ? 1.6 : 0) + (l > 0 ? 0 : Math.PI)), x = l * mistura(.27 + chapa * .05, .26, boia), z = mistura((r ? .2 : -.24) + q.z, (r ? .24 : -.14) + vai * .1, boia), y = mistura(.02 + q.y * mistura(.055, .08, corre) * anda, hy - .1 + rema * .02, Math.max(boia, e.ar * .8)), dx = x - hx, dz = z - hz, [b1, b2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .115, .115, 1), rumo = Math.atan2(-dx, -dz);
    por('q' + n, null, hx, hy, hz, 0, rumo, 0); por('u' + n, 'q' + n, 0, 0, 0, b1, 0, 0); por('c' + n, 'u' + n, 0, -.115, 0, b2 - b1, 0, 0); por('p' + n, null, hx - Math.sin(rumo) * (Math.sin(b1) + Math.sin(b2)) * .115 * 1, hy - (Math.cos(b1) + Math.cos(b2)) * .115 - .018, hz - Math.cos(rumo) * (Math.sin(b1) + Math.sin(b2)) * .115, (q.chao ? 0 : -Math.sin(q.k * Math.PI) * .5) * anda * (1 - boia) - boia * .6, -l * .5 + (r ? -l * .25 : 0), 0);
  }
  return fria ? { gD: 1, gE: 1, rabo2: 1, rabo3: 1 } : { gfD: 1, gfE: 1, rabo2F: 1, rabo3F: 1 };
}
ESCULPIDOS.salamandra = { malhas: BI_SALAMANDRA, pose: BI_poseSalamandra, ritmo: v => 2.3 + v * 1.25, juntas: { peito: 'peito', quadril: 'quadril', cabeca: 'cabeca', queixo: 'queixo', olhoD: 'olho', olhoE: 'olho', gD: 'guelra', gE: 'guelra', gfD: 'guelraF', gfE: 'guelraF', rabo1: 'rabo1', rabo2: 'rabo2', rabo3: 'rabo3', rabo2F: 'rabo2F', rabo3F: 'rabo3F', ...Object.fromEntries(quatroPatas.flatMap(([l, r]) => [['u' + r + l, 'coxa'], ['c' + r + l, 'canela'], ['p' + r + l, 'pe']])) } };
// Um pé de lava por perto, para o banho e para a fuga.
function BI_banheira(m) { let melhor = null; for (let i = 0; i < 16; i++) { const a = sorte(6.28), d = sorte(1, 10), x = m.p[0] + Math.cos(a) * d, z = m.p[2] + Math.sin(a) * d, y = BI_tona(x, m.p[1], z, LAVA); if (y !== null && Math.abs(y - m.p[1]) < 3 && (!melhor || d < melhor[3])) melhor = [x, y, z, d]; } return melhor; }
function BI_iaSalamandra(m, dt, c) {
  m.apaga = Math.max(0, (m.apaga || 0) - dt); m.achata = Math.max(0, (m.achata || 0) - dt); m.sobe = (m.sobe || 0) - dt; const agua = BI_molhado(m), lava = !agua && BI_molhado(m, LAVA) && !(m.sobe > 0) ? BI_tona(...m.p, LAVA) : null; m.boia = lava !== null;
  // Na água ela se apaga, fica cinzenta e só pensa em sair.
  if (agua) { if (!(m.apaga > 11)) { if (!m.apaga && c.dist < 20) efeito('apaga', .5); for (let i = 0; i < 6; i++) part(m.p[0] + sorte(-.3, .3), m.p[1] + .3, m.p[2] + sorte(-.3, .3), [.7, .7, .74], { v: [0, 1.4, 0], g: 0, vida: 1, tam: .14 }); } m.apaga = 12; m.medo = 1; if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = .8; m.margem = acharMargem(m); } }
  if ((m.acha = (m.acha || 0) - dt) <= 0) { m.acha = sorte(2, 4); m.lava = BI_banheira(m); }
  const perto = c.dist < (J.j.agacha ? 1.6 : 3.4); if (perto && !(m.medo > 0) && !m.boia) { m.medo = 2.6; m.achata = .32; m.zig = 1; }
  if (m.boia) return BI_ileso(m, () => { // só o lombo e as guelras de fora
    m.banho = (m.banho ?? sorte(5, 11)) - dt; m.apaga = 0; if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = .8; m.margem = acharMargem(m); } const sai = m.banho <= 0 && m.margem && c.dist > 5; if (sai) m.alvoYaw = Math.atan2(m.p[0] - m.margem[0], m.p[2] - m.margem[1]); else if (m.pensa <= 0) { m.pensa = sorte(2, 5); m.alvoYaw = sorte(6.28); }
    if (BI_boiar(m, dt, lava, { vel: sai ? 1.2 : .3, fundo: .2, sai }) && m.boia) m.alvoYaw += 2.4; FA_corpo(m, dt, c.cx, c.cy, c.cz);
  }), true;
  if (m.chao) m.banho = null; let vel = 0;
  if (m.achata > 0) vel = 0; else if (m.medo > 0) { // corre em zigue-zague, para a lava se houver uma do lado certo
    if (agua && m.margem) m.alvoYaw = Math.atan2(m.p[0] - m.margem[0], m.p[2] - m.margem[1]); // na água, a terra mais perto vale mais que fugir de alguém
    else if ((m.troca = (m.troca || 0) - dt) <= 0) { m.troca = sorte(.25, .45); m.zig = -(m.zig || 1); const foge = Math.atan2(c.dx, c.dz), casa = m.lava && Math.atan2(m.p[0] - m.lava[0], m.p[2] - m.lava[2]); m.alvoYaw = (casa !== null && casa !== undefined && !agua && Math.abs(voltas(casa - foge)) < 1.8 ? casa : foge) + m.zig * .45; } vel = m.d.vel * 2.6;
  } else { if (!m.quer && m.lava && Math.random() < dt * .05) m.quer = 12; m.quer = Math.max(0, (m.quer || 0) - dt); if (m.quer && m.lava) { m.alvoYaw = Math.atan2(m.p[0] - m.lava[0], m.p[2] - m.lava[2]); vel = m.d.vel; if (m.lava[3] > .5 && Math.hypot(m.p[0] - m.lava[0], m.p[2] - m.lava[2]) < .4) m.quer = 0; } else vel = FA_passeio(m, .5); }
  // Fagulhas de quem está acesa, poucas.
  if (!m.apaga && Math.random() < dt * 1.6) part(m.p[0] - Math.sin(m.yaw) * .4 + sorte(-.2, .2), m.p[1] + .38, m.p[2] - Math.cos(m.yaw) * .4 + sorte(-.2, .2), C.brasa, { v: [sorte(-.2, .2), .8, sorte(-.2, .2)], g: 0, vida: .7, tam: .04, brilho: 1.3 });
  if (!agua && vel && m.medo <= 0 && NIVEL[J.m.get(Math.floor(m.p[0] - Math.sin(m.yaw)), Math.floor(m.p[1] - .5), Math.floor(m.p[2] - Math.cos(m.yaw)))]) { vel = 0; m.alvoYaw += 2.2; m.pensa = 1; }
  BI_ileso(m, () => FA_mover(m, dt, vel, c, { gira: m.medo > 0 ? 11 : 5, borda: m.quer || m.medo > 0 ? 0 : 3 })); return true;
}
FA_criar('salamandra', { n: 'Salamandra de brasa', um: 'uma Salamandra de brasa', teto: 5, bando: [1, 2], vida: 7, l: .24, h: .36, vel: 1.3, xp: 3, voz: [420, 620], cai: [['carvao', 1, 2], ['brasa_flor', 0, 1]], ia: BI_iaSalamandra, nasce: l => BI_chaoNatural(l) && BI_ehVulcao(J.g.coluna(l.x, l.z)) && [B.escoria, B.cinza, B.basalto].includes(l.base) ? 2 : 0, pecas: FA_cores('#ff5a14', '#ffc62e', '#4a3540') }, 'As guelras são brasas acesas. Toma banho de lava como quem entra na banheira, e a água a apaga por um tempo.', 'Ilhas vulcânicas');
