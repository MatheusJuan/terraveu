/* ====================== FÊNIX DE OBSIDIANA: A CRATERA E A LUTA ====================== */
// Voa em volta da cratera, risca o golpe no chão, ataca e pousa cansada: é no pouso que ela leva dano cheio. Cai uma vez no magma, vira ovo e volta com 40% da vida.
// A decisão mora no chefe (m.ch) e o que já aconteceu com cada cratera, em FX.crateras: 1 caiu e está voltando, 2 já renasceu, 3 vencida. Nada depende da câmera.
const FX_FR = Frentes.find(f => f.nome === 'fenix'), FX_VOLTA = .4, FX_FASES = [1, .55], FX_VEL = [1, 1.1, 1.24], FX_DANO = { mergulho: 8, lasca: 3, sopro: 2, coluna: 5 }, FX_CANSA = [4.6, 4.1, 3.6], FX_MEIO = 3.43; // FX_MEIO: do pé ao meio do corpo
const FX_novo = () => ({ crateras: {}, pluma: 0, chao: new Map(), tiros: [], colunas: [], cacos: [], ovo: { abre: 0, calor: .3 }, vigia: { t: 0, l: null, avisou: false, sinais: [], garras: [], relSinal: 0 } });
const FX = { pinta: false, ...FX_novo() };

/* ---------- o lugar ---------- */
// As mesmas contas da geração, com a mesma lista de lugares protegidos do mundo: jogo e terreno nunca discordam.
let FX_ctx = null;
const FX_contexto = () => FX_ctx?.coluna === J.g.coluna ? FX_ctx : FX_ctx = { ...J.g, seed: J.seed, acaso, MAR: Nucleo.MAR, BIOMA: Nucleo.BIOMA, livre: (guarda => (x, z, raio) => { for (let a = x - raio >> 4; a <= x + raio >> 4; a++) for (let b = z - raio >> 4; b <= z + raio >> 4; b++) if (guarda.has(chave(a, b))) return false; return true; })(new Set(J.protege.fenix)) };
// Arena da luta em volta de um ponto. Cratera sem anel (já havia obra) e ovo chamado longe do vulcão usam o chão que houver.
function FX_lugar([x, y, z]) {
  const l = FX_FR.crateraEm(FX_contexto(), x, z), MAR = Nucleo.MAR, L = l?.tem ? { k: l.k, x: l.x + .5, z: l.z + .5, y: l.anel ? l.y : MAR + 40, ninho: l.anel ? l.y - 1 : MAR + 39, giro: l.giro, raio: FX_FR.POUSO.r } : { k: `s${Math.floor(x)},${Math.floor(z)}`, solto: true, x, z, y: Math.floor(y), ninho: Math.floor(y), giro: 0, raio: 12 };
  L.topo = L.y + (L.solto ? 14 : 22); L.fim = l?.anel ? 23.5 : 31; L.acorda = l?.anel ? 6.4 : 13; /* sem as línguas de pedra, chegar à beira já basta */
  // Pouso em pedra firme: no relevo cru, o ponto certo pode cair num veio de magma, e a recompensa queimaria.
  L.pousos = FX_FR.POUSOS.map(a => { for (let i = 0; i < 60; i++) { const b = L.giro + a + (i % 2 ? 1 : -1) * Math.ceil((i % 12) / 2) * .09, r = L.raio + [0, 1.5, -1.5, 3, 4.5][i / 12 | 0], x = Math.floor(L.x + Math.cos(b) * r) + .5, z = Math.floor(L.z + Math.sin(b) * r) + .5; if (i === 59 || FX_firme(L, x, z)) return { a: b, x, z, y: FX_chao(L, x, z) }; } }); return L;
}
// O que há debaixo do céu naquela coluna, no mundo de verdade: pedra, telhado de alguém ou magma.
function FX_chao(L, x, z) { x = Math.floor(x); z = Math.floor(z); const k = x + ',' + z; let y = FX.chao.get(k); if (y !== undefined) return y; y = L.topo; while (y > L.topo - 44 && !SOLIDO[J.m.get(x, y, z)] && !LAVA[J.m.get(x, y, z)] && !NIVEL[J.m.get(x, y, z)]) y--; if (J.m.chunk(x >> 4, z >> 4)) FX.chao.set(k, y + 1); return y + 1; }
const FX_firme = (L, x, z) => { const y = FX_chao(L, x, z); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const q = FX_chao(L, x + a, z + b); if (Math.abs(q - y) > 4 || !SOLIDO[J.m.get(Math.floor(x + a), q - 1, Math.floor(z + b))]) return false; } return true; };
// Arena de chefe para os robôs: a cratera inteira e a rampa.
const FX_arenaEm = (x, y, z) => { const l = FX_FR.crateraEm(FX_contexto(), x, z); return !!l?.tem && FX_FR.dentroDaCratera(l, x, y, z); };
CH_arenaEm = (de => (x, y, z) => de(x, y, z) || FX_arenaEm(x, y, z))(CH_arenaEm);

/* ---------- começo e fim ---------- */
function FX_acorda(centro, vida) { if (CH_outro()) return null; const m = criarMob('fenix', centro); if (vida) m.vida = vida; return FX_monta(m, centro); }
function FX_monta(m, centro) {
  FX.chao.clear(); FX.tiros.length = FX.colunas.length = 0; const L = FX_lugar(centro), r = FX.crateras[L.k] || 0, volta = m.d.vida * FX_VOLTA; CH.m = m; m.l = m.h = 0; m.v = [0, 0, 0]; m.p = [L.x, L.ninho - 1.4, L.z]; m.chao = false; m.yaw = m.alvoYaw = Math.atan2(L.x - J.j.p[0], L.z - J.j.p[2]);
  // Quem fechou o jogo entre a queda e a volta reabre com ela saindo do ovo: a vida é a da volta, e não há outra queda para usar.
  if (r === 1) { m.vida = volta; FX.crateras[L.k] = 2; } else if (r === 2) m.vida = Math.min(m.vida, volta);
  const c = CH_chefe(m, { lugar: L, centro: [L.x, L.y, L.z], estado: 'acorda', t: 0, antes: 0, fase: r ? 2 : 0, renasceu: r > 0, vez: 0, pose: {}, vel: [0, 0, 0], arfa: 0, rola: 0, calor: .4, alvoCalor: .6, aberto: false, pousada: false, fora: 0, rabo: 0, frente: 0, fatal: false, pegou: false, sent: Math.random() < .5 ? 1 : -1, ang: 0, golpe: null, ordem: null, pouso: L.pousos[0], ferir: d => FX_fere(m, d), get pos() { return [this.pouso.x, this.pouso.y, this.pouso.z]; } });
  c.partes = [1, 2, 3, 4].map(i => CH_pedaco(m, i)); J.mobs.push(...c.partes); visual.delete(m); return m;
}
const FX_mudo = { acorda: 1, cai: 1, brasa: 1, foge: 1, morre: 1 };
function FX_fere(m, d) {
  const c = m.ch; if (c.fatal || FX_mudo[c.estado]) { if (d > 0) CH_som.pedra(); return; }
  if (d > 0) { d *= c.aberto ? 1 : .5; m.vida -= d; m.dor = .16; const p = [m.p[0], m.p[1] + FX_MEIO, m.p[2]]; CH_som.pedra(); if (c.aberto) { CH_som.carne(); Som.chiado(2600, .2, .3, 2); } for (let i = 0; i < (c.aberto ? 10 : 4); i++) part(p[0] + sorte(-1.4, 1.4), p[1] + sorte(-1.6, 1), p[2] + sorte(-1.4, 1.4), i % 3 ? [.09, .1, .14] : [3, .9, .15], { v: [sorte(-3, 3), sorte(1, 4), sorte(-3, 3)], vida: .8, tam: sorte(.1, .24), brilho: i % 3 ? 0 : 1 }); }
  if (m.vida > 0) return; m.vida = CH_QUASE; c.veneno = 0; c.aberto = false; const L = c.lugar;
  if (!c.renasceu) { // primeira queda: tudo o que importa é decidido agora, para valer mesmo que o jogo feche no meio
    c.renasceu = true; FX.crateras[L.k] = 1; FX_estado(c, 'cai', { voo: FX_rumo(m.p, c.vel, [L.x, L.ninho - 2.6, L.z], [0, -9, 0], 1.7) }); FX_som.grito(1.1, .8); recado('A Fênix caiu no magma'); J.mudou = true; return;
  }
  c.fatal = true; if (L.solto) delete FX.crateras[L.k]; else FX.crateras[L.k] = 3; if (!c.pousada) c.pouso = FX_perto(c, J.j.p); CH.deve = { t: m.t, p: c.pos }; FX_estado(c, 'morre', { voo: c.pousada ? null : FX_rumo(m.p, c.vel, c.pos, [0, -8, 0], 1.3) }); FX_som.grito(1.2, .55); recado('A Fênix de Obsidiana se apagou'); J.mudou = true;
}
const FX_estado = (c, e, extra) => { c.estado = e; c.t = c.antes = 0; c.pegou = false; Object.assign(c, extra); };
// Pouso mais perto de alguém, sem descer em cima dele.
const FX_perto = (c, p) => c.lugar.pousos.map(q => ({ q, d: Math.hypot(q.x - p[0], q.z - p[2]) })).sort((a, b) => a.d + (a.d < 3.6 ? 99 : 0) - b.d - (b.d < 3.6 ? 99 : 0))[0].q;
// De que lado ela pousa: de frente ou de costas para o lago, o que estiver mais perto de encarar o alvo. Assim as asas abertas ficam ao longo do anel, sem entrar na borda nem no magma.
function FX_frente(c, p) { const L = c.lugar, q = c.pouso, dentro = Math.atan2(q.x - L.x, q.z - L.z), alvo = Math.atan2(q.x - p[0], q.z - p[2]), d = voltas(alvo - dentro), costas = Math.abs(d) > Math.PI / 2; c.rabo = costas ? 0 : 1; const base = costas ? dentro + Math.PI : dentro; return base + trava(voltas(alvo - base), -.3, .3); }
// Machuca e empurra sempre para longe do lago: nenhum golpe joga alguém no magma.
function FX_dano(L, d, motivo, forca = 4, fogo = 0) { const j = J.j, dx = j.p[0] - L.x, dz = j.p[2] - L.z, n = Math.hypot(dx, dz) || 1; if (J.criativo || J.estado === 'morto' || j.inv0 > 0) return; ferir(d, motivo, dx / n * forca, dz / n * forca); if (fogo) j.fogo = Math.max(j.fogo || 0, fogo); }

/* ---------- voo: caminhos em função do tempo ---------- */
// Curva de um ponto a outro com velocidade certa nas duas pontas. Pose, colisão e testes usam a mesma conta.
const FX_rumo = (a, va, b, vb, T) => { a = [...a]; va = [...va]; return { T, fim: b, em(t) { const k = trava(t / T), q = k * k, c = q * k, h = [2 * c - 3 * q + 1, (c - 2 * q + k) * T, 3 * q - 2 * c, (c - q) * T], g = [6 * q - 6 * k, (3 * q - 4 * k + 1) * T, 6 * k - 6 * q, (3 * q - 2 * k) * T]; return { p: a.map((v, i) => v * h[0] + va[i] * h[1] + b[i] * h[2] + vb[i] * h[3]), v: a.map((v, i) => (v * g[0] + va[i] * g[1] + b[i] * g[2] + vb[i] * g[3]) / T) }; } }; };
function FX_vai(m, { p, v }, dt, olha) { // olha: para onde encarar, quando não é para onde voa
  const c = m.ch, h = Math.hypot(v[0], v[2]), alvo = olha ?? (h > 1.5 ? Math.atan2(-v[0], -v[2]) : m.yaw), dy = voltas(alvo - m.yaw); m.p = p; c.vel = v; m.yaw += trava(dy * Math.min(1, dt * 7), -5 * dt, 5 * dt); m.alvoYaw = m.yaw; c.arfa = olha === undefined ? trava(Math.atan2(v[1], Math.max(4, h)), -1.1, .9) : trava(v[1] * .03, -.3, .3); c.rola = olha === undefined ? trava(-dy * 1.5, -.85, .85) : 0;
}
// Persegue um ponto que anda, sem nunca parar no ar.
const FX_segue = (c, p, alvo, vel, dt, ganho = 2.6) => { const d = alvo.map((v, i) => v - p[i]), n = Math.hypot(...d) || 1, q = Math.min(vel, n * 2.4), k = Math.min(1, dt * ganho), v = c.vel.map((a, i) => a + (d[i] / n * q - a) * k); return { p: p.map((a, i) => a + v[i] * dt), v }; };
// Faixa reta por onde ela passa rente ao chão: sem pilar, borda ou parede no meio. O alvo não precisa estar no centro dela: perto de um pilar, a faixa escorrega para o lado livre.
// Entre as possíveis, a que mais aponta de onde ela vem para o alvo. P é o meio da faixa. pe: altura dos pés, para quem subiu num pilar ou numa torre não ficar fora do alcance.
const FX_FAIXA = 7, FX_LARGO = 2.3;
function FX_faixa(L, P, de, pe = 0) {
  const rx = P[0] - de[0], rz = P[1] - de[2], n = Math.hypot(rx, rz) || 1, base = Math.max(FX_chao(L, ...P), Math.floor(pe + .1)); let melhor = null;
  for (let i = 0; i < 16; i++) for (const o of [0, 2.5, -2.5, 5, -5, 6.5, -6.5]) { const a = i * VOLTA / 16, d = [Math.cos(a), Math.sin(a)]; let alto = base, ok = true; for (let s = -FX_FAIXA; s <= FX_FAIXA && ok; s++) for (const w of [-1.5, 0, 1.5]) { const y = FX_chao(L, P[0] + d[0] * (s + o) - d[1] * w, P[1] + d[1] * (s + o) + d[0] * w); if (y > base + 2.2) { ok = false; break; } alto = Math.max(alto, y); } if (!ok) continue; const nota = (d[0] * rx + d[1] * rz) / n - (alto - base) * .15 - Math.abs(o) * .06; if (!melhor || nota > melhor.nota) melhor = { d, y: alto, nota, P: [P[0] + d[0] * o, P[1] + d[1] * o] }; } return melhor;
}

/* ---------- a cada quadro ---------- */
const FX_GOLPES = [['mergulho', 'rajada'], ['mergulho', 'sopro', 'rajada', 'duplo'], ['colunas', 'duplo', 'sopro', 'rajada']];
function FX_pensa(m, dt) {
  const c = m.ch, j = J.j, L = c.lugar, fase = c.fase = c.renasceu ? 2 : m.vida <= m.d.vida * FX_FASES[1] ? 1 : 0, v = FX_VEL[fase], antes = c.antes, passou = q => antes < q && c.t + dt >= q; c.t += dt; c.antes = c.t; c.aberto = c.pousada = false; m.dor = Math.max(0, m.dor);
  const dx = j.p[0] - L.x, dz = j.p[2] - L.z, longe = Math.hypot(dx, dz), aJ = Math.atan2(dz, dx), encara = Math.atan2(m.p[0] - j.p[0], m.p[2] - j.p[2]), novo = (e, x) => FX_estado(c, e, x), pose = o => { c.pose = o; }, k = CH_alto(m.p, 60), voa = o => pose({ voa: 1, arfa: c.arfa, rola: c.rola, ...o });
  // Sair da cratera ou morrer encerra a luta: ela volta para o ovo. O que já aconteceu com ela fica.
  const fora = J.estado === 'morto' || longe > L.fim || j.p[1] < L.y - 14 || j.p[1] > L.y + 34; c.fora = fora ? c.fora + dt : 0; if (c.fora > (J.estado === 'morto' ? 2 : 5) && !FX_mudo[c.estado]) { novo('foge', { voo: FX_rumo(m.p, c.vel, [L.x, L.ninho - 1.4, L.z], [0, -4, 0], 2.4) }); if (J.estado !== 'morto') recado('A Fênix voltou para o ovo'); }
  const pousar = () => { c.pouso = FX_perto(c, j.p); const p = c.pos, d = Math.hypot(...p.map((q, i) => q - m.p[i])), f = [p[0] - m.p[0], p[2] - m.p[2]], n = Math.hypot(...f) || 1; novo('pousa', { voo: FX_rumo(m.p, c.vel, p, [f[0] / n * 1.5, -5, f[1] / n * 1.5], trava(d / 10, 1.25, 2.3)) }); };
  const bate = () => { if ((c.asa = (c.asa || 0) - dt) <= 0) { c.asa = .85; FX_som.asa(.7 * k); } };

  if (c.estado === 'acorda') { // o ovo treme, racha e ela sobe abrindo as asas
    const R_ = 1.5; c.alvoCalor = c.t < R_ ? .7 + c.t : .8; FX.ovo.abre = c.t < R_ ? Math.max(0, Math.sin(c.t * 40)) * .06 * c.t : 1; if (passou(.1)) FX_som.racha(k); if (passou(.8)) { FX_som.racha(1.3 * k); CH_treme(.5, m.p); }
    if (passou(R_)) { FX_estoura(L, 26); FX_som.grito(1.2); CH_treme(1.3, m.p); c.voo = FX_rumo(m.p, [0, 9, 0], [L.x, L.y + 5, L.z], [0, 1, 0], 1.5); }
    if (c.t > R_) { const q = c.voo.em(c.t - R_); FX_vai(m, q, dt, encara); voa({ abre: 1, crista: 1, boca: c.t < R_ + 1.7 ? 1 : 0, bate: .5 }); bate(); } else pose({ voa: 1, mergulha: 1 }); if (c.t > R_ + 2.2) { c.ang = m.yaw; novo('ronda'); }
  } else if (c.estado === 'ronda') { // círculos no alto: é o tempo de recuperar o fôlego e olhar para onde ela vai
    c.alvoCalor = .6; c.ang += dt * .8 * v * c.sent; FX_vai(m, FX_segue(c, m.p, [L.x + Math.cos(c.ang) * 11, L.y + 8 + Math.sin(c.t * 1.1) * .8, L.z + Math.sin(c.ang) * 11], 13 * v, dt), dt); voa({ bate: .8 }); bate();
    if (c.ordem || c.t > [2.3, 1.8, 1.4][fase] && !fora) { const l = FX_GOLPES[fase]; let g = c.ordem || l[c.vez++ % l.length]; c.ordem = null; c.duplo = g === 'duplo' ? 1 : 0; if (g === 'duplo') g = 'mergulho'; if (g === 'mergulho' && !FX_faixa(L, [j.p[0], j.p[2]], m.p, j.chao ? j.p[1] : 0)) g = 'rajada'; /* encostado num pilar não há por onde passar: vem o golpe que dá a volta nele */ novo(g, { golpe: null, voo: null, soltos: 0, origem: g === 'rajada' ? FX_origem(L, j.p) : [L.x, L.z] }); if (g !== 'mergulho') c.voo = FX_rumo(m.p, c.vel, g === 'sopro' ? [L.x - Math.cos(aJ) * 4, L.y + 1.2, L.z - Math.sin(aJ) * 4] : [c.origem[0], L.y + (g === 'colunas' ? 6 : 1.8), c.origem[1]], [0, 0, 0], 1.4); }
  } else if (c.estado === 'mergulho') {
    // Mira: a faixa segue o alvo e trava antes do bote. Depois desce, passa rente à pedra e sobe.
    const M_ = 1.35 / v, D_ = .85 / v, g = c.golpe ??= { d: [1, 0], P: [j.p[0], j.p[2]], y: L.y, trava: false, conta: 0 }, V = 24 * v, R_ = FX_FAIXA * 2 / V, A = s => [g.P[0] + g.d[0] * s, g.y - 1.6, g.P[1] + g.d[1] * s];
    if (c.t < M_) {
      if (c.t < M_ * .62) { if ((g.conta -= dt) <= 0) { g.conta = .1; const f = FX_faixa(L, [j.p[0], j.p[2]], g.de || m.p, j.chao ? j.p[1] : 0); g.de ||= [...m.p]; if (f) Object.assign(g, { d: f.d, y: f.y, P: f.P }); } } else if (!g.trava) { g.trava = true; FX_som.grito(.7 * k, 1.5); }
      const q = A(-19); q[1] = L.y + 8.5; FX_vai(m, FX_segue(c, m.p, q, 19 * v, dt, 3.4), dt); voa({ bate: 1, crista: 1, boca: g.trava ? .8 : 0 }); c.alvoCalor = .9; bate();
    } else if (c.t < M_ + D_) { c.voo ??= FX_rumo(m.p, c.vel, A(-FX_FAIXA), [g.d[0] * V, 0, g.d[1] * V], D_); FX_vai(m, c.voo.em(c.t - M_), dt); voa({ mergulha: 1, crista: .3 }); if (passou(M_ + D_ * .4)) Som.sopro(300, 2200, .7, .8 * k); }
    else if (c.t < M_ + D_ + R_) { const s = -FX_FAIXA + (c.t - M_ - D_) * V; FX_vai(m, { p: A(s), v: [g.d[0] * V, 0, g.d[1] * V] }, dt); voa({ mergulha: .55, crista: .3 }); CH_treme(.6, m.p); for (let i = 0; i < 2; i++) part(m.p[0] + sorte(-1.4, 1.4), g.y + .2, m.p[2] + sorte(-1.4, 1.4), i ? [3, .9, .15] : [.2, .18, .2], { v: [sorte(-2, 2), sorte(2, 5), sorte(-2, 2)], vida: .9, tam: sorte(.14, .3), brilho: i });
      const u = (j.p[0] - m.p[0]) * g.d[0] + (j.p[2] - m.p[2]) * g.d[1], w = (j.p[2] - m.p[2]) * g.d[0] - (j.p[0] - m.p[0]) * g.d[1]; if (!c.pegou && Math.abs(u) < 2.6 && Math.abs(w) < FX_LARGO && Math.abs(j.p[1] + .9 - g.y - 1.8) < 3.4) { c.pegou = true; FX_dano(L, FX_DANO.mergulho, 'foi varrido pelo mergulho da Fênix', 7); }
    } else if (c.duplo-- > 0) novo('mergulho', { golpe: null, voo: null }); else pousar();
  } else if (c.estado === 'pousa') { const q = c.voo.em(c.t), T = c.voo.T, fim = c.t > T * .5; if (passou(T * .5)) c.frente = FX_frente(c, j.p); FX_vai(m, q, dt, fim ? c.frente : undefined); c.alvoCalor = .8; if (c.t < T - .28) voa({ abre: fim ? 1 : 0, bate: .8, crista: .4 }); else pose({ abre: .8, rabo: c.rabo }); bate(); if (c.t >= T) { m.p = c.pos; m.yaw = m.alvoYaw = c.frente; c.vel = [0, 0, 0]; CH_som.baque(.9 * k); CH_treme(.8, m.p); FX_poeira(m.p, 16); novo('cansada'); } }
  else if (c.estado === 'cansada') { c.aberto = c.pousada = true; m.p = c.pos; pose({ cansa: 1, rabo: c.rabo }); c.alvoCalor = 1 + Math.sin(c.t * 5) * .12; if ((c.arfaSom = (c.arfaSom || 0) - dt) <= 0) { c.arfaSom = 1.1; CH_som.arfa(k); } if (Math.random() < dt * 9) part(m.p[0] + sorte(-1.5, 1.5), m.p[1] + 3 + sorte(1.4), m.p[2] + sorte(-1.5, 1.5), [2.6, .7, .12], { v: [sorte(-.4, .4), sorte(.6, 1.6), sorte(-.4, .4)], g: 0, vida: 1.1, tam: .1, brilho: 1 }); if (c.t > FX_CANSA[fase]) { novo('decola', { voo: FX_rumo(m.p, [0, 0, 0], [mistura(m.p[0], L.x, .35), L.y + 8, mistura(m.p[2], L.z, .35)], [0, 4, 0], 1.3) }); } }
  else if (c.estado === 'decola') { if (c.t < .3) pose({ abre: 1, crista: 1, rabo: c.rabo }); else voa({ abre: .5, bate: 1.3 }); FX_vai(m, c.voo.em(Math.max(0, c.t - .3)), dt, encara); if (passou(.3)) { FX_poeira(m.p, 14); FX_som.asa(1.3 * k); } if (c.t > 1.6) { c.ang = Math.atan2(m.p[2] - L.z, m.p[0] - L.x); novo('ronda'); } }
  else if (c.estado === 'rajada') { // asas abertas, os raios aparecem no chão, e as lascas correm por eles. O vão entre dois raios é o lugar seguro
    const T = c.voo.T, A = 1.15 / v, S = A + .4, n = [2, 3, 3][fase], i = Math.floor((c.t - T) / S), q = (c.t - T) % S, [ox, oz] = c.origem, aO = Math.atan2(j.p[2] - oz, j.p[0] - ox), meio = ox === L.x && oz === L.z; if (c.t < T) { FX_vai(m, c.voo.em(c.t), dt, encara); voa({ bate: 1 }); bate(); }
    else if (i >= n) pousar(); else { m.p = [ox, L.y + 1.8 + Math.sin(c.t * 3) * .25, oz]; c.vel = [0, 0, 0]; const g = c.golpe = c.golpe?.i === i ? c.golpe : { i, a: aO, n: fase > 1 ? 7 : 5, solto: false, x: ox, z: oz, r0: meio ? 9 : 3.5 }; if (q < A * .55) g.a = aO + (i % 2 ? .13 : 0); g.p = q / A; m.yaw += trava(voltas(Math.atan2(-Math.cos(g.a), -Math.sin(g.a)) - m.yaw), -4 * dt, 4 * dt); c.alvoCalor = q < A ? .8 + g.p * .4 : .6; voa({ abre: q < A ? 1 : .1, bate: q < A ? 0 : 1.3, crista: 1, arfa: 0, rola: 0 });
      if (q >= A && !g.solto) { g.solto = true; FX_som.asa(1.6 * k); FX_som.lasca(k); for (let b = 0; b < g.n; b++) FX.tiros.push({ a: g.a + (b - (g.n - 1) / 2) * FX_LEQUE, ox, oz, r0: g.r0, r: meio ? 4 : 1.5, y: L.y + 5, chao: null, g: sorte(6) }); } }
  } else if (c.estado === 'sopro') { // o peito acende, e o fogo varre um arco do anel. Correr na frente dele ou ficar atrás de um pilar resolve
    const T = c.voo.T, A = 1.5 / v, W = .56 * v, g = c.golpe ??= { a0: 0, a: 0, s: c.sent, liga: false }; if (c.t < T) { FX_vai(m, c.voo.em(c.t), dt, encara); voa({ bate: 1 }); bate(); }
    else { const q = c.t - T; if (q < A * .45) g.a0 = aJ - g.s * .68; g.a = g.a0 + g.s * W * Math.max(0, q - A); g.p = trava(q / A); g.liga = q > A; const fim = A + 1.9 / W; m.yaw += trava(voltas(Math.atan2(-Math.cos(g.a), -Math.sin(g.a)) - m.yaw), -4 * dt, 4 * dt); m.p[1] = c.voo.fim[1] + Math.sin(c.t * 3) * .2; c.vel = [0, 0, 0]; c.alvoCalor = q < A ? .8 + g.p * .8 : q < fim ? 1.6 : .7;
      voa({ abre: .55, bate: .35, crista: 1, arfa: q < A ? .25 : -.1, rola: 0, sopra: g.liga ? 1 : 0, boca: g.liga ? 1 : g.p * .4, mira: g.liga ? -.5 : .2 }); if (passou(T + .05)) FX_som.puxa(A, k); if (passou(T + A)) { FX_som.fogo(fim - A, k); CH_treme(.6, m.p); }
      if (g.liga && q < fim && longe > 7.5 && longe < L.fim && Math.abs(voltas(aJ - g.a)) < .1 + .5 / longe) { const o = FX_bico(m), f = [j.p[0] - o[0], j.p[1] + 1 - o[1], j.p[2] - o[2]], n = Math.hypot(...f); if (!mirar(o, f.map(q => q / n), n - .5)) FX_dano(L, FX_DANO.sopro, 'virou cinza no sopro da Fênix', 2, 2.2); } if (q > fim + .3) pousar(); }
  } else if (c.estado === 'colunas') { // só depois de renascer: o magma responde. Cada marca acende do contorno ao miolo e estoura
    const T = c.voo.T, n = 10, q = c.t - T; if (q < 0) { FX_vai(m, c.voo.em(c.t), dt, encara); voa({ bate: 1 }); bate(); } else { m.p = [L.x, L.y + 6 + Math.sin(c.t * 3) * .3, L.z]; c.vel = [0, 0, 0]; c.alvoCalor = 1.3; m.yaw += dt * .6 * c.sent; voa({ abre: 1, bate: .3, crista: 1, boca: .5, arfa: .2, rola: 0 }); if (passou(T + .01)) FX_som.grito(k, .7);
      while (c.soltos < n && q > .2 + c.soltos * .3) { const i = c.soltos++, a = aJ + (i % 2 ? sorte(-1.3, 1.3) : sorte(-.12, .12)), r = i % 2 ? sorte(11, 17.5) : trava(longe, 10.5, 18), x = i % 2 ? L.x + Math.cos(a) * r : j.p[0] + j.v[0] * .45, z = i % 2 ? L.z + Math.sin(a) * r : j.p[2] + j.v[2] * .45; FX.colunas.push({ x, z, y: FX_chao(L, x, z), r: 1.9, t: 0, espera: 1.25 / v * (1 - i * .01), foi: false }); } if (q > .2 + n * .3 + 1.1) pousar(); }
  } else if (c.estado === 'cai') { const q = c.voo.em(c.t); FX_vai(m, q, dt); m.yaw += dt * 5; voa({ mergulha: .4, cansa: 0, boca: 1, abre: .3, rola: Math.sin(c.t * 9) * .7 }); c.alvoCalor = 1.5; c.veneno = 0; if (Math.random() < .7) FX_brasas([m.p[0], m.p[1] + FX_MEIO, m.p[2]], 2, 2); if (c.t >= c.voo.T) { FX_estoura(L, 18); CH_som.baque(1.1 * k); FX_som.fogo(1.2, k); CH_treme(1.2, m.p); recado('O magma fica quieto. Alguma coisa pulsa lá embaixo'); novo('brasa'); } }
  else if (c.estado === 'brasa') { // o ovo se fecha outra vez no ninho, e a barra se enche até a vida da volta
    const T = 5, f = trava(c.t / T); c.veneno = 0; m.p = [L.x, L.ninho - 1.4, L.z]; pose({ voa: 1, mergulha: 1 }); FX.ovo.abre = Math.max(0, 1 - c.t / 1.6); c.alvoCalor = .3 + f * .9; m.vida = Math.max(CH_QUASE, m.d.vida * FX_VOLTA * suave(.25, 1, f)); if ((c.pulso = (c.pulso || 0) - dt) <= 0) { c.pulso = 1.1 - f * .7; FX_som.pulso(k * (.5 + f)); FX_brasas([L.x, L.ninho + 2, L.z], 5, 2.4); } if (c.t > T) { m.vida = m.d.vida * FX_VOLTA; FX.crateras[L.k] = 2; recado('A Fênix renasceu'); novo('acorda'); } }
  else if (c.estado === 'foge') { FX_vai(m, c.voo.em(c.t), dt); voa({ bate: .8 }); if (c.t > c.voo.T) { FX.ovo.abre = 0; CH_some(m); return; } }
  else if (c.estado === 'morre') { // tomba no pouso, a brasa apaga e a pedra se desfaz
    const T = c.voo ? c.voo.T : 0; if (c.t < T) { if (passou(.1)) c.frente = FX_frente(c, j.p); FX_vai(m, c.voo.em(c.t), dt, c.t > T * .5 ? c.frente : undefined); voa({ boca: 1, bate: .3, rola: Math.sin(c.t * 8) * .5 }); } else { m.p = c.pos; pose({ cai: 1, boca: .5, rabo: c.rabo }); if (passou(T + .01) || !T && passou(.4)) { CH_som.baque(1); CH_treme(1.1); FX_poeira(m.p, 22); } } c.alvoCalor = c.t < T + .6 ? .9 : 0; if (c.t > T + 2.4 && Math.random() < dt * 30) FX_cacos([m.p[0] + sorte(-3, 3), m.p[1] + 1.4, m.p[2] + sorte(-3, 3)], 1, 2.5); if (passou(T + 2.3)) FX_som.racha(1);
    if (c.t > T + 3.9) { const p = c.pos; FX_cacos([p[0], p[1] + 1.5, p[2]], 34, 6); FX_poeira(p, 26); FX_som.lasca(1.2); CH_some(m); CH_paga('fenix', p, 0); recado(L.solto ? 'A Fênix virou cinza' : 'A Fênix virou cinza. Esta cratera se apagou'); salvar(); return; }
  }
  c.calor += (c.alvoCalor - c.calor) * Math.min(1, dt * (c.estado === 'morre' ? 1.8 : 5)); FX.ovo.calor = c.calor; m.chao = c.pousada; FX_caixas(m);
}
const FX_LEQUE = .27;
// De onde a rajada sai: do meio do lago ou, se um pilar ou degrau esconde o alvo, de um ponto do anel que o enxergue de lado. Pilar protege do sopro, não de tudo.
function FX_origem(L, p) {
  const ve = (x, z) => { const o = [x, Math.max(L.y, FX_chao(L, x, z)) + 1.2, z], f = [p[0] - x, p[1] + 1 - o[1], p[2] - z], n = Math.hypot(...f) || 1; return !mirar(o, f.map(q => q / n), n - .6); }; if (ve(L.x, L.z)) return [L.x, L.z];
  const a = Math.atan2(p[2] - L.z, p[0] - L.x); for (const r of [16.3, 14, 12]) for (const g of [.75, -.75, 1, -1, .55, -.55, 1.3, -1.3]) { const x = L.x + Math.cos(a + g) * r, z = L.z + Math.sin(a + g) * r; if (ve(x, z)) return [x, z]; } return [L.x, L.z];
}
// Ponta do bico, de onde o sopro sai.
const FX_bico = m => { const s = Math.sin(m.yaw), c = Math.cos(m.yaw); return [m.p[0] - s * 7.3, m.p[1] + 5.7, m.p[2] - c * 7.3]; };
// Onde cada pedaço recebe golpe: corpo, cabeça e asas, em voo, parada no ar e pousada. [lado, frente, altura, meia largura, tamanho]. Medido no modelo posado; o teste confere.
const FX_CX = { voo: [[0, .9, 1.8, 1.7, 2.9], [0, 6.4, 3.5, 1.2, 2.1], [5, 1.8, 4, 2.4, 2.4], [-5, 1.8, 4, 2.4, 2.4]], paira: [[0, .8, 1.9, 1.7, 3.6], [0, 4.8, 5.4, 1.4, 4], [4.6, .8, 4.6, 2.2, 3.2], [-4.6, .8, 4.6, 2.2, 3.2]], chao: [[0, .9, 1, 1.9, 4.2], [0, 6, 4.4, 1.2, 2.6], [4.5, 2.4, .4, 1.6, 3], [-4.5, 2.4, .4, 1.6, 3]] };
function FX_caixas(m) {
  const c = m.ch, some = c.fatal || c.estado === 'brasa' || c.estado === 'acorda' && c.t < 1.5, q = c.pousada ? FX_CX.chao : Math.hypot(...c.vel) < 1 ? FX_CX.paira : FX_CX.voo, s = Math.sin(m.yaw), k = Math.cos(m.yaw); c.partes.forEach((p, i) => { const [l, f, y, r, h] = q[i]; p.p = [m.p[0] - s * f + k * l, m.p[1] + y, m.p[2] - k * f - s * l]; p.l = some ? 0 : r; p.h = some ? 0 : h; p.yaw = m.yaw; p.dor = 0; });
}
// Ninguém atravessa o corpo pousado.
function FX_toca(m) { const j = J.j, c = m.ch; if (J.estado === 'morto' || !c.pousada && c.estado !== 'morre' || j.p[1] > m.p[1] + 5 || j.p[1] + j.h < m.p[1]) return; FX_empurra(m.p[0], m.p[2], 2); }
function FX_empurra(x, z, R_) { const j = J.j, dx = j.p[0] - x, dz = j.p[2] - z, d = Math.hypot(dx, dz); if (d >= R_) return; const f = Math.min(.4, R_ - d), nx = d > .05 ? dx / d : 1, nz = d > .05 ? dz / d : 0; eixo(j, 0, nx * f); eixo(j, 2, nz * f); }

/* ---------- lascas e colunas: correm sozinhas depois de soltas ---------- */
function FX_golpes(dt) {
  const m = CH.m, L = m?.t === 'fenix' && m.ch?.lugar; if (!L || FX_mudo[m.ch.estado]) { FX.tiros.length = FX.colunas.length = 0; return; } const j = J.j;
  FX.tiros = FX.tiros.filter(q => {
    q.r += 17 * dt; q.x = q.ox + Math.cos(q.a) * q.r; q.z = q.oz + Math.sin(q.a) * q.r; const y = FX_chao(L, q.x, q.z), desce = q.r < q.r0, alvo = desce ? mistura(L.y + 5, y + 1, q.r / q.r0) : y + 1; if (!desce && (q.chao !== null && y - q.chao > 1.6 || Math.hypot(q.x - L.x, q.z - L.z) > L.fim)) { FX_cacos([q.x, q.y, q.z], 2, 3); FX_som.lasca(.4 * CH_alto([q.x, q.y, q.z], 24)); return false; } if (!desce) q.chao = y; q.y += (alvo - q.y) * Math.min(1, dt * 16);
    if (Math.hypot(q.x - j.p[0], q.z - j.p[2]) < .95 && Math.abs(q.y - j.p[1] - .9) < 1.7) { FX_dano(L, FX_DANO.lasca, 'foi cortado pelas lascas da Fênix', 3); FX_cacos([q.x, q.y, q.z], 2, 3); return false; } return true;
  });
  FX.colunas = FX.colunas.filter(q => { q.t += dt; if (!q.foi && q.t >= q.espera) { q.foi = true; const k = CH_alto([q.x, q.y, q.z], 30); FX_som.fogo(.7, .8 * k); CH_treme(.5, [q.x, q.y, q.z]); FX_brasas([q.x, q.y + 1, q.z], 12, 5); } if (q.foi && q.t < q.espera + .35 && Math.hypot(q.x - j.p[0], q.z - j.p[2]) < q.r && j.p[1] > q.y - 2 && j.p[1] < q.y + 7) FX_dano(L, FX_DANO.coluna, 'foi lançado por uma coluna de fogo', 3, 2); return q.t < q.espera + .9; });
}

/* ---------- o ovo, antes da luta ---------- */
// Procura a cratera mais perto de meio em meio segundo. Acorda quem chega à ponta de uma língua de pedra ou acerta o ovo com um tiro: passar pela borda só avisa.
function FX_vigia(dt) {
  const j = J.j, w = FX.vigia; if ((w.t -= dt) <= 0) { w.t = .5; const l = FX_FR.crateraEm(FX_contexto(), j.p[0], j.p[2]); if (!l?.tem) { if (w.l && Math.hypot(w.l.x - j.p[0], w.l.z - j.p[2]) > 130) w.l = null; } else if (w.l?.k !== l.k) { FX.chao.clear(); w.l = FX_lugar([l.x + .5, l.y, l.z + .5]); w.avisou = false; } }
  if ((w.relSinal -= dt) <= 0) { w.relSinal = 3; const l = FX_FR.craterasPerto(FX_contexto(), j.p[0], j.p[2]).filter(l => l.tem && Math.hypot(l.x - j.p[0], l.z - j.p[2]) < 620); w.sinais = l.filter(l => FX.crateras[l.k] !== 3); w.garras = l.filter(l => l.anel); }
  const L = w.l; w.ovo = !!L && FX.crateras[L.k] !== 3; if (!L || CH.m?.t === 'fenix') return; const d = Math.hypot(L.x - j.p[0], L.z - j.p[2]), perto = Math.abs(j.p[1] - L.y) < 6;
  if (perto && d < 19 && !w.avisou) { w.avisou = true; recado(w.ovo ? 'No meio do magma há um ovo de pedra. Está quente' : 'O ninho está frio. Restam cinzas e lascas de obsidiana'); } if (d > 34) w.avisou = false; if (!w.ovo) return;
  FX.ovo.abre = 0; FX.ovo.calor = .55 + Math.sin(U.uTempo.value * 1.7) * .18 + suave(14, 7, d) * .4; if (d < 30 && (w.pulso = (w.pulso || 0) - dt) <= 0) { w.pulso = 2.6; FX_som.pulso(.5 * CH_alto([L.x, L.ninho, L.z], 26)); } if (j.p[1] < L.ninho + 3) FX_empurra(L.x, L.z, 1.7);
  const o = [L.x, L.ninho + 1.7, L.z], tiro = J.raios.some(r => Math.hypot(r.ate[0] - o[0], r.ate[1] - o[1], r.ate[2] - o[2]) < 2.2) || J.proj.some(q => q.meu && Math.hypot(q.p[0] - o[0], q.p[1] - o[1], q.p[2] - o[2]) < 2);
  if (CH.retoma || CH.deve || J.estado === 'morto' || !(perto && d < L.acorda && !J.criativo || tiro)) return; if (!J.dif && !J.criativo) { if (!w.calmo) { w.calmo = true; recado('No modo Calmo, o ovo só pulsa'); } return; } if (CH_outro()) { if (!w.outro) { w.outro = true; recado('Há outro chefe acordado. O ovo espera'); } return; } w.outro = false;
  if (FX_acorda([L.x, L.y, L.z])) recado(FX.crateras[L.k] === 2 ? 'O ovo racha de novo. Ela ainda está fraca' : 'O ovo está rachando');
}
