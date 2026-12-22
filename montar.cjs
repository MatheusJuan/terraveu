// Mesmo resultado do montar.py, para quem só tem Node. Uso: node montar.cjs
const fs = require('fs'), path = require('path');
const ler = c => fs.readFileSync(path.join(__dirname, c), 'utf8').replace(/\r\n/g, '\n');
const url = t => 'data:text/javascript;base64,' + Buffer.from(t).toString('base64');

const imagem = (c, tipo) => `data:image/${tipo};base64,` + fs.readFileSync(path.join(__dirname, c)).toString('base64');

const tres = ler('vendor/three.module.min.js');
if (!tres.includes('"./three.core.min.js"')) throw new Error('three.js inesperado');
const partes = {
  '@@THREE@@': url(tres.replaceAll('"./three.core.min.js"', '"three-nucleo"')),
  '@@THREE_NUCLEO@@': url(ler('vendor/three.core.min.js')),
  '@@NUCLEO@@': ler('src/nucleo.js'),
  '@@RENDER@@': ler('src/render.js'),
  '@@JOGO@@': ler('src/jogo.js').replace('//@@FIGURAS@@', () => ler('src/figuras.js')).replace('//@@VIDA@@', () => ler('src/vida.js')).replace('//@@FAZENDA@@', () => ler('src/fazenda.js')).replace('//@@MERCADO@@', () => ler('src/mercado.js')),
  '@@MUDANCAS@@': ler('CHANGELOG.md'),
  '@@LOGO@@': imagem('img/logo.webp', 'webp'),
  '@@ICONE@@': imagem('img/favicon.png', 'png'),
};
let html = ler('src/pagina.html');
for (const [marca, texto] of Object.entries(partes)) {
  if (html.split(marca).length !== 2 || texto.includes('</script')) throw new Error('falha em ' + marca);
  html = html.replace(marca, () => texto);
}
fs.writeFileSync(path.join(__dirname, 'terraveu.html'), html);
console.log(`terraveu.html: ${Math.round(html.length / 1024)} KB`);
