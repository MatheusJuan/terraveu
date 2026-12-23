/* ====================== GUARDIÃO DO VÉU: O PLANO DA LUTA ====================== */
// Conta pura: que golpe vem em cada fase, onde cada magia nasce e quando. teste-guardiao.mjs roda este arquivo no Node e confere, par a par, que sempre há por onde sair.
const GU_FASES = [1, .68, .36], GU_RAIO = 15, GU_RITMO = [1.12, 1, .92];
// magias: [tipo, segundo em que nasce]. abre: quanto tempo ele fica sem os anéis depois do último golpe. É a hora de bater.
const GU_GOLPES = {
  selo: { magias: [['selo', 0]], abre: 2.6 },
  selos: { magias: [['selo', 0], ['selo', 2.4], ['selo', 4.8]], abre: 3 }, // três seguidos, cada um onde o alvo estiver; o próximo só nasce quando o anterior já detonou
  feixe: { magias: [['feixe', 0]], abre: 2.8 },
  chuva: { magias: [['chuva', 0]], abre: 2.8 },
  portais: { magias: [['portal', 0], ['portal', .5]], abre: 2.4 },
  campo: { magias: [['campo', 0]], abre: 3.4 },
  // Fase final. O segundo golpe só trava depois que o primeiro já bateu, ou então deixa livre o caminho da fuga.
  'selo+feixe': { magias: [['selo', 0], ['feixe', .8]], abre: 3.8 },
  'chuva+selo': { magias: [['chuva', 0], ['selo', 3.7]], abre: 3.8 },
  'portais+feixe': { magias: [['portal', 0], ['portal', .4], ['feixe', 1.4]], abre: 3.8 },
  'campo+portal': { magias: [['campo', 0], ['portal', .6]], abre: 4 },
};
// Pares que se anulam, e por isso não existem na luta: a marca ou o selo pode cair bem na abertura do campo. campo+feixe fica de fora só por cautela: a prova não achou quem ficasse preso.
const GU_PROIBIDOS = ['campo+selo', 'campo+chuva'];
const GU_ORDEM = [['selo', 'feixe', 'selos', 'feixe'], ['chuva', 'feixe', 'campo', 'portais', 'selos'], ['selo+feixe', 'campo+portal', 'chuva+selo', 'portais+feixe']];
const GU_faseDe = v => GU_FASES.reduce((f, q, i) => v <= q ? i : f, 0);
const GU_preso = (p, c, r) => { const x = p[0] - c[0], z = p[2] - c[2], d = Math.hypot(x, z); return d <= r ? [p[0], c[1], p[2]] : [c[0] + x / d * r, c[1], c[2] + z / d * r]; };
// Onde e como nasce a magia i do golpe. e: { centro, chefe, alvo, fase, s, i }. Devolve [lugar, opções] para MG_nova e MG_lanca.
function GU_poe(tipo, { centro, chefe, alvo, fase = 0, s = 1, i = 0 }) {
  const ritmo = GU_RITMO[fase], o = { ritmo, s }, para = Math.atan2(chefe[2] - alvo[2], chefe[0] - alvo[0]);
  if (tipo === 'selo') return [GU_preso(alvo, centro, GU_RAIO - 1), { ...o, r: 3.6, dano: 7 }];
  if (tipo === 'feixe') return [[chefe[0], chefe[1] + 2.1, chefe[2]], { ...o, dir: [alvo[0] - chefe[0], -1, alvo[2] - chefe[2]], dano: 8, segue: 2 + fase * .2 }];
  if (tipo === 'chuva') return [GU_preso(alvo, centro, 6), { ...o, alvo: [...alvo], marcas: 8 + fase, passo: .28, dano: 5 }];
  if (tipo === 'portal') { const a = para + (i % 2 ? 1 : -1) * 1.35 + (MG_h(s, 4) - .5) * .4, p = [centro[0] + Math.cos(a) * 11.6, centro[1], centro[2] + Math.sin(a) * 11.6]; return [p, { ...o, dir: [centro[0] - p[0], 0, centro[2] - p[2]], quantas: fase > 1 ? 1 : 2 }]; }
  // O campo cabe inteiro na arena, e a abertura olha para o meio dela: quem sai nunca dá na parede.
  const p = GU_preso(alvo, centro, GU_RAIO - 7.4), d = Math.hypot(p[0] - centro[0], p[2] - centro[2]), gira = (MG_h(s, 8) < .5 ? 1 : -1) * .28; return [p, { ...o, a0: (d > 1.5 ? Math.atan2(centro[2] - p[2], centro[0] - p[0]) : MG_h(s, 6) * MG_VOLTA) - gira * 3 + (MG_h(s, 7) - .5) * .8, gira, dano: 9 }];
}
