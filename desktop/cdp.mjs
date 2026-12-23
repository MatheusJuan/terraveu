// Abre o EXE ou o HTML no Edge e conversa com a página. Só para os testes: nada daqui vai no jogo.
import { spawn } from 'node:child_process'; import fs from 'node:fs';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), dorme = ms => new Promise(f => setTimeout(f, ms));
const EDGE = process.env.EDGE || path.join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'), HTML = pathToFileURL(path.join(AQUI, '../terraveu.html')) + '?teste';
const COMUNS = ['--mute-audio', '--remote-debugging-port=9379', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion'];
// O jogo não usa rede. Um proxy morto garante isso também no navegador, já que o EXE bloqueia sozinho.
const SEM_REDE = ['--proxy-server=127.0.0.1:9', '--proxy-bypass-list=<-loopback>'];

export async function abrir(tipo, perfil, { antes, pagina = HTML, teste = true, exe, tela = true, oculto = true } = {}) {
  const t0 = performance.now();
  // A saída do programa vai para um arquivo ao lado dos dados: é ali que um erro do processo principal aparece.
  fs.mkdirSync(path.dirname(perfil), { recursive: true }); const log = fs.openSync(perfil + '.log', 'w'), p = spawn(tipo === 'exe' ? [exe].flat()[0] : EDGE, tipo === 'exe' ? [...[exe].flat().slice(1), ...COMUNS, ...(teste ? ['--teste'] : []), ...(oculto ? ['--oculto'] : []), '--dados=' + perfil] : [...COMUNS, ...SEM_REDE, ...(oculto ? ['--headless=new'] : []), '--user-data-dir=' + perfil, '--no-first-run', '--no-default-browser-check', '--window-size=1300,820', pagina], { stdio: ['ignore', log, log] }); fs.closeSync(log);
  let alvo; for (let i = 0; i < 300 && !alvo; i++) { try { alvo = (await (await fetch('http://127.0.0.1:9379/json')).json()).find(t => t.type === 'page' && /terraveu\.html|exportar-mundos/.test(t.url)); } catch {} if (p.exitCode === 70) throw new Error('erro no processo principal, ver ' + perfil + '.log'); if (!alvo) await dorme(50); }
  if (!alvo) throw new Error(tipo + ' não abriu');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(f => ws.onopen = f); let n = 0; const esp = new Map(), erros = [];
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) esp.get(d.id)?.(d); else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description); else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') erros.push(d.params.entry.text); };
  ws.onclose = () => { for (const f of esp.values()) f({}); }; // programa fechado não responde mais
  const cmd = (method, params = {}) => new Promise(f => { if (ws.readyState !== 1) return f({}); esp.set(++n, f); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
  const pronto = async () => { for (let i = 0; i < 1200; i++) { if (await js(`document.body?.classList.contains('ok')||!!window.baixar`).catch(() => false)) return; await dorme(25); } throw new Error('jogo não iniciou'); };
  await pronto(); const partida = Math.round(performance.now() - t0);
  await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable'); if (tela) await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  if (antes) { await cmd('Page.addScriptToEvaluateOnNewDocument', { source: antes }); await cmd('Page.reload'); await dorme(400); await pronto(); }
  const fechar = async () => { await cmd('Page.close').catch(() => {}); try { const v = await (await fetch('http://127.0.0.1:9379/json/version')).json(), b = new WebSocket(v.webSocketDebuggerUrl); await new Promise(f => b.onopen = b.onerror = f); b.send('{"id":1,"method":"Browser.close"}'); } catch {} for (let i = 0; i < 100 && p.exitCode === null; i++) await dorme(100); await dorme(500); };
  return { tipo, perfil, js, cmd, erros, partida, fechar, processo: p, ws };
}
