// Monta a prévia (biomas.html) e o laboratório, sem tocar no terraveu.html. Uso: node laboratorio/biomas/montar.cjs [pasta de saída]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '../..'), SAIDA = path.resolve(process.argv[2] || path.join(__dirname, 'saida')), ler = c => fs.readFileSync(path.join(__dirname, c), 'utf8').replace(/\r\n/g, '\n');
fs.mkdirSync(path.join(SAIDA, 'musica'), { recursive: true }); fs.copyFileSync(path.join(RAIZ, 'musica/tema.mp3'), path.join(SAIDA, 'musica/tema.mp3'));
const troca = (t, de, para) => { if (t.split(de).length !== 2) throw new Error('trecho não encontrado: ' + de.slice(0, 80)); return t.replace(de, () => para); };
const cru = path.join(SAIDA, 'jogo.html'); execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), cru], { stdio: 'inherit', windowsHide: true }); const jogo = fs.readFileSync(cru, 'utf8'); fs.rmSync(cru);
const PREF = "const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", LIGA = 'try {\n  const texturas = pintarTexturas();', FIM = '\n</script>';
const previa = troca(troca(jogo, PREF, "const PREF = 'terraveu-previa-biomas-p3:';"), LIGA, ler('painel.js') + '\n' + LIGA);
// O laboratório é o da fauna, com o catálogo desta frente: chao é o nome da textura.
let mesa = ler('../fauna/lab.js'); const a = mesa.indexOf('const LAB_CAT = {'), b = mesa.indexOf('\n};\n', a); if (a < 0 || b < 0) throw new Error('catálogo do laboratório não encontrado');
mesa = troca(mesa.slice(0, a) + ler('estados.js') + 'const LAB_CAT = BI_CAT;\n' + mesa.slice(b + 4), 'Nucleo.T[BLOCO_LAB[c.chao]]', 'Nucleo.T[c.chao]').replaceAll('Fauna nova', 'Fauna dos biomas');
const i = jogo.indexOf(LIGA), f = jogo.indexOf(FIM, i); if (i < 0 || f < 0) throw new Error('abertura do jogo não encontrada');
const lab = troca(troca(jogo.slice(0, i) + mesa + jogo.slice(f), PREF, "const PREF = 'terraveu-laboratorio-biomas-p3:';"), "const TESTE = new URLSearchParams(location.search).has('teste');", 'const TESTE = true;').replace(/<title>[^<]*<\/title>/, '<title>Terravéu · Fauna dos biomas: laboratório</title>').replace('</head>', () => '<style>' + ler('../fauna/lab.css') + '</style></head>');
for (const [nome, t] of [['biomas.html', previa], ['laboratorio.html', lab]]) { fs.writeFileSync(path.join(SAIDA, nome), t); const q = t.indexOf('id="fonte">') + 11; execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: t.slice(q, t.indexOf('</script', q)), stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }); }
console.log('biomas.html e laboratorio.html prontos em ' + SAIDA);
