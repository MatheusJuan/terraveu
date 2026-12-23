// Folhas do laboratório, no Edge sem janela: cada animação no instante que a explica.
//   node laboratorio/fenix/fotos.mjs <pasta com laboratorio.html> <pasta de saída> [folha]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { abrir } from './cena.mjs';
const V = { giro: 2.45, alto: .16 }, FOLHAS = {
  'modelo-voltas': [{ anim: 'ruge', t: 2.2, giro: 3.1416 }, { anim: 'ruge', t: 2.2, giro: 2.45 }, { anim: 'ruge', t: 2.2, giro: 1.5708 }, { anim: 'ruge', t: 2.2, giro: .3 }], poses: [{ anim: 'pousada', t: 2.4 }, { anim: 'voo', t: 2.6, alvo: [0, 4, 1], dist: 28 }, { anim: 'mergulho', t: 1.9, alvo: [0, 3.5, 1], dist: 27 }, { anim: 'rajada', t: 1.2, dist: 28 }, { anim: 'sopro', t: 2.9, dist: 27 }, { anim: 'cansada', t: 2.6, dist: 27 }],
  noite: [{ anim: 'cansada', t: 2.4, luz: 'noite', dist: 27 }, { anim: 'sopro', t: 2.9, luz: 'noite', dist: 27 }, { anim: 'voo', t: 2.6, luz: 'noite', alto: -.35, dist: 30 }, { anim: 'pousada', t: 2.4, luz: 'dia' }], ovo: [{ anim: 'ovo', t: 2, dist: 11, alvo: [0, 1.7, 0] }, { anim: 'renasce', t: 1.3, dist: 14, alvo: [0, 2, 0] }, { anim: 'renasce', t: 2.6, dist: 26, alvo: [0, 5, 0] }, { anim: 'derrota', t: 3.6, dist: 25, alvo: [0, 2.5, 0] }], escala: [{ anim: 'pousada', t: 2.4, urso: true, giro: 2.8, dist: 26, alvo: [2.5, 4, 0] }, { anim: 'cansada', t: 2.4, urso: true, giro: 2.8, dist: 26, alvo: [2.5, 3, 0] }],
};
const [, , pasta, saida, so] = process.argv, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fenix-fotos-')), n = await abrir(path.join(pasta, 'laboratorio.html'), { largura: 1280, altura: 720 });
try {
  await n.espera('window.LAB?.pronto'); await n.js(`LAB.corre=false; LAB.para=true; document.querySelector('#lab').style.display='none'; LAB.base={anim:'pousada',luz:'tarde',player:true,urso:false,dist:24,alvo:[0,4,0],...${JSON.stringify(V)}}; 0`); fs.mkdirSync(saida, { recursive: true });
  for (const [nome, l] of Object.entries(FOLHAS)) { if (so && so !== nome) continue; const fotos = []; for (const [i, e] of l.entries()) { await n.js(`{ Object.assign(LAB,LAB.base,${JSON.stringify(e)}); const t=LAB.t; LAB.corre=true; LAB.t=Math.max(0,t-2.4); while(LAB.t<t-1/40) LAB.quadro(1/30); LAB.corre=false; LAB.t=t; LAB.quadro(1/60); } 0`); fotos.push(await n.foto(path.join(tmp, `${nome}-${i}.jpg`), 92)); }
    const w = 800, h = 450, c = 2, arq = path.join(saida, nome + '.jpg'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fotos.flatMap(f => ['-i', f]), '-filter_complex', fotos.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';') + ';' + fotos.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${fotos.length}:layout=${fotos.map((_, i) => `${i % c * w}_${Math.floor(i / c) * h}`).join('|')}:fill=black`, '-frames:v', '1', '-q:v', '3', arq]); console.log(arq); }
  console.log('erros:', n.erros);
} finally { await n.fechar(); fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(0);
