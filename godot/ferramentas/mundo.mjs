// Uma região do mundo, gerada pelo próprio núcleo do jogo: blocos, luz e malha de cada chunk, o relevo distante e a tabela dos blocos.
// É um recorte, não o gerador: o Godot não cria terreno novo. O que uma edição muda (luz e malha) ele refaz sozinho, e a prova no fim diz quanto isso tem de dar.
import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { abrirJogo, gravar, compacta, emMB, GERADO } from './comum.mjs';
export const LUGAR = { semente: 100, geracao: 4, centro: [40, 19], raio: 13 }; // campina encostada na ilha do vulcão
const { semente, geracao, centro: [CX, CZ], raio: R } = LUGAR, T = await abrirJogo(), N = T.Nucleo, g = N.gerador(semente, geracao), m = new N.Mundo(), FAIXA = 16, FATIAS = N.H / FAIXA, VEDA = N.blocos.map(b => +!!(b.op && b.tipo === 1));
// Três processos dividem os chunks; o principal faz também o resto.
const PARTES = 3, parte = +(process.argv[2] ?? 0), ajudantes = parte ? [] : [1, 2].map(i => new Promise((f, r) => { let t = ''; const p = spawn(process.execPath, [process.argv[1], i], { windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => { t += d; }); p.on('close', c => c ? r(new Error('uma parte da exportação falhou')) : f(JSON.parse(t))); }));
for (let a = -R - 1; a <= R + 1; a++) for (let b = -R - 1; b <= R + 1; b++) { const c = g.gerar(CX + a, CZ + b); m.entrar(CX + a, CZ + b, c.b, c.topo); }

/* ---------- blocos ---------- */
const nove = c => [...c.slice(0, 6), c[6] ?? -1, c[7] ?? 0, c[8] ?? 0];
if (!parte) gravar('mundo/blocos.json', JSON.stringify(N.blocos.map((b, i) => ({
  k: b.k, n: b.n, tipo: b.tipo, veda: VEDA[i], opac: N.OPAC[i], solido: N.SOLIDO[i], folha: N.FOLHA[i], luz: b.luz || [0, 0], nivel: N.NIVEL[i], lava: N.LAVA[i], tex: b.tex || [0, 0, 0], dureza: Number.isFinite(b.dureza) ? b.dureza : -1, drop: b.drop ?? null, ferr: b.ferr || '', mk: b.nivel || 0, troca: +!!b.troca, sobe: +!!b.sobe, vidro: +!!b.vidro, oca: +!!b.oca, arvore: b.arvore || '', tronco: b.tronco || '',
  colisao: N.colisao[i], mira: (b.tipo === 2 ? [[2.4, 0, 2.4, 13.6, 13.6, 13.6]] : b.caixas ? (b.porta || b.vira ? b.corpo : b.caixas) || b.caixas : [[0, 0, 0, 16, 16, 16]]).map(c => c.slice(0, 6).map(v => v / 16)), caixas: b.caixas?.map(nove), porta: b.porta?.eixo || '', var: b.var, relevo: b.relevo, malha: b.malha, firme: +!!b.firme, frutos: b.frutos, tapete: +!!b.tapete, lado: b.lado ? N.T[b.lado] : -1,
}))));

if (!parte) gravar('mundo/itens.json', JSON.stringify(Object.fromEntries(Object.values(N.itens).map(i => [i.k, { n: i.n, bloco: i.bloco ?? 0, max: i.max }]))));

/* ---------- chunks ---------- */
// Árvore sai à parte, uma por uma: o Godot não a desenha, só a mostra enquanto a base existe. O resto da malha vai em nove fatias de 16 blocos de altura, para uma edição refazer só a dela.
const ehArvore = N.blocos.map(b => !!b.arvore), junta = l => { const n = l.reduce((s, q) => s + (q?.n || 0), 0), o = { n, p: new Float32Array(n * 3), d: new Uint8Array(n * 4), l: new Uint8Array(n * 4) }; let i = 0; for (const q of l) if (q) { o.p.set(q.p, i * 3); o.d.set(q.d, i * 4); o.l.set(q.l, i * 4); i += q.n; } return o; };
const igual = (a, b) => (a?.n || 0) === (b?.n || 0) && ['p', 'd', 'l'].every(k => !a || !a.n || Buffer.compare(Buffer.from(a[k].buffer, a[k].byteOffset, a[k].byteLength), Buffer.from(b[k].buffer, b[k].byteOffset, b[k].byteLength)) === 0);
let bytes = 0, vert = 0, arvores = 0; const topos = {};
// Onde cada fatia começa em cada lista: conta os vértices de uma malha feita só até aquela altura.
const cortes = (P, mato, partes) => { const ate = Array.from({ length: FATIAS - 1 }, (_, f) => (f + 1) * FAIXA - 1).map(y => y >= P.maxY ? null : N.malhar({ ...P, maxY: y }, mato)); return Object.fromEntries(Object.entries(partes).map(([k, total]) => [k, [0, ...ate.map(q => q ? q[k]?.n || 0 : total), total]])); };
for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
  if ((a + b + 2 * R) % PARTES !== parte) continue;
  const c = m.chunk(CX + a, CZ + b), P = m.recorte(c), cheio = N.malhar(P, true), S = { ...P, b: P.b.slice() }, tab = [], so = P.b.slice().fill(0), troncos = [], leves = [], soltas = [];
  for (let y = 0; y <= P.maxY; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const i = x + 1 + (z + 1) * 18 + (y + 1) * 324, id = P.b[i]; if (!ehArvore[id]) continue; S.b[i] = N.B.caule_mar; so[i] = id; const q = N.malhar({ ...P, b: so }, true); so[i] = 0; const tronco = !!N.blocos[id].tronco; tab.push([x | z << 4 | y << 8, tronco ? 1 : 0, q.arv?.n || 0, q.arvL?.n || 0, q.pla?.n || 0]); troncos.push(q.arv); leves.push(q.arvL); soltas.push(q.pla); arvores++; }
  // No lugar da árvore fica um caule, que ocupa a célula e não desenha nada: com ar ali, nasceria capim embaixo do tronco.
  const q = N.malhar(S, true), semMato = N.malhar(S, false), arv = junta(troncos), arvL = junta(leves), sol = q.sol || junta([]), pla = q.pla || junta([]), plaS = semMato.pla || junta([]), agu = q.agu || junta([]), vid = q.vid || junta([]), solta = junta(soltas);
  if (!igual(cheio.sol, q.sol) || !igual(cheio.arv, arv) || !igual(cheio.arvL, arvL) || !igual(cheio.agu, q.agu) || (cheio.pla?.n || 0) !== pla.n + solta.n) throw new Error('a malha em partes não bate com a inteira em ' + [c.cx, c.cz]);
  const partes = [sol, pla, plaS, agu, vid, arv, arvL, solta], q1 = cortes(S, true, { sol: sol.n, pla: pla.n, agu: agu.n, vid: vid.n }), q2 = cortes(S, false, { pla: plaS.n }), cab = [c.topo, ...partes.map(p => p.n), tab.length, ...q1.sol, ...q1.pla, ...q2.pla, ...q1.agu, ...q1.vid, ...tab.flat()];
  const lista = [Int32Array.from([cab.length, ...cab]), Uint8Array.from(c.b), ...c.l, ...partes.flatMap(p => [p.p, p.d, p.l])].map(u => Buffer.from(u.buffer, u.byteOffset, u.byteLength)), tudo = Buffer.concat(lista); topos[c.cx + '_' + c.cz] = tudo.length; vert += partes.slice(0, 7).reduce((s, p) => s + p.n, 0);
  bytes += gravar(`mundo/${c.cx}_${c.cz}.gz`, zlib.gzipSync(tudo, { level: 6 }));
}
if (parte) { console.log(JSON.stringify({ topos, vert, arvores, bytes })); process.exit(0); }

/* ---------- relevo distante ---------- */
const LADO = 128, h = N.horizonte(g, CX * 16 + 8, CZ * 16 + 8, R * 16 + 8 + 420, 0).sol, quadras = new Map(); for (let i = 0; i < h.n; i += 4) { let x = 0, z = 0; for (let q = 0; q < 4; q++) { x += h.p[(i + q) * 3] / 4; z += h.p[(i + q) * 3 + 2] / 4; } const k = Math.floor(x / LADO) + ',' + Math.floor(z / LADO); if (!quadras.has(k)) quadras.set(k, []); quadras.get(k).push(i); }
const hp = new Float32Array(h.n * 3), hd = new Uint8Array(h.n * 4), hl = new Uint8Array(h.n * 4), hq = []; let hi = 0; for (const [k, l] of quadras) { hq.push([...k.split(',').map(Number), hi, l.length * 4]); for (const i of l) { hp.set(h.p.subarray(i * 3, i * 3 + 12), hi * 3); hd.set(h.d.subarray(i * 4, i * 4 + 16), hi * 4); hl.set(h.l.subarray(i * 4, i * 4 + 16), hi * 4); hi += 4; } }
const lon = Buffer.concat([hp, hd, hl].map(u => Buffer.from(u.buffer))); bytes += gravar('mundo/longe.gz', zlib.gzipSync(lon));

/* ---------- onde se começa ---------- */
// Campina quase plana, a céu aberto, a mais perto possível do vulcão.
let melhor = null, vul = null; for (let x = (CX - R) * 16; x < (CX + R + 1) * 16; x += 4) for (let z = (CZ - R) * 16; z < (CZ + R + 1) * 16; z += 4) { const c = g.coluna(x, z); if (c.bio === N.BIOMA.VULCAO && c.centro) vul = c.centro; }
for (let x = (CX - 7) * 16; x < (CX + 8) * 16; x += 2) for (let z = (CZ - 7) * 16; z < (CZ + 8) * 16; z += 2) { const y = g.coluna(x, z).h, d = Math.hypot(x - vul[0], z - vul[1]); if (y < N.MAR + 2 || melhor && d >= melhor[3] || N.blocos[m.get(x, y, z)].k !== 'relva' || N.SOLIDO[m.get(x, y + 1, z)]) continue; let ok = true; for (let a = -6; a <= 6 && ok; a += 2) for (let b = -6; b <= 6; b += 2) { const c = g.coluna(x + a, z + b); if (c.bio !== N.BIOMA.CAMPINA || Math.abs(c.h - y) > 3) { ok = false; break; } } if (ok) melhor = [x, y + 1, z, d]; }
const [ix, iy, iz] = melhor, yaw = Math.atan2(ix - vul[0], iz - vul[1]);
const outras = await Promise.all(ajudantes); for (const r of outras) Object.assign(topos, r.topos);
gravar('mundo/regiao.json', JSON.stringify({ ...LUGAR, altura: N.H, mar: N.MAR, inicio: [ix + .5, iy + .01, iz + .5], giro: yaw, vulcao: vul, vistas: [{ nome: 'agua', p: [522.5, 39.01, 356.5], giro: 4.712, olhar: -.14 }, { nome: 'magma', p: [628.5, 46, 298.5], giro: Math.atan2(628.5 - vul[0], 298.5 - vul[1]), olhar: -.3 }], tamanhos: topos, longe: { n: h.n, bytes: lon.length, lado: LADO, quadras: hq }, magma: N.B.magma }));
{ const L = (2 * R + 1) * 16; compacta('mundo/bioma.gz', Uint8Array.from({ length: L * L }, (_, i) => g.coluna((CX - R) * 16 + i % L, (CZ - R) * 16 + (i / L | 0)).bio)); } // o bioma de cada coluna

/* ---------- prova: uma sequência de edições ---------- */
const md5 = u => u && u.byteLength ? crypto.createHash('md5').update(Buffer.from(u.buffer, u.byteOffset, u.byteLength)).digest('hex') : '', X = Math.floor(ix), Z = Math.floor(iz), Y = iy, B = N.B, foto = ks => Object.fromEntries(ks.map(([a, b]) => { const c = m.chunk(a, b), P = m.recorte(c); for (let i = 0; i < P.b.length; i++) if (ehArvore[P.b[i]]) P.b[i] = N.B.caule_mar; const q = N.malhar(P, true), s = N.malhar(P, false); return [a + '_' + b, { b: md5(Uint8Array.from(c.b)), l: c.l.map(md5), sol: [q.sol?.n || 0, md5(q.sol?.p), md5(q.sol?.d), md5(q.sol?.l)], pla: [q.pla?.n || 0, md5(q.pla?.p), md5(q.pla?.d), md5(q.pla?.l)], plaS: [s.pla?.n || 0, md5(s.pla?.p), md5(s.pla?.d), md5(s.pla?.l)], agu: [q.agu?.n || 0, md5(q.agu?.p), md5(q.agu?.d), md5(q.agu?.l)] }]; }));
const perto = (x, z) => { const l = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) l.push([(x >> 4) + a, (z >> 4) + b]); return l; }, passos = [], faz = (nome, ed) => { for (const [x, y, z, id] of ed) m.mudar(x, y, z, id); m.sujos.clear(); passos.push({ nome, ed, chunks: foto(perto(ed[0][0], ed[0][2])) }); };
passos.push({ nome: 'intacto', ed: [], chunks: foto([...perto(X, Z), ...perto(...vul), [CX - 5, CZ - 5], [CX + 5, CZ - 2], [CX - 3, CZ + 6]]) });
faz('quebra o chão', [[X, Y - 1, Z, 0]]); faz('cava um poço', Array.from({ length: 12 }, (_, i) => [X, Y - 2 - i, Z, 0])); faz('tampa o poço', [[X, Y - 1, Z, B.tabua]]); faz('acende uma lanterna no fundo', [[X, Y - 13, Z, B.lanterna]]);
faz('ergue um abrigo na divisa dos chunks', Array.from({ length: 27 }, (_, i) => [(X >> 4) * 16 - 1 + i % 3, Y + (i / 9 | 0), (Z >> 4) * 16 - 1 + (i / 3 | 0) % 3, i === 13 ? 0 : B.tijolo])); faz('põe luz fria e vidro', [[X + 2, Y, Z, B.lume], [X + 3, Y, Z, B.vidro], [X + 4, Y, Z, B.vidro]]); faz('apaga tudo', [[X + 2, Y, Z, 0], [X, Y - 13, Z, 0], [X, Y - 1, Z, 0]]);
gravar('provas-mundo/edicoes.json', JSON.stringify(passos));
for (const r of outras) { vert += r.vert; arvores += r.arvores; bytes += r.bytes; }
console.log(`mundo: semente ${semente}, ${(2 * R + 1) ** 2} chunks, ${arvores} árvores e cristais, ${(vert / 1e6).toFixed(1)} milhões de vértices, ${emMB(bytes)}; começo em ${melhor.slice(0, 3)}, vulcão em ${vul}; ${passos.length} etapas de prova`); process.exit(0);
