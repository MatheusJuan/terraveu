// Folhas do laboratório: node laboratorio/chefes/vistas.mjs <pasta com laboratorio.html> <saida.jpg> '<json: lista de estados do LAB>' [colunas] [largura]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { abrir } from './navegador.mjs';
const [, , pasta, saida, lista, col = 2, larg = 800] = process.argv, L = JSON.parse(lista), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vistas-')), n = await abrir(path.join(pasta, 'laboratorio.html'), { largura: 1280, altura: 720 });
try {
  await n.espera('window.LAB?.pronto'); await n.js(`LAB.corre=false; LAB.para=true; document.querySelector('#lab').hidden=true; document.querySelector('#lab').style.display='none'; LAB.base={...LAB}; window.T0=0; 0`); const fotos = [];
  for (const [i, e] of L.entries()) { await n.js(`Object.assign(LAB,LAB.base,${JSON.stringify(e)},{corre:false,para:true}); { const t=LAB.t; T0=Math.max(0,t-2.2); LAB.corre=true; LAB.andou=0; LAB.t=T0; while(LAB.t<t-1/40) LAB.quadro(1/30); LAB.corre=false; LAB.t=t; LAB.quadro(1/60); } 0`); fotos.push(await n.foto(path.join(tmp, i + '.jpg'), 92)); }
  const w = +larg, h = Math.round(w * 9 / 16), c = Math.min(+col, L.length); fs.mkdirSync(path.dirname(saida), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fotos.flatMap(f => ['-i', f]), '-filter_complex', fotos.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';') + ';' + fotos.map((_, i) => `[v${i}]`).join('') + (fotos.length > 1 ? `xstack=inputs=${fotos.length}:layout=${fotos.map((_, i) => `${i % c * w}_${Math.floor(i / c) * h}`).join('|')}:fill=black` : 'copy'), '-frames:v', '1', '-q:v', '3', saida]);
  console.log(saida, await n.js(`document.querySelector('#lab output').textContent`), 'erros:', n.erros);
} finally { await n.fechar(); fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(0);
