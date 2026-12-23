// Objetos de cenário com frente: bancada, processador, baú e lanterna de abobrilha.
// Só dados, sem DOM e sem three.js. O montar cola este arquivo antes do nucleo.js, que também roda no Worker.
var Objetos = (() => {
'use strict';
// Texturas novas: sempre no fim da lista do núcleo.
const TEX = ['rubra', 'cobre_liso', 'ciano', 'forno_fundo', 'brasa'];
// Modelos com a frente em +z, na grade de 16. Caixa: [x0,y0,z0,x1,y1,z1,textura]; sem textura, usa a do bloco (topo, lado, base).
// 'chama' (brasa) e 'chama_alta' (fundo da boca) escurecem com o processador apagado; 'fogo' só existe com ele ligado.
const BANCADA = [
  [0, 13, 0, 16, 16, 16],
  ...[[1, 1], [12, 1], [1, 12], [12, 12]].map(([x, z]) => [x, 0, z, x + 3, 13, z + 3, 'rubra']),
  [2, 3, 2, 14, 4, 14, 'bancada_lado'], [2, 10, 2, 14, 13, 13, 'rubra'], [4, 6, 1.6, 12, 8, 2.6, 'bancada_lado'],
  [4.4, 9.4, 13, 11.6, 12.8, 14.4, 'bancada_lado'], [7, 10.6, 14.4, 9, 11.6, 15.4, 'cobre_liso'], // gaveta
  [5, 4, 5, 11, 7, 11, 'rubra'], [6.6, 7, 7.4, 9.4, 8, 8.6, 'cobre_liso'], // caixa de ferramentas
  [15.1, 7.2, 3, 15.7, 8.4, 11, 'bancada_lado'], [15, 5.4, 10.4, 15.9, 10.2, 12.8, 'cobre_liso'], // martelo pendurado à direita
  [.4, 7.4, 1.6, .8, 8.8, 5, 'forno_lado'], [.4, 6.4, 5, .8, 9, 10.6, 'forno_lado'], [.1, 6, 10.6, .9, 9.8, 13.6, 'cobre_liso'], // serrote à esquerda
];
const FORNALHA = [
  [0, 0, 0, 16, 2, 16, 'forno_lado'], [0, 12, 0, 16, 14, 16, 'forno_lado'],
  [1, 2, 1, 4, 12, 14, 'tijolo'], [12, 2, 1, 15, 12, 14, 'tijolo'], [4, 2, 1, 12, 12, 5, 'tijolo'], [4, 10, 5, 12, 12, 14, 'tijolo'],
  [0, 2, 5, 1, 12, 10, 'forno_lado'], [15, 2, 5, 16, 12, 10, 'forno_lado'],
  [4, 2, 5, 12, 3, 14, 'chama'], [4, 3, 5, 12, 10, 6, 'chama_alta'], [5, 3, 7, 11, 4.4, 12, 'chama'],
  [5.2, 4.4, 7.4, 7, 7.6, 9.4, 'fogo'], [6.8, 4.4, 8.6, 9.2, 9.4, 11, 'fogo'], [9.2, 4.4, 7.6, 10.8, 7, 9.6, 'fogo'],
  // Arco de cobre em degraus, na frente.
  [3, 2, 14, 4.4, 8, 15.2, 'cobre_liso'], [11.6, 2, 14, 13, 8, 15.2, 'cobre_liso'], [4, 8, 13, 5.6, 9.6, 15.2, 'cobre_liso'], [10.4, 8, 13, 12, 9.6, 15.2, 'cobre_liso'], [5, 9.6, 13, 11, 11, 15.2, 'cobre_liso'],
  [7, 9.4, 15.2, 9, 11.4, 15.8, 'ciano'],
  [4, 14, 4, 12, 16, 5, 'cobre_liso'], [4, 14, 11, 12, 16, 12, 'cobre_liso'], [4, 14, 5, 5, 16, 11, 'cobre_liso'], [11, 14, 5, 12, 16, 11, 'cobre_liso'],
  [5, 14, 5, 11, 14.5, 11, 'chama'],
];
// Corpo do baú oco, para o fundo aparecer com a tampa aberta. Os postes de trás seguram a dobradiça.
const CASCO = [
  [2.5, 0, 3, 13.5, 1, 13, 'rubra'], [1.5, 0, 13, 14.5, 9, 14, 'rubra'], [1.5, 0, 2, 14.5, 9, 3, 'rubra'], [1.5, 0, 3, 2.5, 9, 13, 'rubra'], [13.5, 0, 3, 14.5, 9, 13, 'rubra'],
  ...[3, 11].flatMap(x => [[x, 0, 14, x + 2, 9, 14.4, 'cobre_liso'], [x, 0, 1.6, x + 2, 6, 2, 'cobre_liso'], [x + .4, 6, 1, x + 1.6, 12.8, 1.6, 'cobre_liso']]),
  [6.4, 4.6, 14, 9.6, 8.4, 14.5, 'cobre_liso'], [.9, 4.8, 5.4, 1.5, 6.2, 10.6, 'cobre_liso'], [14.5, 4.8, 5.4, 15.1, 6.2, 10.6, 'cobre_liso'],
];
const TAMPA = [
  [1, 9, 1.6, 15, 12, 14.4, 'rubra'], [2.4, 12, 3, 13.6, 13.7, 13, 'rubra'],
  ...[3, 11].flatMap(x => [[x, 9, 14.4, x + 2, 12.3, 14.8, 'cobre_liso'], [x, 12, 3.4, x + 2, 14, 13.4, 'cobre_liso']]),
  [6.8, 7.4, 14.5, 9.2, 11.4, 15, 'cobre_liso'], [7.3, 8.1, 15, 8.7, 9.7, 15.5, 'ciano'],
];
const EIXO = [12, 2]; // dobradiça da tampa: altura e profundidade, na traseira
const LANTERNA = [
  [3, 1, 0, 13, 12, 15.98, 'abobora_lado'], [0, 1.3, 3, 16, 11.6, 13, 'abobora_lado'], [1.4, 0, 1.4, 14.6, 13, 14.6, 'abobora_lado'],
  [4, 13, 4, 12, 14, 12], [7, 14, 7, 9, 16, 9, 'espinheiro'], [3, 1, 15.98, 13, 12, 16, 'abobora_cara'],
];
// corpo: caixa da colisão, da mira e do contorno.
const FORMAS = {
  bancada: { caixas: BANCADA, corpo: [0, 0, 0, 16, 16, 16], tex: ['bancada_topo', 'bancada_lado', 'bancada_lado'] },
  fornalha: { caixas: FORNALHA, corpo: [0, 0, 0, 16, 16, 16], tex: ['forno_lado', 'tijolo', 'forno_lado'] },
  bau: { caixas: [...CASCO, ...TAMPA], corpo: [1, 0, 1, 15, 14, 15], tex: ['rubra', 'rubra', 'rubra'] },
  lanterna_abobora: { caixas: LANTERNA, corpo: [0, 0, 0, 16, 14, 16], tex: ['abobora_topo', 'abobora_lado', 'abobora_topo'] },
};
// Direção: índice da CAMA (0 +x, 1 -x, 2 +z, 3 -z). A 2 é a dos blocos que já existiam, então mundos antigos abrem com ela.
const PADRAO = 2, nome = (k, d, fim = '') => k + (d === PADRAO ? '' : '_d' + d) + fim;
// Quartos de volta do desenho do topo, para ele acompanhar a frente.
const VOLTAS = [1, 3, 0, 2];
// Faces encostadas em outra caixa do mesmo modelo não aparecem e ficam fora da malha.
function tapadas(c, todas) {
  let m = 0;
  for (let d = 0; d < 6; d++) {
    const e = d >> 1, p = c[d % 2 ? e : e + 3] + (d % 2 ? -.01 : .01), outros = [0, 1, 2].filter(a => a !== e);
    if (todas.some(o => o !== c && o[e] < p && o[e + 3] > p && outros.every(a => o[a] <= c[a] && o[a + 3] >= c[a + 3]))) m |= 1 << d;
  }
  return m;
}
const CHAMA = { chama: ['forno_fundo', 'brasa'], chama_alta: ['forno_fundo', 'forno_aceso'], fogo: [, 'forno_aceso'] };
// Troca o cubo pelo modelo nos blocos que já existem e cria as outras três direções no fim da lista.
function montar({ blocos, B, T, girar }) {
  const virar = (c, d) => girar(girar(c, 3), d);
  const vestir = (b, k, d, caixas, aceso) => {
    const f = FORMAS[k], c = caixas.filter(q => aceso || q[6] !== 'fogo').map(q => virar(q, d));
    return Object.assign(b, { tipo: 4, vira: { k, d }, tex: f.tex.map(t => T[t]), corpo: [virar(f.corpo, d).slice(0, 6)],
      caixas: c.map(q => [...q.slice(0, 6), T[CHAMA[q[6]]?.[+aceso] || q[6]], q[6] === 'tijolo' ? 0 : 1 + VOLTAS[d], tapadas(q, c)]) });
  };
  for (const [k, fim, caixas] of [['bancada', ''], ['fornalha', ''], ['fornalha', '_on'], ['bau', ''], ['bau', '_ab', CASCO], ['lanterna_abobora', '']])
    for (const d of [PADRAO, 0, 1, 3]) {
      const n = nome(k, d, fim);
      if (d !== PADRAO) { B[n] = blocos.length; blocos.push({ ...blocos[B[k + fim]], k: n, drop: k }); }
      vestir(blocos[B[n]], k, d, caixas || FORMAS[k].caixas, fim === '_on');
    }
}
return { TEX, FORMAS, TAMPA, EIXO, PADRAO, nome, montar };
})();
if (typeof module !== 'undefined') module.exports = Objetos;
