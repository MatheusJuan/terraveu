// Pontos de encaixe do núcleo para conteúdo feito em separado: cada frente mora em src/frentes/ e não mexe em nucleo.js.
// No navegador o montar cola os *.nucleo.js aqui; no Node eles são lidos da pasta. A ordem é a do nome do arquivo.
const Frentes = (() => {
  const lista = [], frente = f => lista.push(f);
  if (typeof module !== 'undefined') { const fs = require('fs'), d = __dirname + '/frentes/'; for (const f of fs.readdirSync(d).sort()) if (f.endsWith('.nucleo.js')) new Function('frente', fs.readFileSync(d + f, 'utf8'))(frente); }
//@@FRENTES_NUCLEO@@
  return lista;
})();
if (typeof module !== 'undefined') module.exports = Frentes;
