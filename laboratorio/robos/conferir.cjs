// Monta o jogo num arquivo à parte e confere a sintaxe do módulo inteiro (o montar.cjs não confere). Uso: node laboratorio/robos/conferir.cjs [saída]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), raiz = path.join(__dirname, '../..');
exports.montar = saida => {
  fs.mkdirSync(path.dirname(saida), { recursive: true }); execFileSync(process.execPath, [path.join(raiz, 'montar.cjs'), saida], { windowsHide: true });
  const h = fs.readFileSync(saida, 'utf8'), i = h.indexOf('<script type="module" id="fonte">') + 34, fonte = h.slice(i, h.indexOf('</script', i)); execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: fonte, stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }); return h;
};
exports.SAIDA = path.join(raiz, 'laboratorio/robos/saida');
if (require.main === module) { exports.montar(path.resolve(process.argv[2] || path.join(exports.SAIDA, 'jogo.html'))); console.log('sintaxe ok'); }
