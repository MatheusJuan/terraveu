// Retratos sem navegador: desenha por software, no Node, os triângulos que o jogo mandaria para a placa. Serve para julgar forma, pose e arena.
// Luz e brilho são aproximados: cor final, bloom e névoa só no jogo de verdade.
//   node laboratorio/fenix/retrato.mjs <saida.png> poses              as poses principais, de 3/4
//   node laboratorio/fenix/retrato.mjs <saida.png> pose <nome> [t]     uma pose de frente, 3/4, lado e costas
//   node laboratorio/fenix/retrato.mjs <saida.png> luta <golpe> [t]    a luta de verdade, t segundos depois de o golpe começar, vista de fora e pelo jogador
//   node laboratorio/fenix/retrato.mjs <saida.png> arena [vista]       cratera: cima, longe, anel ou jogador
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { jogo } from './nodo.mjs';

/* ---------- PNG e tela ---------- */
export function gravarPng(arq, w, h, rgb) {
  const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }, parte = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; const cru = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(cru, y * (w * 3 + 1) + 1);
  fs.writeFileSync(arq, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ihdr), parte('IDAT', zlib.deflateSync(cru)), parte('IEND', Buffer.alloc(0))]));
}
export class Tela {
  constructor(w, h, fundo = [.10, .055, .06]) { this.w = w; this.h = h; this.c = new Float32Array(w * h * 3); this.z = new Float32Array(w * h).fill(1e9); for (let i = 0; i < w * h; i++) { const k = .55 + .9 * (i / w | 0) / h; for (let e = 0; e < 3; e++) this.c[i * 3 + e] = fundo[e] * k; } }
  camera(de, para, fov = 45) { const s = (a, b) => a.map((v, i) => v - b[i]), n = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; this.de = de; this.f = n(s(para, de)); this.r = n(x(this.f, Math.abs(this.f[1]) > .99 ? [1, 0, 0] : [0, 1, 0])); this.u = x(this.r, this.f); this.k = this.h / 2 / Math.tan(fov * Math.PI / 360); return this; }
  // t: { v: 3 pontos, n, cor (linear), luz, e (brilho da superfície), tex: { d, uv } }
  tri({ v, n, cor, luz = 0, e = .3, tex, claro = 1 }) {
    const P = v.map(p => { const d = p.map((q, i) => q - this.de[i]), z = d[0] * this.f[0] + d[1] * this.f[1] + d[2] * this.f[2]; return [d[0] * this.r[0] + d[1] * this.r[1] + d[2] * this.r[2], d[0] * this.u[0] + d[1] * this.u[1] + d[2] * this.u[2], z]; }); if (P.some(p => p[2] < .1)) return;
    const S = P.map(p => [this.w / 2 + p[0] / p[2] * this.k, this.h / 2 - p[1] / p[2] * this.k, 1 / p[2]]), [a, b, c] = S, area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (area >= -1e-6) return; // só a face da frente, como no jogo
    const m = v[0].map((q, i) => (q + v[1][i] + v[2][i]) / 3), o = m.map((q, i) => this.de[i] - q), ol = Math.hypot(...o), L = this.sol, meio = L.map((q, i) => q + o[i] / ol), ml = Math.hypot(...meio), dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), esp = Math.max(0, (n[0] * meio[0] + n[1] * meio[1] + n[2] * meio[2]) / ml) ** 28 * e * 1.6, lava = Math.max(0, -n[1] * .5 + .5);
    const A = [.34 + n[1] * .12, .33 + n[1] * .13, .42 + n[1] * .18].map((q, i) => (q + dif * [1.75, 1.55, 1.35][i] + lava * [.34, .1, .03][i] * this.brasa) * claro), x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(this.w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + .5, Y = y + .5, w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area, w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const iz = w0 * a[2] + w1 * b[2] + w2 * c[2], z = 1 / iz, i = y * this.w + x; if (z >= this.z[i]) continue; this.z[i] = z; let t = [1, 1, 1], l = luz;
      if (tex) { const u = (w0 * tex.uv[0][0] * a[2] + w1 * tex.uv[1][0] * b[2] + w2 * tex.uv[2][0] * c[2]) * z, q = (w0 * tex.uv[0][1] * a[2] + w1 * tex.uv[1][1] * b[2] + w2 * tex.uv[2][1] * c[2]) * z, T = tex.d, j = ((Math.floor(q * T.n) % T.n + T.n) % T.n * T.n + (Math.floor(u * T.n) % T.n + T.n) % T.n) * 4; t = [T.p[j], T.p[j + 1], T.p[j + 2]]; l += T.p[j + 3]; }
      for (let k = 0; k < 3; k++) this.c[i * 3 + k] = cor[k] * t[k] * (A[k] * (1 - Math.min(1, l) * .6) + l * 2.6) + esp;
    }
  }
  // Metade do tamanho, com a média de quatro pontos, e curva de tela parecida com a do jogo.
  rgb() { const W = this.w >> 1, H = this.h >> 1, o = new Uint8Array(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { let s = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const v = Math.max(0, this.c[((y * 2 + b) * this.w + x * 2 + a) * 3 + k]) * 1.25; s += v / (1 + v * .45); } o[(y * W + x) * 3 + k] = Math.min(255, Math.sqrt(s / 4) * 255); } return { w: W, h: H, d: o }; }
}
Tela.prototype.sol = (l => { const n = Math.hypot(...l); return l.map(v => v / n); })([.5, .72, -.48]); Tela.prototype.brasa = 1;
export function folha(arq, quadros, colunas) { const { w, h } = quadros[0], L = Math.ceil(quadros.length / colunas), o = new Uint8Array(w * colunas * h * L * 3); quadros.forEach((q, i) => { for (let y = 0; y < h; y++) o.set(q.d.subarray(y * w * 3, (y + 1) * w * 3), ((i / colunas | 0) * h + y) * w * colunas * 3 + (i % colunas) * w * 3); }); gravarPng(arq, w * colunas, h * L, o); console.log(arq, w * colunas + 'x' + h * L); }

/* ---------- de onde vêm os triângulos ---------- */
const pintadas = new Map(); // textura do jogo em 32 x 32, linear, com a luz própria no quarto canal
const pintura = (T, k) => { if (!pintadas.has(k)) { const nome = T.Nucleo.TEX[k], n = 32, p = new Float32Array(n * n * 4), f = T.P[nome]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = f ? f((x + .5) / n, (y + .5) / n) : { c: [.5, .5, .5] }; p.set([...o.c.map(v => v * v), o.l || 0], (y * n + x) * 4); } pintadas.set(k, { n, p }); } return pintadas.get(k); };
// Uma parte do modelo, na matriz dada. cor: [r, g, b, luz], como no jeito LISA do jogo.
export function parteNa(T, tela, parte, M, cor) {
  const { position: p, normal: q, uv, iC, iT } = parte.g.attributes, a = p.array, n = new T.THREE.Matrix3().getNormalMatrix(M), v = new T.THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) { const V = [0, 1, 2].map(j => v.fromArray(a, (i + j) * 3).applyMatrix4(M).toArray()), N = v.fromArray(q.array, i * 3).applyMatrix3(n).normalize().toArray(), k = iT.array[i * 3], c = iC.array.subarray(i * 4, i * 4 + 4); tela.tri({ v: V, n: N, cor: cor || [c[0], c[1], c[2]], luz: cor ? cor[3] : c[3], e: k >= 0 ? .5 : .1, tex: !cor && k >= 0 ? { d: pintura(T, k), uv: [0, 1, 2].map(j => [uv.array[(i + j) * 2], uv.array[(i + j) * 2 + 1]]) } : null }); }
}
const CUBO = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
const quadrado = (tela, c, n, u, w, o) => { const P = (a, b) => c.map((v, i) => v + n[i] * .5 + u[i] * a + w[i] * b), A = P(-.5, -.5), B = P(.5, -.5), C = P(.5, .5), D = P(-.5, .5), uv = [[0, 0], [1, 0], [1, 1], [0, 1]], t = o.tex; tela.tri({ ...o, n, v: [A, B, C], tex: t && { d: t, uv: [uv[0], uv[1], uv[2]] } }); tela.tri({ ...o, n, v: [A, C, D], tex: t && { d: t, uv: [uv[0], uv[2], uv[3]] } }); };
export function blocosNa(T, tela, x0, x1, z0, z1, y0 = 30) {
  const { J, Nucleo: N } = T; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y < 110; y++) { const id = J.m.get(x, y, z); if (!id || N.TIPOS[id] === 2) continue; for (const [n, u, w] of CUBO) { const o = J.m.get(x + n[0], y + n[1], z + n[2]); if (o && N.OP[o] || o === id) continue; const t = N.blocos[id].tex, k = n[1] > 0 ? t[1] ?? t[0] : n[1] < 0 ? t[2] ?? t[0] : t[0]; quadrado(tela, [x + .5, y + .5, z + .5], n, u, w, { cor: [1, 1, 1], tex: pintura(T, k), luz: N.LAVA[id] ? .8 : 0, e: .1, claro: .9 + T.acaso(3, x + y, z) * .2 }); } }
}
export function pecasNa(T, tela, lista) { const v = new T.THREE.Vector3(); for (const { M, cor, brilho = 0 } of lista) for (const [n, u, w] of CUBO) { const P = (a, b) => v.set(...n.map((q, i) => q * .5 + u[i] * a + w[i] * b)).applyMatrix4(M).toArray(), A = P(-.5, -.5), B = P(.5, -.5), C = P(.5, .5), D = P(-.5, .5), N = v.set(...n).transformDirection(M).toArray(); for (const V of [[A, B, C], [A, C, D]]) tela.tri({ v: V, n: N, cor, luz: brilho, e: 0 }); } }
// Tudo o que o quadro mandou desenhar: as malhas esculpidas, com a cor de cada cópia, e as peças soltas.
export function quadroNa(T, tela) {
  T.R.pecasDe.length = 0; T.R.anota = true; T.desenharPecas(1 / 60); T.R.anota = false; const M = new T.THREE.Matrix4();
  for (const F of Object.values(T.ESCULPIDOS)) for (const p of Object.values(F.partes || {})) p.malhas.forEach((o, jeito) => { for (let i = 0; i < (o?.count || 0); i++) { const c = o.geometry.attributes.iC.array; parteNa(T, tela, p, M.fromArray(o.instanceMatrix.array, i * 16).clone(), jeito === 1 ? [...c.slice(i * 4, i * 4 + 4)] : undefined); } }); pecasNa(T, tela, T.R.pecasDe);
}

/* ---------- comandos ---------- */
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [saida, oque = 'poses', nome, tempo] = process.argv.slice(2), T = await jogo(); if (!saida) throw new Error('uso: retrato.mjs <saida.png> poses | pose <nome> [t] | arena [vista]');
  if (oque === 'arena') {
    T.mundo(2024); const F = T.Frentes.find(f => f.nome === 'fenix'), g = { ...T.J.g, seed: 2024, livre: () => true, acaso: T.acaso, MAR: T.Nucleo.MAR, BIOMA: T.Nucleo.BIOMA }, l = F.craterasPerto(g, 0, 0, 6).filter(c => c.tem)[0], C = [l.x + .5, l.y, l.z + .5]; T.perto(l.x, l.z, 6);
    const em = (a, r, y) => { const [x, z] = F.em(l, a, r); return [x + .5, l.y + y, z + .5]; }, V = { cima: [em(F.RAMPA, 34, 52), C, 50, 46], longe: [em(F.RAMPA + .5, 118, -8), [C[0], C[1] - 4, C[2]], 42, 86], anel: [em(F.RAMPA, 30, 13), [C[0], C[1] - 1, C[2]], 62, 34], jogador: [em(F.RAMPA, 16.5, 1.6), em(F.RAMPA + 2.6, 13, 3), 74, 34] };
    const tela = new Tela(1920, 1200, [.42, .1, .05]), [de, para, fov, R] = V[nome || 'cima']; tela.camera(de, para, fov); blocosNa(T, tela, l.x - R, l.x + R, l.z - R, l.z + R); folha(saida, [tela.rgb()], 1);
  } else if (oque === 'luta') {
    const { arena, acordar } = await import('./luta.mjs'); await arena(); acordar(T); const { J } = T, L = T.CH.m.ch.lugar, anda = (n, f) => { for (let i = 0; i < n && !f?.(); i++) { J.j.vida = 20; J.j.inv0 = 0; T.simular(1); } }; if (nome === 'ovo') { T.CH.m = null; J.mobs.length = 0; T.poe(.35, 15); anda(30); } else { T.poe(.5, 14); if (nome !== 'acorda') { anda(900, () => T.CH.m.ch.estado === 'ronda'); if (nome === 'brasa' || nome === 'renasce') { T.CH.m.vida = 1; T.ferirMob(T.CH.m.ch.partes[0], 50, 0, 0); anda(900, () => T.CH.m.ch.estado === 'brasa'); } else if (nome !== 'ronda') { T.FX_estado(T.CH.m.ch, 'ronda', { ordem: nome === 'cansada' ? 'rajada' : nome }); anda(900, () => T.CH.m.ch.estado === (nome === 'cansada' ? 'cansada' : nome)); } } anda(+(tempo ?? 1) * 60); }
    const o = [J.j.p[0], J.j.p[1] + 1.6, J.j.p[2]], ave = T.CH.m ? [T.CH.m.p[0], T.CH.m.p[1] + 3, T.CH.m.p[2]] : [L.x, L.ninho + 1.6, L.z], g = Math.atan2(J.j.p[2] - L.z, J.j.p[0] - L.x) - .62; T.R.cam.position.set(...o);
    folha(saida, [[[L.x + Math.cos(g) * 33, L.y + 20, L.z + Math.sin(g) * 33], [L.x, L.y + 3, L.z], 56], [o, ave.map((v, i) => i === 1 ? Math.min(v, o[1] + 6) : v), 74]].map(([de, para, fov]) => { const tela = new Tela(1500, 1000, [.42, .1, .05]).camera(de, para, fov); blocosNa(T, tela, L.x - 34 | 0, L.x + 34 | 0, L.z - 34 | 0, L.z + 34 | 0); quadroNa(T, tela); return tela.rgb(); }), 2);
  } else {
    const { POSES, posar } = await import('./poses.mjs'), I = new T.THREE.Matrix4(), chao = tela => { for (let x = -9; x <= 8; x++) for (let z = -9; z <= 8; z++) quadrado(tela, [x + .5, -.5, z + .5], [0, 1, 0], [1, 0, 0], [0, 0, -1], { cor: [1, 1, 1], tex: pintura(T, T.Nucleo.T.escoria), e: 0 }); },
      retratar = (tela, p, t) => { const { F } = posar(T, p, t); if (!p.q.voa) { chao(tela); T.monta(I, 4.4, .875, -2.5, 0, 0, 0, .6, 1.75, .4); pecasNa(T, tela, [{ M: I.clone(), cor: [.2, .55, .7] }]); } const cor = T.FX_cor(p.calor ?? .75); for (const j in F.juntas) parteNa(T, tela, F.partes[F.juntas[j]], F.M[j], T.FX_ehBrasa(j) ? cor : undefined); }, quadro = (p, t, giro, alto, w = 900, h = 760) => { const tela = new Tela(w, h, [.2, .15, .16]), { alvo, dist } = p; tela.camera([alvo[0] + Math.sin(giro) * Math.cos(alto) * dist, alvo[1] + Math.sin(alto) * dist, alvo[2] + Math.cos(giro) * Math.cos(alto) * dist], alvo, 42); retratar(tela, p, t); return tela.rgb(); };
    if (oque === 'poses') folha(saida, Object.values(POSES).map(p => quadro(p, p.t ?? 1, 2.45, .16)), 3); else { const p = POSES[nome]; folha(saida, [[Math.PI, .08], [2.45, .2], [Math.PI / 2, .05], [.35, .35]].map(([g, a]) => quadro(p, +(tempo ?? p.t ?? 1), g, a)), 2); }
  }
}
