/* ---------- Golem de obsidiana: dorme como um monte de pedra ---------- */
const BI_OBS = materia('#3b3033', 'fx_obsidiana', { varia: .3, topo: .22 }), BI_OBS_E = materia('#1e181b', 'fx_obsidiana', { varia: .3 }), BI_OBS_C = materia('#8a7168', 'fx_obsidiana', { varia: .3, topo: .2 }), BI_CROSTA = materia('#5a4650', 'escoria', { varia: .2 }), BI_MAGMA = materia('#ff5214', null, { luz: .6, varia: .1, topo: 0 }), BI_MAGMA_C = materia('#ffa22a', null, { luz: .7, varia: .06, topo: 0 });
const BI_GOLEM = () => {
  const pedra = (x, y, z, w, h, d, o) => bloco(x, y, z, w, h, d, BI_OBS, BI_OBS_C, { b: .045, ...o }), lasca = (a, b, w) => haste([[...a, w * .8, w * .6], [...a.map((v, i) => v + (b[i] - v) * .4), w, w * .75], [...b, 0, 0]], (i, k) => k % 2 ? BI_OBS_C : i ? BI_OBS : BI_OBS_E, LOSANGO, [0, .3, 1]), veio = l => haste(l.map((p, i) => [...p, i && i < l.length - 1 ? .05 : .012, .03]), BI_MAGMA, LOSANGO, [0, 0, 1]);
  return {
    pelve: [...pedra(0, .0, .0, .52, .26, .38), ...bloco(0, .14, 0, .34, .1, .26, BI_MAGMA, BI_MAGMA, { b: .02 }), ...dois(lasca([.2, .0, .1], [.36, -.18, .16], .16))],
    // Tronco em V, com o peito rachado e o coração exposto nas costas: é ali que dói.
    torso: [...loft('y', [[0, 0, 0, .44, .34], [0, .16, -.01, .74, .5], [0, .44, -.03, 1.06, .64], [0, .68, .0, 1.0, .58], [0, .8, .03, .6, .38]], CAIXA, (i, k) => k % 2 ? BI_OBS_C : i === 1 ? BI_OBS_E : BI_OBS),
      ...veio([[-.3, .62, -.33], [-.12, .47, -.352], [-.02, .26, -.29], [.02, .1, -.23]]), ...veio([[.33, .56, -.33], [.16, .42, -.352], [.0, .3, -.3]]), ...veio([[-.12, .47, -.354], [.02, .55, -.352], [.1, .7, -.31]]),
      ...bloco(0, .44, .28, .34, .34, .12, BI_MAGMA_C, BI_MAGMA, { b: .06 }), ...[[-.24, .6, .22, -.34, .86, .42], [.24, .62, .22, .3, .9, .46], [-.22, .3, .24, -.36, .2, .46], [.22, .28, .24, .36, .16, .44]].flatMap(([a, b, c, d, e, f]) => lasca([a, b, c], [d, e, f], .17)),
      ...bloco(-.45, .66, .02, .34, .12, .34, BI_MAGMA, BI_MAGMA, { b: .05 }),
      // Ombro esquerdo coroado de lascas, direito com uma laje: a silhueta não é igual dos dois lados.
      ...lasca([-.46, .6, .02], [-.72, 1.18, .08], .26), ...lasca([-.36, .66, .08], [-.44, 1.32, .2], .22), ...lasca([-.54, .5, -.04], [-.94, .92, -.06], .2), ...lasca([-.3, .7, -.08], [-.3, 1.08, -.1], .16), ...move3(pedra(0, 0, 0, .52, .2, .56, { topo: .8 }), .46, .72, .0, 0, 0, -.32), ...lasca([.5, .72, .1], [.66, .98, .18], .16)],
    // Cabeça pequena, enterrada entre os ombros, com dois olhos em brasa sob a testa.
    cabeca: [...pedra(0, .08, .0, .4, .32, .36, { topo: .86 }), ...pedra(0, .2, -.09, .46, .12, .3, { b: .03, topo: .8 }), ...bloco(0, .09, -.17, .32, .1, .04, OCO, OCO, { b: .01 }), ...dois(bloco(.085, .092, -.188, .085, .055, .03, BI_MAGMA_C, BI_MAGMA_C, { b: .012 })), ...pedra(0, -.08, -.05, .34, .14, .3, { b: .03, fundo: .8 }), ...lasca([.08, .22, .05], [.12, .44, .14], .12), ...lasca([-.06, .22, .08], [-.12, .36, .18], .1)],
    braco: [...bloco(0, .02, 0, .26, .22, .26, BI_MAGMA, BI_MAGMA, { b: .05 }), ...loft('y', [[0, .1, 0, .26, .28], [0, -.02, 0, .34, .36], [0, -.28, 0, .28, .3], [0, -.4, 0, .22, .24]], CAIXA, (i, k) => k % 2 ? BI_OBS_C : BI_OBS)],
    antebraco: [...bloco(0, .0, 0, .2, .16, .2, BI_MAGMA, BI_MAGMA, { b: .04 }), ...loft('y', [[0, .04, 0, .26, .26], [0, -.1, .0, .4, .4], [0, -.4, -.01, .48, .5], [0, -.5, -.01, .4, .42]], CAIXA, (i, k) => k % 2 ? BI_OBS_C : i ? BI_OBS : BI_OBS_E), ...lasca([.14, -.16, .12], [.3, .1, .2], .16)],
    punho: [...pedra(0, -.16, -.02, .52, .34, .52, { fundo: .86 }), ...[-.17, 0, .17].flatMap(x => pedra(x, -.24, -.27, .15, .18, .12, { b: .025 })), ...veio([[-.2, -.02, -.285], [0, -.07, -.29], [.2, -.02, -.285]])],
    coxa: [...bloco(0, .0, 0, .2, .16, .22, BI_MAGMA, BI_MAGMA, { b: .04 }), ...pedra(0, -.13, 0, .3, .3, .34, { fundo: .9 })], canela: [...pedra(0, -.12, 0, .34, .3, .36, { topo: .86 }), ...lasca([0, -.02, -.15], [0, .12, -.28], .14)],
    pe: [...pedra(0, .09, -.05, .42, .18, .54, { b: .035, topo: .86 }), ...[-.12, .02, .15].flatMap(x => pedra(x, .06, -.33, .12, .12, .1, { b: .022 }))],
  };
};
function BI_poseGolem(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, anda = suave(.1, .8, e.v), ph = e.fase, dorme = seguir(e, 'dorme', m.dorme ? 1 : 0, m.dorme ? 3 : 2.6, dt), g = m.golpe ? m.d.golpes[m.golpe] : null, arma = n => m.golpe === n && m.golpeT < g.arma ? suave(0, g.arma * .7, m.golpeT) : 0, bate = n => m.golpe === n && m.golpeT >= g.arma ? 1 : 0;
  const soco = seguir(e, 'soco', arma('soco'), 11, dt), socou = seguir(e, 'socou', bate('soco') * (m.golpeT < (g?.arma || 0) + .4 ? 1 : 0), 13, dt), ergue = seguir(e, 'ergue', arma('pancada'), 9, dt), caiu = seguir(e, 'caiu', bate('pancada') * (m.golpeT < (g?.arma || 0) + (g?.volta || 0) * .75 ? 1 : 0), bate('pancada') ? 26 : 5, dt), folego = Math.sin(t * 1.1 + s), passada = Math.sin(VOLTA * ph), tremor = ergue > .6 ? Math.sin(t * 38) * .012 : 0;
  // Dormindo ele se fecha: joelhos no chão, tronco dobrado, punhos na frente.
  const y = .64 - dorme * .24 - caiu * .16 + ergue * .03 + Math.abs(Math.cos(VOLTA * ph)) * .045 * anda - e.pouso * .1; por('pelve', null, tremor, y, dorme * .1 + caiu * .05, -dorme * .2 - caiu * .15, passada * .1 * anda, passada * .05 * anda);
  por('torso', 'pelve', 0, .16, -.02, -.12 - dorme * .92 - caiu * .72 + ergue * .4 + soco * .08 - socou * .28 - folego * .012 * (1 - dorme * .6) + e.dor * .12, passada * .16 * anda - soco * .55 + socou * .6, passada * -.04 * anda, [1 + folego * .008, 1, 1]);
  por('cabeca', 'torso', 0, .7 - dorme * .1, -.3 + dorme * .06, .12 + dorme * .3 + caiu * .5 - ergue * .3 + tique(t, s, 2.8) * .06 * (1 - dorme), (1 - dorme) * tique(t, s + 1, 2.4, 51) * .3 * (1 - anda * .6) + soco * .4 - socou * .4, 0);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    const eu = l > 0 ? 1 : 0, bal = passada * l * .42 * anda, so = soco * eu, sd = socou * eu; por('b' + n, 'torso', l * .62, .52, -.02, bal + .12 + dorme * 1.42 + ergue * 2.45 + caiu * 1.18 - so * .9 + sd * 1.65 + folego * .01, l * dorme * -.3, l * (.16 - dorme * .1 + ergue * -.1 + so * .3 - (ergue + caiu) * .16));
    por('a' + n, 'b' + n, 0, -.4, 0, .22 + Math.max(0, bal) * .5 + dorme * 1.1 + ergue * .35 + caiu * .68 + so * 1.35 - sd * .15, 0, 0); por('m' + n, 'a' + n, 0, -.47, 0, -.1 - dorme * 1.35 - caiu * 1.1, 0, 0);
    const q = passo(ph + (l > 0 ? 0 : .5), .62, e.passada * .62), H = vA.set(l * .19, -.06, 0).applyMatrix4(M.pelve), hx = H.x, hy = H.y, hz = H.z, chao = .17, ay = chao + q.y * .13 * anda, az = q.z + dorme * -.02 + caiu * (l > 0 ? -.12 : .14), [a1, a2] = dobrar(hy, hz, ay, az, .27, .27, 1); por('c' + n, null, hx, hy, hz, a1, 0, l * .04); por('n' + n, 'c' + n, 0, -.27, 0, a2 - a1, 0, 0); por('p' + n, null, hx + l * .02, ay - chao, az, (q.chao ? 0 : -Math.sin(q.k * Math.PI) * .25) * anda, 0, 0);
  }
}
ESCULPIDOS.golem = { malhas: BI_GOLEM, pose: BI_poseGolem, ritmo: v => .85 + v * .22, juntas: { pelve: 'pelve', torso: 'torso', cabeca: 'cabeca', ...Object.fromEntries(['D', 'E'].flatMap(n => [['b' + n, 'braco'], ['a' + n, 'antebraco'], ['m' + n, 'punho'], ['c' + n, 'coxa'], ['n' + n, 'canela'], ['p' + n, 'pe']])) } };
// A pancada acerta em volta quem está com o pé no chão: pular na hora certa escapa.
function BI_pancada(m) {
  const j = J.j, dx = j.p[0] - m.p[0], dz = j.p[2] - m.p[2], dh = Math.hypot(dx, dz), [x, y, z] = m.p; if (dh < 26) efeito('guardiao', .22 * (1 - dh / 28)); for (let i = 0; i < 26; i++) { const a = i * .2417, r = sorte(.8, 3); part(x + Math.cos(a) * r, y + .15, z + Math.sin(a) * r, i % 3 ? [.3, .24, .3] : C.brasa, { v: [Math.cos(a) * 2.4, sorte(1.5, 4), Math.sin(a) * 2.4], g: 11, vida: .8, tam: sorte(.07, .15), brilho: i % 3 ? 0 : 1.2 }); }
  if (dh < 3.5 && Math.abs(j.p[1] - y) < 1.3 && (j.chao || j.v[1] <= 0 && j.p[1] - y < .2) && FA_alcanca(m)) FA_acertar(m, m.d.golpes.pancada, dx, dz, dh);
}
function BI_iaGolem(m, dt, c) {
  const j = J.j; m.dorme ??= true; m.oculto = !!m.dorme; if (FA_recolhe(m, c.dist)) return true;
  if (m.dorme) { // só um monte de pedra, até alguém chegar perto ou bater
    if (!J.criativo && J.estado !== 'morto' && c.dist < (j.agacha ? 3 : 6.5) || m.bravo || m.dor > 0) { m.dorme = false; m.acorda = 1.3; m.raiva = 8; m.bravo = false; if (c.dist < 24) efeito('cascudo', .7); for (let i = 0; i < 10; i++) part(m.p[0] + sorte(-.6, .6), m.p[1] + sorte(.4, 1.4), m.p[2] + sorte(-.6, .6), [.32, .26, .32], { v: [sorte(-1, 1), 1.4, sorte(-1, 1)], g: 9, vida: .8, tam: .1 }); } BI_ileso(m, () => FA_mover(m, dt, 0, c, { gira: 0 })); return true;
  }
  if (m.acorda > 0) { m.acorda -= dt; FA_olhar(m, c.dx, c.dz); BI_ileso(m, () => FA_mover(m, dt, 0, c, { gira: 1.5 })); return true; }
  if (FA_golpear(m, dt, c)) { const g = m.d.golpes[m.golpe]; if (g && m.golpeT < g.arma - .2) FA_olhar(m, c.dx, c.dz); BI_ileso(m, () => FA_mover(m, dt, 0, c, { gira: g && m.golpeT < g.arma - .2 ? 3 : 0 })); return true; }
  const caca = FA_caca(m, dt, c, 13, 22, 6); let vel = 0;
  if (caca) { FA_olhar(m, c.dx, c.dz); const virado = Math.abs(voltas(m.alvoYaw - m.yaw)) < .5; if (m.espera <= 0 && virado && Math.abs(c.dy) < 2.4 && c.dh < 2.6) { m.vez = (m.vez || 0) + 1; FA_armar(m, m.vez % 3 === 0 || c.dh < 1.1 ? 'pancada' : 'soco'); if (c.dist < 20) efeito('golem', .8); } else vel = c.dh > 2 ? m.d.vel : 0; m.parado = 0; }
  else { vel = FA_passeio(m, .35) * .8; m.parado = (m.parado || 0) + dt; if (m.parado > 14 && c.dist > 9 && m.chao) { m.dorme = true; m.parado = 0; } }
  // Não sai da ilha nem sobe na cratera, e não entra na água. Na lava, anda como se fosse poça.
  if (vel) { const x = m.p[0] - Math.sin(m.alvoYaw) * 1.3, z = m.p[2] - Math.cos(m.alvoYaw) * 1.3; if (!BI_ehVulcao(J.g.coluna(Math.floor(x), Math.floor(z))) || [0, 1, 2].some(q => NIVEL[J.m.get(Math.floor(x), Math.floor(m.p[1]) - q, Math.floor(z))])) { vel = 0; if (!caca) { m.alvoYaw += 2.4; m.pensa = 1.5; } } }
  BI_ileso(m, () => FA_mover(m, dt, vel, c, { gira: 3, salto: 8.6 })); const passo_ = Math.floor((visual.get(m)?.fase || 0) * 2); if (vel && passo_ !== m.pisou) { m.pisou = passo_; if (c.dist < 14) Som.tom(58, 38, .16, .16 * (1 - c.dist / 15), 'triangle'); } return true;
}
FA_criar('golem', { n: 'Golem de obsidiana', um: 'um Golem de obsidiana', mau: true, aguentaSol: true, claro: true, teto: 2, bando: [1, 1], vida: 46, l: .58, h: 2.1, vel: 1.7, dano: 6, xp: 22, voz: [95, 55], cai: [['basalto', 2, 4], ['carvao', 1, 3], ['essencia', 0, 1]], ia: BI_iaGolem,
  // De frente a obsidiana segura quase metade. Depois da pancada ele fica curvado, com o coração aberto.
  aoFerir: (m, d, kx, kz) => { const g = m.golpe === 'pancada' && m.golpeT > m.d.golpes.pancada.arma, costas = -Math.sin(m.yaw) * kx - Math.cos(m.yaw) * kz > .3 * Math.hypot(kx, kz) && Math.hypot(kx, kz) > .1; return m.dorme ? d : g || costas ? d * 1.35 : d * .6; },
  golpes: { soco: { arma: .8, volta: .9, alcance: 2.7, dano: 5, cone: .45, alto: 2.4, empurra: 9, pausa: .7 }, pancada: { arma: 1.2, volta: 1.9, alcance: 0, dano: 7, empurra: 8, pausa: .6, solta: m => BI_pancada(m) } },
  nasce: l => BI_chaoNatural(l) && l.ceu > 8 && BI_ehVulcao(J.g.coluna(l.x, l.z)) && [B.escoria, B.cinza, B.basalto].includes(l.base) ? R.noite > .4 ? .5 : .3 : 0, pecas: FA_cores('#3b3033', '#ff5214', '#8a7168') }, 'Parece um monte de pedra até você chegar perto. Quando ergue os dois punhos, pule: a pancada corre pelo chão. O coração fica nas costas.', 'Ilhas vulcânicas');
