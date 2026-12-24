// A geada das bordas da tela, tal como o jogo a desenha (criarTempo em src/jogo.js). Sai em gerado/ar/geada.gz (960 × 540, RGBA)
//   node godot/ferramentas/vez.mjs tela "node godot/ar/geada.mjs"
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { RAIZ, compacta } from '../ferramentas/comum.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez com vez.mjs tela'); process.exit(2); }
const e = await abrir(pathToFileURL(path.join(RAIZ, 'terraveu.html')).href + '?teste', { L: 640, A: 360 });
try { const achou = `[...document.querySelectorAll('#jogo ~ canvas')].find(c => c.width === 960 && c.height === 540)`; await e.espera(achou); const n = compacta('ar/geada.gz', new Uint8Array(Buffer.from(await e.js(`(async()=>{ const d=${achou}.getContext('2d').getImageData(0,0,960,540).data, r=new FileReader(); await new Promise(f=>{ r.onload=f; r.readAsDataURL(new Blob([d])); }); return r.result.split(',')[1]; })()`), 'base64'))); console.log('geada:', n, 'bytes'); } finally { await e.fechar(); }
process.exit(0);
