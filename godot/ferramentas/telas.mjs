// A página do jogo e tudo o que ela desenha, tirados do próprio jogo aberto num Edge sem janela.
//   node godot/ferramentas/telas.mjs --pagina   → só gerado/tela/pagina.json, sem navegador
//   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas.mjs"   → gerado/tela/{pagina,imagens}.json (o que o Godot usa) e gerado/provas/tela/*.json (gabarito das provas)
//   ... telas.mjs --fotos   → mais uma foto de cada tela, em gerado/provas/tela/
// O gabarito guarda, por tela, o HTML já montado e a caixa de cada elemento e de cada pedaço de texto, sem animação nem transform.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { RAIZ, GERADO, gravar } from './comum.mjs';
const BOTOES = { mundos: '<button class="op" data-faz="importar">Importar mundos</button><button class="op" data-faz="exportar">Exportar mundos</button><p role="status" style="margin:0 0 8px"></p>', sair: '<button class="op" data-faz="fechar">Sair do jogo</button>' }, PONTE_CSS = '#github{display:none!important}.creditos a{pointer-events:none}',
  // Só desta edição: em 1280 x 720, o tamanho em que a janela abre, o cartão das atualizações tapava "Sair do jogo". De 1080 de altura para cima, é o tamanho do original.
  BAIXA_CSS = '#logo{width:min(560px,52vh)!important}#inicio p{margin:min(20px,1.7vh) 0 min(30px,2.3vh)!important}';
const fonte = fs.readFileSync(path.join(RAIZ, 'src/pagina.html'), 'utf8'), corpo = fonte.replace(/^[\s\S]*?(?=<body)/, '').replace(/<\/body>[\s\S]*$/, '').replace(/data:image\/[^"')\s]+/, 'estudio').replace('@@LOGO@@', 'logo').replace('id="abLogo"', 'id="abLogo" src="logo"').replace('id="logo"', 'id="logo" src="logo"').replace(/<script[\s\S]*?<\/script>/g, '')
  // O que o programa acrescenta à página (desktop/ponte.cjs), no mesmo lugar.
  .replace(/(id="mundos"[\s\S]*?)(<button class="op" data-ir="inicio">)/, (_, a, b) => a + BOTOES.mundos + b).replace('<button id="versao"', x => BOTOES.sair + x);
// A edição Godot tem numeração e histórico próprios. A versão da origem, que vai nos saves, é outra: Dados VERSAO.
const MUDANCAS = fs.readFileSync(path.join(RAIZ, 'godot/CHANGELOG.md'), 'utf8');
const pagina = (css, mais = {}) => gravar('tela/pagina.json', JSON.stringify({ css: css.replaceAll(PONTE_CSS, '').replaceAll(BAIXA_CSS, '') + PONTE_CSS + BAIXA_CSS, corpo, mudancas: MUDANCAS, ...mais }));
// Textos e tabelas das telas, já com as contas feitas: o que no jogo é função de um número pequeno vira lista.
async function tabelas() {
  const T = await jogoNoNode(), a = x => T.avalia(x), TAL = a('TAL'), t = {};
  for (const n of ['EQUIP_ICO', 'ICO_FICHA', 'CLIMA_ICO', 'RUMOS', 'ZOOMS', 'TAMANHOS', 'VEIOS', 'GANHO', 'CORES', 'ICONES', 'BAT', 'PERIGO', 'NOME_BIOMA', 'BICHOS', 'RODA', 'GITHUB']) t[n] = a(n);
  t.QUAL = Object.fromEntries(Object.entries(a('QUAL')).map(([k, q]) => [k, { nome: q.nome, dist: q.dist }])); t.FAIXAS = a('FAIXAS').map(f => f.slice(0, 5)); t.ROTULO = a('ROTULO'); t.TRAJES = a('TRAJES');
  t.TAL = Object.fromEntries(Object.entries(TAL).map(([k, [nome, ic, d, pct, extra]]) => [k, { nome, ic, d, pct: [0, 1, 2, 3, 4, 5, 6].map(n => pct(n)), extra: [0, 1, 2, 3, 4, 5].map(n => extra(n)) }]));
  for (const n of ['CAP_GERADOR', 'T_FUSAO', 'VEL_MK2']) t[n] = a('Nucleo.' + n); const vivo = a('J').j; a("J").j ??= a('novoJogador')([0, 60, 0]); t.PASSOS = a('PASSOS').map(p => [p[0], p[2]()]); t.manual = a('telaManual()'); a('J').j = vivo;
  t.MERCADORES = Object.fromEntries(Object.entries(a('MERCADORES')).map(([k, m]) => [k, { n: m.n, cor: m.cor, icone: m.icone }])); t.AMIGO = a('AMIGO'); t.MAR = a('Nucleo.MAR'); t.H = a('Nucleo.H'); t.CAMA = a('CAMA'); t.BAU_LADOS = [0, 1, 2, 3].map(v => a('Objetos').nome('bau', v)); t.OPACO = Array.from(a('Nucleo.OP'), Number); t.TIPOS = Array.from(a('TIPOS')); { // o painel do modo fotografia, montado pelo próprio trecho de src/foto.js
    const f = fs.readFileSync(path.join(RAIZ, 'src/foto.js'), 'utf8'), corta = (x, y) => f.slice(f.indexOf(x), f.indexOf(y)), l = [];
    const r = new Function('cria', corta('const AJUSTES', 'const PROGRAMA') + corta('const linha =', 'const grade = cria(') + "cria('fgrade', ''); cria('fmira', ''); cria('fsalva', '<i></i><span></span>'); return { AJUSTES, FILTRO };")((id, h) => l.push(`<div id="${id}" class="fui">${h}</div>`));
    t.foto = { html: l.join(''), ajustes: r.AJUSTES.map(a => [a[0], a[5]]), filtros: r.FILTRO };
  }
  gravar('tela/tabelas.json', JSON.stringify(t)); return Object.keys(t).length;
}
const jogoNoNode = async () => (await import('./comum.mjs')).abrirJogo();
if (process.argv.includes('--pagina')) { console.log(await tabelas(), 'tabelas'); let antes = {}; try { antes = JSON.parse(fs.readFileSync(path.join(GERADO, 'tela/pagina.json'), 'utf8')); } catch {} // o CSS que as frentes juntam só o navegador vê: se já veio, fica
  antes.aparencia ? pagina(antes.css, { aparencia: antes.aparencia }) : pagina(fonte.match(/<style>([\s\S]*?)<\/style>/)[1]); console.log('página lida, sem navegador'); process.exit(0); }
const FOTOS = process.argv.includes('--fotos'), TAMANHOS = [[1280, 720], [1920, 1080]];
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-telas-')), jogo = path.join(pasta, 'jogo.html'); process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }));
execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), jogo], { windowsHide: true });
{ const h = fs.readFileSync(jogo, 'utf8').replace(/(<script type="text\/markdown" id="mudancas">)[\s\S]*?(<\/script>)/, (_, a, b) => a + '\n' + MUDANCAS + b), i = h.lastIndexOf('</script>'); fs.writeFileSync(jogo, h.slice(0, i) + '\n;window.AV=x=>eval(x);\n' + h.slice(i)); }

// Roda dentro da página. AV('nome') enxerga qualquer nome do jogo.
const DENTRO = String.raw`
window.PV=(()=>{
  const {J,OP}=T, N=T.Nucleo, novo=AV('novo'), $=s=>document.querySelector(s), nomes=new Map(), pausa=ms=>new Promise(f=>setTimeout(f,ms));
  const itens=AV('itens'), icone=AV('icone'), retrato=AV('retrato'), MOB=AV('MOB'), imagens={};
  const poe=(n,u)=>{ if(!u||u==='data:,') return; imagens[n]=u; if(!nomes.has(u)) nomes.set(u,n); };
  const colher=()=>{ for(const k in itens) try{ poe('icone:'+k,icone(k)); }catch(e){ console.log(k,e.message); } for(const k in MOB) for(const o of [0,1]) try{ poe('retrato:'+k+(o?'?':''),retrato(k,!!o)); }catch(e){ console.log(k,e.message); }
    poe('jato',AV('ICO_JATO')); poe('logo',$('#carregando img')?.src||$('#logo').src); return imagens; };
  const troca=h=>h.replace(/data:image\/[^"')\s]+/g,u=>nomes.get(u.replace(/&amp;/g,'&'))||'?');
  const congela=()=>{ if(!$('#congela')) document.head.insertAdjacentHTML('beforeend','<style id="congela">*,*::before,*::after{animation:none!important;transition:none!important;transform:none!important;translate:none!important}</style>'); };
  const solta=()=>$('#congela')?.remove();
  const ar=v=>Math.round(v*100)/100;
  // Só o que está de fora de display:none. Texto: um pedaço por linha.
  const mede=()=>{ const l=[], r=document.createRange(), vai=e=>{ if(['SCRIPT','STYLE'].includes(e.tagName)||e.id==='jogo'||e.id==='veu') return; const s=getComputedStyle(e); if(s.display==='none') return; const b=e.getBoundingClientRect(); l.push([e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+[...e.classList].map(c=>'.'+c).join(''),ar(b.left),ar(b.top),ar(b.width),ar(b.height)]);
      if(e.tagName.toLowerCase()==='svg') return; for(const f of e.childNodes) if(f.nodeType===1){ if(e.tagName!=='DETAILS'||e.open||f.tagName==='SUMMARY') vai(f); } else if(f.nodeType===3&&f.data.trim()){ r.selectNodeContents(f); const q=[...r.getClientRects()]; l.push(['"'+f.data.trim().slice(0,40),...(q.length?[ar(Math.min(...q.map(x=>x.left))),ar(Math.min(...q.map(x=>x.top))),ar(Math.max(...q.map(x=>x.right))-Math.min(...q.map(x=>x.left))),ar(Math.max(...q.map(x=>x.bottom))-Math.min(...q.map(x=>x.top)))]:[0,0,0,0]),new Set(q.map(x=>Math.round(x.top))).size]); } }; vai(document.body); return l; };
  // O corpo como está agora, com marcado e valor virando atributo, e as imagens pelo nome.
  const corpo=()=>{ for(const i of document.querySelectorAll('input')){ i.toggleAttribute('checked',i.checked); if(i.type!=='radio'&&i.type!=='checkbox') i.setAttribute('value',i.value); } const c=document.body.cloneNode(true); for(const e of c.querySelectorAll('script,style,#carregando,#estudio')) e.remove(); c.querySelectorAll('canvas').forEach(e=>{ if(!e.id) e.remove(); }); return troca(c.outerHTML); };
  return {J,OP,novo,itens,pausa,colher,mede,corpo,congela,solta,troca,$};
})()`;
// O estado de prova: o mesmo vai para o Godot (estado.json), que tem de montar o mesmo HTML.
const ESTADO = String.raw`(()=>{ const {J,OP,novo,itens}=PV, j=J.j; J.pronto=false; document.querySelector('#recado').classList.remove('on'); // parado: vida, XP e missões não andam enquanto se mede
  Object.assign(OP,{mini:1,miniZoom:2,miniGira:1,miniForma:0,miniTam:1,guia:1,bussola:1,dist:0,sens:1,som:.7,musica:.5,ambiente:.7,fov:74,brilho:1}); J.dif=0; J.mobs.length=0; J.alvoMob=null; J.tiro=null; J.info=false; document.querySelector('#info').hidden=true; J.recarga=J.recargaTot=0; document.querySelector('#recarga').hidden=true; J.clima.i=0; Object.assign(J.lz,{calor:0,travado:0,tentou:false}); j.fixo=null; J.dia=3; J.t=.2;
  const p=(k,n=1,o={})=>Object.assign(novo(k,n),o), inv=Array(33).fill(null);
  [[0,p('multi')],[1,p('tabua',32)],[2,p('lanterna',7)],[3,p('carne_assada',4)],[4,p('estilingue')],[5,p('celula',1,{c:40})],[8,p('terra',60)],[9,p('pedra',60)],[10,p('carvao',18)],[11,p('ferro_bruto',9)],[12,p('cobre_bruto',5)],[13,p('ferro',6)],[14,p('cobre',12)],[17,p('felpa',3)],[20,p('pic_ferro',1,{d:12})],[25,p('sopa_abobora',2)],[32,p('essencia',5)]].forEach(([i,s])=>inv[i]=s);
  j.inv=inv; j.veste=[p('elmo_couro',1,{d:50}),null,p('bota_cobre',1,{mk:2})]; j.mao2=[p('lanterna',3)]; Object.assign(j,{vida:13.4,fome:9.2,xp:11.7,nivel:4,pontos:2,tal:{vigor:1,sorte:3,forca:2},abates:7,feitos:5,bat:52,ar:12,fab:2,refino:1,mod:{pic:2,mac:1,pa:1,esp:3,enx:1,las:1},sel:1,passo:5,yaw:.6,cama:[Math.floor(j.p[0])+20,60,Math.floor(j.p[2])-12],usouRoda:true,capsula:null,postos:[]});
  j.fogueiras=[{p:[Math.floor(j.p[0])+30,60,Math.floor(j.p[2])-40],nome:'Fogueira 1',cor:0,icone:0},{p:[Math.floor(j.p[0])-60,60,Math.floor(j.p[2])+9],nome:'Mina do norte',cor:3,icone:2}];
  j.diario={bolim:{dia:1,lugar:'Campina',vencidos:2},espreita:{dia:2,lugar:'Subterrâneo',vencidos:0},galhudo:{dia:2,lugar:'Bosque rubro',vencidos:1}};
  const vagas=(n,l)=>{ const a=Array(n).fill(null); l.forEach(([i,s])=>a[i]=s); return a; };
  J.cont.set('1,1,1',{t:'bau',slots:vagas(24,[[0,p('trigo' in itens?'trigo':'espiga',9)],[1,p('tijolo',60)],[7,p('mac_pedra',1,{d:30})],[23,p('diamante',2)]])}); J.cont.set('2,1,1',{t:'bau',slots:vagas(48,[[0,p('vidro',12)],[47,p('tijolo',3)]])});
  J.cont.set('3,1,1',{t:'forno',slots:[p('ferro_bruto',4),p('carvao',3),p('ferro',2)],fogo:12.4,total:20,prog:2.5,xp:0}); J.cont.set('4,1,1',{t:'forno',mk2:true,slots:[p('ferro_bruto',4),null,null,p('cobre_bruto',2),null],fogo:0,total:0,prog:0,prog2:0,xp:0});
  j.sac=6; j.exa=0; j.feito={}; J.criativo=false; document.body.classList.remove('criativo'); document.querySelector('#chefe').hidden=true; document.querySelector('#dica').hidden=true; j.lugar=null; j.p=[.5,42.0001,.5];
  return {seed:J.seed,j:JSON.parse(JSON.stringify(j)),cont:[...J.cont],dia:J.dia,t:J.t}; })()`;
const CENAS = {
  inicio: `AV("estado('menu')"); AV("mostrar('inicio')")`, mundos: `localStorage.setItem(AV('PREF')+'mundos',JSON.stringify([{id:'a',nome:'Mundo novo',dia:3,nivel:4,dif:1,em:1766500000000},{id:'b',nome:'Vale das <luzes>',dia:12,nivel:0,criativo:true,dif:0,em:1766000000000}])); AV("mostrar('mundos')")`,
  novo: `AV("mostrar('novo')")`, opcoes: `AV("mostrar('opcoes')")`, controles: `AV("mostrar('controles')")`, personagem: `AV("mostrar('personagem')")`, atualizacoes: `AV("mostrar('atualizacoes')")`,
  hud: `AV("estado('jogo')"); AV('hud()'); AV('bussola()'); AV('perigo()'); PV.$('#recado').classList.remove('on')`,
  mochila: `AV("abrirTela('mochila')")`, talentos: `AV("abrirTela('mochila')"); AV("aba('talentos')")`, bancada: `AV("abrirTela('bancada','9,1,1')")`, bau: `AV("abrirTela('bau','1,1,1')")`, bau_grande: `AV("abrirTela('bau','2,1,1')")`,
  forno: `AV("abrirTela('forno','3,1,1')")`, refinador: `AV("abrirTela('forno','4,1,1')")`, fab: `AV("abrirTela('fab','5,1,1')")`, traje: `AV("abrirTela('fab','5,1,1')"); AV("aba('traje')")`,
  ger: `AV("por(3,45,3,B.ger_carvite,false)"); T.J.cont.set('3,45,3',{t:'ger',slots:[PV.novo('carvao',4),Object.assign(PV.novo('celula',1),{c:30})],fogo:7.4,total:20,en:63}); AV("abrirTela('ger','3,45,3')")`,
  hud_luta: `AV("estado('jogo')"); T.J.j.sel=0; T.J.j.fixo='las'; T.J.j.ar=5; T.J.j.vida=4; Object.assign(T.J.lz,{calor:.62,travado:.8,tot:2,tentou:false}); T.J.mobs.push({t:'espreita',d:AV('MOB').espreita,p:[6.5,42,-3.5],vida:9,h:1.6,l:.4},{t:'espreita',d:AV('MOB').espreita,p:[-4.5,43,8.5],vida:9,h:1.6,l:.4}); T.J.alvoMob=T.J.mobs[0]; AV('hud()'); AV('bussola()'); AV('perigo()')`,
  hud_chefe: `AV("estado('jogo')"); { const d=AV('MOB').guardiao; T.J.mobs.push({t:'guardiao',d,p:[6.5,42,-3.5],vida:d.vida*.4,h:3,l:.8}); } AV('hud()'); AV('bussola()'); AV('perigo()'); AV('chefe()')`,
  hud_criativo: `T.J.criativo=true; document.body.classList.add('criativo'); AV("estado('jogo')"); AV('hud()'); AV('bussola()'); AV('perigo()')`,
  fogueira: `T.J.cont.set('30,60,-40',{t:'forno',fogueira:true,slots:[null,PV.novo('tabua',3),PV.novo('carne_assada',1)],fogo:6,total:20,prog:0,xp:0}); AV("abrirTela('forno','30,60,-40')")`,
  fab_refinar: `T.J.cont.set('7,1,1',{t:'forno',fab:true,slots:[PV.novo('ferro_bruto',4),PV.novo('carvao',3),null],fogo:5,total:20,prog:1,xp:0}); AV("abrirTela('forno','7,1,1')")`,
  dica_multi: `AV("abrirTela('mochila')"); document.querySelector('#tela .esp[data-l=inv][data-i="0"]').dispatchEvent(new MouseEvent('mousemove',{clientX:500,clientY:300,bubbles:true}))`,
  dica_comida: `AV("abrirTela('mochila')"); document.querySelector('#tela .esp[data-l=inv][data-i="25"]').dispatchEvent(new MouseEvent('mousemove',{clientX:1200,clientY:700,bubbles:true}))`,
  // O arco da recarga em quatro instantes. O fundo liso é para comparar a foto com a do Godot.
  ...Object.fromEntries([.1, .35, .65, .95].map((v, i) => ['hud_recarga' + i, `AV("estado('jogo')"); T.J.recargaTot=.9; T.J.recarga=.9*(1-${v}); AV('hud()'); AV('mostrarRecarga()')`])),
  hud_dados: `AV("estado('jogo')"); T.J.info=true; AV('hud()'); AV('bussola()')`,
  hud_tiro: `AV("estado('jogo')"); T.J.j.sel=4; T.J.tiro={t:.5}; AV('hud()'); AV('bussola()')`,
  mapa: `AV("abrirTela('mapa')")`, diario: `AV("abrirTela('diario')")`, placa: `T.J.cont.set('6,1,1',{t:'placa',texto:'Mina <norte>'}); AV("abrirTela('placa','6,1,1')")`, roda: `AV("fecharTela()"); AV('abrirRoda()')`,
  pausa: `AV("estado('pausa')"); AV("mostrar('pausa')")`, morte: `AV("estado('morto')"); PV.$('#morte p').textContent='Uma espreita venceu você. Seus itens ficaram no local, e o nível caiu pela metade.'`,
  abertura: `PV.$('#abertura').hidden=false; AV("estado('historia')")`, carga: `PV.$('#abertura').hidden=true; AV("estado('jogo')"); PV.$('#carga').hidden=false; PV.$('#carga p').textContent='Mundo novo'; PV.$('#carga i').style.width='43%'; PV.$('#carga b').textContent='43%'`,
};
const solta = process.env.TERRAVEU_COM_VEZ ? () => {} : await pegar('godot-tela'), a = await abrir(pathToFileURL(jogo).href + '?teste', { L: 1280, A: 720 }), saida = {}, erros = [];
try {
  await a.espera(`window.AV&&window.T&&T.U.uRuido.value&&document.body.classList.contains('ok')`); await a.js(DENTRO + ';0');
  await a.js(`(()=>{ const b=${JSON.stringify(BOTOES)}; document.querySelector('#mundos [data-ir=inicio]').insertAdjacentHTML('beforebegin',b.mundos); document.querySelector('#versao').insertAdjacentHTML('beforebegin',b.sair); const c=document.createElement('style'); c.id='ponte'; c.textContent=${JSON.stringify(PONTE_CSS)}; document.head.append(c); })()`);
  const imagens = await a.js('PV.colher()'), estudio = fonte.match(/id="estudio"><img src="([^"]+)"/)[1];
  gravar('tela/imagens.json', JSON.stringify({ ...imagens, estudio }));
  pagina(await a.js(`[...document.querySelectorAll('style')].filter(s=>s.id!=='congela'&&s.id!=='ponte').map(s=>s.textContent).join('\\n')`), { aparencia: await a.js(`PV.troca(document.querySelector('#aparencia').innerHTML)`) });
  // Larguras de texto, por peso e tamanho: tudo o que é automático depende delas.
  gravar('provas/tela/letras.json', JSON.stringify(await a.js(`(()=>{ const s=document.createElement('span'); s.style.cssText='position:fixed;left:0;top:0;white-space:pre;visibility:hidden'; document.body.append(s); const l=[]; for(const t of ['Multiferramenta do traje','Fogueira 1 · 47 m','Só o que posso fazer','13,4 / 22','Nível 4','ITENS','Voltar','Wi','✕ ✓ ★ ♥ ⚡ ⛊ ⚔ ☠ − × → ●','abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ','0123456789']) for(const w of [500,600,650,700]) for(const f of [11,12,12.5,13,15,17,26,32]){ s.style.font=w+' '+f+'px/1.45 Bahnschrift,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif'; s.textContent=t; const b=s.getBoundingClientRect(); l.push([t,w,f,b.width,b.height]); } s.remove(); return l; })()`)));
  await a.js(`T.criarMundo('Mundo de prova','100',1); T.J.semTrava=true; 0`); await a.espera(`T.J.pronto&&T.J.j&&T.J.m.c.size>20`, 90);
  await a.espera(`T.J.mapa.size>=60`, 60); gravar('provas/tela/ladrilhos.json', JSON.stringify(await a.js(`(()=>{ const B=AV('blocos'), todos=[0,1,2,3].map(t=>{ const u=new Uint8Array(128); for(let i=0;i<64;i++){ const id=t*64+i; u[i]=B[id]?.tex?id:0; u[64+i]=40+i*7%13; } return ['todos'+t,AV('Nucleo').b64(u)]; }); return [...[...T.J.mapa].slice(0,60),...todos].map(([k,v])=>[v,[...AV('ladrilho')(k,v).getContext('2d').getImageData(0,0,8,8).data]]); })()`))); // o mapa de verdade, ponto a ponto
  await a.js(`AV('conferirCarga=()=>{}'); 0`); // só ela devolve J.pronto a true e esconde #carga: sem ela, o jogo fica parado de verdade
  gravar('provas/tela/estado.json', JSON.stringify(await a.js(ESTADO)));
  for (const [L, A] of TAMANHOS) {
    await a.cmd('Emulation.setDeviceMetricsOverride', { width: L, height: A, deviceScaleFactor: 1, mobile: false });
    for (const [n, faz] of Object.entries(CENAS)) try {
      await a.js(`(async()=>{ PV.solta(); document.querySelector('#carga').hidden=true; document.querySelector('#abertura').hidden=true; ${/^(inicio|mundos|novo|opcoes|controles|personagem|atualizacoes|hud\w*|roda|pausa|morte|abertura|carga)$/.test(n) ? `if(T.J.tela) AV("fecharTela()"); ` : ''} if(T.J.roda) AV("fecharRoda(false)"); if(T.J.j) ${ESTADO}; ${faz}; await PV.pausa(${FOTOS ? 700 : 120}); })()`);
      if (/^hud_recarga/.test(n)) { // só a mira e o arco, sem o jogo atrás
        await a.js(`(()=>{ PV.congela(); const s=document.createElement('style'); s.id='liso'; s.textContent='#jogo,#clima,canvas:not([id]){visibility:hidden!important}html,body{background:#5f86a8!important}'; document.head.append(s); })()`); await a.foto(path.join(GERADO, `provas/tela/${n}-${L}.png`)); await a.js(`document.querySelector('#liso').remove(); PV.solta(); 0`);
      }
      if (FOTOS) await a.foto(path.join(GERADO, `provas/tela/${n}-${L}.png`));
      saida[`${n}-${L}`] = await a.js(`(async()=>{ PV.congela(); await PV.pausa(60); return {L:${L},A:${A},corpo:PV.corpo(),caixas:PV.mede()}; })()`);
    } catch (e) { erros.push(n + ': ' + e.message.split('\n')[0]); }
  }
  // Onde o arco se esconde: [caso, aparece?], com a recarga pela metade.
  gravar('provas/tela/recarga.json', JSON.stringify(await a.js(`(()=>{ ${ESTADO}; const J=T.J, e=document.querySelector('#recarga'), b=document.body, l=[], ve=n=>{ AV('mostrarRecarga()'); l.push([n, getComputedStyle(e).display!=='none', e.style.getPropertyValue('--p')]); };
    AV("estado('jogo')"); J.recargaTot=.9; J.recarga=.45; ve('jogo'); J.recarga=0; ve('pronto'); J.recarga=.45; J.criativo=true; ve('criativo'); J.criativo=false; for(const s of ['tela','pausa','morto']){ AV("estado('"+s+"')"); ve(s); } AV("estado('jogo')"); b.classList.add('vistaFrente'); ve('vistaFrente'); b.classList.remove('vistaFrente'); J.recarga=.2997; ve('jogo'); return l; })()`)));
  erros.push(...a.erros);
} finally { await a.fechar(); solta(); }
await tabelas(); for (const k in saida) gravar(`provas/tela/${k}.json`, JSON.stringify(saida[k]));
console.log(Object.keys(saida).length, 'telas medidas;', erros.length ? 'erros: ' + [...new Set(erros)].slice(0, 12).join(' | ') : 'sem erro');
process.exit(0);
