// Desempenho comparativo com a 1.43.0: ANTES=caminho.html node objetos/medir.mjs [segundos de espera por cena até a máquina ficar livre]
// As duas versões ficam abertas e paradas; cada rodada mede 40 quadros de uma e depois da outra, trocando a ordem.
// Duas cenas: 361 objetos encostados (pior caso) e 9 espalhados (uma casa). Mesma semente, câmera, hora e qualidade. Só vale como comparação: a máquina é compartilhada.
import { execFileSync } from 'node:child_process'; import { abrir, PRACA } from './navegador.mjs';
const limite = +process.argv[2] || 30, med = l => [...l].sort((a, b) => a - b)[l.length >> 1], N = { antes: await abrir({ largura: 1280, altura: 720 }), depois: await abrir({ largura: 1280, altura: 720 }) };
// Carga da máquina em 1 s, em %, com as duas páginas paradas: é o que os outros programas estão usando.
const carga = () => +execFileSync('powershell', ['-NoProfile', '-Command', "$f={$h=@{}; Get-Process|?{$_.Id -and $_.CPU}|%{$h[$_.Id]=$_.CPU}; $h}; $a=&$f; sleep 1; $b=&$f; $s=0; foreach($i in $b.Keys){ if($a[$i]){ $s+=$b[$i]-$a[$i] } }; [int]($s*100/$env:NUMBER_OF_PROCESSORS)"], { encoding: 'utf8' }).trim();
const LIVRE = 12;
const CENA = passo => `(async()=>{ const {J,R,Nucleo:N}=T,B=N.B,[X,Y,Z]=O,K=['bancada','fornalha_on','bau','lanterna_abobora']; for(let a=-9;a<=9;a++) for(let b=-9;b<=9;b++) T.por(X+a,Y,Z+b,a%${passo}||b%${passo}?0:B[K[(a+9)*19+b+9&3]],false); J.cont.clear(); J.estado='menu'; J.j.p=[X+.5,Y+3.4,Z+12]; J.j.yaw=0; J.j.pit=-.42; J.t=.2; J.mobs.length=0;
  window.CH=[...J.m.c.values()].filter(c=>Math.abs(c.cx*16+8-X)<18&&Math.abs(c.cz*16+8-Z)<18); let calmo=0; for(let i=0;i<900&&calmo<25;i++){ T.quadro(1); await new Promise(f=>setTimeout(f,8)); calmo=[...J.m.c.values()].some(c=>c.pend||c.sujo&&Math.hypot(c.cx-(X>>4),c.cz-(Z>>4))<R.q.dist-1)?0:calmo+1; }
  return { vertices:CH.reduce((s,c)=>s+(N.malhar(J.m.recorte(c),true).sol?.n||0),0), tri:R.r.info.render.triangles, cham:R.r.info.render.calls, chunks:J.m.c.size }; })()`;
const MEDE = `(()=>{ const {R,J,Nucleo:N}=T,gl=R.r.getContext(),px=new Uint8Array(4),l=[]; for(let i=0;i<46;i++){ const t=performance.now(); T.quadro(1,1/60); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); if(i>5) l.push(performance.now()-t); } const t=performance.now(); for(const c of CH) N.malhar(J.m.recorte(c),true); return { l, malha:(performance.now()-t)/CH.length }; })()`;
try {
  await Promise.all(Object.entries(N).map(async ([v, n]) => { await n.ir(v); await n.js(PRACA); }));
  for (const [nome, passo] of [['361 objetos encostados', 1], ['9 objetos espalhados', 6]]) {
    const Q = { antes: [], depois: [] }, M = { antes: [], depois: [] }, fim = Date.now() + limite * 1000; let ruins = 0;
    console.log('\n' + nome); for (const [v, n] of Object.entries(N)) console.log(' ', v, JSON.stringify(await n.js(CENA(passo))));
    // Rodada com a máquina ocupada antes ou depois é descartada inteira.
    for (let i = 0; i < 8 && Date.now() < fim; ) {
      const a = carga(), r = {}; if (a > LIVRE) { ruins++; await new Promise(f => setTimeout(f, 3000)); continue; }
      for (const v of i % 2 ? ['depois', 'antes'] : ['antes', 'depois']) r[v] = await N[v].js(MEDE);
      if (carga() > LIVRE) { ruins++; continue; } i++; for (const v in r) { Q[v].push(...r[v].l); M[v].push(r[v].malha); }
    }
    for (const v in Q) if (Q[v].length) { const l = Q[v].sort((a, b) => a - b); console.log(`  ${v.padEnd(7)} quadro p50 ${med(l).toFixed(2)} ms, p95 ${l[l.length * .95 | 0].toFixed(2)} ms | malha ${med(M[v]).toFixed(2)} ms por pedaço | ${l.length} quadros`); } else console.log(`  ${v}: não medido, máquina ocupada`);
    console.log(`  tentativas descartadas com a máquina ocupada: ${ruins}`);
  }
} finally { await Promise.all(Object.values(N).map(n => n.fechar())); }
process.exit(0);
