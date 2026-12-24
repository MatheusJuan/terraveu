// Os ícones de todos os itens e os retratos do diário, tirados do próprio jogo aberto num Edge sem janela: parte é figura pintada, parte é canvas.
//   node godot/corpo/icones.mjs    sai em godot/gerado/icones.gz (PNGs em sequência) e icones.json ({ nome: [começo, tamanho] })
// Nomes: a chave do item ("pic_ferro"), "retrato/<criatura>" e "retrato/<criatura>?" (a sombra de quem ainda não foi visto).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { RAIZ, GERADO, compacta, gravar, emMB } from '../ferramentas/comum.mjs';
const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), marca = 'if (TESTE) window.T = {'; if (html.split(marca).length !== 2) throw new Error('window.T mudou de lugar');
const copia = path.join(GERADO, 'jogo-aberto.html'); fs.writeFileSync(copia, html.replace(marca, marca + ' avalia: x => eval(x),')); // o jogo montado, com uma porta para chamar icone() e retrato()
const solta = await pegar('godot-oficios'), a = await abrir(pathToFileURL(copia).href + '?teste', { L: 640, A: 360 }); let tudo;
try {
  await a.espera('window.T&&T.avalia&&T.U.uRuido.value&&T.U.uTex.value');
  tudo = await a.js(`(async()=>{ const J=T.avalia, itens=J('itens'), MOB=J('MOB'), F=J('figurasImg'); await Promise.all(Object.values(F).map(i=>i.decode()));
    const png=async u=>{ const i=new Image; i.src=u; await i.decode(); const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); return [c.width,c.toDataURL('image/png').split(',')[1]]; }, r={};
    for(const k in itens) r[k]=await png(J('icone')(k)); for(const k in MOB) for(const o of [false,true]) r['retrato/'+k+(o?'?':'')]=await png(J('retrato')(k,o)); return r; })()`);
  if (a.erros.length) throw new Error(a.erros.join('\n'));
} finally { await a.fechar(); solta(); fs.unlinkSync(copia); }
const lista = {}, bytes = []; let n = 0; for (const [k, [, b]] of Object.entries(tudo)) { const u = Buffer.from(b, 'base64'); lista[k] = [n, u.length]; bytes.push(u); n += u.length; }
compacta('icones.gz', new Uint8Array(Buffer.concat(bytes))); gravar('icones.json', JSON.stringify({ total: n, lista }));
console.log(`ícones: ${Object.keys(tudo).length}, ${emMB(n)}, lados ${[...new Set(Object.values(tudo).map(v => v[0]))].join()}`); process.exit(0);
