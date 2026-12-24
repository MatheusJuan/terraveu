// As texturas do jogo, byte a byte, tiradas do próprio jogo aberto num Edge sem janela. Só ele tem o canvas que desenha plantas e folhas.
// Confere: as pintadas em código são refeitas no Node e têm de sair iguais.
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { jogo } from '../../laboratorio/fenix/nodo.mjs'; import { RAIZ, TS, compacta, gravar, emMB } from './comum.mjs';
const LER = nome => `(async()=>{const d=T.U.${nome}.value.image.data,b=new Blob([d]),r=new FileReader();await new Promise(f=>{r.onload=f;r.readAsDataURL(b)});return r.result.split(',')[1]})()`;
// As duas pinturas da lava são imagens, não bytes: passam por um canvas e saem viradas, porque o three as sobe de baixo para cima.
const LAVA = nome => `(()=>{const i=T.U.${nome}.value.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.translate(0,i.height);x.scale(1,-1);x.imageSmoothingEnabled=false;x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data;let s='';for(let k=0;k<d.length;k+=32768)s+=String.fromCharCode(...d.subarray(k,k+32768));return [i.width,i.height,btoa(s)]})()`;
const solta = await pegar('poc-godot-texturas'), a = await abrir(pathToFileURL(path.join(RAIZ, 'terraveu.html')).href + '?teste', { L: 640, A: 360 }), t = {}, lava = [];
try { await a.espera(`window.T&&T.U.uRuido.value&&T.U.uTex.value&&T.U.uLava.value&&T.U.uLava2.value`); for (const u of ['uTex', 'uNrm', 'uAlt', 'uRuido']) t[u] = new Uint8Array(Buffer.from(await a.js(LER(u)), 'base64')); for (const u of ['uLava', 'uLava2']) lava.push(await a.js(LAVA(u))); } finally { await a.fechar(); solta(); }
const T = await jogo(), N = T.Nucleo, P = T.avalia('P'), D = T.avalia('D'), pinta = T.avalia('pintarUma'), px = TS * TS, media = []; let iguais = 0; const diferentes = [];
if (N.TEX.length > 256) throw new Error(`${N.TEX.length} camadas: o número da textura vai num byte`);
N.TEX.forEach((nome, k) => {
  const cor = t.uTex.subarray(k * px * 4, (k + 1) * px * 4);
  if (D[nome]) { const m = [0, 0, 0]; let q = 0; for (let i = 0; i < px; i++) if (cor[i * 4 + 3] > 127) { q++; for (let e = 0; e < 3; e++) m[e] += cor[i * 4 + e]; } media[k] = m.map(v => (v / q / 255) ** 2); return; }
  const o = pinta(k); media[k] = o.media; const bate = Buffer.compare(o.cor, cor) === 0 && Buffer.compare(o.nrm, t.uNrm.subarray(k * px * 4, (k + 1) * px * 4)) === 0 && Buffer.compare(o.fundo, t.uAlt.subarray(k * px, (k + 1) * px)) === 0; bate ? iguais++ : diferentes.push(nome);
});
const peso = [['cor', t.uTex], ['nrm', t.uNrm], ['alt', t.uAlt], ['ruido', t.uRuido], ['lava', Buffer.concat(lava.map(l => Buffer.from(l[2], 'base64')))]].reduce((s, [n, d]) => s + compacta(`texturas/${n}.gz`, d), 0);
gravar('texturas/info.json', JSON.stringify({ lado: TS, nomes: N.TEX, desenhadas: N.TEX.filter(n => D[n]), media, magma: N.T.magma, barro: N.T.barro, agua: N.T.agua, lava: lava.map(l => l.slice(0, 2)) }));
console.log(`texturas: ${N.TEX.length} camadas, ${emMB(peso)}. Refeitas no Node e iguais ao jogo no Edge: ${iguais} de ${iguais + diferentes.length}` + (diferentes.length ? '; diferentes: ' + diferentes.join() : '') + `. Só do canvas: ${N.TEX.length - iguais - diferentes.length}`);
process.exit(0);
