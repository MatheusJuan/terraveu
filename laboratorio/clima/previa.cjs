// Prévia jogável, separada do jogo: monta src/, troca o prefixo do salvamento e põe o painel de revisão só na cópia.
// Uso: node laboratorio/clima/previa.cjs <pasta de saída>. O painel fica em painel.js; nada dele entra em src/.
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '..', '..'), pasta = process.argv[2]; if (!pasta) throw new Error('falta a pasta de saída');
const saida = path.join(pasta, 'clima-153.html'); fs.mkdirSync(path.join(pasta, 'musica'), { recursive: true });
execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), saida], { stdio: 'inherit' });
let html = fs.readFileSync(saida, 'utf8');
const troca = (de, para) => { if (html.split(de).length !== 2) throw new Error('esperava uma só vez: ' + de); html = html.replace(de, () => para); };
troca("const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", "const PREF = 'terraveu-previa-clima-153:';"); // nunca toca nos mundos de verdade
troca('if (TESTE) window.T = {', 'if (true) window.T = {'); troca('if (TESTE) queueMicrotask(() => Object.assign(window.T, { CL,', 'if (true) queueMicrotask(() => Object.assign(window.T, { CL,');
troca('</body>\n</html>', `<script>\n${fs.readFileSync(path.join(__dirname, 'painel.js'), 'utf8').replaceAll('</script', '<\\/script')}</script>\n</body>\n</html>`);
fs.writeFileSync(saida, html); fs.copyFileSync(path.join(RAIZ, 'musica', 'tema.mp3'), path.join(pasta, 'musica', 'tema.mp3')); console.log(saida);
