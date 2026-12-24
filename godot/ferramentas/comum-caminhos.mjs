import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const GODOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), EXE = process.env.GODOT || 'C:/Users/Hualter/Documents/Godot_v4.6.3-stable_win64.exe (1)/Godot_v4.6.3-stable_win64_console.exe';
// Fora do computador do Hualter, GODOT diz onde está o Godot 4.6.3 (o _console.exe). Guia: docs/godot/INSTALAR.md
if (!fs.existsSync(EXE)) { console.error(`Godot não encontrado em ${EXE}. Defina GODOT com o caminho do Godot_v4.6.3-stable_win64_console.exe (docs/godot/INSTALAR.md).`); process.exit(2); }
