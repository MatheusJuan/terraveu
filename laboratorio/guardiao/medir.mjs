// Tempo de quadro da luta inteira contra a do Guardião antigo.
//   node laboratorio/guardiao/medir.mjs <qualidade> <base.html> <saida.json>
// A luta antiga não tem ruína, então cada uma é comparada com o próprio lugar vazio: o que interessa é quanto a luta acrescenta.
// Quatro navegadores em sequência: novo, base, novo, base. Só começa depois de um minuto de máquina quieta.
import fs from 'node:fs'; import { cena, montar } from './cena.mjs'; import { quieta, carga } from '../magias/quieta.mjs';
const [, , qual = 'media', base, saida] = process.argv, dist = qual === 'ultra' ? 6 : 0, // como na medida das magias: a Ultra inteira não cabe na memória
  q = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }, media = l => l.reduce((a, b) => a + b, 0) / l.length;
const r = {}, junta = o => { for (const [k, l] of Object.entries(o)) (r[k] ||= []).push(...l); };
// Mede cada quadro com a placa esperada até o fim. passo: o que fazer antes de cada um.
const MEDE = `Q.mede=(n,passo)=>{ const gl=T.R.r.getContext(), px=new Uint8Array(4), l=[]; for(let i=0;i<n+5;i++){ passo?.(i); T.J.t=.72; T.J.j.vida=20; const t=performance.now(); T.quadro(1,1/60); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); if(i>4) l.push(performance.now()-t); } return l; }; 0`;
const NOVO = `(async()=>{ const {J}=T, B=Q.N.B; Q.inteiro=true; await Q.noObs(9,4); J.t=.72; J.dif=1; J.vista=1; Q.equipa(); const o=Q.obs(), r={};
  const parado=()=>{ J.mobs.length=0; const p=Q.em(9,4,.05); J.j.p=p; J.j.v=[0,0,0]; J.j.yaw=Math.atan2(p[0]-Q.em(0)[0],p[2]-Q.em(0)[2]); J.j.pit=0; }, junta=(k,l)=>(r[k]||=[]).push(...l);
  await Q.pronto(); Q.mede(20,parado); junta('arena vazia',Q.mede(90,parado));
  for(const [nome,f] of [['luta nova, fase 1',1],['luta nova, fase 2',.6],['luta nova, fase 3',.3]]){ await Q.noObs(8,3); Q.equipa(); Q.luta(T.MOB.guardiao.vida*f); Q.sim(170); const vida=T.CH.m.vida; junta(nome,Q.mede(420,()=>{ if(T.CH.m){ T.CH.m.vida=Math.max(T.CH.m.vida,vida*.9); Q.bot(1/60); } })); T.CH.m=null; T.MG.ativas.length=0; J.mobs.length=0; } return [r,[o.x,o.y,o.z]]; })()`;
const BASE = o => `(async()=>{ const {J}=T, r={}; Q.inteiro=true; await Q.ir(${o[0] + 9},J.g.coluna(${o[0] + 9},${o[2] + 4}).h+1,${o[2] + 4}); const p=[${o[0]}+9.5,Q.topo(${o[0] + 9},${o[2] + 4})+1.02,${o[2]}+4.5]; J.t=.72; J.dif=1; J.vista=1; Q.equipa(); const parado=()=>{ J.j.p=[...p]; J.j.v=[0,0,0]; J.j.yaw=.9; J.j.pit=0; }; Q.mede(20,()=>{ J.mobs.length=0; parado(); }); r['lugar vazio, na base']=Q.mede(90,()=>{ J.mobs.length=0; parado(); });
  for(const [nome,f] of [['luta antiga, inteiro',1],['luta antiga, com Espreitas',.45]]){ J.mobs.length=0; const m=T.criarMob('guardiao',[p[0]-6,Q.topo(Math.floor(p[0]-6),Math.floor(p[2]-3))+1.05,p[2]-3]); m.bravo=true; m.golpeT=.5; m.vida=m.d.vida*f; (r['luta antiga']||=[]).push(...Q.mede(420,()=>{ if(!J.mobs.includes(m)) J.mobs.push(m); m.vida=Math.max(m.vida,m.d.vida*f*.95); parado(); })); } J.mobs.length=0; return r; })()`;
const antes = await quieta(), novo = montar(); let o;
for (const k of ['novo', 'base', 'novo', 'base']) {
  const n = await cena({ largura: 1280, altura: 720, qual, dist, html: k === 'novo' ? novo : base }); try { await n.js(MEDE); await n.mundo(); if (k === 'novo') { const [x, y] = await n.js(NOVO); junta(x); o = y; } else junta(await n.js(BASE(o))); if (n.erros.length) console.log('erros', n.erros[0].slice(0, 400)); } finally { await n.fechar(); }
}
const depois = await carga(), tab = Object.entries(r).map(([k, l]) => ({ caso: k, mediana: +q(l, .5).toFixed(1), piores5: +q(l, .95).toFixed(1), media: +media(l).toFixed(1), quadros: l.length })); console.log(qual, 'carga no começo', antes + '%', 'e no fim', depois + '%'); console.table(tab); if (saida) fs.writeFileSync(saida, JSON.stringify({ qual, dist: dist || 'padrão', antes, depois, tab }, null, 1)); process.exit(0);
