/* ====================== CHEFES NOVOS: O QUE OS DOIS DIVIDEM ====================== */
// O brilho da textura segue o tamanho do mundo: cada triângulo recorta o próprio pedaço, para uma laje de três blocos não ficar borrada.
function CH_texturaDoMundo(parte) {
  const p = parte.g.attributes.position.array, u = parte.g.attributes.uv.array, n = parte.g.attributes.normal.array;
  for (let i = 0; i < p.length; i += 9) {
    const a = [0, 1, 2].map(e => Math.abs(n[i + e])), e = a[0] >= a[1] && a[0] >= a[2] ? [2, 1] : a[1] >= a[2] ? [0, 2] : [0, 1];
    e.forEach((ax, d) => { const v = [0, 3, 6].map(q => p[i + q + ax]), lo = Math.min(...v), tam = Math.max(...v) - lo, esc = Math.min(1, .96 / Math.max(tam, 1e-3)), folga = Math.max(0, .96 - tam * esc) * acaso(911, i, d); v.forEach((x, q) => { u[(i / 3 + q) * 2 + d] = (x - lo) * esc + folga + .02; }); });
  }
  parte.g.attributes.uv.needsUpdate = true;
}
// Prepara o modelo com essa textura. O jogo cria as malhas no menu; o temporizador ajusta ali mesmo, para não custar um engasgo na primeira aparição.
function CH_modelo(k) { const F = prepararModelo(ESCULPIDOS[k]); if (!F.fino) { F.fino = true; for (const p of Object.values(F.partes)) CH_texturaDoMundo(p); } return F; }
const CH_afina = setInterval(() => { const l = ['sandworm', 'ch_solto', 'urso', 'ch_neve'].filter(k => ESCULPIDOS[k] && !ESCULPIDOS[k].fino); if (!l.length) clearInterval(CH_afina); else if (ESCULPIDOS[l[0]].partes) CH_modelo(l[0]); }, 60);

/* ---------- estado ---------- */
// Quem decide a luta é o chefe, em m.ch. Aqui ficam os efeitos, que somem sozinhos, e o que o salvamento leva: volta (dia em que cada um acorda de novo).
const CH = { m: null, graos: [], poeira: [], montes: [], tiros: [], solo: new Map(), tremor: 0, areia: 0, gelo: [], vigia: { t: 0, n: 0, toca: null, avisou: false }, sino: { n: 0, t: 0 }, volta: {}, retoma: null, deve: null, ronco: 0 };
const CH_dist = p => Math.hypot(p[0] - J.j.p[0], (p[1] - J.j.p[1]) * .5, p[2] - J.j.p[2]), CH_alto = (p, longe = 48) => trava(1.1 - CH_dist(p) / longe); // volume pela distância
const CH_treme = (v, p) => { CH.tremor = Math.max(CH.tremor, p ? v * CH_alto(p, 40) : v); };

/* ---------- o chão ---------- */
// Areia, ou chão de fronteira que é pelo menos metade areia (mixABD: biomas A e B, 2 é areia; D é a parte de B em quartos).
// Sem isto, o sino que cai no gradiente entre biomas acorda o verme e ele desiste por não achar por onde sair.
const CH_areia = id => { if (id === B.areia) return true; const m = /^mix(\d)(\d)(\d)$/.exec(blocos[id].k); return !!m && (m[2] === '2' ? m[3] / 4 : m[1] === '2' ? 1 - m[3] / 4 : 0) >= .5; };
// Topo natural da coluna. limpo: sem obra do jogador, ruína, costela nem teto por cima; ok: além disso, é areia, e ele pode sair por ali.
// Cacto não conta: o chefe passa por ele sem quebrar. Bulbeira natural também não: ele a derruba (CH_derruba). A plantada é obra, e lugar esvaziado acima do chão não é.
function CH_solo(x, z) {
  x = Math.floor(x); z = Math.floor(z); const k = x + ',' + z; let c = CH.solo.get(k); if (c) return c; const { h } = J.g.coluna(x, z), pronto = J.m.chunk(x >> 4, z >> 4); let limpo = !!pronto && h > Nucleo.MAR;
  for (let y = h - 7; limpo && y <= h + 10; y++) { const v = J.m.get(x, y, z); if (posto(x, y, z) && (v || y <= h) || y > h && (SOLIDO[v] && v !== B.espinheiro && !blocos[v].tronco || NIVEL[v])) limpo = false; }
  c = { y: h + 1, limpo, ok: limpo && CH_areia(J.m.get(x, h, z)) }; if (pronto) CH.solo.set(k, c); return c;
}
const CH_chao = (x, z) => CH_solo(x, z).y;
const CH_livre = (x, z, r) => { for (let a = -Math.ceil(r); a <= r; a++) for (let b = -Math.ceil(r); b <= r; b++) if (a * a + b * b <= r * r && !CH_solo(x + a, z + b).ok) return false; return true; };
// Faixa livre de f0 a f1, na direção do golpe: nada construído onde o corpo passa ou deita, e sem degrau alto no meio.
function CH_faixa(o, f0, f1, larg = 2) {
  const dx = -Math.sin(o.yaw), dz = -Math.cos(o.yaw); let ant = null, lo = 1e9, hi = 0;
  for (let f = f0; f <= f1; f++) { for (let l = -larg; l <= larg; l += larg / 2) if (!CH_solo(o.x + dx * f - dz * l, o.z + dz * f + dx * l).limpo) return false; const y = CH_chao(o.x + dx * f, o.z + dz * f); if (ant !== null && Math.abs(y - ant) > 3) return false; ant = y; lo = Math.min(lo, y); hi = Math.max(hi, y); }
  return hi - lo < 7;
}

// Toda árvore natural na faixa do golpe tomba para longe do buraco. É a única coisa que ele tira do mundo, e nada cai no chão. Com obra a até 2 blocos do tronco, a árvore fica.
function CH_derruba(o, f1) {
  const dx = -Math.sin(o.yaw), dz = -Math.cos(o.yaw); for (let f = -3; f <= f1; f += .7) for (let l = -3.5; l <= 3.5; l += .7) {
    const x = Math.floor(o.x + dx * f - dz * l), z = Math.floor(o.z + dz * f + dx * l), y = CH_chao(x, z); if (!blocos[J.m.get(x, y, z)].tronco) continue;
    let obra = false; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (!CH_solo(x + a, z + b).limpo) obra = true; if (obra) continue; const a = arvoreDoVeu(x, y, z); if (a) tombarDoVeu(a, [o.x, y, o.z], 0);
  }
}

// O corpo inteiro cabe em p? livreEm olha só os quatro cantos, e um corpo de três blocos engole um pilar entre eles.
function CH_cabe(p, l, h) {
  for (let y = Math.floor(p[1]) - 1; y <= Math.floor(p[1] + h); y++) for (let x = Math.floor(p[0] - l); x <= Math.floor(p[0] + l); x++) for (let z = Math.floor(p[2] - l); z <= Math.floor(p[2] + l); z++) for (const b of colisao[J.m.get(x, y, z)]) if (p[0] - l < x + b[3] && p[0] + l > x + b[0] && p[1] < y + b[4] && p[1] + h > y + b[1] && p[2] - l < z + b[5] && p[2] + l > z + b[2]) return false;
  return true;
}

/* ---------- areia, poeira e marcas: só visual, nenhum bloco muda ---------- */
const CH_seixo = (secoes, n, s) => tubo(secoes.map(([y, r, g]) => Array.from({ length: n }, (_, i) => { const a = i * VOLTA / n + g, q = r * (.82 + acaso(s, i, y * 10 + 20 | 0) * .36); return [Math.sin(a) * q, y, Math.cos(a) * q]; })), materia('#dfbd86', 'areia', { varia: .16, topo: .12 }));
ESCULPIDOS.ch_solto = { malhas: () => ({ torrao: CH_seixo([[-.5, .28, .1], [-.18, .5, 0], [.2, .46, .5], [.5, .2, .2]], 5, 931), monte: CH_seixo([[-.12, .56, 0], [.1, .5, .2], [.42, .34, .1], [.72, .17, .4], [.86, .05, .2]], 8, 937) }), pose() {}, ritmo: () => 1, max: 320, juntas: { torrao: 'torrao', monte: 'monte' } };
const CH_MARCA = [.13, .085, .06]; // areia revirada: a mesma textura do chão, mais escura
function CH_jorra(x, y, z, n, { forca = 5, abre = 2, tam = .34, chao = y, dx = 0, dz = 0 } = {}) { for (let i = 0; i < n && CH.graos.length < 240; i++) { const a = sorte(6.28), r = Math.sqrt(Math.random()) * abre; CH.graos.push({ p: [x + Math.cos(a) * r, y, z + Math.sin(a) * r], v: [Math.cos(a) * sorte(.5, forca * .55) + dx, sorte(forca * .5, forca * 1.35), Math.sin(a) * sorte(.5, forca * .55) + dz], t: 0, vida: sorte(.9, 1.9), tam: tam * sorte(.4, 1.25), g: sorte(9), chao }); } }
function CH_nuvem(x, y, z, n, { r = 1.6, tam = 1.4, sobe = .8 } = {}) { for (let i = 0; i < n * 3 && CH.poeira.length < 130; i++) { const a = sorte(6.28), q = Math.sqrt(Math.random()) * r; CH.poeira.push({ p: [x + Math.cos(a) * q, y + sorte(.2), z + Math.sin(a) * q], v: [Math.cos(a) * sorte(.6, 2.4), sorte(.2, 1) * sobe, Math.sin(a) * sorte(.6, 2.4)], t: 0, vida: sorte(.7, 1.5), tam: tam * sorte(.2, .5), g: sorte(6) }); } }
const CH_monte = (x, z, r, h, fica = .5, sobe = .15, desce = .9) => { if (CH.montes.length < 150) CH.montes.push({ x, z, y: CH_chao(x, z), r, h, t: 0, sobe, fica, desce, g: sorte(6) }); };
const CH_borda = (x, z, r, fica) => { for (let i = 0; i < 13; i++) { const a = i * VOLTA / 13 + sorte(.2), q = r * sorte(.9, 1.15); CH_monte(x + Math.cos(a) * q, z + Math.sin(a) * q, sorte(.7, 1.1), sorte(.45, .85), fica, .12, 1.6); } };
function CH_efeitos(dt) {
  CH.graos = CH.graos.filter(q => { q.t += dt; q.v[1] -= 17 * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; if (q.p[1] < q.chao && q.v[1] < 0) { q.p[1] = q.chao; q.v = [q.v[0] * .4, 0, q.v[2] * .4]; q.t += dt * 2; } return q.t < q.vida; });
  CH.poeira = CH.poeira.filter(q => { q.t += dt; const f = 1 - Math.min(1, dt * 1.6); q.v[0] *= f; q.v[2] *= f; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; return q.t < q.vida; });
  CH.montes = CH.montes.filter(q => (q.t += dt) < q.sobe + q.fica + q.desce); CH.tremor = Math.max(0, CH.tremor - dt * 1.4);
}
// Círculo pintado na areia, coluna a coluna, na altura de cada uma. p: 0 a 1, quanto falta para o golpe. É o aviso: escurece e gira cada vez mais.
function CH_circulo(x, z, r, p, t) {
  const X = Math.floor(x), Z = Math.floor(z), R_ = Math.ceil(r);
  for (let a = -R_; a <= R_; a++) for (let b = -R_; b <= R_; b++) {
    const ox = X + a + .5 - x, oz = Z + b + .5 - z, d = Math.hypot(ox, oz); if (d > r) continue; const y = CH_chao(X + a, Z + b), gira = .5 + .5 * Math.sin(Math.atan2(oz, ox) * 3 + d * 1.8 - t * (4 + p * 12)), k = trava(p * 1.5 + .35 - d / r * .4) * (.55 + .45 * gira);
    if (k < .06) continue; monta(mA, X + a + .5, y + .012, Z + b + .5, 0, 0, 0, 1, .05, 1); R.peca(mA, CH_MARCA.map(v => mistura(.95, v, k)), luzEm([X + a, y + 1, Z + b]), { lado: Nucleo.T.areia, redondo: 0 });
  }
}
function CH_desenhaEfeitos(t) {
  const F = CH_modelo('ch_solto').partes, L = p => luzEm([p[0], p[1] + .8, p[2]]);
  for (const q of CH.graos) { const s = q.tam * (1 - (q.t / q.vida) ** 3); monta(mA, ...q.p, q.t * 5 + q.g, q.g, q.t * 4, s, s, s); porParte(F.torrao, mA, L(q.p)); }
  for (const q of CH.tiros) { monta(mA, ...q.p, t * 7, t * 5, 0, 1.15, 1.15, 1.15); porParte(F.torrao, mA, L(q.p)); }
  for (const q of CH.poeira) { const k = q.t / q.vida, s = q.tam * suave(0, .2, k) * (.8 + k * .7) * (1 - suave(.45, 1, k)); if (s < .02) continue; monta(mA, ...q.p, q.g + q.t, q.g + q.t * 2, 0, s, s, s); porParte(F.torrao, mA, L(q.p)); }
  for (const q of CH.montes) { const k = q.t < q.sobe ? suave(0, q.sobe, q.t) : 1 - suave(q.sobe + q.fica, q.sobe + q.fica + q.desce, q.t); if (k < .03) continue; monta(mA, q.x, q.y - .04, q.z, 0, q.g, 0, q.r * 2, q.h * 1.3 * k, q.r * 2); porParte(F.monte, mA, L([q.x, q.y, q.z])); }
  // Tremor leve. camera() refaz a câmera a cada quadro, então nada se acumula.
  const v = CH.tremor * (CALMO.matches ? .15 : 1); if (v > .01) { const c = R.cam; c.rotation.x += Math.sin(t * 47) * .007 * v; c.rotation.z += Math.sin(t * 39 + 2) * .008 * v; c.position.y += Math.sin(t * 53 + 1) * .035 * v; c.updateMatrixWorld(); }
}

/* ---------- sons ---------- */
const CH_som = {
  ronco(dt, v) { if ((CH.ronco -= dt) > 0 || v < .03) return; CH.ronco = .2; Som.chiado(80 + v * 70, .5, v * .8, .8, 'lowpass'); Som.tom(34 + v * 16 + sorte(4), 28, .42, v * .4, 'sawtooth'); },
  urro(v) { Som.tom(150, 42, 1.7, .5 * v, 'sawtooth'); Som.tom(97, 36, 1.9, .38 * v, 'square', .05); Som.sopro(300, 900, 1.5, .55 * v); Som.chiado(260, 1.6, .5 * v, .7, 'lowpass'); },
  areia(v) { Som.chiado(900, .7, .5 * v, .6); Som.chiado(180, .9, .8 * v, .7, 'lowpass'); }, baque(v) { Som.tom(72, 26, .8, .8 * v, 'triangle'); Som.chiado(120, .9, v, .7, 'lowpass'); Som.chiado(1500, .5, .22 * v); },
  pedra() { Som.chiado(2300, .09, .3, 4); Som.tom(420, 300, .06, .14, 'square'); }, carne() { Som.chiado(520, .16, .5, 1.5); Som.tom(150, 60, .2, .4, 'sawtooth'); }, arfa(v) { Som.sopro(190, 420, .9, .34 * v); },
  sino(n) { const f = [196, 185, 165][n - 1] || 196; for (const [k, v, d] of [[1, .5, 3.2], [2.01, .26, 2.4], [2.76, .16, 1.7], [5.4, .07, .8]]) Som.tom(f * k, f * k * .995, d, v); },
};

/* ---------- corpo de chefe grande: pedaços que recebem golpe ---------- */
// Cada pedaço entra em J.mobs com a própria caixa e repassa tudo ao dono: a vida é uma só, e o veneno não se multiplica.
function CH_pedaco(m, i) {
  const s = { t: m.t, de: m, i, p: [...m.p], v: [0, 0, 0], l: 0, h: 0, yaw: 0, alvoYaw: 0, pensa: 0, anda: 0, fase: 0, dor: 0, espera: 0, medo: 0, chao: true, d: { n: m.d.n, chefe: true, vida: m.d.vida, l: 0, h: 0, xp: 0, voz: m.d.voz, cai: [], pecas: m.d.pecas, ia: () => true, aoFerir: (s, d) => { m.ch?.ferir(d, i); return 0; } } };
  Object.defineProperty(s, 'vida', { get: () => m.vida, set() {} }); Object.defineProperty(s, 'veneno', { get: () => 0, set: v => { m.veneno = v; } }); return s;
}
// Prepara a cabeça da luta. A vida nunca chega a zero, senão ferirMob mataria do jeito comum: quem decide a derrota é a luta (c.fatal).
// Pelo mesmo motivo o veneno do laser é contado aqui: 2 por segundo, como nas outras criaturas.
const CH_QUASE = .01, CH_chefe = (m, c) => { m.ch = c; c.veneno = c.tique = 0; Object.defineProperty(m, 'veneno', { configurable: true, get: () => 0, set: v => { c.veneno = v; } }); return c; };
function CH_envenena(m, dt) { const c = m.ch; if (!(c.veneno > 0) || c.fatal) return; c.veneno -= dt; if ((c.tique += dt) < 1) return; c.tique = 0; m.vida -= 2; for (let i = 0; i < 5; i++) part(m.p[0] + sorte(-1, 1), m.p[1] + sorte(.5, m.h || 1), m.p[2] + sorte(-1, 1), [.6, 2.4, .2], { v: [0, 1.2, 0], g: 0, brilho: 1, vida: .7 }); if (m.vida <= 0) c.ferir(0, 0); }
// Tira do mundo o chefe e os pedaços dele.
const CH_some = m => { J.mobs = J.mobs.filter(o => o !== m && o.de !== m); if (CH.m === m) { CH.m = null; CH.tiros.length = CH.gelo.length = 0; } };
// Recompensa por conta própria: o caminho comum contaria como vitória sobre o Guardião do Véu.
function CH_paga(t, p, dias) {
  const D = MOB[t]; for (const [k, a, b] of D.cai) { const n = a + (Math.random() * (b - a + 1) | 0); if (n) soltar(novo(k, n), [p[0], p[1] + .6, p[2]]); }
  J.j.abates++; registrar(t).vencidos++; conta(t); ganhar(D.xp); CH.volta[t] = J.dia + dias; CH.deve = null; J.mudou = true; [262, 330, 392, 523].forEach((f, i) => Som.tom(f, f, .7, .2, 'triangle', i * .13));
}
const CH_outro = () => J.mobs.find(m => m.d.chefe && !m.de);
