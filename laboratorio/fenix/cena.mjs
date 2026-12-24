// Abre o jogo de teste no Edge sem janela, na cratera da Fênix, e assume o relógio: nada anda sem Q.anda. Usado pelas fotos, pelos vídeos e pelas partes de navegador de teste-fenix.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { AJUDA } from '../chefes/cena.mjs'; import { livre, pegar } from './trava.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
// O mesmo navegador dos chefes, com as portas desta frente (9651 a 9659).
const { abrir: abre, dorme } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(fs.readFileSync(path.join(AQUI, '../chefes/navegador.mjs'), 'utf8').replaceAll('9611', '9651').replaceAll('9619', '9659').replaceAll('terraveu-chefes-', 'terraveu-fenix-')));
// Um navegador por vez na máquina, entre todas as sessões: trava.mjs, igual à da frente das magias, espera a vez e 2,5 GB livres. Quem grava para se cair de 1,2 GB.
export { dorme, livre };
export async function abrir(...a) { const solta = await pegar('fenix'); try { const n = await abre(...a), fecha = n.fechar; n.fechar = async () => { try { await fecha(); } finally { solta(); } }; return n; } catch (e) { solta(); throw e; } }
let montado; export const montar = () => { if (montado) return montado; const d = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-fenix-jogo-')); execFileSync(process.execPath, [path.join(AQUI, 'montar.cjs'), 'teste', d], { windowsHide: true }); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true })); return montado = path.join(d, 'jogo-teste.html'); };
const FENIX = `(()=>{ const {J}=T, F=T.FX_FR; Object.assign(Q,{
  cratera(i=0){ return Q.l ||= F.craterasPerto(T.FX_contexto(),0,0,6).filter(c=>c.tem)[i]; }, L(){ const l=Q.cratera(); return T.FX_lugar([l.x+.5,l.y,l.z+.5]); },
  // Leva o jogador a um ângulo e raio da cratera, com o terreno carregado em volta.
  async anel(a=.5,r=14){ const l=Q.cratera(), x=l.x+.5+Math.cos(l.giro+a)*r, z=l.z+.5+Math.sin(l.giro+a)*r; if(!Q.foi){ Object.assign(J.j,{p:[x,l.y+3,z],v:[0,0,0],inv0:9}); J.lista=null; J.pronto=false; await Q.pronto(); Q.foi=1; } Q.poe(a,r); return l; },
  poe(a,r){ const l=Q.cratera(), x=l.x+.5+Math.cos(l.giro+a)*r, z=l.z+.5+Math.sin(l.giro+a)*r, y=T.FX_chao(Q.L(),x,z); J.tecla={}; Object.assign(J.j,{p:[x,y+.02,z],v:[0,0,0],pico:y,yaw:Math.atan2(x-l.x-.5,z-l.z-.5),pit:.05}); },
  acorda(vida){ if(T.CH.m){ J.mobs=J.mobs.filter(m=>m!==T.CH.m&&!m.de); T.CH.m=null; } T.CH.retoma=null; T.FX.crateras={}; const l=Q.cratera(); return T.FX_acorda([l.x+.5,l.y,l.z+.5],vida); },
  ate(f,max=20){ for(let i=0;i<max*60&&!f();i++){ J.j.vida=20; T.simular(1); } }, manda(g){ T.FX_estado(Q.cab(),'ronda',{ordem:g,fora:0}); },
  // Câmera atrás do jogador, olhando para a ave: sobe se houver pedra no caminho e nunca salta.
  filma(dt){ const j=T.J.j, m=T.CH.m, L=Q.L(), S=q=>Q.N.SOLIDO[J.m.get(...q.map(Math.floor))], alvo=m?[m.p[0],m.p[1]+3.4,m.p[2]]:[L.x,L.ninho+1.6,L.z], k=1-Math.exp(-dt*3.2); Q.foco=Q.foco?Q.foco.map((v,i)=>v+(alvo[i]-v)*k):alvo; let dx=j.p[0]-Q.foco[0], dz=j.p[2]-Q.foco[2]; const d=Math.hypot(dx,dz)||1; if(d>2) Q.dir=[dx/d,dz/d]; const [ux,uz]=Q.dir||[0,1], r=9; let de=[j.p[0]+ux*r+uz*2.4,Math.max(j.p[1]+5.2,L.y+7.4),j.p[2]+uz*r-ux*2.4]; for(let i=0;i<12&&S(de);i++) de[1]+=1; Q.de=Q.de?Q.de.map((v,i)=>v+(de[i]-v)*(1-Math.exp(-dt*2.4))):de; const meio=[0,1,2].map(i=>Q.foco[i]*.62+j.p[i]*.38); Q.camera(Q.de,[meio[0],meio[1]-.6,meio[2]],66); } }); return 1; })()`;
export async function cena({ largura = 1280, altura = 720, dif = 1, criativo = 0, seed = '2024', qual = 'media', rapido = false, html } = {}) {
  const n = await abrir(html || montar(), { largura, altura, busca: '?teste' }), PRONTA = `window.T?.FX_FR && document.body.classList.contains('ok')`; await n.espera(PRONTA, 75).catch(async () => { console.log('       a página não abriu em 75 s (máquina ocupada?): recarregando'); await n.ir(); await n.espera(PRONTA, 150); });
  await n.js(`T.OP.qual='${qual}'; T.R.qualidade('${qual}'); T.R.ajustar=()=>{}; T.OP.guia=0; T.aplicarOpcoes(); window.requestAnimationFrame=()=>0; if(${rapido}) T.R.desenhar=()=>{}; ${AJUDA}; ${FENIX}; ${fs.readFileSync(path.join(AQUI, 'bot.js'), 'utf8')}; 0`);
  n.mundo = (d = dif, c = criativo) => n.js(`(async()=>{ T.criarMundo('Fênix','${seed}',${d},${c}); T.J.semTrava=true; await Q.pronto(); T.J.t=.2; T.J.clima.chove=false; T.J.clima.t=1e9; return 1; })()`); return n;
}
