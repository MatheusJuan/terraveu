// Folha com itens lado a lado, original em cima e novo embaixo. Uso: node prateleira.mjs <saida.jpg> <colunas> <item...>  (multi:pic escolhe o módulo)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { abrir } from './navegador.mjs';
const [saida, col, ...itens] = process.argv.slice(2), AQUI = path.dirname(fileURLToPath(import.meta.url)), b = await abrir(pathToFileURL(path.join(AQUI, 'galeria.html')).href, { largura: 1000, altura: 1000 });
try {
  await b.espera(`window.LAB && (document.body.classList.contains('ok') || LAB.erro)`); const e = await b.js('LAB.erro'); if (e) throw new Error(e);
  const r = await b.js(`(() => { LAB.auto = false; const P = document.createElement('canvas'), itens = ${JSON.stringify(itens)}, col = ${+col}, L = Math.floor(1900 / col), lin = Math.ceil(itens.length / col); P.width = L * col; P.height = L * 2 * lin; const x = P.getContext('2d'), c = document.querySelector('#tela');
    itens.forEach((k, i) => [LAB.antes, LAB.depois].forEach((N, v) => { LAB.soItem(N, k); x.drawImage(c, 0, 0, c.width, c.height, i % col * L, ((i / col | 0) * 2 + v) * L, L, L); })); return P.toDataURL('image/jpeg', .9); })()`);
  fs.writeFileSync(saida, Buffer.from(r.split(',')[1], 'base64')); const er = b.erros.filter(e => !/X3595/.test(e)); if (er.length) console.log(er.slice(0, 3));
} finally { await b.fechar(); }
