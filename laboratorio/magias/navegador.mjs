// Edge sem janela para fotos, vídeos e testes das magias (portas 9671 a 9679) e do Guardião (BASE=9681, até 9689). Perfil descartável; fecha só o que abriu.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { pegar, livre } from './trava.mjs';
const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'; export const dorme = ms => new Promise(f => setTimeout(f, ms));
const BASE = +process.env.BASE || 9671;
const FECHA = 1.2; // GB livres: abaixo disso o navegador fecha sozinho
export async function abrir(html, { largura = 1280, altura = 720, busca = '', perfil } = {}) {
  const solta = await pegar(process.env.FRENTE || (BASE === 9681 ? 'guardiao' : 'magias'));
  let porta = 0; for (let i = 0; i < 9 && !porta; i++) { const p = BASE + (process.pid + i) % 9; /* duas partes juntas começam em portas diferentes */ if (!await fetch(`http://127.0.0.1:${p}/json`).then(() => 1, () => 0)) porta = p; } if (!porta) { solta(); throw new Error(`portas ${BASE} a ${BASE + 8} ocupadas`); };
  const meu = !perfil; perfil ??= fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-magias-'));
  const p = spawn(EDGE, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--disable-extensions', '--disable-component-extensions-with-background-pages', '--disable-background-networking', '--disable-sync', '--disable-features=Translate,msEdgeSidebarV2,msUndersideButton,msHubApps', '--renderer-process-limit=1', '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--allow-file-access-from-files', `--remote-debugging-port=${porta}`, '--user-data-dir=' + perfil, `--window-size=${largura},${altura}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let alvo; for (let i = 0; i < 400 && !alvo; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page'); } catch {} if (!alvo) await dorme(50); } if (!alvo) { p.kill(); solta(); throw new Error('o Edge não abriu'); }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(f => ws.onopen = f); let n = 0; const esp = new Map(), erros = [];
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)?.(d); esp.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 900)); };
  const cmd = (method, params = {}) => new Promise(f => { esp.set(++n, f); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  const espera = async (cond, seg = 90) => { for (const t = Date.now(); Date.now() - t < seg * 1000; await dorme(80)) if (await js(`!!(${cond})`).catch(() => false)) return; throw new Error('não ficou pronto: ' + cond + '\n' + erros.join('\n')); };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  const ir = async (h = html, b = busca) => { await cmd('Page.navigate', { url: pathToFileURL(h) + b }); await dorme(300); }; await ir();
  const imagem = async (q = 90) => Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: q })).result.data, 'base64'), foto = async (arq, q) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, await imagem(q)); return arq; };
  const vigia = setInterval(() => { if (livre() < FECHA) { console.log('memória livre abaixo de ' + FECHA + ' GB: fechei o navegador'); fechar().then(() => process.exit(3)); } }, 2000);
  const fechar = async () => { clearInterval(vigia); cmd('Browser.close'); for (let i = 0; i < 80 && p.exitCode === null; i++) await dorme(100); if (p.exitCode === null) p.kill(); ws.close(); await dorme(400); solta(); if (meu) try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { cmd, js, espera, ir, imagem, foto, erros, fechar, perfil };
}
