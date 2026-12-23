// Testes no jogo real. Cada parte roda sozinha: node objetos/teste-objetos.mjs <direcao|bau|fornalha|save|colisao>
// 'save' precisa do HTML da 1.43.0: ANTES=caminho.html node objetos/teste-objetos.mjs save
import path from 'node:path'; import { abrir, PRACA, FOTO, grava, AQUI, ANTES } from './navegador.mjs';
const parte = process.argv[2], falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, ok ? '' : JSON.stringify(info)); if (!ok) falhas.push(nome); };
const n = await abrir({ largura: 900, altura: 560, rapido: parte !== 'geral' });
// Ajudas dentro da página. mira(d) olha para CAMA[d]; coloca pelo mesmo caminho do clique direito.
const AJUDA = `Object.assign(window,{ N:T.Nucleo, B:T.Nucleo.B, bl:T.Nucleo.blocos, CM:T.Nucleo.CAMA, nomeEm:(x,y,z)=>T.Nucleo.blocos[T.J.m.get(x,y,z)].k, ch:(x,y,z)=>x+','+y+','+z,
  olhar(x,y,z,d,dist=2){ const {J}=T,[a,b]=CM[d]; J.j.p=[x+.5-a*dist,y,z+.5-b*dist]; J.j.v=[0,0,0]; J.j.yaw=Math.atan2(-a,-b); J.j.pit=-.4; J.estado='jogo'; J.usou=0; J.j.agacha=false; },
  colocar(k,x,y,z,d){ const {J}=T; olhar(x,y,z,d); J.j.inv.fill(null); J.j.inv[0]=N.novo(k,3); J.j.sel=0; J.alvo={x,y:y-1,z,id:J.m.get(x,y-1,z),n:[0,1,0],t:2}; T.usar(); J.usou=0; return nomeEm(x,y,z); },
  usarEm(x,y,z,d){ const {J}=T; olhar(x,y,z,d); J.j.inv.fill(null); J.alvo={x,y,z,id:J.m.get(x,y,z),n:[0,1,0],t:2}; T.usar(); J.usou=0; }, limpar(x,y,z){ T.por(x,y,z,0); T.J.cont.delete(ch(x,y,z)); T.J.solto.length=0; } }); 0`;
const KS = ['bancada', 'fornalha', 'bau', 'lanterna_abobora'], frenteDe = d => d ^ 1, nome = (k, d, f = '') => k + (d === 2 ? '' : '_d' + d) + f;
const abreTudo = async v => { await n.ir(v); const o = await n.js(PRACA); await n.js(AJUDA); return o; };
const recarrega = async v => { const id = await n.js(`(()=>{ T.J.estado='jogo'; if(!T.salvar()) throw new Error('não salvou'); return T.J.id; })()`); await n.ir(v); await n.js(AJUDA); await n.js(`(async()=>{ T.carregar('${id}'); T.J.semTrava=true; await espera(); T.quadro(5); })()`); };

const PARTES = {
  async direcao() {
    const [X, Y, Z] = await abreTudo('depois'), pos = (i, d) => [X - 6 + i * 4, Y, Z - 6 + d * 4];
    for (const [i, k] of KS.entries()) for (let d = 0; d < 4; d++) { const r = await n.js(`colocar('${k}',${pos(i, d)},${d})`); confere(`${k} colocado olhando para ${d}: frente para quem coloca`, r === nome(k, frenteDe(d)), r); }
    await n.js(`T.J.j.inv.fill(null); T.J.j.p=[${X + .5},${Y + 6},${Z + 9}]; T.quadro(20); 0`);
    grava(path.join(AQUI, 'capturas', 'direcoes.png'), await n.js(`T.OP.fov=60;` + FOTO([X + .5, Y + 9, Z + 13], [X + .5, Y - .6, Z + .5])));
    await recarrega('depois');
    for (const [i, k] of KS.entries()) for (let d = 0; d < 4; d++) { const p = pos(i, d), r = await n.js(`nomeEm(${p})`); confere(`${k} direção ${frenteDe(d)} depois de salvar e recarregar`, r === nome(k, frenteDe(d)), r); }
    // Quebrar com a ferramenta certa devolve o item original, um só.
    for (const [i, k] of KS.entries()) for (let d = 0; d < 4; d++) { const r = await n.js(`(()=>{ const {J}=T; J.criativo=false; J.solto.length=0; J.j.inv.fill(null); J.j.inv[0]=N.novo('${k === 'fornalha' ? 'pic' : 'mac'}_ferro'); J.j.sel=0; T.quebrar(${pos(i, d)}); return [J.m.get(${pos(i, d)}),J.solto.map(s=>s.s.k+':'+s.s.n).join()]; })()`); confere(`quebrar ${nome(k, frenteDe(d))} devolve ${k}`, r[0] === 0 && r[1] === k + ':1', r); }
    // O construtor copia o item original ao mirar numa variante; as variantes não viram item.
    confere('nenhuma direção vira item', await n.js(`Object.keys(N.itens).filter(k=>/_d[0-3]/.test(k)).length===0`));
    const rec = await n.js(`['bancada','fornalha','bau','lanterna_abobora'].map(k=>{ const r=N.receitas.filter(r=>r.k===k); return k+':'+r.map(r=>JSON.stringify(r.usa)+r.em+r.n).join('|'); })`);
    confere('receitas iguais às da 1.43.0', rec.join(';') === 'bancada:{"tabua":4}mao1;fornalha:{"pedra":8}bancada1;bau:{"tabua":8}bancada1;lanterna_abobora:{"abobora":1,"lanterna":1}bancada1', rec);
    // Tocha de parede e cerca seguem encostando nos blocos que eram cubo.
    const enc = await n.js(`(()=>{ const {J}=T,x=${X},y=${Y},z=${Z},o={}; for(const k of ['bancada','fornalha','lanterna_abobora']){ limpar(x,y,z); limpar(x+1,y,z); T.por(x,y,z,B[k]); J.estado='jogo'; J.usou=0; J.j.p=[x+3.5,y,z+.5]; J.j.inv.fill(null); J.j.inv[0]=N.novo('lanterna',2); J.j.sel=0; J.alvo={x,y,z,id:B[k],n:[1,0,0],t:2}; J.j.agacha=true; T.usar(); J.j.agacha=false; o[k]=nomeEm(x+1,y,z); limpar(x+1,y,z); T.por(x+1,y,z,B.cerca0); o[k]+=' '+nomeEm(x+1,y,z); limpar(x+1,y,z); } return o; })()`);
    confere('tocha de parede e cerca encostam como antes', Object.values(enc).every(v => v === 'tocha_w1 cerca2'), enc);
  },

  async bau() {
    const [X, Y, Z] = await abreTudo('depois'), p = [X, Y, Z];
    for (let f = 0; f < 4; f++) {
      await n.js(`limpar(${p}); colocar('bau',${p},${f ^ 1}); (()=>{ const c=T.J.cont.get(ch(${p})); c.slots[0]=N.novo('ferro',7); c.slots[23]=N.novo('tabua',5); T.J.solto.length=0; })()`);
      const eixos = [], conteudo = await n.js(`JSON.stringify(T.J.cont.get(ch(${p})))`);
      for (let l = 0; l < 4; l++) {
        const r = await n.js(`(()=>{ const {J}=T,b=()=>J.bau; usarEm(${p},${l}); if(!b()) return null; const yaw=b().yaw, meio=nomeEm(${p}); T.quadro(40); const tela=J.tela?.t, slots=J.cont.get(J.tela?.k)?.slots.length; T.fecharTela(); const fechando=!!J.bau; T.quadro(40);
          return { eixo:[-Math.sin(yaw),-Math.cos(yaw)].map(v=>Math.round(v)), meio, tela, slots, fechando, fim:nomeEm(${p}), solto:!J.bau }; })()`);
        eixos.push(r?.eixo.join()); confere(`baú ${f} aberto pelo lado ${l}: abre, mostra os itens e fecha`, r && r.tela === 'bau' && r.slots === 24 && r.meio === nome('bau', f, '_ab') && r.fechando && r.solto && r.fim === nome('bau', f), r);
      }
      const costas = await n.js(`CM[${f}].map(v=>-v||0).join()`);
      confere(`baú ${f}: dobradiça sempre na traseira`, eixos.every(e => e.replace(/-0/g, '0') === costas), [eixos, costas]);
      confere(`baú ${f}: itens intactos depois de abrir quatro vezes`, conteudo === await n.js(`JSON.stringify(T.J.cont.get(ch(${p})))`));
      await n.js(`T.J.criativo=false; T.J.solto.length=0; T.quebrar(${p}); 0`); const q = await n.js(`[T.J.solto.map(s=>s.s.k+':'+s.s.n).sort().join(),T.J.cont.has(ch(${p})),T.J.m.get(${p})]`);
      confere(`quebrar o baú ${f} solta tudo uma vez`, q[0] === 'bau:1,ferro:7,tabua:5' && !q[1] && q[2] === 0, q);
    }
    // Salvar com a tampa aberta grava o baú fechado, e o conteúdo volta igual.
    await n.js(`limpar(${p}); colocar('bau',${p},1); T.J.cont.get(ch(${p})).slots[3]=N.novo('ferro',9); usarEm(${p},1); T.quadro(40); 0`); confere('tela aberta antes de salvar', await n.js(`T.J.tela?.t==='bau'`));
    await n.js(`T.J.criativo=true; 0`); await recarrega('depois'); const s = await n.js(`[nomeEm(${p}),T.J.cont.get(ch(${p})).slots[3]]`); confere('salvo com a tampa aberta, volta fechado e com os itens', s[0] === 'bau_d0' && s[1]?.k === 'ferro' && s[1].n === 9, s);
    // Reabrir enquanto fecha, quebrar aberto, parede atrás e bloco em cima.
    const re = await n.js(`(()=>{ usarEm(${p},1); T.quadro(40); T.fecharTela(); T.quadro(3); const t=T.J.bau.t; usarEm(${p},1); T.quadro(40); const o=[t,T.J.tela?.t,nomeEm(${p})]; T.fecharTela(); T.quadro(40); return [...o,nomeEm(${p})]; })()`); confere('reabre no meio do fechamento', re[0] < 1 && re[1] === 'bau' && re[2] === 'bau_d0_ab' && re[3] === 'bau_d0', re);
    const qa = await n.js(`(()=>{ const {J}=T; J.criativo=false; usarEm(${p},1); T.quadro(5); J.solto.length=0; T.quebrar(${p}); T.quadro(5); return [J.solto.map(s=>s.s.k+':'+s.s.n).sort().join(),nomeEm(${p}),!!J.bau]; })()`); confere('quebrar com a tampa abrindo solta tudo e some', qa[0] === 'bau:1,ferro:9' && qa[1] === 'ar' && !qa[2], qa);
    await n.js(`T.J.criativo=true; limpar(${p}); colocar('bau',${p},3); for(let a=-1;a<=1;a++) for(let h=0;h<2;h++) T.por(${X}+a,${Y}+h,${Z}-1,B.tijolo); 0`);
    const tampa = async (arq, olho) => { await n.js(`usarEm(${p},3); T.quadro(2); if(T.J.bau){ T.J.bau.t=1; T.J.bau.abriu=true; } 0`); grava(path.join(AQUI, 'capturas', arq), await n.js(FOTO(olho, [X + .5, Y + .7, Z + .4]))); await n.js(`T.J.bau.alvo=0; T.J.bau.t=0; T.quadro(2); 0`); };
    await tampa('parede-atras.png', [X + 2.4, Y + 1.6, Z + 2.2]); await n.js(`T.por(${X},${Y + 1},${Z},B.tabua); 0`); await tampa('bloco-em-cima.png', [X + 1.9, Y + 1.1, Z + 2.6]);
    // Baú grande continua como era, inclusive a metade solta.
    const g = await n.js(`(()=>{ const {J}=T,x=${X}+4,y=${Y},z=${Z}; J.criativo=true; colocar('bau_grande',x,y,z,3); const a=[]; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const k=nomeEm(x+i,y,z+j); if(/^bau_g/.test(k)) a.push(k); } usarEm(x,y,z,3); T.quadro(40); const t=J.tela?.t, s=J.cont.get(J.tela?.k)?.slots.length; T.fecharTela(); T.quadro(40); return [a.sort().join(),t,s,nomeEm(x,y,z)]; })()`); confere('baú grande abre e fecha', /^bau_gc(\d),bau_gp\1$/.test(g[0]) && g[1] === 'bau' && g[2] === 48 && /^bau_gp/.test(g[3]), g);
    // Baú perto conta para fabricar, em qualquer direção.
    const perto = await n.js(`(()=>{ const {J}=T; J.criativo=false; J.cont.clear(); const o=[]; for(let f=0;f<4;f++){ limpar(${p}); T.por(${X},${Y + 1},${Z},0); colocar('bau',${p},f); J.cont.get(ch(${p})).slots[0]=N.novo('tabua',8); J.j.inv.fill(null); T.abrirTela('bancada'); const r=[...document.querySelectorAll('.rec')].find(e=>N.receitas[e.dataset.r].k==='bau')||document.querySelector('.rec'); o.push(/1 baú/.test(document.querySelector('.estoque')?.textContent||'')); T.fecharTela(); } return o; })()`); confere('fabricar enxerga o baú nas quatro direções', perto.every(Boolean), perto);
    // Cápsula: o primeiro baú do jogo nasce de frente para a porta.
    const cap = await n.js(`(async()=>{ T.criarMundo('Cápsula','77',1,0,true); const {J}=T; J.semTrava=true; for(let i=0;i<1500&&!(J.pronto&&J.j.capsula);i++){ T.quadro(1); await new Promise(f=>setTimeout(f,8)); } const c=J.j.capsula,o=[]; for(let i=0;i<4;i++){ const k=nomeEm(c[0]+CM[i][0],c[1],c[2]+CM[i][1]); if(/^bau/.test(k)) o.push(k,i); } return o; })()`); confere('baú da cápsula olha para dentro', cap.length === 2 && cap[0] === nome('bau', cap[1] ^ 1), cap);
  },

  async fornalha() {
    const [X, Y, Z] = await abreTudo('depois'), p = [X, Y, Z];
    for (let f = 0; f < 4; f++) {
      const r = await n.js(`(()=>{ const {J}=T,o={}; J.criativo=false; limpar(${p}); o.posta=colocar('fornalha',${p},${f ^ 1}); usarEm(${p},${f ^ 1}); o.tela=J.tela?.t; T.fecharTela(); J.estado='jogo'; const c=J.cont.get(ch(${p})); c.slots[0]=N.novo('ferro_bruto',3); c.slots[1]=N.novo('carvao',1);
        o.ids=new Set(); o.fumaca=0; let luz=0; J.j.p=[${X}+4.5,${Y},${Z}+.5]; J.j.vida=20; for(let i=0;i<30*70;i++){ if(i%15===0) J.part.length=0; T.simular(1,1/30); o.ids.add(nomeEm(${p})); o.fumaca+=J.part.filter(q=>Math.abs(q.p[0]-${X}-.5)<.3&&Math.abs(q.p[2]-${Z}-.5)<.3&&q.p[1]>${Y}+1&&q.v[1]===1).length?1:0; if(/_on$/.test(nomeEm(${p}))) luz=Math.max(luz,J.m.luz(${X},${Y}+1,${Z},1)); }
        o.ids=[...o.ids]; o.luz=luz; o.saida=c.slots[2]; o.sobra=c.slots[0]; o.fim=nomeEm(${p}); o.mesmo=J.cont.get(ch(${p}))===c; c.slots[0]=N.novo('ferro_bruto',5); c.slots[1]=N.novo('carvao',2); T.simular(60,1/30); o.religa=nomeEm(${p}); J.solto.length=0; J.j.inv.fill(null); J.j.inv[0]=N.novo('pic_ferro'); J.j.sel=0; T.quebrar(${p}); o.solto=J.solto.map(s=>s.s.k+':'+s.s.n).sort().join(); return o; })()`);
      confere(`fornalha ${f}: funde os 3, acende e apaga na mesma direção`, r.posta === nome('fornalha', f) && r.tela === 'forno' && r.ids.sort().join() === [nome('fornalha', f), nome('fornalha', f, '_on')].sort().join() && r.fim === nome('fornalha', f) && r.saida?.k === 'ferro' && r.saida.n === 3 && !r.sobra && r.mesmo, r);
      confere(`fornalha ${f}: fumaça sai da chaminé e a luz é 12 ao lado`, r.fumaca > 40 && r.luz === 12, [r.fumaca, r.luz]);
      confere(`fornalha ${f}: ligada, quebrar devolve uma fornalha e o conteúdo`, r.religa === nome('fornalha', f, '_on') && /(^|,)fornalha:1(,|$)/.test(r.solto) && /ferro_bruto:5/.test(r.solto) && /ferro:3/.test(r.solto), r);
    }
    // Salva ligada, recarrega e continua de onde parou.
    await n.js(`T.J.criativo=true; limpar(${p}); colocar('fornalha',${p},0); usarEm(${p},0); T.fecharTela(); T.J.estado='jogo'; (()=>{ const c=T.J.cont.get(ch(${p})); c.slots[0]=N.novo('ferro_bruto',9); c.slots[1]=N.novo('carvao',4); T.simular(120,1/30); })()`);
    const a = await n.js(`[nomeEm(${p}),JSON.stringify(T.J.cont.get(ch(${p})))]`); await recarrega('depois'); const b = await n.js(`(()=>{ const o=[nomeEm(${p}),JSON.stringify(T.J.cont.get(ch(${p})))]; T.J.estado='jogo'; T.simular(30*12,1/30); return [...o,T.J.cont.get(ch(${p})).slots[2]?.n||0,nomeEm(${p})]; })()`);
    confere('fornalha ligada sobrevive a salvar e recarregar', a[0] === 'fornalha_d1_on' && b[0] === a[0] && b[2] >= 1 && b[3] === a[0], [a, b]);
    const ref = await n.js(`(()=>{ const {J}=T; limpar(${p}); T.por(${p},B.refinador); usarEm(${p},0); T.fecharTela(); J.estado='jogo'; const c=J.cont.get(ch(${p})); c.slots[0]=N.novo('ferro_bruto',1); c.slots[1]=N.novo('carvao',1); T.simular(30*3,1/30); const on=nomeEm(${p}); T.simular(30*80,1/30); return [c.mk2,on,nomeEm(${p}),c.slots[2]?.k]; })()`); confere('refinador segue funcionando', ref[0] && ref[1] === 'refinador_on' && ref[2] === 'refinador' && ref[3] === 'ferro', ref);
  },

  async save() {
    if (!ANTES) throw new Error('defina ANTES com o HTML da 1.43.0');
    const [X, Y, Z] = await abreTudo('antes');
    // Mundo da 1.43.0 com tudo que precisa sobreviver. O baú da ruína é gerado e nunca foi aberto.
    const feito = await n.js(`(()=>{ const {J}=T,x=${X},y=${Y},z=${Z},poe=(a,b,k)=>T.por(x+a,y,z+b,B[k]);
      poe(0,0,'bancada'); poe(2,0,'fornalha'); poe(4,0,'fornalha'); poe(0,3,'bau'); poe(2,3,'lanterna_abobora'); poe(4,3,'refinador'); poe(-3,0,'bau_gp2'); poe(-3,1,'bau_gc2');
      J.cont.set(ch(x,y,z+3),{t:'bau',slots:Array.from({length:24},(_,i)=>i%5?null:N.novo('tabua',i+1))}); J.cont.set(ch(x-3,y,z),{t:'bau',slots:Array.from({length:48},(_,i)=>i===47?N.novo('ferro',3):null)});
      J.cont.set(ch(x+4,y,z),{t:'forno',slots:[N.novo('ferro_bruto',20),N.novo('carvao',9),null],fogo:0,total:0,prog:0,xp:0}); J.cont.set(ch(x+2,y,z),{t:'forno',slots:[N.novo('areia',4),null,N.novo('vidro',2)],fogo:0,total:0,prog:0,xp:0});
      J.cont.set(ch(x+4,y,z+3),{t:'forno',mk2:true,slots:[N.novo('cobre_bruto',5),null,null,null,null],fogo:0,total:0,prog:0,prog2:0,xp:0}); J.estado='jogo'; T.simular(300,1/30);
      // baú de mina já aberto, num bloco que não está nas edições
      J.cont.set(ch(x,12,z),{t:'bau',slots:Array.from({length:24},(_,i)=>i?null:N.novo('prisma',2))});
      return { blocos:[...J.ed.values()].reduce((s,m)=>s+m.size,0), cont:JSON.stringify([...J.cont]), on:nomeEm(x+4,y,z), dia:J.dia, inv:JSON.stringify(J.j.inv) }; })()`);
    confere('1.43.0: fornalha ligada antes de salvar', feito.on === 'fornalha_on', feito.on);
    const foto = `(()=>{ const {J}=T,o=[]; for(let a=-6;a<=6;a++) for(let b=-6;b<=6;b++) for(let h=-1;h<=2;h++) o.push(J.m.get(${X}+a,${Y}+h,${Z}+b)); return o.join(); })()`, antes = await n.js(foto), cont = feito.cont;
    const luz = `(()=>{ const o=[]; for(let a=-9;a<=9;a++) for(let b=-9;b<=9;b++) for(let h=-3;h<=4;h++) for(let k=0;k<3;k++) o.push(T.J.m.luz(${X}+a,${Y}+h,${Z}+b,k)); return o.join(); })()`, luzAntes = await n.js(luz);
    // O arquivo do save, byte a byte, é o que a 1.43.0 gravou.
    await n.js(`T.J.estado='jogo'; T.salvar(); 0`); const [id, bruto] = await n.js(`[T.J.id,localStorage.getItem('terraveu-teste:m:'+T.J.id)]`);
    await n.ir('depois'); await n.js(AJUDA); confere('o save lido é o da 1.43.0', bruto === await n.js(`localStorage.getItem('terraveu-teste:m:${id}')`));
    await n.js(`(async()=>{ T.carregar('${id}'); T.J.semTrava=true; await espera(); })()`);
    confere('save antigo: todos os blocos iguais', antes === await n.js(foto)); confere('save antigo: luz igual, célula por célula', luzAntes === await n.js(luz)); const c2 = await n.js(`JSON.stringify([...T.J.cont])`); confere('save antigo: todos os recipientes iguais', c2 === cont, [c2.length, cont.length]);
    const v = await n.js(`(()=>{ const x=${X},y=${Y},z=${Z},v=(a,b)=>[nomeEm(x+a,y,z+b),bl[T.J.m.get(x+a,y,z+b)].vira?.d]; return { bancada:v(0,0), fornalha:v(2,0), ligada:v(4,0), bau:v(0,3), lanterna:v(2,3), refinador:v(4,3), grande:v(-3,0), mina:nomeEm(x,12,z) }; })()`);
    confere('save antigo: os quatro abrem com a direção padrão', v.bancada.join() === 'bancada,2' && v.fornalha.join() === 'fornalha,2' && v.ligada.join() === 'fornalha_on,2' && v.bau.join() === 'bau,2' && v.lanterna.join() === 'lanterna_abobora,2', v); confere('save antigo: refinador, baú grande e baú de mina', v.refinador[0] === 'refinador' && v.grande[0] === 'bau_gp2' && v.mina === 'bau', v);
    grava(path.join(AQUI, 'capturas', 'save-antigo.png'), await n.js(FOTO([X + 3.5, Y + 3.6, Z + 8.5], [X + .9, Y + .2, Z + 1.6])));
    const abre = await n.js(`(()=>{ usarEm(${X},${Y},${Z + 3},3); T.quadro(40); const s=T.J.cont.get(T.J.tela?.k)?.slots.filter(Boolean).map(s=>s.k+s.n).join(); T.fecharTela(); T.quadro(40); T.J.estado='jogo'; T.simular(30*20,1/30); return [s,T.J.cont.get(ch(${X + 4},${Y},${Z})).slots[2]?.k]; })()`); confere('save antigo: o baú abre com os itens e a fornalha segue fundindo', abre[0] === 'tabua1,tabua6,tabua11,tabua16,tabua21' && abre[1] === 'ferro', abre);
    // Baú gerado que ninguém abriu: o saque sorteado é o mesmo nas duas versões.
    const GERADO = `(async()=>{ const g=N.gerador(T.J.seed),{J}=T; let r; for(let d=0;d<14&&!r;d++) for(let a=-d;a<=d&&!r;a++) for(let b=-d;b<=d&&!r;b++) if(Math.max(Math.abs(a),Math.abs(b))===d) r=g.estruturasPerto(a*16,b*16).find?.(e=>e.tipo==='ruina'||e.t==='ruina'); return r?[r.x-2,r.h+1,r.z-2]:null; })()`;
    let g = await n.js(GERADO).catch(e => String(e)); if (!Array.isArray(g)) g = await n.js(`(()=>{ const g=N.gerador(T.J.seed); for(let d=0;d<16;d++) for(let a=-d;a<=d;a++) for(let b=-d;b<=d;b++){ if(Math.max(Math.abs(a),Math.abs(b))!==d) continue; const c=g.gerar(a,b).b, i=c.indexOf(B.bau); if(i>=0) return [a*16+(i&15),i>>8,b*16+(i>>4&15)]; } return null; })()`);
    confere('achou um baú gerado', Array.isArray(g), g); const vai = `(async()=>{ const {J}=T; J.j.p=[${g[0]}+.5,${g[1]}+3,${g[2]}+.5]; J.j.voa=J.voa=true; J.lista=null; J.pronto=false; await espera(); return [nomeEm(${g}),JSON.stringify(N.saque(J.seed,${g}))]; })()`, novo = await n.js(vai);
    const saque = await n.js(`(()=>{ T.J.criativo=true; usarEm(${g},3); T.quadro(40); const s=JSON.stringify(T.J.cont.get(ch(${g}))?.slots); T.fecharTela(); T.quadro(40); return s; })()`); confere('baú gerado abre na direção padrão com o saque de sempre', novo[0] === 'bau' && saque === novo[1], [novo, saque]);
    await n.ir('antes'); await n.js(AJUDA); confere('mesmo baú e mesmo saque na 1.43.0', JSON.stringify(await n.js(`(async()=>{ T.carregar('${id}'); T.J.semTrava=true; await espera(); return await ${vai}; })()`)) === JSON.stringify(novo));
  },

  async colisao() {
    const [X, Y, Z] = await abreTudo('depois'), p = [X, Y, Z];
    const ALT = { bancada: 1, fornalha: 1, bau: 14 / 16, lanterna_abobora: 14 / 16 };
    for (const k of KS) for (const d of [2, 0]) {
      // Anda contra o objeto pelos quatro lados, cai em cima e volta a andar.
      const r = await n.js(`(()=>{ const {J}=T,j=J.j,o={para:[]}; J.criativo=false; J.voa=false; limpar(${p}); T.por(${p},B['${nome(k, d)}']); J.cont.delete(ch(${p})); J.estado='jogo'; j.inv.fill(null); const corpo=N.colisao[J.m.get(${p})];
        for(let l=0;l<4;l++){ const [a,b]=CM[l]; j.p=[${X}+.5-a*1.6,${Y},${Z}+.5-b*1.6]; j.v=[0,0,0]; j.yaw=Math.atan2(-a,-b); j.pit=0; J.tecla={KeyW:true}; T.simular(90); J.tecla={}; const ax=a?0:2, s=a||b; o.para.push(+((j.p[ax]-(ax?${Z}:${X}))*s-(s<0?-1:0)).toFixed(3)); }
        j.p=[${X}+.5,${Y}+1.6,${Z}+.5]; j.v=[0,0,0]; j.pico=j.p[1]; T.simular(90); o.topo=+(j.p[1]-${Y}).toFixed(3); j.yaw=0; J.tecla={KeyW:true}; T.simular(60); J.tecla={}; o.saiu=j.p[1]<${Y}+.1&&Math.abs(j.p[2]-${Z}-.5)>.8; o.vida=j.vida;
        j.p=[${X}+.5,${Y},${Z}+3]; j.yaw=0; j.pit=-.35; T.simular(2); const a=J.alvo; o.mira=a&&a.x===${X}&&a.z===${Z}&&a.cx.map((v,i)=>+(v-[${p}][i%3]).toFixed(3)).join()===corpo[0].map(v=>+v.toFixed(3)).join(); o.n=corpo.length; o.deve=[-.3+corpo[0][0],-.3+1-corpo[0][3],-.3+corpo[0][2],-.3+1-corpo[0][5]]; return o; })()`);
      confere(`${nome(k, d)}: barra nos quatro lados, sustenta em cima, solta e a mira usa o volume`, r.para.every((v, i) => Math.abs(v - r.deve[i]) < .01) && Math.abs(r.topo - ALT[k]) < .01 && r.saiu && r.mira && r.n === 1, r);
    }
    // Em cima do baú na hora de abrir: não afunda nem fica preso ao fechar.
    const s = await n.js(`(()=>{ const {J}=T,j=J.j; limpar(${p}); T.por(${p},B.bau); J.cont.set(ch(${p}),{t:'bau',slots:Array(24).fill(null)}); J.estado='jogo'; J.j.inv.fill(null); J.usou=0; j.p=[${X}+.5,${Y}+.88,${Z}+.5]; j.v=[0,0,0]; T.simular(20); const antes=j.p[1]; J.alvo={x:${X},y:${Y},z:${Z},id:B.bau,n:[0,1,0],t:1}; T.usar(); T.quadro(40); const meio=j.p[1], tela=J.tela?.t; T.fecharTela(); T.quadro(40); J.tecla={KeyW:true}; j.yaw=0; T.simular(60); J.tecla={}; return [antes,meio,tela,j.p[1],j.p[2]-${Z}]; })()`);
    confere('em cima do baú: abre, fecha e sai andando', Math.abs(s[0] - s[1]) < .01 && s[2] === 'bau' && Math.abs(s[3] - Y) < .05 && Math.abs(s[4] - .5) > .8, s);
  },

  // Roteiro completo que já existia no projeto, na versão pedida: node objetos/teste-objetos.mjs geral <antes|depois>
  async geral() {
    const v = process.argv[3] || 'depois'; await n.ir(v); const r = await n.js(`import('/teste-navegador.js').then(m=>m.default()).then(r=>JSON.stringify(r))`), o = JSON.parse(r); console.log(r.slice(0, 200)); const ruins = Object.entries(o.r || o).filter(([, x]) => x === 'FALHOU').map(([k]) => k); confere(`roteiro geral (${v}): ${Object.keys(o.r || o).length} conferências`, !ruins.length, [ruins, o.falhas]);
  },
};
try { await PARTES[parte](); confere('sem erro na página', !n.erros.length, n.erros); } catch (e) { confere(parte + ' interrompido', false, String(e.stack || e).slice(0, 900) + ' ' + n.erros.slice(0, 3)); } finally { await n.fechar(); }
console.log(falhas.length ? `${parte}: ${falhas.length} falha(s)` : `${parte}: tudo certo`); process.exit(falhas.length ? 1 : 0);
