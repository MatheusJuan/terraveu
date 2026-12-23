// Folha de momentos de um golpe no jogo real: node laboratorio/chefes/folha.mjs <saida.jpg> <golpe> <câmera js> <t1,t2,...> [colunas] [antes js]. Tempo negativo: durante o aviso; com m na frente: durante a derrota.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { cena } from './cena.mjs';
const [, , saida, tipo, camera, tempos, col = 3, antes = ''] = process.argv, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'folha-')), n = await cena({ criativo: 0 });
try {
  await n.mundo(); await n.js(`(async()=>{ const s=Q.sino(); await Q.ir(s.x+.5,s.z+12.5); const a=Q.arena(24,8)||Q.arena(); if(!a) throw new Error('sem arena'); Q.inteiro=true; await Q.ir(a[0],a[1]); Q.hud(0); T.J.j.inv0=1e9; Q.chama(); Q.anda(2); ${antes}; Q.golpe('${tipo}'); return JSON.stringify(a); })()`); const fotos = [];
  for (const [t, morto] of tempos.split(',').map(q => [+q.replace('m', ''), q[0] === 'm'])) { await n.js(`(()=>{ T.J.j.vida=20; const c=Q.cab(); for(let i=0;i<900;i++){ if(!Q.cab()) break; if(${t}<0?c.estado==='aviso'&&c.t>=${-t}||c.estado!=='aviso':c.estado!=='aviso'&&(!${morto}||c.estado==='morre')&&c.t>=${t}) break; ${camera}; Q.anda(1,1/60); } ${camera}; T.R.exp=T.R.expAlvo; Q.anda(1,1/60); })()`); fotos.push(await n.foto(path.join(tmp, fotos.length + '.jpg'), 92)); }
  const w = 800, h = 450; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fotos.flatMap(f => ['-i', f]), '-filter_complex', fotos.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';') + ';' + fotos.map((_, i) => `[v${i}]`).join('') + (fotos.length > 1 ? `xstack=inputs=${fotos.length}:layout=${fotos.map((_, i) => `${i % col * w}_${Math.floor(i / col) * h}`).join('|')}:fill=black` : 'copy'), '-frames:v', '1', '-q:v', '3', saida]);
  console.log(saida, 'erros:', n.erros);
} finally { await n.fechar(); fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(0);
