// Prova da janela de arquivo do Windows: abre o jogo na mesa à parte e responde às duas janelas.   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-janela.mjs"
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { EXE, GODOT } from './comum-caminhos.mjs'; import { naMesa } from './abrir-godot.mjs';
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-janela-')), arq = path.join(pasta, 'mundos.json'); process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }));
const responde = titulo => new Promise(f => { const p = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(import.meta.dirname, 'janela.ps1'), '-titulo', titulo, '-caminho', arq], { windowsHide: true }); p.stdout.on('data', d => process.stdout.write('  ' + d)); p.on('close', f); });
const j = naMesa(EXE, ['--path', GODOT, '--resolution', '1280x720', '-s', 'res://provas/tela_janela.gd', '--', arq]); let pid; for (const c of [j.stdout, j.stderr]) c.on('data', d => { const s = String(d); pid ??= +/mesa: processo (\d+)/.exec(s)?.[1] || undefined; if (!/^FALTA/.test(s)) process.stdout.write(s); });
const t = setTimeout(() => { if (pid) try { process.kill(pid); } catch {} j.kill(); }, 75000); j.on('close', c => { clearTimeout(t); process.exit(c ?? 1); });
await responde('Exportar mundos'); await responde('Importar mundos');
