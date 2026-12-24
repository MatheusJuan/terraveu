// Teste do EXE de ponta a ponta, com dados numa pasta à parte. Uso: node teste-exe.mjs <pasta de saída> <Terraveu.exe> [--completo]
// Normalmente nada aparece na tela. O --completo abre a janela na frente e em tela cheia, para conferir mouse preso, tela cheia e perda de foco.
import { execFileSync, spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { abrir as abrirEm, AQUI, dorme } from './cdp.mjs';
const [EXE, COMPLETO] = [path.resolve(process.argv[3]), process.argv.includes('--completo')], abrir = (tipo, perfil, o) => abrirEm(tipo, perfil, { exe: EXE, oculto: !COMPLETO, ...o });
const saida = path.resolve(process.argv[2]), pasta = n => { const p = path.join(saida, n); fs.rmSync(p, { recursive: true, force: true }); return p; }, falhas = [];
const confere = (nome, ok, info = '') => { console.log(ok ? 'ok' : 'FALHOU', nome, ok ? '' : JSON.stringify(info)); if (!ok) falhas.push(nome); };
const carregar = `(async()=>{for(let i=0;i<1500&&!T.J.pronto;i++)await new Promise(f=>setTimeout(f,10));return T.J.pronto})()`;
const clicar = async (a, sel, texto = '') => {
  const r = await a.js(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.offsetParent&&e.textContent.includes(${JSON.stringify(texto)}));if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); if (!r) throw new Error('não achei ' + sel + ' ' + texto);
  for (const type of ['mousePressed', 'mouseReleased']) await a.cmd('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); await dorme(500);
};
const resumo = `JSON.stringify({seed:T.J.seed,ed:[...T.J.ed].map(([k,m])=>[k,[...m].sort((a,b)=>a[0]-b[0])]).sort((a,b)=>a[0]-b[0]),cont:[...T.J.cont],inv:T.J.j.inv,dia:T.J.dia,dif:T.J.dif})`;
const janela = (a, cmd) => execFileSync('powershell', ['-NoProfile', '-Command', `Add-Type -Name J -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindowAsync(System.IntPtr h, int c); [DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();'; $p = Get-Process -Id ${a.processo.pid}; ${cmd}`], { stdio: 'ignore' });
// O Chromium só prende o mouse na janela da frente, e o Windows pode abrir a do teste atrás das outras.
const frente = async (a, mostrar) => { janela(a, `if ($p.MainWindowHandle -ne [W.J]::GetForegroundWindow()) { [W.J]::ShowWindowAsync($p.MainWindowHandle, 6); Start-Sleep -Milliseconds 500; [W.J]::ShowWindowAsync($p.MainWindowHandle, ${mostrar}) }`); await dorme(900); };
// A gravação vai para o disco um pouco depois, e o erro só aparece no salvamento seguinte. Em máquina lenta isso passa de 300 ms: repete até o esperado, por até 15 s.
const salvarAte = esperado => `(async()=>{let r;const fim=performance.now()+15000;do{T.salvar();await new Promise(f=>setTimeout(f,300));const ok=T.salvar();r=ok+','+!document.querySelector('#aviso').hidden}while(r!=='${esperado}'&&performance.now()<fim);return r})()`;
fs.mkdirSync(saida, { recursive: true });

// 1. Um mundo feito no navegador, exportado pela página avulsa sem mexer no original.
const pacote = path.join(saida, 'pacote.json'); let original;
{
  const a = await abrir('html', pasta('perfil-navegador')); try {
    await a.js(`T.criarMundo('Do navegador','2024',1);T.J.semTrava=true;1`); await a.js(carregar);
    original = await a.js(`(()=>{const p=T.J.j.p.map(Math.floor),B=T.Nucleo.B;T.J.dif=0;for(let i=0;i<5;i++)T.por(p[0]+3,p[1]+i,p[2]+3,B.tijolo);T.por(p[0]-3,p[1],p[2]+2,B.bau);T.J.cont.set([p[0]-3,p[1],p[2]+2].join(),{t:'bau',slots:[T.Nucleo.novo('ferro',7),...Array(23).fill(null)]});T.salvar();return ${resumo}})()`);
    await a.js(`T.J.id=null;for(const k of Object.keys(localStorage))if(k.startsWith('terraveu-teste:'))localStorage.setItem(k.replace('-teste',''),localStorage.getItem(k));1`);
    const tudo = `JSON.stringify(Object.entries(localStorage).sort())`, antes = await a.js(tudo);
    await a.cmd('Page.navigate', { url: pathToFileURL(path.join(AQUI, 'exportar-mundos.html')).href }); await dorme(800);
    confere('página de exportação enxerga o mundo do navegador', (await a.js('lista.textContent')).includes('Do navegador, dia 1'), await a.js('lista.textContent'));
    fs.writeFileSync(pacote, await a.js('pacote()')); confere('exportar não altera o navegador', antes === await a.js(tudo));
  } finally { await a.fechar(); }
}
// 2. Importar e exportar pelos botões. Só as janelas de arquivo do Windows são simuladas.
{
  const dados = pasta('dados-dialogos'), casca = path.join(saida, 'casca.cjs'), volta = path.join(saida, 'volta.json');
  fs.writeFileSync(casca, `process.on('uncaughtException',e=>{console.error(e);require('electron').app.exit(70)});const{dialog}=require('electron');dialog.showOpenDialogSync=()=>[${JSON.stringify(pacote)}];dialog.showSaveDialogSync=()=>${JSON.stringify(volta)};require(${JSON.stringify(path.join(AQUI, 'principal.cjs'))});`);
  const a = await abrir('exe', dados, { exe: [createRequire(import.meta.url)('electron'), casca] }); try {
    await clicar(a, '#inicio button', 'Jogar'); await clicar(a, '#mundos button', 'Importar mundos'); await clicar(a, '#mundos button', 'Importar mundos');
    confere('importar duas vezes soma dois mundos', await a.js(`document.querySelectorAll('#lista [data-abrir]').length`) === 2, await a.js(`document.querySelector('#mundos').innerText`));
    await a.cmd('Page.captureScreenshot', { format: 'png' }).then(r => fs.writeFileSync(path.join(saida, 'tela-mundos.png'), Buffer.from(r.result.data, 'base64')));
    await clicar(a, '#mundos button', 'Exportar mundos'); confere('exportar grava o arquivo', JSON.parse(fs.readFileSync(volta, 'utf8')).mundos.length === 2);
    await clicar(a, '#lista [data-abrir]'); await a.js(carregar); confere('mundo do navegador abre igual no desktop', await a.js(resumo) === original, (await a.js(resumo)).slice(0, 300)); confere('sem erros na página (importação)', !a.erros.length, a.erros);
  } finally { await a.fechar(); }
}
// 3. O EXE empacotado.
{
  const dados = pasta('dados-exe'), a = await abrir('exe', dados, { tela: false }); try {
  const oficial = /^## ([\d.]+) \|/m.exec(fs.readFileSync(path.join(AQUI, '..', 'CHANGELOG.md'), 'utf8'))[1]; confere('versão na tela é a oficial', (await a.js(`document.querySelector('#versao small').textContent`)).endsWith(' ' + oficial), oficial);
  confere('página sem Node', await a.js(`typeof process+typeof require+typeof module`) === 'undefinedundefinedundefined');
  confere('internet bloqueada', await a.js(`Promise.all([fetch('https://example.com').then(()=>1,()=>0),new Promise(f=>{const i=new Image;i.onload=()=>f(1);i.onerror=()=>f(0);i.src='https://example.com/a.png'}),window.open('https://example.com')?1:0]).then(r=>r.join())`) === '0,0,0'); a.erros.length = 0;
  confere('tema toca no menu sem precisar de clique', await a.js(`(async()=>{T.OP.musica=.01;await new Promise(f=>setTimeout(f,300));return !T.tema.paused&&T.tema.duration>239})()`), await a.js(`[T.tema.paused,T.tema.duration,T.tema.error?.message]`));
  confere('tema recomeça ao terminar', await a.js(`(async()=>{const t=T.tema;t.currentTime=t.duration-1;for(let i=0;i<100&&!(t.currentTime<5);i++)await new Promise(f=>setTimeout(f,100));return !t.paused&&t.currentTime<5})()`), await a.js(`[T.tema.paused,T.tema.currentTime]`));
  await clicar(a, '#inicio button', 'Jogar'); await clicar(a, '#mundos button', 'Criar mundo'); await a.js(`document.querySelector('#semente').value='2024';1`); await clicar(a, '#novo form button', 'Criar'); await a.js(carregar);
  if (COMPLETO) {
  await frente(a, 9); await a.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: 400, y: 300, button: 'left', buttons: 1, clickCount: 1 }); await a.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 400, y: 300, button: 'left', clickCount: 1 }); await dorme(600);
  confere('mouse preso no jogo', await a.js(`document.pointerLockElement?.id`) === 'jogo' && await a.js('T.J.semTrava') === false, await a.js(`[document.pointerLockElement?.id,T.J.semTrava,T.J.estado]`));
  await a.js(`document.exitPointerLock();1`); await dorme(400); confere('soltar o mouse pausa', await a.js('T.J.estado') === 'pausa');
  const tam = `[innerWidth,innerHeight,screen.width,screen.height]`, antes = await a.js(tam); await clicar(a, '#pausa button', 'Opções'); await clicar(a, '#opcoes button', 'Tela cheia'); await dorme(900); const cheia = await a.js(tam);
  confere('tela cheia da janela', cheia[0] === cheia[2] && cheia[1] === cheia[3] && !(await a.js('!!document.fullscreenElement')), cheia); await clicar(a, '#opcoes button', 'Tela cheia'); await dorme(900); confere('volta ao tamanho anterior', String(await a.js(tam)) === String(antes), [antes, await a.js(tam)]);
  // Minimizar tira o foco, como o Alt+Tab.
  await clicar(a, '#opcoes button', 'Voltar'); await clicar(a, '#pausa button', 'Continuar'); await dorme(1500); const preso = await a.js(`document.pointerLockElement?.id+T.J.estado`); janela(a, '[W.J]::ShowWindowAsync($p.MainWindowHandle, 6)'); await dorme(1200);
  confere('perder o foco solta o mouse e pausa', preso === 'jogojogo' && await a.js(`!document.pointerLockElement&&T.J.estado==='pausa'`), [preso, await a.js(`[document.hasFocus(),document.pointerLockElement?.id,T.J.estado]`)]);
  }
  // Sem placa de vídeo, como na máquina do GitHub, cada quadro demora: conta os quadros, não a velocidade.
  const [quadros, ms] = await a.js(`(async()=>{const n=T.R.quadros,t=performance.now();while(T.R.quadros-n<=8&&performance.now()-t<60000)await new Promise(f=>setTimeout(f,100));return[T.R.quadros-n,Math.round(performance.now()-t)]})()`); confere('jogo desenha sozinho', quadros > 8, [quadros, ms]); console.log(`   ${quadros} quadros em ${ms} ms`);
  const tela = await a.js(`(()=>{const c=document.querySelector('#jogo'),g=T.R.r.getContext(),p=new Uint8Array(c.width*c.height*4);T.quadro(1);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,p);let l=0;const cores=new Set();for(let i=0;i<p.length;i+=4){l+=p[i+1];cores.add(p[i]>>4<<8|p[i+1]>>4<<4|p[i+2]>>4)}return[Math.round(l/(p.length/4)),cores.size]})()`); confere('cena desenhada, não preta', tela[0] > 25 && tela[1] > 60, tela);
  const c = spawn(EXE, ['--teste', '--oculto', '--mute-audio', '--dados=' + dados], { stdio: 'ignore' }); for (let i = 0; i < 100 && c.exitCode === null; i++) await dorme(100); confere('abrir de novo volta para a mesma partida', c.exitCode === 0 && a.processo.exitCode === null && (!COMPLETO || await a.js('!document.hidden')), c.exitCode); if (c.exitCode === null) c.kill();
  await a.cmd('DOMStorage.enable'); const nativo = await a.cmd('DOMStorage.getDOMStorageItems', { storageId: { securityOrigin: 'app://terraveu', isLocalStorage: true } });
  confere('localStorage do Chromium vazio', nativo.result?.entries.length === 0, nativo); const id = await a.js('T.J.id'), arq = path.join(dados, 'saves-teste', `m-${id}.json`); confere('mundo em arquivo', fs.existsSync(arq), arq);
  fs.mkdirSync(arq + '.tmp'); confere('disco com erro mostra o aviso do jogo', await a.js(salvarAte('false,true')) === 'false,true'); fs.rmdirSync(arq + '.tmp'); confere('aviso some quando volta a gravar', await a.js(salvarAte('true,false')) === 'true,false');
  const marca = await a.js(`(()=>{const p=T.J.j.p.map(Math.floor);T.por(p[0]+2,p[1]+3,p[2]+2,T.Nucleo.B.vidro);return JSON.stringify([...T.J.ed].map(([k,m])=>[k,m.size]))})()`), nEd = JSON.parse(marca).reduce((s, [, n]) => s + n, 0);
  confere('sem erros na página', !a.erros.length, a.erros);
  if (COMPLETO) janela(a, '$p.CloseMainWindow()'); else await a.js(`[...document.querySelectorAll('#inicio button')].find(b => b.textContent === 'Sair do jogo').click()`).catch(() => {}); // mesmo caminho do Alt+F4: a casca fecha a janela
  for (let i = 0; i < 200 && a.processo.exitCode === null; i++) await dorme(100);
  confere('fechar a janela encerra', a.processo.exitCode === 0, a.processo.exitCode); const s = JSON.parse(fs.readFileSync(arq, 'utf8')); confere('e salva o último bloco', Object.values(s.ed).reduce((t, e) => t + Buffer.from(e, 'base64').length / 3, 0) === nEd, nEd);
  } finally { if (a.processo.exitCode === null) await a.fechar(); }
  const b = await abrir('exe', dados); try {
    await clicar(b, '#inicio button', 'Jogar'); await clicar(b, '#lista [data-abrir]'); await b.js(carregar); confere('abrir de novo traz o mundo salvo', await b.js(`(()=>{const p=T.J.j.p.map(Math.floor);return [...T.J.ed.values()].some(m=>[...m.values()].includes(T.Nucleo.B.vidro))&&T.J.seed===2024})()`) && !b.erros.length, b.erros);
  } finally { await b.fechar(); }
}
// 4. Como o jogador abre: sem --teste, em tela cheia e com a abertura da história.
if (COMPLETO) {
  const dados = pasta('dados-normal'), a = await abrir('exe', dados, { teste: false, tela: false }); try {
    confere('modo normal abre em tela cheia, sem ganchos de teste', await a.js(`innerWidth===screen.width&&innerHeight===screen.height&&typeof T==='undefined'`), await a.js('[innerWidth,screen.width,innerHeight,screen.height,typeof T]'));
    await clicar(a, '#inicio button', 'Jogar'); await clicar(a, '#mundos button', 'Criar mundo'); await clicar(a, '#novo form button', 'Criar'); await a.js(`(async()=>{for(let i=0;i<1500&&!document.querySelector('#carga').hidden;i++)await new Promise(f=>setTimeout(f,10))})()`);
    await frente(a, 3); await clicar(a, '#acordar'); await dorme(1200); confere('da abertura para o jogo, com o mouse preso', await a.js(`document.body.dataset.estado+document.pointerLockElement?.id`) === 'jogojogo', await a.js(`[document.body.dataset.estado,document.pointerLockElement?.id]`));
    fs.writeFileSync(path.join(saida, 'tela-normal.png'), Buffer.from((await a.cmd('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
    confere('mundo na pasta saves, sem erros', fs.readdirSync(path.join(dados, 'saves')).filter(n => n.endsWith('.json')).length === 2 && !a.erros.length, [fs.readdirSync(path.join(dados, 'saves')), a.erros]);
  } finally { await a.fechar(); }
}
if (!COMPLETO) console.log('não testado neste modo: mouse preso, tela cheia, perda de foco e modo normal (use --completo)');
console.log(falhas.length ? falhas.length + ' falha(s)' : 'tudo certo'); process.exitCode = falhas.length ? 1 : 0;
