// O que J.g responde enquanto o gerador nativo não entra: colunas, minas, cavernas e obras do recorte exportado, tiradas do próprio núcleo.
//   node godot/ferramentas/gerador-recorte.mjs      depois de mundo.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const N = createRequire(import.meta.url)('../../src/nucleo.js'), SAI = path.join(path.dirname(fileURLToPath(import.meta.url)), '../gerado/mundo'), reg = JSON.parse(fs.readFileSync(path.join(SAI, 'regiao.json'))), { semente, geracao, centro: [CX, CZ], raio: R } = reg;
const g = N.gerador(semente, geracao), L = (2 * R + 1) * 16, X0 = (CX - R) * 16, Z0 = (CZ - R) * 16, soma = [], num = v => v === true ? 1 : v || 0;
export const CAMPOS = ['h', 'bio', 'serra', 'neve', 'de', 'para', 'mis', 'p0', 'p1', 'p2', 'p3', 'frio', 'mar', 'mesa', 'oasis', 'brasa', 'lava', 'vul', 'cx', 'cz', 'poca', 'tox', 'raioT', 'mancha_t', 'fundo', 'borda', 'sumi', 'agua', 'bico', 'sum'], F = CAMPOS.length, u = new Float32Array(L * L * F);
for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
  const c = g.coluna(X0 + x, Z0 + z), s = g.sumidouro(X0 + x, Z0 + z); let i = -1; if (s && (i = soma.indexOf(s)) < 0) i = soma.push(s) - 1;
  u.set([c.h, c.bio, c.serra, num(c.neve), c.de, c.para, c.mis, ...c.pesos, num(c.frio), num(c.mar), c.mesa, c.oasis, num(c.brasa), num(c.lava), c.vul ?? -1, c.centro?.[0] ?? 0, c.centro?.[1] ?? 0, num(c.poca), c.tox ?? -1, num(c.raioT), num(c.mancha_t), num(c.fundo), num(c.borda), c.sumi ?? -1, num(c.agua), num(c.bico), i], (x + z * L) * F);
}
const varre = f => { const v = new Set(); for (let x = X0 - 200; x <= X0 + L + 200; x += 100) for (let z = Z0 - 200; z <= Z0 + L + 200; z += 100) for (const o of f(x, z)) v.add(o); return [...v]; };
fs.writeFileSync(path.join(SAI, 'colunas.gz'), zlib.gzipSync(Buffer.from(u.buffer), { level: 6 }));
fs.writeFileSync(path.join(SAI, 'lugares.json'), JSON.stringify({ campos: CAMPOS, sumidouros: soma, minas: varre(g.minasPerto), cavernas: varre(g.cavernasPerto), estruturas: varre(g.estruturasPerto) }));
// O recorte tem de ser do mesmo núcleo que responde aqui.
for (const [a, b] of [[0, 0], [-R, -R], [R, R], [3, -7]]) { const t = zlib.gunzipSync(fs.readFileSync(path.join(SAI, `${CX + a}_${CZ + b}.gz`))), i = 4 + t.readInt32LE(0) * 4; if (Buffer.compare(t.subarray(i, i + 36864), Buffer.from(Uint8Array.from(g.gerar(CX + a, CZ + b).b)))) throw new Error('o recorte é de outro núcleo: rode godot/ferramentas/mundo.mjs'); }
console.log(`gerador do recorte: ${L} x ${L} colunas, ${soma.length} sumidouros; recorte confere com o núcleo`);
