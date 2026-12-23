// Monta src/ numa cópia de revisão, com salvamento próprio e, na galeria, o painel colado dentro do módulo do jogo.
// Uso: node laboratorio/magias/montar.cjs <galeria|teste> <pasta> [nome.html] [painel.js] [salvamento]
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '../..'), [tipo, pasta, nome = { galeria: 'magias.html', teste: 'jogo-teste.html' }[tipo], painel = path.join(__dirname, 'painel.js'), salva = tipo === 'teste' ? 'teste' : 'previa-magias-p3'] = process.argv.slice(2); if (!nome || !pasta) throw new Error('uso: montar.cjs <galeria|teste> <pasta>');
fs.mkdirSync(path.join(pasta, 'musica'), { recursive: true }); const saida = path.join(pasta, nome); execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), saida], { stdio: 'inherit', windowsHide: true });
let html = fs.readFileSync(saida, 'utf8'); const troca = (de, para) => { if (html.split(de).length !== 2) throw new Error('esperava uma só vez: ' + de); html = html.replace(de, () => para); };
troca("const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", `const PREF = 'terraveu-${salva}:';`); // nenhuma prévia enxerga os mundos de verdade
if (tipo === 'galeria') { const i = html.lastIndexOf('</script>'); html = html.slice(0, i) + fs.readFileSync(painel, 'utf8') + '\n' + html.slice(i); }
fs.writeFileSync(saida, html); fs.copyFileSync(path.join(RAIZ, 'musica/tema.mp3'), path.join(pasta, 'musica/tema.mp3'));
const i = html.indexOf('<script type="module" id="fonte">') + 33; execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: html.slice(i, html.indexOf('</script', i)), stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
console.log(saida);
