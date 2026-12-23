// Junta fotos numa folha só. Uso: node clima/folha.cjs <saida.jpg> <colunas> <largura de cada> <foto> ...
const { execFileSync } = require('node:child_process'), [saida, col, larg, ...fotos] = process.argv.slice(2), n = fotos.length, w = +larg, h = Math.round(w * 9 / 16);
const pos = fotos.map((_, i) => `${i % col * w}_${Math.floor(i / col) * h}`).join('|');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fotos.flatMap(f => ['-i', f]), '-filter_complex', fotos.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';') + ';' + fotos.map((_, i) => `[v${i}]`).join('') + (n > 1 ? `xstack=inputs=${n}:layout=${pos}:fill=black` : 'copy'), '-frames:v', '1', '-q:v', '3', saida], { stdio: 'inherit' });
