// Testes da chuva, neve e areia no Edge, sem janela, sobre o src/ de agora. Cada parte roda sozinha.
//   PORTA=9631 node teste-clima.mjs [parte]   partes: tipos teto seco regras salvo troca opcoes
// seco e regras comparam com a 1.54.0 e salvo cria o mundo na 1.44.0: as duas vêm do histórico do Git (1.44: a branch alpha-1.44.0).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { abrirClima } from './laboratorio/clima/cenas.mjs'; import { abrir } from './objetos/navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), modo = process.argv[2] || 'tudo', quer = m => modo === 'tudo' || modo === m, falhas = [], dorme = ms => new Promise(f => setTimeout(f, ms)), porta = +process.env.PORTA || 0, limite = +process.env.LIMITE || 170;
const confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, info); if (!ok) falhas.push(nome); }, git = (...a) => execFileSync('git', a, { cwd: AQUI, maxBuffer: 1 << 28 });
const daVersao = (v, commit) => { const c = path.join(os.tmpdir(), `terraveu-${v}-${process.pid}.html`); fs.writeFileSync(c, git('show', commit + ':terraveu.html')); return c; };
const AJUDA = `(()=>{ const {J,R,U,CL,CL_U}=T, C=CENA_, gl=R.r.getContext(), c=document.querySelector('#jogo');
  window.Q={ conta(){ const a=CL_U.uAte.value; return {chuva:a.x, neve:a.y-a.x, areia:a.z-a.y, pingo:a.w-a.z, molha:U.uMolha.value, aneis:U.uPingo.value}; },
    tela(){ const p=new Uint8Array(c.width*c.height*4); gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p); return p; },
    parado(){ const s=Math.random; Math.random=()=>.99; C.fixo(); T.quadro(1,0); R.exp=R.expAlvo; R.quadros=0; T.quadro(1,0); Math.random=s; return Q.tela(); }, // sem sorteio e com o relógio parado; o primeiro quadro gasta o dt pendente
    dif(a,b,tol=2){ let n=0,m=0; for(let i=0;i<a.length;i++){ const d=Math.abs(a[i]-b[i]); if(d>tol) n++; if(d>m) m=d; } return [n,m]; },
    // Mesma cena com e sem o que esta frente desenha por cima.
    comSem(){ const com=Q.parado(), f=R.sobreCena; R.sobreCena=()=>{}; const sem=Q.parado(); R.sobreCena=f; return Q.dif(com,sem)[0]; },
    volta(){ const o=C.olho,[y0,p0]=[o[3],o[4]],l=[]; for(const [y,p] of [[0,0],[1.6,0],[3.1,0],[4.7,0],[0,1.4],[0,-1.4]]){ o[3]=y; o[4]=p; for(let i=0;i<2;i++){ C.anda(6); l.push(Q.comSem()); } } o[3]=y0; o[4]=p0; return l; } }; return 1; })()`;
const cena = async (o = {}) => { const n = await abrirClima({ largura: 640, altura: 360, porta, limite, ...o }); await n.js(AJUDA); return n; }, fim = async n => { confere('sem erro na página', !n.erros.length, n.erros.join(' | ')); await n.fechar(); };

if (quer('tipos')) {
  const n = await cena(); try {
    for (const [lugar, tipo] of [['chuva', 'chuva'], ['bosque', 'chuva'], ['praia', 'chuva'], ['neve', 'neve'], ['picos', 'neve'], ['areia', 'areia'], ['pantano', null], ['vulcao', null]]) {
      await n.ir_(lugar); const r = await n.js(`(()=>{ const l=[]; for(const f of [1,2,3]){ CENA_.tempo(f); CENA_.passa(170); l.push(Q.conta()); } return [l,T.tempoEm(CENA_.olho[0],CENA_.olho[2])]; })()`), l = r[0], outros = ['chuva', 'neve', 'areia'].filter(k => k !== tipo);
      confere(`${lugar}: ${tipo ? 'cai ' + tipo + ', mais a cada força' : 'nada cai'}`, r[1] === tipo && l.every(q => outros.every(k => q[k] < (tipo ? q[tipo] * .3 : 300))) && (!tipo || l[0][tipo] > 800 && l[0][tipo] < l[1][tipo] && l[1][tipo] < l[2][tipo]), l.map(q => `${q.chuva}/${q.neve}/${q.areia}`).join(' '));
    }
    await n.ir_('areia'); confere('J.chefeAreia levanta areia fora da tempestade, e CL.areia conta', await n.js(`(()=>{ CENA_.tempo(0); CENA_.passa(200); const a=[Q.conta().areia,T.CL.areia]; Object.defineProperty(T.J,'chefeAreia',{get:()=>1,set(){},configurable:true}); CENA_.passa(100); const b=[Q.conta().areia,T.CL.areia]; delete T.J.chefeAreia; CENA_.passa(200); return !a[0]&&!a[1]&&b[0]>500&&b[1]>.95&&!Q.conta().areia; })()`));
    await n.ir_('chuva'); await n.js(`CENA_.tempo(3); CENA_.passa(100); document.querySelector('[data-faz=sair]').click(); T.quadro(3); 0`); const menu = await n.js('Q.conta()'); confere('sair no meio da chuva: o menu fica sem clima', Object.values(menu).slice(4).every(v => v === 0) && await n.js('T.R.mClima.geometry.instanceCount===0 && !T.J.j'), JSON.stringify(menu));
  } finally { await fim(n); }
}
if (quer('teto')) {
  const n = await cena(); try {
    for (const lugar of ['chuva', 'neve', 'areia']) {
      await n.ir_(lugar); await n.js(`CENA_.tempo(3); CENA_.passa(200); 0`); const fora = await n.js('Q.comSem()'); confere(`${lugar}: a céu aberto aparece`, fora > 2000, fora + ' pontos');
      // Salão: 25 × 25, teto a 24 blocos. A 1.53 só olhava 16 blocos acima da câmera.
      for (const [nome, r, h] of [['casa fechada', 3, 5], ['salão de 25 × 25 com teto a 24 blocos', 12, 25]]) {
        if (h > 9 && lugar !== 'chuva') continue; await n.js(`CENA_.casa(false,${r},${h}); CENA_.cheio()`); await n.js('CENA_.passa(20); 0'); const v = await n.js('Q.volta()'); confere(`${lugar}: nada dentro de ${nome}, em seis direções`, v.every(q => q === 0), v.join(' '));
        // Controle: sem o teste de teto, o mesmo teste tem de acusar.
        if (lugar === 'chuva') confere(`controle: sem o teste de teto, a chuva entraria (${nome})`, await n.js(`(()=>{ const m=T.R.mClima.material,a=m.vertexShader,b=m.fragmentShader; m.vertexShader=a.replace('coluna(vec2 p){ return texelFetch(uTopo,ivec2(floor(p))&63,0); }','coluna(vec2 p){ return vec4(0.,1.,0.,0.); }'); m.fragmentShader=b.replace(/if\\(vT\\.x<2\\.5&&vP\\.y[^;]+discard;/,''); m.needsUpdate=true; let s=0; for(let i=0;i<4;i++){ CENA_.anda(4); s+=Q.comSem(); } m.vertexShader=a; m.fragmentShader=b; m.needsUpdate=true; CENA_.anda(2); return s; })()`) > 200);
        if (lugar === 'chuva' && r === 3) { const UMIDO = `(()=>{ const f=T.R.sobreCena, d0=T.R.desenhar, l=[]; T.R.sobreCena=()=>{}; CENA_.olho[4]=-.7; CENA_.anda(20); for(const v of [0,1]){ T.R.desenhar=function(dt){ T.U.uMolha.value=v; return d0.call(this,dt); }; l.push(Q.parado()); } delete T.R.desenhar; T.R.sobreCena=f; CENA_.olho[4]=-.05; return Q.dif(l[0],l[1])[0]; })()`; const dentro = await n.js(UMIDO); await n.js('CENA_.desmancha(); CENA_.cheio()'); const la = await n.js(UMIDO); await n.js('CENA_.casa(false,3,5); CENA_.cheio()'); confere('o chão de dentro fica seco, o de fora molha', dentro === 0 && la > 5000, `${dentro} e ${la} pontos`); }
        await n.js('CENA_.desmancha(); CENA_.cheio()');
      }
    }
    // Uma caverna grande de verdade, do relevo novo, no salão dela.
    const v = await n.js(`(async()=>{ const g=T.J.g; let c; for(let r=0;r<20&&!c;r++) c=g.cavernasPerto(r*200,0)[0]||g.cavernasPerto(-r*200,0)[0]; await CENA_.ir(Math.floor(c.pe[0]),Math.floor(c.pe[2]),.5,.2); const x=Math.floor(c.pe[0]), z=Math.floor(c.pe[2]); let y=c.pe[1]; while(T.Nucleo.SOLIDO[T.J.m.get(x,y,z)]) y++; CENA_.olho[1]=y+.02; await CENA_.cheio(); CENA_.tempo(3); CENA_.passa(120); return [c.alto, y, CENA_.topo(x,z), Q.volta()]; })()`); confere('caverna grande: nada cai lá dentro', v[3].every(q => q === 0), `teto a ${v[0]} blocos, piso em ${v[1]}, superfície em ${v[2]}: ${v[3].join(' ')}`);
    await n.ir_('chuva'); await n.js('CENA_.casa(true,3,5); CENA_.cheio()'); const a = await n.js(`(()=>{ CENA_.tempo(3); CENA_.olho[3]=0; const o=CENA_.olho; let porta=0,parede=1e9; CENA_.passa(60); for(const y of [0,1.571,3.142,-1.571]){ o[3]=y; CENA_.anda(8); const q=Q.comSem(); porta=Math.max(porta,q); parede=Math.min(parede,q); } return [porta,parede]; })()`); confere('abrigo aberto: chove pela abertura e não no fundo', a[0] > 60 && a[1] === 0, a.join(' e '));
  } finally { await fim(n); }
}
if (quer('seco')) {
  // Sem clima, a imagem é a da 1.54.0, ponto a ponto. O estado 'menu' para o mundo: com ele andando, bicho e partícula sorteados fazem a 1.54 diferir até dela mesma. De dia a Campina desta semente tem mercador, que também se mexe por sorteio: a foto de dia é no Bosque.
  const L = [['bosque', .2], ['chuva', .75], ['praia', .3], ['neve', .2], ['areia', .45]], fotos = {}, html = daVersao('1.54.0', 'f5a0bc6');
  const FOTO = t => `(()=>{ const {J,R,U}=T, C=CENA_, s=Math.random, c=document.querySelector('#jogo'), g=R.r.getContext(); C.hora=${t}; C.tempo(0); T.OP.particulas=0; Math.random=()=>.99; C.passa(120); C.fixo(); J.estado='menu'; U.uTempo.value=33; T.quadro(1,0); U.uTempo.value=33; R.exp=R.expAlvo; R.quadros=0; T.quadro(1,0); J.estado='jogo'; Math.random=s; T.OP.particulas=1; const b=new Uint8Array(c.width*c.height*4); g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,b); let o=''; for(let i=0;i<b.length;i+=32768) o+=String.fromCharCode(...b.subarray(i,i+32768)); return btoa(o); })()`;
  for (const [v, h] of [['antes', html], ['agora', undefined]]) { const n = await abrirClima({ html: h, largura: 640, altura: 360, porta, limite }); try { fotos[v] = []; for (const [lugar, t] of L) { await n.ir_(lugar); fotos[v].push(Buffer.from(await n.js(FOTO(t)), 'base64')); } } finally { await fim(n); } }
  L.forEach(([lugar, t], i) => { const a = fotos.antes[i], b = fotos.agora[i]; let n = 0, m = 0; for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d > 3) n++; m = Math.max(m, d); } const onde = []; for (let k = 0; k < a.length && onde.length < 4; k++) if (Math.abs(a[k] - b[k]) > 3) onde.push(`${(k >> 2) % (a.length / 4 * 16 / 9) ** .5 | 0},${(k >> 2) / Math.round((a.length / 4 * 16 / 9) ** .5) | 0}`); confere(`seco em ${lugar}, hora ${t}: imagem igual à 1.54.0`, n < 40, `${n} pontos diferentes, maior diferença ${m} de 255 ${onde.join(' ')}`); }); fs.rmSync(html, { force: true });
}
if (quer('regras')) {
  const antes = c => git('show', 'f5a0bc6:' + c).toString().replace(/\r\n/g, '\n'), agora = c => fs.readFileSync(path.join(AQUI, c), 'utf8').replace(/\r\n/g, '\n'), corte = (t, de, ate) => t.slice(t.indexOf(de), t.indexOf(ate, t.indexOf(de)));
  confere('regras do clima em vida.js iguais às da 1.54.0', corte(antes('src/vida.js'), 'const biomaEm =', 'const tetos =') === corte(agora('src/vida.js').replace('if (J.criativo && J.clima.tipo) return J.clima.tipo; ', '').replace('!(J.criativo && c.fixo) && ', ''), 'const biomaEm =', '// O que cai do céu'));
  confere('arTempo (céu, névoa, raios, geada, lufadas e vento) igual ao da 1.54.0', corte(antes('src/jogo.js'), 'var tempoPronto;', 'const SEM') === corte(agora('src/jogo.js'), 'var tempoPronto;', 'const SEM') && corte(antes('src/jogo.js'), 'function criarTempo()', '\n}\n').length > 5000);
  const falas = c => c.split('\n'), m = falas(antes('src/mercado.js')), k = falas(agora('src/mercado.js')); confere('fazenda.js igual, e em mercado.js só mudou a fala sobre o Guardião', antes('src/fazenda.js') === agora('src/fazenda.js') && m.length === k.length && m.filter((l, i) => l !== k[i]).length === 1);
}
if (quer('salvo')) {
  // Mundo criado na 1.44.0, com o clima no meio da subida e sem força gravada, aberto agora e outra vez depois de salvar.
  const velho = daVersao('1.44.0', '1c68b2f'); let salvo; process.env.DEPOIS = velho; { const n = await abrir({ largura: 640, altura: 360, porta }); try { await n.ir('depois'); salvo = await n.js(`(async()=>{ T.criarMundo('Antigo','2024',1,1); T.J.semTrava=true; await espera(); T.J.clima={chove:true,i:.6,t:77}; T.salvar(); return localStorage.getItem('terraveu-teste:m:'+T.J.id); })()`); } finally { await n.fechar(); } }
  delete process.env.DEPOIS; const n = await abrir({ largura: 640, altura: 360, porta }); try {
    await n.ir('depois'); const r = await n.js(`(async()=>{ localStorage.setItem('terraveu-teste:mundos',JSON.stringify([{id:'v',nome:'v',seed:2024,dif:1,criativo:1,dia:1,nivel:0,em:1}])); localStorage.setItem('terraveu-teste:m:v',${JSON.stringify(salvo)}); T.carregar('v'); T.J.semTrava=true; const c=JSON.stringify(T.J.clima); await espera(); T.quadro(1); const v0=T.CL.nivel; T.quadro(40); const v=[c,v0,T.CL.chuva,T.R.mClima.geometry.instanceCount]; T.salvar(); return [...v,Object.keys(JSON.parse(localStorage.getItem('terraveu-teste:m:v')).clima).sort().join()]; })()`), c = JSON.parse(r[0]);
    confere('mundo da 1.44.0 abre com o clima que tinha, em força 1', c.chove === true && c.i === .6 && c.t === 77 && r[1] === 1 && r[2] > .5 && r[3] > 500, JSON.stringify(r)); confere('nada novo é salvo no clima', ['chove,i,t', 'chove,i,n,t'].includes(r[4]), r[4]);
    confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); fs.rmSync(velho, { force: true }); }
}
if (quer('troca')) {
  const n = await cena(); try {
    await n.ir_('chuva'); const d = await n.js(`(()=>{ const C=CENA_, l=[]; C.tempo(0); C.passa(200); T.J.clima.chove=true; T.J.clima.n=3; for(let i=0;i<900;i++){ if(i===700) T.J.clima.chove=false; T.R.desenhar=dt=>{ T.U.uTempo.value+=dt; }; C.anda(1,1/15); delete T.R.desenhar; l.push(Q.conta().chuva); } return l; })()`), passo = Math.max(...d.slice(1).map((v, i) => Math.abs(v - d[i]))) / Math.max(...d); confere('começar, engrossar e parar sem degrau', passo < .03 && Math.max(...d) > 5000 && d.at(-1) < d[690], `maior passo em 1/15 s: ${(passo * 100).toFixed(1)}% do pico`);
    await n.js('CENA_.tempo(3); CENA_.passa(120); 0'); const l = []; for (const q of ['baixa', 'media', 'alta', 'ultra']) l.push(await n.js(`(()=>{ T.OP.qual='${q}'; T.R.qualidade('${q}'); CENA_.anda(3); return [Q.conta().chuva,Q.comSem(),Q.conta().aneis]; })()`)); confere('trocar a qualidade no meio da chuva', l.every((v, i) => v[1] > 300 && (!i || v[0] > l[i - 1][0])) && l[0][2] === 0, JSON.stringify(l));
    const m = await n.js(`(async()=>{ T.R.qualidade('media'); const C=CENA_,{R}=T, info=()=>[R.r.info.memory.geometries,R.r.info.memory.textures,R.r.info.programs.length].join(); R.mMarca.visible=true; R.r.compile(R.ext,R.cam); C.tempo(3); C.passa(60); C.anda(3); C.tempo(0); C.passa(300); C.anda(3); const base=info(), gl=R.r.getContext(), l=[]; let comp=0; for(const k of ['linkProgram','compileShader']){ const f=gl[k].bind(gl); gl[k]=(...a)=>{ comp++; return f(...a); }; } for(let i=0;i<4;i++){ C.tempo(3); C.passa(40); C.anda(3); const com=R.r.info.render.calls, f=R.sobreCena; R.quadros=0; C.anda(1); const a=R.r.info.render.calls; R.sobreCena=()=>{}; R.quadros=0; C.anda(1); l.push(a-R.r.info.render.calls); R.sobreCena=f; C.tempo(0); C.passa(300); C.anda(3); } return [base,info(),comp,l]; })()`); confere('ligar e desligar não acumula memória nem compila shader; 1 desenho a mais', m[0] === m[1] && m[2] === 0 && m[3].every(v => v === 1), JSON.stringify(m));
  } finally { await fim(n); }
}
if (quer('opcoes')) {
  const n = await cena(); try {
    await n.ir_('chuva'); await n.js('CENA_.tempo(3); CENA_.passa(150); T.OP.particulas=0; CENA_.anda(2); 0'); const q = await n.js('[T.R.mClima.geometry.instanceCount, Q.conta().molha]'); confere('"Partículas no ar" desligado: nada cai, o chão continua molhado', q[0] === 0 && q[1] > .3, q.join(' e ')); await n.js('T.OP.particulas=1; 0');
    // Som: aberto lá fora, abafado sob teto. O áudio só anda em tempo real.
    await n.cmd('Runtime.evaluate', { expression: `document.querySelector('#menu').hidden=false; document.querySelector('#menu button').click(); document.querySelector('#menu').hidden=true; T.J.estado='jogo'`, userGesture: true });
    const som = async js => { await n.js(`(async()=>{ ${js} })()`); for (let i = 0; i < 12; i++) { await n.js('CENA_.anda(2,.1); 0'); await dorme(150); } return n.js(`(()=>{ const s=T.CL.som; return s&&[s.teto.frequency.value,s.sai.gain.value].map(v=>+v.toFixed(3)); })()`); };
    const fora = await som(''), dentro = await som('CENA_.casa(false,3,5); await CENA_.cheio();'), seco = await som('CENA_.desmancha(); CENA_.tempo(0); CENA_.passa(300);'); confere('som: aberto fora, abafado sob teto, mudo no seco', !!fora && fora[0] > 7000 && fora[1] > .4 && dentro[0] < 1500 && dentro[1] < fora[1] * .7 && dentro[1] > .1 && seco[1] < .02, `[filtro Hz, volume] fora ${fora}; dentro ${dentro}; seco ${seco}`);
    const custo = await n.js(`(()=>{ const t=RELOGIO(); T.CL_ligarSom(T.CL.som.sai.context); return RELOGIO()-t; })()`); confere('ligar o som da chuva não trava a entrada do mundo', custo < 300, custo.toFixed(0) + ' ms');
  } finally { await fim(n); }
}
console.log(falhas.length ? '\n' + falhas.length + ' falha(s): ' + falhas.join('; ') : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
