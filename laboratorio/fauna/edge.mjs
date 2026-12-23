// Edge sem janela para os testes da fauna: perfil próprio e portas 9601 a 9609. Fecha só o que abriu.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
export const dorme = ms => new Promise(f => setTimeout(f, ms));
export async function abrir(url, { L = 1280, A = 720, porta = +process.env.PORTA || 9601 } = {}) {
  for (; porta <= 9609; porta++) if (!await fetch(`http://127.0.0.1:${porta}/json/version`).then(() => true, () => false)) break; if (porta > 9609) throw new Error('portas da fauna ocupadas');
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-fauna-')), p = spawn(EDGE, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--remote-debugging-port=' + porta, '--user-data-dir=' + perfil, `--window-size=${L},${A}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let alvo; for (let i = 0; i < 600 && !alvo; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page'); } catch {} if (!alvo) await dorme(50); } if (!alvo) throw new Error('o Edge não abriu');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), esp = new Map(), erros = []; await new Promise(f => ws.onopen = f); let n = 0;
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)?.(d); esp.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(d.params.args.map(a => a.description ?? a.value).join(' ').slice(0, 900)); };
  const cmd = (method, params = {}) => new Promise((f, r) => { esp.set(++n, d => d.error ? r(new Error(method + ': ' + d.error.message)) : f(d.result)); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  const espera = async (x, seg = 240) => { for (const t = Date.now(); Date.now() - t < seg * 1000; await dorme(80)) { if (await js(`!!(${x})`).catch(() => false)) return; if (erros.some(e => /(Syntax|Reference|Type)Error/.test(e))) break; } throw new Error('não ficou pronto: ' + x + '\n' + erros.join('\n')); };
  const foto = async (arq, clip) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from((await cmd('Page.captureScreenshot', { format: arq.endsWith('.png') ? 'png' : 'jpeg', ...(arq.endsWith('.png') ? {} : { quality: 90 }), ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data, 'base64')); };
  const fechar = async () => { cmd('Browser.close').catch(() => {}); for (let i = 0; i < 80 && p.exitCode === null; i++) await dorme(100); if (p.exitCode === null) p.kill(); await dorme(300); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch {} };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: L, height: A, deviceScaleFactor: 1, mobile: false }); await cmd('Page.navigate', { url });
  return { cmd, js, espera, foto, erros, fechar };
}
