// Gabarito do mundo para provas/mundo_regras.gd: luz de chunk recém-chegado, e água e lava que escorrem.  node godot/provas/mundo-gabarito.mjs
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const N = createRequire(import.meta.url)('../../src/nucleo.js'), SAI = path.join(path.dirname(fileURLToPath(import.meta.url)), '../gerado/provas/mundo'); fs.mkdirSync(SAI, { recursive: true });
const g = N.gerador(100, 4), m = new N.Mundo(), md5 = u => crypto.createHash('md5').update(Buffer.from(u.buffer, u.byteOffset, u.byteLength)).digest('hex'), B = N.B, ordem = [[39, 22], [40, 22], [39, 23], [40, 23], [32, 22], [33, 22]], bruto = [], entrou = []; // cratera do vulcão e mar
for (const [a, b] of ordem) { const c = g.gerar(a, b); entrou.push([a, b, c.topo]); bruto.push(Buffer.from(Uint8Array.from(c.b))); m.entrar(a, b, c.b, c.topo); }
const luz = () => ordem.map(([a, b]) => m.chunk(a, b).l.map(md5)), r = { ordem: entrou, luz: luz(), passos: [] };
// Um balde de cada, solto no alto, e as mesmas filas de src/jogo.js até secar ou dar trinta voltas.
for (const [nome, k, f, x, z] of [['agua', B.agua, 'fluir', 527, 356], ['lava', B.magma, 'fluirLava', 640, 366]]) {
  let y = N.H - 3; while (y > 2 && !m.get(x, y, z)) y--; y += 3; const fila = new Set(), trocas = [], poe = (X, Y, Z, id) => { if (!m.mudar(X, Y, Z, id)) return; trocas.push([X, Y, Z, id]); for (const d of [[0, 0, 0], ...N.DIR]) fila.add([X + d[0], Y + d[1], Z + d[2]].join()); };
  poe(x, y, z, k); for (let v = 0; v < 30 && fila.size; v++) for (const q of [...fila].slice(0, 160)) { fila.delete(q); const [X, Y, Z] = q.split(',').map(Number); if (!m.chunk(X >> 4, Z >> 4)) continue; const n = m[f](X, Y, Z); if (n >= 0) poe(X, Y, Z, n); }
  r.passos.push({ nome, f, x, y, z, id: k, trocas, luz: luz() }); console.log(nome, trocas.length, 'trocas');
}
fs.writeFileSync(path.join(SAI, 'chunks.gz'), zlib.gzipSync(Buffer.concat(bruto))); fs.writeFileSync(path.join(SAI, 'regras.json'), JSON.stringify(r));
