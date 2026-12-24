/* ====================== ARAUTO ====================== */
// Fica atrás dos outros, com um estandarte nas costas do mundo. Do cristal dele saem até três fios de luz; quem está ligado bate mais forte, anda mais e apanha menos.
// Bater nele corta todos os fios de uma vez e o deixa tonto. Sozinho, só sabe empurrar quem chega perto.
const IN_FIO = { quantos: 3, alcance: 12, larga: 16, liga: 1.2, dano: 1.35, vel: 1.2, sofre: .65 };
const IN_ARAUTO = () => {
  // Cabeça em sino deitado: a boca de osso aberta para a frente, e lá no fundo a voz acesa.
  const sino = (i, k) => i === 4 ? OSSO : i > 4 ? OCO : i === 3 ? (k % 2 ? OSSO_VELHO : OSSO) : (i + k) % 2 ? BASALTO : LASCADO, dedo = x => ponta([x, -.06, -.04], [x * 1.4, -.2, -.1], .055, .055, OSSO, [0, 0, 1]);
  return {
    manto: [...loft('y', [[0, 0, .02, .82, .72], [0, .1, .02, .9, .8], [0, .42, .02, .66, .58], [0, .74, .02, .48, .42], [0, .94, .04, .4, .34]], OITAVO, (i, k) => i === 0 ? VEU_FRACO : (i + k) % 3 ? PANO_ESC : PANO),
      // Estola de osso e pano, com três losangos acesos descendo pela frente.
      ...haste([[0, .9, -.2, .2, .05], [0, .6, -.28, .22, .05], [0, .3, -.37, .25, .05], [0, .1, -.42, .22, .04]], (i, k) => k % 2 ? FORRO : PANO), ...[[.74, .1, -.27], [.5, .12, -.34], [.24, .14, -.42]].flatMap(([y, w, z]) => haste([[0, y + w * .85, z + .02, 0, 0], [0, y, z - .02, w, .05], [0, y - w * .85, z - .01, 0, 0]], IN_NEON)),
      ...[1, 3, 5, 7].flatMap(i => { const a = i * Math.PI / 4 + .4, c = Math.cos(a), s = Math.sin(a); return ponta([s * .41, .12, c * .37 + .02], [s * .56, -.02, c * .5 + .02], .24, .06, PANO, [s, 0, c]); })],
    gola: [...dois(move3(bloco(0, 0, 0, .34, .26, .44, BASALTO, LASCADO, { b: .05, topo: .7 }), .27, .02, .03, 0, 0, -.42)), ...loft('y', [[0, -.1, .02, .5, .42], [0, .04, .02, .52, .44], [0, .12, .02, .34, .3]], OITAVO, (i, k) => k % 2 ? PANO : FORRO)],
    cabeca: [...loft('z', [[0, .22, .34, .16, .16], [0, .22, .2, .36, .36], [0, .21, -.04, .44, .44], [0, .2, -.24, .6, .58], [0, .2, -.42, .86, .82], [0, .2, -.44, .7, .66], [0, .2, -.3, .44, .42], [0, .2, -.06, .26, .26]], OITAVO, sino), ...haste([[0, .2, -.06, 0, 0], [0, .2, -.16, .24, .24], [0, .2, -.3, 0, 0]], IN_NEON, HEX6, [0, 1, 0]),
      ...costura([[.0, .55, -.3, .2, .5]]), ...dois(haste([[.13, .4, .05, .12, .11], [.24, .56, .12, .12, .11], [.26, .78, .24, .06, .06], [.2, .92, .32, 0, 0]], (i, k) => i > 1 ? IN_CR_C : k % 2 ? OSSO : OSSO_VELHO, LOSANGO, [0, 0, 1]))],
    manga: haste([[0, .06, 0, .14, .14], [0, -.12, 0, .2, .19], [0, -.3, 0, .28, .24], [0, -.33, 0, .2, .17]], (i, k) => i > 1 ? OCO : k % 2 ? PANO : PANO_ESC, OITAVO), mao: [...bloco(0, -.04, 0, .15, .12, .15, OSSO_VELHO, OSSO, { b: .03 }), ...[-.05, 0.001, .05].flatMap(dedo)],
    // Haste do estandarte, travessa e, no alto, meio aro partido segurando o cristal de onde saem os fios.
    haste: [...haste([[0, -1.0, 0, .05, .05], [0, -.4, 0, .075, .075], [0, .9, 0, .065, .065]], (i, k) => k % 2 ? OSSO : OSSO_VELHO), ...bloco(0, .62, 0, .66, .09, .1, BASALTO, LASCADO, { b: .025 }), ...dois(ponta([.31, .62, 0], [.43, .7, 0], .09, .08, LASCADO, [0, 0, 1])),
      ...[-1, 1].flatMap(l => haste([[l * .05, .86, 0, .09, .1], [l * .2, .98, 0, .1, .12], [l * .22, 1.18, 0, .08, .1], [l * .1, 1.34, 0, 0, 0]], (i, k) => k % 2 ? LASCADO : BASALTO, OITAVO)), ...haste([[0, .92, 0, 0, 0], [0, 1.08, 0, .17, .17], [0, 1.17, 0, .15, .15], [0, 1.36, 0, 0, 0]], (i, k) => k % 2 ? IN_CR_C : IN_CR, HEX6)],
    pano: [...pano(4, 3, (u, v) => { const barra = [.62, .86, .72, .9, .58][Math.round(u * 4)]; return [(u - .5) * .56, -v * barra, ((Math.round(u * 4) % 2) - .5) * .05]; }, (i, j) => (i === 1 || i === 2) && j === 1 ? FORRO : i % 2 ? PANO : PANO_ESC, FORRO), ...haste([[0, -.16, -.06, 0, 0], [0, -.32, -.07, .17, .03], [0, -.48, -.06, 0, 0]], IN_NEON), ...haste([[0, -.16, .06, 0, 0], [0, -.32, .07, .17, .03], [0, -.48, .06, 0, 0]], IN_NEON)],
  };
};
const IN_X_HASTE = .5; // a haste fica à direita do corpo
function IN_poseArauto(e, m, t, por) {
  const dt = FA_passou(e, t), s = e.s, fz = m.fz || 'guia', T = m.fzT || 0, dor = e.dor, liga = seguir(e, 'liga', m.fios?.length ? 1 : 0, 5, dt), mole = seguir(e, 'mole', fz === 'atordoa' ? 1 : 0, 9, dt), sopra = seguir(e, 'sopra', fz === 'sopra' ? 1 : 0, 8, dt), solta = seguir(e, 'solta', fz === 'soprou' ? 1 : 0, 26, dt), vf = seguir(e, 'vf', -((m.v?.[0] || 0) * Math.sin(m.yaw || 0) + (m.v?.[2] || 0) * Math.cos(m.yaw || 0)), 4, dt), folego = Math.sin(t * 1.5 + s), rege = Math.sin(t * 3.1 + s);
  por('manto', null, dor * Math.sin(t * 41) * .03, .05 + folego * .02 - mole * .04 - (m.degrau || 0), 0, trava(vf * .07, -.2, .2) + mole * .22 - sopra * .16 + solta * .2, 0, Math.sin(t * 1.1 + s) * .03 + mole * .1 * Math.sin(t * 6), [1 + folego * .012, 1 - mole * .06, 1 + folego * .012]);
  por('gola', 'manto', 0, .92, .02, 0, 0, 0); por('cabeca', 'gola', 0, .06, -.02, -.1 - liga * .14 - sopra * .3 + solta * .34 + mole * .55 + folego * .03, Math.sin(t * .7 + s) * .2 * (1 - liga) * (1 - sopra), mole * .2, 1 + solta * .12);
  // A mão direita segura o estandarte; a esquerda rege quem está ligado.
  const ergue = liga * .16 + .02 * folego - mole * .1; por('haste', 'manto', IN_X_HASTE, 1.02 + ergue, -.1, -.05 + mole * -.3 + solta * .3 - trava(vf * .07, -.2, .2), 0, mole * -.3 - Math.sin(t * 1.1 + s) * .03); por('bandeira', 'haste', 0, .57, -.02, .05 + trava(vf * .16, -.6, .6) + Math.sin(t * 1.9 + s) * .07, Math.sin(t * 1.2 + s) * .08, 0);
  por('mangaD', 'manto', .27, .82, -.02, 1.0 + ergue * .8, 0, .5); por('maoD', 'mangaD', 0, -.3, 0, .2, 0, 0); por('mangaE', 'manto', -.27, .82, -.02, mistura(.5, 1.9 + rege * .3, liga) + sopra * .6 - mole * .4, 0, -.3 - liga * (.25 + .2 * Math.cos(t * 3.1 + s))); por('maoE', 'mangaE', 0, -.3, 0, -.3 * liga + rege * .3 * liga, 0, 0);
}
ESCULPIDOS.arauto = { malhas: IN_ARAUTO, pose: IN_poseArauto, ritmo: () => 1, max: 8, juntas: { manto: 'manto', gola: 'gola', cabeca: 'cabeca', haste: 'haste', bandeira: 'pano', mangaD: 'manga', mangaE: 'manga', maoD: 'mao', maoE: 'mao' } };
/* ---------- os fios ---------- */
const IN_cristal = m => [m.p[0] + Math.cos(m.yaw) * IN_X_HASTE + Math.sin(m.yaw) * .1, m.p[1] + 2.3, m.p[2] - Math.sin(m.yaw) * IN_X_HASTE + Math.cos(m.yaw) * .1];
// O aliado ganha uma ficha por cima da dele, só enquanto o fio existe. Nada em MOB muda.
function IN_fortalece(a, m) {
  const D = a.d, fere = D.aoFerir, g = D.golpes && Object.fromEntries(Object.entries(D.golpes).map(([k, q]) => [k, Object.create(q, { dano: { value: q.dano * IN_FIO.dano } })]));
  a.fio = { de: m, d: D }; a.d = Object.create(D, { dano: { value: (D.dano || 0) * IN_FIO.dano }, vel: { value: D.vel * IN_FIO.vel }, aoFerir: { value: (o, d, kx, kz) => (fere ? fere(o, d, kx, kz) ?? d : d) * IN_FIO.sofre }, ...(g && { golpes: { value: g } }) });
}
const IN_enfraquece = a => { if (a.fio) { a.d = a.fio.d; a.fio = null; } };
function IN_corta(m) { for (const f of m.fios || []) IN_enfraquece(f.a); m.fios = []; }
const IN_podeLigar = (m, o) => o !== m && o.d.mau && !o.d.chefe && !o.de && !o.fio && !o.oculto && o.t !== 'arauto' && MOB[o.t] && !m.fios.some(f => f.a === o) && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < IN_FIO.alcance && Math.abs(o.p[1] - m.p[1]) < 5 && IN_ve(IN_cristal(m), [o.p[0], o.p[1] + o.h * .6, o.p[2]]);
function IN_fios(m, dt) {
  m.fios = m.fios.filter(f => { const o = f.a, vale = J.mobs.includes(o) && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < IN_FIO.larga && (!o.fio || o.fio.de === m); if (!vale) { if (o.fio?.de === m) IN_enfraquece(o); return false; } f.k = Math.min(1, f.k + dt / IN_FIO.liga); if (f.k === 1 && !o.fio) { IN_fortalece(o, m); efeito('cheio', IN_perto(o)); } return true; });
  if ((m.procura = (m.procura || 0) - dt) > 0 || m.fios.length >= IN_FIO.quantos) return; m.procura = .5; const o = J.mobs.filter(o => IN_podeLigar(m, o)).sort((a, b) => Math.hypot(a.p[0] - m.p[0], a.p[2] - m.p[2]) - Math.hypot(b.p[0] - m.p[0], b.p[2] - m.p[2]))[0]; if (o) { m.fios.push({ a: o, k: 0 }); efeito('solta', IN_perto(m) * .5); }
}
/* ---------- comportamento ---------- */
function IN_iaArauto(m, dt, c) {
  m.fz ||= 'guia'; m.fios ||= []; m.fzT = (m.fzT || 0) + dt; const presa = IN_presa(m, c.dist, 20, 30), d = c.dh || 1; m.desperto = presa; let vx = 0, vz = 0;
  if (m.fz === 'atordoa') { if (m.fzT > 1.8) IN_fase(m, 'guia'); }
  else {
    if (presa) IN_fios(m, dt); else if (m.fios.length) IN_corta(m);
    if (m.fz === 'guia') {
      if (!presa) { const v = FA_passeio(m, .5); m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * 3); vx = -Math.sin(m.yaw) * v; vz = -Math.cos(m.yaw) * v; }
      else {
        IN_vira(m, c.dx, c.dz, dt, 5); const fora = d < 9 ? -1 : d > 13 ? 1 : 0; let gx = c.dx / d * fora, gz = c.dz / d * fora; // longe, mas à vista
        const meio = m.fios.reduce((q, f) => [q[0] + f.a.p[0] / m.fios.length, q[1] + f.a.p[2] / m.fios.length], [0, 0]); if (m.fios.length) { const ax = meio[0] - J.j.p[0], az = meio[1] - J.j.p[2], l = (-c.dx * az + c.dz * ax) / d / (Math.hypot(ax, az) || 1); gx += -c.dz / d * trava(l * 3, -.8, .8); gz += c.dx / d * trava(l * 3, -.8, .8); } // e com os aliados no meio do caminho
        vx = gx * m.d.vel; vz = gz * m.d.vel; if (d < 2.8 && m.espera <= 0 && Math.abs(c.dy) < 1.6) { IN_fase(m, 'sopra'); efeito('ventila', IN_perto(m)); }
      }
    } else if (m.fz === 'sopra') { IN_vira(m, c.dx, c.dz, dt, 5); if (m.fzT > .75) { IN_fase(m, 'soprou'); m.espera = 2.6; m.bote = 1; efeito('investida', IN_perto(m)); if (presa && d < 3.4 && Math.abs(c.dy) < 1.8 && FA_alcanca(m)) ferir(m.d.dano, `foi varrido pela voz de ${m.d.um}`, c.dx / d * 13, c.dz / d * 13); } }
    else if (m.fzT > .5) IN_fase(m, 'guia');
  }
  if (IN_desliza(m, dt, vx, vz) && presa && m.fz === 'guia') m.procura = Math.min(m.procura || 0, .1); IN_corpo(m, dt, c); if (!J.mobs.includes(m)) IN_corta(m); return true;
}
const IN_fereArauto = (m, d) => { if (m.fios?.length) efeito('quebrou', .8); IN_corta(m); IN_fase(m, 'atordoa'); return d; };
// Fio: nasce no cristal, chega ao aliado e pulsa na direção dele. Quem já está forte leva um anel nos pés.
function IN_desenhaFios(m, t) {
  const calmo = CALMO.matches, o = IN_cristal(m);
  for (const [i, f] of (m.fios || []).entries()) {
    const a = f.a, q = [a.p[0], a.p[1] + a.h * .6, a.p[2]], forte = a.fio?.de === m, meio = [0, 1, 2].map(k => (o[k] + q[k]) / 2 + (k === 1 ? .7 + (calmo ? 0 : Math.sin(t * 1.6 + i * 2) * .15) : 0)), cor = forte ? MG_VEU.fere : MG_VEU.prende;
    MG_fio(o, q, { c: meio, esp: forte ? .06 : .035, cor, nucleo: forte ? MG_VEU.nucleo : cor, escuro: .3, ate: f.k, forma: forte ? 1 : 0, s: i + 2 }); MG_fio(o, q, { c: meio, esp: .03, cor: MG_VEU.prende, ate: f.k, torto: .22, alfa: .8, fase: calmo ? 0 : t * 3, s: i + 11 });
    if (forte) { const y = MG_chao(a.p[0], a.p[2], a.p[1] + .4), r = a.l + .4; MG_anel([a.p[0], y + .07, a.p[2]], r, { larg: .24, esp: .05, seg: 20, cor: MG_VEU.fere, sinal: MG_VEU.nucleo, escuro: .5, n: 6, giro: calmo ? 0 : t * 1.4, chao: MG_chao, s: i }); MG_luz('ia' + i + m.fase.toFixed(0), q, 4, MG_VEU.luz, .5); if (OP.particulas) for (let k = 0; k < 3; k++) { const u = ((calmo ? .3 : t * .9) + k / 3) % 1, w = 1 - u; MG_grao([0, 1, 2].map(e => w * w * o[e] + 2 * w * u * meio[e] + u * u * q[e]), .1, { cor: MG_VEU.nucleo }); } }
  }
  if (m.fios?.length) MG_luz('ib' + m.fase.toFixed(0), o, 5, MG_VEU.luz, .7);
  if (m.fz === 'sopra') { const k = trava(m.fzT / .75), y = MG_chao(m.p[0], m.p[2], m.p[1] + .4); MG_anel([m.p[0], y + .08, m.p[2]], 3.4, { larg: .3, esp: .055, seg: 28, cor: MG_VEU.prende, escuro: .5, prog: suave(0, .3, k), chao: MG_chao, s: 4 }); MG_anel([m.p[0], y + .1, m.p[2]], Math.max(.2, 3.4 * k), { larg: .2, esp: .06, seg: 24, cor: MG_VEU.fere, escuro: .4, chao: MG_chao, s: 6 }); }
}
IN_criar('arauto', { n: 'Arauto', um: 'um Arauto', mau: true, vida: 16, l: .42, h: 1.75, vel: 2.1, dano: 2, xp: 11, teto: 1, voz: IN_VOZ('cascudo'), cai: [['essencia', 1, 3], ['lasca', 0, 2]], ia: IN_iaArauto, aoFerir: IN_fereArauto, aoMorrer: IN_corta, traca: IN_desenhaFios, pecas: FA_cores('#4a3a70', '#b14bff', '#bdb1c0', '#463f6c'),
  nasce: l => l.escuro ? l.caverna ? .15 : .12 : 0 }, 'Não luta bem sozinho: liga até três criaturas por fios de luz e as deixa mais fortes. Acerte o Arauto primeiro, e os fios se cortam de uma vez.', 'No escuro, atrás de outras criaturas do Véu');
if (TESTE) queueMicrotask(() => Object.assign(window.T, { IN_FIO, IN_cristal, IN_corta }));
