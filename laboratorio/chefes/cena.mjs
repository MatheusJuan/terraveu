// Abre o jogo de teste num mundo fixo e assume o relógio: nada anda sem Q.anda. Usado pelas fotos, pelos vídeos e por teste-chefes.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { abrir, dorme } from './navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)); let montado; export const montar = () => { if (montado) return montado; const d = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-jogo-')); execFileSync(process.execPath, [path.join(AQUI, 'montar.cjs'), 'teste', d], { windowsHide: true }); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true })); return montado = path.join(d, 'jogo-teste.html'); };
export const AJUDA = `(()=>{ const {J,R,U,Nucleo:N}=T, B=N.B, pausa=ms=>new Promise(f=>setTimeout(f,ms)); window.Q={ N, B,
  anda(n,dt=1/60){ for(let i=0;i<n;i++) T.quadro(1,dt); }, sim(n,dt=1/60){ T.simular(n,dt); },
  async pronto(){ for(let i=0;i<4000;i++){ T.quadro(1,1/60); if(J.pronto&&i>5&&(!Q.inteiro||(J.hor&&!J.horPede&&J.lista?.every(([x,z,d])=>{ if(d>J.lista.D+.5) return true; const c=J.m.chunk(x,z); return c&&c.g&&!c.sujo&&!c.pend; })))) return true; await pausa(2); } throw new Error('mundo não carregou'); },
  topo(x,z){ for(let y=N.H-1;y>0;y--){ const v=J.m.get(x,y,z); if(N.SOLIDO[v]||N.NIVEL[v]) return y; } return 0; },
  async ir(x,z,yaw=0,pit=0){ const y=J.g.coluna(Math.floor(x),Math.floor(z)).h+1; Object.assign(J.j,{p:[x,y+.01,z],v:[0,0,0],yaw,pit,pico:y,inv0:3}); J.lista=null; J.pronto=false; await Q.pronto(); J.j.p[1]=Q.topo(Math.floor(x),Math.floor(z))+1.01; J.j.pico=J.j.p[1]; J.j.v=[0,0,0]; },
  sino(){ const F=Frentes.find(f=>f.nome==='chefes'), g={...J.g,seed:J.seed,sorteio:N.sorteio,mistura:N.mistura,MAR:N.MAR,BIOMA:N.BIOMA,livre:()=>true}; return F.sinosPerto(g,J.j.p[0],J.j.p[2],4).sort((a,b)=>Math.hypot(a.x-J.j.p[0],a.z-J.j.p[2])-Math.hypot(b.x-J.j.p[0],b.z-J.j.p[2]))[0]; },
  cab(){ return T.CH.m?.ch; },
  // Areia aberta perto do sino, onde cabem os três golpes: [x, z].
  arena(de=14,limpa=0){ const s=Q.sino(); for(let r=de;r<44;r+=1.5) for(let i=0;i<24;i++){ const x=s.x+Math.cos(i*.2618)*r, z=s.z+Math.sin(i*.2618)*r; if(!T.CH_livre(x,z,3)) continue; if(limpa){ let cacto=0; for(let a=-limpa;a<=limpa;a++) for(let b=-limpa;b<=limpa;b++){ const X=Math.floor(x)+a, Z=Math.floor(z)+b; cacto+=J.m.get(X,T.CH_chao(X,Z),Z)===B.espinheiro; } if(cacto>1) continue; } const n=t=>{ let k=0; for(let g=0;g<16;g++) k+=!!T.CH_tenta(t,[x,z],g*.3927,1,3); return k; }; if(n('arco')>3&&n('engolida')>2&&n('jorro')>2) return [x,z]; } return null; },
  chama(vida){ T.CH.volta={}; if(T.CH.m) T.J.mobs=T.J.mobs.filter(m=>m!==T.CH.m&&!m.de); T.CH.m=null; const m=T.CH_acordaVerme([J.j.p[0],J.j.p[1],J.j.p[2]],vida); return m; },
  // Leva o jogador ao salão da toca mais próxima, a dist blocos do ninho.
  async salao(dist=9){ const t=Q.t=Q.t||T.CH_tocas(3)[0]; T.J.dif=T.J.dif||1; Object.assign(J.j,{p:[t.x+.5+t.dx*(-9.5+dist),t.y+.1,t.z+.5+t.dz*(-9.5+dist)],v:[0,0,0],yaw:Math.atan2(t.dx,t.dz),pit:.1,inv0:3}); J.lista=null; J.pronto=false; await Q.pronto(); J.j.p[1]=t.y+.1; J.j.pico=t.y; return t; },
  urso(vida){ T.CH.volta={}; if(T.CH.m) T.J.mobs=T.J.mobs.filter(m=>m!==T.CH.m&&!m.de); T.CH.m=null; T.CH.retoma=null; return T.CH_acordaUrso([Q.t.x,Q.t.y,Q.t.z],vida); },
  // Põe o golpe pedido em aviso agora, na direção que couber.
  golpe(tipo,v=1,pausa=3.7){ const c=Q.cab(), p=[J.j.p[0],J.j.p[2]]; for(let i=0;i<64;i++){ const g=T.CH_tenta(tipo,p,i*.785+(i>>3)*.1,v,pausa); if(g){ Object.assign(c,{estado:'aviso',t:0,golpe:g,pegou:false,emenda:false,aberto:false,antes:0,ant:null,busca:null,fila:[],re:9}); c.toca=[g.o.x+9,g.o.z+9]; return g.o; } } throw new Error('sem lugar para '+tipo); },
  // Câmera de lado do golpe em curso.
  lado(f=9,d=20,h=6,alvoH=3,s=1,fov=60){ const o=Q.cab().golpe.o, dx=-Math.sin(o.yaw), dz=-Math.cos(o.yaw), X=o.x+dx*f, Z=o.z+dz*f, y=T.CH_chao(o.x,o.z); Q.camera([X-dz*d*s,y+h,Z+dx*d*s],[X,y+alvoH,Z],fov); },
  // Câmera livre: a do jogo continua mandando no resto, e o jogador aparece em terceira pessoa.
  camera(de,para,fov=60){ Q.cam=de&&{de,para,fov}; J.vista=de?1:0; if(!Q.livre){ Q.livre=R.desenhar; R.desenhar=function(dt){ if(Q.cam){ const c=R.cam; c.position.set(...Q.cam.de); c.up.set(0,1,0); c.lookAt(...Q.cam.para); c.fov=Q.cam.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); U.uCeuCam.value=1; R.expAlvo=1.05+R.noite*.85; } return Q.livre.call(R,dt); }; } },
  hud(v){ document.body.classList.toggle('semhud',!v); if(!Q.css){ Q.css=document.createElement('style'); Q.css.textContent='body.semhud>*:not(#jogo):not(script):not(#hud){visibility:hidden!important} body.semhud #hud>*:not(#chefe){visibility:hidden!important}'; document.head.append(Q.css); } } }; return 1; })()`;
const BOT = fs.readFileSync(path.join(AQUI, 'bot.js'), 'utf8');
export async function cena({ largura = 1280, altura = 720, dif = 1, criativo = 0, seed = '2024', qual = 'media', rapido = false, html, perfil, menu = 0 } = {}) {
  const n = await abrir(html || montar(), { largura, altura, busca: '?teste', perfil }); await n.espera(`window.T?.CH && document.body.classList.contains('ok')`); await dorme(menu * 1000); // o menu prepara um modelo por quadro
  n.assume = () => n.js(`T.OP.qual='${qual}'; T.R.qualidade('${qual}'); T.R.ajustar=()=>{}; T.OP.guia=0; T.OP.som=.7; T.aplicarOpcoes(); window.requestAnimationFrame=()=>0; if(${rapido}) T.R.desenhar=()=>{}; ${AJUDA}; ${BOT}; 0`); await n.assume();
  n.mundo = (d = dif, c = criativo) => n.js(`(async()=>{ T.criarMundo('Chefes ${dif}','${seed}',${d},${c}); T.J.semTrava=true; await Q.pronto(); T.J.t=.2; T.J.clima.chove=false; T.J.clima.t=1e9; return 1; })()`); return n;
}
