// Testes do menu no Edge, sem janela, sobre o jogo já montado. Aceita outro HTML: node teste-menu.mjs tudo caminho.html
//   node teste-menu.mjs           tudo: abertura, falhas e voltas (cada parte também roda sozinha)
//   node teste-menu.mjs abertura  tela de carregamento, progresso, nenhum quadro preto ou vazio, campo de visão, qualidade
//   node teste-menu.mjs falhas    Worker quebrado, sem WebGL, sem cenário, movimento reduzido
//   node teste-menu.mjs voltas    salvamento intacto e 5 idas e voltas entre menu e mundo
//   node teste-menu.mjs recorte   compara cada cenário com a região inteira, sem recorte: acusa buraco e sombra faltando
//   node teste-menu.mjs medir A.html B.html   tempos de abertura, trava da página e quadros por segundo, alternando os dois
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, execFile, execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORTA = +process.env.PORTA || 9479, dorme = ms => new Promise(f => setTimeout(f, ms));
const { CENAS } = createRequire(import.meta.url)('./cenarios.cjs'), modo = process.argv[2] || 'tudo', HTML = path.resolve(process.argv[3] || path.join(AQUI, 'terraveu.html')), SAIDA = path.join(AQUI, 'menu-teste');
fs.mkdirSync(SAIDA, { recursive: true }); fs.writeFileSync(path.join(SAIDA, '.gitignore'), '*\n'); // imagens para conferir a olho, fora do git

async function abrir(L = 1280, A = 720, extras = []) {
  // Outro teste na mesma porta faria um mexer na página do outro: espera a vez e, se ela não vier, desiste. PORTA=9480 node teste-menu.mjs usa outra.
  for (let i = 0; await fetch(`http://127.0.0.1:${PORTA}/json/version`).then(() => 1, () => 0); i++) { if (i > 600) throw new Error(`a porta ${PORTA} está em uso por outro teste`); await dorme(200); }
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-menu-')), p = spawn(EDGE, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + PORTA, ...extras, '--user-data-dir=' + perfil, `--window-size=${L},${A}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  // O Edge anuncia o próprio identificador na saída de erro: só vale a aba do navegador que responde com ele.
  const le = r => fetch(`http://127.0.0.1:${PORTA}/json${r}`).then(r => r.json()); let alvo, aviso = ''; p.stderr.on('data', d => aviso += d);
  for (let i = 0; i < 500 && !alvo; i++) { try { const meu = /ws:\/\/\S+/.exec(aviso)?.[0]; if (meu && (await le('/version')).webSocketDebuggerUrl.endsWith(meu.split('/').at(-1))) alvo = (await le('')).find(t => t.type === 'page'); } catch {} if (!alvo) await dorme(50); }
  if (!alvo) { try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} throw new Error('o Edge não abriu'); }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), esp = new Map(), erros = [], ouvir = {}; await new Promise(f => ws.onopen = f); let n = 0;
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)(d); esp.delete(d.id); } else { ouvir[d.method]?.(d.params); if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(d.params.args.map(a => a.description ?? a.value).join(' ')); } };
  const cmd = (method, params = {}) => new Promise((f, r) => { esp.set(++n, d => d.error ? r(new Error(method + ': ' + d.error.message)) : f(d.result)); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  const espera = async (x, ms = 30000) => { for (const t = performance.now(); performance.now() - t < ms; await dorme(30)) if (await js(`!!(${x})`).catch(() => false)) return; throw new Error('tempo esgotado: ' + x + ' ' + erros + ' | estado: ' + await Promise.race([js(ESTADO).catch(e => e.message), dorme(5000).then(() => 'página sem resposta')])); };
  const tela = (l, a) => cmd('Emulation.setDeviceMetricsOverride', { width: l, height: a, deviceScaleFactor: 1, mobile: false }), foto = async (format = 'png', quality) => Buffer.from((await cmd('Page.captureScreenshot', { format, quality })).data, 'base64');
  const fechar = async () => { ws.close(); try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} await dorme(600); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch {} };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await tela(L, A);
  const ir = (q = '', html = HTML) => cmd('Page.navigate', { url: pathToFileURL(html) + '?teste' + q });
  const antes = source => cmd('Page.addScriptToEvaluateOnNewDocument', { source });
  // Grava todos os quadros que chegam à tela, com a hora de cada um. De cada um: luz e variação da parte direita (que a interface não cobre), quanto ela mudou desde o anterior e quantos pontos âmbar há na tela (a logo).
  const filmar = async () => { const l = []; ouvir['Page.screencastFrame'] = f => { l.push([f.metadata.timestamp, f.data]); cmd('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); }; await cmd('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 480, maxHeight: 270, everyNthFrame: 1 }); return async () => { await cmd('Page.stopScreencast'); return l; }; };
  const resumir = async l => { const o = []; await js('window.ant_=null;0'); for (let i = 0; i < l.length; i += 40) o.push(...await js(`(async()=>{ const o=[]; for(const s of ${JSON.stringify(l.slice(i, i + 40).map(f => f[1]))}){ const i=new Image(); i.src='data:image/jpeg;base64,'+s; await i.decode(); const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(i,0,0); const d=x.getImageData(0,0,i.width,i.height).data,W=i.width,q=[]; let a=0,b=0,n=0,dif=0,amb=0; for(let k=0;k<d.length;k+=4){ const r=d[k],g=d[k+1],z=d[k+2]; if(r>200&&g>120&&g<225&&z<130&&r-z>95) amb++; if((k/4)%W>W*.6){ const v=r*.3+g*.59+z*.11; a+=v; b+=v*v; if(ant_) dif+=Math.abs(v-ant_[n]); q[n++]=v; } } ant_=q; a/=n; o.push([a,Math.sqrt(b/n-a*a),dif/n,amb]); } return o; })()`)); return o.map((v, i) => ({ t: l[i][0], luz: Math.round(v[0]), var: Math.round(v[1]), dif: +v[2].toFixed(1), ambar: v[3] })); };
  return { antes, filmar, resumir, cmd, js, espera, tela, foto, ir, erros, ouvir, fechar };
}
// Para saber onde uma abertura parou.
const ESTADO = `JSON.stringify({s:Math.round(performance.now()/1000),vis:document.visibilityState,ok:document.body.className,etapa:document.querySelector('#carregando p')?.textContent,barra:document.querySelector('#carregando .barra')?.getAttribute('aria-valuenow'),erro:document.querySelector('#falha')?.hidden===false,cena:window.T?.CENA&&[!!T.CENA.c,T.CENA.falta,T.CENA.vistas,T.CENA.malhas.length,!!T.CENA.cerca],quadros:window.T?.R?.quadros,perdido:window.T?.R?.r.getContext().isContextLost()})`;
const falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, ok && !info ? '' : info); if (!ok) falhas.push(nome); };
const PRONTO = "window.T && document.body.classList.contains('ok') && T.CENA.c && !T.CENA.falta", quer = m => modo === 'tudo' || modo === m;
const PRETO = f => f.luz < 28; // o fundo da tela de carregamento (#1a2330) dá 34; preto dá 0
// Congela o que se mexe, para duas imagens da mesma pose poderem ser comparadas ponto a ponto.
const POSE = (p, tempo = 1) => `(async()=>{ const {CENA,R,U,J}=T; window.parado=true; await new Promise(f=>setTimeout(f,60)); Math.random=()=>.99; J.part.length=0; for(let i=0;i<4;i++){ CENA.t=CENA.c.volta*${p}; U.uTempo.value=${tempo}; R.exp=R.expAlvo; T.quadro(1,0); } })()`;
const SEM_TELA = `(()=>{ const s=document.createElement('style'); s.textContent='#menu,#veu,#carregando{display:none!important}'; document.head.append(s); const f=requestAnimationFrame; window.requestAnimationFrame=g=>window.parado?0:f(g); })()`;
// Decodifica duas imagens na própria página e devolve quantos pontos mudaram de verdade.
const COMPARA = (a, b) => `(async()=>{ const le=async s=>{const i=new Image(); i.src='data:image/png;base64,'+s; await i.decode(); const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; const x=c.getContext('2d'); x.drawImage(i,0,0); return x.getImageData(0,0,c.width,c.height).data;}; const a=await le('${a}'),b=await le('${b}'); let n=0,m=0; for(let i=0;i<a.length;i+=4){ const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])); if(d>24) n++; m=Math.max(m,d); } return [n,a.length/4,m]; })()`;

if (modo === 'recorte') {
  const so = process.argv[4], roda = (...a) => new Promise((f, r) => execFile(process.execPath, a, { cwd: AQUI, maxBuffer: 1 << 28 }, (e, o) => e ? r(e) : f(o)));
  const inteiras = await Promise.all(CENAS.map((c, i) => so && so !== c.nome ? '' : roda('-e', `const c=require('./cenarios.cjs'); process.stdout.write(c.assar(c.CENAS[${i}],true).bin.toString('base64'))`))), n = await abrir(1280, 720);
  try {
    for (const [i, c] of CENAS.entries()) {
      if (so && so !== c.nome) continue; const inteira = inteiras[i];
      await n.ir('&cena=' + i); await n.espera(PRONTO); await n.js(SEM_TELA + `; T.R.qualidade('alta'); void 0`);
      // Poses em toda a volta, no campo normal e no máximo que o menu deixa abrir.
      const poses = [[0, 74, 1280, 720], [.13, 100, 1280, 720], [.25, 74, 1280, 720], [.37, 100, 1280, 720], [.5, 74, 1280, 720], [.25, 74, 1720, 540]], tiras = async () => { const l = []; for (const [p, fov, L, A] of poses) { await n.tela(L, A); await n.js(`T.OP.fov=${fov}; dispatchEvent(new Event('resize')); ` + POSE(p)); l.push(await n.foto()); } return l; };
      const antes = await tiras(); await n.js(`window.parado=false; document.querySelector('#cenas').textContent=('- '.repeat(${i})+'${inteira}'); T.menuInicial(); (async()=>{ for(let k=0;k<200&&(!T.CENA.c||T.CENA.falta);k++){ await new Promise(f=>setTimeout(f,20)); T.quadro(1,0); } })()`);
      const depois = await tiras(); for (const k in poses) { const [q, t, m] = await n.js(COMPARA(antes[k].toString('base64'), depois[k].toString('base64'))); confere(`${c.nome}: recorte igual à região inteira, volta ${poses[k][0]}, campo ${poses[k][1]}, ${poses[k][2]}×${poses[k][3]}`, q / t < .0005, `${q} pontos diferentes (${(q / t * 100).toFixed(3)}%), maior diferença ${m}`); if (q) { fs.writeFileSync(path.join(SAIDA, `recorte-${c.nome}-${k}-a.png`), antes[k]); fs.writeFileSync(path.join(SAIDA, `recorte-${c.nome}-${k}-b.png`), depois[k]); } }
    }
    confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); }
}
const SONDA = `window.PR=[]; window.FOV=[]; window.LT=[]; window.pedidos={}; new PerformanceObserver(l=>{ for(const e of l.getEntries()) LT.push([e.startTime,e.duration]); }).observe({type:'longtask',buffered:true});
  { const f=Worker.prototype.postMessage; Worker.prototype.postMessage=function(d,...r){ if(d&&d.t) pedidos[d.t]=(pedidos[d.t]||0)+1; return f.call(this,d,...r); }; }
  { const f=()=>{ const b=document.querySelector('#carregando [role=progressbar]'); if(b){ const v=+b.getAttribute('aria-valuenow'); if(PR.at(-1)!==v) PR.push(v); } if(window.T?.CENA?.c) FOV.push(T.R.cam.fov); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  { let k=0; const f=()=>{ if(document.body?.classList.contains('ok')&&++k===2) return window.OKT=performance.now(); requestAnimationFrame(f); }; requestAnimationFrame(f); }`; // OKT: segundo quadro depois de pronto, quando a página responde de fato
if (quer('abertura')) for (const [i, c] of CENAS.entries()) {
  if (process.argv[4] && process.argv[4] !== c.nome) continue;
  const n = await abrir(); // perfil novo: toda abertura é a primeira
  try {
    await n.antes(SONDA + (i === 1 ? `localStorage.setItem('terraveu-teste:opcoes','{"fov":95}');` : '')); const para = await n.filmar(); await n.ir('&cena=' + i); await n.espera(PRONTO); const foco = await n.js(`[document.activeElement.textContent, document.querySelector('#menu').inert]`); await dorme(1500);
    const q = await n.resumir(await para()), logo = Math.max(...q.slice(0, q.length / 2).map(f => f.ambar)), k = q.findIndex(f => f.ambar > logo * .5), l = q.slice(k), cena = l.findIndex(f => f.luz > 60 && f.var >= 6);
    confere(`${c.nome}: nenhum quadro preto ou vazio`, k >= 0 && cena > 0 && q.slice(q.findIndex(f => !PRETO(f))).every(f => !PRETO(f)) && l.every(f => f.ambar > logo * .5) && l.slice(cena).every(f => f.var >= 6), `${q.length} quadros; menor luz ${Math.min(...l.map(f => f.luz))}, logo sempre na tela (${Math.min(...l.map(f => f.ambar))} a ${Math.max(...l.map(f => f.ambar))} pontos); antes dela (até 18 é a aba vazia do Edge, 34 é o fundo da página): ${q.slice(0, k).map(f => 'luz ' + f.luz).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'nada'}`);
    // Sem relógio: entre a tela de carregamento e o cenário aberto precisa haver vários quadros de meio-tom, sempre clareando. Um congelamento seguido de corte não passa.
    const de = l[Math.max(0, cena - 1)].luz, ate = l.at(-1).luz, meio = l.filter(f => f.luz > de + (ate - de) * .06 && f.luz < ate - (ate - de) * .06).map(f => f.luz); confere(`${c.nome}: abre aos poucos`, meio.length >= 5 && meio.every((v, i) => !i || v >= meio[i - 1] - 1), `${meio.length} quadros de meio-tom: ${meio.join(' ')}`);
    // Um corte seco seria um passo de 100% da transição. Depois de aberto, a câmera anda devagar: mudança grande seria salto de zoom.
    const passo = Math.max(...l.slice(1).map(f => f.dif)) / (ate - de), depois = Math.max(...l.slice(l.findLastIndex(f => f.luz === meio.at(-1)) + 4).map(f => f.dif)); confere(`${c.nome}: sem corte seco nem salto`, passo <= .25 && depois < 3, `maior passo ${Math.round(passo * 100)}% da transição; depois de aberto, no máximo ${depois} de 255 por quadro`);
    const r = await n.js(`({PR, fov:[...new Set(FOV)], op:T.OP.fov, chunks:T.J.m.c.size, ped:JSON.stringify(pedidos), malhas:T.CENA.malhas.length, prog:T.R.r.info.programs.length, mats:Object.keys(T.R.m).length, sobra:!!document.querySelector('#carregando'), trava:[...LT].sort((a,b)=>b[1]-a[1]).slice(0,2).map(l=>Math.round(l[1])+' ms aos '+(l[0]/1000).toFixed(1)+' s').join(' e '), ok:(OKT/1000).toFixed(1)})`);
    confere(`${c.nome}: progresso só sobe, até 100`, r.PR.at(-1) === 100 && r.PR.length > 15 && r.PR.every((v, i) => !i || v > r.PR[i - 1]), `${r.PR.length} valores`); confere(`${c.nome}: entra no campo de visão do jogador`, r.fov.length === 1 && r.fov[0] === r.op, `${r.fov} de ${r.op}`);
    confere(`${c.nome}: desenha sem gerar chunk e sem recompilar shader`, r.chunks === 0 && !/ger|mal|hor/.test(r.ped) && r.malhas > 40 && r.prog <= r.mats, `${r.malhas} malhas, ${r.prog} programas, Workers ${r.ped}, maiores travas ${r.trava}, menu pronto aos ${r.ok} s`);
    confere(`${c.nome}: menu pronto para uso`, foco[0] === 'Jogar' && !foco[1] && !r.sobra && await n.js(`(()=>{ document.activeElement.click(); const v=!document.querySelector('#mundos').hidden; document.querySelector('#mundos [data-ir=inicio]').click(); return v; })()`), foco[0]);
    for (const q of ['baixa', 'ultra', 'media']) { await n.js(`document.querySelector('[data-ir=opcoes]').click(); document.querySelector('[data-op=qual][value=${q}]').click()`); await dorme(q === 'media' ? 100 : 500); confere(`${c.nome}: troca para ${q} no menu`, await n.js(`T.R.nomeQ==='${q}' && T.CENA.malhas.every(o=>o.material===({sol:T.R.m.sol,pla:T.R.m.pla,arv:T.R.m.pla,agu:T.R.m.agua})[o.userData.t])`)); if (q !== 'media') fs.writeFileSync(path.join(SAIDA, `${c.nome}-${q}.jpg`), await n.foto('jpeg', 88)); }
    confere(`${c.nome}: sem erro na página`, !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); }
}
if (quer('falhas')) {
  const casos = [
    ['Worker de textura quebrado: pinta na página e abre igual', `{ const W=Worker, c=URL.createObjectURL, tam={}; window.QUEBRADOS=0; URL.createObjectURL=b=>{ const u=c(b); tam[u]=b.size; return u; }; window.Worker=function(u,...r){ if(tam[u]>document.querySelector('#nucleo').textContent.length+9000){ QUEBRADOS++; throw new Error('teste'); } return new W(u,...r); }; window.Worker.prototype=W.prototype; }`, `${PRONTO} && QUEBRADOS>1`],
    ['sem WebGL 2: mostra a tela de erro, sem ficar presa', `{ const g=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(t,...r){ return /webgl/.test(t)?null:g.call(this,t,...r); }; }`, `!document.querySelector('#falha').hidden && !document.querySelector('#carregando')`],
    ['placa perde o contexto no meio: mostra a tela de erro', `{ const g=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(t,...r){ const c=g.call(this,t,...r); if(/webgl/.test(t)&&c&&!window.perde) window.perde=setTimeout(()=>c.getExtension('WEBGL_lose_context').loseContext(),400); return c; }; }`, `!document.querySelector('#falha').hidden && !document.querySelector('#carregando')`],
    ['erro no laço de quadros: mostra a tela de erro', `{ const f=setInterval(()=>{ if(window.T?.R){ clearInterval(f); T.R.desenhar=()=>{ throw new Error('teste'); }; } },2); }`, `!document.querySelector('#falha').hidden && !document.querySelector('#carregando')`],
    ['cenário ilegível: o menu ainda abre', `delete window.DecompressionStream;`, `window.T && document.body.classList.contains('ok') && !document.querySelector('#carregando') && !document.querySelector('#menu').inert`],
    ['movimento reduzido: abre sem voo da logo', '', PRONTO, true],
  ], n = await abrir(), PINTURA = `(async()=>{ const o=[]; for(const k of ['uTex','uNrm','uAlt','uRuido']) o.push([...new Uint8Array(await crypto.subtle.digest('SHA-256',T.U[k].value.image.data))].join()); return o.join('|'); })()`; let pintura;
  try {
    for (const [nome, script, certo, calmo] of casos) {
      const { identifier } = await n.antes(script + (calmo ? `window.VOO=0; { const a=Element.prototype.animate; Element.prototype.animate=function(k,...r){ if(k.transform) VOO++; return a.call(this,k,...r); }; }` : '')); await n.cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calmo ? 'reduce' : 'no-preference' }] });
      await n.ir(); let ok = true; await n.espera(certo, 15000).catch(() => ok = false); if (calmo) { ok &&= await n.js('VOO===0'); confere('sem Workers as texturas saem idênticas', pintura && pintura === await n.js(PINTURA)); } else if (!pintura && ok) pintura = await n.js(PINTURA); confere(nome, ok, ok ? '' : n.erros.slice(-2).join(' | ')); await n.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    }
  } finally { await n.fechar(); }
}
if (quer('voltas')) {
  // Malha que ainda não passou pela tela não foi para a placa: só as enviadas têm o ouvinte de descarte do three.js.
  const n = await abrir(), QUANTOS = `(()=>{ const i=T.R.r.info.memory, n=T.CENA.malhas.filter(o=>o.geometry._listeners?.dispose?.length).length; return [i.geometries - n, i.textures, n, T.CENA.c?.nome]; })()`, guardado = () => n.js('JSON.stringify(Object.entries(localStorage).sort())'), sair = () => n.js(`window.S0=performance.now(); document.querySelector('[data-faz=sair]').click()`);
  try {
    await n.ir(); await n.espera(PRONTO); await n.js(`T.criarMundo('Teste do menu','77',1)`); await n.espera('T.J.pronto'); await n.js(`T.por(...T.J.j.p.map(Math.floor).map((v,i)=>i===1?v+3:v),T.Nucleo.B.rocha); T.salvar()`); await sair(); await n.espera(PRONTO);
    const antes = await guardado(); await n.ir(); await n.espera(PRONTO); await dorme(1500); confere('salvamento intacto depois de abrir o menu', await guardado() === antes, `${antes.length} caracteres`);
    const id = await n.js(`JSON.parse(localStorage.getItem('terraveu-teste:mundos'))[0].id`), esperas = []; let contas;
    // Cada modelo de criatura vai para a placa uma vez, aos poucos, com o menu aberto: a conta começa com a fila vazia.
    for (let igual = 0, ult = -1; igual < 12;) { const [g] = await n.js(QUANTOS); igual = g === ult ? igual + 1 : 0; ult = g; await dorme(250); } contas = [await n.js(QUANTOS)];
    for (let v = 0; v < 5; v++) {
      await n.js(`T.carregar('${id}')`); await n.espera('T.J.pronto'); await dorme(900);
      const mundo = await n.js(`[T.CENA.malhas.length, T.CENA.c, document.querySelector('#veu').hidden, T.R.sol.children.length === [...T.J.m.c.values()].filter(c=>c.g?.sol).length]`); if (mundo[0] || mundo[1] || !mundo[2] || !mundo[3]) confere(`volta ${v + 1}: cenário solto dentro do mundo`, false, JSON.stringify(mundo));
      const para = v ? 0 : await n.filmar(); await n.js(`T.CENA.pronta=()=>window.S1=performance.now()`); await sair(); await n.espera(PRONTO); esperas.push(Math.round(await n.js('S1-S0')));
      if (para) { await dorme(900); const l = await para(), q = await n.resumir(l); confere('volta do mundo ao menu sem quadro escuro', q.length > 5 && q.every(f => f.luz > 45 && f.var >= 6), `${q.length} quadros, luz ${Math.min(...q.map(f => f.luz))} a ${Math.max(...q.map(f => f.luz))}, maior mudança entre dois quadros ${Math.max(...q.slice(1).map(f => f.dif))}`); [0, .15, .3, .45, .6, .99].forEach((p, i) => fs.writeFileSync(path.join(SAIDA, `volta-${i}.jpg`), Buffer.from(l[Math.min(l.length - 1, Math.floor(p * l.length))][1], 'base64'))); }
      contas.push(await n.js(QUANTOS));
    }
    console.log('       espera na volta, do clique ao cenário:', esperas.join(', '), 'ms');
    confere('5 idas e voltas sem crescer geometrias nem texturas', contas.slice(2).every(c => c[0] === contas[2][0] && c[1] <= contas[2][1]), contas.map(c => `${c[3]}: ${c[0]}+${c[2]} geometrias, ${c[1]} texturas`).join(' | ')); confere('cada volta sorteia outro cenário', contas.every((c, i) => !i || c[3] !== contas[i - 1][3]));
    await n.js(`T.menuInicial(); T.carregar('${id}')`); await n.espera('T.J.pronto'); await dorme(500); confere('entrar no mundo antes de o cenário ficar pronto', await n.js(`!T.CENA.c && !T.CENA.malhas.length && document.querySelector('#veu').hidden`)); await sair(); await n.espera(PRONTO);
    confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); }
}
if (modo === 'medir') {
  // Mesma régua para os dois: primeira tela com a logo, botões respondendo, cenário completo e a maior tarefa que parou a página até ali.
  const htmls = process.argv.slice(3), voltas = +process.env.VOLTAS || CENAS.length;
  for (let v = 0; v < voltas; v++) for (const h of htmls) {
    const n = await abrir(1280, 720, ['--disable-gpu-vsync', '--disable-frame-rate-limit']);
    try {
      await n.antes(SONDA + `window.marcas=[]; setInterval(()=>{ if(window.T) marcas.push([performance.now(), T.CENA?(document.body.classList.contains('ok')?1:0):T.R.sol.children.length]); },30);`); const para = await n.filmar(), t0 = Date.now() / 1000; await n.ir('&cena=' + v % 3, path.resolve(h));
      await n.espera(`window.T && (T.CENA ? document.body.classList.contains('ok') : marcas.length>40 && marcas.at(-1)[1]>60 && marcas.at(-1)[1]===marcas.at(-40)[1])`, 40000); await dorme(900); const q = await n.resumir(await para()), logo = q.find(f => f.ambar > 1500);
      const r = await n.js(`(()=>{ const m=marcas, fim=m.find(x=>x[1]===m.at(-1)[1])[0]; return { nav:performance.timeOrigin/1000, bot:OKT, fim, trava:Math.max(...LT.filter(l=>l[0]<fim).map(l=>l[1])) }; })()`), s = x => (x / 1000 + r.nav - t0).toFixed(2) + ' s';
      const [f, esc] = await n.js(`(async()=>{ const a=T.R.quadros,t=performance.now(); await new Promise(f=>setTimeout(f,3000)); return [(T.R.quadros-a)/(performance.now()-t)*1000, T.R.escala]; })()`);
      console.log(`${path.basename(h)} (${await n.js("T.CENA?.c?.nome||'mundo gerado'")}): logo ${(logo.t - t0).toFixed(2)} s, botões ${s(r.bot)}, cenário completo ${s(r.fim)}, maior trava ${Math.round(r.trava)} ms, ${f.toFixed(0)} quadros/s (escala ${esc})`);
    } finally { await n.fechar(); }
  }
}
if (falhas.length) { console.log('\n' + falhas.length + ' falha(s)'); process.exitCode = 1; }
