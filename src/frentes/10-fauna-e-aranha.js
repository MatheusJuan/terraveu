/* ---------- a caverna de cristal vista do jogo ---------- */
const FA_nucleo = Frentes.find(f => f.nome === FA_NOME); let FA_grutaC = null;
// A caverna em volta deste ponto, ou nada. Usa as mesmas contas da geração, inclusive o terreno protegido de mundos antigos.
function FA_grutas(x, z, raio) {
  if (FA_grutaC?.g !== J.g) { const guarda = new Set(J.protege); FA_grutaC = { g: J.g, seed: J.seed, coluna: J.g.coluna, cavado: J.g.cavado, minasPerto: J.g.minasPerto, sorteio: Nucleo.sorteio, mistura: Nucleo.mistura, MAR: Nucleo.MAR, BIOMA: Nucleo.BIOMA, livre: (a, b, r) => { for (let i = a - r >> 4; i <= a + r >> 4; i++) for (let k = b - r >> 4; k <= b + r >> 4; k++) if (guarda.has(chave(i, k))) return false; return true; } }; }
  return FA_nucleo.perto(FA_grutaC, x, z, raio);
}
const FA_naGruta = (x, y, z) => y > 7 && y < 32 && FA_grutas(x, z, 24).some(g => FA_nucleo.dentro(g, x, y, z));
for (const k of ['fa_cristal', 'fa_cristal_lilas', 'fa_ponta', 'fa_ponta_teto']) itens[k] = { k, n: blocos[B[k]].n, max: 60, bloco: B[k], so: true }; // só no catálogo do Construtor

/* ---------- Aranha de cristal: um geodo com pernas ---------- */
const FA_VID = materia('#8fe4f7', 'fa_vitrea', { luz: .1, varia: .35, topo: .1 }), FA_VID_L = materia('#b9a4ff', 'fa_vitrea', { luz: .1, varia: .3, topo: .1 }), FA_NUCLEO = materia('#4de3ff', null, { luz: .85, varia: .35, topo: 0 }), FA_CR = materia('#57c4e8', 'gelo', { luz: .16, varia: .45, topo: .1 }), FA_CR_E = materia('#3a5fb0', 'gelo', { luz: .08, varia: .4, topo: .1 }), FA_CR_L = materia('#a88cff', 'gelo', { luz: .22, varia: .4, topo: .1 }), FA_CR_P = materia('#c2ecfa', 'gelo', { luz: .1, varia: .25, topo: .06 }), FA_ESCURO = materia('#272447', 'basalto', { varia: .16 });
// Cada face da casca é uma vidraça: borda acesa, um risco de brilho e o meio aberto. As faces de tubo() vêm aos pares.
function FA_vitral(tris) { for (let i = 0; i + 1 < tris.length; i += 2) { const [a, b] = [tris[i], tris[i + 1]], normal = a.v[0] === b.v[0]; if (!normal && a.v[2] !== b.v[2]) break; a.uv = [0, 0, 0, 1, 1, 1]; b.uv = [0, 0, 1, 1, 1, 0]; if (!normal) for (const t of [a, b]) t.uv = [t.uv[4], t.uv[5], t.uv[2], t.uv[3], t.uv[0], t.uv[1]]; } return tris; }
const FA_ARANHA = () => {
  const lasca = (a, b, w, m = FA_CR) => haste([[...a, w * .8, w * .8], [...a.map((v, i) => v + (b[i] - v) * .45), w, w], [...b, 0, 0]], (i, k) => i ? FA_CR_P : k % 2 ? m : FA_CR_E, HEX6, [0, 0, 1]);
  return {
    // Cabeça escura e facetada, com oito olhos de cristal: dois grandes e seis miúdos.
    cabeca: [...loft('z', [[0, .0, .16, .2, .16], [0, .02, .04, .42, .28], [0, .02, -.12, .44, .3], [0, -.01, -.26, .3, .22], [0, -.03, -.31, .16, .12]], CRANIO, (i, k) => k === 0 ? FA_CR_E : FA_ESCURO), ...lasca([0, .12, .02], [0, .32, .14], .11, FA_CR_L), ...dois(lasca([.1, .11, .0], [.17, .25, .09], .08)),
      ...dois([...haste([[.075, .06, -.24, 0, 0], [.085, .055, -.27, .085, .085], [.09, .05, -.29, .05, .05]], FA_CR_P, HEX6, [0, 1, 0]), ...[[.17, .09, -.17, .045], [.19, .02, -.17, .04], [.035, .125, -.225, .035]].flatMap(([x, y, z, r]) => bloco(x, y, z, r, r, r, FA_CR_P, FA_CR_P, { b: .008 }))])],
    presa: haste([[0, .02, .02, .08, .08], [.01, -.05, -.05, .075, .075], [.0, -.14, -.07, .04, .04], [-.02, -.22, -.02, 0, 0]], (i, k) => i > 1 ? FA_CR_P : k % 2 ? FA_CR : FA_CR_E, HEX6, [0, 0, 1]),
    // Abdome: a casca vítrea por fora, o miolo aceso por dentro e cristais nascendo no lombo.
    casca: FA_vitral(loft('z', [[0, .0, -.04, .2, .18], [0, .06, .1, .56, .5], [0, .1, .34, .78, .68], [0, .1, .56, .72, .62], [0, .05, .76, .4, .36], [0, .02, .85, .12, .12]], HEX6, (i, k) => (i + k) % 3 ? FA_VID : FA_VID_L)),
    miolo: [...haste([[0, .02, .04, 0, 0], [0, .08, .22, .26, .24], [0, .09, .42, .34, .3], [0, .06, .66, 0, 0]], FA_NUCLEO, HEX6, [0, 1, 0]), ...haste([[0, .0, -.1, .16, .15], [0, .02, .0, .22, .2], [0, .03, .1, .14, .14]], FA_ESCURO, OITAVO, [0, 1, 0])],
    cristas: [...lasca([0, .34, .34], [.02, .84, .46], .22, FA_CR_L), ...lasca([.17, .3, .28], [.36, .62, .3], .16), ...lasca([-.18, .3, .36], [-.38, .66, .46], .17), ...lasca([.06, .32, .56], [.14, .62, .8], .15), ...lasca([-.06, .33, .2], [-.12, .56, .12], .12, FA_CR_L), ...lasca([-.1, .24, .66], [-.18, .42, .88], .11)],
    femur: haste([[0, .05, 0, .06, .06], [0, -.06, 0, .115, .115], [0, -.4, 0, .085, .085], [0, -.6, 0, .07, .07]], (i, k) => k % 2 ? FA_CR_E : i ? FA_CR : FA_ESCURO, HEX6, [0, 0, 1]), joelho: haste([[0, .1, 0, 0, 0], [0, .02, 0, .12, .12], [0, -.08, 0, 0, 0]], FA_CR_P, HEX6, [0, 0, 1]),
    tibia: haste([[0, .02, 0, .07, .07], [0, -.14, 0, .085, .085], [0, -.5, 0, .05, .05], [0, -.78, 0, 0, 0]], (i, k) => i > 1 ? FA_CR_P : k % 2 ? FA_CR : FA_CR_E, HEX6, [0, 0, 1]),
  };
};
const FA_OITO_A = [[-.62, -.98], [-.2, -.4], [.16, .3], [.5, .92]].flatMap(([z0, z1], i) => [1, -1].map(l => [l, i, z0 * .28, z1, ((i + (l > 0 ? 0 : 1)) % 2) * .5]));
function FA_poseAranha(e, m, t, por, M) {
  FA_uv(ESCULPIDOS.aranha); const dt = FA_passou(e, t), s = e.s, g = m.golpe, T = m.golpeT || 0, G = m.d?.golpes || {}, vy = m.v?.[1] || 0, naParede = seguir(e, 'par', m.parede ? 1 : 0, 9, dt), vv = Math.max(e.v, m.parede ? Math.abs(vy) : 0), anda = suave(.08, .8, vv); e.sobe = ((e.sobe || 0) + (m.parede ? Math.abs(vy) * dt / Math.max(.3, vv / (1.4 + vv * .6)) : 0)) % 1;
  const ph = e.fase + e.sobe, passada = vv / (1.4 + vv * .6), folego = Math.sin(t * 1.7 + s), de = n => g === n ? [suave(0, G[n].arma * .7, T) * (1 - suave(G[n].arma - .03, G[n].arma + .05, T)), suave(G[n].arma - .04, G[n].arma + .04, T) * (1 - suave(G[n].arma + .15, G[n].arma + G[n].volta, T))] : [0, 0], [ae, be] = de('estocada'), [ab, bb] = de('salto'), ar = e.ar * (1 - naParede), dor = e.dor;
  // Na parede o corpo inteiro deita para trás: as pernas ficam na pedra e as costas para fora. gira: sobe, desce ou anda de lado.
  let vira = m.rumoP || 0; e.vira = (e.vira ?? vira) + voltas(vira - (e.vira ?? vira)) * (1 - Math.exp(-dt * 8)); por('base', null, 0, .45 * naParede, -(m.l || .55) * naParede, naParede * FA_ANG, 0, 0); por('raiz', 'base', 0, 0, 0, 0, e.vira * naParede, 0);
  por('cabeca', 'raiz', 0, .52 + folego * .008 - ab * .2 + ae * .16 - be * .1 + anda * Math.abs(Math.sin(VOLTA * ph * 2)) * .015 - e.pouso * .15, -.12 - be * .22 + ab * .08, ae * .42 - be * .3 + ab * -.16 + ar * .2 + dor * .2, (1 - anda) * tique(t, s, 2.2) * .22, 0);
  por('casca', 'cabeca', 0, .0, .12, .12 + ae * -.3 + ab * .34 + folego * .02 - ar * .2, Math.sin(VOLTA * ph) * .05 * anda, 0, 1 + folego * .012); const pulsa = 1 + Math.sin(t * 2.6 + s) * .06 + (ab + ae) * (.18 + Math.sin(t * 24) * .06); por('miolo', 'casca', 0, 0, 0, 0, 0, 0, [pulsa, pulsa, 1]); por('cristas', 'casca', 0, 0, 0, 0, 0, 0);
  for (const [l, n] of [[1, 'D'], [-1, 'E']]) por('presa' + n, 'cabeca', l * .08, -.06, -.26, .1 + (ae + ab) * .7 - be * .5 + Math.max(0, Math.sin(t * 3 + s)) * .06, 0, l * (.1 + (ae + ab) * .25));
  for (const [l, i, z0, z1, f] of FA_OITO_A) {
    const n = i + (l > 0 ? 'D' : 'E'), q = passo(ph + f, .55, passada * .55), H = vA.set(l * .16, .0, z0).applyMatrix4(M.cabeca), ergue = i === 0 ? ae * .95 + be * .25 : 0, x = l * ([.72, 1.0, 1.0, .74][i] - ar * .25 - ab * .05) * (1 - ergue * .45), y = q.y * .16 * anda + ergue * .95 + ar * .25 + ab * (i === 0 ? .35 : 0), z = z1 + q.z - ergue * .1 - be * (i ? 0 : .5) + ar * (i > 1 ? .35 : -.2);
    // As pernas são postas no espaço da raiz, para acompanhar a parede.
    const inv = mB.copy(M.raiz).invert(), P = H.applyMatrix4(inv), hx = P.x, hy = P.y, hz = P.z, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .6, .78, 1);
    por('r' + n, 'raiz', hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + n, 'r' + n, 0, 0, 0, a1, 0, 0); por('j' + n, 'f' + n, 0, -.6, 0, 0, 0, 0, 1 + (ae + ab) * .3); por('t' + n, 'f' + n, 0, -.6, 0, a2 - a1, 0, 0);
  }
}
ESCULPIDOS.aranha = { malhas: FA_ARANHA, pose: FA_poseAranha, ritmo: v => 1.4 + v * .6, juntas: { miolo: 'miolo', casca: 'casca', cristas: 'cristas', cabeca: 'cabeca', presaD: 'presa', presaE: 'presa', ...Object.fromEntries(FA_OITO_A.flatMap(([l, i]) => { const n = i + (l > 0 ? 'D' : 'E'); return [['f' + n, 'femur'], ['j' + n, 'joelho'], ['t' + n, 'tibia']]; })) } };
// Parede: [eixo, sentido] da pedra em que ela está agarrada. Solta quando a pedra acaba, quando a presa está embaixo ou ao apanhar.
const FA_toca = (m, a, s) => { const guarda = m.p[a], b = eixo(m, a, s * .06); m.p[a] = guarda; return b; };
function FA_iaAranha(m, dt, c) {
  const caca = FA_caca(m, dt, c, 12, 24); let vel = 0; m.cansa = Math.max(0, (m.cansa || 0) - dt);
  if (m.parede) {
    const [a, s] = m.parede, o = a ? 0 : 2, falta = caca ? c.dy + 2.4 : m.alvoY - m.p[1], lado = caca ? trava([c.dx, , c.dz][o] * .8, -1.6, 1.6) : (m.ladoP || 0); m.alvoYaw = a ? (s < 0 ? 0 : Math.PI) : (s < 0 ? FA_ANG : -FA_ANG); m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * 10);
    m.v[1] = Math.abs(falta) < .25 ? 0 : Math.sign(falta) * m.d.vel * .7; m.v[o] = lado; m.v[a] = s; eixo(m, o, m.v[o] * dt); const teto = eixo(m, 1, m.v[1] * dt); if (teto) { if (m.v[1] < 0) m.parede = null; m.v[1] = 0; }
    // Rumo do corpo na parede: a cabeça aponta para onde ela vai.
    if (Math.hypot(m.v[1], lado) > .2) m.rumoP = Math.atan2(-(a ? -s * lado : s * lado), m.v[1]);
    m.tempoP = (m.tempoP || 0) + dt; const presa = m.parede && FA_toca(m, a, s); if (m.parede && !presa) { m.parede = null; m.v[a] = s * 2.5; m.v[1] = m.v[1] > 0 ? 3.5 : 0; m.cansa = 2; } // chegou à beirada: passa por cima
    if (m.parede && (m.dor > 0 || caca && c.dh < 4.5 && m.tempoP > .8 || !caca && m.tempoP > 9)) { m.parede = null; m.cansa = 5; m.v[a] = -s * (caca ? 0 : 2); if (caca && m.espera <= 0) { FA_armar(m, 'salto'); m.golpeT = m.d.golpes.salto.arma * .55; } }
    m.chao = true; m.anda = Math.hypot(m.v[1], lado); m.fase += dt; m.bote = Math.max(0, (m.bote || 0) - dt * 4); if (!m.parede) { m.rumoP = 0; m.chao = false; } return true;
  }
  if (m.golpe) { if (!m.acertou) FA_olhar(m, c.dx, c.dz); FA_golpear(m, dt, c); }
  else if (caca) { FA_olhar(m, c.dx, c.dz); if (c.dh > 1.5) vel = m.d.vel; if (m.espera <= 0 && Math.abs(c.dy) < 2.6 && m.chao) { if (c.dh < 1.9) { FA_armar(m, 'estocada'); vel = 0; } else if (c.dh > 2.6 && c.dh < 5) { FA_armar(m, 'salto'); vel = 0; } } }
  else vel = FA_passeio(m, .7);
  const bate = FA_mover(m, dt, vel, c, { salto: m.cansa > 0 || c.nada ? 8.3 : .01 }); // sem vontade de escalar, sobe degrau como os outros
  if (bate && vel && m.cansa <= 0 && !c.nada && !m.golpe) for (const a of [0, 2]) { const s = Math.sign(a ? -Math.cos(m.yaw) : -Math.sin(m.yaw)); if (!FA_toca(m, a, s)) continue; const passo1 = !SOLIDO[J.m.get(...[0, 1, 2].map(i => Math.floor(i === 1 ? m.p[1] + 1.2 : m.p[i] + (i === a ? s * (m.l + .3) : 0))))]; if (passo1) { if (m.chao) m.v[1] = 8.3; break; } m.parede = [a, s]; m.tempoP = 0; m.alvoY = m.p[1] + sorte(2, 7); m.ladoP = sorte(-.8, .8); m.rumoP = 0; break; }
  return true;
}
FA_criar('aranha', { n: 'Aranha de cristal', um: 'uma Aranha de cristal', mau: true, aguentaSol: true, teto: 4, vida: 22, l: .55, h: .9, vel: 3, dano: 4, xp: 12, voz: [1500, 2300], cai: [['lasca', 2, 5], ['essencia', 0, 1]], ia: FA_iaAranha, nasce: l => l.caverna && FA_naGruta(l.x, l.y, l.z) ? 3 : 0, pecas: FA_cores('#57c4e8', '#a88cff', '#dffaff', '#3a5fb0'),
  golpes: { estocada: { arma: .5, volta: .5, alcance: 2, dano: 3, empurra: 5, pausa: .6, cone: .4, som: [1900, 2600, .14, .12, 'triangle'] }, salto: { arma: .75, volta: .75, corre: .5, alcance: 1.25, dano: 4, empurra: 7, pausa: 1.1, som: [900, 3000, .6, .12, 'triangle'], solta: (m, dx, dz, dh) => { const n = dh || 1, v = trava((dh - .3) * 2.9, 4, 13); m.v = [dx / n * v, 6.2, dz / n * v]; m.chao = false; } } } },
  'Parada, parece mais um cristal. Sobe pelas paredes e salta quando o miolo pulsa mais forte.', 'Só nas cavernas de cristal');
BICHOS.lascado = ['Cristal que flutua e atira lascas de longe.', 'Só no fundo das cavernas'];
