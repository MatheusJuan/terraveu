// Trava dos modelos aprovados: compara malha, cor e pose com a galeria congelada do lote 1. Uso: node trava.mjs
import assert from 'node:assert/strict'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { abrir } from './navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const impressao = async arq => {
  const b = await abrir(pathToFileURL(path.join(AQUI, arq)).href, { largura: 320, altura: 200 });
  try {
    await b.espera(`window.LAB && document.body.classList.contains('ok')`);
    return await b.js(`(() => { LAB.auto = false; const r = {}, soma = l => { let h = 2166136261; const v = new Uint32Array(new Float32Array(l).buffer); for (const n of v) h = Math.imul(h ^ n, 16777619); return h >>> 0; };
      for (const t of ['espreita', 'guardiao']) { const F = LAB.prepararModelo(LAB.ESCULPIDOS[t]);
        for (const [k, p] of Object.entries(F.partes)) for (const a of ['position', 'normal', 'uv', 'iC', 'iT']) r[t + '.' + k + '.' + a] = soma(p.malhas[0].geometry.attributes[a].array);
        [[0, 0, 0, 0], [2.7, .3, 0, 0], [4.5, .7, 0, .4], [0, 0, 1, .9], [2.3, .55, 0, .2]].forEach(([v, fase, ar, bote], i) => { const e = { v, fase, ar, bote, dor: i === 2 ? .5 : 0, pouso: .2, passada: v / 2.4, s: 1.3, aD: 0, aE: 0 }; F.pose(e, { p: [0, 0, 0], v: [0, ar * 3, 0], espera: i * .1, golpeT: i, chao: !ar }, 3.7 + i, F.por, F.M); r[t + '.pose' + i] = soma(Object.keys(F.juntas).flatMap(j => [...F.M[j].elements])); }); }
      return r; })()`);
  } finally { await b.fechar(); }
};
const [a, b] = await Promise.all([impressao('lote-1-veu/galeria.html'), impressao('galeria.html')]); assert.ok(Object.keys(a).length > 150); assert.deepEqual(b, a); console.log(`aprovados intactos: ${Object.keys(a).length} impressões iguais`);
