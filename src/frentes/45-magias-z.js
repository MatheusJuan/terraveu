/* ====================== MAGIAS DO VÉU: ENCAIXE NO JOGO ====================== */
// MG_lanca(tipo, [x, y, z], opções) põe uma magia no mundo. Daí em diante ela anda, soa, fere e some sozinha. Guia para outras frentes: laboratorio/magias/LEIA.md.
// O estado mora em MG.ativas e na própria magia, nunca na câmera. Nada é salvo: ao reabrir o mundo, quem conjurava recomeça sem golpe no ar.
const MG = { ativas: [], chao: new Map(), t: 0 }, MG_INVOCADOS = 4;
// Quem pode ser atingido. Hoje é um só; com mais gente no mundo, entra aqui.
const MG_corpos = () => [J.j];
// Altura do chão em (x, z), perto de y. Parede mais alta que dois blocos e tronco não contam: o anel passa por dentro.
function MG_chao(x, z, y) {
  x = Math.floor(x); z = Math.floor(z); const Y = Math.floor(y + .1), k = x + ',' + Y + ',' + z; let h = MG.chao.get(k); if (h !== undefined) return h; const alto = v => blocos[v].tronco ? 0 : NIVEL[v] ? .9 : Math.max(0, ...colisao[v].map(c => Math.min(1, c[4])));
  h = Y; if (!alto(J.m.get(x, Y + 2, z))) for (let i = 1; i > -7; i--) { const a = alto(J.m.get(x, Y + i, z)); if (a) { h = Y + i + a; break; } }
  if (MG.chao.size > 6000) MG.chao.clear(); MG.chao.set(k, h); return h;
}
// Há parede entre a magia e o corpo? O feixe para no primeiro bloco; o selo e o campo só não passam para um andar de baixo.
function MG_tapado(m, c) {
  if (m.tipo === 'chuva' || m.tipo !== 'feixe' && c.p[1] + c.h > m.p[1]) return false; const o = m.tipo === 'feixe' ? m.p : MG_sobe(m.p, .5);
  return [.5, .9].every(k => { const d = [c.p[0] - o[0], c.p[1] + c.h * k - o[1], c.p[2] - o[2]], n = Math.hypot(...d) || 1; return !!mirar(o, d.map(v => v / n), n - .3); });
}
// Em o, além dos campos de cada tipo: dono (criatura: se ela sai do mundo, a magia se desfaz), onde() (lugar que acompanha), mira() (alvo do feixe), motivo, paleta e aoMudar(fase, magia).
function MG_lanca(tipo, p, o = {}) {
  const m = MG_nova(tipo, p, o); m.dor = 0; m.passou = -1; m.batidas = 0; MG.ativas.push(m);
  if (tipo === 'chuva') { let teto = 3; while (teto < m.alto && !SOLIDO[J.m.get(Math.floor(p[0]), Math.floor(p[1]) + teto, Math.floor(p[2]))]) teto++; m.alto = Math.max(3, teto - 1); for (const q of m.lista) { let y = Math.floor(p[1] + m.alto); const para = v => SOLIDO[v] && !blocos[v].tronco; while (y > p[1] - 6 && !para(J.m.get(Math.floor(q[0]), y, Math.floor(q[1])))) y--; /* árvore não segura fragmento: a copa não é bloco */ q[2] = y + 1; } }
  if (tipo === 'portal') MG_alvoPortal(m); return m;
}
// O portal apanha por uma criatura invisível no lugar dele, fora de MOB e do diário, como os aros do Sandworm.
function MG_alvoPortal(m) {
  const n = 'Portal do Véu', b = m.corpo = { t: 'portal_veu', de: m, oculto: true, p: [...m.p], v: [0, 0, 0], l: .8, h: m.r * 2 + .3, vida: 1, yaw: 0, alvoYaw: 0, pensa: 0, anda: 0, fase: 0, dor: 0, espera: 0, medo: 0, chao: true, d: { n, vida: 1, l: .8, h: 3, xp: 0, voz: [300, 200], cai: [], pecas: [], ia: () => true, aoFerir: (_, d) => { m.forca -= d; m.dor = 1; Som.tom(1500, 700, .16, .3, 'triangle'); Som.chiado(2600, .1, .25, 3); if (m.forca <= 0) { MG_encerra(m); MG_som.quebra(1); } return 0; } } };
  J.mobs.push(b);
}
// Sai do portal sem XP nem itens, e nunca com mais de quatro invocadas vivas: não vira fazenda.
function MG_invoca(m) {
  if (J.criativo || J.mobs.filter(o => o.invocada).length >= MG_INVOCADOS) return null; const d = MG_une([m.dir?.[0] || 0, 0, m.dir ? m.dir[2] : 1]), D = MOB[m.cria], p = [.9, .5, 0].map(k => [m.p[0] + d[0] * k, m.p[1] + .05, m.p[2] + d[2] * k]).find(p => livreEm(p, D.l, D.h)); if (!p) return null;
  const o = criarMob(m.cria, p); o.d = Object.create(D, { xp: { value: 0 }, cai: { value: [] } }); Object.assign(o, { invocada: m.dono || m, bravo: true, yaw: Math.atan2(-d[0], -d[2]), v: [d[0] * 5, 3, d[2] * 5], espera: .8 }); m.aoSair?.(o); return o;
}

/* ---------- sons: cada feitiço avisa com uma voz própria ---------- */
const MG_som = {
  nasce: { selo: v => { Som.sopro(200, 900, .9, .3 * v); Som.tom(330, 495, .8, .13 * v, 'triangle'); }, feixe: v => { Som.tom(220, 440, 1, .14 * v, 'sawtooth'); Som.sopro(500, 1800, 1.2, .22 * v); }, chuva: v => [784, 659, 523].forEach((f, i) => Som.tom(f, f * .98, .5, .14 * v, 'sine', i * .13)), portal: v => { Som.tom(90, 60, 1.4, .35 * v, 'sawtooth'); Som.sopro(900, 260, 1.1, .3 * v); }, campo: v => { Som.tom(55, 110, 1.2, .5 * v, 'sawtooth'); Som.sopro(1200, 200, 1.6, .35 * v); }, coroa: v => [262, 392, 523].forEach((f, i) => Som.tom(f, f, 1.1, .13 * v, 'triangle', i * .18)) },
  puxa: v => { Som.tom(70, 36, 4.4, .3 * v, 'sawtooth'); Som.sopro(240, 1100, 4.4, .3 * v); }, sombra: v => Som.tom(120, 70, .9, .3 * v, 'square'),
  trava: v => { Som.tom(1175, 1175, .07, .26 * v, 'square'); Som.tom(1568, 1568, .1, .26 * v, 'square', .1); }, // o mesmo estalo duplo em todos: travou, saia
  golpe: v => { Som.tom(110, 28, .8, .7 * v, 'triangle'); Som.chiado(300, .7, .8 * v, .7, 'lowpass'); Som.tom(1900, 300, .35, .2 * v, 'sawtooth'); }, feixe: v => { Som.tom(1400, 180, .75, .32 * v, 'sawtooth'); Som.chiado(900, .7, .6 * v, .8); Som.tom(70, 40, .8, .5 * v, 'triangle'); },
  batida: v => { Som.tom(1500, 260, .22, .22 * v, 'triangle'); Som.chiado(420, .22, .5 * v, .8); }, quebra: v => [1800, 1400, 900].forEach((f, i) => Som.tom(f, f * .4, .3, .2 * v, 'triangle', i * .04)),
};
function MG_soa(m, n) { const v = trava(1.15 - Math.hypot(m.p[0] - J.j.p[0], (m.p[1] - J.j.p[1]) * .5, m.p[2] - J.j.p[2]) / 42); if (v <= .02) return; if (n === 'nasce') MG_som.nasce[m.tipo]?.(v); else if (n === 'golpe') { if (m.tipo === 'feixe') MG_som.feixe(v); else if (m.tipo === 'selo' || m.tipo === 'campo') MG_som.golpe(v); else if (m.tipo === 'portal') MG_som.quebra(v * .7); } else if (n !== 'fim') MG_som[n]?.(v); }

/* ---------- a cada quadro ---------- */
function MG_passo(m, dt) {
  if (m.dono?.d && !J.mobs.includes(m.dono)) MG_encerra(m); if (m.onde && !m.solta) m.p = [...m.onde()]; if (m.tipo === 'feixe') { if (m.mira) MG_mira(m, m.mira(), dt); m.livre = mirar(m.p, m.dir, m.alcance)?.t ?? m.alcance; }
  const vive = MG_anda(m, dt), f = MG_fase(m); m.dor = Math.max(0, m.dor - dt * 4);
  if (f.i !== m.passou || m.solta && !m.soltou) { m.passou = f.i; m.soltou = !!m.solta; MG_soa(m, f.n); if (m.tipo === 'portal' && f.n === 'golpe') MG_invoca(m); m.aoMudar?.(f.n, m); }
  if (m.corpo && (!vive || f.n === 'fim')) { J.mobs = J.mobs.filter(o => o !== m.corpo); m.corpo = null; }
  if (m.tipo === 'chuva' && !m.solta) { const n = m.lista.filter((_, i) => MG_marca(m, i).b >= 0).length; if (n > m.batidas) { m.batidas = n; const q = m.lista[n - 1], v = trava(1.1 - Math.hypot(q[0] - J.j.p[0], q[1] - J.j.p[2]) / 30); if (v > 0) MG_som.batida(v); } }
  const motivo = m.motivo || 'foi desfeito pela magia do Véu';
  for (const c of MG_corpos()) {
    const a = MG_acerto(m, c, MG_tapado); if (a) ferir(a.dano, motivo, a.kx, a.kz);
    if (m.tipo === 'campo' && c.barco == null && !(J.criativo && J.voa)) { const q = MG_arrasta(m, c.p, dt); if (q.dx || q.dz) { eixo(c, 0, q.dx); eixo(c, 2, q.dz); } if (q.raspa) ferir(m.raspa, motivo); }
  }
  return vive;
}
// A criatura que vem pelo portal aparece antes como sombra, crescendo na fenda.
function MG_sombras(t, dt) {
  for (const m of MG.ativas) {
    if (m.tipo !== 'portal' || !ESCULPIDOS[m.cria]) continue; const f = MG_fase(m); if (f.n !== 'sombra') continue; const d = MG_une([m.dir?.[0] || 0, 0, m.dir ? m.dir[2] : 1]), e = suave(0, .85, f.k), k = -.35 + .5 * f.k; m.vulto ||= { t: m.cria, d: MOB[m.cria], p: [...m.p], v: [0, 0, 0], fase: 0, anda: 0, chao: true, espera: 0, dor: 0 };
    monta(mA, m.p[0] + d[0] * k, m.p[1] + .15 + .35 * (1 - e), m.p[2] + d[2] * k, 0, Math.atan2(-d[0], -d[2]), 0, e, e, e); desenharModelo(m.vulto, mA, t, dt, [0, 0, 0], [.03, .012, .07, .05]);
  }
}
{ const desenha = Render.prototype.desenhar; Render.prototype.desenhar = function (dt) { MG_acende(dt); return desenha.call(this, dt); }; } // depois que todas as frentes pediram luz, antes do terreno
novaFrente({
  nome: 'magias',
  tick(dt) { if (!J.j || !MG.ativas.length) return; const l = MG.ativas; MG.ativas = []; const fica = l.filter(m => MG_passo(m, dt)); MG.ativas = [...fica, ...MG.ativas]; }, // uma magia pode lançar outra enquanto anda
  desenhar(t) { const dt = trava(t - MG.t, 0, .1); MG.t = t; MG_limpa(); if (!MG.ativas.length) return; MG_sombras(t, dt); MG_desenha(MG.ativas, { calmo: CALMO.matches, graos: !!OP.particulas, chao: MG_chao }); },
  aoMudar() { MG.chao.clear(); },
  abrir() { MG.ativas = []; MG_acesas = []; MG.chao.clear(); },
});
if (TESTE) queueMicrotask(() => Object.assign(window.T, { MG, MG_T, MG_lanca, MG_fase, MG_aviso, MG_encerra, MG_dentro, MG_campo, MG_chao, MG_acesas: () => MG_acesas, MG_VEU, MG_limpa }));
