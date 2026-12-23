/* ====================== SANDWORM: A LUTA ====================== */
// Debaixo da areia ele é só um rastro que anda (toca). Cada golpe é avisado, sai da areia por um lugar livre, cansa e abre as lajes.
// Fases pela vida: arcos; engolida; jorro; e o final, com dois arcos emendados e a areia do clima no máximo.
const CH_FASES = [1, .75, .5, .25], CH_VEL = [1, 1.08, 1.16, 1.34], CH_ORDEM = [['arco'], ['engolida', 'arco'], ['jorro', 'engolida', 'arco'], ['duplo', 'jorro', 'duplo', 'engolida']], CH_ARENA = 46;
const CH_faseDe = m => CH_FASES.reduce((f, v, i) => m.vida <= m.d.vida * v ? i : f, 0);
const CH_DANO = { corpo: 5, boca: 6, engole: 8, areia: 3 };

// Começa a luta em volta de centro. A cabeça é o mob; os outros aros entram e saem de J.mobs com ela.
function CH_acordaVerme(centro, vida) {
  if (CH_outro()) return null; const m = criarMob('sandworm', [centro[0], centro[1] - 6, centro[2]]); if (vida) m.vida = vida; CH_montaVerme(m, centro); return m;
}
function CH_montaVerme(m, centro) {
  const j = J.j, a = sorte(6.28); CH.m = m; CH.solo.clear(); m.l = m.h = 0; m.p = [centro[0], centro[1] - 6, centro[2]]; m.yaw = m.alvoYaw = 0; m.v = [0, 0, 0];
  const c = CH_chefe(m, { estado: 'chega', t: 0, centro: [...centro], toca: [j.p[0] + Math.cos(a) * 30, j.p[2] + Math.sin(a) * 30], vel: [0, 0], corpo: CH_novoCorpo(), dor: Array(CH_NA).fill(0), golpe: null, vez: 0, fila: [], fase: 0, sem: 0, longe: 0, pegou: false, gira: Math.random() < .5 ? 1 : -1, passo: 0, busca: null, fatal: false, aberto: false, ferir: (d, i) => CH_fereVerme(m, d, i) });
  c.partes = Array.from({ length: CH_NA - 1 }, (_, i) => CH_pedaco(m, i + 1)); J.mobs.push(...c.partes); return m;
}
function CH_fereVerme(m, d, i) {
  const c = m.ch, q = c.corpo.a[i], fora = c.fatal || !['golpe', 'aviso', 'ronda'].includes(c.estado); if (fora) { if (d > 0 && c.estado !== 'morre') CH_som.pedra(); return; }
  if (d > 0) { d *= c.aberto ? 1.25 : .5; m.vida -= d; m.dor = 0; c.dor[i] = .22; c.aberto ? CH_som.carne() : CH_som.pedra(); if (c.aberto) Som.tom(90, 48, .3, .3, 'sawtooth'); CH_jorra(q.x, q.y + .6, q.z, c.aberto ? 9 : 4, { forca: 4, abre: .9, tam: .2, chao: CH_chao(q.x, q.z) }); }
  if (m.vida <= 0) { m.vida = CH_QUASE; c.fatal = true; }
}

/* ---------- escolha do golpe ---------- */
// Onde ele mira: a areia sob o alvo ou, se o alvo subiu numa obra ou saiu da areia, a mais próxima até 8 blocos.
function CH_mira(p) {
  if (CH_livre(p[0], p[2], 2)) return [p[0], p[2]]; for (let r = 2; r <= 8; r += 1.5) for (let i = 0; i < 12; i++) { const a = i * VOLTA / 12 + r, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r; if (CH_livre(x, z, 2)) return [x, z]; } return null;
}
// Tenta um giro por vez e devolve o golpe pronto, ou null. Nenhum buraco se abre a menos de 3 blocos de uma obra.
function CH_tenta(tipo, alvo, yaw, v, pausa) {
  const dx = -Math.sin(yaw), dz = -Math.cos(yaw);
  if (tipo === 'arco') { const o = { x: alvo[0] - dx * CH_ARCO_L, z: alvo[1] - dz * CH_ARCO_L, yaw }; return CH_livre(o.x, o.z, 3.2) && CH_livre(o.x + dx * 24, o.z + dz * 24, 2.6) && CH_faixa(o, -2, 26) ? CH_arco(o, CH_chao, v, pausa) : null; }
  if (tipo === 'engolida') { const o = { x: alvo[0], z: alvo[1], yaw }; return CH_livre(o.x, o.z, 3.2) && CH_faixa(o, 0, 10) ? CH_engolida(o, CH_chao, v, pausa) : null; }
  const d = tipo === 'entrada' ? 11 : 13, // o jorro tomba na frente do alvo, não em cima
     o = { x: alvo[0] - dx * d, z: alvo[1] - dz * d, yaw }; return CH_livre(o.x, o.z, 3.2) && CH_faixa(o, 0, tipo === 'entrada' ? 3 : 11) ? CH_jorro(o, CH_chao, v, pausa, v > 1.3 ? 4 : 3, tipo === 'entrada') : null;
}
// Procura aos poucos, três giros por quadro, e fica com a saída mais perto de onde o rastro está.
function CH_procura(c, tipo, alvo, v, pausa, dt) {
  const b = c.busca ??= { t: 0, g: null, d: 1e9 }; b.t += dt;
  for (let i = 0; i < 3; i++) { const g = CH_tenta(tipo, alvo, sorte(6.28), v, pausa), d = g ? Math.hypot(g.o.x - c.toca[0], g.o.z - c.toca[1]) : 1e9; if (d < b.d) { b.d = d; b.g = g; } }
  return b.g;
}
const CH_AVISO = { arco: 1.5, engolida: 1.7, jorro: 1, entrada: .6 };

/* ---------- a cada quadro ---------- */
function CH_anda(c, x, z, vel, dt) { // o rastro persegue um ponto e levanta a areia por onde passa
  const dx = x - c.toca[0], dz = z - c.toca[1], d = Math.hypot(dx, dz) || 1, k = Math.min(1, dt * 5), alvo = Math.min(vel, d * 4); c.vel[0] += (dx / d * alvo - c.vel[0]) * k; c.vel[1] += (dz / d * alvo - c.vel[1]) * k; c.toca[0] += c.vel[0] * dt; c.toca[1] += c.vel[1] * dt;
  const v = Math.hypot(...c.vel); c.passo += v * dt; const [X, Z] = c.toca, s = CH_solo(X, Z);
  if (s.ok && c.passo > .62) { c.passo = 0; for (let i = 0; i < 2; i++) CH_monte(X + sorte(-.8, .8), Z + sorte(-.8, .8), sorte(.8, 1.35), sorte(.7, 1.35) * Math.min(1, .35 + v / 9), .15, .1, 1.2); CH_jorra(X, s.y + .3, Z, 2, { forca: 3.4, abre: .9, tam: .26, chao: s.y }); if (Math.random() < .3) CH_nuvem(X, s.y + .2, Z, 1, { tam: 1 }); }
  return d;
}
function CH_vermePensa(m, dt) {
  const c = m.ch, j = J.j, fase = CH_faseDe(m), v = CH_VEL[fase], chefeP = [c.toca[0], j.p[1], c.toca[1]]; c.t += dt; c.fase = fase; c.aberto = false; c.dor = c.dor.map(d => Math.max(0, d - dt));
  const vento = tempoEm(j.p[0], j.p[2]) === 'areia' ? J.clima.i * (J.clima.n || 1) / 3 : 0, // força da tempestade, de 0 a 1
    alvo = CH_mira(j.p), fundo = j.p[1] - CH_chao(j.p[0], j.p[2]), longe = Math.hypot(j.p[0] - c.centro[0], j.p[2] - c.centro[2]) > CH_ARENA;
  // A luta anda com os golpes: o centro da arena vai atrás do jogador a 1,5 bloco por segundo. Quem corre para longe ainda sai dela.
  { const dx = j.p[0] - c.centro[0], dz = j.p[2] - c.centro[2], d = Math.hypot(dx, dz) || 1, q = Math.min(d, dt * 1.5); c.centro[0] += dx / d * q; c.centro[2] += dz / d * q; }
  // Fugir, morrer ou sumir da areia encerra a luta sem castigo: ele volta para o fundo, e o sino toca de novo quando o jogador quiser.
  c.longe = longe ? c.longe + dt : 0; c.sem = alvo && fundo > -7 ? 0 : c.sem + dt; // quem cai numa gruta tem 14 s para subir
  if (c.estado !== 'foge' && c.estado !== 'morre' && (J.estado === 'morto' || c.longe > 3 || c.sem > 14)) { if (c.fatal) return CH_vermePaga(m, alvo); if (c.estado !== 'golpe' || c.t > c.golpe.marcos.fim - .2) { c.estado = 'foge'; c.t = 0; if (J.estado !== 'morto') recado('O Sandworm voltou para o fundo'); return; } }
  const novo = (e, extra) => { c.estado = e; c.t = 0; c.busca = null; Object.assign(c, extra); };
  const mira = c.golpe && { arco: 1, engolida: 1 }[c.golpe.tipo];

  if (c.estado === 'chega') { // primeiro o tremor e o rastro, de longe; só depois ele se mostra, e nunca debaixo do jogador
    const d = CH_anda(c, j.p[0], j.p[2], c.t < 1.2 ? 4 : 11, dt), p = trava(1 - (d - 10) / 22); CH_som.ronco(dt, .25 + p * .75); CH_treme(.25 + p * .6);
    if (c.t > 2.4 && d < 14 || c.t > 7) { const g = alvo && CH_procura(c, 'entrada', alvo, 1, 0, dt); if (g && c.busca.t > .25) novo('aviso', { golpe: g, pegou: true }); else if (c.busca?.t > 2) novo('ronda'); }
  } else if (c.estado === 'ronda') { // dá a volta no jogador enquanto escolhe
    const a = Math.atan2(c.toca[1] - j.p[2], c.toca[0] - j.p[0]) + c.gira * .55; CH_anda(c, j.p[0] + Math.cos(a) * 12, j.p[2] + Math.sin(a) * 12, 9.5 * v, dt); CH_som.ronco(dt, .4 * CH_alto(chefeP)); CH_treme(.28, chefeP);
    const espera = c.fatal ? 0 : c.fila.length ? .1 : 2.1 / v; if (!c.fila.length) { const o = CH_ORDEM[fase], k = o[c.vez % o.length]; c.fila = k === 'duplo' ? ['arco!', 'arco'] : [k]; }
    if (c.t > espera - .5 && alvo) {
      const emenda = c.fila[0].endsWith('!'), k = c.fila[0].replace('!', ''), g = CH_procura(c, k, alvo, v, emenda ? .12 : fase === 3 ? 4.6 : 3.7 - fase * .15, dt);
      if (g && c.busca.t > .35 && c.t > espera) { c.fila.shift(); if (!c.fila.length) c.vez++; novo('aviso', { golpe: g, pegou: false, emenda }); }
      else if (c.busca.t > 3) { c.fila = [['arco', 'engolida', 'jorro'][Math.random() * 3 | 0]]; c.busca = null; } // sem lugar para este: tenta outro
    }
    if (c.fatal && c.t > 8) return CH_vermePaga(m, alvo);
  } else if (c.estado === 'aviso') { // vai até a saída. O alvo ainda é seguido no começo, e trava no fim, para dar tempo de sair da frente
    const g = c.golpe, T = CH_AVISO[g.tipo] / Math.sqrt(v) * (1 + vento * .25), falta = T - c.t, d = CH_anda(c, g.o.x, g.o.z, 17, dt); CH_som.ronco(dt, .6 + .4 * c.t / T); CH_treme(.3 + .4 * c.t / T, chefeP);
    if (mira && falta > .75 && alvo && (c.re = (c.re || 0) - dt) <= 0) { c.re = .15; const n = CH_tenta(g.tipo, alvo, g.o.yaw, v, g.marcos.fecha - g.marcos.aberto); if (n) c.golpe = n; }
    if (falta <= 0 && (d < 3 || falta < -1)) { // a obra pode ter crescido desde a escolha: confere de novo antes de abrir a areia
      if (!CH_livre(g.o.x, g.o.z, 3.2)) return novo('ronda'); novo('golpe', { antes: 0, atirou: 0 }); CH_derruba(g.o, g.tipo === 'arco' ? 27 : 12); const y = CH_chao(g.o.x, g.o.z); CH_jorra(g.o.x, y, g.o.z, 70, { forca: 9, abre: 1.8, tam: .5, chao: y }); CH_nuvem(g.o.x, y, g.o.z, 16, { r: 2, tam: 2 }); CH_som.areia(CH_alto([g.o.x, y, g.o.z])); CH_treme(1, [g.o.x, y, g.o.z]); if (g.tipo !== 'jorro') CH_som.urro(.5 * CH_alto([g.o.x, y, g.o.z])); }
  } else if (c.estado === 'golpe') {
    const g = c.golpe, M_ = g.marcos, antes = c.antes, passou = k => antes < k && c.t >= k; c.antes = c.t; const e = g.em(c.t, c.corpo); c.aberto = e.aberto && !c.emenda; c.bate = e.bate; const q = c.corpo.a[0];
    for (const [f, t0, t1] of g.buracos) if (passou(t0) || t0 === 0 && antes === 0) CH_borda(g.o.x - Math.sin(g.o.yaw) * f, g.o.z - Math.cos(g.o.yaw) * f, 2.1, t1 - t0);
    // Areia que cai e espirra enquanto o corpo corre pelo buraco.
    const v0 = c.ant ? Math.hypot(q.x - c.ant[0], q.y - c.ant[1], q.z - c.ant[2]) / Math.max(dt, 1e-3) : 0; c.ant = [q.x, q.y, q.z];
    if (v0 > 3 && v0 < 90) for (const [f, t0, t1] of g.buracos) if (c.t >= t0 && c.t < t1 && Math.random() < dt * 34) { const x = g.o.x - Math.sin(g.o.yaw) * f, z = g.o.z - Math.cos(g.o.yaw) * f, y = CH_chao(x, z); CH_jorra(x, y, z, 3, { forca: 5, abre: 1.9, tam: .36, chao: y }); if (Math.random() < .25) CH_nuvem(x, y, z, 1, { r: 2 }); }
    if (v0 > 3 && Math.random() < dt * 40) { const s = pega(c.corpo.a), y = CH_chao(s.x, s.z); if (s.y > y) CH_jorra(s.x, s.y, s.z, 1, { forca: 1.5, abre: 1.2, tam: .28, chao: y }); } // escorre do lombo
    if (g.tipo === 'entrada') { if (passou(1.25 / 1)) { CH_som.urro(1); CH_treme(1.2); } }
    else {
      if (passou(M_.cai)) { const y = CH_chao(q.x, q.z); CH_som.baque(CH_alto([q.x, y, q.z])); CH_treme(1.3, [q.x, y, q.z]); for (let i = 0; i < 7; i++) { const s = c.corpo.a[i], Y = CH_chao(s.x, s.z); if (s.y < Y + 4) { CH_jorra(s.x, Y, s.z, 9, { forca: 5.5, abre: 1.7, tam: .4, chao: Y }); CH_nuvem(s.x, Y, s.z, 3, { r: 2, tam: 1.8 }); } } }
      if (c.aberto && (c.arfa = (c.arfa || 0) - dt) <= 0) { c.arfa = 1.2; CH_som.arfa(CH_alto([q.x, q.y, q.z])); }
      if (passou(M_.fecha) && !c.emenda) { CH_som.areia(.7 * CH_alto([q.x, q.y, q.z])); CH_treme(.6, [q.x, q.y, q.z]); }
      for (const s of g.tiros || []) if (passou(s)) CH_cospe(c, q, j, fase);
      if (c.fatal && e.aberto) { novo('morre', { fixo: antes }); CH_som.urro(1); CH.deve = { t: m.t, p: [q.x, CH_chao(q.x, q.z), q.z] }; recado('O Sandworm tombou'); return; }
    }
    if (c.t >= M_.fim) { c.toca = [q.x, q.z]; c.vel = [0, 0]; c.ant = null; novo('ronda', { golpe: null }); }
  } else if (c.estado === 'morre') {
    const g = c.golpe, s = CH_morrer(c.t), q = c.corpo.a; g.em(c.fixo, c.corpo, s.ergue, s.agita); CH_desfaz(c.corpo, c.t); CH_treme(s.agita, [q[0].x, q[0].y, q[0].z]);
    if (c.antesM === undefined) c.antesM = 0; const passou = k => c.antesM < k && c.t >= k; if (passou(CH_MORTE.tomba)) { CH_som.baque(1); CH_treme(1.2); for (let i = 0; i < 6; i++) CH_nuvem(q[i].x, CH_chao(q[i].x, q[i].z), q[i].z, 3, { r: 2, tam: 1.8 }); }
    for (let i = 0; i < CH_NA; i++) if (passou(CH_desfezEm(i) + .08)) { const y = CH_chao(q[i].x, q[i].z); if (q[i].y > y - 1.6) { CH_jorra(q[i].x, Math.max(y, q[i].y), q[i].z, 26, { forca: 4, abre: 1.4, tam: .5, chao: y }); CH_nuvem(q[i].x, y + .5, q[i].z, 4, { r: 1.4, tam: 1.9 }); CH_monte(q[i].x, q[i].z, 1.5, .8, 2.5, .2, 4); Som.chiado(700, .4, .3, .7); } }
    c.antesM = c.t; if (c.t >= CH_desfezEm(0) + .3) return CH_vermePaga(m);
  } else if (c.estado === 'foge') { const a = Math.atan2(c.toca[1] - j.p[2], c.toca[0] - j.p[0]); CH_anda(c, j.p[0] + Math.cos(a) * 60, j.p[2] + Math.sin(a) * 60, 12, dt); CH_som.ronco(dt, .5 * CH_alto(chefeP)); if (c.t > 3) return CH_some(m); }

  if (c.estado !== 'golpe' && c.estado !== 'morre') for (const q of c.corpo.a) q.y = -60; // enterrado
  CH_vermeCaixas(m);
}
function CH_vermePaga(m, alvo) { const p = CH.deve?.p || (alvo ? [alvo[0], CH_chao(...alvo), alvo[1]] : [...J.j.p]); CH_some(m); CH_paga('sandworm', p, 5); recado('O Sandworm virou areia. O sino só canta de novo daqui a cinco dias'); salvar(); }
// Leva as caixas para onde o corpo está. Aro enterrado não tem caixa: não recebe golpe nem impede de pôr bloco. Fica logo abaixo do rastro, porque o motor tira do mundo quem passa de 78 blocos.
function CH_vermeCaixas(m) {
  const c = m.ch, fundo = CH_chao(...c.toca) - 5; c.corpo.a.forEach((q, i) => { const o = i ? c.partes[i - 1] : m, R_ = CH_RAIO * q.e, y = CH_chao(q.x, q.z); q.fora = q.y > y - R_ * .7 && q.e > .1; o.l = q.fora ? R_ * .92 : 0; o.h = q.fora ? R_ * 1.9 : 0; o.p = q.fora ? [q.x, q.y - R_ * .95, q.z] : [c.toca[0], fundo, c.toca[1]]; if (!i) { o.yaw = q.yaw; o.v = [0, 0, 0]; } });
}
/* ---------- contato: cada aro empurra, e machuca se estiver no meio do golpe ---------- */
function CH_vermeToca(m) {
  const c = m.ch, j = J.j; if (c.estado !== 'golpe' && c.estado !== 'morre' || J.estado === 'morto' || j.barco != null) return;
  c.corpo.a.forEach((q, i) => {
    if (!q.fora) return; const R_ = CH_RAIO * q.e + .3, py = trava(q.y, j.p[1], j.p[1] + j.h); let nx = j.p[0] - q.x, ny = py - q.y, nz = j.p[2] - q.z; const d = Math.hypot(nx, ny, nz); if (d >= R_) return;
    const h = Math.hypot(nx, nz); if (h < .05) { nx = Math.cos(q.yaw); nz = -Math.sin(q.yaw); } else { nx /= h; nz /= h; } ny = d > .01 ? ny / d : 0;
    if (c.estado === 'golpe' && c.bate && !c.pegou) { c.pegou = true; const eng = c.golpe.tipo === 'engolida'; ferir(eng ? CH_DANO.engole : i < 2 ? CH_DANO.boca : CH_DANO.corpo, eng ? 'foi engolido pela areia' : 'foi atropelado pelo Sandworm', nx * 9, nz * 9); }
    const f = Math.min(.5, R_ - d); if (ny > .6 && !(c.golpe.tipo === 'engolida' && c.bate)) { // dá para subir no lombo dele; na engolida, ele joga para o lado
      eixo(j, 1, f); if (j.v[1] <= 0) { j.v[1] = 0; j.chao = true; j.pico = j.p[1]; } } else { eixo(j, 0, nx * f); eixo(j, 2, nz * f); }
  });
}
/* ---------- jorro ---------- */
function CH_cospe(c, q, j, fase) { // cinco torrões, um no alvo e os outros em volta; a sombra de cada um já fica marcada no chão
  const n = fase > 2 ? 7 : 5, T = 1.15, dx = -Math.sin(q.yaw) * Math.cos(q.pit), dz = -Math.cos(q.yaw) * Math.cos(q.pit), de = [q.x + dx * 2, q.y + Math.sin(q.pit) * 2, q.z + dz * 2]; CH_som.areia(.8 * CH_alto(de)); Som.sopro(500, 160, .5, .5 * CH_alto(de)); CH_nuvem(...de, 5, { r: 1, tam: 1.5, sobe: 2 });
  for (let i = 0; i < n; i++) { const a = i * 2.4 + sorte(1), r = i ? sorte(2, 4.6) : 0, x = j.p[0] + j.v[0] * .35 + Math.cos(a) * r, z = j.p[2] + j.v[2] * .35 + Math.sin(a) * r, y = CH_chao(x, z); CH.tiros.push({ p: [...de], v: [(x - de[0]) / T, (y - de[1]) / T + 7 * T, (z - de[2]) / T], t: 0, T, x, z }); }
}
function CH_vermeTiros(dt) {
  const j = J.j; CH.tiros = CH.tiros.filter(q => {
    q.t += dt; q.v[1] -= 14 * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; const id = J.m.get(...q.p.map(Math.floor)), perto = Math.hypot(q.p[0] - j.p[0], q.p[1] - j.p[1] - .9, q.p[2] - j.p[2]);
    if (Math.random() < dt * 26) CH_jorra(...q.p, 1, { forca: 1, abre: .3, tam: .22, chao: CH_chao(q.p[0], q.p[2]) });
    if (perto > 1.25 && !(SOLIDO[id] && id !== B.espinheiro) && q.t < 3) return true;
    if (perto < 1.7) ferir(CH_DANO.areia, 'foi soterrado pelo Sandworm', q.v[0] * .4, q.v[2] * .4); const y = Math.max(q.p[1], CH_chao(q.p[0], q.p[2]) - 1); CH_jorra(q.p[0], y + .3, q.p[2], 12, { forca: 4.5, abre: .8, tam: .32, chao: y }); CH_nuvem(q.p[0], y + .3, q.p[2], 2, { r: .7, tam: 1.3 }); Som.chiado(500, .3, .35 * CH_alto(q.p)); return false;
  });
}

/* ---------- desenho ---------- */
function CH_desenhaLuta(m, t) {
  const c = m.ch, g = c.golpe; if (c.estado === 'golpe' || c.estado === 'morre') CH_desenhaVerme(c.corpo, t, q => luzEm([q.x, Math.max(q.y, CH_chao(q.x, q.z)) + 1.7, q.z]), i => c.dor[i] > 0, i => !c.corpo.a[i].fora && c.corpo.a[i].y < CH_chao(c.corpo.a[i].x, c.corpo.a[i].z) - 2.4);
  if (g?.perigo) { const [f, r] = g.perigo, p = c.estado === 'aviso' ? trava(c.t / CH_AVISO[g.tipo]) : c.estado === 'golpe' && c.t < g.marcos.cai * .9 && g.tipo === 'arco' ? 1 : -1; if (p >= 0) CH_circulo(g.o.x - Math.sin(g.o.yaw) * f, g.o.z - Math.cos(g.o.yaw) * f, r, p, t); }
  for (const q of CH.tiros) CH_circulo(q.x, q.z, 1.2, trava(q.t / q.T), t);
}

/* ---------- o sino ---------- */
// Três toques seguidos acordam o Sandworm. Um ou dois só avisam: dá para desistir.
function CH_tocaSino(a) {
  const s = CH.sino, outro = CH_outro(); s.n = s.t > 0 ? s.n + 1 : 1; s.t = 12; // segundos para o próximo toque valer
  CH_som.sino(s.n); J.golpe = 1; const p = [a.x + .5, a.y, a.z + .5];
  for (let i = 0; i < 16; i++) { const g = i * VOLTA / 16; if (CH_solo(p[0] + Math.cos(g) * 6, p[2] + Math.sin(g) * 6).ok) CH_monte(p[0] + Math.cos(g) * 6, p[2] + Math.sin(g) * 6, .8, .16 + s.n * .14, .1, .25, .6); }
  const cala = t => { s.n = 0; recado(t); }; if (outro) return cala(outro.t === 'sandworm' ? 'Ele já está aqui' : 'Há outro chefe acordado. O sino não responde'); if (!J.dif && !J.criativo) return cala('No modo Calmo, o sino só canta');
  if ((CH.volta.sandworm || 0) > J.dia) return cala(`A areia descansa. O sino só acorda alguém no dia ${CH.volta.sandworm}`);
  CH_treme(.3 * s.n); CH_som.ronco(1, .3 * s.n); if (s.n === 1) recado('O sino canta, e a areia estremece'); else if (s.n === 2) recado('Algo enorme se virou lá embaixo. Mais um toque e ele sobe'); else { s.n = 0; if (CH_acordaVerme(p)) recado('O Sandworm acordou'); }
}
