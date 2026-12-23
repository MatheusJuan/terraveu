/* ====================== URSO-CORUJA: A TOCA E A LUTA ====================== */
// Dorme no ninho, no fundo do salão, e só acorda com alguém perto. Fases: patada e investida; rugido, que derruba gelo do teto; e o salto, com tudo mais rápido.
// A investida só para na parede ou num pilar: quem desvia ganha a melhor hora de bater.
const CH_FASES_U = [1, .66, .33], CH_VEL_U = [1, 1.12, 1.28], CH_DANO_U = { patada: 5, investida: 8, gelo: 4, salto: 7, onda: 4 }, CH_FR = Frentes.find(f => f.nome === 'chefes');
const CH_faseUrso = m => CH_FASES_U.reduce((f, v, i) => m.vida <= m.d.vida * v ? i : f, 0);

/* ---------- onde ficam as tocas ---------- */
// As mesmas contas da geração, com a mesma lista de lugares protegidos do mundo: jogo e terreno nunca discordam.
let CH_ctx = null;
const CH_contexto = () => CH_ctx?.coluna === J.g.coluna ? CH_ctx : CH_ctx = { ...J.g, seed: J.seed, sorteio: Nucleo.sorteio, mistura: Nucleo.mistura, MAR: Nucleo.MAR, BIOMA: Nucleo.BIOMA, livre: (guarda => (x, z, raio) => { for (let a = x - raio >> 4; a <= x + raio >> 4; a++) for (let b = z - raio >> 4; b <= z + raio >> 4; b++) if (guarda.has(chave(a, b))) return false; return true; })(new Set(J.protege.chefes)) };
const CH_ninho = t => [t.x + .5 + t.dx * CH_FR.NINHO.u, t.y, t.z + .5 + t.dz * CH_FR.NINHO.u];
const CH_noSalao = (t, x, z) => { const q = CH_FR.naToca(t, x - .5, z - .5); return { ...q, dentro: q.e < 1.05 || q.u > 0 && q.u < t.d - 1 && Math.abs(q.v) < CH_FR.TUNEL + 1 }; };
// Todas as tocas em volta, a mais perto primeiro, com os pontos que o painel de revisão usa.
const CH_tocas = (raio = 1) => { const [x, , z] = J.j.p; return CH_FR.tocasPerto(CH_contexto(), x, z, raio).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).map(t => ({ ...t, fora: [Math.round(t.x + t.dx * (t.d + 5)), t.y, Math.round(t.z + t.dz * (t.d + 5))], giroFora: Math.atan2(t.dx, t.dz), dentro: [Math.round(t.x + t.dx * 11), t.y, Math.round(t.z + t.dz * 11)], giroDentro: Math.atan2(t.dx, t.dz) })); };
// Arena de chefe? Os robôs perguntam antes de minerar. Vale para a toca inteira, com o túnel, e para as costelas do sino.
function CH_arenaEm(x, y, z) {
  const g = CH_contexto(), R_ = CH_FR.REG_T; for (const a of [-55, 55]) for (const b of [-55, 55]) { const t = CH_FR.tocaDaRegiao(g, x + a, z + b); if (t && CH_FR.dentroDaToca(t, x, y, z)) return true; }
  return CH_FR.sinosPerto(g, x, z).some(s => Math.abs(s.x - x) < 7 && z > s.z - 10 && z < s.z + 11 && y > s.h - 5 && y < s.h + 10);
}

/* ---------- dormindo ---------- */
// Não é uma criatura ainda: é desenhado no ninho, e por isso não segura a barra nem a noite do Guardião.
const CH_SONO = { t: 'urso', p: [0, 0, 0], v: [0, 0, 0], fase: 0, chao: true, anda: 0, ch: { pose: { dorme: 1 } } };
function CH_vigiaToca(dt) {
  const j = J.j, v = CH.vigia; if ((v.t -= dt) <= 0) { // de meio em meio segundo, e uma região por vez: a primeira conta de cada uma custa alguns milissegundos
    v.t = .5; v.n = (v.n + 1) % 4; if (v.toca && Math.hypot(v.toca.x - j.p[0], v.toca.z - j.p[2]) > 90) v.toca = null;
    if (!v.toca && j.p[1] > 46) { const t = CH_FR.tocaDaRegiao(CH_contexto(), j.p[0] + (v.n & 1 ? 60 : -60), j.p[2] + (v.n & 2 ? 60 : -60)); if (t && Math.hypot(t.x - j.p[0], t.z - j.p[2]) < 80) { v.toca = t; v.avisou = false; } }
  }
  const t = v.toca; v.dorme = !!t && !CH.m && (CH.volta.urso || 0) <= J.dia; if (!t || CH.m) return; const s = CH_noSalao(t, j.p[0], j.p[2]), perto = j.p[1] > t.y - 3 && j.p[1] < t.y + 14, n = CH_ninho(t), d = Math.hypot(n[0] - j.p[0], n[2] - j.p[2]);
  if (perto && s.e < 1 && !v.avisou) { v.avisou = true; recado(v.dorme ? 'Algo enorme respira no fundo do salão' : `O ninho está vazio. Há pegadas frescas: ele volta no dia ${CH.volta.urso}`); }
  if (!perto || s.e > 1.6) v.avisou = v.avisou && s.u < t.d + 6; if (!v.dorme) return;
  if (d < 26 && (v.ronca = (v.ronca || 0) - dt) <= 0) { v.ronca = 3.7; const k = CH_alto(n, 30); Som.tom(46, 62, 1.3, .34 * k, 'sawtooth'); Som.sopro(140, 300, 1.4, .3 * k); setTimeout(() => Som.sopro(260, 130, 1.5, .22 * k), 1500); for (let i = 0; i < 4; i++) part(n[0] + t.dx * 2.8 + sorte(-.3, .3), n[1] + 1.2, n[2] + t.dz * 2.8 + sorte(-.3, .3), [.8, .9, 1], { v: [t.dx * sorte(.5, 1), sorte(.2, .5), t.dz * sorte(.5, 1)], g: 0, vida: 1.6, tam: .18, brilho: .2 }); }
  // Acorda com passos a 9 blocos, com quem se abaixa a 4, ou com um tiro. No Calmo, dorme sempre.
  const tiro = J.raios.some(r => Math.hypot(r.ate[0] - n[0], r.ate[2] - n[2]) < 2.6 && r.ate[1] < n[1] + 4) || J.proj.some(q => q.meu && Math.hypot(q.p[0] - n[0], q.p[1] - n[1] - 1.5, q.p[2] - n[2]) < 2.8);
  if (!CH.retoma && (J.dif || J.criativo && tiro) && J.estado !== 'morto' && !(J.criativo && !tiro) && perto && (d < (j.agacha ? 4 : 9) || tiro) && CH_acordaUrso([t.x, t.y, t.z])) recado('O Urso-coruja acordou');
}
function CH_acordaUrso(centro, vida) {
  if (CH_outro()) return null; const t = CH_FR.tocaDaRegiao(CH_contexto(), centro[0], centro[2]); if (!t) return null; const m = criarMob('urso', CH_ninho(t)); if (vida) m.vida = vida; CH_montaUrso(m, centro); return m;
}
function CH_montaUrso(m, centro) {
  const t = CH_FR.tocaDaRegiao(CH_contexto(), centro[0], centro[2]), casa = t && Math.hypot(t.x - centro[0], t.z - centro[2]) < 60 ? t : null; CH.m = m; m.p[1] += .5;
  const c = CH_chefe(m, { estado: 'acorda', t: 0, toca: casa, centro: [...centro], pose: { dorme: 1 }, golpe: null, vez: 0, fase: 0, fora: 0, preso: 0, aberto: false, pegou: false, fatal: false, vel: 0, bateu: 0, antes: 0, ferir: d => CH_fereUrso(m, d), manda: k => { c.ordem = k; }, get pos() { return m.p; } });
  m.yaw = m.alvoYaw = casa ? Math.atan2(-casa.dx, -casa.dz) : sorte(6.28); visual.delete(m); const e = estadoVisual(m, 0, () => 1); e.qdorme = 1; return m;
}
function CH_fereUrso(m, d) {
  const c = m.ch; if (c.fatal || c.estado === 'acorda' && c.t < 1) return; if (d > 0) { d *= c.aberto ? 1.25 : .6; m.vida -= d; m.dor = .13; c.aberto ? CH_som.carne() : Som.chiado(700, .14, .4, .8); Som.tom(120, 60, .22, .3, 'sawtooth'); CH_penas(m.p[0], m.p[1] + 2.4, m.p[2], c.aberto ? 7 : 3); }
  if (m.vida <= 0) { m.vida = CH_QUASE; c.fatal = true; c.estado = 'morre'; c.t = 0; c.antes = 0; m.v = [0, 0, 0]; CH.deve = { t: m.t, p: [...m.p] }; CH_som.pio(1); recado('O Urso-coruja caiu'); }
}
// Penas soltas: caem devagar, girando.
const CH_penas = (x, y, z, n, forca = 2) => { for (let i = 0; i < n; i++) part(x + sorte(-1, 1), y + sorte(-.8, .8), z + sorte(-1, 1), i % 3 ? [.86, .92, 1] : [.34, .42, .56], { v: [sorte(-forca, forca), sorte(.4, forca), sorte(-forca, forca)], g: 1.6, vida: sorte(1.2, 2.4), tam: sorte(.12, .24) }); };
Object.assign(CH_som, {
  pio(v) { Som.tom(620, 210, .5, .3 * v, 'sawtooth'); Som.tom(310, 105, 1.6, .4 * v, 'sawtooth', .12); Som.tom(96, 40, 2, .5 * v, 'square', .15); Som.sopro(900, 260, 1.7, .5 * v); Som.chiado(300, 1.8, .5 * v, .7, 'lowpass'); }, passo(v) { Som.tom(58, 34, .22, .5 * v, 'triangle'); Som.chiado(260, .16, .3 * v, .8, 'lowpass'); }, gelo(v) { Som.chiado(3600, .3, .35 * v, 2); Som.tom(1700, 700, .18, .14 * v, 'triangle'); Som.chiado(500, .2, .3 * v); }, risca(v) { Som.chiado(1200, .22, .3 * v, 3); },
});

/* ---------- gelo que cai do teto ---------- */
// Cada um marca o chão antes. Cai até o primeiro sólido, então um telhado protege, e nenhum bloco muda.
function CH_soltaGelo(x, z, y0, espera = 1.25) { const X = Math.floor(x), Z = Math.floor(z); let y = Math.floor(y0); while (y > y0 - 20 && SOLIDO[J.m.get(X, y, Z)]) y--; const teto = y; while (y > 1 && !SOLIDO[J.m.get(X, y - 1, Z)]) y--; CH.gelo.push({ x: X + .5, z: Z + .5, y, teto, t: 0, espera, cai: 0, g: sorte(6) }); }
function CH_gelos(dt) {
  const j = J.j; CH.gelo = CH.gelo.filter(q => {
    q.t += dt; if (q.t < q.espera) { if (Math.random() < dt * 5) part(q.x + sorte(-.3, .3), q.teto, q.z + sorte(-.3, .3), [.8, .95, 1], { v: [0, -1, 0], vida: .9, tam: .06 }); return true; } q.cai += dt; const y = q.teto - .5 * 30 * q.cai ** 2; if (y > q.y + .6) return true;
    if (J.estado !== 'morto' && Math.hypot(q.x - j.p[0], q.z - j.p[2]) < 1.35 && Math.abs(j.p[1] - q.y) < 1.8) ferir(CH_DANO_U.gelo, 'foi esmagado pelo gelo', (j.p[0] - q.x) * 3, (j.p[2] - q.z) * 3);
    CH_som.gelo(CH_alto([q.x, q.y, q.z], 24)); for (let i = 0; i < 9; i++) part(q.x + sorte(-.4, .4), q.y + .2, q.z + sorte(-.4, .4), pega([[.7, .92, 1], [.9, .98, 1], [.5, .78, .95]]), { v: [sorte(-3, 3), sorte(1.5, 4.5), sorte(-3, 3)], vida: .8, tam: sorte(.08, .2), brilho: .15 }); return false;
  });
}

/* ---------- a cada quadro ---------- */
function CH_ursoPensa(m, dt) {
  const c = m.ch, j = J.j, T_ = c.toca, fase = c.fase = CH_faseUrso(m), v = CH_VEL_U[fase], dx = j.p[0] - m.p[0], dz = j.p[2] - m.p[2], d = Math.hypot(dx, dz) || 1, mira = Math.atan2(-dx, -dz), k = CH_alto(m.p, 34), antes = c.antes, passou = q => antes < q && c.t + dt >= q; c.t += dt; c.antes = c.t; c.aberto = false;
  const novo = (e, extra) => { c.estado = e; c.t = c.antes = 0; c.pegou = false; Object.assign(c, extra); }, pose = o => { c.pose = o; }, gira = (alvo, vel) => { const q = voltas(alvo - m.yaw); m.yaw += trava(q, -vel * dt, vel * dt); return Math.abs(q); };
  // Quem sai da toca, morre ou some encerra a luta: ele volta ao ninho e dorme.
  const s = T_ && CH_noSalao(T_, j.p[0], j.p[2]), fora = J.estado === 'morto' || (T_ ? !s.dentro || j.p[1] < T_.y - 4 || j.p[1] > T_.y + 15 : d > 40); c.fora = fora ? c.fora + dt : 0; if (c.fora > (J.estado === 'morto' ? 2 : 6) && c.estado !== 'volta' && c.estado !== 'morre') { novo('volta'); if (J.estado !== 'morto') recado('O Urso-coruja voltou para o ninho'); }
  let anda = 0, solta = false; const frente_ = [-Math.sin(m.yaw), -Math.cos(m.yaw)], acerta = (dano, motivo, alcance, arco) => { if (c.pegou || d > alcance || Math.abs(j.p[1] - m.p[1]) > 3.4 || Math.abs(voltas(mira - m.yaw)) > arco) return; c.pegou = true; ferir(dano, motivo, dx / d * 10, dz / d * 10); };

  if (c.estado === 'acorda') { // levanta, se ergue e ruge antes de dar o primeiro passo
    if (c.t < .9) pose({ dorme: 1 }); else if (c.t < 1.7) pose({}); else if (c.t < 2.3) pose({ ergue: 1 }); else if (c.t < 3.9) pose({ ergue: 1, leque: 1, boca: 1 }); else pose({}); if (c.t > .9) gira(mira, 1.6); if (passou(2.3)) { CH_som.pio(1.1); CH_treme(1.1); CH_penas(m.p[0], m.p[1] + 4, m.p[2], 22, 4); } if (c.t > 4.6) novo('anda');
  } else if (c.estado === 'anda') {
    pose({}); gira(mira, 2.4 * v); anda = d > 4.5 ? MOB.urso.vel * v * (d > 9 ? 1.25 : 1) : 0; c.preso = d > 5.6 && c.vel < .6 && c.t > .6 ? c.preso + dt : 0; const espera = [1.15, .85, .55][fase], o = c.ordem; if (fora) anda = 0;
    if (o || c.t > espera && !fora) {
      c.vez++; c.ordem = null; const n = c.vez; let g = o; if (!g) { if (fase > 0 && (n % (fase > 1 ? 4 : 3) === 0 || c.preso > 2)) g = 'rugido'; else if (fase > 1 && n % 4 === 2) g = 'salto'; else if (d < 5.6 && (c.seguidas || 0) < 2) g = 'patada'; else if (c.seguidas >= 2 || c.t > 2.6 || d > 6.5 && (c.t > 1.4 || d > 9)) g = 'investida'; } // 2,6 s: alguém atrás de um pilar não o deixa parado
     
      if (g) novo(g, { alvo: [j.p[0], j.p[2]], corre: 0, andou: 0, bateu: false, preso: 0, soltos: 0, caiu: false, seguidas: g === 'patada' ? (c.seguidas || 0) + 1 : 0 }); else c.vez--;
    }
  } else if (c.estado === 'patada') { // ergue uma pata, bate, e emenda a outra. Da segunda fase em diante são três
    const n = fase > 0 ? 3 : 2, T = .72 / v, B_ = .3, i = Math.floor(c.t / (T + B_)), q = c.t % (T + B_), l = i % 2 ? 'patE' : 'patD'; if (i >= n) { pose({ tonto: .35 }); c.aberto = true; if (c.t > n * (T + B_) + 1.1) novo('anda'); } else { pose({ ergue: q < T ? .45 : .1, [l]: q < T ? -1 : 1 }); if (q < T * .7) gira(mira, 3 * v); if (q < dt * 1.5) { c.pegou = false; Som.sopro(200, 420, .5, .3 * k); } if (q >= T && q - dt < T) { CH_som.risca(1.6 * k); Som.sopro(300, 1500, .25, .5 * k); CH_treme(.35, m.p); } if (q >= T && q < T + .16) { acerta(CH_DANO_U.patada, 'levou uma patada do Urso-coruja', 5.6, 1.1); anda = 5; } }
  } else if (c.estado === 'investida') {
    const T = 1.2 / v; if (c.t < T) { pose({ baixa: 1 }); if (c.t < T * .72) gira(mira, 4); if (passou(.15) || passou(.5) || passou(.85)) { CH_som.risca(k); for (let i = 0; i < 6; i++) part(m.p[0] + frente_[0] * 2.4 + sorte(-1, 1), m.p[1] + .1, m.p[2] + frente_[1] * 2.4 + sorte(-1, 1), [.9, .95, 1], { v: [-frente_[0] * 3, sorte(1, 3), -frente_[1] * 3], vida: .7, tam: .14 }); } if (passou(T * .8)) CH_som.pio(.55 * k); }
    else { pose({ corre: 1, boca: .5 }); anda = 13 * v; solta = true; CH_treme(.35, m.p); if (Math.random() < dt * 24) part(m.p[0] + sorte(-1.2, 1.2), m.p[1] + .2, m.p[2] + sorte(-1.2, 1.2), [.92, .96, 1], { v: [sorte(-1, 1), sorte(1, 3), sorte(-1, 1)], vida: .7, tam: .2 }); if ((c.corre += dt) > .3) { c.corre = 0; CH_som.passo(k); }
      if (d < (Math.abs(voltas(mira - m.yaw)) < .5 ? 4.8 : 3) && Math.abs(voltas(mira - m.yaw)) < 1.4) { acerta(CH_DANO_U.investida, 'foi atropelado pelo Urso-coruja', 4.8, 1.4); c.freia = Math.min(c.freia ?? 9, .35); } if (c.freia !== undefined && (c.freia -= dt) <= 0) { c.freia = undefined; novo('anda'); }
      if (c.bateu) { c.freia = undefined; novo('tonto', { dura: 3.6 - fase * .3 }); CH_som.baque(k); CH_treme(1.4, m.p); for (let i = 0; i < 3 + fase; i++) { const a = sorte(6.28), r = sorte(1.5, 5); CH_soltaGelo(m.p[0] + Math.cos(a) * r, m.p[2] + Math.sin(a) * r, m.p[1] + 13, .8); } CH_penas(m.p[0], m.p[1] + 2.5, m.p[2], 14, 4); } else if (c.t > T + 3.2) novo('anda'); }
  } else if (c.estado === 'tonto') { pose({ tonto: 1 }); c.aberto = true; if (Math.random() < dt * 7) { const a = c.t * 5 + sorte(6.28); part(m.p[0] + frente_[0] * 2.8 + Math.cos(a) * .8, m.p[1] + 4.2, m.p[2] + frente_[1] * 2.8 + Math.sin(a) * .8, [2.4, 1.7, .4], { v: [0, .2, 0], g: 0, vida: .6, tam: .1, brilho: 1 }); } if ((c.arfa = (c.arfa || 0) - dt) <= 0) { c.arfa = 1; CH_som.arfa(k); } if (c.t > c.dura) novo('anda'); }
  else if (c.estado === 'rugido') { // respira fundo, ruge e o teto responde: as sombras aparecem antes do gelo
    const T = .95 / v, R_ = 1.9, n = [8, 9, 13][fase]; gira(mira, 1.5); if (c.t < T) pose({ ergue: 1 }); else if (c.t < T + R_) { pose({ ergue: 1, leque: 1, boca: 1 }); CH_treme(.7, m.p); if (passou(T)) { CH_som.pio(1.1 * k); CH_penas(m.p[0], m.p[1] + 4, m.p[2], 16, 4); } if (d < 8 && !c.fatal) { j.v[0] += dx / d * dt * 16; j.v[2] += dz / d * dt * 16; }
      while (c.soltos < n && c.t > T + .2 + c.soltos * (R_ - .4) / n) { const i = c.soltos++; if (i % 3 === 0) CH_soltaGelo(j.p[0] + j.v[0] * .4, j.p[2] + j.v[2] * .4, m.p[1] + 13); else { const a = sorte(6.28), r = sorte(2, 9); CH_soltaGelo(j.p[0] + Math.cos(a) * r, j.p[2] + Math.sin(a) * r, m.p[1] + 13); } } } else novo('tonto', { dura: 2.9 - fase * .2 });
  } else if (c.estado === 'salto') { // o círculo no chão diz onde ele cai; a onda depois se pula
    const T = .85 / v, V = .9, A = c.alvo; if (c.t < T) { pose({ baixa: 1 }); gira(Math.atan2(-(A[0] - m.p[0]), -(A[1] - m.p[2])), 5); if (c.t < T * .6) c.alvo = [j.p[0], j.p[2]]; if (c.t + dt >= T) { c.de = [...m.p]; const r = Math.hypot(A[0] - m.p[0], A[1] - m.p[2]); for (let q = 1; q > 0; q -= .1) { const x = m.p[0] + (A[0] - m.p[0]) * q, z = m.p[2] + (A[1] - m.p[2]) * q; if (CH_cabe([x, m.p[1] + .5, z], m.l, m.h)) { c.alvo = [x, z]; break; } if (q < .15 || r < 1) c.alvo = [m.p[0], m.p[2]]; } CH_som.pio(.6 * k); } }
    else if (c.t < T + V) { const u = (c.t - T) / V, P = c.alvo; pose({ ergue: .7, leque: 1, boca: .4 }); const p = [c.de[0] + (P[0] - c.de[0]) * u, c.de[1] + Math.sin(u * Math.PI) * 4.6, c.de[2] + (P[1] - c.de[2]) * u]; if (CH_cabe(p, m.l, m.h)) m.p = p; else if (CH_cabe([m.p[0], p[1], m.p[2]], m.l, m.h)) m.p[1] = p[1]; // pilar ou teto no caminho: fica onde coube, e cai dali
      m.v = [0, 0, 0]; c.voa = true; }
    else if (!c.caiu) { c.caiu = true; c.voa = false; c.onda = { t: 0, x: m.p[0], z: m.p[2], y: m.p[1], pegou: false }; CH_som.baque(1.2 * k); CH_treme(1.5, m.p); if (d < 3.4 && Math.abs(j.p[1] - m.p[1]) < 3) { c.pegou = false; acerta(CH_DANO_U.salto, 'foi esmagado pelo Urso-coruja', 3.4, 7); c.onda.pegou = true; } CH_penas(m.p[0], m.p[1] + 1, m.p[2], 14, 4); }
    else { pose({ baixa: .6, tonto: .4 }); c.aberto = true; if (c.t > T + V + 2.4) novo('anda'); }
  } else if (c.estado === 'volta') { const n = T_ ? CH_ninho(T_) : c.centro, q = Math.hypot(n[0] - m.p[0], n[2] - m.p[2]); pose(q < 2.5 ? { dorme: 1 } : {}); gira(q < 2.5 && T_ ? Math.atan2(-T_.dx, -T_.dz) : Math.atan2(-(n[0] - m.p[0]), -(n[2] - m.p[2])), 3); anda = q > 1.2 ? 5 : 0; if (!fora && c.t > 1) novo('anda', { fora: 0 }); else if (q < 2.5 && c.t > 2.5 || c.t > 12) return CH_some(m); }
  else if (c.estado === 'morre') { // ergue-se num último pio, tomba de lado e se desfaz em penas e neve
    pose(c.t < 1.1 ? { ergue: 1, boca: 1, leque: .6 } : { cai: 1 }); if (passou(1.75)) { CH_som.baque(1); CH_treme(1.4); for (let i = 0; i < 26; i++) part(m.p[0] + sorte(-2.4, 2.4), m.p[1] + .2, m.p[2] + sorte(-2.4, 2.4), [.92, .96, 1], { v: [sorte(-3, 3), sorte(1, 3.5), sorte(-3, 3)], vida: 1.2, tam: .24 }); } if (c.t > 2.8 && Math.random() < dt * 40) CH_penas(m.p[0] + sorte(-1.5, 1.5), m.p[1] + 1, m.p[2] + sorte(-1.5, 1.5), 3, 2.4);
    if (c.t > 5) { const p = [...m.p]; CH_penas(p[0], p[1] + 1.2, p[2], 60, 4); CH_some(m); CH_paga('urso', p, 5); recado('O Urso-coruja virou neve e penas. O ninho fica vazio por cinco dias'); salvar(); return; }
  }
  if (c.onda) { const o = c.onda; o.t += dt; const r = 1.5 + o.t * 9.5; if (!o.pegou && j.chao && Math.abs(j.p[1] - o.y) < 1.2 && Math.abs(Math.hypot(j.p[0] - o.x, j.p[2] - o.z) - r) < .7) { o.pegou = true; ferir(CH_DANO_U.onda, 'foi derrubado pela onda do Urso-coruja', dx / d * 6, dz / d * 6); } if (Math.random() < dt * 60) { const a = sorte(6.28); part(o.x + Math.cos(a) * r, o.y + .15, o.z + Math.sin(a) * r, [.92, .97, 1], { v: [Math.cos(a) * 2, sorte(1.5, 3), Math.sin(a) * 2], vida: .5, tam: .2 }); } if (r > 9 || c.estado !== 'salto') c.onda = null; }
  // Física: anda, sobe meio bloco e cai. Bloco cheio barra: é o que para a investida.
  if (!c.voa) {
    const q = Math.min(1, dt * (solta ? 9 : 6)); m.v[0] += (frente_[0] * anda - m.v[0]) * q; m.v[2] += (frente_[1] * anda - m.v[2]) * q; m.v[1] = Math.max(-30, m.v[1] - 26 * dt); const p0 = [...m.p]; let bate = false;
    for (const a of [0, 2]) { const g = m.p[a]; if (eixo(m, a, m.v[a] * dt) && !(m.chao && degrau(m, a, g, m.v[a] * dt))) bate = true; } m.chao = false; if (eixo(m, 1, m.v[1] * dt)) { if (m.v[1] < 0) m.chao = true; m.v[1] = 0; }
    if (T_ && CH_FR.naToca(T_, m.p[0] - .5, m.p[2] - .5).u > T_.d - 7) { m.p[0] = p0[0]; m.p[2] = p0[2]; bate = true; } // entala antes da boca: ele nunca sai da caverna
    c.vel = Math.hypot(m.p[0] - p0[0], m.p[2] - p0[2]) / Math.max(dt, 1e-4); c.andou = (c.andou || 0) + c.vel * dt; if (solta && bate && c.andou > 1 && c.vel < 13 * v * .55) c.bateu = true; m.anda = c.vel; if (anda && !solta && Math.floor(c.andou / 2.1) !== Math.floor((c.andou - c.vel * dt) / 2.1)) CH_som.passo(.5 * k);
    if (T_ && m.p[1] > T_.y + 5) m.p = CH_ninho(T_); // nunca deveria: rede de segurança, para ele não acabar fora do salão
  } else { m.anda = 0; m.chao = false; }
  m.dor = Math.max(0, m.dor); m.alvoYaw = m.yaw;
}
// Ele empurra quem encosta: ninguém atravessa nem fica preso dentro do corpo.
function CH_ursoToca(m) {
  const j = J.j, c = m.ch; if (J.estado === 'morto' || c.voa || c.estado === 'morre' || j.p[1] > m.p[1] + 3.6 || j.p[1] + j.h < m.p[1]) return;
  for (const [o, R_] of c.pose.ergue ? [[.2, 2]] : [[3.1, 1.3], [1.6, 1.75], [-.7, 1.9]]) { // cabeça, peito e ancas; em pé, um círculo só
    const dx = j.p[0] - m.p[0] + Math.sin(m.yaw) * o, dz = j.p[2] - m.p[2] + Math.cos(m.yaw) * o, d = Math.hypot(dx, dz); if (d >= R_) continue; const f = Math.min(.4, R_ - d), nx = d > .05 ? dx / d : 1, nz = d > .05 ? dz / d : 0; eixo(j, 0, nx * f); eixo(j, 2, nz * f);
  }
}
/* ---------- desenho ---------- */
// As penas devolvem mais luz que a pedra em volta: há um mínimo, e o chefe se lê em qualquer canto do salão.
const CH_luzUrso = (x, y, z) => { const l = luzEm([x, y, z]); return [l[0], Math.max(l[1], 7), Math.max(l[2], 11)]; };
function CH_desenhaUrso(m, t) {
  monta(mA, ...m.p, 0, m.yaw, 0, 1, 1, 1); CH_modelo('urso'); CH.pinta = true; desenharModelo(m, mA, t, 1 / 60, CH_luzUrso(m.p[0], m.p[1] + 3, m.p[2]), m.dor > 0 && [.6, .1, .1, .05]); CH.pinta = false;
  const c = m.ch, v = CH_VEL_U[c.fase]; if (c.estado === 'salto' && c.t < .85 / v + .9) CH_mancha(c.alvo[0], c.alvo[1], 3.3, trava(c.t / (.85 / v + .5)), c.voa ? c.de[1] : m.p[1]); // no ar, vale o piso de onde ele saltou
  if (c.estado === 'investida' && c.t < 1.2 / v) { const p = c.t / (1.2 / v); for (let f = 2.5; f < 2.5 + 13 * p; f += 1) CH_mancha(m.p[0] - Math.sin(m.yaw) * f, m.p[2] - Math.cos(m.yaw) * f, 1.1, .55 + p * .3, m.p[1]); }
  if (c.onda) { const r = 1.5 + c.onda.t * 9.5; for (let i = 0; i < 30; i++) { const a = i * VOLTA / 30; monta(mA, c.onda.x + Math.cos(a) * r, c.onda.y + .02, c.onda.z + Math.sin(a) * r, 0, a, 0, 1.5, .9 * (1 - r / 11), 1.5); porParte(CH_modelo('ch_neve').partes.neve, mA, luzEm([c.onda.x + Math.cos(a) * r, c.onda.y + .8, c.onda.z + Math.sin(a) * r])); } }
}
const CH_NOITE = [.07, .1, .17];
// Mancha escura no chão do salão, na altura de quem luta: sombra do que vai cair ali.
function CH_mancha(x, z, r, p, y0) {
  const X = Math.floor(x), Z = Math.floor(z), R_ = Math.ceil(r); for (let a = -R_; a <= R_; a++) for (let b = -R_; b <= R_; b++) { const d = Math.hypot(X + a + .5 - x, Z + b + .5 - z), k = trava(p * 1.5 + .2 - d / r * .5); if (d > r + .2 || k < .08) continue; let y = Math.floor(y0 + 1.5), n = 0; while (n++ < 5 && !SOLIDO[J.m.get(X + a, y - 1, Z + b)]) y--; if (SOLIDO[J.m.get(X + a, y, Z + b)]) continue; monta(mA, X + a + .5, y + .012, Z + b + .5, 0, 0, 0, 1, .05, 1); R.peca(mA, CH_NOITE.map(q => mistura(.8, q, k)), luzEm([X + a, y, Z + b]), { lado: Nucleo.T.neve, redondo: 0 }); }
}
ESCULPIDOS.ch_neve = { malhas: () => ({ gelo: haste([[0, .9, 0, .5, .5], [0, .5, 0, .62, .6], [.03, -.2, 0, .4, .38], [0, -1.3, 0, 0, 0]], (i, k) => k % 2 ? CH_CRISTAL : GELO_ESC, HEX6, [0, 0, 1]), neve: CH_seixo([[-.12, .56, 0], [.1, .5, .2], [.42, .34, .1], [.72, .17, .4], [.86, .05, .2]], 7, 957).map(t => ({ ...t, m: CH_NEVE })) }), pose() {}, ritmo: () => 1, max: 60, juntas: { gelo: 'gelo', neve: 'neve' } };
// Ninho: três voltas de galhos cruzados, com penugem presa no meio. Só desenho: não gasta número de bloco nem barra ninguém.
const CH_GALHO = [materia('#7a4632', 'casca_mar', { varia: .25 }), materia('#b87852', 'casca_mar', { varia: .2 })];
ESCULPIDOS.ch_ninho = { malhas: () => ({ ninho: Array.from({ length: 54 }, (_, i) => { const n = i % 3, a = i * 2.399, r = 2.5 + n * .42, q = .5 + acaso(961, i, 1) * .25, y = .12 + n * .13 + acaso(961, i, 2) * .1, p = (k, dy, w) => [Math.cos(a + k * q) * (r + k * .2), y + dy, Math.sin(a + k * q) * (r + k * .2), w, w]; return i % 9 === 4 ? haste([[...p(0, -.05, .3)], [...p(.25, .14, .26)], [...p(.5, .2, 0)]], CH_NEVE, HEX6, [0, 1, 0]) : haste([p(-1, acaso(961, i, 3) * .3, .08), p(0, .06, .22), p(1, acaso(961, i, 4) * .4, .06)], CH_GALHO[i % 2], HEX6, [0, 1, 0]); }).flat() }), pose() {}, ritmo: () => 1, max: 4, juntas: { ninho: 'ninho' } };
function CH_desenhaToca(t) {
  for (const q of CH.gelo) { CH_mancha(q.x, q.z, 1.25, trava(q.t / q.espera), q.y); const y = q.t < q.espera ? q.teto + (q.t > q.espera - .5 ? Math.sin(t * 60) * .03 : 0) : q.teto - 15 * q.cai ** 2; monta(mA, q.x, y + .2, q.z, 0, q.g, 0, 1, 1, 1); porParte(CH_modelo('ch_neve').partes.gelo, mA, luzEm([q.x, Math.min(y, q.teto), q.z])); }
  const v = CH.vigia; if (!v.toca || Math.hypot(v.toca.x - R.cam.position.x, v.toca.z - R.cam.position.z) > 60) return; const n = CH_ninho(v.toca); monta(mA, ...n, 0, 0, 0, 1, 1, 1); porParte(CH_modelo('ch_ninho').partes.ninho, mA, luzEm([n[0], n[1] + 1.2, n[2]])); if (!v.dorme) return; CH_SONO.p = [n[0], n[1] + .15, n[2]]; monta(mA, ...CH_SONO.p, 0, Math.atan2(-v.toca.dx, -v.toca.dz), 0, 1, 1, 1); CH_modelo('urso'); desenharModelo(CH_SONO, mA, t, 1 / 60, CH_luzUrso(n[0] + v.toca.dx * 2, n[1] + 3, n[2] + v.toca.dz * 2));
}
