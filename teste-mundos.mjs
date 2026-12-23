// Mundos de versões publicadas abrem na build integrada: nada do que foi construído ou guardado muda, e regravar não perde nada.
//   node teste-mundos.mjs <html da versão antiga> [mais html...]   por exemplo: git show 8bbc3c2:terraveu.html > v149.html
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module'; import { abrir } from './laboratorio/robos/edge.mjs';
// NOVO=<html> abre os mundos em outra versão, para saber de quem é uma diferença. O relevo só é comparado desde a 1.49: antes dela as árvores eram outras em todos os mundos.
const novo = process.env.NOVO || path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-mundos-')), 'jogo.html'); if (!process.env.NOVO) createRequire(import.meta.url)('./laboratorio/robos/conferir.cjs').montar(novo);
const cena = async html => { const n = await abrir(html, { largura: 480, altura: 270, porta: +process.env.PORTA || 9598 }); await n.espera(`window.T?.criarMundo && document.body.classList.contains('ok')`, 90); await n.js(`T.OP.qual='baixa'; T.R.qualidade('baixa'); T.R.ajustar=()=>{}; T.aplicarOpcoes(); 1`); return n; };
const falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, ok ? '' : JSON.stringify(info).slice(0, 700)); if (!ok) falhas.push(nome); };
const pronto = `(async()=>{ for(let i=0;i<2400&&!T.J.pronto;i++){ T.quadro(1); await new Promise(f=>setTimeout(f,8)); } return T.J.pronto; })()`;
// O que o jogador reconheceria como dele: blocos em volta, mochila, baú, horta, muda, bicho manso e posição. Por nome, porque é assim que se lê o mundo.
const RETRATO = `(()=>{ const {J}=T, N=T.Nucleo, X=Math.floor(J.j.p[0])>>4, Z=Math.floor(J.j.p[2])>>4, k=[]; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const c=J.m.chunk(X+a,Z+b); let h=2166136261; for(let y=0;y<96;y++) for(let i=0;i<256;i++){ const n=N.blocos[c.b[i|y<<8]].k; for(let q=0;q<n.length;q++) h=Math.imul(h^n.charCodeAt(q),16777619); } k.push(h>>>0); } const feito=[...J.ed].flatMap(([c,m])=>[...m].map(([p,id])=>c+':'+p+'='+N.blocos[id].k)).sort(); return JSON.stringify({ chunks:k, feito, inv:J.j.inv, cont:[...J.cont], cresce:[...J.cresce].map(([k])=>k).sort(), solo:[...J.solo].map(([k])=>k).sort(), nivel:J.j.nivel, dia:J.dia, pos:J.j.p.map(v=>Math.round(v)), mansos:[...J.rebanho.map(m=>m.t),...J.mobs.filter(m=>m.manso).map(m=>m.t)].sort() }); })()`;
for (const html of process.argv.slice(2)) {
  const nome = path.basename(html, '.html'); let dados, antes, id;
  const v = await cena(html); try {
    id = await v.js(`(async()=>{ T.criarMundo('Antigo','2024',1,0); T.J.semTrava=true; await ${pronto}; const {J}=T,N=T.Nucleo,B=N.B,[x,y,z]=J.j.p.map(Math.floor),P=T.por; J.t=.2; for(let a=0;a<4;a++) for(let h=0;h<3;h++){ P(x+3+a,y+h,z+3,B.tabua); P(x+3,y+h,z+3+a,B.tijolo); } P(x+4,y,z+4,B.bau); J.cont.set([x+4,y,z+4].join(),{t:'bau',slots:Array(24).fill(null).map((_,i)=>i<3?N.novo(['ferro','prisma','pao'][i],5+i):null)}); P(x+2,y,z,B.fornalha); P(x-2,y-1,z,B.terra); P(x-2,y,z,B.muda_fruta); J.cresce.set([x-2,y,z].join(),200); J.j.inv[3]=N.novo('pic_ferro'); J.j.inv[4]=N.novo('tabua',33); /* a multiferramenta fica: sem ela, o jogo devolve outra ao abrir */ J.j.nivel=4; J.dia=3; const m=T.criarMob('bolim',[x+.5,y+.1,z-1.5]); m.manso=true; for(const o of [...J.mobs]) if(!o.manso) J.mobs.splice(J.mobs.indexOf(o),1); T.salvar(); return J.id; })()`);
    antes = JSON.parse(await v.js(RETRATO)); if (await v.js(`T.Nucleo.B.arv_lumeira === undefined`)) delete antes.chunks; dados = await v.js(`Object.entries(localStorage).filter(([k])=>k.startsWith('terraveu-teste:'))`);
  } finally { await v.fechar(); }
  const n = await cena(novo); try {
    const abre = `(async()=>{ if(T.J.id) T.menuInicial(); T.J.id=null; T.carregar('${id}'); T.J.semTrava=true; return ${pronto}; })()`;
    await n.js(`(()=>{ for(const [k,v] of ${JSON.stringify(dados)}) localStorage.setItem(k,v); return 1; })()`); confere(`${nome}: abre`, await n.js(abre));
    const agora = JSON.parse(await n.js(RETRATO)); for (const k in antes) confere(`${nome}: ${k} igual`, JSON.stringify(antes[k]) === JSON.stringify(agora[k]), { antes: antes[k], agora: agora[k] });
    const gen = JSON.parse(dados.find(([k]) => k === `terraveu-teste:m:${id}`)[1]).gen || 1; confere(`${nome}: o relevo continua o da geração ${gen}`, await n.js('T.J.gen') === gen);
    await n.js('T.salvar(); 1'); await n.js(abre); const outra = JSON.parse(await n.js(RETRATO)); console.log('       relevo em volta:', agora.chunks.join(' ')); for (const k of ['feito', 'inv', 'cont', 'mansos', 'pos']) confere(`${nome}: ${k} igual depois de regravar`, JSON.stringify(antes[k]) === JSON.stringify(outra[k]), { antes: antes[k], outra: outra[k] });
    confere(`${nome}: sem erro na página`, !n.erros.length, n.erros.slice(0, 3));
  } finally { await n.fechar(); }
}
console.log(falhas.length ? falhas.length + ' falha(s)' : 'tudo certo'); process.exitCode = falhas.length ? 1 : 0;
