// Edge sem janela para as capturas e os testes dos objetos. Porta sorteada pelo próprio Edge ou dada em PORTA, perfil descartável; fecha só o que abriu.
// Serve os HTML num endereço local único, para a versão antiga e a nova enxergarem o mesmo salvamento de teste.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', dorme = ms => new Promise(f => setTimeout(f, ms));
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), ANTES = process.env.ANTES;

// rapido: não desenha fora das fotos, para os testes de regra não disputarem a placa de vídeo.
export async function abrir({ largura = 960, altura = 720, rapido = false, porta = +process.env.PORTA || 0 } = {}) {
  // Sem DEPOIS, monta o que está em src/ num arquivo descartável: o terraveu.html da raiz não é usado nem alterado.
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-obj-')), depois = process.env.DEPOIS || path.join(perfil, 'terraveu.html'); if (!process.env.DEPOIS) execFileSync(process.execPath, [path.join(AQUI, '..', 'montar.cjs'), depois]);
  const paginas = { '/depois': depois, '/antes': ANTES, '/teste-navegador.js': path.join(AQUI, '..', 'teste-navegador.js') };
  const sv = http.createServer((q, r) => { const c = q.url.split('?')[0], a = paginas[c] || (/^\/musica\/[\w.-]+$/.test(c) && path.join(AQUI, '..', c)); if (!a || !fs.existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { js: 'text/javascript; charset=utf-8', html: 'text/html; charset=utf-8' }[a.split('.').pop()] || 'audio/mpeg' }); fs.createReadStream(a).pipe(r); });
  await new Promise(f => sv.listen(0, '127.0.0.1', f)); const base = `http://127.0.0.1:${sv.address().port}`;
  const p = spawn(EDGE, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + porta, '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--user-data-dir=' + perfil, `--window-size=${largura},${altura}`, 'about:blank'], { stdio: 'ignore' });
  const arq = path.join(perfil, 'DevToolsActivePort'), achar = async f => { for (let i = 0; i < 900; i++) { try { const alvo = (await (await fetch(`http://127.0.0.1:${porta || fs.readFileSync(arq, 'utf8').split('\n')[0]}/json`)).json()).find(f); if (alvo) return alvo; } catch {} await dorme(50); } throw new Error('o Edge não abriu'); };
  const pagina = async alvo => {
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(f => ws.onopen = f);
  let n = 0; const esp = new Map(), erros = [];
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { esp.get(d.id)?.(d); esp.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 900)); };
  const cmd = (method, params = {}) => new Promise(f => { esp.set(++n, f); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  // Abre o jogo no salvamento de teste e assume o relógio: nada anda sem T.quadro ou T.simular.
  const ir = async v => {
    await cmd('Page.navigate', { url: `${base}/${v}?teste` });
    for (let i = 0; ; i++) { if (await js(`location.pathname==='/${v}'&&!!window.T&&document.body.classList.contains('ok')`).catch(() => false)) break; if (i > 600) throw new Error('não abriu: ' + erros.join('\n')); await dorme(100); }
    await js(`T.R.qualidade('alta'); T.OP.qual='alta'; window.requestAnimationFrame=()=>0; if(${rapido}) T.R.desenhar=()=>{}; window.espera=async()=>{ for(let i=0;i<1500&&!T.J.pronto;i++){ T.quadro(1); await new Promise(f=>setTimeout(f,10)); } if(!T.J.pronto) throw new Error('mundo não carregou'); }; 0`);
  };
  return { cmd, js, ir, erros, ws };
  };
  // aba: outra página no mesmo Edge, para comparar duas versões sem abrir dois navegadores.
  const { cmd, js, ir, erros, ws } = await pagina(await achar(t => t.type === 'page')), aba = async () => { const id = (await cmd('Target.createTarget', { url: 'about:blank' })).result.targetId; return pagina(await achar(t => t.id === id)); };
  const fechar = async () => { cmd('Browser.close'); for (let i = 0; i < 60 && p.exitCode === null; i++) await dorme(100); if (p.exitCode === null) try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} ws.close(); sv.close(); sv.closeAllConnections(); await dorme(300); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { cmd, js, ir, erros, aba, fechar };
}
// Mundo de teste: praça plana no alto, longe do relevo, com a hora e o tempo parados.
export const PRACA = `(async()=>{ const {J,Nucleo:N}=T,B=N.B; T.criarMundo('Objetos','2024',1,1); J.semTrava=true; await espera(); J.j.voa=true; J.voa=true; J.clima.chove=false; J.clima.i=0; J.clima.t=1e9;
  const X=Math.floor(J.j.p[0]),Y=70,Z=Math.floor(J.j.p[2]); window.O=[X,Y,Z]; for(let a=-9;a<=9;a++) for(let b=-9;b<=9;b++) T.por(X+a,Y-1,Z+b,(a+b)&1?B.tijolo:B.pedra,false); J.mobs.length=0; for(let i=0;i<60;i++){ T.quadro(1); await new Promise(f=>setTimeout(f,25)); } return O; })()`;
// Olho em (x,y,z) mirando (a,b,c), sem mão e sem interface; devolve o quadro em PNG.
export const FOTO = (olho, alvo, t = .2) => `(()=>{ const {J,R,U}=T,j=J.j,mudo=Object.hasOwn(R,'desenhar')&&R.desenhar,tampa=J.bau?.t,o=[${olho}],a=[${alvo}],d=a.map((v,i)=>v-o[i]),e=J.estado; delete R.desenhar; j.p=[o[0],o[1]-1.6,o[2]]; j.v=[0,0,0]; j.yaw=Math.atan2(-d[0],-d[2]); j.pit=Math.atan2(d[1],Math.hypot(d[0],d[2])); j.anda=0; j.ritmo=0; J.t=${t}; J.mobs.length=0; J.estado='menu'; R.dano=0;
  T.OP.fov=48; R.cam.fov=48; R.cam.updateProjectionMatrix(); T.quadro(1,1); T.quadro(1,1); R.exp=R.expAlvo; R.quadros=0; if(J.bau) J.bau.t=tampa; U.uTempo.value=3; T.quadro(1,0); const s=document.querySelector('#jogo').toDataURL('image/png').split(',')[1]; J.estado=e; if(mudo) R.desenhar=mudo; return s; })()`;
export const grava = (arq, b64) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from(b64, 'base64')); };
