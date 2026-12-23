/* ---------- Caranguejo da costa: anda de lado e cumprimenta com a garra grande ---------- */
const FA_CORAL = materia('#ef6a45', 'casca_rubra', { varia: .12 }), FA_CORAL_E = materia('#b83f37', 'casca_rubra', { varia: .12 }), FA_CORAL_C = materia('#ffa274', 'casca_mar', { varia: .1 }), FA_CONCHA = materia('#ffe9cf', 'areia', { varia: .06 }), FA_AZUL_C = materia('#3f8fb0', 'casca_gelo', { varia: .12 });
const FA_CARANGUEJO = () => {
  const casca = [[-.5, .0], [-.42, .32], [-.2, .5], [.2, .5], [.42, .32], [.5, .0], [.3, -.42], [-.3, -.42]];
  const garra = f => ({ mao: [...loft('z', [[0, 0, .03, .1 * f, .09 * f], [0, 0, -.06 * f, .24 * f, .2 * f], [0, 0, -.2 * f, .28 * f, .24 * f], [0, 0, -.3 * f, .17 * f, .16 * f]], OITAVO, (i, k) => k > 4 ? FA_CONCHA : i === 1 && k > 0 && k < 3 ? FA_CORAL_C : FA_CORAL), ...haste([[-.03 * f, -.05 * f, -.24 * f, .14 * f, .12 * f], [-.04 * f, -.06 * f, -.38 * f, .1 * f, .09 * f], [-.01 * f, -.02 * f, -.54 * f, 0, 0]], (i, k) => i ? FA_CONCHA : FA_CORAL, OITAVO, [0, 1, 0])], dedo: haste([[0, 0, .02, .1 * f, .11 * f], [0, .035 * f, -.12 * f, .11 * f, .1 * f], [0, -.01 * f, -.3 * f, 0, 0]], (i, k) => i ? FA_CONCHA : FA_CORAL_E, OITAVO, [0, 1, 0]) });
  const G = garra(1.35), P = garra(.72);
  return {
    // Casco largo, com quinas dos lados, pintas claras e o ventre de concha.
    corpo: [...loft('y', [[0, -.13, .0, .4, .28], [0, -.06, .0, .68, .46], [0, .01, .0, .8, .54], [0, .08, .0, .7, .47], [0, .14, .01, .42, .28]], casca, (i, k) => i < 1 ? FA_CONCHA : i === 1 ? (k % 2 ? FA_CORAL_E : FA_CONCHA) : i === 3 ? FA_CORAL_C : FA_CORAL), ...dois([ponta([.36, .02, -.08], [.49, .05, -.15], .09, .07, FA_CORAL_C, [0, 1, 0]), ponta([.38, .01, .04], [.48, .03, .05], .07, .06, FA_CORAL_C, [0, 1, 0])].flat()), ...[[-.14, .115, .03, .1], [.12, .12, .1, .08], [.05, .125, -.06, .07], [.24, .095, -.02, .06], [-.25, .09, -.07, .07]].flatMap(([x, y, z, r]) => bloco(x, y, z, r, .035, r, FA_CONCHA, FA_CONCHA, { b: .012, topo: .7 })), ...[-.05, 0, .05].flatMap(x => bloco(x, -.03, -.25, .035, .05, .03, FA_CORAL_E, FA_CORAL_E, { b: .01 }))],
    olho: [...loft('y', [[0, -.02, 0, .04, .04], [0, .1, 0, .032, .032], [0, .13, 0, .06, .06]], OITAVO, FA_CORAL_C), ...loft('y', [[0, .11, 0, .05, .05], [0, .14, 0, .095, .095], [0, .19, 0, .095, .095], [0, .225, 0, .045, .045]], OITAVO, OLHO), ...bloco(.02, .19, -.042, .03, .03, .012, LUZ_OLHO, LUZ_OLHO, { b: .004 })],
    braco: haste([[0, 0, .03, .08, .08], [0, .01, -.05, .1, .1], [0, 0, -.18, .08, .08], [0, 0, -.22, .05, .05]], (i, k) => k > 4 ? FA_CONCHA : FA_CORAL_E, OITAVO, [0, 1, 0]), maoG: G.mao, dedoG: G.dedo, maoP: P.mao, dedoP: P.dedo,
    coxa: haste([[0, .03, 0, .06, .06], [0, -.05, 0, .085, .1], [0, -.17, 0, .07, .08], [0, -.24, 0, .055, .06]], (i, k) => k % 3 ? FA_CORAL : FA_CORAL_E, OITAVO, [0, 0, 1]), pata: haste([[0, .02, 0, .055, .06], [0, -.08, 0, .06, .07], [0, -.22, 0, .035, .04], [0, -.32, 0, 0, 0]], (i, k) => i > 1 ? FA_AZUL_C : i ? FA_CORAL_C : FA_CORAL, OITAVO, [0, 0, 1]),
  };
};
const FA_SEIS = [-.12, .05, .2].flatMap((z, i) => [1, -1].map(l => [l, i, z, ((i + (l > 0 ? 0 : 1)) % 2) * .5]));
function FA_poseCaranguejo(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, anda = suave(.08, .7, e.v), ph = e.fase, d = m.lado || 1, am = seguir(e, 'am', m.ameaca > 0 ? 1 : 0, 9, dt), folego = Math.sin(t * 2 + s), aceno = (1 - anda) * (1 - am) * suave(.55, .75, Math.sin(t * .7 + s)), bate = Math.sin(t * 7);
  por('corpo', null, 0, .27 + anda * Math.abs(Math.sin(VOLTA * ph * 2)) * .02 + folego * .005 + am * .05 - e.pouso * .08 + e.ar * .02, 0, am * .24 + e.dor * .2, 0, anda * d * -.06 + Math.sin(VOLTA * ph) * .03 * anda);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) { const q = tique(t, s + l * 3, 1.3, 61); por('olho' + n, 'corpo', l * .11, .1, -.19, -.15 + q * .3 + e.dor * .8, 0, l * (-.16 - q * .15), [1, (1 - e.dor * .4) * piscar(t, s + l + 1), 1]); }
  // A garra grande acena de vez em quando; na ameaça as duas se erguem e a grande estala.
  const sobe = am * (1.05 + bate * .1) + aceno * (.7 + bate * .35); por('bG', 'corpo', .3, .0, -.16, .34 + sobe * .5, -.95 + am * .16, 0); por('mG', 'bG', 0, 0, -.2, -.12 + sobe * .55, 1.05 - am * .35, .2); por('dG', 'mG', .0, .06, -.36, .12 + am * (.35 + bate * .3) + aceno * .3 + Math.max(0, folego) * .06, 0, 0);
  const come = (1 - anda) * (1 - am) * suave(-.1, .3, Math.sin(t * .9 + s * 2)) * (1 - aceno); por('bP', 'corpo', -.29, -.03, -.17, am * .5 + come * Math.sin(t * 8) * .12, .9 - am * .3, 0); por('mP', 'bP', 0, 0, -.2, am * .5 + come * (.15 + Math.sin(t * 8 + 1) * .2), -1.15 + am * .4 - come * .35, -.2); por('dP', 'mP', 0, .032, -.19, .15 + am * .3 + come * Math.max(0, Math.sin(t * 8)) * .4, 0, 0);
  for (const [l, i, z0, f] of FA_SEIS) {
    const n = i + (l > 0 ? 'D' : 'E'), q = passo(ph + f, .55, e.passada * .55), H = vA.set(l * .28, -.06, z0).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, x = l * (.55 + e.ar * .05) - d * q.z, z = [-.2, .1, .36][i], y = q.y * .08 * anda, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .24, .32, 1);
    por('r' + n, null, hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + n, 'r' + n, 0, 0, 0, a1, 0, 0); por('t' + n, 'f' + n, 0, -.24, 0, a2 - a1, 0, 0);
  }
}
ESCULPIDOS.caranguejo = { malhas: FA_CARANGUEJO, pose: FA_poseCaranguejo, ritmo: v => 2.2 + v * 1.5, juntas: { corpo: 'corpo', olhoD: 'olho', olhoE: 'olho', bG: 'braco', mG: 'maoG', dG: 'dedoG', bP: 'braco', mP: 'maoP', dP: 'dedoP', ...Object.fromEntries(FA_SEIS.flatMap(([l, i]) => { const n = i + (l > 0 ? 'D' : 'E'); return [['f' + n, 'coxa'], ['t' + n, 'pata']]; })) } };
// Encara quem chega e desliza para o lado. Muito perto, sai correndo, sempre de lado.
function FA_iaCaranguejo(m, dt, c) {
  if (c.nada) return false; m.lado ??= 1; let vel = 0; m.ameaca = Math.max(0, (m.ameaca || 0) - dt);
  if (m.medo > 0 || c.dist < (J.j.agacha ? 1.2 : 2)) { if (m.medo <= 0) m.medo = 1.6; const foge = Math.atan2(c.dx, c.dz); if (!(m.troca > 0)) { m.troca = sorte(.7, 1.6); m.lado = Math.random() < .5 ? 1 : -1; m.alvoYaw = foge + m.lado * FA_ANG + sorte(-.4, .4); } vel = 4.4; }
  else if (c.dist < 4.5) { m.ameaca = .4; FA_olhar(m, c.dx, c.dz); if (!(m.troca > 0)) { m.troca = sorte(.6, 1.8); m.lado = Math.random() < .5 ? 1 : -1; m.quieto = Math.random() < .4; } vel = m.quieto ? 0 : m.d.vel * .7; }
  else { if (m.pensa <= 0) { m.pensa = sorte(1.2, 3.5); m.passeia = Math.random() < .6; m.lado = Math.random() < .5 ? 1 : -1; m.alvoYaw = m.yaw + sorte(-1, 1); } vel = m.passeia ? m.d.vel : 0; }
  m.troca = (m.troca || 0) - dt; const rumo = m.yaw - m.lado * FA_ANG; if (vel && !caminhoSeco(m, rumo)) { m.lado = -m.lado; if (!caminhoSeco(m, m.yaw - m.lado * FA_ANG)) { vel = 0; m.alvoYaw += dt * 4; } }
  FA_mover(m, dt, vel, c, { lado: -m.lado * FA_ANG, gira: 8, borda: 3 }); return true;
}
FA_criar('caranguejo', { n: 'Caranguejo da costa', teto: 6, bando: [1, 3], vida: 7, l: .36, h: .5, vel: 1.4, xp: 2, voz: [620, 380], cai: [['peixe_cru', 1, 1], ['lasca', 0, 1]], ia: FA_iaCaranguejo, pecas: FA_cores('#ef6a45', '#ffa274', '#ffe9cf') }, 'Uma garra é enorme e a outra é de pinça fina. Anda sempre de lado e ergue as duas quando alguém chega perto.', 'Praias');
