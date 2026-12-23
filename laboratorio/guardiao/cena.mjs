// A cena das magias, com o Observatório, a luta e o jogador automático. Portas 9681 a 9689.
process.env.BASE ??= '9681'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; const { cena: base, montar } = await import('../magias/cena.mjs'); export { montar };
const BOT = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'bot.js'), 'utf8');
const LUTA = `(()=>{ const {J}=T; Object.assign(Q,{
  obs(){ return Q.o ||= T.GU_perto(2)[0]; },
  // u: distância do meio para a entrada; v: para o lado.
  em(u,v=0,y=0){ const o=Q.obs(), m=T.GU_meio(o); return [m[0]+u*o.dx-v*o.dz, m[1]+y, m[2]+u*o.dz+v*o.dx]; },
  async noObs(u=20,v=1.6){ const p=Q.em(u,v,.05), m=T.GU_meio(Q.o); await Q.ir(p[0]-.5,p[1],p[2]-.5); Object.assign(J.j,{p:[...p],v:[0,0,0],yaw:Math.atan2(p[0]-m[0],p[2]-m[2]),pit:0,pico:p[1],inv0:0}); T.GU.busca=0; T.J.estado='jogo'; return p; },
  equipa(l=['esp_ferro'],v=['elmo_ferro','peito_ferro','bota_ferro']){ J.j.inv.fill(null); l.forEach((k,i)=>{ J.j.inv[i]=Q.N.novo(k,1); }); J.j.sel=0; J.j.veste=v.map(k=>k&&Q.N.novo(k,1)); J.j.vida=20; J.j.fome=20; J.j.sac=6; },
  luta(vida){ const CH=T.CH; for(const m of T.MG.ativas) T.MG_encerra(m); T.MG.ativas.length=0; J.mobs.length=0; CH.m=null; CH.volta={}; CH.retoma=CH.deve=null; J.dif=J.dif||1; return T.GU_acorda(T.GU_meio(Q.obs()),vida); },
  // Joga até acabar, sem desenhar. Conta o que aconteceu.
  joga(seg=420){ const r={t:0,golpes:{},feridas:0,dano:0,menor:20,morreu:false,onde:[]}; let era=J.j.vida; Q.golpes=0; while(r.t<seg&&T.CH.m&&J.estado==='jogo'){ const c=T.CH.m.ch; if(c.estado==='conjura'&&c.lancou===0) r.golpes[c.golpe]=(r.golpes[c.golpe]||0)+1; Q.bot(1/60); Q.sim(1); r.t+=1/60; if(J.j.vida<era-.01){ r.feridas++; r.dano+=era-J.j.vida; const c=T.CH.m?.ch, p=J.j.p, perto=J.mobs.filter(o=>!o.d.chefe&&!o.de&&Math.hypot(o.p[0]-p[0],o.p[2]-p[2])<3).map(o=>o.t+(o.invocada?'*':'')); r.onde.push([r.t.toFixed(0), +(era-J.j.vida).toFixed(1), c?.estado, c?.golpe, ...perto].join(' ')); } /* onde: segundo, dano, estado, golpe e quem estava perto; * é invocada */ era=J.j.vida; r.menor=Math.min(r.menor,era); } r.morreu=J.estado==='morto'; r.t=+r.t.toFixed(1); r.dano=+r.dano.toFixed(1); r.batidas=Q.golpes; r.sobrou=T.CH.m?+T.CH.m.vida.toFixed(0):0; return r; } }); return 1; })()`;
export async function cena(o = {}) { const n = await base(o), assume = n.assume; n.assume = async () => { await assume(); await n.js(`${LUTA}; ${BOT}; 0`); }; await n.js(`${LUTA}; ${BOT}; 0`); return n; }
