// Roda um script de outra frente segurando a vez do navegador: node laboratorio/magias/com-trava.mjs <script.mjs> [argumentos]
import { spawn } from 'node:child_process'; import { pegar } from './trava.mjs'; const solta = await pegar('magias-e-guardiao'), [, , ...resto] = process.argv;
spawn(process.execPath, resto, { stdio: 'inherit', windowsHide: true }).on('close', c => { solta(); process.exit(c ?? 1); });
