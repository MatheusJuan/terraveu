// Mesmo resultado do montar.py, para quem só tem Node. Uso: node montar.cjs [saída]
const fs = require('fs'), path = require('path');
const ler = c => fs.readFileSync(path.join(__dirname, c), 'utf8').replace(/\r\n/g, '\n');
const url = t => 'data:text/javascript;base64,' + Buffer.from(t).toString('base64');

const base64 = c => fs.readFileSync(path.join(__dirname, c)).toString('base64');
const imagem = (c, tipo) => `data:image/${tipo};base64,` + base64(c);
// Conteúdo de src/frentes/, em ordem de nome: *.nucleo.js, *.texturas.js e o resto.
const frentes = (fim, fora = []) => fs.readdirSync(path.join(__dirname, 'src/frentes')).sort().filter(f => f.endsWith(fim) && !fora.some(e => f.endsWith(e))).map(f => ler('src/frentes/' + f)).join('\n');
const CENARIOS = ['bosque', 'serra', 'dunas', 'vulcao', 'pantano', 'geada', 'sumidouro']; // feitos por cenarios.cjs

const tres = ler('vendor/three.module.min.js');
if (!tres.includes('"./three.core.min.js"')) throw new Error('three.js inesperado');
const partes = {
  '@@THREE@@': url(tres.replaceAll('"./three.core.min.js"', '"three-nucleo"')),
  '@@THREE_NUCLEO@@': url(ler('vendor/three.core.min.js')),
  '@@NUCLEO@@': ler('src/objetos.js') + ler('src/plantas.js') + ler('src/frentes.js').replace('//@@FRENTES_NUCLEO@@', () => frentes('.nucleo.js')) + ler('src/nucleo.js'),
  '@@RENDER@@': ler('src/render.js').replace('//@@MINERIO_TEXTURA@@', () => ler('src/minerio-textura.js')).replace('//@@LAVA_TEXTURA@@', () => ler('src/lava-textura.js')).replace('//@@OBJETOS_TEXTURAS@@', () => ler('src/objetos-texturas.js')).replace('//@@PLANTAS_TEXTURAS@@', () => ler('src/plantas-texturas.js')).replace('//@@FRENTES_TEXTURAS@@', () => frentes('.texturas.js')),
  '@@JOGO@@': ler('src/jogo.js').replace('//@@FIGURAS@@', () => ler('src/figuras.js')).replace('//@@FRENTES@@', () => frentes('.js', ['.nucleo.js', '.texturas.js'])).replace('//@@VIDA@@', () => ler('src/vida.js')).replace('//@@FAZENDA@@', () => ler('src/fazenda.js')).replace('//@@MERCADO@@', () => ler('src/mercado.js')).replace('//@@CENARIOS@@', () => ler('src/cenarios.js')).replace('//@@CARGA@@', () => ler('src/carga.js')).replace('//@@OBJETOS@@', () => ler('src/objetos-visual.js')).replace('//@@FOTO@@', () => ler('src/foto.js')),
  '@@MUDANCAS@@': ler('CHANGELOG.md'),
  '@@CENAS@@': CENARIOS.map(c => base64(`cenarios/${c}.bin`)).join(' '),
  '@@LOGO@@': imagem('img/logo.webp', 'webp'),
  '@@ICONE@@': imagem('img/favicon.png', 'png'),
};
partes['@@JOGO@@'] = partes['@@JOGO@@'].replace('//@@MODELOS@@', () => ['modelos', 'hostis', 'bichos', 'gente', 'itens3d', 'armaduras', 'maos', 'personagem'].map(n => ler(`src/${n}.js`)).join('\n')); // a ordem importa
let html = ler('src/pagina.html');
for (const [marca, texto] of Object.entries(partes)) {
  if (html.split(marca).length !== 2 || texto.includes('</script')) throw new Error('falha em ' + marca);
  html = html.replace(marca, () => texto);
}
const saida = process.argv[2] || path.join(__dirname, 'terraveu.html');
fs.writeFileSync(saida, html);
console.log(`${path.basename(saida)}: ${Math.round(html.length / 1024)} KB`);
