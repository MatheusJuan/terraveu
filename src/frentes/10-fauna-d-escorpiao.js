/* ---------- Escorpião gigante: anda sempre por cima da areia ---------- */
const FA_QUIT = materia('#4a3350', 'rocha', { varia: .16 }), FA_QUIT_E = materia('#2c1f33', 'basalto', { varia: .14 }), FA_QUIT_C = materia('#8a6076', 'rocha', { varia: .18 }), FA_COBRE = materia('#dc8e4c', 'areia', { varia: .12 }), FA_COBRE_E = materia('#a8643a', 'areia', { varia: .12 }), FA_FEL = materia('#b7d63c', null, { luz: .12, varia: .25, topo: 0 }), FA_FEL_VIVO = materia('#c9f03a', null, { luz: 1.1, varia: 0, topo: 0 }), FA_OLHO_A = materia('#ffc13a', null, { luz: 1, varia: 0, topo: 0 });
const FA_ESC_SEG = .34, FA_OITO = [-.42, -.2, .02, .24].flatMap((z, i) => [1, -1].map(l => [l, i, z, ((i + (l > 0 ? 0 : 1)) % 2) * .5]));
const FA_ESCORPIAO = () => {
  // Uma placa por anel: quina clara atrás, passando por cima da seguinte.
  const placa_ = (z, w, h, c, y = 0) => loft('z', [[0, y, z - .01, w * .9, h * .86], [0, y + .01, z + c * .4, w * 1.02, h * 1.02], [0, y + .015, z + c * .9, w, h], [0, y + .01, z + c * 1.05, w * .9, h * .88]], CASCO_P, (i, k) => k === 7 || k === 0 || k === 6 ? FA_COBRE_E : i === 1 || k === 3 ? FA_QUIT_C : FA_QUIT);
  const um = [...loft('z', [[0, 0, .06, .1, .1], [0, 0, -.04, .17, .16], [0, 0, -.3, .15, .15], [0, 0, -.4, .1, .1]], OITAVO, (i, k) => k < 4 ? FA_QUIT : FA_COBRE_E)], ante = [...loft('z', [[0, 0, .05, .1, .1], [0, 0, -.05, .18, .17], [0, 0, -.28, .2, .18], [0, 0, -.38, .12, .12]], OITAVO, (i, k) => k < 4 ? FA_QUIT : FA_COBRE_E), ...ponta([.08, .06, -.16], [.2, .13, -.2], .08, .06, FA_COBRE)];
  // Pinça: palma larga, dedo fixo por dentro e o dedo que fecha por fora.
  const garra = [...loft('z', [[0, 0, .04, .12, .1], [0, 0, -.06, .28, .2], [.01, 0, -.24, .36, .26], [0, 0, -.38, .24, .18]], OITAVO, (i, k) => i === 1 && k > 0 && k < 4 ? FA_QUIT_C : k < 4 ? FA_QUIT : FA_COBRE_E), ...haste([[-.08, 0, -.3, .16, .15], [-.13, 0, -.5, .12, .12], [-.08, 0, -.68, .07, .07], [.0, 0, -.78, 0, 0]], (i, k) => i ? FA_COBRE : FA_COBRE_E, OITAVO, [0, 1, 0]), ...[-.44, -.55].flatMap(z => ponta([-.09, 0, z], [-.015, 0, z - .02], .05, .05, OSSO))];
  const dedo = [...haste([[0, 0, .04, .1, .13], [.05, 0, -.1, .13, .13], [.05, 0, -.26, .09, .09], [-.03, 0, -.42, 0, 0]], (i, k) => i ? FA_COBRE : FA_QUIT, OITAVO, [0, 1, 0]), ...ponta([.02, 0, -.2], [-.05, 0, -.22], .05, .05, OSSO)];
  return {
    tronco: [...loft('z', [[0, -.02, -.66, .34, .16], [0, .01, -.56, .66, .28], [0, .05, -.3, .86, .38], [0, .06, -.05, .9, .4], [0, .04, .04, .78, .32]], CASCO_P, (i, k) => k === 7 || k === 0 || k === 6 ? FA_COBRE_E : k === 3 ? FA_QUIT_C : FA_QUIT),
      // Crista dos olhos no alto e três de cada lado.
      ...bloco(0, .26, -.34, .2, .1, .22, FA_QUIT_C, FA_COBRE, { b: .03, topo: .7 }), ...dois(olhao(.09, .27, -.38, .07, .08, [1, .4, -.9]).map(t => ({ ...t, m: t.m === OLHO ? FA_OLHO_A : t.m }))), ...dois([0, 1, 2].flatMap(i => bloco(.23 + i * .05, .1 - i * .015, -.545 + i * .05, .04, .04, .04, FA_OLHO_A, FA_OLHO_A, { b: .01 }))),
      ...dois(ponta([.07, -.04, -.62], [.05, -.13, -.78], .1, .08, FA_COBRE, [0, 0, 1])), ...dois(ponta([.36, .17, -.12], [.52, .26, .02], .14, .1, FA_QUIT_C, [0, 1, 0]))],
    abdome: [[0, .92, .42], [.17, .96, .44], [.34, .9, .42], [.51, .76, .37], [.67, .56, .3]].flatMap(([z, w, h]) => placa_(z, w, h, .19, .04)),
    seg: [...loft('z', [[0, 0, -.03, .16, .15], [0, 0, .04, .26, .23], [0, 0, .24, .28, .25], [0, 0, FA_ESC_SEG - .01, .19, .18]], OITAVO, (i, k) => k < 1 || k === 1 || k === 2 ? (i === 1 ? FA_QUIT_C : FA_QUIT) : k > 4 ? FA_COBRE_E : FA_QUIT), ...dois(ponta([.09, .1, .2], [.12, .2, .32], .07, .06, FA_COBRE, [0, 0, 1]))],
    // O bulbo guarda o veneno e acende antes da ferroada.
    ferrao: [...loft('z', [[0, 0, -.02, .15, .15], [0, 0, .06, .3, .28], [0, .01, .2, .33, .32], [0, .02, .32, .18, .18]], OITAVO, (i, k) => i === 1 && k % 2 ? FA_FEL : k > 4 ? FA_COBRE_E : FA_QUIT), ...haste([[0, .02, .28, .15, .15], [0, .08, .42, .1, .1], [0, .05, .56, .06, .06], [0, -.06, .66, 0, 0]], (i, k) => i ? OLHO : FA_COBRE, OITAVO, [1, 0, 0])],
    veneno: haste([[0, .12, 0, 0, 0], [0, 0, 0, .1, .1], [0, -.12, 0, 0, 0]], FA_FEL_VIVO),
    umD: um, umE: espelha(um), anD: ante, anE: espelha(ante), gaD: garra, gaE: espelha(garra), deD: dedo, deE: espelha(dedo),
    femur: [...loft('y', [[0, .04, 0, .08, .09], [0, -.05, 0, .13, .15], [0, -.36, 0, .1, .12], [0, -.5, 0, .08, .08]], OITAVO, (i, k) => k > 4 ? FA_QUIT_C : FA_QUIT)], tibia: loft('y', [[0, .05, 0, .09, .09], [0, -.05, 0, .1, .11], [0, -.4, .0, .06, .07], [0, -.62, 0, .014, .014]], OITAVO, (i, k) => i > 1 ? FA_COBRE : FA_COBRE_E),
  };
};
function FA_poseEscorpiao(e, m, t, por, M) {
  const dt = FA_passou(e, t), s = e.s, anda = suave(.08, .8, e.v), ph = e.fase, g = m.golpe, T = m.golpeT || 0, G = m.d?.golpes || {}, folego = Math.sin(t * 1.6 + s), alerta = seguir(e, 'al', m.raiva > 0 ? 1 : 0, 4, dt), dor = e.dor;
  // Cada golpe tem duas metades: a armada, lenta, e a descarga, rápida.
  const de = n => g === n ? [suave(0, G[n].arma * .75, T) * (1 - suave(G[n].arma - .04, G[n].arma + .05, T)), suave(G[n].arma - .05, G[n].arma + .04, T) * (1 - suave(G[n].arma + .18, G[n].arma + G[n].volta, T))] : [0, 0], [ag, bg] = de('garra'), [af, bf] = de('ferrao');
  por('tronco', null, 0, .56 + folego * .008 - af * .1 - bf * .04 + ag * .04 + anda * Math.abs(Math.sin(VOLTA * ph * 2)) * .012, -bg * .22 - bf * .34 + af * .12 + ag * .08, ag * .1 + bf * .14 - bg * .06 + dor * .1, anda * Math.sin(VOLTA * ph) * .025, 0);
  por('abdome', 'tronco', 0, -.02, .02, -.06 - bf * .1 + folego * .012, anda * Math.sin(VOLTA * ph) * -.05, 0);
  // Cauda: arco alto em repouso, mais alta e para trás ao armar, e por cima da cabeça na ferroada.
  const treme = af * Math.sin(t * 46) * .025, balanco = Math.sin(t * .9 + s) * .14 * (1 - af) * (1 - bf), base = -.5 - alerta * .16 + folego * .03 - af * .72 - bf * 1.2, curva = -.52 - alerta * .05 + folego * .012 + af * .2 + bf * .24;
  por('s0', 'abdome', 0, .1, .8, base, balanco * .5 + treme, 0); for (let i = 1; i < 5; i++) por('s' + i, 's' + (i - 1), 0, 0, FA_ESC_SEG, curva - (i > 2 ? .08 : 0), balanco * .3 + treme, 0, 1 - i * .02); por('ferrao', 's4', 0, 0, FA_ESC_SEG, -.35 + af * .5 - bf * .4 + alerta * .1, 0, 0, 1 + af * .16);
  por('veneno', 'ferrao', 0, -.08, .65, 0, 0, 0, Math.max(.001, af * (1 + Math.sin(t * 30) * .3)));
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    const vez = l > 0 ? 1 : .55, a = ag * vez, b = bg * vez, abre = .24 + alerta * .16 + Math.max(0, Math.sin(t * 1.2 + s + l)) * .16 + a * .55 + af * .3 - b * .34;
    por('um' + n, 'tronco', l * .32, .0, -.5, .16 + a * .34 - b * .1 + folego * .02, l * (-.95 - a * .4 + b * .62 - af * .25), 0); por('an' + n, 'um' + n, 0, 0, -.38, .1 + a * .12, l * (1.12 - a * .2 - b * .5 + folego * .03), 0); por('ga' + n, 'an' + n, 0, 0, -.37, -.3 - a * .3 + b * .1, l * (.12 + a * .1 - b * .16), 0, l > 0 ? 1.06 : .96); por('de' + n, 'ga' + n, l * .12, 0, -.3, 0, l * -abre, 0);
  }
  for (const [l, i, z0, f] of FA_OITO) {
    const q = passo(ph + f, .55, e.passada * .55), n = i + (l > 0 ? 'D' : 'E'), H = vA.set(l * .38, -.08, z0).applyMatrix4(M.tronco), hx = H.x, hy = H.y, hz = H.z, x = l * (.98 + (i === 1 || i === 2 ? .1 : 0) + af * .05), y = q.y * .13 * anda, z = [-.86, -.34, .24, .78][i] + q.z, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .5, .62, 1);
    por('r' + n, null, hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + n, 'r' + n, 0, 0, 0, a1, 0, 0); por('t' + n, 'f' + n, 0, -.5, 0, a2 - a1, 0, 0);
  }
}
ESCULPIDOS.escorpiao = { malhas: FA_ESCORPIAO, pose: FA_poseEscorpiao, ritmo: v => 1.1 + v * .62, juntas: { tronco: 'tronco', abdome: 'abdome', ferrao: 'ferrao', veneno: 'veneno', ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['s' + i, 'seg'])), ...Object.fromEntries(['um', 'an', 'ga', 'de'].flatMap(k => ['D', 'E'].map(n => [k + n, k + n]))), ...Object.fromEntries(FA_OITO.flatMap(([l, i]) => { const n = i + (l > 0 ? 'D' : 'E'); return [['f' + n, 'femur'], ['t' + n, 'tibia']]; })) } };
// Só pisa onde dá para ver o céu: não entra em caverna, não cai em buraco e nunca some debaixo da areia.
function FA_ceuAdiante(m, vel) { const s = Math.sign(vel || 1), x = Math.floor(m.p[0] - Math.sin(m.yaw) * s * (m.l + .6)), z = Math.floor(m.p[2] - Math.cos(m.yaw) * s * (m.l + .6)), y = Math.floor(m.p[1] + .3); for (let q = y + 1; q > y - 4; q--) if (SOLIDO[J.m.get(x, q, z)]) return J.m.luz(x, q + 1, z, 0) > 9 || q > y; return false; }
function FA_iaEscorpiao(m, dt, c) {
  if (FA_recolhe(m, c.dist)) return true; const caca = FA_caca(m, dt, c, 13, 26); let vel = 0;
  if (m.golpe) { if (!m.acertou) FA_olhar(m, c.dx, c.dz); FA_golpear(m, dt, c); }
  else if (caca) { FA_olhar(m, c.dx, c.dz); if (c.dh > 1.75) vel = m.d.vel; else if (c.dh < 1.2) vel = -1.2; if (m.espera <= 0 && c.dh < 2.4 && Math.abs(c.dy) < 1.8) { m.vez = (m.vez || 0) + 1; FA_armar(m, m.vez % 3 === 0 ? 'ferrao' : 'garra'); vel = 0; } }
  else vel = FA_passeio(m);
  if (vel && !FA_ceuAdiante(m, vel)) { vel = 0; m.barrado = .5; } FA_mover(m, dt, vel, c, { gira: m.golpe ? 5 : 4, borda: 3 }); return true;
}
FA_criar('escorpiao', { n: 'Escorpião gigante', um: 'um Escorpião gigante', mau: true, aguentaSol: true, teto: 3, vida: 30, l: .7, h: .95, vel: 2.7, dano: 4, xp: 12, voz: [95, 60], cai: [['couro', 1, 2], ['lasca', 0, 3], ['carne_crua', 0, 1]], ia: FA_iaEscorpiao, pecas: FA_cores('#4a3350', '#dc8e4c', '#8a6076'),
  golpes: { garra: { arma: .5, volta: .55, alcance: 2.25, dano: 3, empurra: 6, pausa: .55, cone: .35, som: [420, 900, .16, .14, 'square'] }, ferrao: { arma: .95, volta: .8, alcance: 2.5, dano: 4, empurra: 4, pausa: 1, cone: .6, som: [1500, 2600, .5, .1, 'sawtooth'], solta: (m, dx, dz, dh) => { m.v[0] += dx / (dh || 1) * 5; m.v[2] += dz / (dh || 1) * 5; Som.sopro(500, 2400, .2, .4); }, efeito: () => { if (!(J.j.envenenado > 0)) recado('Veneno de escorpião!'); J.j.envenenado = Math.max(J.j.envenenado || 0, 5); } } } },
  'Abre as garras antes de prender. Quando a cauda sobe e o ferrão acende, saia da frente: a picada envenena.', 'Dunas, mais à noite');
