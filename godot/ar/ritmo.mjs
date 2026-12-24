// Abre provas/ar_ritmo.gd na mesa à parte.   node godot/ferramentas/vez.mjs tela "node godot/ar/ritmo.mjs"
import { EXE, GODOT } from '../ferramentas/comum.mjs'; import { naMesa } from '../ferramentas/abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez com vez.mjs tela'); process.exit(2); }
await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', '1280x720', '--disable-vsync', '-s', 'res://provas/ar_ritmo.gd']); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); }); process.exit(0);
