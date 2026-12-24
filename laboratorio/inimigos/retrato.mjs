// Retratos dos inimigos do Véu sem navegador, com o desenho por software da Fênix. Serve para julgar forma e pose; luz, brilho e magia só no jogo.
//   node laboratorio/inimigos/retrato.mjs <saida.png> <criatura> [json do estado] [segundos] [distância]   frente, 3/4, lado e costas
//   node laboratorio/inimigos/retrato.mjs <saida.png> lado-a-lado [criaturas...]                            na mesma escala, com o jogador
import { jogo } from '../fenix/nodo.mjs'; import { Tela, folha, parteNa, pecasNa } from '../fenix/retrato.mjs';
const [saida, quem, ...resto] = process.argv.slice(2), T = await jogo(), { THREE, monta } = T, FUNDO = [.2, .16, .24];
// Roda a pose com o tempo correndo, para as transições assentarem. fzT acompanha.
function posar(t, estado = {}, seg = 1) {
  const F = T.prepararModelo(T.ESCULPIDOS[t]), m = { t, d: T.MOB[t], p: [0, 0, 0], v: [0, 0, 0], yaw: 0, fase: 0, chao: true, anda: 0, dor: 0, espera: 0, l: T.MOB[t].l, h: T.MOB[t].h, ...estado }, e = T.estadoVisual(m, 0, F.ritmo), T0 = m.fzT || 0; let fora;
  for (let s = 0; s <= seg; s += 1 / 60) { m.fzT = T0 + (estado.para ? 0 : s); Object.assign(e, { v: m.anda, fase: (e.fase + m.anda / 60 / Math.max(.2, m.anda / F.ritmo(m.anda))) % 1, passada: m.anda / F.ritmo(m.anda) }); fora = F.pose(e, m, s, F.por, F.M); } return { F, fora };
}
const malha = (tela, { F, fora }, B) => { for (const j in F.juntas) if (!fora?.[j]) parteNa(T, tela, F.partes[F.juntas[j]], new THREE.Matrix4().multiplyMatrices(B, F.M[j])); };
const cubo = (tela, x, y, z, w, h, d, cor) => { const M = new THREE.Matrix4(); monta(M, x, y, z, 0, 0, 0, w, h, d); pecasNa(T, tela, [{ M, cor }]); };
if (quem === 'lado-a-lado') {
  // Uma fileira para os hostis de hoje e outra para os novos, na mesma escala. O boneco verde tem o tamanho do jogador.
  const fileiras = resto.length ? [resto] : [['espreita', 'lascado', 'cascudo', 'escorpiao', 'lobo', 'aranha'], ['vigia', 'vulto', 'cisma', 'arauto']], passo = 2.5, n = Math.max(...fileiras.map(l => l.length)) + 1, L = n * passo, D = L * 1.6, W = 420 * n, H = 860;
  folha(saida, fileiras.map(l => { const tela = new Tela(W, H, FUNDO), x0 = -(n - 1) * passo / 2; tela.camera([-L * .32, 2.6, -D], [0, 1.05, 0], 2 * Math.atan(L * H / (2 * W * D)) * 180 / Math.PI); cubo(tela, 0, -.05, 0, L + 3, .1, 4, [.12, .1, .15]); l.forEach((k, i) => { const B = new THREE.Matrix4(); monta(B, -(x0 + i * passo), 0, 0, 0, -.35, 0, 1, 1, 1); malha(tela, posar(k), B); }); const x = -(x0 + l.length * passo); cubo(tela, x, .75, 0, .5, 1.5, .3, [.2, .5, .45]); cubo(tela, x, 1.55, 0, .42, .4, .4, [.2, .5, .45]); return tela.rgb(); }), 1);
} else {
  const [estado = '{}', seg = '1', dist = '6.4'] = resto, q = posar(quem, JSON.parse(estado), +seg), I = new THREE.Matrix4(), h = T.MOB[quem].h;
  folha(saida, [[Math.PI, .1], [2.45, .22], [Math.PI / 2, .06], [.45, .3]].map(([g, a]) => { const tela = new Tela(1000, 1000, FUNDO); tela.camera([Math.sin(g) * Math.cos(a) * dist, h * .5 + Math.sin(a) * dist, Math.cos(g) * Math.cos(a) * dist], [0, h * .5, 0], 30); cubo(tela, 0, -.05, 0, 3, .1, 3, [.12, .1, .15]); malha(tela, q, I); return tela.rgb(); }), 4);
  const tri = Object.values(q.F.juntas).reduce((s, k) => s + q.F.partes[k].tris.length, 0); console.log(quem, tri, 'triângulos,', Object.keys(q.F.juntas).length, 'juntas');
}
process.exit(0);
