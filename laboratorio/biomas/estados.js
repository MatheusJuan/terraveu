// Estados de cada criatura, para o laboratório, os retratos e as medidas. [chave, nome, f(m, c, dt)]: c é o tempo desde a troca, e f devolve a velocidade. O que ela escreve em m é o que a IA do jogo escreveria.
const BI_anda = v => () => v, BI_golpe = (nome, pausa = .7) => (m, c) => { const g = m.d.golpes[nome], total = g.arma + g.volta + pausa, q = c % total; m.golpe = q < g.arma + g.volta ? nome : null; m.golpeT = q; m.acertou = q >= g.arma; m.bote = q >= g.arma ? Math.max(0, 1 - (q - g.arma) * 4) : 0; return 0; };
// Salto repetido: impulso v, com o preparo antes. Devolve a velocidade para a frente.
const BI_pula = (m, c, v, frente, pausa = .7, prep = .2) => { const T = 2 * v / 26, q = c % (pausa + T); m.prepara = q > pausa - prep && q < pausa ? 1 : 0; if (q < pausa) return 0; const a = q - pausa; m.chao = false; m.v[1] = v - 26 * a; m.p[1] = v * a - 13 * a * a; return frente; };
const BI_CAT = {
  ra: { chao: 'ouro_topo', olho: .4, longe: 2.3, passo: 1.15, parentes: ['caranguejo', 'fujao', 'pipoco'], solto: ['nada'], rapido: { pula: .4 }, t: { pula: [.72, .9, 1.14] }, estados: [['parado', 'Sentada', BI_anda(0)], ['canta', 'Cantando', (m, c) => { m.canta = c % 3 < 1.9 ? 1 : 0; return 0; }], ['pula', 'Saltando', (m, c) => BI_pula(m, c, 5.2, 2.4)], ['nada', 'Nadando', m => { m.boia = true; return 1.3; }]] },
};
