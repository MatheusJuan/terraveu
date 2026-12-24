// Grava os sons do próprio jogo em arquivo, num Edge sem janela (OfflineAudioContext: nada toca). Nenhum som novo: é o que src/jogo.js sintetiza.
//   node godot/ferramentas/vez.mjs tela "node godot/som/gravar.mjs"   → gerado/som/{som.json,som.gz}
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { RAIZ, compacta, gravar, emMB } from '../ferramentas/comum.mjs';
const HZ = 48000, pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-som-')), jogo = path.join(pasta, 'jogo.html'); process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }));
execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), jogo], { windowsHide: true });
{ const h = fs.readFileSync(jogo, 'utf8'), i = h.lastIndexOf('</script>'); fs.writeFileSync(jogo, h.slice(0, i) + '\n;window.AV=x=>eval(x);\n' + h.slice(i)); }
const LEITOS = Object.fromEntries([...fs.readFileSync(path.join(RAIZ, 'src/jogo.js'), 'utf8').matchAll(/(\w+): leito\('(\w+)', ([\d.]+), ([\d.]+)\)/g)].map(m => [m[1], [m[2], +m[3], +m[4]]]));
const DENTRO = String.raw`window.GV=(()=>{ const HZ=${HZ};
  const b64=async f=>{ const n=new Int16Array(f.length); for(let i=0;i<f.length;i++) n[i]=Math.max(-32768,Math.min(32767,Math.round(f[i]*32767))); const r=new FileReader(); await new Promise(k=>{ r.onload=k; r.readAsDataURL(new Blob([n])); }); return r.result.split(',')[1]||''; };
  const novo=seg=>new OfflineAudioContext(1,Math.ceil(HZ*seg),HZ), chiado=(c,seg)=>{ const n=c.createBuffer(1,HZ*seg,HZ), d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return n; };
  const corta=f=>{ let n=f.length; while(n>1&&Math.abs(f[n-1])<4e-4) n--; const s=f.slice(0,n); for(let i=0;i<Math.min(64,n);i++) s[n-1-i]*=i/64; return s; };
  return {
    nomes:()=>{ const c=novo(.1); return AV('criarEfeitos')(c,c.destination,chiado(c,2)).nomes; },
    efeito:async n=>{ const c=novo(4); AV('criarEfeitos')(c,c.destination,chiado(c,2)).toca(n); return b64(corta((await c.startRendering()).getChannelData(0))); },
    vozes:()=>{ const c=novo(.1); return Object.keys(AV('criarSomAmbiente')(c,c.destination,null).VOZES); },
    voz:async n=>{ const c=novo(6); AV('criarSomAmbiente')(c,c.destination,null).VOZES[n](.01); return b64(corta((await c.startRendering()).getChannelData(0))); },
    leito:async(tipo,f,q)=>{ const c=novo(4), s=c.createBufferSource(), b=c.createBiquadFilter(); s.buffer=chiado(c,3); s.loop=true; b.type=tipo; b.frequency.value=f; b.Q.value=q; s.connect(b); b.connect(c.destination); s.start(); return b64((await c.startRendering()).getChannelData(0).slice(HZ,HZ*4)); },
    // O vento e o jetpack do objeto Som, na volta de dois segundos do próprio ruído dele: a emenda não se ouve.
    laco:async qual=>{ const S=AV('Som'), antes={...S}, AC=window.AudioContext, c=novo(4); window.AudioContext=function(){ return c; }; S.c=null; S.iniciar(); window.AudioContext=AC; S.fx.gain.value=1; S.mus.gain.value=0; S.eco.gain.value=0; S.vg.gain.value=qual==='brisa'?1:0; S.jg.gain.value=qual==='jato'?1:0; const f=(await c.startRendering()).getChannelData(0).slice(HZ,HZ*3); Object.assign(S,antes); return b64(f); },
    // Chuva a céu aberto: o leito e os pingos de 40-clima.js, com o relógio andando de décimo em décimo.
    chuva:async()=>{ const S=AV('Som'), antes={...S}, c=novo(5); S.ruido=chiado(c,2); S.fx=c.destination; const l=AV('CL_ligarSom')(c); l.sai.gain.value=1; for(let k=0;k<50;k++) AV('CL_pingos')(new Proxy(c,{ get:(o,p)=>p==='currentTime'?k*.1:typeof o[p]==='function'?o[p].bind(o):o[p] }),l.teto); const f=(await c.startRendering()).getChannelData(0); Object.assign(S,antes); return b64(f.slice(HZ,HZ*5)); },
    // O eco de caverna: o som passado pela sala de Som.iniciar (rebatidas soltas e cauda) e pelo abafamento, sem o som direto. Sai em 12 kHz, que sobra para um filtro em 2,6 kHz.
    eco:async(qual,n)=>{ const seg=6, c=new OfflineAudioContext(2,HZ*seg,HZ), ir=c.createBuffer(2,HZ*2.4|0,HZ); ${/for \(let k = 0; k < 2; k\+\+\) \{ const a = ir\.getChannelData[^\n]*/.exec(fs.readFileSync(path.join(RAIZ, 'src/jogo.js'), 'utf8'))[0]}
      const ent=c.createGain(), sala=c.createConvolver(), abafa=c.createBiquadFilter(); sala.buffer=ir; abafa.type='lowpass'; abafa.frequency.value=2600; ent.connect(sala); sala.connect(abafa); abafa.connect(c.destination);
      if(qual==='voz') AV('criarSomAmbiente')(c,c.createGain(),ent).VOZES[n](.01); else AV('criarEfeitos')(c,ent,chiado(c,2)).toca(n);
      const b=await c.startRendering(), M=HZ/12000, h=[]; let s=0; for(let k=-40;k<=40;k++){ const x=k*2*5400/HZ, v=(k?Math.sin(Math.PI*x)/(Math.PI*x):1)*(.54+.46*Math.cos(Math.PI*k/40)); h.push(v); s+=v; }
      const l=[0,1].map(k=>{ const f=b.getChannelData(k), r=new Float32Array(f.length/M|0); for(let i=0;i<r.length;i++){ let v=0; for(let q=-40;q<=40;q++) v+=(f[i*M+q]||0)*h[q+40]; r[i]=v/s; } return r; });
      let fim=l[0].length; while(fim>1&&Math.abs(l[0][fim-1])<2e-4&&Math.abs(l[1][fim-1])<2e-4) fim--; fim=Math.max(2,fim&~1); const e=[]; for(let i=0;i<fim;i+=1200){ let v=0; for(let q=i;q<Math.min(fim,i+1200);q++) v+=l[0][q]**2+l[1][q]**2; e.push(v); }
      return { e, l:[await b64(l[0].slice(0,fim)),await b64(l[1].slice(0,fim))] }; },
    // Trilha: a volta inteira, com a cauda do fim somada ao começo, para repetir sem emenda.
    trilha:async(n,furia,pula,volta)=>{ const cauda=6, c=novo(pula+volta+cauda), T=AV('Trilha'); T.furia=furia; const m=AV('criarMotor')(c,c.destination); m.tocar(n,0,.001).ate(pula+volta); T.furia=false; const f=(await c.startRendering()).getChannelData(0), a=Math.round((pula+.05)*HZ), L=Math.round(volta*HZ), y=f.slice(a,a+L), e=f.slice(a+L); for(let i=0;i<e.length&&i<L;i++) y[i]+=e[i]; return { laco:await b64(y), entrada:pula?await b64(f.slice(0,a)):null }; } }; })();0`;
// IMA ADPCM, quatro bits por amostra: as trilhas são longas. É o formato que o AudioStreamWAV abre.
const PASSO = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IND = [-1, -1, -1, -1, 2, 4, 6, 8];
function adpcm(b) { const s = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), o = Buffer.alloc(4 + (s.length >> 1)); let p = 0, i = 0; for (let k = 0; k < s.length; k++) { let d = s[k] - p, q = 0, st = PASSO[i], v = st >> 3; if (d < 0) { q = 8; d = -d; } if (d >= st) { q |= 4; d -= st; v += st; } st >>= 1; if (d >= st) { q |= 2; d -= st; v += st; } st >>= 1; if (d >= st) { q |= 1; v += st; } p = Math.max(-32768, Math.min(32767, q & 8 ? p - v : p + v)); i = Math.max(0, Math.min(88, i + IND[q & 7])); if (4 + (k >> 1) < o.length) o[4 + (k >> 1)] |= q << (k & 1 ? 4 : 0); } return o; }
const a = await abrir(pathToFileURL(jogo).href + '?teste', { L: 480, A: 270 }), pedacos = [], idx = {}; let onde = 0;
const poe = (nome, b64, mais = {}) => { let b = Buffer.from(b64, 'base64'); const am = b.length >> 1; if (mais.ad) b = adpcm(Buffer.from(b)); (idx[nome] ??= { t: [], ...mais }).t.push([onde, b.length, am]); pedacos.push(b); onde += b.length; };
const TONS = [['tom', 440, 220, .3, .1, 'triangle'], ['tom', 90, 40, .5, .3, 'sine'], ['tom', 700, 1400, .12, .05, 'sawtooth'], ['tom', 300, 300, .2, .2, 'square'], ['chiado', 900, .2, .1, 1, 'bandpass'], ['chiado', 2600, .05, .15, 2, 'bandpass'], ['chiado', 400, .4, .3, 1, 'lowpass'], ['chiado', 3000, .3, .08, 1, 'highpass'], ['sopro', 400, 1600, .25, .2], ['sopro', 2400, 500, .4, .05]];
try {
  await a.espera(`window.AV&&window.T&&document.body.classList.contains('ok')`);
  // --tons: Som.tom, chiado e sopro com ruído conhecido, só para a prova. Divididos pelo volume, como o porte os calcula.
  if (process.argv.includes('--tons')) { const l = await a.js(`(async()=>{ const S=AV('Som'), antes={...S}, l=[], sorte=Math.random; for(const [f,...p] of ${JSON.stringify(TONS)}){ const c=new OfflineAudioContext(1,${HZ},${HZ}), n=c.createBuffer(1,${HZ * 2},${HZ}), d=n.getChannelData(0); let s=7; for(let i=0;i<d.length;i++){ s=s*16807%2147483647; d[i]=s/1073741824-1; } S.c=c; S.fx=c.destination; S.ruido=n; Math.random=()=>0; S[f](...p); Math.random=sorte; const vol=f==='chiado'?p[2]:p[3]; l.push({p:[f,...p],vol,x:[...(await c.startRendering()).getChannelData(0)].map(v=>+(v/vol).toFixed(5))}); } Object.assign(S,antes); return l; })()`); gravar('provas/som/tons.json', JSON.stringify(l)); console.log(l.length, 'tons medidos'); await a.fechar(); process.exit(0); }
  await a.js(DENTRO); const nomes = await a.js('GV.nomes()');
  for (const n of nomes) for (let v = 0; v < (/^(_|p[A-Z]|u[A-Z])/.test(n) ? 4 : 2); v++) poe(n, await a.js(`GV.efeito(${JSON.stringify(n)})`));
  for (const n of await a.js('GV.vozes()')) for (let v = 0; v < 4; v++) poe('amb:' + n, await a.js(`GV.voz(${JSON.stringify(n)})`));
  for (const [n, p] of Object.entries(LEITOS)) poe('leito:' + n, await a.js(`GV.leito(...${JSON.stringify(p)})`), { laco: 1 }); for (const n of ['brisa', 'jato']) poe('laco:' + n, await a.js(`GV.laco('${n}')`), { laco: 1 }); poe('laco:chuva', await a.js('GV.chuva()'), { laco: 1 });
  const curvas = {}; for (const [q, l] of [['efeito', nomes], ['voz', ['pedra', 'fundo']]]) for (const n of l) { // as duas vozes do ambiente que o jogo manda para a sala
    const r = await a.js(`GV.eco('${q}',${JSON.stringify(n)})`), [x, y] = r.l.map(b => adpcm(Buffer.from(b, 'base64'))), b = Buffer.alloc(x.length * 2); for (let i = 0; i < x.length; i++) { b[i * 2] = x[i]; b[i * 2 + 1] = y[i]; }
    const k = (q === 'voz' ? 'eco:amb:' : 'eco:') + n; idx[k] = { t: [[onde, b.length, (x.length - 4) * 2]], ad: 1, est: 1, hz: 12000 }; pedacos.push(b); onde += b.length; curvas[k] = r.e;
  }
  gravar('provas/som/eco.json', JSON.stringify(curvas));
  // [faixa, fúria, entrada em segundos, volta em segundos]: a volta é múltipla do ciclo de cada uma em criarMotor.
  for (const [n, faixa, furia, pula, volta] of [['calma', 'calma', false, 0, 6.8 * 16], ['caverna', 'caverna', false, 0, 8 * 10], ['batalha', 'batalha', false, 0, 64 * 60 / 148 / 2], ['chefe', 'chefe', false, 8 * 60 / 100 / 2, 32 * 60 / 100 / 2], ['chefe_furia', 'chefe', true, 8 * 60 / 138 / 2, 32 * 60 / 138 / 2]]) { const r = await a.js(`GV.trilha('${faixa}',${furia},${pula},${volta})`); poe('trilha:' + n, r.laco, { laco: 1, ad: 1 }); if (r.entrada) poe('entrada:' + n, r.entrada); }
} finally { await a.fechar(); }
const todo = new Uint8Array(Buffer.concat(pedacos)), g = compacta('som/som.gz', todo); gravar('som/som.json', JSON.stringify({ hz: HZ, bytes: todo.length, sons: idx }));
console.log(Object.keys(idx).length, 'sons,', emMB(todo.length), '→', emMB(g), a.erros.length ? 'erros: ' + a.erros.slice(0, 3).join(' | ') : ''); process.exit(0);
