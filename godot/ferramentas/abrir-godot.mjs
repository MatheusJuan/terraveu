// Abre o Godot (ou o executável da POC) sem incomodar quem usa o computador: janela fora da tela e sem foco, com a vez dos testes gráficos.
//   node godot/ferramentas/abrir-godot.mjs <cena.tscn | --exe=caminho> [--gl | --fp] [-- argumentos do programa]
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { EXE, GODOT } from './comum.mjs';
const FORA = `[display]\n\nwindow/size/initial_position_type=0\nwindow/size/initial_position=Vector2i(-20000, -20000)\nwindow/size/no_focus=true\n`;
export async function rodar({ exe, cena, args = [], motor = [], limite = 240, mostra = true, quando } = {}) {
  const solta = await pegar('poc-godot'), pasta = exe ? path.dirname(exe) : GODOT, ov = path.join(pasta, 'override.cfg'); fs.writeFileSync(ov, FORA);
  try {
    return await new Promise((f, r) => {
      const p = spawn(exe || EXE, [...(exe ? [] : ['--path', GODOT]), ...motor, ...(cena ? [cena] : []), '--', ...args], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }), t = setTimeout(() => { p.kill(); r(new Error('passou de ' + limite + ' s')); }, limite * 1000); let s = '';
      for (const c of [p.stdout, p.stderr]) c.on('data', d => { s += d; if (mostra) process.stdout.write(d); }); quando?.(p); p.on('close', codigo => { clearTimeout(t); f({ codigo, saida: s }); });
    });
  } finally { fs.rmSync(ov, { force: true }); solta(); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), k = a.indexOf('--'), meus = k < 0 ? a : a.slice(0, k), exe = meus.find(x => x.startsWith('--exe='))?.slice(6), motor = meus.includes('--gl') ? ['--rendering-method', 'gl_compatibility'] : meus.includes('--fp') ? ['--rendering-method', 'forward_plus'] : [];
  const { codigo } = await rodar({ exe, cena: meus.find(x => !x.startsWith('--')), motor, args: k < 0 ? [] : a.slice(k + 1) }); process.exit(codigo ?? 1);
}
