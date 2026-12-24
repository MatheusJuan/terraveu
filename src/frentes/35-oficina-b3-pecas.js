/* ====================== OFICINA: PEÇAS DAS ESPECIALIZAÇÕES ====================== */
// Uma peça a mais por fora do modelo aprovado, que não muda. Cada uma é desenhada com a base em z = 0, o lado de fora em +z e o alto em +y.
// Onde ela prende em cada robô: junta, posição na junta e giro (90° põe o lado de fora no flanco).
const OF_LUGAR = { semeador: ['corpo', 0, .06, .3, 0] };
const OF_PECAS = () => {
  const M = RO_M, cor = t => tom(RO_TIPOS[t].cor, { varia: .05, topo: .12 }), P = {};
  const pe = (w = .13, h = .13) => [...cubo(0, 0, .012, w, h, .034, M.graf, { r: .012 }), ...[-1, 1].flatMap(s => RO_pino([s * w * .34, h * .34, .026], [s * w * .34, h * .34, .037], .012, M.acoC, .003, RO_8))];
  { const c = cor('semeador');
    // Tanque em pé, com cinta, nível de água à vista e duas saídas para baixo.
    P.irrigador = [...pe(.12, .16), ...loft('y', [[0, -.13, .11, .08, .08], [0, -.11, .11, .16, .16], [0, .13, .11, .16, .16], [0, .16, .11, .08, .08]], RO_12, (i, k) => i === 1 ? k % 6 < 2 ? OF_CIANO : M.casca : c), ...[-.07, .09].flatMap(y => RO_pino([0, y - .014, .11], [0, y + .014, .11], .088, M.graf, .005)), ...RO_pino([0, .155, .11], [0, .19, .11], .026, M.acoC, .006, RO_8), ...dois(haste([[.05, -.1, .12, .03, .03], [.1, -.17, .14, .028, .028], [.13, -.21, .16, .045, .045]], M.aco, CAIXA, [0, 0, 1]))];
    // Duas foices abertas, uma de cada lado do suporte.
    P.colhedor = [...pe(.12, .12), ...RO_pino([0, 0, .03], [0, 0, .1], .05, c, .012), ...dois(haste([[.02, .0, .08, .05, .03], [.12, .05, .09, .06, .026], [.2, .15, .09, .055, .022], [.21, .25, .08, .035, .016], [.16, .32, .07, .006, .008]], (i, k) => k % 2 ? M.acoC : M.aco, CAIXA, [0, 0, 1])), ...dois(cubo(.045, .01, .085, .05, .07, .05, M.graf, { r: .01 }))];
  }
  return P;
};
ESCULPIDOS.of_pecas = { max: 12, malhas: OF_PECAS, ritmo: () => 1, juntas: {}, pose: () => null };
// Põe a peça de r.esp no lugar dela. F: o modelo do robô, já posado.
function OF_desenhaEsp(r, F, base, luz) { const l = OF_LUGAR[r.t], G = prepararModelo(ESCULPIDOS.of_pecas).partes[r.esp]; if (!l || !G) return; monta(mB, l[1], l[2], l[3], 0, l[4] * Math.PI / 180, 0, 1, 1, 1); mB.premultiply(F.M[l[0]]).premultiply(base); porParte(G, mB, luz); }
// Retrato do robô com a peça, para a tela da mesa. Sem peça, é o ícone de sempre.
const OF_retratos = {}; function OF_retrato(t, q) {
  if (!OF_ESP[t]?.[q]) return icone('robo_' + t); if (OF_retratos[t + q]) return OF_retratos[t + q]; const corpo = RO_figura(t), [j, x, y, z, g] = OF_LUGAR[t], m = monta(M(), x, y, z, 0, g * Math.PI / 180, 0, 1, 1, 1).premultiply(ESCULPIDOS['robo_' + t].M[j]);
  return OF_retratos[t + q] = RO_retrato(t, [...corpo, ...prepararModelo(ESCULPIDOS.of_pecas).partes[q].tris.map(f => ({ cor: f.m.cor, luz: f.m.luz, v: f.v.map(p => v3(...p).applyMatrix4(m).toArray()) }))]);
}
