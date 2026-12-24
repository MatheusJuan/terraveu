// Um mundo criado, construído e salvo pelo jogo 1.57.0 de verdade, reaberto pela versão em src/ (no Node) e, depois, pelo Godot.
//   node godot/provas/mundo-antigo.mjs      e depois      node godot/ferramentas/vez.mjs leve provas/mundo_antigo.gd
// A 1.57.0 sai do Git (150dabf) para uma pasta temporária; nada do repositório muda, e nenhum mundo de verdade é lido.
import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const EU = fileURLToPath(import.meta.url), RAIZ = path.join(path.dirname(EU), '../..'), SAI = path.join(RAIZ, 'godot/gerado/provas/mundo'), md5 = u => crypto.createHash('md5').update(Buffer.from(u.buffer, u.byteOffset, u.byteLength)).digest('hex'), foto = c => ({ b: md5(Int32Array.from(c.b)), l: c.l.map(md5), topo: c.topo });
const [, , fase, dir, arq] = process.argv;
if (!fase) {
  const velho = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-157-')), t = path.join(velho, 'antigo.json'); fs.mkdirSync(SAI, { recursive: true }); let ruim = 0;
  try {
    fs.writeFileSync(path.join(velho, '157.tar'), execFileSync('git', ['archive', '150dabf'], { cwd: RAIZ, maxBuffer: 2 ** 30 })); execFileSync('tar', ['-xf', '157.tar'], { cwd: velho }); fs.copyFileSync(path.join(RAIZ, 'laboratorio/fenix/nodo.mjs'), path.join(velho, 'laboratorio/fenix/nodo.mjs'));
    for (const [f, d] of [['cria', velho], ['reabre', RAIZ]]) { const p = spawnSync(process.execPath, [EU, f, d, t], { stdio: 'inherit', windowsHide: true }); if (ruim = p.status) break; }
  } finally { fs.rmSync(velho, { recursive: true, force: true }); } process.exit(ruim ? 1 : 0);
}
const { jogo } = await import(pathToFileURL(path.join(dir, 'laboratorio/fenix/nodo.mjs')).href), T = await jogo(), { J } = T, N = T.Nucleo, B = N.B, coisas = ['tijolo', 'tabua', 'vidro', 'pedra', 'lanterna', 'degrau_pedra', 'relva', 'areia'];
if (fase === 'cria') {
  // Uma casa pequena, com porão, em cada bioma que a versão nova repinta, e em cima dos lugares das frentes.
  T.mundo(100, { gen: 4 }); const F = Object.fromEntries(T.Frentes.map(f => [f.nome, f])), g = J.g, ctx = { ...g, seed: 100, versao: 4, livre: () => true, acaso: N.acaso, sorteio: N.sorteio, mistura: N.mistura, MAR: N.MAR, H: N.H, BIOMA: N.BIOMA }, r = N.sorteio(41), lugares = [], por = T.avalia('por'), poe = (nome, x, z) => lugares.push({ nome, x: Math.floor(x), z: Math.floor(z) });
  const falta = new Set([0, 1, 2, 3, 4, 7, 8]); for (let i = 0; i < 20000 && falta.size; i++) { const x = r() * 5000 - 2500 | 0, z = r() * 5000 - 2500 | 0, c = g.coluna(x, z); if (c.h > N.MAR + 1 && falta.delete(c.bio)) poe(N.NOME_BIOMA[c.bio], x, z); }
  const acha = f => { for (let d = 0; d < 6000; d += 300) for (let a = 0; a < 6.28; a += .5) { const l = f(ctx, Math.cos(a) * d, Math.sin(a) * d).filter(o => o.anel !== false); if (l[0]) return l[0]; } }; for (const [n, f] of [['observatório', F.guardiao.perto], ['sino', F.chefes.sinosPerto], ['cratera', F.fenix.craterasPerto]]) { const o = acha(f); poe(n, o.x + 6, o.z + 3); } const cav = g.cavernasPerto(0, 0)[0]; poe('caverna', cav.x, cav.z);
  J.id = 'antigo'; T.avalia(`gravar('mundos', [{ id: 'antigo', nome: 'Antigo', seed: 100, dif: 1, criativo: false, dia: 1, nivel: 0, em: 0 }])`); J.criativo = true;
  for (const q of lugares) { T.perto(q.x, q.z, 2); let y = N.H - 12; while (y > 8 && !N.SOLIDO[J.m.get(q.x, y, q.z)]) y--; q.y = q.nome === 'caverna' ? cav.y + 2 : y; q.casa = []; const faz = (x, y, z, id) => { if (por(x, y, z, id, false)) q.casa.push([x, y, z]); }; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) { const casca = Math.max(Math.abs(a), Math.abs(b)) === 3 || Math.abs(c) === 3; faz(q.x + a, q.y + c, q.z + b, casca ? B[coisas[r() * coisas.length | 0]] : 0); } }
  J.criativo = false; T.salvar(); const itens = Object.fromEntries([...T.guarda].filter(([k]) => /mundos$|m:antigo$/.test(k)).map(([k, v]) => [k.replace(/^.*?(mundos|m:antigo)$/, '$1'), JSON.parse(v)]));
  // O que cada construção é agora, bloco a bloco: é o que não pode mudar.
  for (const q of lugares) q.casa = q.casa.map(([x, y, z]) => [x, y, z, J.m.get(x, y, z)]); fs.writeFileSync(arq, JSON.stringify({ itens, lugares, mapas: Object.fromEntries([...J.ed.keys()].map(k => { const cx = Math.floor(k / 65536) - 32768, cz = k % 65536 - 32768, c = J.m.chunk(cx, cz); return [cx + ',' + cz, c && Buffer.from(Uint16Array.from(c.b).buffer).toString('base64')]; })) }));
  console.log('1.57: ' + lugares.map(q => q.nome).join(', ') + '; ' + J.ed.size + ' chunks mexidos; protege ' + JSON.stringify(itens['m:antigo'].protege)); process.exit(0);
}
const { itens, lugares, mapas } = JSON.parse(fs.readFileSync(arq, 'utf8')), pref = T.avalia('PREF'); T.guarda.set(pref + 'mundos', JSON.stringify(itens.mundos)); T.guarda.set(pref + 'm:antigo', JSON.stringify(itens['m:antigo'])); T.carregar('antigo'); if (!J.m) throw new Error('não abriu');
let mudou = 0, casa = 0; const troca = {}, r = { protege: J.protege, lugares: [] };
for (const q of lugares) {
  // Como chunks() de src/jogo.js. O T.perto do laboratório não sobe o topo com as trocas salvas, e a luz sairia outra.
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const cx = (q.x >> 4) + a, cz = (q.z >> 4) + b; if (J.m.chunk(cx, cz)) continue; const c = J.g.gerar(cx, cz), ed = J.ed.get(N.chave(cx, cz)); if (ed) for (const [i, id] of ed) { c.b[i] = id; if (id) c.topo = Math.max(c.topo, i >> 8); } J.m.entrar(cx, cz, c.b, c.topo); }
  const chunks = {}; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cx = (q.x >> 4) + a, cz = (q.z >> 4) + b, c = J.m.chunk(cx, cz); chunks[cx + ',' + cz] = foto(c); const v = mapas[cx + ',' + cz]; if (v) { const u = Buffer.from(v, 'base64'), w = new Uint16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); for (let i = 0; i < 36864; i++) if (w[i] !== c.b[i]) { mudou++; const k = N.blocos[w[i]].k + ' → ' + N.blocos[c.b[i]].k; troca[k] = (troca[k] || 0) + 1; } } }
  for (const [x, y, z, id] of q.casa) if (J.m.get(x, y, z) !== id) casa++; r.lugares.push({ nome: q.nome, x: q.x, y: q.y, z: q.z, chunks, casa: q.casa });
}
if (casa) throw new Error(casa + ' blocos da construção mudaram no próprio jogo'); const novos = Object.keys(troca).filter(k => N.B[k.split(' → ')[1]] > 255); if (novos.length) throw new Error('bloco de paisagem apareceu em chunk construído: ' + novos);
const dirS = path.join(SAI, 'antigo/saves'); fs.rmSync(path.join(SAI, 'antigo'), { recursive: true, force: true }); fs.mkdirSync(dirS, { recursive: true }); fs.writeFileSync(path.join(dirS, 'mundos.json'), JSON.stringify(itens.mundos)); fs.writeFileSync(path.join(dirS, 'm-antigo.json'), JSON.stringify(itens['m:antigo'])); fs.writeFileSync(path.join(SAI, 'antigo.json'), JSON.stringify(r));
console.log(`na versão nova: construções intactas (${lugares.reduce((s, q) => s + q.casa.length, 0)} blocos); ${mudou} blocos do terreno repintados nos chunks construídos: ${Object.entries(troca).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e.join(' ')).join('; ')}`); process.exit(0);
