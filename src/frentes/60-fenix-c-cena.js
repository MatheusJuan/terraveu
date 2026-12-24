/* ====================== FÊNIX DE OBSIDIANA: DESENHO, AVISOS E SONS ====================== */
const FX_som = {
  grito(v, tom_ = 1) { Som.tom(980 * tom_, 420 * tom_, .9, .22 * v, 'sawtooth'); Som.tom(1480 * tom_, 610 * tom_, .7, .12 * v, 'square', .05); Som.tom(240 * tom_, 90 * tom_, 1.4, .34 * v, 'sawtooth', .08); Som.sopro(1800 * tom_, 500 * tom_, 1.2, .5 * v); Som.chiado(420, 1.2, .3 * v, .8); },
  asa(v) { Som.sopro(140, 520, .55, .5 * v); Som.chiado(210, .35, .35 * v, .7, 'lowpass'); }, lasca(v) { Som.chiado(5200, .22, .35 * v, 3); Som.tom(2600, 1500, .16, .12 * v, 'triangle'); Som.tom(3400, 2100, .12, .08 * v, 'triangle', .05); },
  racha(v) { Som.chiado(1700, .16, .6 * v, 3); Som.tom(320, 90, .2, .3 * v, 'square'); Som.chiado(3800, .3, .25 * v, 2); }, pulso(v) { Som.tom(62, 40, .5, .6 * v, 'triangle'); Som.tom(58, 38, .45, .4 * v, 'triangle', .22); },
  fogo(dur, v) { Som.chiado(520, dur, .7 * v, .6, 'lowpass'); Som.sopro(260, 900, dur, .5 * v); Som.tom(70, 48, dur, .35 * v, 'sawtooth'); }, puxa(dur, v) { Som.sopro(300, 1900, dur, .3 * v); Som.tom(90, 260, dur, .2 * v, 'sawtooth'); },
};
const FX_ESCURO = [.09, .1, .14], FX_ACESO = [3, .95, .16];
const FX_brasas = (p, n, f) => { for (let i = 0; i < n; i++) part(p[0] + sorte(-.8, .8), p[1] + sorte(-.4, .6), p[2] + sorte(-.8, .8), FX_ACESO, { v: [sorte(-f, f), sorte(f * .4, f * 1.6), sorte(-f, f)], vida: sorte(.6, 1.3), tam: sorte(.1, .22), brilho: 1.2, g: 6 }); };
const FX_poeira = (p, n) => { for (let i = 0; i < n; i++) { const a = sorte(6.28), r = sorte(1, 4); part(p[0] + Math.cos(a) * r, p[1] + .2, p[2] + Math.sin(a) * r, i % 4 ? [.2, .18, .2] : FX_ACESO, { v: [Math.cos(a) * sorte(2, 5), sorte(.6, 2.6), Math.sin(a) * sorte(2, 5)], vida: sorte(.7, 1.4), tam: sorte(.16, .34), g: 4, brilho: i % 4 ? 0 : 1 }); } };
// Lascas que voam e param no chão: malha própria, para não gastar as partículas dos outros.
const FX_cacos = (p, n, f) => { for (let i = 0; i < n && FX.cacos.length < 90; i++) FX.cacos.push({ p: p.map(v => v + sorte(-.5, .5)), v: [sorte(-f, f), sorte(f * .5, f * 1.4), sorte(-f, f)], g: sorte(6), t: 0, vida: sorte(1.4, 2.8), tam: sorte(.35, .95) }); };
const FX_estoura = (L, n) => { FX_cacos([L.x, L.ninho + 1.8, L.z], n, 7); FX_brasas([L.x, L.ninho + 1.5, L.z], 26, 6); };
function FX_cenaTick(dt) {
  FX.cacos = FX.cacos.filter(q => { q.t += dt; q.v[1] -= 18 * dt; const y = q.p[1] + q.v[1] * dt; if (SOLIDO[J.m.get(Math.floor(q.p[0]), Math.floor(y), Math.floor(q.p[2]))]) q.v = [q.v[0] * .5, 0, q.v[2] * .5]; else q.p[1] = y; q.p[0] += q.v[0] * dt; q.p[2] += q.v[2] * dt; return q.t < q.vida; });
  const m = CH.m, L = m?.t === 'fenix' ? m.ch?.lugar : null; if (L && OP.particulas && Math.random() < dt * 16) { const a = sorte(6.28), r = Math.sqrt(Math.random()) * 21; part(L.x + Math.cos(a) * r, L.y + sorte(5, 12), L.z + Math.sin(a) * r, Math.random() < .25 ? [2.4, .6, .1] : [.26, .24, .26], { v: [sorte(-.5, .5), sorte(-1, -.4), sorte(-.5, .5)], g: 0, vida: 4, tam: sorte(.05, .11), brilho: 0 }); } // cinza que cai: só enfeite
}

/* ---------- marcas no chão ---------- */
// O chão racha em brasa na altura de cada coluna. k: 0 a 1; perto de 1 a pedra inteira arde. O ritmo também avisa: a luz corre na direção em que o golpe vem.
function FX_ladrilho(L, X, Z, k, sombra = 0) { if (k < .05 && sombra < .05) return; const y = FX_chao(L, X, Z), s = 1 - sombra; monta(mA, X + .5, y + .02, Z + .5, 0, 0, 0, 1, .06, 1); R.peca(mA, [(.35 + k * 2.6) * s, (.05 + k * k * .85) * s, (.012 + k * k * .12) * s], [15, 0, 0], { redondo: 0, brilho: suave(.55, 1, k) * .5 * s, lado: Nucleo.T.fx_brasa }); }
function FX_marcas(m, t) {
  const c = m.ch, L = c.lugar, g = c.golpe, v = FX_VEL[c.fase], R_ = 21, cada = (r0, r1, f) => { for (let X = Math.floor(L.x - r1); X <= L.x + r1; X++) for (let Z = Math.floor(L.z - r1); Z <= L.z + r1; Z++) { const dx = X + .5 - L.x, dz = Z + .5 - L.z, r = Math.hypot(dx, dz); if (r > r0 && r < r1) f(X, Z, r, Math.atan2(dz, dx), dx, dz); } };
  if (c.estado === 'mergulho' && g) { // linha de brasa com setas de luz, e a sombra dela correndo até o alvo
    const M_ = 1.35 / v, fim = M_ + .85 / v, p = trava(c.t / fim), dy = m.p[1]; if (c.t > fim + .7) return; const [dx, dz] = g.d, s0 = mistura(-FX_FAIXA - 5, FX_FAIXA, trava((c.t - M_ * .6) / (fim - M_ * .6 + .6))); void dy;
    for (let X = Math.floor(g.P[0] - 11); X <= g.P[0] + 11; X++) for (let Z = Math.floor(g.P[1] - 11); Z <= g.P[1] + 11; Z++) { const a = X + .5 - g.P[0], b = Z + .5 - g.P[1], s = a * dx + b * dz, w = Math.abs(b * dx - a * dz); if (Math.abs(s) > FX_FAIXA + .5 || w > FX_LARGO + .3) continue; const seta = .5 + .5 * Math.sin((s + w * .9) * 1.3 - t * 11), borda = w > FX_LARGO - .7 ? .35 : 0; FX_ladrilho(L, X, Z, trava((g.trava ? .5 : .16) + borda + seta * (g.trava ? .5 : .28) * (.4 + p)), g.trava ? suave(2.6, .8, Math.hypot(s - s0, w)) * .85 : 0); }
  } else if (c.estado === 'rajada' && g?.p < 1.25) { // raios que acendem de dentro para fora
    cada(9, L.fim, (X, Z) => { const ex = X + .5 - g.x, ez = Z + .5 - g.z, r = Math.hypot(ex, ez), a = Math.atan2(ez, ex); for (let b = 0; b < g.n; b++) { const w = Math.abs(voltas(a - g.a - (b - (g.n - 1) / 2) * FX_LEQUE)) * r; if (w > .75) continue; const frente_ = g.r0 - 1 + trava(g.p * 1.5) * 15; if (r > frente_) return; return FX_ladrilho(L, X, Z, trava(.3 + g.p * .4 + .3 * Math.sin(r * 1.6 - t * 13))); } });
  } else if (c.estado === 'sopro' && g && c.t > c.voo.T) { // o arco inteiro aparece fraco; acende perto de onde o fogo está
    const total = 1.9; cada(9, L.fim - 1, (X, Z, r, a) => { const q = voltas(a - g.a0) * g.s, onde = voltas(a - g.a) * g.s; if (q < -.06 || q > total - .8 && q > total) return; const perto = Math.exp(-Math.pow(onde / .16, 2)); FX_ladrilho(L, X, Z, trava(g.p * (.14 + .16 * Math.sin(q * 16 - t * 9)) + (g.liga ? perto : g.p * perto * .8))); });
  }
  for (const q of FX.colunas) { const p = trava(q.t / q.espera), r = Math.ceil(q.r); if (!q.foi) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = Math.floor(q.x) + a, Z = Math.floor(q.z) + b, d = Math.hypot(X + .5 - q.x, Z + .5 - q.z); if (d < q.r + .35) FX_ladrilho(L, X, Z, d > q.r - .9 ? .35 + p * .5 : p > 1 - d / q.r * .7 - .15 ? .55 + p * .4 : .06); } }
}

/* ---------- o ovo, a ave e o fogo ---------- */
const FX_FILEIRAS = [[.0, .62, 7, .5], [.55, .98, 8, .16], [1.2, .92, 7, -.14], [1.85, .56, 5, -.42]]; // [altura, raio, quantas, inclinação]
function FX_desenhaOvo(L, abre, calor, t) {
  const F = CH_modelo('fx_solto').partes, luz = [12, 9, 4], bate = 1 + Math.sin(t * 3.4) * .012 * calor, y0 = L.ninho - .1; if (abre < .98) { monta(mA, L.x, y0, L.z, 0, 0, 0, bate, bate, bate); porParte(F.bOvo, mA, luz, LISA, FX_cor(calor)); }
  FX_FILEIRAS.forEach(([y, r, n, inc], i) => { for (let k = 0; k < n; k++) { const a = (k + (i % 2) * .5) * VOLTA / n, o = abre * (1.25 + i * .12), q = r + abre * .5; monta(mA, L.x + Math.sin(a) * q, y0 + y * (1 - abre * .45), L.z + Math.cos(a) * q, inc + o, a, 0, 1, 1, 1); porParte(F.petala, mA, luz); } });
}
// A luz do magma chega por baixo: há um mínimo, e a ave se lê em qualquer canto do céu.
const FX_luz = p => { const l = luzEm(p); return [Math.max(l[0], 8), Math.max(l[1], 6), Math.max(l[2], 6)]; };
function FX_desenhaAve(m, t, dt = 1 / 60) {
  const F = CH_modelo('fenix'), e = estadoVisual(m, dt, F.ritmo), luz = FX_luz([m.p[0], m.p[1] + FX_MEIO, m.p[2]]), c = m.ch, dor = m.dor > 0; FX.pinta = true; F.pose(e, m, t, F.por, F.M); FX.pinta = false; monta(mB, ...m.p, 0, m.yaw, 0, 1, 1, 1);
  const calor = c.calor + (dor ? .7 : 0); /* o golpe acende as fissuras; a pedra continua pedra */ for (const j in F.juntas) { const b = FX_ehBrasa(j); porParte(F.partes[F.juntas[j]], mC.multiplyMatrices(mB, F.M[j]), luz, b ? LISA : NO_MUNDO, b ? FX_corDe(j, calor) : undefined); }
}
function FX_desenha(m, t) {
  const c = m.ch, L = c.lugar, F = CH_modelo('fx_solto').partes, ovo = c.estado === 'brasa' || c.estado === 'acorda'; if (ovo && !(c.estado === 'acorda' && c.t > 3)) FX_desenhaOvo(L, FX.ovo.abre, c.calor, t); if (c.estado !== 'brasa' && !(c.estado === 'acorda' && c.t < 1.5)) FX_desenhaAve(m, t); FX_marcas(m, t);
  // Fogo colado na câmera taparia a tela inteira: quem está dentro vê as labaredas em volta, e não um clarão.
  const cam = R.cam.position, longeDaVista = (x, y, z, r) => Math.hypot(x - cam.x, (y - cam.y) * .6, z - cam.z) > r, chama = (p, s, k, g) => { if (!longeDaVista(...p, 1.6 + s * .5)) return; monta(mA, ...p, g * 3, g + t * 6, g, s * .8, s * 1.7, s * .8); porParte(F.brasa, mA, [15, 0, 0], LISA, k > .6 ? [1, .55, .2, 1.4] : k > .25 ? [1, .26, .035, 1.1] : [.5, .07, .02, .6]); };
  for (const q of FX.tiros) { monta(mA, q.x, q.y, q.z, 0, Math.atan2(-Math.cos(q.a), -Math.sin(q.a)), t * 14 + q.g, 1.25, 1.25, 1.25); porParte(F.lasca, mA, [12, 8, 6]); }
  // Sopro: cone de labaredas que cai do bico até o anel, sempre no ângulo em que fere.
  if (c.estado === 'sopro' && c.golpe?.liga && c.t < c.voo.T + 1.5 / FX_VEL[c.fase] + 1.9 / (.56 * FX_VEL[c.fase])) { const o = FX_bico(m), a = c.golpe.a; for (let i = 0; i < 46; i++) { const k = (i / 46 + t * 1.7) % 1, r = mistura(Math.hypot(o[0] - L.x, o[2] - L.z), 19, k), x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r, y = mistura(o[1], FX_chao(L, x, z) + .5, suave(0, .55, k)), l = k * 1.5; chama([x + Math.sin(i * 7.3 + t * 9) * l * .8, y + Math.abs(Math.sin(i * 3.1 + t * 11)) * l, z + Math.cos(i * 5.7 + t * 8) * l * .8], .5 + k * 1.5, 1 - k * .8, i); } }
  for (const q of FX.colunas) if (q.foi) { const k = (q.t - q.espera) / .9; const some = 1 - suave(.55, 1, k), sobe = suave(0, .16, k);
    // Em pé e juntas: um miolo claro e labaredas finas em volta, que sobem afinando. É isso que se lê como coluna.
    for (let i = 0; i < 40; i++) { const h = (i / 40 + t * 1.9) % 1, a = i * 2.4 + t * 3, dentro = i % 4 === 0, r = q.r * (dentro ? .16 : .62) * (1 - h * .55), l = (dentro ? .62 : .42) * (1 - h * .6) * some, alto = (dentro ? 3.4 : 2.3) * (1 - h * .35) * some; if (l < .03 || !longeDaVista(q.x + Math.cos(a) * r, cam.y, q.z + Math.sin(a) * r, dentro ? 2.4 : 1.1)) continue; monta(mA, q.x + Math.cos(a) * r, q.y + .3 + h * 7.6 * sobe, q.z + Math.sin(a) * r, Math.sin(t * 7 + i) * .09, a, Math.cos(t * 6 + i * 1.7) * .09, l, alto, l); porParte(F.brasa, mA, [15, 0, 0], LISA, dentro ? [1, .6, .22, 1.35] : h < .45 ? [1, .3, .045, 1.15] : [.75, .11, .02, .8]); } }
}
/* ---------- sinal de longe ---------- */
// Coluna de brasa que sobe da cratera viva. Vencida a Fênix, ela se apaga: dá para saber de longe se vale a viagem.
function FX_desenhaSinais(t) {
  const F = CH_modelo('fx_solto').partes, w = FX.vigia, cam = R.cam.position; for (const l of w.sinais) { const longe = Math.hypot(l.x - cam.x, l.z - cam.z), luta = CH.m?.t === 'fenix' && CH.m.ch?.lugar.k === l.k; if (luta || longe > 620) continue; const perto = suave(18, 46, longe), n = 54, nevoa = Math.exp((longe * U.uNev.value) ** 3), fura = Math.min(9, nevoa); /* a névoa come o brilho na mesma conta: é um farol, tem de atravessá-la, até onde dá */ if (perto < .02 || nevoa > 60) continue; // de dentro da cratera ela atrapalharia a vista
    for (let i = 0; i < n; i++) { const h = (i / n + t * .035) % 1, a = i * 2.4 + t * .5 + h * 5, r = .5 + (i % 3) * .5 + h * 4, s = (1.3 + longe * .008) * Math.sin(Math.min(1, h * 5) * 1.57) * (1 - h * .75) * perto, k = .75 + .25 * Math.sin(t * 5 + i * 1.9); monta(mA, l.x + .5 + Math.cos(a) * r + h * 7, l.y + 2 + h * 74, l.z + .5 + Math.sin(a) * r, 0, a, 0, s * .8, s * 3.4, s * .8); porParte(F.brasa, mA, [15, 0, 0], LISA, [fura, (.2 + h * .14) * fura, .03 * fura, 1.7 * k]); } }
}
// As garras enquanto o chunk delas não tem malha: a silhueta não muda na chegada, e nenhuma ponta fica solta no ar.
function FX_desenhaGarras() {
  const cam = R.cam.position; for (const l of FX.vigia.garras) { if (Math.hypot(l.x - cam.x, l.z - cam.z) > R.q.longe + 30) continue; FX_FR.chifres(l).forEach((c, i) => { if (i % 2 || J.m.chunk(Math.floor(c.x) >> 4, Math.floor(c.z) >> 4)?.g) return; const d = Math.max(1, c.r * 1.8); monta(mA, c.x, c.y, c.z, 0, 0, 0, d, 1.7, d); R.peca(mA, [1, 1, 1], [15, 0, 0], { lado: Nucleo.T.basalto, redondo: 0 }); }); }
}
function FX_desenhaCena(t) {
  const F = CH_modelo('fx_solto').partes; for (const q of FX.cacos) { const s = q.tam * (1 - suave(.7, 1, q.t / q.vida)); monta(mA, ...q.p, q.g + q.t * 6 * (q.v[1] ? 1 : 0), q.g * 2, q.t * 3 * (q.v[1] ? 1 : 0), s, s, s); porParte(F.lasca, mA, luzEm(q.p.map((v, i) => v + (i === 1 ? .4 : 0)))); }
  const w = FX.vigia; if (w.ovo && w.l && CH.m?.t !== 'fenix' && Math.hypot(w.l.x - R.cam.position.x, w.l.z - R.cam.position.z) < 110) FX_desenhaOvo(w.l, FX.ovo.abre, FX.ovo.calor, t); FX_desenhaGarras(); FX_desenhaSinais(t);
}
