// Fotos das telas pintadas pelo Godot, numa área de trabalho à parte: node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs mochila-1280 hud-1280"
import { EXE, GODOT } from './comum-caminhos.mjs'; import { naMesa } from './abrir-godot.mjs';
const p = naMesa(EXE, ['--path', GODOT, '--resolution', process.env.JANELA || '320x180', '-s', 'res://provas/' + (process.env.PROVA || 'tela_foto.gd'), '--', ...process.argv.slice(2)]); let pid;
for (const c of [p.stdout, p.stderr]) c.on('data', d => { const s = String(d); pid ??= +/mesa: processo (\d+)/.exec(s)?.[1] || undefined; if (!/^FALTA/.test(s)) process.stdout.write(s); });
const t = setTimeout(() => { if (pid) try { process.kill(pid); } catch {} p.kill(); }, 90000); p.on('close', c => { clearTimeout(t); process.exit(c ?? 1); });
