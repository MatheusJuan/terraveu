import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const GODOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), EXE = process.env.GODOT || 'C:/Users/Hualter/Documents/Godot_v4.6.3-stable_win64.exe (1)/Godot_v4.6.3-stable_win64_console.exe';
