// Fotos das criaturas da véu no Godot, em godot/saida/veu/, e a folha com todas.   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-foto.mjs [cena ...]"
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { naMesa } from './abrir-godot.mjs'; import { AQUI, EXE, GODOT } from './comum.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-foto.mjs"'); process.exit(2); }
const S = path.join(GODOT, 'saida/veu'), quais = process.argv.slice(2); fs.mkdirSync(S, { recursive: true });
await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', '960x540', '-s', 'res://provas/veu_foto.gd', '--', ...quais]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
const fotos = fs.readdirSync(S).filter(f => f.endsWith('.png') && (!quais.length || quais.includes(f.slice(0, -4)))); spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'folha.jpg'), '3', '640', ...fotos.map(f => `${S}/${f}::${f.slice(0, -4)}`)], { stdio: 'inherit' }); process.exit(0);
