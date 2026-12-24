// Repassa um programa para a área de trabalho à parte, para quem só sabe abrir um executável: node na-mesa.mjs <programa.exe> [argumentos]
import { naMesa } from './abrir-godot.mjs'; const [, , exe, ...args] = process.argv, p = naMesa(exe, args); p.stdout.pipe(process.stdout); p.stderr.pipe(process.stderr); p.on('close', c => process.exit(c ?? 1));
