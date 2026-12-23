// Poses da ficha, usadas pelos retratos e pelos testes. t: segundos de animação antes da foto, para as transições assentarem.
const AR = { alvo: [0, 3.4, .5], dist: 27 }, CHAO = { alvo: [0, 3.6, 1], dist: 21 };
export const POSES = {
  pousada: { ...CHAO, q: {} }, abre: { ...CHAO, dist: 29, alvo: [0, 4.6, 0], q: { abre: 1, crista: 1, boca: .6 } }, cansada: { ...CHAO, calor: .95, q: { cansa: 1 } },
  voo: { ...AR, q: { voa: 1, bate: 1 }, t: 1.28 }, curva: { ...AR, q: { voa: 1, rola: .55, bate: .25 }, t: 1.6 }, mergulho: { ...AR, dist: 24, q: { voa: 1, mergulha: 1, arfa: -.75 }, t: 1.4 },
  freia: { ...AR, q: { voa: 1, abre: 1, arfa: .3, crista: 1 }, t: 1.4 }, sopro: { ...CHAO, calor: 1.5, q: { sopra: 1, boca: 1, crista: 1, abre: .5 } }, tombada: { ...CHAO, calor: .2, alvo: [0, 1.5, 0], q: { cai: 1 }, t: 2.5 },
};
// Põe a ave na pose, com o tempo correndo de verdade, e devolve as peças com as matrizes do mundo.
export function posar(T, p, t) {
  const F = T.prepararModelo(T.ESCULPIDOS.fenix), m = { t: 'fenix', p: [0, 0, 0], v: [0, 0, 0], fase: 0, chao: !p.q.voa, anda: 0, ch: { pose: p.q, lugar: {} } }, e = T.estadoVisual(m, 0, () => 1); T.FX.pinta = true;
  for (let s = 0; s <= t + 1e-6; s += 1 / 30) F.pose(e, m, s, F.por, F.M); T.FX.pinta = false; return { F, m };
}
