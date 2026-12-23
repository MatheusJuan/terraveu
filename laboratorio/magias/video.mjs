// Vídeo e imagens de um feitiço, no jogo real, quadro a quadro: o relógio anda 1/30 s por quadro, então a velocidade é a de verdade. Sem som.
//   node laboratorio/magias/video.mjs <selo|feixe|chuva|portal|campo|coroa> <pasta> [qualidade] [trecho]
// Trechos: 1 dia, volta completa · 2 noite, bem lento · 3 primeira pessoa · 4 terceira pessoa · 5 de frente · 6 caverna. Cada um deixa imagens nos instantes que importam.
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { cena } from './cena.mjs'; import { contas } from './contas.mjs';
const [, , tipo, pasta, qual = 'media', so] = process.argv, MINIMO = 1.2, FOLGA = 2.5, livre = () => os.freemem() / 2 ** 30; // GB: para abaixo de um, só começa acima do outro
// Sem trecho pedido: um navegador para cada lugar, porque a placa integrada divide a memória do computador, e no fim junta tudo num arquivo.
if (!so) {
  const V = path.join(pasta, 'videos'), partes = ['1', '2,3,4', '5', '6']; for (const p of partes) for (let vez = 1; ; vez++) {
    for (const t = Date.now(); livre() < FOLGA && Date.now() - t < 6e5;) await new Promise(f => setTimeout(f, 4000)); try { execFileSync(process.execPath, [fileURLToPath(import.meta.url), tipo, pasta, qual, p], { stdio: ['ignore', 'inherit', 'ignore'], windowsHide: true }); break; } catch (e) { console.log(tipo, p, 'parou na vez', vez); if (vez > 5) throw e; await new Promise(f => setTimeout(f, 15000)); } }
  const arq = partes.map(p => path.join(V, `${tipo}-${p.replaceAll(',', '')}.mp4`)), lista = path.join(V, tipo + '.txt'); fs.writeFileSync(lista, arq.map(a => `file '${a.replaceAll('\\', '/')}'`).join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(V, tipo + '.mp4')], { stdio: 'inherit', windowsHide: true }); for (const a of [...arq, lista]) fs.unlinkSync(a); console.log(tipo, 'pronto'); process.exit(0);
}
const FPS = 30, M = contas(), D = M.MG_nova(tipo, [0, 0, 0], { dir: [0, 0, -1] }), aviso = M.MG_aviso(D), dura = tipo === 'coroa' ? 5 : D.fases.reduce((s, q) => s + q[1], 0);
// Instantes das imagens, em segundos da magia: aviso pela metade, travada, e logo depois do golpe.
const FOTOS = { selo: [1.1, 1.8, 2.0], feixe: [1.2, 2.1, 2.55], chuva: [1.6, 2.5, 3.1], portal: [.9, 1.75, 2.15], campo: [1.6, 4.2, 6.05], coroa: [.6, 2, 5.3] }[tipo], AFASTA = { selo: 10, feixe: 14, chuva: 17, portal: 7.5, campo: 15, coroa: 7.5 }[tipo], ALTO = { selo: 4.6, feixe: 5, chuva: 8, portal: 2.4, campo: 7.5, coroa: 2.8 }[tipo], MIRA = { selo: 1, feixe: 1.4, chuva: 5, portal: 1.6, campo: 1, coroa: 1.7 }[tipo], LONGE = { selo: 7, feixe: 9, chuva: 8, portal: 6, campo: 9.5, coroa: 6 }[tipo];
const orbita = (de, volta) => `Q.orbita(${de}+${volta}*k,${AFASTA},${ALTO},${MIRA});`, NA_VISTA = v => `Q.camera(null); T.J.vista=${v}; Q.posta(${LONGE},.35); ${v === 2 ? 'T.J.j.yaw+=Math.PI;' : tipo === 'chuva' ? 'T.J.j.pit=.16;' : ''}`;
const TRECHOS = [
  { n: 1, nome: 'dia', lugar: 'campina', t: .2, vel: 1, cada: orbita(.5, 1.5) }, { n: 2, nome: 'noite-lenta', lugar: 'campina', pedra: 1, t: .72, vel: .4, cada: orbita(3.6, -1.7) },
  { n: 3, nome: 'primeira-pessoa', lugar: 'campina', pedra: 1, t: .72, vel: 1, antes: NA_VISTA(0) }, { n: 4, nome: 'terceira-pessoa', lugar: 'campina', pedra: 1, t: .72, vel: 1, antes: NA_VISTA(1) }, { n: 5, nome: 'de-frente', lugar: 'campina', pedra: 1, t: .47, vel: 1, antes: NA_VISTA(2) },
  { n: 6, nome: 'caverna', lugar: 'caverna', t: .2, vel: 1, cada: orbita(1.2, .9) },
].filter(l => !so || so.split(',').includes(String(l.n)));
const n = await cena({ qual, dist: 5 }), saida = path.join(pasta, 'videos', tipo + (so ? '-' + so.replaceAll(',', '') : '') + '.mp4'); fs.mkdirSync(path.dirname(saida), { recursive: true }); fs.mkdirSync(path.join(pasta, 'imagens'), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
try {
  await n.mundo(); await n.js('Q.hud(0); 0'); let onde = '';
  for (const l of TRECHOS) {
    if (onde !== l.lugar + l.t) { await n.js('Q.inteiro=true; Q.camera(null); 0'); await n.lugar(l.lugar, l.t); if (l.pedra) await n.js('Q.pedra()'); onde = l.lugar + l.t; } await n.js(`{ const k=0; ${l.cada || ''} } ${l.antes || ''} T.J.j.inv[0]=Q.N.novo('multi'); T.J.j.sel=0; for(let i=0;i<40;i++) T.quadro(1); T.R.exp=T.R.expAlvo; window.M_=Q.lanca('${tipo}'); 0`);
    const total = Math.ceil((dura + (tipo === 'coroa' ? 1.2 : -.1)) / l.vel * FPS); let f = 0;
    for (let i = 0; i < total; i++) {
      if (i % 15 === 0 && livre() < MINIMO) throw new Error('memória livre abaixo de ' + MINIMO + ' GB: parei');
      const t = await n.js(`(()=>{ const k=${i / total}, t=T.J.t; ${l.cada || ''} if(${tipo === 'coroa'}&&M_.idade>${dura}) T.MG_encerra(M_); T.J.mobs=T.J.mobs.filter(o=>o.invocada||o.de); T.J.j.vida=20; T.J.dif=${tipo === 'portal' ? 1 : 0}; T.quadro(1,${l.vel / FPS}); T.J.t=t; return M_.idade; })()`), im = await n.imagem(92); if (!ff.stdin.write(im)) await new Promise(f => ff.stdin.once('drain', f));
      while (f < FOTOS.length && t >= FOTOS[f]) fs.writeFileSync(path.join(pasta, 'imagens', `${tipo}-${l.nome}-${++f}.jpg`), im);
    }
    await n.js('T.MG.ativas.length=0; T.J.mobs.length=0; 0');
  }
  ff.stdin.end(); await new Promise(f => ff.on('close', f)); console.log(saida, n.erros.length ? 'erros: ' + n.erros.join(' | ') : 'sem erro');
} finally { await n.fechar(); }
process.exit(0);
