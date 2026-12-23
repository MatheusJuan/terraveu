// Monta a galeria (galeria.html) e o jogo de teste (jogo-teste.html), sem tocar no terraveu.html. Uso: node laboratorio/montar-lab.cjs
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const BASE = 'b4dbd33'; // Alpha 1.43.0: o lado "Original" é recortado deste commit, nada é redigitado
const raiz = path.join(__dirname, '..'), limpa = t => t.replace(/\r\n/g, '\n'), ler = c => limpa(fs.readFileSync(path.join(raiz, c), 'utf8')), url = t => 'data:text/javascript;base64,' + Buffer.from(t).toString('base64');
const antigo = c => limpa(execFileSync('git', ['show', `${BASE}:${c}`], { cwd: raiz, encoding: 'utf8', maxBuffer: 1 << 26 }));
const corte = (texto, de, ate, inclui = false) => { const i = texto.indexOf(de), f = texto.indexOf(ate, i + de.length); if (i < 0 || f < 0) throw new Error('trecho não encontrado: ' + de); return texto.slice(i, inclui ? f + ate.length : f); };
// Tudo o que desenha criaturas, gente e itens numa versão do jogo.
function lado(fonte, modelos) {
  const jogo = fonte('src/jogo.js'), vida = fonte('src/vida.js'), mercado = fonte('src/mercado.js'), desenho = corte(jogo, '/* ---------- desenho das peças ---------- */', '/* ====================== ÍCONES');
  if (modelos && !desenho.includes('//@@MODELOS@@')) throw new Error('marca dos modelos sumiu');
  return [corte(jogo, 'const C = Object.fromEntries(', 'function criarMob('), corte(vida, 'MOB.guardiao = {', 'BICHOS.guardiao'), corte(vida, 'const escalaDe =', '\n', true), corte(vida, 'const PEIXES = [', '];', true), corte(vida, 'const AVES =', '\n', true),
    corte(vida, 'const MADEIRA =', 'function desenharBarcos'), desenho.replace('//@@MODELOS@@', () => modelos || ''), modelos ? '' : corte(vida, 'function desenharPeixes() {', '\n}\n', true), corte(mercado, modelos ? 'const noPosto =' : 'const PELE =', 'const nomesMercadores'),
    modelos ? '' : `function desenharAve(b, x, y, z, yaw, t, i) {\n${corte(vida, '      monta(mA, x, y, z, 0, yaw, 0, 1.4, 1.4, 1.4);', '\n      }\n', true)}}`].join('\n');
}
// Pares de fotos no jogo que já existem em cada lote.
function fotos() { const r = {}; for (const [lote, l] of Object.entries(JSON.parse(ler('laboratorio/fotos.json')))) r[lote] = l.filter(([k]) => ['antes', 'depois'].every(p => fs.existsSync(path.join(__dirname, lote, 'capturas', `${p}-${k}.jpg`)))); return r; }
const FAMILIAS = ['modelos', 'hostis', 'bichos', 'gente', 'itens3d', 'armaduras', 'maos'].map(n => `src/${n}.js`).filter(c => fs.existsSync(path.join(raiz, c)));
const partes = { '@@THREE@@': url(ler('vendor/three.module.min.js').replaceAll('"./three.core.min.js"', '"three-nucleo"')), '@@THREE_NUCLEO@@': url(ler('vendor/three.core.min.js')), '@@NUCLEO@@': ler('src/nucleo.js'), '@@RENDER@@': ler('src/render.js'), '@@ANTES@@': lado(antigo), '@@DEPOIS@@': lado(ler, FAMILIAS.map(ler).join('\n')), '@@FOTOS@@': JSON.stringify(fotos()) };
let html = ler('laboratorio/galeria.src.html'); for (const [m, t] of Object.entries(partes)) { if (html.split(m).length !== 2) throw new Error('falha em ' + m); html = html.replace(m, () => t); }
fs.writeFileSync(path.join(__dirname, 'galeria.html'), html);
// Jogo de teste: sempre no modo de teste, com salvamento separado dos mundos de verdade.
const teste = path.join(__dirname, 'jogo-teste.html'); execFileSync(process.execPath, [path.join(raiz, 'montar.cjs'), teste], { stdio: 'inherit' });
const marca = "const TESTE = new URLSearchParams(location.search).has('teste');"; let j = fs.readFileSync(teste, 'utf8'); if (j.split(marca).length !== 2) throw new Error('marca do teste não encontrada');
// Esta página fica uma pasta abaixo da raiz, e a música tema não vai dentro do HTML.
if (!j.includes('musica/tema.mp3') || !fs.existsSync(path.join(raiz, 'musica/tema.mp3'))) throw new Error('música tema não encontrada');
fs.writeFileSync(teste, j.replace(marca, 'const TESTE = true;').replaceAll('musica/tema.mp3', '../musica/tema.mp3'));
// Os arquivos de src/ viram um módulo só: nome repetido quebra a página inteira, então a sintaxe é conferida aqui.
for (const arq of ['galeria.html', 'jogo-teste.html']) { const t = fs.readFileSync(path.join(__dirname, arq), 'utf8'), i = t.lastIndexOf('<script type="module">') + 22; execFileSync(process.execPath, ['--input-type=module', '--check', '-'], { input: t.slice(i, t.indexOf('</script', i)), stdio: ['pipe', 'inherit', 'inherit'] }); }
console.log('galeria.html e jogo-teste.html prontos');
