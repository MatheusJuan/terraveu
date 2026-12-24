// O jogo de verdade (cópia do EXE 1.56.0, em Electron, com dados à parte), nas mesmas cenas da bancada do Godot: fotos e tempos de quadro.
// Nada do jogo é alterado: as cenas são montadas pelos ganchos que ele já oferece em --teste.
import fs from 'node:fs'; import path from 'node:path'; import { abrir } from '../../desktop/cdp.mjs'; import { AQUI, GODOT } from './comum.mjs';
export const EXE_JOGO = process.env.TERRAVEU_EXE || path.join(GODOT, 'saida/exe/Terraveu-win32-x64/Terraveu.exe');
const PREPARO = r => `
  const {J,R,U,Nucleo:N}=T, relogio=window.relogio??=(()=>{ const r=performance.now.bind(performance), o={mais:0}; performance.now=()=>r()+o.mais; return o; })(), pausa=ms=>new Promise(f=>setTimeout(f,ms)), Q=${JSON.stringify(r.qualidade || 'media')};
  Object.assign(T.OP,{qual:Q,dist:0,relevo:1,fov:74,brilho:1,som:0,musica:0,ambiente:0,volume:0,particulas:0,mini:0,bussola:0,guia:0}); R.qualidade(Q); T.aplicarOpcoes(); R.ajustar=()=>{};
  if(!window.montou){ window.montou=1; if(!J.id) T.criarMundo('POC','100',1); J.semTrava=true; Math.random=()=>.9999; /* sem gás e fagulha sorteados */ for(const e of document.querySelectorAll('#hud,#recado,#carga,#aviso')) e.style.display='none'; }
  const limpar=()=>{ for(const k of ['mobs','part','peixes','solto','proj','quedas','raios','barcos']) J[k].length=0; J.rebanho=[]; J.aveC=null; J.clima.i=0; J.clima.chove=false; J.dif=0; T.RO.lista.length=0; };
  const bicho=b=>{ const nada={v:[0,0,0],anda:0,chao:true,bote:0,espera:0,dor:0,medo:0,fase:1.3+1/60,golpeT:9,filhote:0,pelado:0};
    if(b.tipo==='lenhador') return T.RO.lista.push({t:'lenhador',est:'trabalhando',slots:[{k:'tronco_mar',n:24}],op:{},_:{s:.3},bat:100,e:[0,-99,0],l:.34,h:.8,...nada,p:[...b.p],yaw:b.giro,tarefa:null});
    if(b.tipo==='fenix'){ const m={t:'fenix',d:T.MOB.fenix,l:1.5,h:4.6,...nada,p:[...b.p],yaw:b.giro,ch:{pose:{},lugar:{},calor:.75}}; return T.RO.lista.push({get p(){ T.FX_desenhaAve(m,U.uTempo.value,0); return [1e9,0,1e9]; }}); } // desenhada na vez dos robôs, pela função que a luta usa
    if(b.tipo==='jogador') return T.RO.lista.push({get p(){ T.desenharPessoa(b.m??={p:[...b.p],v:[0,0,0],yaw:b.giro,pit:0,chao:true,golpe:0,item:null,esq:null,semente:0},T.aparenciaValida(null),U.uTempo.value,0,[15,0,0]); return [1e9,0,1e9]; }});
    T.criarMob(b.tipo,[...b.p]); const m=J.mobs.at(-1); Object.assign(m,nada,{p:[...b.p],yaw:b.giro}); };
  // A mão em primeira pessoa não existe na POC: some da foto. O jogo não a desenha durante uma troca, então a troca só existe entre as partículas e a mão.
  const mostra=(l,t)=>{ l[Symbol.iterator]=function*(){ J.tela=t; yield* Array.prototype.values.call(this); }; }; mostra(J.mobs,null); mostra(J.part,{t:'troca'});
  const ir=async c=>{ J.estado='foto'; J.tela=null; J.vista=0; T.OP.fov=c.campo||74; R.cam.fov=T.OP.fov; R.cam.updateProjectionMatrix(); limpar(); J.t=c.hora; Object.assign(J.j,{p:[...c.p],v:[0,0,0],yaw:c.giro,pit:c.olhar,anda:0,ritmo:0,vida:20,agacha:false,corre:false});
    const cheio=()=>J.hor&&!J.horPede&&J.lista?.every(([x,z,d])=>{ if(d>J.lista.D+.5) return true; const q=J.m.chunk(x,z); return q&&q.g&&!q.sujo&&!q.pend; });
    let i=0; for(;i<4000&&!(i>20&&cheio());i++){ T.quadro(1); await pausa(2); } if(!cheio()) throw new Error('terreno incompleto em '+c.nome); if(!J.pronto){ J.pronto=true; }
    for(const b of c.blocos||[]) if(!b.feito){ for(let x=b.de[0];x<=b.ate[0];x++) for(let y=b.de[1];y<=b.ate[1];y++) for(let z=b.de[2];z<=b.ate[2];z++) T.por(x,y,z,N.B[b.k],false); b.feito=1; } for(i=0;i<1500&&!(i>20&&cheio());i++){ T.quadro(1); await pausa(2); }
    for(i=0;i<50;i++){ relogio.mais+=100; T.quadro(1,.1); if(i%10===9) await pausa(1); } // o ar do vulcão chega aos poucos, pelo relógio: aqui ele anda cinco segundos de uma vez
    for(const b of c.bichos||[]) bicho(b); };`;
const FOTO = (r, c) => `(async()=>{ ${PREPARO(r)} await ir(${JSON.stringify(c)}); U.uTempo.value=${c.tempo}; R.exp=R.expAlvo; R.quadros=0; T.quadro(4,0); return document.querySelector('#jogo').toDataURL('image/png'); })()`;
const RITMO = (r, c) => `(async()=>{ ${PREPARO(r)} await ir(${JSON.stringify(c)}); const l=[],n=${r.quadros || 600}; await new Promise(f=>{ let u=0,k=0; const p=t=>{ t=performance.now(); if(u&&k>30) l.push(t-u); u=t; ++k<n+31?requestAnimationFrame(p):f(); }; requestAnimationFrame(p); }); const s=l.reduce((a,b)=>a+b); l.sort((a,b)=>a-b); return {quadros:l.length,fps:1000*l.length/s,media:s/l.length,p50:l[l.length>>1],p95:l[Math.floor(l.length*.95)],p99:l[Math.floor(l.length*.99)],pior:l.at(-1),desenhos:R.r.info.render.calls,triangulos:R.r.info.render.triangles}; })()`;
// durante: chamada com o processo aberto e a cena no ar, para medir memória e uso.
export async function original(r, { durante } = {}) {
  fs.mkdirSync(r.saida, { recursive: true }); const perfil = path.join(r.saida, 'dados'); if (!r.manter) fs.rmSync(perfil, { recursive: true, force: true });
  const a = await abrir('exe', perfil, { exe: [...(r.mesa ? [process.execPath, path.join(AQUI, 'na-mesa.mjs')] : []), EXE_JOGO, ...(r.trava ? [] : ['--disable-gpu-vsync', '--disable-frame-rate-limit'])], tela: true }), s = { partida_ms: a.partida, ritmo: {} };
  try {
    // Abrir até jogar: a partida do programa mais criar o mundo e carregar tudo o que está à vista.
    if (r.ritmo) s.mundo_ms = a.partida + await a.js(`(async()=>{ const t=performance.now(); Object.assign(T.OP,{qual:'${r.qualidade || 'media'}',dist:0}); T.R.qualidade(T.OP.qual); T.criarMundo('POC','100',1); T.J.semTrava=true; Object.assign(T.J.j,{p:${JSON.stringify(r.ritmo[0].p)},v:[0,0,0]}); T.J.lista=null; const D=T.R.q.dist; for(let i=0;i<3000;i++){ const J=T.J; if(J.pronto&&J.lista?.every(([x,z,d])=>{ if(d>D+.5) return true; const q=J.m.chunk(x,z); return q&&q.g; })) break; await new Promise(f=>setTimeout(f,10)); } return Math.round(performance.now()-t); })()`);
    if (r.janela) await a.cmd('Emulation.setDeviceMetricsOverride', { width: r.janela[0], height: r.janela[1], deviceScaleFactor: 1, mobile: false });
    for (const c of r.fotos || []) { fs.writeFileSync(path.join(r.saida, c.nome + '.png'), Buffer.from((await a.js(FOTO(r, c))).split(',')[1], 'base64')); console.log('original: foto', c.nome); }
    for (const c of r.soAbrir ? [] : r.ritmo || []) { s.ritmo[c.nome] = await a.js(RITMO(r, c)); console.log('original:', c.nome, JSON.stringify(s.ritmo[c.nome])); }
    s.placa = await a.js(`(()=>{const g=T.R.r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`); if (durante) s.uso = await durante(a.processo.pid, perfil); s.erros = a.erros;
  } finally { await a.fechar(); }
  fs.writeFileSync(path.join(r.saida, 'medidas.json'), JSON.stringify(s, null, 1)); return s;
}
