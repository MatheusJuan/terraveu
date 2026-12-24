// Modelos da frente robos: node godot/ferramentas/modelos.mjs robo_semeador robo_semeador_pecas ...
// robo_<tipo>: o robô inteiro, um clipe por estado, com o rosto e as luzes daquele estado.
// robo_<tipo>_pecas, robo_rosto e of_*: um osso por junta, na origem e sem escala. É o que Robos e Oficina desenham com Desenho.parte(), na matriz da pose viva.
// Tabelas: node godot/ferramentas/dados.mjs com os nomes de DADOS, no fim deste arquivo.
const longe = { e: [0, -99, 0] }, tarefa = (a, o = {}) => m => { m.tarefa = { f: 1, a, t: 0, dur: 9, p: [0, 0, -1], ...o }; return 0; }, quieto = m => { m.tarefa = null; return 0; }, anda = v => m => { m.tarefa = null; return v; };
const dorme = m => { m.tarefa = null; m.est = 'desligado'; m.e = [Math.floor(m.p[0]), 0, Math.floor(m.p[2])]; m.p[0] = m.e[0] + .5; m.p[2] = m.e[2] + .5; m.p[1] = 3 / 16; return 0; }, triste = m => { m.tarefa = null; m.est = 'sem_bau'; return 0; };
const robo = (t, nome, altura, arq, v, faz, slots = []) => ({ nome: nome + ' (robô)', altura, chave: 'robo_' + t, fonte: `src/frentes/30-robos-${arq}-modelos.js`, extras: 'robo', mob: () => ({ t, est: 'trabalhando', slots, op: { luz: '1' }, _: { s: .3, pensa: 1 }, bat: 100, vida: 24, ...longe }),
  clipes: { parado: { dur: 8, volta: true, passo: m => { m.est = 'esperando'; return quieto(m); } }, anda: { ciclos: 4, v, volta: true, passo: anda(v) }, ...Object.fromEntries(Object.entries(faz).map(([n, [dur, passo]]) => [n, { dur, volta: true, aquece: 3, passo }])), dorme: { dur: 6, volta: true, aquece: 3, passo: dorme }, triste: { dur: 6, volta: true, aquece: 3, passo: triste } } });
const madeira = [{ k: 'tronco_mar', n: 24 }], carga = [{ k: 'pedra', n: 160 }];
export const ROBOS = {
  semeador: robo('semeador', 'Semeador', .75, 'a', 2.6, { rega: [4, tarefa('regar')], colhe: [4, tarefa('colher')] }), lenhador: robo('lenhador', 'Lenhador', .75, 'a', 2, { corta: [88 / 30, tarefa('cortar')], planta: [3, tarefa('mudar')] }, madeira),
  sentinela: robo('sentinela', 'Sentinela', .7, 'a', 4.4, { luta: [4, m => { m.est = 'lutando'; return quieto(m); }] }), escavador: robo('escavador', 'Escavador', .8, 'a2', 1.5, { cava: [4, tarefa('minerar')] }, carga), carregador: robo('carregador', 'Carregador', .8, 'a2', 3, { pega: [4, tarefa('pegar')] }, carga),
  explorador: robo('explorador', 'Explorador', .8, 'a2', 4.2, { sonda: [4, m => { m._.eco = 1; return quieto(m); }] }), pescador: robo('pescador', 'Pescador', .8, 'a2', 2.2, { pesca: [6, tarefa('pescar', { dur: 99 })], fisga: [3, tarefa('pescar', { dur: 1 })] }, [{ k: 'peixe_cru', n: 3 }]),
  construtor: robo('construtor', 'Construtor', .8, 'a2', 1.9, { assenta: [4, tarefa('assentar')] }, [{ k: 'tijolo', n: 30 }]), cuidador: robo('cuidador', 'Cuidador', .95, 'a2', 2.3, { tosa: [4, tarefa('tosar')] }),
};
// Cada parte vira uma junta na origem. A que divide a malha com outra (as quatro rodas) sai uma vez por junta, para o nome ser sempre o da junta.
const pecas = (nome, fonte, pega) => ({ nome: nome + ', em peças', altura: 1, fonte, ritmo: () => 1, clipes: { parado: { dur: 1 / 15, passo: () => 0 } }, abre: T => {
  const O = T.prepararModelo(pega(T)), nomes = Object.keys(O.juntas).length ? O.juntas : Object.fromEntries(Object.keys(O.partes).map(k => [k, k])), F = { partes: O.partes, M: {}, juntas: Object.fromEntries(Object.entries(nomes).filter(([, k]) => O.partes[k].tris.length)), ritmo: () => 1 };
  F.por = n => { F.M[n] = new T.THREE.Matrix4(); }; return { F, novo: () => ({ p: [0, 0, 0], v: [0, 0, 0], fase: 0 }), pose: () => { for (const j in F.juntas) F.por(j, null); return {}; } }; } });
export const FICHAS = {
  ...Object.fromEntries(Object.entries(ROBOS).map(([t, f]) => ['robo_' + t, f])), ...Object.fromEntries(Object.entries(ROBOS).map(([t, f]) => [`robo_${t}_pecas`, pecas(f.nome, f.fonte, T => T.ESCULPIDOS['robo_' + t])])),
  robo_rosto: pecas('Rostos dos robôs', 'src/frentes/30-robos-a-modelos.js', T => T.avalia('RO_ROSTO')), robo_lente: pecas('Lente do Explorador', 'src/frentes/30-robos-a2-modelos.js', T => { const { lente } = T.prepararModelo(T.ESCULPIDOS.robo_explorador).partes; return { partes: { lente }, juntas: { lente: 'lente' } }; }),
  ...Object.fromEntries([['of_mesa', 'Mesa de montagem', 'b2-mesa'], ['of_ponte', 'Ponte e garra', 'b2-mesa'], ['of_bateria', 'Bateria', 'b2-mesa'], ['of_terminal', 'Terminal de pesquisa', 'b-modelos'], ['of_pecas', 'As dezoito peças das especializações', 'b3-pecas']].map(([k, n, a]) => [k, pecas(n, `src/frentes/35-oficina-${a}.js`, T => T.ESCULPIDOS[k])])),
};
export const DADOS = 'RO_ESTADOS RO_TIPOS RO_ACOES RO_LUZES RO_PLANTAS RO_ISCAS OF_RAMOS OF_PROJETOS OF_LUGARES OF_PLANTA OF_PEDE OF_MONTA OF_PASSOS OF_NOME OF_T OF_ALTO OF_DESCANSO OF_ESP OF_GESTOS OF_LUGAR OF_BAUS SOLIDO NIVEL LAVA colisao CULTURAS COMIDA FOLHAS_DE SUFIXO COR_ITEM CAMA Nucleo.OP Nucleo.QUEIMA Nucleo.GERADOR'.split(' ');
