// Casca desktop: uma janela, os arquivos do jogo e o salvamento. O jogo em si é o terraveu.html da versão web, sem alteração.
const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, session } = require('electron');
const fs = require('node:fs'), path = require('node:path');
const { abrir } = require('./mundos.cjs');

const TESTE = app.commandLine.hasSwitch('teste'), OCULTO = TESTE && app.commandLine.hasSwitch('oculto'), dados = app.commandLine.getSwitchValue('dados');
// No teste, erro vai para o log e encerra. O padrão do Electron é uma caixa de diálogo na tela, que trava o programa.
if (OCULTO) for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, e => { console.error('ERRO NO PROCESSO PRINCIPAL', e); app.exit(70); });

const JOGO = app.isPackaged ? path.join(__dirname, 'jogo') : path.join(__dirname, '..');
const VERSAO = /^## ([\d.]+) \|/m.exec(fs.readFileSync(path.join(JOGO, 'CHANGELOG.md'), 'utf8'))[1];

// Mundos em %APPDATA%\Terraveu\saves; o que é do Chromium fica numa pasta à parte.
app.setPath('userData', dados ? path.resolve(dados) : path.join(app.getPath('appData'), 'Terraveu'));
app.setPath('sessionData', path.join(app.getPath('userData'), 'chromium'));
if (!app.requestSingleInstanceLock()) app.exit();

const ORIGEM = 'app://terraveu';
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, stream: true } }]);
const CSP = "default-src 'none'; script-src 'unsafe-inline' data: blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src 'self'; base-uri 'none'; form-action 'none'";
const ARQUIVOS = { '/terraveu.html': ['terraveu.html', 'text/html; charset=utf-8'], '/musica/tema.mp3': ['musica/tema.mp3', 'audio/mpeg'] };

function servir(pedido) {
  const alvo = ARQUIVOS[new URL(pedido.url).pathname]; if (!alvo) return new Response(null, { status: 404 });
  const corpo = fs.readFileSync(path.join(JOGO, alvo[0])), h = { 'content-type': alvo[1], 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes' };
  // Sem resposta parcial o áudio não volta ao começo quando termina.
  const f = /^bytes=(\d+)-(\d*)$/.exec(pedido.headers.get('range') || ''); if (!f) return new Response(corpo, { headers: { ...h, 'content-length': String(corpo.length) } });
  const de = +f[1], ate = Math.min(f[2] ? +f[2] : Infinity, corpo.length - 1); if (de > ate) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${corpo.length}` } });
  return new Response(corpo.subarray(de, ate + 1), { status: 206, headers: { ...h, 'content-length': String(ate - de + 1), 'content-range': `bytes ${de}-${ate}/${corpo.length}` } });
}

app.whenReady().then(() => {
  const ses = session.defaultSession, base = app.getPath('userData'), armazem = abrir(base), prefs = path.join(base, 'janela.json');
  protocol.handle('app', servir);
  ses.webRequest.onBeforeRequest((d, segue) => segue({ cancel: !/^(app|data|blob|devtools):/.test(d.url) }));
  ses.setPermissionRequestHandler((_, tipo, segue) => segue(tipo === 'pointerLock'));
  ses.setPermissionCheckHandler((_, tipo) => tipo === 'pointerLock');
  Menu.setApplicationMenu(null); // sem os atalhos do menu padrão, que recarregam ou fecham a partida

  // Fotos e vídeos do modo fotografia vão direto para Imagens, sem janela de "salvar como". Nunca por cima de um arquivo que já existe.
  const fotos = dados ? path.join(base, 'fotos') : path.join(app.getPath('pictures'), 'Terraveu');
  ses.on('will-download', (e, item) => {
    const m = /^(terraveu-[\d_-]+)\.(png|webm)$/.exec(item.getFilename()); if (!m) return e.preventDefault();
    try { fs.mkdirSync(fotos, { recursive: true }); let a = path.join(fotos, m[0]); for (let n = 2; fs.existsSync(a); n++) a = path.join(fotos, `${m[1]}-${n}.${m[2]}`); item.setSavePath(a); } catch (x) { console.error(x.message); } // sem a pasta, o Windows pergunta onde salvar
  });

  let cheia = !TESTE; try { cheia = JSON.parse(fs.readFileSync(prefs, 'utf8')).cheia; } catch {}
  const w = new BrowserWindow({ width: 1280, height: 720, useContentSize: true, minWidth: 960, minHeight: 540, show: false, fullscreen: cheia, backgroundColor: '#1a2330', title: 'Terravéu', ...(OCULTO && { x: -20000, y: -20000, focusable: false, skipTaskbar: true }),
    webPreferences: { preload: path.join(__dirname, 'ponte.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: !OCULTO, devTools: !app.isPackaged, autoplayPolicy: 'no-user-gesture-required' } });
  const alternar = () => { w.setFullScreen(!w.isFullScreen()); fs.writeFileSync(prefs, JSON.stringify({ cheia: w.isFullScreen() })); };
  app.on('will-quit', armazem.escoar);
  // No teste, a janela fica fora da tela e sem foco: sem ser exibida, o Chromium quase não gera quadros.
  w.once('ready-to-show', () => OCULTO ? w.showInactive() : w.show());
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', e => e.preventDefault());
  w.webContents.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && t.key === 'F11' && !t.isAutoRepeat) { e.preventDefault(); alternar(); } });
  app.on('second-instance', () => { if (OCULTO) return; if (w.isMinimized()) w.restore(); w.focus(); });

  const daPagina = e => e.senderFrame?.url.startsWith(ORIGEM + '/');
  ipcMain.on('armazem', (e, op, ...a) => { try { if (!daPagina(e) || !['ler', 'gravar', 'apagar'].includes(op) || a.length !== (op === 'gravar' ? 2 : 1) || !a.every(x => typeof x === 'string')) throw new Error('pedido recusado'); e.returnValue = { v: armazem[op](...a) }; } catch (x) { console.error(x.message); e.returnValue = { erro: x.message }; } });
  const filtro = [{ name: 'Mundos do Terravéu', extensions: ['json'] }];
  const acoes = {
    cheia: alternar, sair: () => w.close(),
    exportar() {
      const p = armazem.exportar(VERSAO, TESTE); if (!p.mundos.length) return 'Nenhum mundo para exportar.';
      const a = dialog.showSaveDialogSync(w, { title: 'Exportar mundos', defaultPath: path.join(app.getPath('documents'), 'terraveu-mundos.json'), filters: filtro }); if (!a) return '';
      fs.writeFileSync(a, JSON.stringify(p)); return `${p.mundos.length} mundo(s) exportado(s).`;
    },
    importar() {
      const a = dialog.showOpenDialogSync(w, { title: 'Importar mundos', filters: filtro, properties: ['openFile'] })?.[0]; if (!a) return '';
      return `${armazem.importar(fs.readFileSync(a, 'utf8'), VERSAO, TESTE)} mundo(s) importado(s). Os que já existiam continuam aqui.`;
    },
  };
  ipcMain.handle('janela', (e, op) => { if (!daPagina(e) || !Object.hasOwn(acoes, op)) return ''; try { return acoes[op](); } catch (x) { return 'Não deu certo: ' + x.message; } });
  w.loadURL(`${ORIGEM}/terraveu.html${TESTE ? '?teste' : ''}`);
});
app.on('window-all-closed', () => app.quit());
