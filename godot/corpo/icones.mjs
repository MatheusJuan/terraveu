// Os ícones de todos os itens e os retratos do diário, tirados do próprio jogo aberto num Edge sem janela: parte é figura pintada, parte é canvas.
//   node godot/corpo/icones.mjs    sai em godot/gerado/icones.gz (PNGs em sequência) e icones.json ({ nome: [começo, tamanho] })
// Nomes: a chave do item ("pic_ferro"), "retrato/<criatura>" e "retrato/<criatura>?" (a sombra de quem ainda não foi visto).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { livre } from '../../laboratorio/magias/trava.mjs'; import { RAIZ, GERADO, compacta, gravar, emMB } from '../ferramentas/comum.mjs';
// O jogo pinta as texturas antes de ligar o WebGL. Sem WebGL ele para aí, com tudo o que icone() e retrato() usam, e a página fica leve.
const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), marca = 'const texturas = pintarTexturas();', cabeca = '<head>'; for (const m of [marca, cabeca]) if (html.split(m).length !== 2) throw new Error('mudou de lugar: ' + m);
const copia = path.join(GERADO, 'jogo-sem-webgl.html'); fs.writeFileSync(copia, html.replace(cabeca, () => cabeca + '<script>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}}</script>').replace(marca, () => marca + ' window.T = {}; window.OFI = { avalia: x => eval(x) }; texturas.then(() => { OFI.pronto = 1; });'));
// A mesma trava dos outros navegadores de teste, pedindo menos memória: 0,8 GB livres.
const ARQ = path.join(os.tmpdir(), 'terraveu-navegador.trava'), vivo = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
for (const ate = Date.now() + 12e5; ; await new Promise(f => setTimeout(f, 1500))) { if (Date.now() > ate) throw new Error('vinte minutos sem a vez do navegador'); try { const d = JSON.parse(fs.readFileSync(ARQ, 'utf8')); if (Date.now() - fs.statSync(ARQ).mtimeMs < 6e4 && vivo(d.pid)) continue; fs.unlinkSync(ARQ); } catch {} if (livre() < .8) continue; try { fs.writeFileSync(ARQ, JSON.stringify({ frente: 'godot-oficios', pid: process.pid, desde: new Date().toISOString() }), { flag: 'wx' }); break; } catch {} }
const bate = setInterval(() => { try { fs.utimesSync(ARQ, new Date(), new Date()); } catch {} }, 5000), solta = () => { clearInterval(bate); try { if (JSON.parse(fs.readFileSync(ARQ, 'utf8')).pid === process.pid) fs.unlinkSync(ARQ); } catch {} }; process.once('exit', solta);
const a = await abrir(pathToFileURL(copia).href + '?teste', { L: 640, A: 360 }); let tudo;
try {
  await a.espera('window.OFI&&OFI.pronto', 90);
  tudo = await a.js(`(async()=>{ const J=OFI.avalia; J('R = { pec: { add(){}, remove(){} }, ext: { add(){}, remove(){} }, m: { pec: {} } }'); const itens=J('itens'), MOB=J('MOB'), F=J('figurasImg'); await Promise.all(Object.values(F).map(i=>i.decode()));
    const png=async u=>{ const i=new Image; i.src=u; await i.decode(); const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); return [c.width,c.toDataURL('image/png').split(',')[1]]; }, r={};
    for(const k in itens) r[k]=await png(J('icone')(k)); for(const k in MOB) for(const o of [false,true]) r['retrato/'+k+(o?'?':'')]=await png(J('retrato')(k,o)); return r; })()`);
} finally { await a.fechar(); solta(); fs.unlinkSync(copia); }
const lista = {}, bytes = []; let n = 0; for (const [k, [, b]] of Object.entries(tudo)) { const u = Buffer.from(b, 'base64'); lista[k] = [n, u.length]; bytes.push(u); n += u.length; }
compacta('icones.gz', new Uint8Array(Buffer.concat(bytes))); gravar('icones.json', JSON.stringify({ total: n, lista }));
console.log(`ícones: ${Object.keys(tudo).length}, ${emMB(n)}, lados ${[...new Set(Object.values(tudo).map(v => v[0]))].join()}`); process.exit(0);
