import fs from 'node:fs'; import path from 'node:path'; import { GERADO } from '../ferramentas/comum.mjs';
// Cenas de lado.mjs. mundo: o mesmo canto do mundo da POC, com o tempo pedido (tipo e força) e seis segundos corridos. Matriz: três linhas de quatro números, como em Matrix4.set.
const m = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { // a mesma ordem de monta(): YXZ
  const [a, b] = [Math.cos(rx), Math.sin(rx)], [c, d] = [Math.cos(ry), Math.sin(ry)], [e, f] = [Math.cos(rz), Math.sin(rz)];
  return [(c * e + d * b * f) * sx, (d * b * e - c * f) * sy, a * d * sz, x, a * f * sx, a * e * sy, -b * sz, y, (c * b * f - d * e) * sx, (d * f + c * b * e) * sy, a * c * sz, z];
}, DIA = [15, 0, 0], CINZA = [.32, .32, .34], CHAO = [m(0, 99.9, 0, 24, .2, 24), CINZA, DIA, { redondo: 0 }];
const pecas = luz => [CHAO, [m(-3.4, 101.2, -.6, .18, 1.9, .7, .5, .6, .9), [.8, .25, .12], luz], [m(-2, 100.9, 0, .9), [.2, .55, .9], luz, { redondo: 1 }], [m(-2, 102.3, 0, .35), [2.2, .7, .1], luz, { redondo: .7, brilho: .5 }], [m(-.6, 100.5, .4, 1, 1, 1, 0, .5), [1, 1, 1], luz, { lado: 1, topo: 0, redondo: .05 }], [m(.6, 101.9, -.2, .6, .1, .35, .3, .4, .2), [.9, .8, .3], [6, 12, 0]]];
const partes = luz => [['guardiao', 'tronco', m(2.1, 101, -.6, 1, 1, 1, 0, 3.6), luz], ['bolim', 'corpo', m(.7, 100.8, .9, 1.2, 1.2, 1.2, 0, 2.4), luz], ['fenix', 'bOvo', m(0, 0, 0, 0), luz], ['guardiao', 'caco0', m(3.4, 101.6, .3, 1.3, 1.3, 1.3, .3, .8, .4), luz], ['espreita', 'peito', m(3.6, 100.5, .9, 1, 1, 1, 0, 1), luz, 1, [1.4, .3, .2, .5]], ['ro_rosto', 'anel', m(1.6, 102.6, 0, 2, 2, 2, 0, 2.6), luz, 1, [.3, 1, 1.4, 1]]].filter(p => p[1] !== 'bOvo');
const olho = { p: [.2, 102.1, 5.4], giro: 0, olhar: -.16 }, mao = { pecas: [[m(-.45, 101.72, 4.5, .18, .3, .18, .2, .5), [.75, .45, .3], DIA, { mao: true }], [m(-.05, 101.72, 4.45, .22, .22, .22, .3, .7), [1, 1, 1], DIA, { mao: true, lado: 1, topo: 0, redondo: .05 }]], partes: [['multi', 'corpo', m(.62, 101.8, 4.5, .55, .55, .55, .1, .25), DIA, 2], ['multi', 'pic', m(.62, 101.8, 4.5, .55, .55, .55, .1, .25), DIA, 2]] };
const reg = JSON.parse(fs.readFileSync(path.join(GERADO, 'mundo/regiao.json'), 'utf8')), agua = reg.vistas.find(v => v.nome === 'agua'), olha = (x, clima) => ({ mundo: 1, p: [x.p[0], x.p[1] + 1.6, x.p[2]], pe: x.p, giro: x.giro, olhar: x.olhar ?? -.12, hora: x.hora ?? .2, tempo: 107, clima }), aqui = { p: reg.inicio, giro: reg.giro };
const criaturas = fs.existsSync(path.join(GERADO, 'provas/ar/criaturas.json')) ? JSON.parse(fs.readFileSync(path.join(GERADO, 'provas/ar/criaturas.json'), 'utf8')) : []; // de gabarito.mjs
// Blocos da 1.61 arrumados por vitrine.mjs: a malha é a mesma dos dois lados. tempo congela o vento e a lava.
const vit = (vitrine, p, giro, olhar, o) => ({ vitrine, p, giro, olhar, hora: .15, tempo: 20, ...o }), vitrines = {
  v_lava: vit('lava', [0, 43.4, 4], 0, -.38), v_lava_depois: vit('lava', [0, 43.4, 4], 0, -.38, { tempo: 32 }), v_lava_noite: vit('lava', [0, 43.4, 4], 0, -.38, { hora: .75 }),
  v_mina: vit('mina', [.4, 42.6, 3.4], 0, -.3), v_mina_noite: vit('mina', [.4, 42.6, 3.4], 0, -.3, { hora: .75, uMao: .9 }), v_vagonete: vit('mina', [1.9, 41.5, .5], .15, -.45), v_vagonete_tarde: vit('mina', [1.9, 41.5, .5], .15, -.45, { hora: .42 }),
  v_veios: vit('veios', [.5, 42.3, .9], 0, -.08), v_veios_noite: vit('veios', [.5, 42.3, .9], 0, -.08, { hora: .75, uMao: .9 }), v_blocos: vit('blocos', [0, 42.6, 3.2], 0, -.28),
  v_campina: vit('campina', [0, 43.2, 7], 0, 0), v_campina_depois: vit('campina', [0, 43.2, 7], 0, 0, { tempo: 21.3 }), v_campina_alta: vit('campina', [0, 43.2, 7], 0, 0, { qual: 'alta', hora: .1 }), v_campina_alta_depois: vit('campina', [0, 43.2, 7], 0, 0, { qual: 'alta', hora: .1, tempo: 21.3 }), v_sombra: vit('campina', [-7.3, 47.2, -1.3], .3, -.9, { qual: 'alta', hora: .1, mapa: 1 }) /* mapa: guarda também o que o sol vê, de onde saem os feixes */, v_sombra_depois: vit('campina', [-7.3, 47.2, -1.3], .3, -.9, { qual: 'alta', hora: .1, tempo: 21.3, mapa: 1 }), v_capim: vit('campina', [-3, 41.4, 3.4], 0, -.12),
  // Árvores tombadas: o vento segue o eixo do mundo, e não o da malha que girou.
  v_tomba: vit('campina', [0, 43.2, 7], 0, 0, { tomba: 1.1, piv: [0, 40, -12] }), v_tomba_depois: vit('campina', [0, 43.2, 7], 0, 0, { tomba: 1.1, piv: [0, 40, -12], tempo: 21.3 }),
  v_barranco: vit('barranco', [6, 41.3, -1], 1.25, -.15),
};
const mundo = { seco: olha(aqui, null), chuva_2: olha(aqui, ['chuva', 2]), chuva_3: olha(aqui, ['chuva', 3]), neve_3: olha(aqui, ['neve', 3]), neve_1: olha(aqui, ['neve', 1]), areia_3: olha(aqui, ['areia', 3]), agua_chuva: olha(agua, ['chuva', 2]), noite: olha({ ...aqui, hora: .75 }, null), tarde: olha({ ...aqui, giro: 1.5708, olhar: .02, hora: .465 }, null), tarde_agua: olha({ ...agua, giro: 1.5708, olhar: 0, hora: .47 }, null),
  // Alta e Ultra na cena de verdade (provas/ar_niveis.gd), cada uma com a distância dela.
  ...Object.fromEntries(['alta', 'ultra'].flatMap(q => [['alfa_' + q, { ...olha({ ...aqui, giro: 1.5708, olhar: .02, hora: .465 }, null), qual: q, alfa: 1, dist: 0 }], ['alfa_' + q + '_dia', { ...olha({ ...aqui, giro: .6, olhar: -.06 }, null), qual: q, alfa: 1, dist: 0 }]])),
  // De frente para a cratera; e a campina com os dois lados achando que é pântano (o recorte do mundo não tem um).
  vulcao: olha({ p: [628.5, 60, 298.5], giro: 3.2, olhar: .16 }, null), vulcao_longe: olha({ p: [628.5, 62, 238.5], giro: 3.2, olhar: .05 }, null),
  // Lugares da 1.61 na semente 100: duas minas com trilho e vagonete, e o bosque com mais árvores, em dois instantes do vento.
  mina: olha({ p: [-49.5, 15, 66.5], giro: Math.PI, olhar: -.4 }, null), mina_2: olha({ p: [32.5, 25, -66.5], giro: 0, olhar: -.4 }, null), floresta: olha({ p: [-19.5, 46, -139.5], giro: 0, olhar: -.08 }, null), floresta_depois: { ...olha({ p: [-19.5, 46, -139.5], giro: 0, olhar: -.08 }, null), tempo: 108.3 },
  // O degradê de pedra dos Picos, de perto e de longe, e as laterais com arenito e com neve compactada.
  picos: olha({ p: [68.5, 88.5, 212.5], giro: -.787, olhar: .3 }, null), picos_longe: olha({ p: [188.5, 57.5, 50.5], giro: Math.PI, olhar: .3 }, null), dunas: olha({ p: [-435.5, 54.5, 18.5], giro: Math.PI, olhar: .12 }, null), geada: olha({ p: [44.5, 50.5, 502.5], giro: 0, olhar: .15 }, null),
  pantano: { ...olha({ ...aqui, olhar: .02 }, null), finge: 6 },
  // De frente para o sol, para os raios; e o mesmo entardecer nos outros três níveis, todos com sete chunks à vista.
  // Do zero e com a mesma sequência de sorteios dos dois lados: o quadro em que o raio cai, e as lufadas nos mesmos lugares.
  raio: { ...olha({ ...aqui, hora: .7 }, ['chuva', 3]), semente: 7, raio: 1 }, raio_dia: { ...olha(aqui, ['chuva', 3]), semente: 7, raio: 1 }, lufadas_areia: { ...olha(aqui, ['areia', 3]), semente: 11, so: 1 }, lufadas_neve: { ...olha(aqui, ['neve', 3]), semente: 11, so: 1 }, sem_areia: { ...olha(aqui, ['areia', 3]), semente: 11, so: 2 }, sem_neve: { ...olha(aqui, ['neve', 3]), semente: 11, so: 2 }, // so: 1, nada no ar além das lufadas; 2, nem elas
  sol: olha({ ...aqui, giro: -1.9, olhar: .22, hora: .06 }, null), ...Object.fromEntries(['baixa', 'alta', 'ultra'].map(q => ['tarde_' + q, { ...olha({ ...aqui, giro: 1.5708, olhar: .02, hora: .465 }, null), qual: q }])) };
export const CENAS = {
  pecas_dia: { ...olho, hora: .15, pecas: pecas(DIA), partes: partes(DIA) },
  pecas_noite: { ...olho, hora: .75, pecas: pecas([15, 11, 4]), partes: partes([15, 11, 4]) },
  criaturas: { p: [.2, 102.3, 6.2], giro: 0, olhar: -.24, hora: .1, pecas: [CHAO], partes: criaturas.map(q => [...q, DIA]) },
  criaturas_tarde: { p: [.2, 102.3, 6.2], giro: 0, olhar: -.24, hora: .44, pecas: [CHAO], partes: criaturas.map(q => [...q, DIA]) },
  // Lanterna na mão e três luzes de feitiço, de noite: [lugar e 1 / raio², cor].
  pecas_magia: { ...olho, hora: .75, uMao: .9, magia: [[[-1.5, 101.4, 1.6, 1 / 36], [2.6, .5, 3.4, 0]], [[2.4, 100.6, 1.4, 1 / 25], [.3, 2.8, 1.4, 0]], [[.4, 103.2, -1.5, 1 / 49], [3.2, 1.5, .4, 0]]], pecas: pecas([4, 0, 0]), partes: partes([4, 0, 0]) },
  // A parede na frente da mão: a mão tem de aparecer inteira mesmo assim.
  pecas_mao: { ...olho, hora: .2, pecas: [CHAO, [m(.2, 101.9, 4.75, 3, 2, .1), [.5, .5, .55], DIA, { redondo: 0 }], ...mao.pecas], partes: mao.partes },
  ...vitrines,
  ...mundo,
};
