// A alfa e o jogo original, em jogo de verdade, na mesma máquina, janela (1280 × 720), qualidade, semente e cenas. Alternados, um por vez.
//   node godot/ferramentas/medir-alfa.mjs <executável da alfa> [media|baixa] [voltas]     Com jogos/_MEDINDO.txt criado, para ninguém mais rodar nada
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { AQUI, GODOT } from './comum.mjs'; import { EXE_JOGO } from './original.mjs'; import { rodar } from './abrir-godot.mjs'; import { abrir } from '../../desktop/cdp.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs';
const op = process.argv.filter(x => x.startsWith('--')), [, , exe0, qual = 'media', voltas = 2] = process.argv.filter(x => !x.startsWith('--')), exe = path.resolve(exe0), tela = (op.find(x => x.startsWith('--tela='))?.slice(7) || '1280x720').split('x').map(Number), so = op.find(x => x.startsWith('--so='))?.slice(5), marca = op.find(x => x.startsWith('--marca='))?.slice(8) || '', S = path.join(GODOT, 'saida/medidas-alfa'), SEG = 8, dorme = ms => new Promise(f => setTimeout(f, ms));
const cena = (nome, o = {}) => ({ nome, giro: .6, olhar: -.1, hora: .2, chuva: 0, voo: 0, bichos: [], ...o });
const CENAS = [cena('parado'), cena('doze-criaturas', { bichos: ['bolim', 'galhudo', 'pipoco', 'raposa', 'lobo', 'cabra', 'ra', 'golem', 'salamandra', 'tatu', 'espreita', 'cascudo'] }), cena('tempestade', { chuva: 3 }), cena('noite', { hora: .75 }), cena('sol-de-frente', { hora: .05, giro: -1.88, olhar: .06 }), cena('voando', { voo: 12, olhar: -.35, giro: -Math.PI / 2 })];
const uso = pid => { try { return JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(AQUI, 'uso.ps1'), '-raiz', pid, '-segundos', 3], { encoding: 'utf8', windowsHide: true })); } catch (e) { return { erro: e.message.slice(0, 200) }; } };
async function ocupada() { const le = () => os.cpus().reduce((s, { times: t }) => [s[0] + t.idle, s[1] + t.idle + t.user + t.nice + t.sys + t.irq], [0, 0]), a = le(); await dorme(1500); const b = le(); return Math.round(100 * (1 - (b[0] - a[0]) / (b[1] - a[1]))); }
async function godot(saida) {
  const rot = path.join(saida, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: saida.replace(/\\/g, '/'), segundos: SEG, tela, cenas: CENAS, fotos: 1, espera: 6 })); let pid, u, s = '';
  const r = await rodar({ exe, motor: ['--resolution', tela.join('x')], mostra: false, limite: 170, args: ['--teste', '--qualidade=' + qual, '--pasta=' + saida.replace(/\\/g, '/') + '/salvo', '--bancada=' + rot], quando: p => p.stdout.on('data', d => { s += d; pid ||= +/mesa: processo (\d+)/.exec(s)?.[1] || undefined; if (!u && /bancada: feita/.test(s)) u = uso(pid); }) });
  if (!fs.existsSync(path.join(saida, 'medidas.json'))) throw new Error('a alfa saiu com ' + r.codigo + ' sem medir\n' + r.saida.slice(-800)); return { ...JSON.parse(fs.readFileSync(path.join(saida, 'medidas.json'), 'utf8')), uso: u, saiu: r.codigo };
}
const NO_JOGO = c => `(async()=>{ const {J}=T, c=${JSON.stringify(c)}, casa=window.casa; J.mobs.length=0; J.t=c.hora; Object.assign(J.clima,{chove:c.chuva>0,i:c.chuva?1:0,n:Math.max(1,c.chuva),t:1e9,fixo:true,tipo:'chuva'}); Object.assign(J.j,{p:[...casa],v:[0,0,0],yaw:c.giro,pit:c.olhar}); J.voa=c.voo>0; J.estado='jogo';
  const f=[-Math.sin(c.giro),-Math.cos(c.giro)]; c.bichos.forEach((t,i)=>{ const d=5+Math.floor(i/4)*3, l=(i%4-1.5)*2.5; T.criarMob(t,[casa[0]+f[0]*d-f[1]*l,casa[1]+1,casa[2]+f[1]*d+f[0]*l]); });
  await new Promise(f=>setTimeout(f,4000)); const l=[]; let x=casa[0]; await new Promise(fim=>{ let ant=performance.now(); const ate=ant+${SEG * 1000}; const p=()=>{ const t=performance.now(); l.push(t-ant); if(c.voo){ x+=c.voo*Math.min(.1,(t-ant)/1000); J.j.p=[x,100,casa[2]]; J.j.v=[0,0,0]; } ant=t; t<ate?requestAnimationFrame(p):fim(); }; requestAnimationFrame(p); });
  const n=l.length, s=l.reduce((a,b)=>a+b); l.sort((a,b)=>a-b); return {quadros:n,fps:1000*n/s,p50:l[n>>1],p95:l[Math.floor(n*.95)],p99:l[Math.floor(n*.99)],pior:l.at(-1),criaturas:J.mobs.length,x:J.j.p[0],estado:J.estado}; })()`;
async function jogo(saida) {
  const solta = await pegar('medir-alfa'); let a; try {
    a = await abrir('exe', path.join(saida, 'dados'), { exe: [process.execPath, path.join(AQUI, 'na-mesa.mjs'), EXE_JOGO, '--disable-gpu-vsync', '--disable-frame-rate-limit'], tela: true }); await a.cmd('Emulation.setDeviceMetricsOverride', { width: tela[0], height: tela[1], deviceScaleFactor: 1, mobile: false }); const s = { menu_ms: a.partida, ritmo: {} };
    s.mundo_ms = await a.js(`(async()=>{ const t=performance.now(); T.OP.qual='${qual}'; T.R.qualidade('${qual}'); T.aplicarOpcoes(); T.R.ajustar=()=>{}; T.criarMundo('Medida','100',1,true); T.J.semTrava=true; while(!T.J.pronto) await new Promise(f=>setTimeout(f,5)); T.J.dif=0; window.casa=[...T.J.j.p]; return Math.round(performance.now()-t); })()`);
    for (const c of CENAS) { s.ritmo[c.nome] = await a.js(NO_JOGO(c)); const f = await a.cmd('Page.captureScreenshot', { format: 'png' }); if (f.result?.data) fs.writeFileSync(path.join(saida, c.nome + '.png'), Buffer.from(f.result.data, 'base64')); }
    s.uso = uso(a.processo.pid); s.erros = a.erros; return s;
  } finally { await a?.fechar(); solta(); }
}
fs.mkdirSync(S, { recursive: true }); const tudo = { quando: new Date().toISOString(), qualidade: qual, exe, voltas: [] };
for (let v = 1; v <= voltas; v++) for (const quem of so ? [so] : v % 2 ? ['jogo', 'godot'] : ['godot', 'jogo']) {
  const saida = path.join(S, `${qual}-${quem}-${v}-${Date.now()}`); fs.mkdirSync(saida, { recursive: true }); const o = await ocupada(), ram = +(os.freemem() / 2 ** 30).toFixed(1), r = await (quem === 'jogo' ? jogo : godot)(saida);
  console.log(`volta ${v}, ${quem}: máquina a ${o}% antes, ${ram} GB livres, mundo em ${r.mundo_ms} ms, uso ${JSON.stringify(r.uso)}`); for (const [c, q] of Object.entries(r.ritmo)) console.log('  ' + c.padEnd(16), `${q.fps.toFixed(1).padStart(6)} FPS   mediana ${q.p50.toFixed(1)}   P95 ${q.p95.toFixed(1)}   P99 ${q.p99.toFixed(1)}   pior ${q.pior.toFixed(1)} ms   criaturas ${q.criaturas}`);
  tudo.voltas.push({ quem, volta: v, maquina_antes: o, livre_gb: ram, saida, ...r }); fs.writeFileSync(path.join(S, `${qual}${tela[1] === 720 ? '' : '-' + tela[1]}${marca && '-' + marca}.json`), JSON.stringify(tudo, null, 1));
}
process.exit(0);
