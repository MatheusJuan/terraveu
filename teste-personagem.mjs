// Testes da tela Personagem no Edge, sem janela. Monta o jogo em personagem-teste/, fora do git, e testa esse HTML.
//   node teste-personagem.mjs          tudo; ou só uma parte: perfil, mundo, memoria, fluxo, hud. Em paralelo: PORTA=9581 PRONTO=1 (não monta de novo)
//   node teste-personagem.mjs roteiro  teste-navegador.js inteiro com um personagem personalizado (alguns minutos)
//   node teste-personagem.mjs fotos    imagens para conferir a olho, em personagem-teste/
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORTA = +process.env.PORTA || 9579, SAIDA = path.join(AQUI, 'personagem-teste'), NOVO = path.join(SAIDA, 'terraveu-personagem.html'), ANTIGO = path.join(SAIDA, 'terraveu-1.43.0.html'), modo = process.argv[2] || 'tudo', dorme = ms => new Promise(f => setTimeout(f, ms));
fs.mkdirSync(SAIDA, { recursive: true }); fs.writeFileSync(path.join(SAIDA, '.gitignore'), '*\n'); if (!process.env.PRONTO) { fs.cpSync(path.join(AQUI, 'musica'), path.join(SAIDA, 'musica'), { recursive: true }); execFileSync(process.execPath, [path.join(AQUI, 'montar.cjs'), NOVO], { windowsHide: true }); }
// Só mundo e hud precisam da 1.43.0, que vem do histórico do Git: quem baixou o ZIP do GitHub roda as outras partes.
if (['tudo', 'mundo', 'hud'].includes(modo) && !fs.existsSync(ANTIGO)) fs.writeFileSync(ANTIGO, execFileSync('git', ['show', 'b4dbd33:terraveu.html'], { cwd: AQUI, maxBuffer: 1 << 28, windowsHide: true })); // a última sem personagem
const novoPerfil = () => fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-pessoa-')), apagar = p => { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch {} };

async function abrir(perfil, L = 1280, A = 720) {
  const p = spawn(EDGE, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + PORTA, '--user-data-dir=' + perfil, `--window-size=${L},${A}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let alvo; for (let i = 0; i < 300 && !alvo; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json`)).json()).find(t => t.type === 'page'); } catch {} if (!alvo) await dorme(50); }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), esp = new Map(), erros = []; await new Promise(f => ws.onopen = f); let n = 0;
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)?.(d); esp.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(d.params.args.map(a => a.description ?? a.value).join(' ')); };
  const cmd = (method, params = {}) => new Promise((f, r) => { esp.set(++n, d => d.error ? r(new Error(method + ': ' + d.error.message)) : f(d.result)); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  const espera = async (x, ms = 60000) => { for (const t = Date.now(); Date.now() - t < ms; await dorme(60)) if (await js(`!!(${x})`).catch(() => false)) return; throw new Error('tempo esgotado: ' + x + ' ' + erros); };
  const tela = (l, a) => cmd('Emulation.setDeviceMetricsOverride', { width: l, height: a, deviceScaleFactor: 1, mobile: false }), foto = async nome => fs.writeFileSync(path.join(SAIDA, nome + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64'));
  const rato = (type, x, y, buttons = 0) => cmd('Input.dispatchMouseEvent', { type, x, y, button: buttons || type === 'mouseReleased' ? 'left' : 'none', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const clicar = async s => { const [x, y] = await js(`(()=>{ const e=document.querySelector(${JSON.stringify(s)}), r=(e.matches('input[type=radio]')?e.parentElement:e).getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; })()`); await rato('mouseMoved', x, y); await rato('mousePressed', x, y, 1); await rato('mouseReleased', x, y); await dorme(40); };
  const TECLAS = { Tab: 9, Enter: 13, ' ': 32, ArrowLeft: 37, ArrowRight: 39 }, tecla = async (key, modifiers = 0) => { const q = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: TECLAS[key], modifiers }; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...q, ...(key === 'Enter' ? { text: '\r' } : key === ' ' ? { text: ' ' } : {}) }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...q }); await dorme(25); };
  const ir = async (html = NOVO) => { await cmd('Page.navigate', { url: pathToFileURL(html) + '?teste' }); await espera(`document.body?.classList.contains('ok') && window.T && document.title==='Terravéu' && location.pathname.endsWith('${path.basename(html)}')`); };
  // Browser.close grava o localStorage antes de sair; o PID fica de reserva.
  const fechar = async () => { cmd('Browser.close').catch(() => {}); for (let i = 0; i < 80 && p.exitCode === null; i++) await dorme(100); if (p.exitCode === null) try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); } catch {} await dorme(500); };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await tela(L, A); return { cmd, js, espera, tela, foto, rato, clicar, tecla, ir, erros, fechar };
}
const falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, info); if (!ok) falhas.push(nome); }, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const PADRAO = { pele: '#d99a72', cabelo: '#4a2f22', claro: '#dfe4f0', cinza: '#8c93ab', escuro: '#3a3552', acento: '#ffb648', luz: '#8ff0ff', corte: 'curto' };
// Na tela vale o rascunho; fora dela, o que o jogo usa.
const AGORA = `(TP.rascunho || TP.minha)`, SALVO = `JSON.parse(localStorage.getItem('terraveu-teste:opcoes')||'{}').pessoa`, CORTES = `[...document.querySelectorAll('#aparencia [name=corte]')].map(e=>e.value)`, ABERTA = `!document.querySelector('#personagem').hidden`;
const escolher = (campo, valor) => `(()=>{ const e=[...document.querySelectorAll('#aparencia [name=${campo}]')].find(e=>e.type==='color'?${/^#/.test(valor)}&&![...document.querySelectorAll('#aparencia [name=${campo}][type=radio]')].some(r=>r.value==='${valor}'):e.value==='${valor}'); if(e.type==='color') e.value='${valor}'; else e.checked=true; e.dispatchEvent(new Event('input',{bubbles:true})); })()`;

if (modo === 'fotos') {
  const perfil = novoPerfil(), n = await abrir(perfil), so = process.argv[3];
  try {
    await n.ir(); await dorme(5000); await n.foto('0-inicio'); await n.clicar('[data-ir=personagem]'); await dorme(1200);
    const parar = a => n.js(`TP.PREVIA.solta=false; TP.PREVIA.a=${a}`);
    for (const [l, a] of [[1280, 720], [1366, 768], [1920, 1080]]) { await n.tela(l, a); await parar(-.45); await dorme(700); await n.foto(`1-padrao-${l}x${a}`); console.log(l, a, await n.js(`(()=>{ const s=document.querySelector('#personagem'); return [s.scrollHeight, s.clientHeight]; })()`)); }
    await n.tela(1280, 720);
    if (so !== 'padrao') {
      const [c1, c2, c3, c4] = (await n.js(CORTES)).slice(-4), GENTE = { a: [['traje', 'Campina'], ['pele', '#553526'], ['corte', c3], ['cabelo', '#221a22']], b: [['traje', 'Luz do Véu'], ['pele', '#f0bfa2'], ['corte', c1], ['cabelo', '#ff7a5c']], c: [['traje', 'Brasa'], ['pele', '#c08258'], ['corte', c4], ['cabelo', '#7ff0cf']], d: [['traje', 'Geada'], ['pele', '#8a5a3e'], ['corte', c2], ['cabelo', '#c9ccd6']] };
      for (const [k, l] of Object.entries(GENTE)) { for (const [c, v] of l) await n.js(escolher(c, v)); for (const [lado, a] of [['frente', -.45], ['lado', 1.25], ['costas', 2.7]]) { await parar(a); await dorme(350); await n.foto(`2-${k}-${lado}`); } }
    }
    if (so === 'jogo' || !so) {
      for (const [c, v] of [['traje', 'Luz do Véu'], ['pele', '#8a5a3e'], ['corte', 'coque'], ['cabelo', '#ff7a5c']]) await n.js(escolher(c, v)); await n.clicar('[data-pessoa=salvar]');
      await n.js(`T.criarMundo('Foto','2024',1); T.J.semTrava=true`); await n.espera('T.J.pronto'); await dorme(4000); await n.js(`T.J.t=.19; T.J.j.inv[1]=T.Nucleo.novo('pic_ferro'); T.J.j.yaw=2.4; T.J.j.pit=-.05`);
      for (const [nome, sel, vista] of [['1a-multi', 0, 0], ['1a-picareta', 1, 0], ['1a-mao', 2, 0], ['3a-costas', 1, 1], ['3a-frente', 1, 2]]) { await n.js(`T.J.j.sel=${sel}; T.J.vista=${vista}`); await dorme(1100); await n.foto('3-jogo-' + nome); }
      await n.js(`T.J.j.veste=['elmo_ferro','peito_ferro','bota_ferro'].map(k=>T.Nucleo.novo(k)); T.J.j.sel=1; T.J.vista=2`); await dorme(1100); await n.foto('3-jogo-3a-armadura');
    }
    console.log('erros:', n.erros);
  } finally { await n.fechar(); apagar(perfil); }
}
// Com mouse e com teclado de verdade, pelos eventos do navegador; nada de chamar as funções do jogo.
if (modo === 'tudo' || modo === 'perfil') {
  const perfil = novoPerfil(); let n = await abrir(perfil);
  try {
    await n.ir(); const ordem = o => Object.keys(PADRAO).map(k => o?.[k]?.toLowerCase()); confere('sem perfil salvo: padrão', igual(ordem(await n.js(AGORA)), ordem(PADRAO))); confere('abrir o jogo não grava perfil', !(await n.js(SALVO))); const campo = await n.js('T.R.cam.fov');
    // mouse
    await n.clicar('[data-ir=personagem]'); confere('a tela abre com foco no traje marcado', await n.js(`${ABERTA} && document.activeElement.value==='Cápsula 07'`));
    for (const s of ['[name=traje][value=Geada]', '[name=pele][value="#6f4631"]', '[name=corte][value=longo]', '[name=cabelo][value="#7ff0cf"]']) await n.clicar('#aparencia ' + s);
    const geada = { pele: '#6f4631', cabelo: '#7ff0cf', corte: 'longo', claro: '#cfe2f2', cinza: '#6f90b8', escuro: '#2a3b5e', acento: '#5fd0e8', luz: '#eaffff' };
    confere('mouse: traje, pele, corte e cabelo', igual(ordem(await n.js(AGORA)), ordem(geada)));
    const a0 = await n.js('TP.PREVIA.a'); await dorme(400); const a1 = await n.js('TP.PREVIA.a'); await n.rato('mouseMoved', 900, 360); await n.rato('mousePressed', 900, 360, 1); await n.rato('mouseMoved', 1000, 360, 1); await n.rato('mouseReleased', 1000, 360); await dorme(150); const a2 = await n.js('TP.PREVIA.a'); await dorme(400);
    confere('gira sozinha, arrastar gira e depois ela fica onde foi deixada', a1 > a0 && a2 - a1 > 1 && await n.js('TP.PREVIA.a') === a2, [a0, a1, a2].map(v => v.toFixed(2)).join(' '));
    await n.clicar('#personagem [data-ir=inicio]'); confere('Voltar sem salvar descarta', igual(ordem(await n.js(AGORA)), ordem(PADRAO)) && !(await n.js(SALVO)) && await n.js(`!document.querySelector('#inicio').hidden`));
    // só teclado: do menu até salvar
    const ate = async s => { for (let i = 0; i < 45; i++) { if (await n.js(`document.activeElement.matches(${JSON.stringify(s)})`)) return true; await n.tecla('Tab'); } return false; }, foco = `(()=>{ const e=document.activeElement, v=e.type==='radio'?e.nextElementSibling:e, c=getComputedStyle(v); return e.matches(':focus-visible') && c.outlineStyle==='solid' && parseFloat(c.outlineWidth)>=2; })()`, visivel = [];
    await ate('[data-ir=personagem]'); await n.tecla('Enter'); await n.tecla('ArrowRight'); visivel.push(await n.js(foco)); await ate('[name=pele]'); await n.tecla('ArrowRight'); visivel.push(await n.js(foco)); await ate('[name=corte]'); await n.tecla('ArrowLeft'); visivel.push(await n.js(foco));
    await ate('[name=cabelo][type=radio]'); await n.tecla('ArrowRight'); visivel.push(await n.js(foco)); await ate('[type=color][name=cabelo]'); visivel.push(await n.js(foco)); const campina = { pele: '#c08258', cabelo: '#8a5c3a', corte: (await n.js(CORTES)).at(-1), claro: '#ece4cf', cinza: '#7fae93', escuro: '#2f5246', acento: '#ff7a5c', luz: '#b8ffd0' };
    confere('teclado: setas trocam traje, pele, corte e cabelo', igual(ordem(await n.js(AGORA)), ordem(campina)), JSON.stringify(await n.js(AGORA)));
    await ate('#girar'); visivel.push(await n.js(foco)); await n.foto('4-foco-girar'); const g0 = await n.js(`document.activeElement.ariaValueNow`); for (let i = 0; i < 3; i++) await n.tecla('ArrowRight'); const g1 = await n.js(`document.activeElement.ariaValueNow`); confere('teclado: setas giram a prévia', Math.abs((g1 - g0 + 360) % 360 - 45) < 2, `${g0} → ${g1} graus`);
    confere('foco visível em todos os controles', visivel.every(Boolean), visivel.join(' ')); await n.tecla('Tab', 8); await n.tecla('Tab', 8); await n.tecla('Tab', 8); const noSalvar = await n.js(`document.activeElement.dataset.pessoa`); await n.tecla('Enter'); await dorme(150);
    confere('teclado: Salvar grava e volta ao início', noSalvar === 'salvar' && igual(ordem(await n.js(SALVO)), ordem(campina)) && await n.js(`!document.querySelector('#inicio').hidden`)); confere('perfil pequeno, sem índices', JSON.stringify(await n.js(SALVO)).length < 200, JSON.stringify(await n.js(SALVO)).length + ' caracteres');
    await dorme(900); confere('o campo de visão volta ao do menu', await n.js(`Math.abs(T.R.cam.fov-${campo})<.01 && T.U.uMao.value<.01`), await n.js('T.R.cam.fov'));
    const erros1 = n.erros; await n.fechar(); n = await abrir(perfil); await n.ir(); confere('fechar o navegador e reabrir mantém', igual(ordem(await n.js(AGORA)), ordem(campina)));
    // cor livre, restaurar, gravação recusada
    await n.clicar('[data-ir=personagem]'); await n.js(escolher('cabelo', '#123456')); await n.js(escolher('acento', '#00ff88')); confere('cor livre no cabelo e nos detalhes', await n.js(`TP.rascunho.cabelo==='#123456' && TP.rascunho.acento==='#00ff88' && TP.minha.cabelo==='#8a5c3a' && !document.querySelector('[name=cabelo]:checked,[name=traje]:checked')`));
    await n.js(`window.set0=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new Error('cheio')}`); await n.clicar('[data-pessoa=salvar]'); confere('sem espaço: avisa, continua na tela e não finge que salvou', await n.js(`${ABERTA} && /Não foi possível salvar/.test(document.querySelector('#erroMenu').textContent) && T.OP.pessoa.cabelo==='#8a5c3a'`)); await n.foto('4-aviso-sem-espaco'); await n.js('Storage.prototype.setItem=set0');
    await n.clicar('[data-pessoa=padrao]'); confere('Restaurar mostra o padrão sem gravar', igual(ordem(await n.js(AGORA)), ordem(PADRAO)) && igual(ordem(await n.js(SALVO)), ordem(campina)) && await n.js(`document.querySelector('[name=traje]:checked').value==='Cápsula 07'`)); await n.clicar('[data-pessoa=salvar]'); await n.ir(); confere('Restaurar e salvar volta ao padrão', igual(ordem(await n.js(AGORA)), ordem(PADRAO)));
    // perfis estragados: campo ruim cai no padrão, campo bom fica
    const RUINS = [['nulo', null, {}], ['texto', 'oi', {}], ['lista', [1, 2], {}], ['número', 7, {}], ['vazio', {}, {}], ['só pele', { pele: '#6F4631' }, { pele: '#6f4631' }], ['cores ruins', { pele: 'red', cabelo: '#fff', claro: '#12345g', cinza: 5, escuro: null, acento: ['#ffffff'], luz: { a: 1 }, corte: 'longo' }, { corte: 'longo' }], ['corte herdado', { corte: 'constructor', cabelo: '#7ff0cf' }, { cabelo: '#7ff0cf' }], ['corte índice', { corte: 2 }, {}], ['injeção', { pele: '#ffffff"><img src=x onerror=erro()>', corte: '__proto__' }, {}], ['campo a mais', { extra: 'x', luz: '#ff7a5c' }, { luz: '#ff7a5c' }]];
    const saiu = await n.js(`(${JSON.stringify(RUINS)}).map(([,v])=>TP.aparenciaValida(v))`), errados = RUINS.filter(([, , bom], i) => !igual(ordem(saiu[i]), ordem({ ...PADRAO, ...bom })) || Object.keys(saiu[i]).length !== 8); confere(`${RUINS.length} perfis estragados caem no padrão, campo a campo`, !errados.length, errados.map(e => e[0]).join());
    for (const cru of [`{"som":0.3,"pessoa":{"pele":"x","corte":"coque"}}`, `{quebrado`]) { await n.js(`T.J.id=null; localStorage.setItem('terraveu-teste:opcoes', ${JSON.stringify(cru)})`); await n.ir(); confere('abrir com opções estragadas: ' + cru.slice(0, 24), igual(ordem(await n.js(AGORA)), ordem({ ...PADRAO, ...(cru.includes('coque') ? { corte: 'coque' } : {}) })) && await n.js('T.OP.som') === (cru.includes('0.3') ? .3 : .7)); }
    // movimento reduzido: parada até ser girada
    await n.cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await n.clicar('[data-ir=personagem]'); await dorme(300); const POSE = `JSON.stringify([TP.PREVIA.a, Object.values(TP.vestidos.get(TP.PARADA).M).map(m=>m.elements)])`, p0 = await n.js(POSE); await dorme(700); const p1 = await n.js(POSE); await n.js(`document.querySelector('#girar').focus()`); await n.tecla('ArrowRight'); await dorme(100); confere('movimento reduzido: parada até ser girada', p0 === p1 && await n.js(POSE) !== p1); await n.foto('4-movimento-reduzido');
    confere('sem erro na página', !n.erros.length && !erros1.length, [...erros1, ...n.erros].join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
// O mundo é criado pela 1.43.0, a última versão sem personagem.
if (modo === 'tudo' || modo === 'mundo') {
  const perfil = novoPerfil(), n = await abrir(perfil);
  try {
    await n.ir(ANTIGO); confere('a versão antiga não conhece o personagem', await n.js(`!window.TP && !document.querySelector('#personagem')`));
    await n.js(`T.criarMundo('Antigo','2024',1); T.J.semTrava=true`); await n.espera('T.J.pronto'); await n.js(`(()=>{ const {J,Nucleo:N}=T, p=J.j.p.map(Math.floor); for(let i=2;i<6;i++) T.por(p[0]+i,p[1]+3,p[2],N.B.rocha); J.j.inv[3]=N.novo('carvao',7); J.j.xp=5; J.t=.2; })()`); await dorme(500);
    await n.js(`document.querySelector('[data-faz=sair]').click()`); const id = await n.js(`JSON.parse(localStorage.getItem('terraveu-teste:mundos'))[0].id`), MUNDO = `localStorage.getItem('terraveu-teste:m:${id}')+localStorage.getItem('terraveu-teste:mundos')`, antes = await n.js(MUNDO);
    await n.ir(); await n.clicar('[data-ir=personagem]'); await n.js(escolher('traje', 'Brasa')); await n.js(escolher('corte', 'coque')); await n.clicar('[data-pessoa=salvar]'); confere('personalizar não toca no mundo salvo', await n.js(MUNDO) === antes, antes.length + ' caracteres');
    // Compara o que foi lido do salvamento antes de o jogo começar a andar.
    const lido = await n.js(`(()=>{ const s=JSON.parse(localStorage.getItem('terraveu-teste:m:${id}')); T.carregar('${id}'); T.J.semTrava=true; const J=T.J, dif=Object.keys(s.j).filter(k=>JSON.stringify(s.j[k])!==JSON.stringify(J.j[k])), ed=Object.values(s.ed).join().length>0 && Object.keys(s.ed).every(k=>J.ed.has(+k)); return [dif, ed, s.seed===J.seed, s.t===J.t, s.dia===J.dia, Object.keys(s).sort().join()]; })()`); confere('mundo antigo abre idêntico', !lido[0].length && lido.slice(1, 5).every(Boolean), JSON.stringify(lido[0]));
    await n.espera('T.J.pronto'); confere('blocos colocados continuam lá', await n.js(`(()=>{ const s=JSON.parse(localStorage.getItem('terraveu-teste:m:${id}')).j.p.map(Math.floor); return [2,3,4,5].every(i=>T.J.m.get(s[0]+i,s[1]+3,s[2])===T.Nucleo.B.rocha); })()`));
    await n.js('T.salvar()'); confere('o formato do mundo não mudou', await n.js(`Object.keys(JSON.parse(localStorage.getItem('terraveu-teste:m:${id}'))).sort().join()`) === lido[5] && !/pessoa|coque/.test(await n.js(`localStorage.getItem('terraveu-teste:m:${id}')`)));
    confere('o personagem salvo entra no mundo', await n.js(`TP.minha.corte==='coque' && TP.minha.claro==='#4a4d5c'`)); await n.js(`document.querySelector('[data-faz=sair]').click()`); await dorme(300);
    await n.ir(ANTIGO); await n.js(`T.OP.som=.4; T.J.semTrava=true; localStorage.setItem('terraveu-teste:opcoes',JSON.stringify(T.OP))`); await n.js(`T.carregar('${id}')`); await n.espera('T.J.pronto'); confere('a versão antiga ainda abre o mundo e guarda o perfil', await n.js(`${SALVO}.corte`) === 'coque');
    confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
if (modo === 'tudo' || modo === 'memoria') {
  const perfil = novoPerfil(), n = await abrir(perfil);
  try {
    // O terreno do menu entra e sai sozinho: fica fora da conta. As esculturas que o menu prepara aos poucos precisam ter acabado.
    await n.ir(); const CONTA = `(()=>{ const i=T.R.r.info.memory, terreno=['sol','pla','agu','vid','lon'].reduce((s,k)=>s+T.R[k].children.filter(o=>o.geometry._listeners?.dispose?.length).length,0); return [i.geometries-terreno, i.textures, TP.criadas.length, T.R.pec.children.length]; })()`;
    let igualHa = 0, ult = ''; for (let i = 0; i < 200 && igualHa < 12; i++) { const c = String(await n.js(CONTA)); igualHa = c === ult ? igualHa + 1 : 0; ult = c; await dorme(150); }
    // Uma cor por quadro desenhado: malha que nunca foi desenhada não aparece na conta do three.js.
    const VOLTAS = solta => `(async()=>{ const {TP,T}=window, conta=()=>${CONTA}, cor=i=>'#'+((i*2654435761)>>>8&0xffffff).toString(16).padStart(6,'0'), l=[]; const e=document.querySelector('#aparencia [type=color][name=acento]'), c=[...document.querySelectorAll('#aparencia [name=corte]')];
      for(let i=0;i<50;i++){ ${solta ? '' : 'TP.vestidos.delete(TP.PARADA);'} e.value=cor(i+1); e.dispatchEvent(new Event('input',{bubbles:true})); const r=c[i%c.length]; r.checked=true; r.dispatchEvent(new Event('input',{bubbles:true})); T.quadro(1); l.push(conta()); } return [l]; })()`;
    const inicio = await n.js(CONTA); await n.clicar('[data-ir=personagem]'); await dorme(600); await n.js(escolher('acento', '#0a0b0c')); await dorme(300);
    // A primeira troca solta também as malhas do mundo, que o menu tinha preparado: a conta começa depois dela.
    const base = await n.js(CONTA), [l] = await n.js(VOLTAS(true)), [solto, esculpir] = await n.js(`(()=>{ const m=[[],[]]; for(let i=0;i<15;i++){ let t=performance.now(); T.quadro(1); T.R.r.getContext().finish(); m[0].push(performance.now()-t); TP.trajar({acento:'#0000'+(i+10)}); t=performance.now(); T.quadro(1); T.R.r.getContext().finish(); m[1].push(performance.now()-t); T.quadro(1); } return m.map(l=>l.sort((a,b)=>a-b)[7]); })()`); // Um corte pode ter uma malha a mais que outro: cada volta pelos cortes tem de repetir a conta da volta anterior.
    const C = (await n.js(CORTES)).length, geo = l.map(c => c[0]); confere('50 trocas de cor e corte sem crescer geometrias nem texturas', l.slice(C).every((c, i) => igual(c, l[i])), `geometrias ${base[0]} → ${l[49][0]} (de ${Math.min(...geo)} a ${Math.max(...geo)} conforme o corte), texturas ${base[1]} → ${l[49][1]}, malhas ${base[2]} → ${l[49][2]}; quadro no menu: ${solto.toFixed(1)} ms sem troca, ${esculpir.toFixed(1)} ms com troca`);
    const usadas = `(()=>{ let b=0; for(const o of TP.criadas) b+=o.instanceMatrix.array.byteLength; return b; })()`, bytes = await n.js(usadas); await n.js(`(async()=>{ for(let i=0;i<10;i++){ TP.trajar({acento:'#00000'+i}); T.quadro(1); } })()`); confere('a memória das instâncias também não cresce', await n.js(usadas) === bytes, bytes + ' bytes');
    await n.clicar('#personagem [data-ir=inicio]'); await dorme(700); const fim = await n.js(CONTA); confere('ao sair, a conta é a mesma de antes de abrir a tela', igual(fim, inicio), `${inicio} → ${fim}`); await n.clicar('[data-ir=personagem]'); await dorme(300);
    const [ruim] = await n.js(VOLTAS(false)); confere('controle: sem soltar, o teste acusa o vazamento', ruim[49][0] > base[0] + 500, `geometrias ${base[0]} → ${ruim[49][0]}`);
    confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
// A HUD, ponto a ponto, contra a da 1.54.0, com a cena escondida.
if (modo === 'tudo' || modo === 'hud') {
  const OFICIAL = path.join(SAIDA, 'terraveu-1.54.0.html'); if (!fs.existsSync(OFICIAL)) fs.writeFileSync(OFICIAL, execFileSync('git', ['show', 'f5a0bc6:terraveu.html'], { cwd: AQUI, maxBuffer: 1 << 28, windowsHide: true }));
  const perfil = novoPerfil(), n = await abrir(perfil);
  try {
    const HUD = async () => { await n.js(`T.criarMundo('Hud','2024',1); T.J.semTrava=true; T.J.dif=0`); await n.espera('T.J.pronto'); for (let igualHa = 0, ult = -1; igualHa < 10;) { const c = await n.js('T.J.m.c?.size ?? T.R.sol.children.length'); igualHa = c === ult ? igualHa + 1 : 0; ult = c; await dorme(150); } await n.js(`(()=>{ const {J,Nucleo:N}=T, j=J.j; ['pic_ferro','tabua','lanterna'].forEach((k,i)=>j.inv[i]=N.novo(k,i?9:1)); j.vida=13; j.fome=8; j.tick=0; window.requestAnimationFrame=()=>0; J.mobs.length=0; J.t=.2; T.quadro(90); document.head.insertAdjacentHTML('beforeend','<style>#jogo{visibility:hidden}*{animation:none!important;transition:none!important}</style>'); })()`); await dorme(400); const r = (await n.cmd('Page.captureScreenshot', { format: 'png' })).data; await n.foto('5-hud-' + (await n.js('!!window.TP') ? 'nova' : 'oficial')); return r; };
    await n.ir(OFICIAL); const oficial = await HUD(); await n.ir(); const nova = await HUD();
    const [fora, maior, vivos] = await n.js(`(async()=>{ const ler=async b=>{ const i=new Image; i.src='data:image/png;base64,'+b; await i.decode(); const c=new OffscreenCanvas(i.width,i.height).getContext('2d'); c.drawImage(i,0,0); return c.getImageData(0,0,i.width,i.height).data; }, a=await ler('${oficial}'), b=await ler('${nova}'); let fora=0, maior=0, vivos=0; for(let i=0;i<a.length;i++){ const d=Math.abs(a[i]-b[i]); if(d>12) fora++; maior=Math.max(maior,d); if(i%4===0&&Math.abs(a[i]-a[0])>12) vivos++; } return [fora, maior, vivos]; })()`);
    confere('HUD igual à oficial', !fora && vivos > 20000, `${fora} pontos fora da tolerância, maior diferença ${maior} de 255, ${vivos} pontos de HUD`); confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
// Do carregamento ao mundo e de volta, só com cliques.
if (modo === 'tudo' || modo === 'fluxo') {
  const perfil = novoPerfil(), n = await abrir(perfil);
  try {
    await n.ir(); await dorme(900); const cena = await n.js(`typeof T.CENA==='object' && T.CENA.vistas>0 && !document.querySelector('#carregando')`); confere('menu novo abre com o cenário pronto', cena);
    await n.clicar('[data-ir=personagem]'); for (const s of ['[name=traje][value=Brasa]', '[name=pele][value="#6f4631"]', '[name=corte][value=longo]', '[name=cabelo][value="#7ff0cf"]']) await n.clicar('#aparencia ' + s); await dorme(900); confere('a prévia aperta o campo de visão sobre o cenário', await n.js('T.R.cam.fov<36')); await n.clicar('[data-pessoa=salvar]');
    // Em tela ultralarga, com o campo no máximo, o cenário limita o campo de visão: a prévia parte desse limite e devolve o mesmo valor.
    await n.tela(3440, 1440); await n.js('T.OP.fov=100;0'); await dorme(1200); const largo = await n.js('T.R.cam.fov'); await n.clicar('[data-ir=personagem]'); await dorme(1500); const perto = await n.js('T.R.cam.fov'); await n.foto('5-ultralarga'); await n.clicar('#personagem [data-ir=inicio]'); await dorme(1800); const volta = await n.js('T.R.cam.fov'); confere('tela ultralarga: a prévia aperta e devolve o limite do cenário', largo < await n.js('T.OP.fov') && perto < 36 && Math.abs(volta - largo) < .05, [largo, perto, volta].map(v => v.toFixed(1)).join(' → ')); await n.js('T.OP.fov=74;0'); await n.tela(1280, 720); await dorme(900);
    await n.clicar('[data-ir=mundos]'); await n.clicar('[data-ir=novo]'); await n.js(`document.querySelector('#novo form').requestSubmit()`); await n.espera('T.J.pronto && T.J.j'); await n.js('T.J.semTrava=true'); await dorme(700);
    confere('Jogar: o perfil salvo vale no mundo', await n.js(`TP.minha.corte==='longo' && TP.minha.claro==='#4a4d5c'`) && await n.js(`TP.minha.pele==='#6f4631'`)); confere('sem cenário do menu dentro do mundo', await n.js(`!T.CENA.malhas.length && T.R.cam.fov>60 && T.U.uMao.value<1`)); await n.foto('5-jogo');
    await n.js(`document.querySelector('[data-faz=sair]').click()`); await n.espera(`!document.querySelector('#menu').hidden && !T.J.j && T.CENA.c && !T.CENA.falta`); await dorme(800); await n.clicar('[data-ir=personagem]'); await dorme(500); confere('voltar ao menu: o personagem salvo continua marcado', await n.js(`${ABERTA} && document.querySelector('[name=traje]:checked').value==='Brasa' && document.querySelector('[name=corte]:checked').value==='longo'`)); await n.foto('5-volta');
    const chaves = await n.js('Object.keys(localStorage)'); confere('só grava no espaço de teste', chaves.every(k => k.startsWith('terraveu-teste:')), chaves.length + ' chaves'); confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
if (modo === 'roteiro') { // o roteiro do jogo inteiro, com um personagem já personalizado
  const perfil = novoPerfil(), n = await abrir(perfil), fonte = fs.readFileSync(path.join(AQUI, 'teste-navegador.js'), 'utf8').replace(/^[\s\S]*?export default /, '');
  try {
    await n.ir(); await n.clicar('[data-ir=personagem]'); for (const [c, v] of [['traje', 'Brasa'], ['pele', '#553526'], ['corte', 'coque'], ['cabelo', '#7ff0cf']]) await n.js(escolher(c, v)); await n.clicar('[data-pessoa=salvar]');
    const r = await n.js(`(${fonte})()`); confere('roteiro do jogo', !r.falhas.length, `${r.certos} de ${r.total} ${JSON.stringify(r.falhas).slice(0, 900)}`); confere('sem erro na página', !n.erros.length, n.erros.join(' | '));
  } finally { await n.fechar(); apagar(perfil); }
}
if (falhas.length) { console.log('\n' + falhas.length + ' falha(s)'); process.exitCode = 1; }
