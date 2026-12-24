/* ====================== OFICINA: PEÇAS DAS ESPECIALIZAÇÕES ====================== */
// Uma peça a mais por fora do modelo aprovado, que não muda. Cada uma é desenhada com a base em z = 0, o lado de fora em +z e o alto em +y.
// Onde ela prende em cada robô: junta, posição na junta, giro (90° põe o lado de fora no flanco) e até onde a peça sobe, para a garra.
const OF_LUGAR = { semeador: ['corpo', 0, .06, .3, 0], lenhador: ['corpo', .28, .1, .12, 90], sentinela: ['miolo', 0, .0, .2, 0], escavador: ['corpo', .27, .16, .06, 90], carregador: ['chassi', 0, .13, .33, 0], explorador: ['corpo', .37, .06, -.02, 0, .03], pescador: ['corpo', .19, .2, .06, 90], construtor: ['tronco', 0, .245, .29, 0], cuidador: ['corpo', .27, .06, .05, 90] };
const OF_PECAS = () => {
  const M = RO_M, cor = t => tom(RO_TIPOS[t].cor, { varia: .05, topo: .12 }), P = {};
  const pe = (w = .13, h = .13) => [...cubo(0, 0, .012, w, h, .034, M.graf, { r: .012 }), ...[-1, 1].flatMap(s => RO_pino([s * w * .34, h * .34, .026], [s * w * .34, h * .34, .037], .012, M.acoC, .003, RO_8))];
  { const c = cor('semeador');
    // Tanque em pé, com cinta, nível de água à vista e duas saídas para baixo.
    P.irrigador = [...pe(.12, .16), ...loft('y', [[0, -.13, .11, .08, .08], [0, -.11, .11, .16, .16], [0, .13, .11, .16, .16], [0, .16, .11, .08, .08]], RO_12, (i, k) => i === 1 ? k % 6 < 2 ? OF_CIANO : M.casca : c), ...[-.07, .09].flatMap(y => RO_pino([0, y - .014, .11], [0, y + .014, .11], .088, M.graf, .005)), ...RO_pino([0, .155, .11], [0, .19, .11], .026, M.acoC, .006, RO_8), ...dois(haste([[.05, -.1, .12, .03, .03], [.1, -.17, .14, .028, .028], [.13, -.21, .16, .045, .045]], M.aco, CAIXA, [0, 0, 1]))];
    // Duas foices abertas, uma de cada lado do suporte.
    P.colhedor = [...pe(.12, .12), ...RO_pino([0, 0, .03], [0, 0, .1], .05, c, .012), ...dois(haste([[.02, .0, .08, .05, .03], [.12, .05, .09, .06, .026], [.2, .15, .09, .055, .022], [.21, .25, .08, .035, .016], [.16, .32, .07, .006, .008]], (i, k) => k % 2 ? M.acoC : M.aco, CAIXA, [0, 0, 1])), ...dois(cubo(.045, .01, .085, .05, .07, .05, M.graf, { r: .01 }))];
  }
  { const c = cor('lenhador'), folha = tom('#5cae4e', { varia: .08 }), folhaE = tom('#3f8a3a'), terra = tom('#5b4030');
    // Vaso preso no flanco, com uma muda nova.
    P.viveirista = [...pe(.13, .1), ...loft('y', [[0, -.1, .1, .1, .1], [0, .02, .1, .16, .16], [0, .02, .1, .19, .19], [0, .06, .1, .19, .19], [0, .06, .1, .15, .15]], RO_8, (i, k) => i > 0 && i < 4 ? c : i ? terra : M.graf), ...haste([[0, .05, .1, .026, .026], [.01, .16, .1, .02, .02], [0, .26, .1, .012, .012]], folhaE, CAIXA), ...[[0, .15, 0], [2.1, .19, .1], [4.2, .23, -.1]].flatMap(([a, y, d], i) => move3(loft('z', [[0, 0, 0, .012, .01], [0, .02, .06, .08 - i * .012, .014], [0, .01, .13 - i * .02, .006, .006]], CAIXA, i % 2 ? folhaE : folha), 0, y, .1, 0, a, 0))];
    // Disco de serra em pé, com capa de proteção em cima.
    P.serrador = [...pe(.12, .12), ...RO_pino([0, 0, .03], [0, 0, .1], .035, M.graf), ...RO_pino([0, 0, .058], [0, 0, .072], .135, (i, k) => i === 1 ? M.acoC : M.aco, .004, RO_16), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * VOLTA; return move3(cubo(.14, 0, 0, .04, .03, .012, M.acoC, { r: .003 }), 0, 0, .065, 0, 0, a); }).flat(), ...haste(Array.from({ length: 6 }, (_, i) => { const a = .35 + i / 5 * 2.45; return [Math.cos(a) * .165, Math.sin(a) * .165, .065, .05, .02]; }), c, CAIXA, [0, 0, 1]), ...RO_pino([0, 0, .07], [0, 0, .105], .05, c, .01, RO_8)];
  }
  { const c = tom('#c9772b', { varia: .05, topo: .12 }), rosa = tom('#e78fa6'), leite = tom('#f6f1e4', { luz: .12 });
    // Mamadeira na lateral, com a correia.
    P.criador = [...pe(.12, .14), ...loft('y', [[0, -.15, .1, .1, .1], [0, -.13, .1, .15, .15], [0, .06, .1, .15, .15], [0, .1, .1, .09, .09]], RO_12, (i, k) => i === 1 ? k % 4 ? leite : M.acoC : leite), ...RO_pino([0, .09, .1], [0, .13, .1], .056, c, .008), ...loft('y', [[0, .13, .1, .07, .07], [0, .165, .1, .05, .05], [0, .19, .1, .036, .036], [0, .2, .1, .012, .012]], RO_8, rosa), ...RO_pino([0, -.045, .1], [0, -.01, .1], .082, c, .006)];
    // Tesoura aberta, com as argolas para trás.
    P.tosador = [...pe(.1, .1), ...RO_pino([0, 0, .02], [0, 0, .085], .024, c, .006, RO_8), ...[-1, 1].flatMap(s => [...haste([[s * -.055, -.13, .06 + s * .008, .03, .018], [0, 0, .06 + s * .008, .04, .018], [s * .06, .15, .06 + s * .008, .036, .014], [s * .075, .25, .06 + s * .008, .006, .006]], s > 0 ? M.acoC : M.aco, CAIXA, [0, 0, 1]), ...move3(RO_anel(.048, .024, .026, c, 10), s * -.075, -.175, .06, Math.PI / 2, 0, 0)])];
  }
  { const c = cor('pescador');
    // Carretel grande de manivela.
    P.paciente = [...pe(.12, .12), ...RO_pino([0, 0, .03], [0, 0, .055], .12, c, .01, RO_16), ...RO_pino([0, 0, .055], [0, 0, .115], .075, (i, k) => k % 2 ? M.casca : M.sombra, .004, RO_16), ...RO_pino([0, 0, .115], [0, 0, .14], .12, c, .01, RO_16), ...haste([[0, 0, .15, .03, .018], [.1, .05, .15, .026, .018]], M.aco, CAIXA, [0, 0, 1]), ...RO_pino([.1, .05, .15], [.1, .05, .2], .022, M.graf, .006, RO_8)];
    // Puçá: aro aberto e a malha caída.
    P.rede = [...pe(.1, .12), ...haste([[0, -.02, .03, .03, .03], [0, .08, .09, .028, .028], [0, .13, .12, .028, .028]], M.graf, CAIXA), ...move3(RO_anel(.12, .02, .026, c, 14), 0, .15, .2, 0, 0, 0), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * VOLTA; return haste([[Math.cos(a) * .115, .145, .2 + Math.sin(a) * .115, .01, .01], [Math.cos(a) * .085, .04, .2 + Math.sin(a) * .085, .01, .01], [Math.cos(a) * .02, -.05, .2 + Math.sin(a) * .02, .01, .01]], M.casca, CAIXA, [Math.sin(a), 0, -Math.cos(a)]); }).flat(), ...move3(RO_anel(.092, .008, .008, M.casca, 10), 0, .06, .2), ...move3(RO_anel(.056, .008, .008, M.casca, 8), 0, .0, .2)];
  }
  { const c = cor('carregador'), mad = tom('#8a5f42', { varia: .08 }), madE = tom('#6b4636');
    // Segundo baú, engatado atrás.
    P.duplo = [...pe(.18, .08), ...cubo(0, .06, .13, .36, .22, .2, mad, { r: .02 }), ...cubo(0, .19, .13, .38, .06, .22, madE, { r: .02 }), ...[-.12, .12].flatMap(x => cubo(x, .075, .13, .04, .27, .226, c, { r: .008 })), ...cubo(0, .14, .236, .06, .07, .02, M.acoC, { r: .008 })];
    // Dois escapes de turbina e um aerofólio.
    P.expresso = [...pe(.2, .08), ...dois([...RO_pino([.1, .0, .02], [.1, .03, .2], .05, (i, k) => i === 1 ? k % 3 ? M.aco : c : M.graf, .012, RO_12, .062), ...RO_pino([.1, .03, .198], [.1, .031, .204], .044, OF_AMBAR, .003), ...haste([[.12, .04, .05, .03, .02], [.13, .15, .09, .03, .02]], M.graf, CAIXA)]), ...move3(cubo(0, 0, 0, .44, .025, .11, c, { r: .01 }), 0, .165, .1, -.22, 0, 0), ...dois(cubo(.225, .165, .1, .016, .08, .13, M.casca, { r: .006 }))];
  }
  { const c = cor('construtor'), papel = tom('#f2ead6'), azul = tom('#4f86c6');
    // Plantas enroladas, presas por cima da mochila.
    P.mestre = [...cubo(0, -.02, .02, .2, .05, .12, M.graf, { r: .014 }), ...[[0, .045, .02, .05, papel, .5], [.0, .05, .11, .042, azul, .42], [0, .118, .06, .038, papel, .46]].flatMap(([, y, z, r, m, w]) => [...RO_pino([-w / 2, y, z], [w / 2, y, z], r, m, .008), ...dois(RO_pino([w / 2 - .002, y, z], [w / 2 + .004, y, z], r * .5, M.graf, .002, RO_8))]), ...dois(haste([[.11, -.02, -.045, .035, .014], [.11, .09, -.045, .035, .014], [.11, .175, .055, .035, .014], [.11, .09, .165, .035, .014], [.11, -.02, .12, .035, .014]], c, CAIXA, [1, 0, 0]))];
    // Um arco de ponte em treliça, em miniatura.
    P.pontes = [...cubo(0, -.02, .02, .2, .05, .12, M.graf, { r: .014 }), ...cubo(0, .02, .06, .52, .03, .12, M.casca, { r: .008 }), ...[0, .12].flatMap(z => [...haste(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI; return [-Math.cos(a) * .25, .03 + Math.sin(a) * .17, z, .03, .022]; }), c, CAIXA, [0, 0, 1]), ...[-.16, -.08, 0, .08, .16].flatMap(x => cubo(x, .03 + Math.sqrt(1 - (x / .25) ** 2) * .085, z, .014, Math.sqrt(1 - (x / .25) ** 2) * .17, .014, M.aco, { r: .003 }))])];
  }
  { const c = cor('explorador'), luz = tom('#ffe2a0', { luz: .9, varia: 0 });
    // Holofote pendurado, apontado para a frente.
    P.farol = [...haste([[0, .02, 0, .06, .06], [0, -.06, 0, .05, .05]], M.graf, CAIXA), ...dois(haste([[.03, -.05, 0, .025, .03], [.13, -.08, 0, .025, .03], [.13, -.15, 0, .025, .03]], M.graf, CAIXA, [0, 0, 1])), ...loft('z', [[0, -.15, .12, .1, .1], [0, -.15, .09, .17, .17], [0, -.15, -.05, .23, .23], [0, -.15, -.12, .27, .27], [0, -.15, -.12, .22, .22], [0, -.15, -.1, .2, .2]], RO_16, (i, k) => i === 3 || i === 2 ? c : i > 3 ? M.graf : k % 4 ? M.casca : M.sombra), ...RO_pino([0, -.15, -.1], [0, -.15, -.112], .098, luz, .004, RO_16)];
    // Sonda: três anéis que se fecham num núcleo aceso.
    P.prospector = [...haste([[0, .02, 0, .07, .07], [0, -.05, 0, .05, .05]], M.graf, CAIXA), ...[[-.06, .13], [-.115, .1], [-.165, .07]].flatMap(([y, r], i) => move3(RO_anel(r, .03, .024, i % 2 ? M.acoC : c, 16), 0, y, 0)), ...[0, 1, 2].flatMap(i => { const a = i * VOLTA / 3 + .5, C_ = Math.cos(a), S = Math.sin(a); return haste([[C_ * .13, -.05, S * .13, .02, .02], [C_ * .07, -.17, S * .07, .02, .02], [0, -.24, 0, .02, .02]], M.graf, CAIXA, [S, 0, -C_]); }), ...loft('y', [[0, -.2, 0, .01, .01], [0, -.13, 0, .075, .075], [0, -.06, 0, .03, .03]], RO_8, OF_CIANO), ...RO_bola(0, -.245, 0, .024, c)];
  }
  { const c = cor('escavador');
    // Broca reserva, com o fio em espiral.
    P.perfurador = [...pe(.15, .15), ...RO_pino([0, 0, .03], [0, 0, .07], .085, c, .012), ...loft('z', [[0, 0, .07, .15, .15], [0, 0, .11, .13, .13], [0, 0, .15, .1, .1], [0, 0, .19, .07, .07], [0, 0, .24, .012, .012]], RO_8, (i, k) => (i * 2 + k) % 4 < 2 ? M.acoC : M.graf), ...[0, 1, 2].flatMap(i => move3(RO_anel(.078 - i * .017, .014, .014, c, 12), 0, 0, .095 + i * .04, Math.PI / 2, 0, 0))];
    // Peneira redonda, de malha fina.
    P.peneira = [...pe(.12, .1), ...haste([[0, 0, .03, .04, .03], [0, .02, .08, .04, .03]], M.graf, CAIXA), ...move3([...RO_anel(.14, .02, .07, (i, k) => k % 2 ? c : M.casca, 18), ...[-.09, -.045, 0, .045, .09].flatMap(q => { const L = Math.sqrt(.135 ** 2 - q * q) * 2; return [...cubo(q, -.015, 0, .008, .008, L, M.acoC, { r: .002 }), ...cubo(0, -.015, q, L, .008, .008, M.aco, { r: .002 })]; })], 0, .05, .2, .5, 0, 0), ...dois(cubo(.045, .0, .235, .03, .03, .03, OF_AMBAR, { r: .008 }))];
  }
  { const c = cor('sentinela');
    // Placa de blindagem curva, com a borda acesa.
    P.escudo = [...RO_pino([0, 0, 0], [0, 0, .08], .045, M.graf, .01), ...dois(haste([[0, .02, .1, .34, .022], [.1, .015, .088, .32, .022], [.19, .0, .05, .24, .022], [.23, -.01, .015, .14, .018]].map(([x, y, z, w, e]) => [x, y, z, w, e]), (i, k) => i === 2 ? c : M.casca, CAIXA, [0, 0, 1])), ...cubo(0, .02, .116, .05, .2, .016, OF_CIANO, { r: .006 })];
    // Luneta comprida sobre um braço, apontada para a frente.
    P.vigia = [...RO_pino([0, 0, 0], [0, 0, .06], .04, M.graf, .008), ...haste([[0, 0, .05, .04, .04], [.0, .16, .08, .036, .036], [0, .3, .04, .036, .036]], M.graf, CAIXA), ...RO_pino([0, .33, .12], [0, .33, -.04], .045, M.casca, .01), ...RO_pino([0, .33, -.04], [0, .33, -.2], .057, (i, k) => i === 1 ? k % 3 ? M.casca : M.sombra : M.graf, .01), ...RO_pino([0, .33, -.2], [0, .33, -.26], .07, c, .01), ...RO_pino([0, .33, -.258], [0, .33, -.266], .052, OF_CIANO, .003), ...RO_pino([0, .33, .115], [0, .33, .16], .05, c, .01), ...RO_pino([0, .385, .02], [0, .43, .02], .02, OF_AMBAR, .005, RO_8)];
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
