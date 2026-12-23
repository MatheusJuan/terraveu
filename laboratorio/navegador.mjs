// Chrome sem janela, só para as capturas e testes do laboratório. Perfil e porta próprios; fecha apenas o que abriu.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const dorme = ms => new Promise(f => setTimeout(f, ms));

export async function abrir(url, { largura = 1280, altura = 720 } = {}) {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-lab-'));
  const p = spawn(CHROME, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + perfil, `--window-size=${largura},${altura}`, 'about:blank'], { stdio: 'ignore' });
  const arq = path.join(perfil, 'DevToolsActivePort'); for (let i = 0; i < 900 && !fs.existsSync(arq); i++) await dorme(50); if (!fs.existsSync(arq)) { p.kill(); throw new Error('o Chrome de teste não abriu em 45 s'); } await dorme(100);
  const porta = fs.readFileSync(arq, 'utf8').split('\n')[0], alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(f => ws.onopen = f);
  let n = 0; const esp = new Map(), erros = [];
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)?.(d); esp.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) erros.push(d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 900)); };
  const cmd = (method, params = {}) => new Promise(f => { esp.set(++n, f); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url });
  const foto = async (arquivo, clip) => { const r = await cmd('Page.captureScreenshot', { format: arquivo.endsWith('.jpg') ? 'jpeg' : 'png', ...(arquivo.endsWith('.jpg') ? { quality: 90 } : {}), ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); fs.writeFileSync(arquivo, Buffer.from(r.result.data, 'base64')); };
  const espera = async (cond, seg = 60) => { for (let i = 0; i < seg * 10; i++) { if (await js(cond).catch(() => false)) return; if (erros.some(e => /(Syntax|Reference|Type)Error/.test(e))) break; await dorme(100); } throw new Error('não ficou pronto: ' + cond + '\n' + erros.join('\n')); };
  const fechar = async () => { cmd('Browser.close'); for (let i = 0; i < 60 && p.exitCode === null; i++) await dorme(100); if (p.exitCode === null) p.kill(); await dorme(300); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} };
  return { cmd, js, foto, espera, erros, fechar };
}
