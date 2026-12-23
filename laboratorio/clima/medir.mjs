// Tempo de quadro contra a 1.53.0 pura, alternando as duas na mesma cena, com tempo seco e nas três forças. Um Edge só, uma aba para cada versão.
//   ANTES=1.53.0.html PORTA=9631 node laboratorio/clima/medir.mjs <qualidade> <chuva|neve|areia> [rodadas]
//   node laboratorio/clima/medir.mjs tabela    junta as medidas de laboratorio/clima/saida/
// Mede o quadro inteiro, com a placa esperada até o fim (readPixels): não depende dos 60 da tela.
// Uma rodada só vale, para os dois lados, se a CPU e a placa de vídeo estavam livres antes e depois e se a 1.53 seca, que é o controle, saiu estável: 5% piores até 1,6 vez a mediana.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { abrirClima, preparar, SAIDA } from './cenas.mjs';
const [, , qual = 'media', lugar = 'chuva', vezes = '5'] = process.argv, LIVRE = 12, ESTAVEL = 1.6, QUADROS = 50, AQUECE = 12, PRAZO = (+process.env.PRAZO || 100) * 1000, dorme = ms => new Promise(f => setTimeout(f, ms));
// Cada estado guarda uma lista por rodada: a mediana e a média usam todos os quadros; os 5% piores são a mediana entre as rodadas, para um soluço do computador não decidir o número.
const q = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }, media = l => l.reduce((a, b) => a + b, 0) / l.length, piores = r => q(r.map(l => q(l, .95)), .5), ms = x => x.toFixed(1).replace('.', ',');
if (qual === 'tabela') {
  const M = fs.readdirSync(SAIDA).filter(f => /^medida-.*\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(SAIDA, f), 'utf8'))).filter(m => m.valeram);
  console.log('| Qualidade | Tempo | Força | 1.53 pura: mediana e 5% piores | Junção: mediana e 5% piores | Média dos quadros | Rodadas |\n|---|---|---|---|---|---|---|');
  for (const k of ['baixa', 'media', 'alta', 'ultra']) for (const l of ['chuva', 'neve', 'areia']) for (const m of M.filter(m => m.qual === k && m.lugar === l)) m.estados.forEach(({ antes: ra, depois: rd }, f) => { const a = ra.flat(), d = rd.flat(); console.log(`| ${{ baixa: 'Baixa', media: 'Média', alta: 'Alta', ultra: 'Ultra' }[k]} | ${{ chuva: 'Chuva', neve: 'Neve', areia: 'Areia' }[l]} | ${f || 'seco'} | ${ms(q(a, .5))} e ${ms(piores(ra))} ms | ${ms(q(d, .5))} e ${ms(piores(rd))} ms | ${ms(media(a))} → ${ms(media(d))} ms (${((media(d) / media(a) - 1) * 100).toFixed(0).replace('-', '−').replace(/^(?=[1-9])/, '+')}%) | ${m.valeram} de ${m.valeram + m.ruins} |`); });
  process.exit(0);
}
// O que os outros programas usam, com as duas páginas paradas: o maior entre a CPU e a parte 3D da placa, em %.
const carga = () => +execFileSync('powershell', ['-NoProfile', '-Command', "$f={$h=@{}; Get-Process|?{$_.Id -and $_.CPU}|%{$h[$_.Id]=$_.CPU}; $h}; $a=&$f; sleep 1; $b=&$f; $s=0; foreach($i in $b.Keys){ if($a[$i]){ $s+=$b[$i]-$a[$i] } }; $v=((Get-Counter '\\GPU Engine(*engtype_3D)\\Utilization Percentage' -ErrorAction SilentlyContinue).CounterSamples | measure CookedValue -sum).Sum; [int][math]::Max($s*100/$env:NUMBER_OF_PROCESSORS,$v)"], { encoding: 'utf8' });
const n = await abrirClima({ qual, largura: 1920, altura: 1080, porta: +process.env.PORTA || 0, limite: PRAZO / 1000 + 200 }), N = { antes: await preparar(await n.aba(), 'antes', { qual }), depois: n };
const MEDE = `(()=>{ const {R}=T,gl=R.r.getContext(),px=new Uint8Array(4),l=[]; for(let i=0;i<${QUADROS + AQUECE};i++){ const t=RELOGIO(); CENA_.anda(1); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); if(i>=${AQUECE}) l.push(RELOGIO()-t); } return l; })()`;
try {
  const frente = n => n.cmd('Page.bringToFront'); // a aba de trás anda em baixa prioridade
  for (const n of Object.values(N)) { await frente(n); await n.ir_(lugar); }
  const r = [0, 1, 2, 3].map(() => ({ antes: [], depois: [] })); let ruins = 0, valeram = 0; const inicio = Date.now(), motivo = [];
  while (valeram < +vezes && Date.now() - inicio < PRAZO) {
    const a = carga(); if (a > LIVRE) { ruins++; motivo.push(`ocupada ${a}%`); await dorme(8000); continue; }
    const v = []; for (const f of [0, 1, 2, 3]) { v[f] = {}; for (const k of valeram % 2 ? ['depois', 'antes'] : ['antes', 'depois']) { await frente(N[k]); await N[k].js(`CENA_.tempo(${f}); CENA_.passa(170); 0`); v[f][k] = await N[k].js(MEDE); } }
    const b = carga(), c = v[0].antes, firme = q(c, .95) <= q(c, .5) * ESTAVEL; if (b > LIVRE || !firme) { ruins++; motivo.push(firme ? `ocupada ${b}%` : `controle ${ms(q(c, .5))} e ${ms(q(c, .95))}`); continue; }
    valeram++; v.forEach((x, f) => { r[f].antes.push(x.antes); r[f].depois.push(x.depois); });
  }
  if (valeram) { fs.mkdirSync(SAIDA, { recursive: true }); fs.writeFileSync(path.join(SAIDA, `medida-${qual}-${lugar}.json`), JSON.stringify({ qual, lugar, valeram, ruins, motivo, estados: r })); r.forEach((x, f) => console.log(qual.padEnd(6), lugar, f || 'seco', Object.entries(x).map(([k, l]) => `${k} p50 ${q(l.flat(), .5).toFixed(1)} p95 ${piores(l).toFixed(1)} média ${media(l.flat()).toFixed(1)}`).join(' | '))); }
  console.log(`${valeram} rodadas valeram, ${ruins} descartadas ${motivo.slice(-6).join('; ')}`); const erros = Object.values(N).flatMap(n => n.erros); if (erros.length) console.log('erros:', erros);
} finally { await n.fechar(); }
process.exit(0);
