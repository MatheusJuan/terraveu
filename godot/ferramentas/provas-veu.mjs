// Gabarito da frente véu: o jogo de verdade, no Node, em lutas curtas sobre um terreno feito à mão, com sorteio de semente fixa. Sai em godot/gerado/provas/veu/.
// O Godot repete as mesmas lutas em provas/veu_lutas.gd e compara quadro a quadro.   node godot/ferramentas/provas-veu.mjs [cena ...]
import { abrirJogo, gravar } from './comum.mjs';
const T = await abrirJogo(), { J, R, FRENTES, ESCULPIDOS, MOB, THREE } = T, DT = 1 / 60, V = T.avalia, B = T.Nucleo.B, H = 144, LADO = 6, r5 = v => typeof v === 'number' ? +v.toFixed(5) : v, l5 = l => Array.from(l, r5);
// Som, partícula, recado e recompensa são de outras frentes: aqui viram nada, mas os sorteios feitos nos argumentos continuam valendo.
let sons = []; globalThis.VEU_som = (...a) => sons.push(a.map(v => typeof v === 'number' ? +v.toFixed(3) : v)); let log = []; globalThis.VEU_log = (...a) => log.push(a);
V(`(() => { part = () => {}; efeito = (k, v = 1) => VEU_som('efeito', k, v); recado = t => VEU_log('recado', t); salvar = () => {}; soltar = s => VEU_log('solta', s.k, s.n); ganhar = n => VEU_log('xp', n); registrar = () => ({ vencidos: 0 }); ferir = (d, m, kx, kz) => VEU_log('ferir', d, m, +kx.toFixed(3), +kz.toFixed(3));
  MG_encerra = () => {}; MG_lanca = (t, p, o) => { const m = { t: 0, o, dir: [...o.dir] }; VEU_log('feixe', ...p.map(v => +v.toFixed(3))); VEU_magia.push(m); return m; };
  for (const k of ['tom', 'chiado', 'sopro']) Som[k] = (...a) => VEU_som(k, ...a); })()`.replace('VEU_magia', 'globalThis.VEU_magia'));
for (const k of ['vigia', 'vulto', 'cisma', 'arauto']) T.prepararModelo(ESCULPIDOS[k]); for (const k of ['sandworm', 'urso', 'ch_solto', 'ch_neve', 'ch_ninho']) V('CH_modelo')(k); // antes do sorteio fixo: criar malha no three.js gasta Math.random
let s = 1, gasto = 0; Math.random = () => { gasto++; s = s * 16807 % 2147483647; return s / 2147483647; };
const FASES = [['trava', 1.35], ['golpe', 2.05], ['fim', 2.55]]; // o relógio do feixe da Sentinela
const chefes = FRENTES.find(f => f.nome === 'chefes'), inimigos = FRENTES.find(f => f.nome === 'inimigos'), FR = V('CH_FR');

// Terreno: altura por coluna e blocos soltos. dunas para o Sandworm e os inimigos; salao, uma caverna fechada com pilares, para o Urso.
const alt = (x, z) => 60 + Math.round(1.4 * Math.sin(x * .06) + 1.4 * Math.cos(z * .05)), TOCA = { x: 0, y: 60, z: 0, h: 90, d: 30, dx: 1, dz: 0 };
function terreno(tipo) {
  const alturas = [], soltos = []; J.m = new T.Nucleo.Mundo(); J.ed.clear();
  for (let x = -LADO * 16; x < LADO * 16; x++) for (let z = -LADO * 16; z < LADO * 16; z++) alturas.push(tipo === 'salao' ? 59 : alt(x, z));
  if (tipo === 'salao') { for (let x = -40; x < 60; x++) for (let z = -30; z < 30; z++) { const q = FR.naToca(TOCA, x, z), dentro = q.e < 1 || q.u > 8 && Math.abs(q.v) < 3.4, pilar = [[6.5, 7.5], [6.5, -7.5], [-5.5, 8.5], [-5.5, -8.5]].some(([a, b]) => Math.hypot(q.u - a, q.v - b) < 1.35); if (!dentro && q.e < 1.3 || pilar || !dentro && q.u > 8 && q.u < 40 && Math.abs(q.v) < 6) for (let y = 60; y < 76; y++) soltos.push([x, y, z, B.gelo]); } }
  else for (let i = 0; i < 5; i++) for (let y = 0; y < 3; y++) soltos.push([12, alt(12, i - 2) + 1 + y, i - 2, B.pedra ?? B.rocha]); // um muro para tapar a vista
  const chao = tipo === 'salao' ? B.gelo : B.areia, em = (x, z) => alturas[(x + LADO * 16) * LADO * 32 + z + LADO * 16];
  for (let a = -LADO; a < LADO; a++) for (let b = -LADO; b < LADO; b++) { const c = new Uint8Array(256 * H); let topo = 0; for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) { const h = em(a * 16 + x, b * 16 + z); topo = Math.max(topo, h); for (let y = 0; y <= h; y++) c[x | z << 4 | y << 8] = chao; } for (const [x, y, z, id] of soltos) if (x >> 4 === a && z >> 4 === b) { c[x & 15 | (z & 15) << 4 | y << 8] = id; topo = Math.max(topo, y); } J.m.entrar(a, b, c, topo); }
  J.g.coluna = (x, z) => ({ h: em(x, z) ?? 59, bio: 2 }); V('CH_ctx = null'); return { lado: LADO, chao, alturas, soltos };
}
const tocaReal = FR.tocaDaRegiao; let atual; FR.tocaDaRegiao = (...a) => atual === 'salao' ? TOCA : atual === 'real' ? tocaReal(...a) : null;

const m12 = M => l5([0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].map(i => M.elements[i]));
// anda(q, i): onde o jogador está no quadro i. faz: o que acontece em certos quadros.
const CENAS = {
  vigia: { terreno: 'dunas', n: 900, cria: [['vigia', 0, 0]], anda: i => [14 * Math.cos(i * .006), 9 * Math.sin(i * .006)] },
  vulto: { terreno: 'dunas', n: 1500, cria: [['vulto', 0, 6]], anda: i => [3 + i * .004, -4 + 3 * Math.sin(i * .01)], fere: { 200: [0, 3], 520: [0, 2] } },
  cisma: { terreno: 'dunas', n: 1500, cria: [['cisma', 0, 5]], anda: i => [2 * Math.sin(i * .008), -2 + 2 * Math.cos(i * .005)], fere: { 300: [0, 9], 420: [0, 9], 540: [0, 30] } },
  arauto: { terreno: 'dunas', n: 1200, cria: [['arauto', 0, 14], ['cisma', 3, 8], ['vulto', -4, 7]], anda: i => [1.5 * Math.sin(i * .01), -1], fere: { 800: [0, 2] } },
  sandworm: { terreno: 'dunas', n: 5400, chefe: 'sandworm', anda: i => [6 * Math.sin(i * .004), 5 * Math.cos(i * .003)], dano: 14 },
  sandworm_longo: { terreno: 'dunas', n: 5400, chefe: 'sandworm', anda: i => [7 * Math.cos(i * .005), 6 * Math.sin(i * .004)], dano: 6, janela: 60 }, // passa pelas quatro fases
  sandworm_areia: { terreno: 'dunas', n: 2400, chefe: 'sandworm', anda: i => [6 * Math.sin(i * .004), 5 * Math.cos(i * .003)], dano: 14, clima: { chove: true, i: 1, n: 3, t: 1e9 } }, // tempestade no máximo: o aviso fica 25% mais longo
  urso: { terreno: 'salao', n: 5400, chefe: 'urso', anda: i => [4 + 5 * Math.cos(i * .011), 5 * Math.sin(i * .009)], dano: 11 },
  urso_longo: { terreno: 'salao', n: 5400, chefe: 'urso', anda: i => [3 + 7 * Math.cos(i * .009), 6 * Math.sin(i * .007)], dano: 6 }, // as três fases, com rugido e salto
};
// No terreno gerado de verdade: o Urso acorda com passos na toca, e o Sandworm, com três toques no sino. Aqui a luta começa sozinha, como no jogo.
const daToca = i => { const w = Math.max(0, i - 180) * .011; return i < 180 ? [14.03 - i / 12, 0] /* o ,03 tira o jogador de cima do limite exato de 9 blocos */ : [-.97 + 5 * (1 - Math.cos(w)), 5 * Math.sin(w)]; };
Object.assign(CENAS, {
  toca_real: { terreno: 'real', seed: 100, raio: 3, n: 5400, acha: g => FR.tocasPerto(g, 0, 0, 4).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], onde: (t, i) => { const [u, v] = daToca(i); return [t.x + .5 + u * t.dx - v * t.dz, t.z + .5 + u * t.dz + v * t.dx, t.y]; }, dano: 11 },
  sino_real: { terreno: 'real', seed: 7, raio: 6, n: 4200, acha: g => FR.sinosPerto(g, 0, 0, 5).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], onde: (s, i) => [s.x - 10 - Math.min(12, i * .02), s.z - 14 + 7 * Math.sin(i * .004)] /* areia pura, a noroeste */, toques: [10, 50, 90], dano: 14 },
  // O mesmo sino, com o jogador a leste, em chão de fronteira entre biomas: até a 1.57 o Sandworm acordava e desistia em 14 s.
  // Quem fere é o jogador, com a arma na mão: mira, golpe, recuperação e alcance de verdade.
  golpe_sandworm: { terreno: 'dunas', n: 5400, chefe: 'sandworm', anda: i => [6 * Math.sin(i * .004), 5 * Math.cos(i * .003)], arma: 'multi' },
  golpe_urso: { terreno: 'salao', n: 5400, chefe: 'urso', anda: i => [4 + 5 * Math.cos(i * .011), 5 * Math.sin(i * .009)], arma: 'presa_sandworm' },
  sino_fronteira: { terreno: 'real', seed: 7, raio: 6, n: 4200, acha: g => FR.sinosPerto(g, 0, 0, 5).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], onde: (s, i) => [s.x + 10 + Math.min(12, i * .02), s.z + 8 * Math.sin(i * .004)], toques: [10, 50, 90], dano: 14 },
});
function real(c) {
  T.mundo(c.seed, { gen: 4 }); R.dia = 0; R.noite = 1; V('CH_ctx = null'); const q = c.acha(V('CH_contexto()')); T.perto(q.x, q.z, c.raio); c.anda = i => { const [x, z, y] = c.onde(q, i); return [x, z, y ?? J.g.coluna(Math.floor(x), Math.floor(z)).h + 1]; };
  c.sino = { id: B.sino_areia, x: q.x, y: q.h + 2, z: q.z }; if (c.toques && J.m.get(q.x, q.h + 2, q.z) !== B.sino_areia) throw new Error('o sino não está onde devia'); return { seed: c.seed, centro: [q.x, q.z], raio: c.raio };
}
function poe(j, i, c) { const [x, z, y = J.g.coluna(Math.floor(x), Math.floor(z)).h + 1] = l5(c.anda(i)); const [X, Z] = l5(c.anda(Math.max(0, i - 1))); j.p = [x, y, z]; j.v = [(x - X) * 60, 0, (z - Z) * 60]; j.yaw = i * .01; }
// Com o chefe aberto, o jogador vai para o lado dele e olha para o corpo; fora disso, segue o caminho. bate: a parte de simular() que cuida do golpe.
function encosta(j, m) {
  const c = m?.ch; if (!c?.aberto) return; const a = c.corpo?.a[4], o = a ? [a.x, a.y, a.z] : [m.p[0], m.p[1] + 1.6, m.p[2]], g = (a ? a.yaw : m.yaw), d = a ? 2.4 : 3; j.p = l5([o[0] + Math.cos(g) * d, a ? V('CH_chao')(o[0] + Math.cos(g) * d, o[2] - Math.sin(g) * d) : m.p[1], o[2] - Math.sin(g) * d]);
  j.yaw = Math.atan2(j.p[0] - o[0], j.p[2] - o[2]); j.pit = Math.atan2(o[1] - j.p[1] - 1.6, d);
}
function bate(j) {
  J.recarga = Math.max(0, J.recarga - DT); J.golpe = Math.max(0, J.golpe - DT * 3.3); V('andarGolpe')(DT); const o = V('olho')(), f = V('frente')(); J.alvo = V('mirar')(o, f, 5); J.alvoMob = null; let perto = Math.min(3.6, J.alvo?.t ?? 9);
  for (const m of J.mobs) { const h = V('raioCaixa')(o, f, [m.p[0] - m.l, m.p[1], m.p[2] - m.l, m.p[0] + m.l, m.p[1] + m.h, m.p[2] + m.l]); if (h && h.t < perto) { perto = h.t; J.alvoMob = m; } } if (J.alvoMob) T.atacar();
}
function roda(nome) {
  const c = CENAS[nome]; T.mundo(7); R.dia = 0; R.noite = 1; atual = c.terreno; const mundo = atual === 'real' ? real(c) : terreno(atual); chefes.abrir(null); s = 4242; gasto = 0; log = []; globalThis.VEU_magia = []; J.mobs = []; J.dia = 3; J.dif = 1; if (c.clima) J.clima = { ...c.clima }; const j = J.j; Object.assign(j, { l: .3, h: 1.75, agacha: false, barco: null, chao: true, veste: [null, null, null], vida: 20 }); poe(j, 0, c);
  for (const [t, x, z] of c.cria || []) T.criarMob(t, [x, J.g.coluna(x, z).h + 1.02, z]);
  if (c.chefe === 'sandworm') V('CH_acordaVerme')([0, J.g.coluna(0, 0).h + 1, 0]); if (c.chefe === 'urso') V('CH_acordaUrso')([TOCA.x, TOCA.y, TOCA.z]);
  if (c.arma) { J.j.inv[0] = T.Nucleo.novo(c.arma); J.j.sel = 0; J.recarga = J.golpe = 0; J.atq = J.alvoMob = J.minera = null; } const quadros = [], CH = V('CH'), golpes = new Set(); let viu = false; CH.ronco = 0; /* abrir() não o zera, e ele passaria de uma cena para a outra */ const depois = []; globalThis.setTimeout = (f, ms) => { depois.push([quadros.length + 1 + Math.round(ms * .06), f]); };  // o relógio de parede não corre aqui: vira contagem de quadros
  for (let i = 1; i <= c.n; i++) {
    const t = i * DT; poe(j, i, c); if (c.arma) encosta(j, CH.m); T.U.uTempo.value = t; const antes = log.length; sons = []; if (c.toques?.includes(i)) chefes.usar(c.sino);
    for (const m of [...J.mobs]) { const D = m.d, dx = j.p[0] - m.p[0], dy = j.p[1] - m.p[1], dz = j.p[2] - m.p[2], dh = Math.hypot(dx, dz), dist = Math.hypot(dh, dy); m.dor = Math.max(0, m.dor - DT); m.espera -= DT; m.pensa -= DT; m.medo = Math.max(0, m.medo - DT); D.ia(m, DT, { dx, dy, dz, dh, dist, cx: Math.floor(m.p[0]), cy: Math.floor(m.p[1] + .3), cz: Math.floor(m.p[2]), nada: false }); }
    for (const g of globalThis.VEU_magia) { const a = g.t; g.t += DT; for (const [f, q] of FASES) if (a < q && g.t >= q) g.o.aoMudar(f, g); }
    chefes.tick(DT); for (const [q, f] of depois) if (q === i) f(); inimigos.tick(DT);
    if (c.arma) { const k = sons.length; bate(j); sons.push(...sons.splice(k).filter(q => q[0] !== 'efeito')); } // o som da arma é da frente jogador; a dor do chefe fica
    const f = c.fere?.[i], alvo = f && J.mobs[f[0]]; if (alvo) { const d = alvo.d.aoFerir ? alvo.d.aoFerir(alvo, f[1], 0, 0) ?? f[1] : f[1]; if (d > 0) { alvo.vida -= d; alvo.dor = .3; if (alvo.vida <= 0) { alvo.d.aoMorrer?.(alvo); J.mobs.splice(J.mobs.indexOf(alvo), 1); } } }
    if (c.dano && CH.m?.ch.aberto && i % (c.janela || 30) === 0) CH.m.ch.ferir(c.dano, 2);
    if (CH.m?.ch.golpe) golpes.add('golpe:' + CH.m.ch.golpe.tipo + CH.m.ch.fase); const L = J.mobs.filter(m => !m.de || !m.d.chefe), q = { g: gasto, j: l5(j.p), m: L.map(m => [m.t, ...l5(m.p), ...l5(m.v), r5(m.yaw), r5(m.vida), m.ch ? m.ch.estado : m.fz || '', r5(m.ch ? m.ch.t : m.fzT || 0), r5(m.degrau || 0), m.fio ? 1 : 0, r5(T.visual.get(m)?.fase ?? 0)]) };
    if (c.arma) q.atq = [r5(J.recarga), r5(J.atq?.p ?? -1), J.atq?.acertou ? 1 : 0, r5(j.inv[0]?.d ?? 0)];
    if (log.length > antes) q.log = log.slice(antes);
    if (sons.length) q.sons = sons;
    // Pose: toda criatura avança todo quadro; as matrizes saem de quinze em quinze.
    const juntas = []; for (const m of L) { if (m.t === 'sandworm') { if (!['golpe', 'morre'].includes(m.ch.estado)) { juntas.push(null); continue; } if (i % 15) { juntas.push(null); continue; } const F = V('CH_modelo')('sandworm'); V('CH_poseVerme')(m.ch.corpo, t, F.por); juntas.push(Object.fromEntries(Object.keys(F.juntas).map(k => [k, m12(F.M[k])]))); continue; }
      const F = T.prepararModelo(ESCULPIDOS[m.t]); CH.pinta = true; const fora = F.pose(T.estadoVisual(m, DT, F.ritmo), m, t, F.por, F.M); CH.pinta = false; juntas.push(i % 15 ? null : Object.fromEntries(Object.keys(F.juntas).map(k => [k, fora?.[k] ? 0 : m12(F.M[k])]))); }
    if (juntas.some(Boolean)) q.pose = juntas; if (CH.m?.t === 'sandworm' && i % 5 === 0) q.corpo = CH.m.ch.corpo.a.flatMap(a => l5([a.x, a.y, a.z, a.pit, a.yaw, a.e])); quadros.push(q); if ((c.chefe || viu) && !CH.m) break; viu ||= !!(atual === 'real' && CH.m);
  }
  const fim = { volta: { ...CH.volta }, guarda: null }; gravar(`provas/veu/${nome}.json`, JSON.stringify({ cena: { ...c, anda: Array.from({ length: quadros.length + 1 }, (_, i) => l5(c.anda(i))) }, mundo, quadros, fim }));
  const est = new Set(quadros.flatMap(q => q.m.map(m => m[0] + ':' + m[9]))); for (const g of golpes) est.add(g); console.log(nome.padEnd(9), quadros.length, 'quadros,', gasto, 'sorteios,', log.filter(l => l[0] === 'ferir').length, 'golpes no jogador;', [...est].join(' '));
}
// O golpe derruba a Bulbeira natural que está no caminho, e deixa em pé a que tem obra a até dois blocos. Sete delas em volta de um sino de verdade.
function derruba() {
  atual = 'real'; T.mundo(100, { gen: 4 }); V('CH_ctx = null'); const s = FR.sinosPerto(V('CH_contexto()'), 0, 0, 5).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], raio = 7, N = T.Nucleo, golpes = []; T.perto(s.x, s.z, raio); chefes.abrir(null);
  const ed = () => [...J.ed].flatMap(([k, m]) => [...m].map(([i, id]) => { const cx = Math.floor(k / 65536) - 32768, cz = k % 65536 - 32768; return [cx * 16 + (i & 15), i >> 8, cz * 16 + (i >> 4 & 15), id].join(); })).sort();
  for (let x = s.x - 90; x < s.x + 90; x++) for (let z = s.z - 90; z < s.z + 90; z++) { const h = J.g.coluna(x, z).h; if (N.blocos[J.m.get(x, h + 1, z)].arvore !== 'bulbeira' || J.m.get(x, h, z) !== B.areia) continue; const yaw = golpes.length * .9, g = { x: x + .5 + Math.sin(yaw) * 9, z: z + .5 + Math.cos(yaw) * 9, yaw, obra: golpes.length === 2 ? [x + 2, h + 1, z, B.pedra ?? B.rocha] : null }; if (g.obra) T.por(...g.obra); V('CH').solo.clear(); J.quedas.length = 0; V('CH_derruba')(g, 27); g.ed = ed(); g.quedas = J.quedas.length; golpes.push(g); }
  gravar('provas/veu/derruba.json', JSON.stringify({ mundo: { seed: 100, centro: [s.x, s.z], raio }, golpes })); console.log('derruba', golpes.length, 'Bulbeiras; tombaram', golpes.filter(g => g.quedas).length, 'células mudadas', golpes.at(-1).ed.length);
}
for (const k of process.argv.slice(2).length ? process.argv.slice(2) : [...Object.keys(CENAS), 'derruba', 'areia']) k === 'derruba' ? derruba() : k === 'areia' ? gravar('provas/veu/areia.json', JSON.stringify({ areia: T.Nucleo.blocos.map((b, i) => [b.k, V('CH_areia')(i)]).filter(q => q[1]).map(q => q[0]), pedras: V('FA_PEDRAS').map(i => T.Nucleo.blocos[i].k) })) : roda(k); // areia: os blocos por onde o Sandworm sai
process.exit(0);
