// Abre o Godot (ou o executável da POC) sem incomodar quem usa o computador: numa área de trabalho à parte (mesa.ps1), e só na vez dos testes gráficos.
//   node godot/ferramentas/abrir-godot.mjs <cena.tscn | --exe=caminho> [--gl | --fp] [-- argumentos do programa]
import path from 'node:path'; import { spawn } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { AQUI, EXE, GODOT } from './comum.mjs';
const aspas = a => /[\s"]/.test(a) ? '"' + a.replace(/"/g, '\\"') + '"' : a;
// Qualquer programa na mesa à parte. Devolve o processo da mesa: a entrada dele aceita comandos de teclado e mouse.
export const naMesa = (exe, args, pasta = path.dirname(exe)) => spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `& '${path.join(AQUI, 'mesa.ps1')}' -linha '${[exe, ...args].map(aspas).join(' ').replace(/'/g, "''")}' -pasta '${pasta}'; exit $LASTEXITCODE`], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
export async function rodar({ exe, cena, args = [], motor = [], limite = 240, mostra = true, quando } = {}) {
  const solta = process.env.TERRAVEU_COM_VEZ ? () => {} : await pegar('poc-godot', 1.6); try {
    return await new Promise((f, r) => {
      const p = naMesa(exe || EXE, [...(exe ? [] : ['--path', GODOT]), ...motor, ...(cena ? [cena] : []), '--', ...args]); let s = '', pid; const t = setTimeout(() => { if (pid) try { process.kill(pid); } catch {} p.kill(); r(new Error('passou de ' + limite + ' s')); }, limite * 1000);
      for (const c of [p.stdout, p.stderr]) c.on('data', d => { s += d; pid ??= +/mesa: processo (\d+)/.exec(s)?.[1] || undefined; if (mostra) process.stdout.write(String(d).replace(/^mesa:.*\r?\n/gm, '')); }); quando?.(p); p.on('close', codigo => { clearTimeout(t); f({ codigo, saida: s }); });
    });
  } finally { solta(); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), k = a.indexOf('--'), meus = k < 0 ? a : a.slice(0, k), exe = meus.find(x => x.startsWith('--exe='))?.slice(6), motor = meus.includes('--gl') ? ['--rendering-method', 'gl_compatibility'] : meus.includes('--fp') ? ['--rendering-method', 'forward_plus'] : [];
  const { codigo } = await rodar({ exe, cena: meus.find(x => !x.startsWith('--')), motor, args: k < 0 ? [] : a.slice(k + 1) }); process.exit(codigo ?? 1);
}
