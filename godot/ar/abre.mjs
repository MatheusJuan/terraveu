// Abre uma prova com imagem na mesa à parte, já com a vez.
//   node godot/ferramentas/vez.mjs tela "node godot/ar/abre.mjs provas/ar_ritmo.gd [argumentos da prova]"
import { EXE, GODOT } from '../ferramentas/comum.mjs'; import { naMesa } from '../ferramentas/abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez com vez.mjs tela'); process.exit(2); }
const [prova, ...args] = process.argv.slice(2);
process.exit(await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', '1280x720', '--disable-vsync', '-s', 'res://' + prova, '--', ...args]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); }) ?? 1);
