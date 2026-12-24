// Prévia e página de teste dos inimigos do Véu: monta src/ e, só na cópia, liga os quatro e cola o painel da arena.
// Uso: node laboratorio/inimigos/montar.cjs <previa|teste> <pasta de saída>
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '../..'), [tipo, pasta] = process.argv.slice(2), NOME = { previa: 'inimigos.html', teste: 'jogo-teste.html' }[tipo]; if (!NOME || !pasta) throw new Error('uso: montar.cjs <previa|teste> <pasta>');
fs.mkdirSync(path.join(pasta, 'musica'), { recursive: true }); const saida = path.join(pasta, NOME); execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), saida], { stdio: 'inherit', windowsHide: true });
let html = fs.readFileSync(saida, 'utf8'); const troca = (de, para) => { if (html.split(de).length !== 2) throw new Error('esperava uma só vez: ' + de); html = html.replace(de, () => para); };
troca("const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", `const PREF = 'terraveu-${tipo === 'teste' ? 'teste' : 'previa-inimigos-p3'}:';`); // nenhuma prévia enxerga os mundos de verdade
const feitos = ['vigia', 'vulto', 'cisma', 'arauto'].filter(k => html.includes(`IN_criar('${k}'`)); troca('const IN_NO_JOGO = [];', `const IN_NO_JOGO = ${JSON.stringify(feitos)};`);
if (tipo === 'previa') { troca('if (TESTE) window.T = {', 'if (true) window.T = {'); const i = html.lastIndexOf('</script>'); html = html.slice(0, i) + fs.readFileSync(path.join(__dirname, 'painel.js'), 'utf8') + '\n' + html.slice(i); }
fs.writeFileSync(saida, html); fs.copyFileSync(path.join(RAIZ, 'musica/tema.mp3'), path.join(pasta, 'musica/tema.mp3'));
const i = html.indexOf('<script type="module" id="fonte">') + 33; execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: html.slice(i, html.indexOf('</script', i)), stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }); // nome repetido impede a página de abrir
console.log(saida, '· ligados:', feitos.join());
