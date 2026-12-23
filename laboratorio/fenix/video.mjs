// Vídeo da luta, no jogo real, quadro a quadro: o relógio anda 1/30 s por quadro, então a velocidade é a de verdade. Sem som. Um navegador só, um trecho por vez.
//   node laboratorio/fenix/video.mjs <pasta de saída> [qualidade]      SO=3-mergulho,5-sopro grava só esses; FOTO=1 só tira a captura de cada trecho
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { cena } from './cena.mjs';
const FPS = 30, LUTA = (vida, golpe, renasceu = 0) => `Q.acorda(); Q.poe(.5,14); T.J.j.inv[0]=Q.N.novo('esp_ferro'); T.J.j.sel=0; Q.ate(()=>Q.cab().estado==='ronda'); ${renasceu ? `Q.cab().renasceu=true; T.FX.crateras[Q.cratera().k]=2;` : ''} T.CH.m.vida=${vida}; ${golpe ? `Q.manda('${golpe}');` : ''} Q.foco=Q.de=null; T.botEstado=null;`, BOT = `T.botFenix(1/30); Q.filma(1/30);`;
// antes: prepara; quadro: a cada quadro, t em segundos; fim: para antes da hora; foto: segundos da captura.
const TRECHOS = [
  { nome: '1-sinal', seg: 6, foto: 3, antes: `{ const l=Q.cratera(), a=l.giro+T.FX_FR.RAMPA, x=l.x+Math.cos(a)*150, z=l.z+Math.sin(a)*150; Q.inteiro=true; Object.assign(T.J.j,{p:[x,60,z],inv0:9}); T.J.lista=null; T.J.pronto=false; await Q.pronto(); T.J.criativo=true; T.J.voa=true; T.J.t=.44; T.FX.vigia.relSinal=0; Q.anda(30); Q.a=a; }`, quadro: `{ const l=Q.cratera(), r=150-t*6; T.J.j.p=[l.x+Math.cos(Q.a)*r,58,l.z+Math.sin(Q.a)*r]; T.J.j.v=[0,0,0]; Q.camera([l.x+Math.cos(Q.a+.05)*(r+6),66+t,l.z+Math.sin(Q.a+.05)*(r+6)],[l.x,78,l.z],58); }`, depois: `T.J.criativo=false; T.J.voa=false; T.J.t=.2; Q.foi=0;` },
  { nome: '2-ovo', seg: 9.5, foto: 2, antes: `Q.inteiro=true; await Q.anel(.62,16); T.J.mobs.length=0; T.CH.m=null; T.FX.crateras={}; Q.foco=Q.de=null; Q.anda(20);`, quadro: `{ const L=Q.L(), j=T.J.j; if(!T.CH.m){ const x=L.x+Math.cos(L.giro)*5.2, z=L.z+Math.sin(L.giro)*5.2; const m=t<2.4?[L.x+Math.cos(L.giro+.05)*11.5,L.z+Math.sin(L.giro+.05)*11.5]:[x,z]; j.yaw=Math.atan2(j.p[0]-m[0],j.p[2]-m[1]); T.J.tecla=Math.hypot(j.p[0]-m[0],j.p[2]-m[1])>.5?{KeyW:true}:{}; } else { T.J.tecla=Q.cab().t>1.4?{KeyW:true,ShiftLeft:true}:{}; j.yaw=Math.atan2(L.x-j.p[0],L.z-j.p[2]); if(Math.hypot(j.p[0]-L.x,j.p[2]-L.z)>13) T.J.tecla={}; } Q.filma(1/30); }` },
  { nome: '3-mergulho', seg: 11, foto: 1.5, antes: LUTA(300, 'mergulho'), quadro: BOT, fim: `Q.cab()?.estado==='decola'` },
  { nome: '4-rajada', seg: 11, foto: 2.4, antes: LUTA(280, 'rajada'), quadro: BOT, fim: `Q.cab()?.estado==='decola'` },
  { nome: '5-sopro', seg: 12, foto: 3.6, antes: LUTA(150, 'sopro'), quadro: BOT, fim: `Q.cab()?.estado==='decola'` },
  { nome: '6-queda-e-volta', seg: 12.5, foto: 6.2, antes: `${LUTA(12, 'rajada')} Q.ate(()=>Q.cab().estado==='cansada'); T.botEstado=null; Q.poe(.62,14);`, quadro: BOT },
  { nome: '7-colunas', seg: 12, foto: 3.4, antes: `T.J.t=.455; ${LUTA(120, 'colunas', 1)}`, quadro: BOT, fim: `Q.cab()?.estado==='decola'` },
  { nome: '8-derrota', seg: 9, foto: 4.2, antes: `T.J.t=.46; ${LUTA(14, 'rajada', 1)} Q.ate(()=>Q.cab().estado==='cansada');`, quadro: BOT, depois: `T.J.t=.2;` },
];
const [, , pasta, qual = 'alta'] = process.argv, so = process.env.SO?.split(','), L = TRECHOS.filter(l => !so || so.includes(l.nome)), tmp = path.join(pasta, 'videos', 'trechos'), mp4 = k => path.join(tmp, k + '.mp4'); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(path.join(pasta, 'capturas'), { recursive: true });
const n = await cena({ qual }); let falhou = 0;
try {
  await n.mundo(); await n.js(`(async()=>{ Q.inteiro=true; await Q.anel(); Q.hud(0); return 1; })()`);
  for (const l of L) { const t0 = Date.now(); try {
    await n.js(`(async()=>{ if(!Q.foi) await Q.anel(); ${l.antes}; T.R.exp=T.R.expAlvo; return 1; })()`); const N = Math.round((process.env.FOTO ? l.foto + .04 : l.seg) * FPS), ff = !process.env.FOTO && spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), mp4(l.nome)], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
    for (let i = 0; i < N; i++) { const acabou = await n.js(`(()=>{ const t=${i}/${FPS}; T.J.j.vida=Math.max(T.J.j.vida,12); ${l.quadro}; T.quadro(1,1/${FPS}); return ${l.fim || 'false'}; })()`), foto = i === Math.round(l.foto * FPS); if (acabou) break; if (!ff && !foto) continue; const im = await n.imagem(92); if (ff && !ff.stdin.write(im)) await new Promise(f => ff.stdin.once('drain', f)); if (foto) fs.writeFileSync(path.join(pasta, 'capturas', l.nome + '.jpg'), im); }
    if (ff) { ff.stdin.end(); await new Promise(f => ff.on('close', f)); } if (l.depois) await n.js(`${l.depois}; 0`); console.log(l.nome, 'pronto', Math.round((Date.now() - t0) / 1000) + ' s');
  } catch (e) { falhou++; console.log(l.nome, 'FALHOU', e.message.slice(0, 400)); } }
  if (n.erros.length) console.log('erros:', n.erros.slice(0, 5));
} finally { await n.fechar(); }
if (!process.env.FOTO && !so && !falhou) { const lista = path.join(tmp, 'lista.txt'), saida = path.join(pasta, 'videos', 'fenix.mp4'); fs.writeFileSync(lista, TRECHOS.map(l => `file '${mp4(l.nome).replaceAll('\\', '/')}'`).join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c:v', 'libx264', '-crf', '24', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida], { stdio: 'inherit' }); console.log(saida); }
process.exit(falhou ? 1 : 0);
