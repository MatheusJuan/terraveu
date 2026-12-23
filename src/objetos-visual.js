/* ====================== OBJETOS DE CENÁRIO ====================== */
// Tampa do baú, item na mão e ícone de bancada, processador, baú e lanterna de abobrilha.
// As formas e as direções estão em objetos.js; as pinturas, em objetos-texturas.js. O montar cola este arquivo dentro do jogo.js, no lugar de //@@OBJETOS@@.

/* ---------- baú ---------- */
const ehBau = id => blocos[id].vira?.k === 'bau';
// Giro que leva a frente do modelo (+z) para a direção do bloco.
const giroDe = id => blocos[id].vira && Math.atan2(...CAMA[blocos[id].vira.d]);
// Desenha caixas da grade de 16 como peças, com p(x, y, z, sx, sy, sz, rz, cor, opções) e o centro da grade na origem.
const texDe = q => typeof q[6] === 'string' ? Nucleo.T[q[6]] : q[6];
function pecaObjeto(caixas, p, e, tex) {
  for (const q of caixas) p(((q[0] + q[3]) / 2 - 8) * e, ((q[1] + q[4]) / 2 - 8) * e, ((q[2] + q[5]) / 2 - 8) * e, (q[3] - q[0]) * e, (q[4] - q[1]) * e, (q[5] - q[2]) * e, 0, [1, 1, 1], { lado: texDe(q) ?? tex?.[1], topo: texDe(q) ?? tex?.[0], redondo: 0 });
}
// A tampa gira sempre no mesmo eixo, na traseira. O ângulo cabe no bloco: não entra na parede de trás nem no bloco de cima.
function desenharTampa(b) {
  const [x, y, z] = b.celulas[0], [ey, ez] = Objetos.EIXO, t = b.t * b.t * (3 - 2 * b.t), ang = t * (SOLIDO[J.m.get(x, y + 1, z)] ? .14 : 1.35), luz = luzEm([x, y, z]);
  monta(mA, x + .5, y + .5, z + .5, 0, b.yaw, 0, 1, 1, 1);
  const eixo = mA.clone().multiply(monta(mB, 0, ey / 16 - .5, ez / 16 - .5, -ang, 0, 0, 1, 1, 1)).multiply(monta(mB, 0, .5 - ey / 16, .5 - ez / 16, 0, 0, 0, 1, 1, 1));
  const peca = m => (X, Y, Z, sx, sy, sz, rz, cor, o) => { monta(mC, X, Y, Z, 0, 0, rz, sx, sy, sz); mC.premultiply(m); R.peca(mC, cor, luz, o); };
  pecaObjeto(Objetos.TAMPA, peca(eixo), 1 / 16);
  peca(mA)(0, -.17, 0, .68, .03, .62, 0, [.62, .3, .07], { brilho: t * .16, redondo: .1 }); // luz âmbar do conteúdo
}

/* ---------- ícone ---------- */
// O próprio modelo em vista isométrica: topo, frente à esquerda e lateral à direita.
function iconeObjeto(c, b) {
  const P2 = (x, y, z) => [32 + (x - z) * 1.75, 34 + (x + z) * .875 - y * 1.875];
  const face = (t, a, u, v, sombra) => { c.setTransform(u[0] - a[0], u[1] - a[1], v[0] - a[0], v[1] - a[1], ...a); c.drawImage(telas[t], 0, 0, 1, 1); c.fillStyle = `rgba(16,10,40,${sombra})`; c.fillRect(0, 0, 1, 1); };
  for (const [x, y, z, X, Y, Z, t] of [...b.caixas].sort((p, q) => p[0] + p[1] + p[2] + p[3] + p[4] + p[5] - q[0] - q[1] - q[2] - q[3] - q[4] - q[5])) {
    face(t ?? b.tex[0], P2(x, Y, z), P2(X, Y, z), P2(x, Y, Z), 0); face(t ?? b.tex[1], P2(x, Y, Z), P2(X, Y, Z), P2(x, y, Z), .14); face(t ?? b.tex[1], P2(X, Y, Z), P2(X, Y, z), P2(X, y, Z), .34);
  }
}
