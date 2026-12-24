// Cenas de sol no original (terraveu.html desta pasta, no Edge sem janela) e na alfa: mesma semente, lugar, câmera, hora e qualidade, com o jogo rodando.
//   node godot/ferramentas/lado-sol.mjs [--so-godot | --so-jogo] [--exe=<alfa.exe>] [cena ...]      Sai em godot/saida/sol/: jogo/, godot/ e lado.jpg. As fotos do jogo ficam guardadas.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { AQUI, GODOT, RAIZ } from './comum.mjs'; import { rodar } from './abrir-godot.mjs'; import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs';
const a = process.argv.slice(2), S = path.join(GODOT, 'saida', a.find(x => x.startsWith('--saida='))?.slice(8) || 'sol'), quais = a.filter(x => !x.startsWith('--')), exe = a.find(x => x.startsWith('--exe='))?.slice(6), tela = a.find(x => x.startsWith('--tela='))?.slice(7).split('x').map(Number), real = a.includes('--real'), isola = a.includes('--isola'), ASSENTA = real ? 9000 : 5000, TEMPO = 100; // TEMPO: o vento para no mesmo instante dos dois lados; sem isto, a copa anda entre a foto com o efeito e a foto sem ele
const NASCE = -1.88, POE = 1.88, cena = (nome, o) => ({ nome, giro: NASCE, olhar: .06, hora: .05, qual: 'media', chuva: 0, ...o });
export const CENAS = [
  cena('nascer', {}), cena('nascer-alta', { qual: 'alta' }), cena('nascer-baixa', { qual: 'baixa' }), cena('por', { giro: POE, hora: .455 }), cena('por-alta', { giro: POE, hora: .455, qual: 'alta' }),
  cena('copas', { giro: -1.95, olhar: .5, hora: .1 }), cena('copas-alta', { giro: -1.95, olhar: .5, hora: .1, qual: 'alta' }), cena('lateral-alta', { giro: -1.1, olhar: .02, hora: .055, qual: 'alta' }),
  cena('manha-alta', { giro: -1.6, olhar: .2, hora: .13, qual: 'alta' }), cena('oculto', { giro: NASCE + Math.PI }), cena('oculto-alta', { giro: NASCE + Math.PI, qual: 'alta' }), cena('fechado', { chuva: 3 }), cena('agua', { p: [-200.5, 37.3, -115.5], giro: POE, olhar: -.04, hora: .462 }), cena('agua-alta', { p: [-200.5, 37.3, -115.5], giro: POE, olhar: -.04, hora: .462, qual: 'alta' }),
  cena('gira', { giro: NASCE - .5, quadros: 5, gira: .2 }), cena('gira-alta', { giro: NASCE - .5, quadros: 5, gira: .2, qual: 'alta' }), cena('ultra', { qual: 'ultra' }),
  // O pico da luz no ar: sol rente ao horizonte, de frente e entre os troncos.
  ...['media', 'alta'].flatMap(q => [cena('aurora-' + q, { hora: .018, olhar: 0, qual: q }), cena('crepusculo-' + q, { giro: POE, hora: .484, olhar: 0, qual: q }), cena('troncos-' + q, { p: [14.5, 44, -14.5], giro: POE + .15, hora: .476, olhar: .02, qual: q })]), cena('meio-dia', { giro: .6, olhar: -.05, hora: .2 }),
].filter(c => !quais.length || quais.includes(c.nome));
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true });
const NO_JOGO = c => `(async()=>{ const {J,R,OP}=T, c=${JSON.stringify(c)}, dorme=ms=>new Promise(f=>setTimeout(f,ms));
  if(!window.montou){ window.montou=1; Object.assign(OP,{dist:0,som:0,musica:0,ambiente:0}); T.criarMundo('Sol','100',1,true); J.semTrava=true; while(!J.pronto) await dorme(20); J.dif=0; window.casa=[...J.j.p]; for(const e of document.querySelectorAll('#hud,#recado,#carga,#aviso,#letreiros')) e.style.visibility='hidden'; }
  OP.qual=c.qual; R.qualidade(c.qual); T.aplicarOpcoes(); if(!${real}) R.ajustar=()=>{}; J.t=c.hora; Object.assign(J.clima,{chove:c.chuva>0,i:c.chuva?1:0,n:Math.max(1,c.chuva),t:1e9,fixo:true,tipo:'chuva',ritmo:0}); J.voa=true; J.estado='jogo';
  Object.defineProperty(T.U.uTempo,'value',{value:${TEMPO},writable:true,configurable:true}); const onde=c.p||casa, segura=()=>{ J.mobs.length=0; J.j.p=[...onde]; J.j.v=[0,0,0]; }; segura(); J.j.yaw=c.giro; J.j.pit=c.olhar; J.lista=null; const D=R.q.dist, t0=performance.now(); let livre=0;
  while(performance.now()-t0<60000&&livre<6){ segura(); const ok=J.hor&&!J.horPede&&J.lista?.every(([x,z,d])=>{ if(d>D+.5) return true; const q=J.m.chunk(x,z); return q&&q.g&&!q.sujo&&!q.pend; }); livre=ok?livre+1:0; await dorme(50); }
  const t1=performance.now(); while(performance.now()-t1<${ASSENTA}){ segura(); await dorme(16); } if(!${real}) Object.defineProperty(T.U.uTempo,'value',{get:()=>${TEMPO},set(){},configurable:true}); await dorme(120); window.sem??=(()=>{ const p=R.passe; R.passe=function(m,alvo,u={}){ if(m===this.m.raios&&window.tira==='raios') u={...u,uTela:new u.uTela.constructor(0,0,0)}; if(m===this.m.desce&&window.tira==='bloom'&&u.uLim) u={...u,uLim:1e9}; return p.call(this,m,alvo,u); }; return 1; })(); window.tira=''; return [R.nomeQ,R.escala,R.exp,R.w,R.h,J.j.p,!!R.volume]; })()`;
if (!a.includes('--so-godot')) {
  const solta = await pegar('lado-sol'); let e; try {
    e = await abrir(pathToFileURL(path.join(RAIZ, 'terraveu.html')).href + '?teste', { L: tela?.[0] || 1280, A: tela?.[1] || 720 }); await e.espera('window.T&&document.body.classList.contains("ok")');
    for (const c of CENAS) { console.log('jogo:', c.nome, JSON.stringify(await e.js(NO_JOGO(c)))); await e.foto(path.join(S, 'jogo', c.nome + '.png'));
      for (const s of isola ? ['raios', 'volume', 'bloom'] : []) { await e.js(`(async()=>{ window.tira='${s}'; T.R.volume='${s}'==='volume'?0:1; await new Promise(f=>setTimeout(f,120)); })()`); await e.foto(path.join(S, 'jogo', `${c.nome}.sem-${s}.png`)); }
      if (isola) await e.js("window.tira='';T.R.volume=1"); for (let i = 1; i < (c.quadros || 1); i++) { await e.js(`(async()=>{ const q=()=>new Promise(f=>requestAnimationFrame(f)); for(let k=0;k<6;k++){ T.J.j.yaw+=${c.gira / 6}; await q(); } })()`); await e.foto(path.join(S, 'jogo', `${c.nome}-${i}.png`)); } } if (e.erros.length) console.log('erros:', e.erros.slice(0, 3));
  } finally { await e?.fechar(); solta(); }
}
if (!a.includes('--so-jogo')) {
  const rot = path.join(S, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: path.join(S, 'godot').replace(/\\/g, '/'), assenta: ASSENTA, tela: tela || null, real, isola, tempo: TEMPO, cenas: CENAS }));
  const { codigo, saida } = await rodar({ exe: exe && path.resolve(exe), cena: exe ? undefined : 'cenas/alfa.tscn', mostra: false, limite: 400, args: ['--teste', '--pasta=' + S.replace(/\\/g, '/') + '/salvo', '--sol=' + rot] }); console.log((saida.match(/^sol: .*$/gm) || []).join('\n')); console.log('godot saiu com', codigo, [...new Set(saida.match(/.*(SCRIPT ERROR|SHADER ERROR|^ERROR).*/gm) || [])].slice(0, 5));
}
const f = CENAS.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c.nome}.png::${c.nome} · ${d}`)); spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'lado.jpg'), '2', '960', ...f], { stdio: 'inherit' }); process.exit(0);
