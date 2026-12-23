// Monta a prévia da fauna e o laboratório, sem tocar no terraveu.html. Uso: node laboratorio/fauna/montar.cjs [pasta de saída]
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '../..'), SAIDA = path.resolve(process.argv[2] || path.join(__dirname, 'saida')), ler = c => fs.readFileSync(path.join(__dirname, c), 'utf8').replace(/\r\n/g, '\n');
fs.mkdirSync(path.join(SAIDA, 'musica'), { recursive: true }); fs.copyFileSync(path.join(RAIZ, 'musica/tema.mp3'), path.join(SAIDA, 'musica/tema.mp3'));
const troca = (t, de, para) => { if (t.split(de).length !== 2) throw new Error('trecho não encontrado: ' + de); return t.replace(de, () => para); };
const cru = path.join(SAIDA, 'jogo.html'); execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), cru], { stdio: 'inherit' }); const jogo = fs.readFileSync(cru, 'utf8'); fs.rmSync(cru);
const PREF = "const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';", LIGA = 'try {\n  const texturas = pintarTexturas();', FIM = '\n</script>';
// Prévia: salvamento próprio e um painel de revisão que só existe aqui.
const previa = troca(troca(jogo, PREF, "const PREF = 'terraveu-previa-fauna-153:';"), LIGA, ler('painel.js') + '\n' + LIGA);
// Laboratório: o mesmo código, com uma mesa de modelos no lugar da abertura do jogo.
const i = jogo.indexOf(LIGA), f = jogo.indexOf(FIM, i); if (i < 0 || f < 0) throw new Error('abertura do jogo não encontrada');
const lab = troca(troca(jogo.slice(0, i) + ler('lab.js') + jogo.slice(f), PREF, "const PREF = 'terraveu-laboratorio-fauna-153:';"), "const TESTE = new URLSearchParams(location.search).has('teste');", 'const TESTE = true;').replace(/<title>[^<]*<\/title>/, '<title>Terravéu · Fauna nova: laboratório</title>').replace('</head>', () => '<style>' + ler('lab.css') + '</style></head>');
for (const [nome, t] of [['fauna.html', previa], ['laboratorio.html', lab]]) {
  fs.writeFileSync(path.join(SAIDA, nome), t); const a = t.indexOf('id="fonte">') + 11, tmp = path.join(os.tmpdir(), `fauna-${process.pid}.mjs`); fs.writeFileSync(tmp, t.slice(a, t.indexOf('</script', a)));
  try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'inherit' }); } finally { fs.rmSync(tmp); }
}
console.log('fauna.html e laboratorio.html prontos em ' + SAIDA);
