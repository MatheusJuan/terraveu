// Comparação lado a lado da 1.53 pura, da clima-visual e da junção, no mesmo mundo antigo, lugar, câmera e hora.
//   PORTA=9631 node laboratorio/clima/comparar.mjs mundo <clima-visual.html>       cria o mundo que as três abrem
//   PORTA=9631 node laboratorio/clima/comparar.mjs pura|visual|juncao <html> [chuva,neve,areia]   trechos de 4 s e fotos das três forças
//   node laboratorio/clima/comparar.mjs pagina <pasta>                             monta comparacao.html, as folhas e o vídeo resumo
// A clima-visual não tem três forças: a chuva dela é uma só, e na neve e na areia a força aqui é a nevasca e a rajada dela em um terço, dois terços e no máximo.
import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { abrirClima, SAIDA } from './cenas.mjs';
const [, , modo, html, tempos = 'chuva,neve,areia'] = process.argv, porta = +process.env.PORTA || 0, FPS = 30, SEG = 4, MUNDO = path.join(SAIDA, 'velho.json'), NOMES = { pura: '1.53 pura', visual: 'clima-visual', juncao: 'Junção' }, TEMPOS = { chuva: 'Chuva', neve: 'Neve', areia: 'Areia' }, ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
fs.mkdirSync(SAIDA, { recursive: true });
if (modo === 'mundo') {
  const n = await abrirClima({ html, porta, largura: 640, altura: 360 }); try { fs.writeFileSync(MUNDO, await n.js(`(()=>{ const {J}=T; J.clima={chove:false,i:0,t:1e6}; J.t=.2; T.salvar(); return localStorage.getItem('terraveu-teste:m:'+J.id); })()`)); console.log('mundo gravado', n.erros); } finally { await n.fechar(); }
} else if (NOMES[modo]) {
  const n = await abrirClima({ html, porta, salvo: fs.readFileSync(MUNDO, 'utf8'), limite: 1500 }); try {
    for (const t of tempos.split(',')) {
      await n.ir_(t); await n.js('window.OLHO_=[...CENA_.olho]; 0');
      for (const f of [1, 2, 3]) {
        await n.js(`CENA_.olho=[...OLHO_]; CENA_.tempo(${f}); if(T.CL&&'nevascaEm' in T.CL){ T.CL.nevascaEm=()=>${[0, .5, 1][f - 1]}; T.CL.rajadaEm=()=>${[.2, .6, 1][f - 1]}; } CENA_.passa(200); 0`); await n.foto(path.join(SAIDA, `cmp-${modo}-${t}-${f}.jpg`));
        const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(SAIDA, `cmp-${modo}-${t}-${f}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let i = 0; i < SEG * FPS; i++) { await n.js(`CENA_.olho[3]=OLHO_[3]+.12*Math.sin(${i / (SEG * FPS)}*6.283); CENA_.anda(1,1/${FPS}); 0`); const r = await n.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true }); if (!p.stdin.write(Buffer.from(r.result.data, 'base64'))) await new Promise(f => p.stdin.once('drain', f)); }
        p.stdin.end(); await new Promise(f => p.on('close', f)); console.log(((performance.now()) / 1000).toFixed(0) + ' s', modo, t, f);
      }
    }
    console.log('erros:', n.erros);
  } finally { await n.fechar(); }
} else if (modo === 'pagina') {
  const pasta = html, K = Object.keys(NOMES), letra = "fontfile='C\\:/Windows/Fonts/segoeui.ttf':fontcolor=white:fontsize=22:box=1:boxcolor=0x101826cc:boxborderw=8", rotulo = (k, t, f) => `drawtext=${letra}:text='${NOMES[k]}  -  ${TEMPOS[t]} ${f}':x=(w-tw)/2:y=h-42`;
  for (const d of ['trechos', 'capturas']) fs.mkdirSync(path.join(pasta, d), { recursive: true });
  for (const t in TEMPOS) { for (const k of K) for (const f of [1, 2, 3]) { fs.copyFileSync(path.join(SAIDA, `cmp-${k}-${t}-${f}.mp4`), path.join(pasta, 'trechos', `${k}-${t}-${f}.mp4`)); fs.copyFileSync(path.join(SAIDA, `cmp-${k}-${t}-${f}.jpg`), path.join(pasta, 'capturas', `${k}-${t}-${f}.jpg`)); }
    const l = [1, 2, 3].flatMap(f => K.map(k => [k, f])); ff(...l.flatMap(([k, f]) => ['-i', path.join(SAIDA, `cmp-${k}-${t}-${f}.jpg`)]), '-filter_complex', l.map(([k, f], i) => `[${i}]scale=960:540,${rotulo(k, t, f)}[v${i}]`).join(';') + ';' + l.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=9:layout=${l.map((_, i) => `${i % 3 * 960}_${Math.floor(i / 3) * 540}`).join('|')}`, '-frames:v', '1', '-q:v', '3', path.join(pasta, `comparacao-${t}.jpg`)); }
  const l = Object.keys(TEMPOS).flatMap(t => [1, 2, 3].map(f => [t, f])), partes = l.map(([t, f]) => { const s = path.join(SAIDA, `lado-${t}-${f}.mp4`); ff(...K.flatMap(k => ['-i', path.join(SAIDA, `cmp-${k}-${t}-${f}.mp4`)]), '-filter_complex', K.map((k, i) => `[${i}]scale=960:540,${rotulo(k, t, f)}[v${i}]`).join(';') + ';[v0][v1][v2]hstack=inputs=3', '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', s); return s; });
  fs.writeFileSync(path.join(SAIDA, 'lado.txt'), partes.map(p => `file '${p.replaceAll('\\', '/')}'`).join('\n')); ff('-f', 'concat', '-safe', '0', '-i', path.join(SAIDA, 'lado.txt'), '-c', 'copy', '-movflags', '+faststart', path.join(pasta, 'comparacao.mp4'));
  fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'comparacao.html'), path.join(pasta, 'comparacao.html')); console.log(pasta);
} else throw new Error('modo: mundo, pura, visual, juncao ou pagina');
process.exit(0);
