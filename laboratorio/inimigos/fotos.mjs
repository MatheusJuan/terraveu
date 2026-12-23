// Fotos dos golpes no jogo, de câmera livre, à noite: node laboratorio/inimigos/fotos.mjs <pasta> [nomes separados por vírgula]
// Usa a página de teste e o palco das magias. Espera a vez do navegador, nas portas 9661 a 9669.
process.env.BASE ||= '9661'; process.env.FRENTE ||= 'inimigos'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; const { cena } = await import('../magias/cena.mjs');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), [, , pasta, so] = process.argv, d = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-inimigos-')); execFileSync(process.execPath, [path.join(AQUI, 'montar.cjs'), 'teste', d], { windowsHide: true }); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true }));
// fica: os aliados não saem do lugar. hora: a do dia, em vez da noite.
// quem: [criatura, x, z] a partir do meio do palco; jog: onde o jogador fica; ate: o momento; cam: [giro, distância, altura, mira]; antes: mexida antes de esperar.
const S = 'espreita', FOTOS = {
  'sentinela-1-fechada': { quem: [['vigia', 0, 0]], jog: [0, 21], ate: 'm.fz==="dorme"', espera: 30, cam: [2.55, 3.6, 1.9, 1.05] },
  'sentinela-2-mira': { quem: [['vigia', 0, -4]], jog: [0, 6], ate: 'm.fz==="mira"&&m.fzT>1', cam: [.8, 6, 2.6, 1.1], olhar: [0, -3] },
  'sentinela-3-trava': { quem: [['vigia', 0, -4]], jog: [0, 6], ate: 'm.fz==="trava"&&m.fzT>.5', cam: [.62, 8.5, 3.6, .9], olhar: [0, -1.4] },
  'sentinela-4-dispara': { quem: [['vigia', 0, -4]], jog: [0, 6], ate: 'm.fz==="dispara"&&m.fzT>.2', cam: [.85, 8.6, 3.2, 1], olhar: [0, -1.2] },
  'espreitador-1-ronda': { quem: [['vulto', 0, -5]], jog: [0, 2], ate: 'm.fz==="ronda"&&m.fzT>1.2', cam: null, perto: [2.7, 3.4, 1.7] },
  'espreitador-2-rasgo': { quem: [['vulto', 0, -5]], jog: [0, 0], ate: 'm.fz==="brilho"&&m.fzT>.75', cam: [1.25, 6, 2.4, .9], olhar: [0, 1.2] },
  'espreitador-3-surge': { quem: [['vulto', 0, -5]], jog: [0, 0], ate: 'm.fz==="arma"&&m.fzT>.25', cam: [2.35, 4.4, 1.7, 1], olhar: [0, 1.6] },
  'espreitador-4-interrompido': { quem: [['vulto', 0, -5]], jog: [0, 0], ate: 'm.fz==="surge"&&m.fzT>.2', depois: 'T.ferirMob(m,3,0,0); m.dor=0; Q.anda(20)', cam: [2.3, 4.4, 1.7, 1], olhar: [0, 2] },
  'fragmento-1-inteiro': { quem: [['cisma', 0, -3]], jog: [0, 6], ate: 'm.fz==="anda"&&m.fase>12', espera: 40, perto: [2.6, 3.4, 1.5] },
  'fragmento-2-golpe': { quem: [['cisma', 0, -3]], jog: [0, 1], ate: 'm.fz==="arma"&&m.fzT>.62', cam: [1.2, 5.6, 2.8, .7], olhar: [0, -.4], antes: 'm.vida=12' },
  'fragmento-3-quase-partido': { quem: [['cisma', 0, -3]], jog: [0, 6], ate: 'm.vida<4', espera: 50, antes: 'm.vida=3', perto: [2.75, 3.3, 1.6] },
  'fragmento-4-metades': { quem: [['cisma', 0, -1]], jog: [0, 6], ate: 'true', espera: 20, depois: 'T.ferirMob(m,99,0,0); T.J.solto.length=0; Q.anda(48)', cam: [.35, 5.4, 2.2, .6], olhar: [0, -.6] },
  'arauto-1-de-perto': { quem: [['arauto', 0, -5]], jog: [0, 6], ate: 'm.fz==="guia"', espera: 40, perto: [2.6, 4.2, 2.1] },
  'arauto-2-fios': { quem: [['arauto', 0, -7], [S, -4, -2], ['lascado', 3.6, -3], ['cascudo', 0, -2]], jog: [0, 8], ate: 'm.fios.filter(f=>f.a.fio).length===3', fica: true, depois: 'Q.anda(20)', cam: [.42, 9.6, 3.8, 1], olhar: [0, -3] },
  'arauto-3-empurra': { quem: [['arauto', 0, -1.4]], jog: [0, .6], ate: 'm.fz==="sopra"&&m.fzT>.55', cam: [1.3, 6, 3, .9], olhar: [0, -.6] },
  'os-quatro': { quem: [['vigia', -3.4, -4], ['vulto', 2.4, -2.4], ['cisma', -1.4, -2.2], ['arauto', .8, -5]], jog: [0, 7], ate: 'true', espera: 45, cam: [.12, 7.4, 2.6, 1], olhar: [0, -2.8] },
  'com-os-hostis-atuais': { quem: [S, 'lascado', 'cascudo', 'escorpiao', 'lobo', 'aranha', 'vigia', 'vulto', 'cisma', 'arauto'].map((k, i) => [k, -9.4 + i * 2.1, 0]), parados: true, hora: .2, jog: [0, 11], ate: 'true', espera: 90, cam: [.02, 14, 3, .9], fov: 48 },
};
const n = await cena({ html: path.join(d, 'jogo-teste.html'), qual: 'media', dist: 5, largura: 1280, altura: 720 }); let ruins = 0;
try {
  await n.mundo(1, 0); await n.lugar('campina', .73); await n.js(`(async()=>{ await Q.pedra(14); Q.hud(false); T.OP.particulas=1; })()`);
  for (const [nome, f] of Object.entries(FOTOS)) {
    if (so && !so.split(',').some(q => nome.startsWith(q))) continue;
    const r = await n.js(`(()=>{ const {J}=T,[X,Y,Z]=Q.palco,f=${JSON.stringify(f)}; for(const g of T.MG.ativas) T.MG_encerra(g); T.MG.ativas.length=0; J.mobs.length=J.solto.length=J.part.length=0; J.t=f.hora||.73; J.estado='jogo'; J.dif=1; const poe=()=>{ Object.assign(J.j,{p:[X+f.jog[0],Y,Z+f.jog[1]],v:[0,0,0],yaw:0,pit:0,pico:Y,vida:20,inv0:9}); }; poe();
      const l=f.quem.map(([k,x,z])=>{ const m=T.criarMob(k,[X+x,Y+.02,Z+z]); m.foto=true; m.yaw=m.alvoYaw=Math.atan2(m.p[0]-J.j.p[0],m.p[2]-J.j.p[2]); if(f.parados){ m.d=Object.create(m.d,{ia:{value:()=>true}}); m.yaw=m.alvoYaw=Math.PI+.35; } return m; }), m=l[0], lugar=l.map(o=>[...o.p]); if(f.antes) eval(f.antes); let i=0;
      const cam=()=>{ if(f.perto){ const [g,d,h]=f.perto, a=m.yaw+g, p=m.p; Q.camera([p[0]+Math.sin(a)*d,p[1]+h,p[2]+Math.cos(a)*d],[p[0],p[1]+m.d.h*.52,p[2]],46); } else { const [g,d,h,y]=f.cam,[ox,oz]=f.olhar||[0,0]; Q.camera([X+ox+Math.sin(g)*d,Y+h,Z+oz+Math.cos(g)*d],[X+ox,Y+y,Z+oz],f.fov||58); } };
      cam(); for(;i<60*14;i++){ poe(); if(f.fica) l.forEach((o,k)=>{ if(k) o.p=[...lugar[k]]; }); J.mobs=J.mobs.filter(o=>o.foto||o.parte); cam(); T.quadro(1,1/60); if(i>=(f.espera||0)&&eval(f.ate)) break; } if(f.depois) eval(f.depois); poe(); cam(); T.R.exp=T.R.expAlvo; T.quadro(1,1/60); return [i<60*14,m.fz,+(m.fzT||0).toFixed(2),i]; })()`);
    console.log(r[0] ? 'ok    ' : 'FALHOU', nome, JSON.stringify(r)); if (!r[0]) ruins++; await n.foto(path.join(pasta, nome + '.jpg'), 92);
  } if (n.erros.length) { ruins++; console.log('erros', n.erros.slice(0, 3)); }
} finally { await n.fechar(); } process.exit(ruins ? 1 : 0);
