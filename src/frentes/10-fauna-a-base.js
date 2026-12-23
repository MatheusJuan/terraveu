/* ====================== FAUNA NOVA: BASE ====================== */
// Física, caça e golpes das criaturas com comportamento próprio. Quem devolve true em ia() cuida de tudo no quadro, então a conta de mobs() se repete aqui.
const FA_NOME = 'fauna', FA_ANG = Math.PI / 2;
const FA_criar = (k, d, texto, onde) => { MOB[k] = d; BICHOS[k] = [texto, onde]; };
// As partículas e o ovo leem a cor em pecas[..][6]: aqui só interessam as cores.
const FA_cores = (...l) => l.map(c => [0, 0, 0, 0, 0, 0, hex(c).map(v => v * v)]);
// Anda na direção de alvoYaw. lado: ângulo entre o corpo e o rumo (o caranguejo anda de lado). salto: impulso ao topar num degrau.
function FA_mover(m, dt, vel, { cx, cy, cz, nada }, { lado = 0, gira = 7, salto = 8.3, borda = 0 } = {}) {
  m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * gira); const rumo = m.yaw + lado, sx = -Math.sin(rumo) * Math.sign(vel || 1), sz = -Math.cos(rumo) * Math.sign(vel || 1);
  // borda: não pisa onde o chão está mais de tantos blocos abaixo.
  if (borda && m.chao && vel) { const X = Math.floor(m.p[0] + sx * (m.l + .5)), Z = Math.floor(m.p[2] + sz * (m.l + .5)); let q = 0; while (q <= borda && !SOLIDO[J.m.get(X, cy - q, Z)]) q++; if (q > borda) { vel = 0; m.barrado = .5; } }
  const r = Math.min(1, dt * (m.chao ? 7 : 1.4)); m.v[0] += (-Math.sin(rumo) * vel - m.v[0]) * r; m.v[2] += (-Math.cos(rumo) * vel - m.v[2]) * r;
  if (nada) m.v[1] += (3 - m.v[1]) * Math.min(1, dt * 4); else m.v[1] = Math.max(-40, m.v[1] - 26 * dt);
  let bate = false; for (const a of [0, 2]) if (eixo(m, a, m.v[a] * dt)) bate = true; m.chao = false; const cai = m.v[1]; if (eixo(m, 1, cai * dt)) { if (cai < 0) m.chao = true; m.v[1] = 0; }
  if (bate && nada) m.v[1] = 7.5; else if (m.chao && vel && bate) m.v[1] = salto; m.barrado = Math.max(0, (m.barrado || 0) - dt);
  FA_corpo(m, dt, cx, cy, cz); return bate;
}
// O que vale para todos no fim do quadro: ritmo, fim do bote, lava e fogo.
function FA_corpo(m, dt, cx, cy, cz) {
  const and = Math.hypot(m.v[0], m.v[2]); m.fase += dt * (1 + and * 1.6); m.anda = and; m.bote = Math.max(0, (m.bote || 0) - dt * 4); const la = J.m.get(cx, cy, cz), lava = !!LAVA[la];
  if (lava) m.fogo = 4; else if (NIVEL[la]) m.fogo = 0; else if (m.fogo > 0) m.fogo -= dt;
  if (lava || m.fogo > 0) { if (Math.random() < .5) part(m.p[0] + sorte(-.4, .4), m.p[1] + sorte(m.h), m.p[2] + sorte(-.4, .4), C.brasa, { v: [0, 1.6, 0], g: 0, brilho: 1.2, vida: .8 }); m.vida -= dt * (lava ? 10 : 1.5); if (m.vida <= 0) FA_sumir(m); }
}
const FA_sumir = m => { const i = J.mobs.indexOf(m); if (i >= 0) J.mobs.splice(i, 1); };
const FA_olhar = (m, dx, dz) => { m.alvoYaw = Math.atan2(-dx, -dz); };
// Passeio sem alvo: anda um pouco, para, muda de rumo.
function FA_passeio(m, chance = .5) { if (m.pensa <= 0 || m.barrado > 0) { m.pensa = sorte(2, 6); m.alvoYaw = m.barrado > 0 ? m.yaw + 2.4 : sorte(6.28); m.barrado = 0; m.passeia = Math.random() < chance; } return m.passeia ? m.d.vel * .5 : 0; }
// Caça com memória curta: começa ao ver a presa ou apanhar, e desiste quando ela fica longe ou some por alguns segundos.
function FA_caca(m, dt, { dist }, ve, larga, dura = 5) {
  if (J.criativo || J.estado === 'morto' || dist > larga) { m.bravo = false; return !!(m.raiva = 0); }
  if (m.bravo) { m.raiva = dura * 2; m.bravo = false; } if (dist < (J.j.agacha ? ve * .5 : ve)) m.raiva = Math.max(m.raiva || 0, dura); else m.raiva = Math.max(0, (m.raiva || 0) - dt); return m.raiva > 0;
}
// Golpe em três tempos: arma (é o aviso), acerta uma vez e recupera. O golpe do momento fica em m.golpe e a pose lê m.golpeT.
function FA_armar(m, nome) { m.golpe = nome; m.golpeT = 0; m.acertou = false; const g = m.d.golpes[nome]; if (g.som) Som.tom(...g.som); }
// Parede no caminho segura o golpe: do meio do corpo até o peito da presa não pode haver bloco sólido. Mato e flor não contam.
function FA_alcanca(m) { const a = [m.p[0], m.p[1] + Math.min(1.1, m.h * .6), m.p[2]], d = [J.j.p[0], J.j.p[1] + 1, J.j.p[2]].map((v, i) => v - a[i]), n = Math.ceil(Math.hypot(...d) / .2); for (let i = 1; i < n; i++) if (SOLIDO[J.m.get(...a.map((v, k) => Math.floor(v + d[k] * i / n)))]) return false; return true; }
function FA_golpear(m, dt, { dx, dy, dz, dh }) {
  const g = m.d.golpes[m.golpe]; if (!g) return false; m.golpeT += dt;
  if (!m.acertou && m.golpeT >= g.arma) { m.acertou = true; m.bote = 1; g.solta?.(m, dx, dz, dh); const frente = dh < .6 || (-Math.sin(m.yaw) * dx - Math.cos(m.yaw) * dz) / dh > (g.cone ?? .3); if (!g.corre && dh < g.alcance && Math.abs(dy) < (g.alto ?? 1.8) && frente && FA_alcanca(m)) FA_acertar(m, g, dx, dz, dh); }
  // Golpe de corrida ou salto: vale encostar enquanto dura.
  if (g.corre && m.acertou && !m.pegou && m.golpeT < g.arma + g.corre && dh < g.alcance && Math.abs(dy) < 1.7 && FA_alcanca(m)) { m.pegou = true; FA_acertar(m, g, dx, dz, dh); m.v[0] *= -.35; m.v[2] *= -.35; } // bate e volta, sem atravessar a presa
  if (m.golpeT > g.arma + g.volta) { m.golpe = null; m.pegou = false; m.espera = g.pausa ?? .5; } return true;
}
function FA_acertar(m, g, dx, dz, dh) { const n = dh || 1, k = g.empurra ?? 6; ferir(g.dano, `foi vencido por ${m.d.um}`, dx / n * k, dz / n * k); g.efeito?.(m); }
// Hostil de superfície que aguenta o sol: de dia, longe e sem caçar, vai embora, para não encher o mundo.
const FA_recolhe = (m, dist) => { if (R.dia > .55 && dist > 34 && !(m.raiva > 0) && !m.manso) { FA_sumir(m); return true; } return false; };
// Bloco do jogo em caixas vira escultura, com a pintura inteira em cada face, como a malha do terreno faz.
function FA_caixas(caixas, ox = 0, oy = 0, oz = 0) {
  const tris = []; for (const [x0, y0, z0, x1, y1, z1, tex] of caixas) {
    const p = (i, j, k) => [(i ? x1 : x0) / 16 - .5 - ox, (j ? y1 : y0) / 16 - oy, (k ? z1 : z0) / 16 - .5 - oz], m = { cor: corMedia[tex], tex: Nucleo.TEX[tex], varia: 0, topo: 0 };
    for (const q of [[[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]]) {
      const [a, b, c, d] = q.map(v => p(...v)); tris.push({ v: [a, b, c], m, uv: [0, 0, 1, 0, 1, 1] }, { v: [a, c, d], m, uv: [0, 0, 1, 1, 0, 1] }); }
  }
  return tris;
}
// geometria() projeta a textura do mundo; nas caixas o uv é o da face.
function FA_uv(F) { if (F.uvFeito) return; F.uvFeito = true; for (const p of Object.values(F.partes)) { const u = p.g.attributes.uv; let mudou = false; p.tris.forEach((t, i) => { if (t.uv) { u.array.set(t.uv, i * 6); mudou = true; } }); if (mudou) u.needsUpdate = true; } }
// Mola com um pequeno exagero, para o que brota ou se encolhe de uma vez.
function FA_mola(e, n, alvo, dt, forca = 260, freio = 16) { const v = n + 'V'; e[n] ??= alvo; e[v] ??= 0; for (let q = 0; q < 3; q++) { e[v] += ((alvo - e[n]) * forca - e[v] * freio) * dt / 3; e[n] += e[v] * dt / 3; } return e[n]; }
const FA_passou = (e, t) => { const dt = trava(t - (e.t0 ?? t), 0, .1); e.t0 = t; return dt; };
const FA_juntas = (n, ...l) => Object.fromEntries(l.flatMap(k => n.map(i => [k + i, k]))), FA_QUATRO = ['01', '0-1', '11', '1-1'];
// Pernas de dois ossos para quadrúpedes. No plano do corpo; o pé fica parado enquanto apoia. pata: quanto a sola está abaixo do tornozelo.
function FA_pernas(e, M, por, o) {
  const { corpo = 'corpo', x, xt = x, y, yt = y, zf, zt, pf, pt, l1, l2, pata, alto = .12, anda, foge, ar = 0, abre = 0, apoioA = .6, apoioF = .36, vira = .7, dobraT = -1, ergue } = o, ph = e.fase, apoio = mistura(apoioA, apoioF, foge);
  for (const [l, r] of quatroPatas) {
    const q = passo(ph + mistura((r ? 0 : .25) + (l > 0 ? .5 : 0), (r ? .55 : 0) + (l > 0 ? 0 : .12), foge), apoio, e.passada * apoio), n = r + '' + l, extra = ergue?.(l, r) || 0;
    const z = mistura((r ? pt : pf) + q.z + (1 - anda) * l * (r ? -.03 : .04) + abre * (r ? 1 : -1), r ? pt + .2 : pf - .2, ar), rot = (q.chao ? 0 : -Math.sin(q.k * Math.PI) * vira * anda) - ar * .6;
    // A ponta da pata desce quando ela vira: o tornozelo sobe o mesmo tanto.
    const sy = mistura(q.y * mistura(alto, alto * 1.8, foge) * anda, y * .3, ar) + Math.max(0, extra) + Math.abs(Math.sin(rot)) * (o.ponta || .07);
    const H = vA.set(l * (r ? xt : x), r ? yt : y, r ? zt : zf).applyMatrix4(M[corpo]), hx = H.x, hy = H.y, hz = H.z, dobra = r ? dobraT : 1; let ay = sy + pata, az = z; if (!o.pes) for (let i = 0; i < 3; i++) { const q2 = dobrar(hy, hz, ay, az, l1, l2, dobra)[1]; ay = sy + pata * Math.cos(q2); az = z + pata * Math.sin(q2); } // casco: quem para no chão é a ponta dele, não o tornozelo
    const [a1, a2] = dobrar(hy, hz, ay, az, l1, l2, dobra);
    por('u' + n, null, hx, hy, hz, a1, 0, 0); por('c' + n, 'u' + n, 0, -l1, 0, a2 - a1, 0, 0); if (o.pes) por('p' + n, null, hx, hy - Math.cos(a1) * l1 - Math.cos(a2) * l2 - pata * Math.cos(rot), hz - Math.sin(a1) * l1 - Math.sin(a2) * l2 - pata * Math.sin(rot), rot, 0, 0); // presa ao tornozelo, mesmo com a perna esticada
  }
}
