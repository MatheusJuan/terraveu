// O que cada modelo exporta: de onde vem, que clipes tem e o que o jogo desenha em volta das juntas.
// Um clipe roda a pose do jogo com o tempo correndo de verdade. passo(m, c) escreve o que a IA escreveria e devolve a velocidade para a frente. volta: o fim se emenda no começo. aquece: segundos rodados antes de gravar.
const GOLPE = v => (m, c, dt) => { m.bote = Math.max(0, m.bote - dt * 4); return v(m, c, dt) || 0; }, G = 26; // gravidade do jogo
export const FICHAS = {
  jogador: {
    nome: 'Viajante (jogador chibi)', altura: 1.75, fonte: 'src/gente.js',
    abre: T => { const F = T.avalia('vestir')(T.avalia('aparenciaValida(null)'), {}), est = T.avalia('estadoPessoa'), pose = T.avalia('posePessoa'); return { F, novo: () => ({ p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pit: 0, chao: true, golpe: 0, item: null, esq: null, semente: 0 }), pose: (m, t, dt) => pose(est(m, dt), m, t, F.por, F.M) }; }, ritmo: v => 1.6 + v * .28,
    clipes: {
      parado: { dur: 6, volta: true, passo: () => 0 },
      anda: { ciclos: 4, v: 4.3, volta: true, passo: m => { m.corre = false; return 4.3; } },
      corre: { ciclos: 4, v: 6.1, volta: true, passo: m => { m.corre = true; return 6.1; } },
      golpe: { dur: .36, passo: (m, c) => { m.golpe = Math.max(0, 1 - c * 3.3); return 0; } },
      pula: { dur: .8, passo: (m, c) => { const v = 8.3 - G * c, y = 8.3 * c - G / 2 * c * c; m.chao = y <= 0 && c > .1; m.v[1] = m.chao ? 0 : v; return 0; } },
    },
  },
  bolim: {
    nome: 'Bolim (animal manso)', altura: .95, fonte: 'src/bichos.js',
    clipes: { parado: { dur: 8, volta: true, passo: () => 0 }, anda: { ciclos: 4, v: 1.5, volta: true, passo: () => 1.5 }, foge: { ciclos: 6, v: 3.3, volta: true, passo: () => 3.3 } },
  },
  espreita: {
    nome: 'Espreita (hostil)', altura: .85, fonte: 'src/modelos.js',
    clipes: {
      parado: { dur: 8, volta: true, passo: () => 0 }, anda: { ciclos: 3, v: 1.6, volta: true, passo: () => 1.6 }, corre: { ciclos: 4, v: 4.5, volta: true, passo: () => 4.5 },
      // Agacha, salta a 6,4 para cima e 9 para a frente e morde ao cair, como em src/jogo.js.
      bote: { dur: 1.5, passo: GOLPE((m, c) => { const a = c - .45, T = 2 * 6.4 / G; m.espera = Math.max(0, .45 - c); m.chao = a < 0 || a > T; m.v[1] = m.chao ? 0 : 6.4 - G * a; if (a > T && !m.mordeu) { m.mordeu = 1; m.bote = 1; } return m.chao ? 0 : 9; }) },
    },
  },
  lenhador: {
    nome: 'Lenhador (robô)', altura: .75, chave: 'robo_lenhador', fonte: 'src/frentes/30-robos-a-modelos.js', extras: 'robo',
    mob: () => ({ t: 'lenhador', e: [0, -99, 0], /* longe da doca */ est: 'trabalhando', slots: [{ k: 'tronco_mar', n: 24 }], op: {}, _: { s: .3 }, bat: 100 }),
    clipes: { parado: { dur: 8, volta: true, passo: m => { m.tarefa = null; return 0; } }, anda: { ciclos: 4, v: 1.6, volta: true, passo: m => { m.tarefa = null; return 1.6; } }, corta: { dur: 88 / 30, /* 14 voltas do disco */ volta: true, aquece: 3, passo: m => { m.tarefa = { f: 1, a: 'cortar' }; return 0; } } },
  },
  fenix: {
    nome: 'Fênix de Obsidiana', altura: 4.6, fonte: 'src/frentes/60-fenix-a-modelo.js', uvDoChefe: true, brasa: .75,
    mob: () => ({ t: 'fenix', ch: { pose: {}, lugar: {} } }),
    clipes: {
      pousada: { dur: 8, volta: true, aquece: 3, passo: m => { m.ch.pose = {}; m.chao = true; return 0; } }, voa: { dur: 131 / 30, /* 5 batidas de asa */ volta: true, aquece: 3, passo: m => { m.ch.pose = { voa: 1, bate: 1 }; m.chao = false; return 0; } },
      ruge: { dur: 4, volta: false, aquece: 3, passo: (m, c) => { m.chao = true; m.ch.pose = c > .1 && c < 2.6 ? { abre: 1, crista: 1, boca: .6 } : {}; return 0; } }, sopra: { dur: 5, volta: false, aquece: 3, passo: (m, c) => { m.chao = true; m.ch.pose = c > .1 && c < 3.6 ? { sopra: c > .8 ? 1 : 0, boca: 1, crista: 1, abre: .5 } : {}; return 0; } },
    },
  },
  guardiao: {
    nome: 'Guardião do Véu', altura: 3.3, fonte: 'src/modelos.js', extras: 'linha',
    mob: () => ({ t: 'guardiao', golpeT: 9 }),
    clipes: {
      parado: { dur: 8, volta: true, passo: m => { m.golpeT = 9; return 0; } }, anda: { ciclos: 4, v: 2.3, volta: true, passo: m => { m.golpeT = 9; return 2.3; } },
      soco: { dur: 2, passo: GOLPE((m, c) => { m.golpeT = 9; m.espera = c < .9 ? Math.max(.001, .9 - c) : 0; if (c >= .9 && !m.bateu) { m.bateu = 1; m.bote = 1; } return 0; }) },
      // A agulha sobe e junta os cacos (o contador do jogo desce de 1 a 0,12); na rajada ele volta a 4,48 e torna a descer.
      magia: { dur: 3.4, passo: (m, c) => { m.golpeT = c < 1.6 ? 1 - .88 * c / 1.6 : c < 2.4 ? .12 : 4.48 - (c - 2.4); return 0; } },
    },
  },
};
