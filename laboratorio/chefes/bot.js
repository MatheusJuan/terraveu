// Jogador automático, só para testes e vídeos: foge do aviso, desvia dos torrões e bate quando o chefe abre. Usa as teclas e a mira do jogo, como uma pessoa.
Q.bot = (dt = 1 / 60) => {
  const { J } = T, j = J.j, c = Q.cab(), k = J.tecla = {}; if (!c || J.estado !== 'jogo') return; const olha = (x, y, z) => { const dx = x - j.p[0], dz = z - j.p[2], dy = y - j.p[1] - 1.6; j.yaw = Math.atan2(-dx, -dz); j.pit = Math.max(-1.2, Math.min(1.2, Math.atan2(dy, Math.hypot(dx, dz)))); }, buraco = a => [1, 1.8].some(d => { const X = Math.floor(j.p[0] - Math.sin(a) * d), Z = Math.floor(j.p[2] - Math.cos(a) * d), y = Math.floor(j.p[1] + .2); return ![0, 1, 2, 3].some(k => Q.N.SOLIDO[J.m.get(X, y - k, Z)]); }), corre = (x, z) => { const a0 = Math.atan2(-(x - j.p[0]), -(z - j.p[2])), a = j.yaw = a0 + ([0, .7, -.7, 1.3, -1.3, 2, -2].find(g => !buraco(a0 + g)) ?? 0); // contorna gruta aberta no chão
    j.pit = -.05; k.KeyW = k.ShiftLeft = true; if (j.bateu || J.m.get(Math.floor(j.p[0] - Math.sin(a) * .8), Math.floor(j.p[1] + .4), Math.floor(j.p[2] - Math.cos(a) * .8))) k.Space = true; };
  Q.pausaBot = Math.max(0, (Q.pausaBot || 0) - dt); if (T.CH.m.t !== 'sandworm') return Q.botUrso?.(dt, { j, c, k, olha, corre });
  const g = c.golpe; if (c.estado === 'golpe' && c.aberto) {
    let q = null, d = 1e9; c.corpo.a.forEach(s => { const e = Math.hypot(s.x - j.p[0], s.z - j.p[2]) - T.CH_RAIO * s.e; if (s.fora && s.y < j.p[1] + 3.4 && e < d) { d = e; q = s; } }); if (!q) return;
    if (d > 1.6) return corre(q.x, q.z); olha(q.x, Math.min(q.y, j.p[1] + 2.4), q.z); if (Q.pausaBot <= 0) { Q.pausaBot = .42; T.atacar(); } return;
  }
  const t = T.CH.tiros.reduce((m, q) => { const d = Math.hypot(q.x - j.p[0], q.z - j.p[2]); return d < 2.4 && d < (m?.d ?? 9) ? { q, d } : m; }, null); if (t) return corre(j.p[0] * 2 - t.q.x + .01, j.p[2] * 2 - t.q.z);
  if (g && (c.estado === 'aviso' || c.estado === 'golpe') && (g.tipo === 'arco' || g.tipo === 'engolida')) { // sai para o lado de quem está mais longe do eixo
    const dx = -Math.sin(g.o.yaw), dz = -Math.cos(g.o.yaw), f = (j.p[0] - g.o.x) * dx + (j.p[2] - g.o.z) * dz, l = -(j.p[0] - g.o.x) * dz + (j.p[2] - g.o.z) * dx, s = l >= 0 ? 1 : -1; if (Math.abs(l) < 5 && !(g.tipo === 'arco' && c.t > g.marcos.fecha)) return corre(j.p[0] - dz * s * 6, j.p[2] + dx * s * 6); if (c.estado === 'golpe') { const q = c.corpo.a[2]; olha(q.x, q.y, q.z); } return void f;
  }
  if (g?.tipo === 'jorro' && c.estado === 'golpe') { const d = Math.hypot(g.o.x - j.p[0], g.o.z - j.p[2]); if (d > 12) return corre(g.o.x, g.o.z); const q = c.corpo.a[0]; olha(q.x, q.y, q.z); }
};
Q.botUrso = (dt, { j, c, k, olha, corre }) => {
  const m = T.CH.m, t = c.toca, dx = m.p[0] - j.p[0], dz = m.p[2] - j.p[2], d = Math.hypot(dx, dz) || 1, X = j.p[0], Z = j.p[2], e = (x, z) => t ? T.CH_noSalao(t, x, z).e : 0;
  // Corre numa direção, desviando da parede: entre os lados possíveis, o que mais se aproxima do pedido e continua no salão.
  const foge = (ax, az) => { const a0 = Math.atan2(az, ax); for (const g of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const x = X + Math.cos(a0 + g) * 2.6, z = Z + Math.sin(a0 + g) * 2.6; if (e(x, z) < .8 && !Q.N.SOLIDO[T.J.m.get(Math.floor(x), Math.floor(j.p[1] + .5), Math.floor(z))]) return corre(x, z); } return corre(X + ax, Z + az); };
  const bate = () => { olha(m.p[0], Math.min(m.p[1] + 2.2, j.p[1] + 2.4), m.p[2]); if (Q.pausaBot <= 0) { Q.pausaBot = .42; T.atacar(); } };
  if (c.onda && Math.abs(Math.hypot(X - c.onda.x, Z - c.onda.z) - (1.5 + c.onda.t * 9.5)) < 1.7) k.Space = true;
  if (t && !c.aberto && e(X, Z) > .95) return corre(t.x + .5, t.z + .5); // encurralado no túnel, volta ao salão: fora da caverna a luta acaba
  const g = T.CH.gelo.reduce((a, q) => { const r = Math.hypot(q.x - X, q.z - Z); return r < 1.9 && r < (a?.r ?? 9) ? { q, r } : a; }, null); if (g) return foge(X - g.q.x + .01, Z - g.q.z);
  if (c.aberto) return d > 4.5 ? corre(m.p[0], m.p[2]) : bate();
  if (c.estado === 'investida') { const fx = -Math.sin(m.yaw), fz = -Math.cos(m.yaw), l = -dx * -fz + -dz * fx, s = l >= 0 ? 1 : -1; if (Math.abs(l) < 4 && c.t > .75) return foge(-fz * s, fx * s); return olha(m.p[0], m.p[1] + 2, m.p[2]); }
  if (c.estado === 'patada') return d < 6.6 ? foge(-dx, -dz) : olha(m.p[0], m.p[1] + 2, m.p[2]);
  if (c.estado === 'salto') { const q = c.alvo, r = Math.hypot(X - q[0], Z - q[1]); if (!c.onda && r < 5) return foge(X - q[0] + .01, Z - q[1]); return olha(m.p[0], m.p[1] + 2, m.p[2]); }
  if (c.estado === 'rugido' && d < 7) return foge(-dx, -dz); if (c.estado === 'anda' && d < 6.2) return foge(-dx, -dz); olha(m.p[0], m.p[1] + 2, m.p[2]);
};
