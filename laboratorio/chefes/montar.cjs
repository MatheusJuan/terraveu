// Laboratório e prévia dos chefes: monta src/ e cola, só na cópia, o script da revisão dentro do módulo do jogo.
// Uso: node laboratorio/chefes/montar.cjs <lab|previa|teste> <pasta de saída>
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '../..'), [tipo, pasta] = process.argv.slice(2), NOME = { lab: 'laboratorio.html', previa: 'chefes.html', teste: 'jogo-teste.html' }[tipo]; if (!NOME || !pasta) throw new Error('uso: montar.cjs <lab|previa|teste> <pasta>');
fs.mkdirSync(path.join(pasta, 'musica'), { recursive: true }); const saida = path.join(pasta, NOME); execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), saida], { stdio: 'inherit', windowsHide: true });
let html = fs.readFileSync(saida, 'utf8'); const troca = (de, para) => { if (html.split(de).length !== 2) throw new Error('esperava uma só vez: ' + de); html = html.replace(de, () => para); };
const cola = arq => { const i = html.lastIndexOf('</script>'); html = html.slice(0, i) + fs.readFileSync(path.join(__dirname, arq), 'utf8') + '\n' + html.slice(i); };
// Cada página tem o próprio salvamento: nenhuma enxerga os mundos de verdade.
troca("const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", `const PREF = 'terraveu-${tipo === 'teste' ? 'teste' : tipo + '-chefes-153'}:';`); if (tipo !== 'lab') troca('if (TESTE) window.T = {', 'if (true) window.T = {');
if (tipo === 'lab') cola('lab.js'); if (tipo === 'previa') cola('painel.js');
fs.writeFileSync(saida, html); fs.copyFileSync(path.join(RAIZ, 'musica/tema.mp3'), path.join(pasta, 'musica/tema.mp3'));
const i = html.indexOf('<script type="module" id="fonte">') + 33; execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: html.slice(i, html.indexOf('</script', i)), stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }); // nome repetido impede a página de abrir
console.log(saida);
