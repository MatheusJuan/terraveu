// Compara o EXE com o terraveu.html aberto no Edge: mesma semente, mesma tela, mesma qualidade.
// Uso: node comparar.mjs imagem|tempo <pasta de saída> <Terraveu.exe> [baixa|media|alta|ultra]. O modo tempo mostra a janela.
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
import { abrir as abrirEm } from './cdp.mjs';
const [, , modo, saida, exe, qual = 'media'] = process.argv, abrir = (tipo, vez, antes) => abrirEm(tipo, path.resolve(saida, `perfil-${tipo}-${vez}`), { antes, exe, oculto: modo === 'imagem' });
fs.mkdirSync(saida, { recursive: true });

// Sorteio com semente e sem laço próprio: cada quadro é pedido pelo teste.
const TRAVAR = `{let s=1;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};window.semear=v=>{s=v};window.requestAnimationFrame=()=>0}`;
const PREPARO = `
  const {J,R,U,Nucleo:N}=T, pausa=ms=>new Promise(f=>setTimeout(f,ms));
  Object.assign(T.OP,{qual:'${qual}',relevo:1,fov:74,brilho:1,som:0,musica:0}); R.qualidade('${qual}'); T.aplicarOpcoes(); R.ajustar=()=>{};
  if(!J.id){ T.criarMundo('Paridade','2024',1); J.semTrava=true; }
  const limpar=()=>{ for(const k of ['mobs','part','peixes','solto','proj','quedas']) J[k].length=0; J.rebanho=[]; J.aveC=null; J.clima.i=0; J.dif=0; };
  const ir=async(p,yaw,pit,t)=>{ const fixo=()=>{ limpar(); Object.assign(J.j,{p:[...p],v:[0,0,0],yaw,pit,pico:p[1],vida:20,fome:20,anda:0,ritmo:0}); J.t=t; J.golpe=0; };
    const cheio=()=>J.pronto&&J.hor&&!J.horPede&&R.malhaLonge&&J.lista.every(([x,z,d])=>{ if(d>J.lista.D+.5) return true; const c=J.m.chunk(x,z); return c&&c.g&&!c.sujo&&!c.pend; });
    fixo(); T.quadro(1); let i=0; for(;i<3000&&!(i>20&&cheio());i++){ fixo(); T.quadro(1); await pausa(2); } if(!cheio()) throw new Error('terreno incompleto'); return fixo; };
  const g=J.g, nasce=g.nascer(); let praia; for(let r=8;r<700&&!praia;r+=8) for(let k=0;k<48&&!praia;k++){ const a=k/48*6.283185, x=Math.round(Math.cos(a)*r), z=Math.round(Math.sin(a)*r), h=g.coluna(x,z).h; if(h>=N.MAR+1&&h<=N.MAR+4&&g.coluna(x+10,z).h<N.MAR-1&&g.coluna(x+26,z).h<N.MAR-2) praia=[x+.5,h+2.2,z+.5]; }
  let mina; for(let r=0;r<40&&!mina;r++) mina=g.minasPerto(r*16,0)[0]||g.minasPerto(-r*16,0)[0]; const s=mina.seg.find(s=>s.fim);
  const CENAS=[['dia',nasce,.6,-.05,.2],['por-do-sol',nasce,1.5708,.05,.465],['noite',nasce,.6,.1,.75],['agua',praia,-1.5708,-.14,.3],['mina',[s.x+s.dx*(s.n-3.5)+.5,mina.y+.01,s.z+s.dz*(s.n-3.5)+.5],Math.atan2(-s.dx,-s.dz),-.12,.2]];`;
const FOTO = `(async()=>{ ${PREPARO} const c=document.querySelector('#jogo'), gl=R.r.getContext(), saida=[];
  for(const [nome,...onde] of CENAS){ const fixo=await ir(...onde); semear(7); for(let i=0;i<90;i++){ fixo(); T.quadro(1); } fixo(); U.uTempo.value=100; R.exp=R.expAlvo; R.quadros=0; T.quadro(5,0);
    const px=new Uint8Array(c.width*c.height*4); gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,px); T.quadro(1,0); const png=c.toDataURL('image/png'); let b=''; for(let i=0;i<px.length;i+=32768) b+=String.fromCharCode(...px.subarray(i,i+32768)); saida.push({nome,px:btoa(b),png,tam:[c.width,c.height]}); }
  return saida; })()`;
const FATOS = `(()=>{ const gl=T.R.r.getContext(), e=gl.getExtension('WEBGL_debug_renderer_info'); return { ua:navigator.userAgent.match(/(Chrome|Edg|Electron)\\/[\\d.]+/g).join(' '), gl:gl.getParameter(gl.VERSION), placa:gl.getParameter(e.UNMASKED_RENDERER_WEBGL), seguro:isSecureContext, no:typeof process+' '+typeof require, chunks:(${hashChunks})(T.Nucleo) }; })()`;
function hashChunks(N) { const g = N.gerador(2024); let h = 2166136261, n = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const v of g.gerar(i * 3, j * 3).b) { h = Math.imul(h ^ v, 16777619); n++; } return (h >>> 0).toString(16) + ' em ' + n + ' blocos'; }
const TEMPO = `(async()=>{ ${PREPARO} const gl=R.r.getContext(), um=new Uint8Array(4), q=(l,p)=>+l.sort((a,b)=>a-b)[Math.floor(l.length*p)].toFixed(1), r={};
  for(const k of [0,3]){ const [nome,...onde]=CENAS[k], fixo=await ir(...onde), custo=[]; for(let i=0;i<70;i++){ fixo(); const a=performance.now(); T.quadro(1); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,um); if(i>9) custo.push(performance.now()-a); }
    const ritmo=[]; await new Promise(f=>{ let u=0,n=0; const passo=t=>{ fixo(); if(u&&n>10) ritmo.push(t-u); u=t; ++n<190?requestAnimationFrame(passo):f(); }; requestAnimationFrame(passo); });
    r[nome]={custoP50:q(custo,.5),custoP95:q(custo,.95),fps:Math.round(1000*ritmo.length/ritmo.reduce((a,b)=>a+b)),quadroP50:q(ritmo,.5),quadroP95:q(ritmo,.95)}; }
  // Salvar: o mundo da cena e um mundo de 6 milhões de caracteres, acima do que o localStorage aceita.
  const salvar=()=>{ const a=performance.now(), ok=T.salvar(); return Math.round(performance.now()-a)+' ms, '+(ok?'gravou':'recusou'); }; salvar(); r.salvar={normal:salvar()}; J.cont.set('0,0,0',{t:'teste',slots:[],z:'a'.repeat(6e6)}); r.salvar.grande=salvar(); J.cont.delete('0,0,0'); T.salvar();
  return r; })()`;
const memoria = perfil => JSON.parse(execFileSync('powershell', ['-NoProfile', '-Command', `$p=@(Get-CimInstance Win32_Process | Where-Object { $_.Name -in 'msedge.exe','Terraveu.exe' -and ($_.CommandLine -like '*${path.basename(perfil)}*') }); @{n=$p.Count;privadaMB=[int](($p|Measure-Object PrivatePageCount -Sum).Sum/1MB);residenteMB=[int](($p|Measure-Object WorkingSetSize -Sum).Sum/1MB)}|ConvertTo-Json -Compress`], { encoding: 'utf8' }));
const carga = () => +execFileSync('powershell', ['-NoProfile', '-Command', '(Get-CimInstance Win32_Processor).LoadPercentage'], { encoding: 'utf8' });

if (modo === 'imagem') {
  const r = {}; for (const [tipo, vez] of [['html', 1], ['exe', 1], ['html', 2]]) {
    const a = await abrir(tipo, 'img' + vez, TRAVAR); try { r[tipo + vez] = { fatos: await a.js(FATOS), fotos: await a.js(FOTO), erros: a.erros }; } finally { await a.fechar(); }
    for (const f of r[tipo + vez].fotos) fs.writeFileSync(path.join(saida, `${f.nome}-${tipo}${vez}.png`), Buffer.from(f.png.split(',')[1], 'base64'));
    console.log(tipo + vez, JSON.stringify(r[tipo + vez].fatos), 'erros:', a.erros);
  }
  console.log('node', hashChunks(createRequire(import.meta.url)('../src/nucleo.js')));
  const comparar = (a, b) => a.fotos.map((f, i) => { const x = Buffer.from(f.px, 'base64'), y = Buffer.from(b.fotos[i].px, 'base64'); let cx = [1e9, 1e9, -1, -1], dif = 0, max = 0, soma = 0, luz = 0; for (let k = 0; k < x.length; k += 4) { const d = Math.max(Math.abs(x[k] - y[k]), Math.abs(x[k + 1] - y[k + 1]), Math.abs(x[k + 2] - y[k + 2])); if (d) { dif++; const c = k / 4 % f.tam[0], l = f.tam[1] - 1 - Math.floor(k / 4 / f.tam[0]); cx = [Math.min(cx[0], c), Math.min(cx[1], l), Math.max(cx[2], c), Math.max(cx[3], l)]; } max = Math.max(max, d); soma += d; luz += x[k + 1]; } return { cena: f.nome, tamanho: f.tam.join('x'), diferentes: (dif / (x.length / 4) * 100).toFixed(3) + '%', onde: dif ? cx.join() : '', maior: max, media: (soma / (x.length / 4)).toFixed(4), brilhoMedio: (luz / (x.length / 4)).toFixed(0) }; });
  console.log('EXE x HTML'); console.table(comparar(r.html1, r.exe1)); console.log('HTML x HTML (ruído de fundo)'); console.table(comparar(r.html1, r.html2));
} else {
  const r = []; for (const [tipo, vez] of [['html', 1], ['exe', 1], ['html', 2], ['exe', 2]]) { const c = carga(), a = await abrir(tipo, 'tempo'); try { const t = await a.js(TEMPO); r.push({ quem: tipo + vez, cargaCPU: c + '%', partidaMs: a.partida, ...Object.fromEntries(Object.entries(t).flatMap(([k, v]) => Object.entries(v).map(([m, x]) => [k + ' ' + m, x]))), ...memoria(a.perfil), erros: a.erros.length }); } finally { await a.fechar(); } console.log(JSON.stringify(r.at(-1))); }
}
