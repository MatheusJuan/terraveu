// Cenas de lado.mjs. Matriz: três linhas de quatro números, como em Matrix4.set.
const m = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { // a mesma ordem de monta(): YXZ
  const [a, b] = [Math.cos(rx), Math.sin(rx)], [c, d] = [Math.cos(ry), Math.sin(ry)], [e, f] = [Math.cos(rz), Math.sin(rz)];
  return [(c * e + d * b * f) * sx, (d * b * e - c * f) * sy, a * d * sz, x, a * f * sx, a * e * sy, -b * sz, y, (c * b * f - d * e) * sx, (d * f + c * b * e) * sy, a * c * sz, z];
}, DIA = [15, 0, 0], CINZA = [.32, .32, .34], CHAO = [m(0, 99.9, 0, 24, .2, 24), CINZA, DIA, { redondo: 0 }];
const pecas = luz => [CHAO, [m(-3.4, 101.2, -.6, .18, 1.9, .7, .5, .6, .9), [.8, .25, .12], luz], [m(-2, 100.9, 0, .9), [.2, .55, .9], luz, { redondo: 1 }], [m(-2, 102.3, 0, .35), [2.2, .7, .1], luz, { redondo: .7, brilho: .5 }], [m(-.6, 100.5, .4, 1, 1, 1, 0, .5), [1, 1, 1], luz, { lado: 1, topo: 0, redondo: .05 }], [m(.6, 101.9, -.2, .6, .1, .35, .3, .4, .2), [.9, .8, .3], [6, 12, 0]]];
const partes = luz => [['guardiao', 'tronco', m(2.1, 101, -.6, 1, 1, 1, 0, 3.6), luz], ['bolim', 'corpo', m(.7, 100.8, .9, 1.2, 1.2, 1.2, 0, 2.4), luz], ['fenix', 'bOvo', m(0, 0, 0, 0), luz], ['guardiao', 'caco0', m(3.4, 101.6, .3, 1.3, 1.3, 1.3, .3, .8, .4), luz], ['espreita', 'peito', m(3.6, 100.5, .9, 1, 1, 1, 0, 1), luz, 1, [1.4, .3, .2, .5]], ['ro_rosto', 'anel', m(1.6, 102.6, 0, 2, 2, 2, 0, 2.6), luz, 1, [.3, 1, 1.4, 1]]].filter(p => p[1] !== 'bOvo');
const olho = { p: [.2, 102.1, 5.4], giro: 0, olhar: -.16 }, mao = { pecas: [[m(-.45, 101.72, 4.5, .18, .3, .18, .2, .5), [.75, .45, .3], DIA, { mao: true }], [m(-.05, 101.72, 4.45, .22, .22, .22, .3, .7), [1, 1, 1], DIA, { mao: true, lado: 1, topo: 0, redondo: .05 }]], partes: [['multi', 'corpo', m(.62, 101.8, 4.5, .55, .55, .55, .1, .25), DIA, 2], ['multi', 'pic', m(.62, 101.8, 4.5, .55, .55, .55, .1, .25), DIA, 2]] };
export const CENAS = {
  pecas_dia: { ...olho, hora: .15, pecas: pecas(DIA), partes: partes(DIA) },
  pecas_noite: { ...olho, hora: .75, pecas: pecas([15, 11, 4]), partes: partes([15, 11, 4]) },
  // A parede na frente da mão: a mão tem de aparecer inteira mesmo assim.
  pecas_mao: { ...olho, hora: .2, pecas: [CHAO, [m(.2, 101.9, 4.75, 3, 2, .1), [.5, .5, .55], DIA, { redondo: 0 }], ...mao.pecas], partes: mao.partes },
};
