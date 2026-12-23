// Vídeo de uma luta, no jogo real, quadro a quadro: o relógio anda 1/30 s por quadro, então a velocidade é a de verdade. Sem som.
//   node laboratorio/chefes/video.mjs <sandworm|urso> <pasta de saída> [qualidade]   grava os trechos, dois por vez, e junta em <chefe>.mp4; cada trecho deixa também uma captura
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { cena, montar } from './cena.mjs';
const FPS = 30, ARENA = `const s=Q.sino(); await Q.ir(s.x+.5,s.z+12.5); const a=Q.arena(24,8)||Q.arena(20,5); Q.inteiro=true; await Q.ir(a[0],a[1]); T.J.j.inv[0]=Q.N.novo('esp_ferro'); T.J.j.sel=0; Q.hud(0);`;
// antes: prepara; quadro: a cada quadro, t em segundos; fim: para antes da hora; foto: segundos da captura.
const TRECHOS = {
  sandworm: [
    { nome: '1-sino', seg: 5.5, foto: 1.5, antes: `const s=Q.sino(); Q.inteiro=true; await Q.ir(s.x+.5,s.z+3.5); Object.assign(T.J.j,{p:[s.x+.5,s.h+1.01,s.z+3],yaw:0,pit:-.02,vida:20,inv0:9}); T.J.j.inv[0]=Q.N.novo('esp_ferro'); Q.anda(40);`, quadro: `for(const [i,q] of [.8,2.3,3.8].entries()) if(t>=q&&!Q['toque'+i]){ Q['toque'+i]=1; T.J.usou=0; T.usar(); }` },
    { nome: '2-entrada', seg: 11, foto: 7.6, antes: `${ARENA} Q.chama(); Q.sim(70); Q.cam_=null;`, quadro: `Q.filma(1/30);` },
    { nome: '3-arco', seg: 11, foto: 2.6, antes: `${ARENA} Q.chama(); Q.sim(2); Q.golpe('arco'); Q.pausaBot=0;`, quadro: `Q.bot(1/30); Q.filma(1/30);`, fim: `!Q.cab()?.golpe` },
    { nome: '4-engolida', seg: 11, foto: 2.1, antes: `${ARENA} Q.chama(210); Q.sim(2); Q.golpe('engolida',1.08);`, quadro: `Q.bot(1/30); Q.filma(1/30);`, fim: `!Q.cab()?.golpe` },
    { nome: '5-jorro', seg: 14, foto: 2.9, antes: `${ARENA} Q.chama(140); Q.sim(2); Q.golpe('jorro',1.16);`, quadro: `Q.bot(1/30); Q.filma(1/30);`, fim: `!Q.cab()?.golpe` },
    { nome: '6-final', seg: 17, foto: 3, antes: `T.J.t=.455; ${ARENA} T.J.t=.455; Q.chama(70); Q.sim(2); const c=Q.cab(); c.estado='ronda'; c.t=0; c.toca=[T.J.j.p[0]+12,T.J.j.p[2]]; c.vez=0; c.fila=[];`, quadro: `Q.bot(1/30); Q.filma(1/30);` },
    { nome: '7-derrota', seg: 11, foto: 6.1, antes: `T.J.t=.46; ${ARENA} T.J.t=.46; Q.chama(18); Q.sim(2); Q.golpe('engolida',1.34,4.6); while(Q.cab().estado==='aviso'||Q.cab().t<1.3){ Q.bot(); T.quadro(1); } Q.cam_=null;`, quadro: `Q.bot(1/30); Q.filma(1/30);` },
  ],
};
const [, , chefe, pasta, qual = 'alta'] = process.argv, L = TRECHOS[chefe], tmp = path.join(pasta, 'videos', 'trechos'), mp4 = k => path.join(tmp, `${chefe}-${k}.mp4`);
if (!process.env.TRECHO) {
  fs.mkdirSync(tmp, { recursive: true }); process.env.HTML = montar(); /* um jogo só para todos os trechos */ const so = process.env.SO?.split(','), fila = L.filter(l => !so || so.includes(l.nome)), roda = l => new Promise(f => { const t = Date.now(); spawn(process.execPath, [fileURLToPath(import.meta.url), chefe, pasta, qual], { env: { ...process.env, TRECHO: l.nome }, stdio: 'inherit', windowsHide: true }).on('close', c => { console.log(l.nome, c ? 'FALHOU' : 'pronto', Math.round((Date.now() - t) / 1000) + ' s'); f(); }); }), linha = async () => { while (fila.length) await roda(fila.shift()); };
  await Promise.all(process.env.LINHAS === '1' ? [linha()] : [linha(), new Promise(f => setTimeout(f, 3000)).then(linha)]); const lista = path.join(tmp, 'lista.txt'); fs.writeFileSync(lista, L.map(l => `file '${mp4(l.nome).replaceAll('\\', '/')}'`).join('\n'));
  const saida = path.join(pasta, 'videos', chefe + '.mp4'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', '-movflags', '+faststart', saida], { stdio: 'inherit' }); console.log(saida); process.exit(0);
}
const l = L.find(l => l.nome === process.env.TRECHO), n = await cena({ qual, html: process.env.HTML });
try {
  await n.mundo();
  // Câmera atrás do jogador, com o chefe à frente; sobe se houver chão no caminho e nunca salta.
  await n.js(`Q.filma=dt=>{ const j=T.J.j, c=Q.cab(), m=T.CH.m; let alvo=Q.foco||[j.p[0],j.p[1]+1,j.p[2]-8]; if(c){ const q=c.corpo?.a?.[c.estado==='golpe'||c.estado==='morre'?1:0], y=T.CH_chao(c.toca?.[0]??m.p[0],c.toca?.[1]??m.p[2]); alvo=c.pos?[c.pos[0],c.pos[1]+2.4,c.pos[2]]:(c.estado==='golpe'||c.estado==='morre')&&q.y>-20?[q.x,Math.max(q.y,y),q.z]:[c.toca[0],y+1,c.toca[1]]; } const k=1-Math.exp(-dt*2.6); Q.foco=Q.foco?Q.foco.map((v,i)=>v+(alvo[i]-v)*k):alvo; let dx=j.p[0]-Q.foco[0], dz=j.p[2]-Q.foco[2]; const d=Math.hypot(dx,dz)||1; if(d>1.5) Q.dir=[dx/d,dz/d]; const [ux,uz]=Q.dir||[0,1], r=8.2; let de=[j.p[0]+ux*r+uz*2.2,j.p[1]+4.2,j.p[2]+uz*r-ux*2.2]; de[1]=Q.teto?Math.min(de[1],Q.teto):Math.max(de[1],T.CH_chao(de[0],de[2])+2.2); { const h=[j.p[0],j.p[1]+1.7,j.p[2]], S=q=>Q.N.SOLIDO[T.J.m.get(...q.map(Math.floor))]; let f=1; for(let s=.08;s<=1.06;s+=.03) if(S(h.map((v,i)=>v+(de[i]-v)*s))){ f=Math.max(.2,s-.1); break; } if(f<1) de=h.map((v,i)=>v+(de[i]-v)*f); } const kc=1-Math.exp(-dt*3.4); Q.cam_=Q.cam_?Q.cam_.map((v,i)=>v+(de[i]-v)*kc):de; const olha=[0,1,2].map(i=>(j.p[i]+(i===1?1.4:0))*.42+Q.foco[i]*.58); Q.camera(Q.cam_,olha,66); }; 0`);
  await n.js(`(async()=>{ ${l.antes}; T.R.exp=T.R.expAlvo; return 1; })()`); const N = Math.round(l.seg * FPS), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), mp4(l.nome)], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
  for (let i = 0; i < N; i++) { if (await n.js(`(()=>{ const t=${i}/${FPS}; T.J.j.vida=Math.max(T.J.j.vida,8); ${l.quadro}; T.quadro(1,1/${FPS}); return ${l.fim || 'false'}; })()`)) break; const im = await n.imagem(92); if (!ff.stdin.write(im)) await new Promise(f => ff.stdin.once('drain', f)); if (i === Math.round(l.foto * FPS)) { fs.mkdirSync(path.join(pasta, 'capturas'), { recursive: true }); fs.writeFileSync(path.join(pasta, 'capturas', `${chefe}-${l.nome}.jpg`), im); } }
  ff.stdin.end(); await new Promise(f => ff.on('close', f)); if (n.erros.length) console.log(l.nome, 'erros:', n.erros);
} finally { await n.fechar(); }
process.exit(0);
