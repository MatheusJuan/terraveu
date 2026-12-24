/* ====================== TEXTURAS (pintadas em código) ====================== */
const TS = 128, DESENHO = 64; // os desenhos em canvas usam coordenadas de 64
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mescla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const trava = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { x = trava((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Ruído de valor e Voronoi que se repetem na borda do bloco.
function vn(x, y, per, s) {
  const X = Math.floor(x), Y = Math.floor(y), u = suave(0, 1, x - X), v = suave(0, 1, y - Y), m = a => ((a % per) + per) % per, h = (a, b) => Nucleo.acaso(s, m(a), m(b));
  return (h(X, Y) * (1 - u) + h(X + 1, Y) * u) * (1 - v) + (h(X, Y + 1) * (1 - u) + h(X + 1, Y + 1) * u) * v;
}
const vfbm = (u, v, per, s, o = 3) => { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += a * vn(u * per, v * per, per, s + i); t += a; per *= 2; a *= .5; } return r / t; };
function voro(u, v, n, s) {
  let d1 = 9, d2 = 9, id = 0; const X = Math.floor(u * n), Y = Math.floor(v * n), m = a => ((a % n) + n) % n;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const a = m(X + i), b = m(Y + j), d = Math.hypot(X + i + .15 + .7 * Nucleo.acaso(s, a, b) - u * n, Y + j + .15 + .7 * Nucleo.acaso(s + 1, a, b) - v * n);
    if (d < d1) { d2 = d1; d1 = d; id = Nucleo.acaso(s + 2, a, b); } else if (d < d2) d2 = d;
  }
  return { d: d1, borda: d2 - d1, id };
}
const bisel = (u, v, l = .06) => suave(0, l, Math.min(u, v, 1 - u, 1 - v));
// Cada pintura devolve {c: cor, h: altura (vira normal), e: brilho especular, l: luz própria, a: alfa}.
const P = {};
const terra = (u, v) => {
  // Solo liso, com manchas largas e grão fino de baixo contraste: nada de pontos nem pedrinhas.
  const n = vfbm(u, v, 3, 11), m = vfbm(u, v, 8, 13), g = vfbm(u, v, 24, 15, 2);
  const c = mescla(hex('#5f403a'), hex('#865e4a'), trava((n * .65 + m * .35) * 1.8 - .4));
  return { c: mescla(c, hex(g > .5 ? '#9a7059' : '#4d332f'), Math.abs(g - .5) * .55), h: n * .25 + m * .2 + g * .12, e: .04 };
};
const rocha = (u, v) => {
  const w = vfbm(u, v, 3, 31), f = Math.sin((v * 3 + w * 1.3) * 6.283) * .5 + .5, k = voro(u + w * .08, v, 3, 41), r = suave(.0, .06, k.borda);
  return { c: mescla(mescla(hex('#565b73'), hex('#8589a0'), f * .45 + vfbm(u, v, 9, 33) * .55), hex('#3b3f55'), (1 - r) * .7), h: r * .6 + f * .15 + vfbm(u, v, 12, 35) * .25, e: .22 };
};
const relvaDe = (a, b, c, s) => (u, v) => { const n = vfbm(u, v, 6, s), f = vn(u * 24, v * 16, 48, s + 5); return { c: mescla(mescla(hex(a), hex(b), n), hex(c), suave(.62, .95, f) * .75), h: f * .5 + n * .5, e: .08 }; };
const ladoDe = (topo, s) => (u, v) => { const b = .7 + .13 * Math.sin(u * 6.283 * 2 + s) * vfbm(u, .2, 6, s) + .1 * vn(u * 13, 0, 13, s), t = suave(b - .015, b + .015, v), A = terra(u, v), B = topo(u, v); return { c: mescla(mescla(A.c, [0, 0, 0], .4 * suave(b - .16, b, v) * (1 - t)), B.c, t), h: A.h * (1 - t) + (B.h * .5 + .8) * t, e: .06 }; };
P.relva_topo = relvaDe('#23705f', '#429c78', '#86cb8c', 51); P.relva_lado = ladoDe(P.relva_topo, 3);
P.ouro_topo = relvaDe('#9c6129', '#c78e3b', '#e8c06a', 61); P.ouro_lado = ladoDe(P.ouro_topo, 5);
P.neve = (u, v) => { const n = vfbm(u, v, 4, 71); return { c: mescla(hex('#c9dcf2'), hex('#f6faff'), n), h: n, e: .35 }; }; P.neve_lado = ladoDe(P.neve, 7);
P.terra = terra; P.rocha = rocha;
P.lodo = (u, v) => { const n = vfbm(u, v, 4, 381), m = vfbm(u, v, 14, 383); return { c: mescla(mescla(hex('#1f3638'), hex('#3d5a4f'), trava((n * .7 + m * .3) * 1.8 - .4)), hex('#5c7560'), suave(.62, .85, m) * .5), h: n * .2 + m * .15, e: .2 }; };
P.casco = (u, v) => { const n = vfbm(u, v, 8, 391), junta = Math.min(u % .5, .5 - u % .5, v % .5, .5 - v % .5), r = Math.hypot(Math.min(u % .5, .5 - u % .5) - .07, Math.min(v % .5, .5 - v % .5) - .07); return { c: mescla(mescla(hex('#aab3c2'), hex('#dfe5ee'), n), hex('#4b5163'), Math.max(1 - suave(.008, .03, junta), 1 - suave(.018, .032, r))), h: suave(0, .04, junta) * .6 + n * .1, e: .55 }; };
P.solar_topo = (u, v) => { const g = Math.min(u % .25, .25 - u % .25, v % .25, .25 - v % .25), n = vfbm(u, v, 8, 401); return { c: g < .016 ? hex('#cfd8e6') : mescla(hex('#14306b'), hex('#2f67c4'), n * .7 + (u + v) * .15), h: g < .016 ? .6 : .3, e: .9 }; };
const painelGerador = (cor, claro) => (u, v) => { const b = P.casco(u, v), d = Math.hypot(u - .5, v - .52); return d < .2 ? { c: d < .12 ? hex(claro) : hex(cor), h: .25, e: .4, l: d < .12 ? .9 : .4 } : d < .27 ? { c: hex('#2b3042'), h: .7, e: .5 } : b; };
P.ger_carvite = painelGerador('#c2531c', '#ffc35c'); P.ger_veu = painelGerador('#5b2c9e', '#d6a8ff');
// Duas bocas e uma faixa azul: o refinador de duas linhas.
const refinador = aceso => (u, v) => { const boca = Math.min(Math.hypot(u - .28, v - .62), Math.hypot(u - .72, v - .62)); if (v > .16 && v < .26) return { c: hex('#59c8ff'), h: .5, e: .8, l: aceso ? .6 : .15 }; return boca < .15 ? { c: aceso ? hex(boca < .09 ? '#ffd873' : '#ff7a2a') : hex('#1c1b26'), h: 0, e: 0, l: aceso ? .9 : 0 } : boca < .2 ? { c: hex('#c47a4c'), h: 1.1, e: .6 } : P.casco(u, v); };
P.ref2_lado = refinador(false); P.ref2_aceso = refinador(true);
P.casco_luz = (u, v) => { const d = Math.max(Math.abs(u - .5), Math.abs(v - .5)), tela = d < .32, f = Math.sin(v * 6.283 * 6) > .2; return { c: tela ? (f ? hex('#9ff4ff') : hex('#2aa9c9')) : d < .4 ? hex('#2b3042') : hex('#aab3c2'), h: tela ? .2 : .6, e: .4, l: tela ? .9 : 0 }; };
P.barro = (u, v) => { const n = vfbm(u, v, 3, 351), m = vfbm(u, v, 9, 353), k = voro(u + n * .1, v, 3, 355), r = suave(0, .045, k.borda); return { c: mescla(mescla(hex('#8f452f'), hex('#c4714a'), trava((n * .6 + m * .4) * 1.8 - .4)), hex('#6a3022'), (1 - r) * .55), h: r * .35 + n * .3 + m * .2, e: .14 }; };
// Musgo por cima de outra pintura. Cada variação muda o desenho, a cobertura e desloca o fundo.
const cobrir = (base, k, teto) => (u, v) => {
  const U = base === 'rocha' ? (u + k * .31) % 1 : u, V = base === 'rocha' ? (v + k * .43) % 1 : v, A = P[base](U, V);
  const n = vfbm(u, v, 3 + k % 3, 361 + k * 17), f = vfbm(u, v, 20 + k * 4, 363 + k * 17, 2), verde = vfbm(u, v, 6, 367 + k * 17);
  const corte = typeof teto === 'function' ? teto(u, v) : teto, t = suave(corte - .09, corte + .09, n + (f - .5) * .45);
  const c = mescla(mescla(hex('#2b4f30'), hex('#5d8f3e'), verde), hex('#a6c95c'), suave(.55, .85, f) * .6);
  return { c: mescla(A.c, c, t), h: A.h * (1 - t) + (.55 + f * .45) * t, e: A.e * (1 - t) + .05 * t };
};
[.34, .52, .62, .43].forEach((q, k) => {
  P['musgo_topo' + (k || '')] = cobrir('rocha', k, q);
  // Nos lados o musgo escorre de cima, em alturas diferentes.
  P['musgo_lado' + (k || '')] = cobrir('rocha', k, (u, v) => q + .22 - v * .28);
});
for (const [nome, base] of [['tabua_musgo', 'tabua'], ['viga_musgo', 'viga'], ['casca_mar_musgo', 'casca_mar'], ['casca_rubra_musgo', 'casca_rubra']])
  [.52, .6, .46].forEach((q, k) => { P[nome + k] = (u, v) => cobrir(base, k, (a, b) => q + .14 - b * .2)(u, v); });
P.espinho = (u, v) => { const n = vfbm(u, v, 8, 371); return { c: mescla(hex('#d8cf8e'), hex('#fff6c4'), n), h: n, e: .25 }; };
P.espinho_ponta = (u, v) => ({ c: mescla(hex('#6b3a1c'), hex('#a8632c'), vfbm(u, v, 6, 373)), h: .8, e: .25 });
P.pedra = (u, v) => { const k = voro(u, v, 4, 81), r = suave(.02, .3, k.borda); return { c: mescla(hex('#33374a'), mescla(hex('#6c7189'), hex('#a3a6b8'), k.id * .7 + vfbm(u, v, 10, 83) * .3), suave(.02, .12, k.borda)), h: r, e: .2 }; };
P.areia = (u, v) => { const w = vfbm(u, v, 3, 91), f = Math.sin((v * 5 + w * 1.6 + Math.sin(u * 6.283) * .15) * 6.283) * .5 + .5; return { c: mescla(hex('#dcb877'), hex('#f6e2b0'), f * .5 + vfbm(u, v, 16, 93) * .5), h: f * .6, e: .12 }; };
P.cascalho = (u, v) => { const k = voro(u, v, 7, 101), r = suave(.02, .35, k.borda); return { c: mescla(hex('#3a3a48'), mescla(mescla(hex('#77707a'), hex('#b3a79f'), k.id), hex('#5f6f86'), k.id > .7 ? .7 : 0), suave(0, .14, k.borda)), h: r, e: .15 }; };
const casca = (a, b, c, s, fx) => (u, v) => { const w = vfbm(u, v * .5, 4, s), f = Math.abs(Math.sin((u * fx + w * .9) * 3.1416)), n = vfbm(u * 3 % 1, v, 6, s + 4); return { c: mescla(mescla(hex(a), hex(b), f * .7 + n * .3), hex(c), suave(.75, .9, vfbm(u, v, 3, s + 9)) * .8), h: f, e: .06 }; };
P.casca_mar = casca('#8d8270', '#d8cdb6', '#5fb3a1', 111, 5); P.casca_rubra = casca('#2f1c2c', '#6d4257', '#c5607a', 121, 7); P.casca_gelo = casca('#5c7189', '#b4c7da', '#eaf5ff', 131, 6);
const miolo = (a, b, borda, s) => (u, v) => { const x = u - .5, y = v - .5, d = Math.pow(Math.pow(Math.abs(x), 3.5) + Math.pow(Math.abs(y), 3.5), 1 / 3.5) * 2 + (vfbm(u, v, 3, s) - .5) * .12, f = Math.sin(d * 34) * .5 + .5; return { c: d > .86 ? hex(borda) : mescla(hex(a), hex(b), f * .7 + vfbm(u, v, 10, s + 2) * .3), h: d > .86 ? 1 : .5 + f * .2, e: .08 }; };
P.miolo_mar = miolo('#c39a68', '#ecd2a0', '#8d8270', 141); P.miolo_rubro = miolo('#a8555c', '#dd9a8c', '#3d2536', 151); P.miolo_gelo = miolo('#9fb6c8', '#e2eef5', '#5c7189', 161);
const tabuas = (a, b, s, n = 4) => (u, v) => { const l = Math.floor(v * n), f = v * n - l, o = Nucleo.acaso(s, l, 0), g = vn(u * 5 + o * 9, v * n * 7, 999, s + l), j = Math.abs(((u + o) % 1) - .5) < .012; const r = Math.min(suave(0, .1, f), suave(0, .1, 1 - f)) * (j ? .2 : 1); return { c: mescla(hex('#4a2f28'), mescla(hex(a), hex(b), g * .75 + o * .25), .25 + .75 * r), h: r * .8 + g * .15, e: .12 }; };
P.tabua = tabuas('#b07a4c', '#dfb07a', 171);
// Fundo idêntico à rocha em volta (cor, relevo e brilho), para o veio não destoar: o mineral está nas peças em volume e em poucos respingos.
// Na pedra, pontinhos redondos do minério: posições sorteadas por veio, com o brilho no alto de cada um.
const veioDe = (a, b, s, luz = 0, e = .7) => {
  const pontos = Array.from({ length: 11 }, (_, i) => [.07 + Nucleo.acaso(s, i, 1) * .86, .07 + Nucleo.acaso(s, i, 2) * .86, .022 + Nucleo.acaso(s, i, 3) ** 2 * .03]);
  return (u, v) => {
    const R = rocha(u, v); let g = 0, br = 0, sombra = 0, alto = 0;
    for (const [x, y, r] of pontos) { const d = Math.hypot(u - x, v - y); if (d > r * 1.7) continue; sombra = Math.max(sombra, suave(r * 1.7, r, d)); const q = suave(r, r * .72, d); if (q > g) { g = q; br = suave(r * .8, 0, Math.hypot(u - x + r * .25, v - y + r * .25)); alto = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)); } }
    return { c: mescla(mescla(R.c, [0, 0, 0], sombra * .35 * (1 - g)), mescla(hex(a), hex(b), br), g), h: R.h * (1 - g) + (.6 + alto * .5) * g, e: g ? e : R.e, l: g * luz * (.4 + .6 * br) };
  };
};
P.v_carvao = veioDe('#3b2660', '#b294f0', 181, .12); P.v_cobre = veioDe('#b4532f', '#ffb07a', 191); P.v_ferro = veioDe('#a98f8a', '#fbeee2', 201); P.v_prisma = veioDe('#1fae9f', '#c6fff2', 211, .9, 1); P.v_diamante = veioDe('#7fd4ff', '#ffffff', 215, .9, 1);
P.tijolo = (u, v) => { const l = Math.floor(v * 4), f = v * 4 - l, x = u * 2 + (l % 2) * .5, a = Math.floor(x) % 2, g = x - Math.floor(x), r = Math.min(suave(0, .12, f), suave(0, .12, 1 - f), suave(0, .06, g), suave(0, .06, 1 - g)); return { c: mescla(hex('#34384b'), mescla(hex('#74798f'), hex('#9a9eb2'), Nucleo.acaso(241, l, a) * .6 + vfbm(u, v, 9, 243) * .4), r), h: r, e: .22 }; };
P.forno_topo = (u, v) => { const A = P.tijolo(u, v); return Math.hypot(u - .5, v - .5) < .2 ? { c: hex('#1c1b26'), h: 0, e: 0 } : Math.hypot(u - .5, v - .5) < .27 ? { c: hex('#c47a4c'), h: 1.2, e: .6 } : A; };
P.bau_topo = (u, v) => Math.abs(u - .27) < .05 || Math.abs(u - .73) < .05 || !bisel(u, v, .001) || Math.min(u, v, 1 - u, 1 - v) < .1 ? { c: hex('#c67b4a'), h: 1.1, e: .75 } : tabuas('#40304e', '#6d5278', 251, 5)(u, v);
P.bau_lado = (u, v) => { const r = Math.hypot(u - .5, v - .52); if (r < .1) return { c: hex('#8ff0dc'), h: 1.4, e: 1, l: .35 }; if (r < .16 || Math.abs(v - .56) < .025) return { c: hex('#c67b4a'), h: 1.2, e: .75 }; return P.bau_topo(u, v); };
P.lanterna = (u, v) => { const b = u > .4 && u < .6 && v > .16 && v < .47; return b ? { c: mescla(hex('#ff8a2e'), hex('#fff0b8'), suave(.12, 0, Math.hypot(u - .5, v - .3))), h: .5, e: 0, l: 1.6 } : { c: hex('#3b3344'), h: 1, e: .7 }; };
P.vidro = (u, v) => { const m = Math.min(u, v, 1 - u, 1 - v), t = Math.abs(u - v - .18) < .025 && u > .35 && u < .8; return { c: m < .05 ? hex('#bfe6ea') : hex('#ffffff'), h: 1, e: 1, a: m < .05 || t ? 1 : 0 }; };
P.gelo = (u, v) => { const k = voro(u, v, 3, 261), r = suave(0, .05, k.borda); return { c: mescla(hex('#e6f7ff'), mescla(hex('#6fb2dc'), hex('#a5d8f0'), vfbm(u, v, 4, 263)), r), h: r, e: 1 }; };
P.agua = () => ({ c: hex('#2f8fa3'), h: 0, e: 1 }); P.magma = () => ({ c: hex('#ff7a2a'), h: 0, e: 0, l: 1 });
P.matriz = (u, v) => { const k = voro(u, v, 4, 271), r = suave(0, .08, k.borda); return { c: mescla(hex('#7a4bd0'), mescla(hex('#15131f'), hex('#2c2840'), k.id), r), h: r, e: .4, l: (1 - r) * .25 }; };
// Viga: montantes nas bordas, miolo rebaixado de tábuas em pé e cintas de ferro, que se emendam entre blocos empilhados.
P.viga = (u, v) => {
  const borda = Math.min(u, 1 - u), cinta = Math.min(v, 1 - v);
  if (cinta < .14) { const n = vfbm(u, v, 9, 283), prego = Math.hypot(borda - .085, cinta - .07) < .032; return prego ? { c: hex('#d9995f'), h: 1.3, e: .8 } : { c: mescla(hex('#1f1c26'), hex('#4a4350'), n * .6 + suave(0, .05, Math.min(cinta, .14 - cinta)) * .4), h: .85 + n * .1, e: .55 }; }
  const moldura = borda < .15, A = tabuas(moldura ? '#6a4532' : '#3f281f', moldura ? '#a27352' : '#6b4734', moldura ? 285 : 281, moldura ? 1 : 3)(v, u), sombra = moldura ? 1 : suave(.15, .24, borda) * suave(.14, .22, cinta);
  return { c: mescla([0, 0, 0], A.c, .6 + .4 * sombra), h: moldura ? .75 + A.h * .25 : (.15 + A.h * .3) * (.5 + .5 * sombra), e: .1 };
};
P.catre = (u, v) => { if (v < .38 && u > -1) { const f = vfbm(u, v, 5, 291); return { c: v < .14 ? hex('#6d4a38') : mescla(hex('#b8506a'), hex('#e58296'), f), h: f, e: .05 }; } const f = Math.sin((u + v) * 25) * .5 + .5, n = v > .72; return { c: n ? mescla(hex('#efe6d2'), hex('#ffffff'), f * .4) : mescla(hex('#b8506a'), hex('#e58296'), f * .5 + vfbm(u, v, 6, 5) * .5), h: n ? 1 : f * .5, e: .05 }; };
P.arada = (u, v) => { const f = Math.sin(v * 6.283 * 4) * .5 + .5, A = terra(u, v); return { c: mescla(mescla(A.c, [0, 0, 0], .35), A.c, f), h: f, e: .05 }; };
P.basalto = (u, v) => { const k = voro(u, v, 3, 301); return { c: mescla(hex('#8a6cff'), mescla(hex('#17131f'), hex('#3a2f52'), k.id), suave(0, .035, k.borda)), h: k.id, e: 1 }; };
P.lume = (u, v) => { const k = voro(u, v, 3, 311), r = suave(0, .14, k.borda); return { c: mescla(hex('#4b3f7a'), mescla(hex('#7ff0ff'), hex('#d9c2ff'), k.id), r), h: r, e: .8, l: r * 1.1 }; };
// Porta: duas folhas empilhadas, com moldura, almofadas e uma janela vazada em cima.
const porta = cima => (u, v) => {
  const A = tabuas('#8a5560', '#b57680', 321, 4)(v, u), escuro = { c: hex('#4b2b3a'), h: 1.15, e: .15 };
  const lado = Math.min(u, 1 - u), borda = lado < .13 || (cima ? v > .87 : v < .13) || (cima ? v < .07 : v > .93);
  if (!cima && Math.hypot(u - .78, v - .9) < .07) return { c: hex('#f0b45c'), h: 1.5, e: .9 };
  if (borda) return escuro;
  if (cima) {
    const x = (u - .13) / .74, y = (v - .28) / .5;
    if (x > 0 && x < 1 && y > 0 && y < 1) return x < .09 || x > .91 || y < .1 || y > .9 || Math.abs(x - .5) < .045 || Math.abs(y - .5) < .055 ? { c: hex('#d39a5c'), h: 1.3, e: .6 } : { c: hex('#2a1a2a'), h: 0, e: 0, a: 0 };
    return Math.abs(v - .17) < .025 ? escuro : A;
  }
  const almofada = Math.abs(u - .5) < .25 && (Math.abs(v - .37) < .15 || Math.abs(v - .7) < .09), aro = almofada && (Math.abs(u - .5) > .2 || Math.abs(v - .37) > .11 && v < .53 || Math.abs(v - .7) > .06 && v > .6);
  return aro ? { c: hex('#5d3645'), h: .45, e: .1 } : almofada ? { c: mescla(A.c, hex('#d99aa0'), .25), h: .9, e: .15 } : A;
};
P.porta = porta(false); P.porta_cima = porta(true);
P.catre_manta = (u, v) => { const t = vfbm(u, v, 16, 331), f = (Math.floor(u * 16) + Math.floor(v * 16)) % 2, l = Math.abs((u * 2 % 1) - .5) < .07 || Math.abs((v * 2 % 1) - .5) < .07; return { c: mescla(mescla(hex('#a8435f'), hex('#d0667c'), t * .7 + f * .15), hex('#f0b45c'), l ? .28 : 0), h: f * .12 + t * .2, e: .04 }; };
P.catre_lencol = (u, v) => { const t = vfbm(u, v, 5, 341), f = vfbm(u, v, 32, 343, 2); return { c: mescla(hex('#d9d0e8'), hex('#fbf6ff'), t * .7 + f * .3), h: t * .25 + f * .08, e: .08 }; };
P.espinheiro = (u, v) => { const f = Math.abs(Math.sin(u * 6.283 * 3)), n = vfbm(u, v, 9, 377); return { c: mescla(mescla(hex('#2f6b3a'), hex('#6fae4e'), f), hex('#a8c96a'), suave(.66, .9, n) * .6), h: f * .75 + n * .25, e: .12 }; };

// Plantas, folhas e cristais: desenhadas em canvas, com alfa.
const D = {}; const folhas = (cs, s, larg, comp, n) => c => {
  const r = Nucleo.sorteio(s);
  for (let i = 0; i < n; i++) { const x = r() * DESENHO, y = r() * DESENHO, a = r() * 6.28, k = cs[Math.min(cs.length - 1, i / n * cs.length | 0)]; for (const dx of [-DESENHO, 0, DESENHO]) for (const dy of [-DESENHO, 0, DESENHO]) { c.save(); c.translate(x + dx, y + dy); c.rotate(a); c.fillStyle = k; c.beginPath(); c.ellipse(0, 0, comp, larg, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-comp, 0); c.lineTo(comp, 0); c.stroke(); c.restore(); } }
};
D.folha_mar = folhas(['#1f6f6a', '#2f9384', '#4dbb9b', '#8be0b4'], 1, 4.2, 7.5, 74);
D.folha_rubra = folhas(['#7d2347', '#b83a5c', '#e2607a', '#ff9d92'], 2, 3, 8.5, 86);
D.folha_gelo = folhas(['#4b7397', '#7aa6c6', '#b3d6ea', '#f1fbff'], 3, 1.8, 8, 120);
const laminas = (cs, s, n, alt) => c => { const r = Nucleo.sorteio(s); for (let i = 0; i < n; i++) { const x = 6 + r() * 52, d = (r() - .5) * 26, h = alt * (.55 + r() * .45) * DESENHO, w = 1.6 + r() * 2; c.fillStyle = cs[i % cs.length]; c.beginPath(); c.moveTo(x - w, DESENHO); c.quadraticCurveTo(x - w + d * .2, DESENHO - h * .6, x + d, DESENHO - h); c.quadraticCurveTo(x + w + d * .3, DESENHO - h * .5, x + w, DESENHO); c.fill(); } };
// forma: quantas folhas, altura no desenho, largura, abertura para os lados e de quantas em quantas há espiga (0 = nenhuma).
const relvado = ([fundo, meio, ponta], semente, forma) => c => {
  if (forma) return relvadoForma(c, [fundo, meio, ponta], semente, forma);
  const r = Nucleo.sorteio(semente);
  for (let i = 0; i < 26; i++) {
    const tras = i < 11, x = 9 + r() * 46, h = (tras ? 20 + r() * 16 : 24 + r() * 26), d = (x - 32) * .45 + (r() - .5) * 16, w = 1 + r() * .9, g = c.createLinearGradient(0, DESENHO, 0, DESENHO - h);
    g.addColorStop(0, fundo); g.addColorStop(tras ? 1 : .55, meio); if (!tras) g.addColorStop(1, ponta); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - w, DESENHO); c.quadraticCurveTo(x - w * .3, DESENHO - h * .7, x + d, DESENHO - h); c.quadraticCurveTo(x + w * .9, DESENHO - h * .6, x + w, DESENHO); c.fill();
    if (i % 9 === 4) { c.fillStyle = ponta; c.beginPath(); c.ellipse(x + d, DESENHO - h, 1.5, 3, d * .04, 0, 7); c.fill(); }
  }
};
function relvadoForma(c, [fundo, meio, ponta], semente, { folhas, h: [h0, h1], w: [w0, w1], abre, espiga }) {
  const r = Nucleo.sorteio(semente);
  for (let i = 0; i < folhas; i++) {
    const tras = i < folhas * .42, x = 9 + r() * 46, h = tras ? h0 * .85 + r() * (h1 - h0) * .6 : h0 + r() * (h1 - h0), d = (x - 32) * abre + (r() - .5) * 16 * (abre + .3), w = w0 + r() * (w1 - w0), g = c.createLinearGradient(0, DESENHO, 0, DESENHO - h);
    g.addColorStop(0, fundo); g.addColorStop(tras ? 1 : .55, meio); if (!tras) g.addColorStop(1, ponta); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - w, DESENHO); c.quadraticCurveTo(x - w * .3, DESENHO - h * .7, x + d, DESENHO - h); c.quadraticCurveTo(x + w * .9, DESENHO - h * .6, x + w, DESENHO); c.fill();
    if (espiga && i % espiga === 0) { c.fillStyle = ponta; c.beginPath(); c.ellipse(x + d, Math.max(3, DESENHO - h), 1.5, 3, d * .04, 0, 7); c.fill(); }
  }
}
const CAPIM_BAIXO = { folhas: 36, h: [34, 60], w: [1.6, 2.8], abre: .35, espiga: 0 }, CAPIM_ALTO = { folhas: 30, h: [34, 62], w: [.9, 1.7], abre: .22, espiga: 4 };
for (const [k, cores, s] of [['capim', ['#1f6656', '#429c78', '#9bdc97'], 4], ['capim_ouro', ['#86511f', '#c78e3b', '#f3d27e'], 5]]) {
  D[k] = relvado(cores, s); D[k + '_baixo'] = relvado(cores, s + 5, CAPIM_BAIXO); D[k + '_alto'] = relvado(cores, s + 7, CAPIM_ALTO);
}
{ // matos por bioma
const oval = (c, x, y, rx, ry, g, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, g, 0, 7); c.fill(); };
const trevo = (c, x, y, t, k, l) => { for (let i = 0; i < 3; i++) { const g = i * 2.094 - 1.57; oval(c, x + Math.cos(g) * t, y + Math.sin(g) * t, t, t * .82, g, k); } oval(c, x, y, t * .35, t * .35, 0, l); };
D.trevo = c => { const r = Nucleo.sorteio(31); for (let i = 0; i < 22; i++) trevo(c, 10 + r() * 44, 10 + r() * 44, 4 + r() * 2.2, ['#8fce7a', '#aee08c', '#c6ec9c'][i % 3], '#e8ffc8'); for (let i = 0; i < 6; i++) { const x = 14 + r() * 36, y = 14 + r() * 36; oval(c, x, y, 2.6, 2.6, 0, '#ffffff'); oval(c, x, y, 1, 1, 0, '#f2c55c'); } };
D.trevo_lado = c => { const r = Nucleo.sorteio(33); for (let i = 0; i < 7; i++) { const x = 8 + r() * 48, y = 26 + r() * 24; talo(c, x, 64, y, '#2f8a72', 2, (r() - .5) * 6); trevo(c, x, y, 5, i % 2 ? '#aee08c' : '#c6ec9c', '#e8ffc8'); if (i % 3 === 0) oval(c, x + 2, y - 5, 3, 3, 0, '#ffffff'); } };
D.junco = c => { const r = Nucleo.sorteio(35); for (let i = 0; i < 4; i++) { const x = 16 + i * 11 + r() * 4, y = 6 + r() * 16, d = (r() - .5) * 10; talo(c, x, 64, y, i % 2 ? '#4f9c72' : '#6fb586', 2.4, d); oval(c, x + d * .5, y + 8, 3, 8, 0, '#7a4a2a'); oval(c, x + d * .5 - 1, y + 6, 1, 4, 0, '#b07a4c'); talo(c, x + d * .5, y + 1, y - 5, '#d9c99a', 1.2); } for (let i = 0; i < 5; i++) talo(c, 12 + r() * 40, 64, 34 + r() * 16, '#3f8d6a', 2, (r() - .5) * 26); };
D.samambaia = c => { const r = Nucleo.sorteio(37); for (const [ex, ey] of [[6, 36], [16, 22], [34, 16], [50, 24], [59, 40]]) { const k = ['#8e2f45', '#b4455a', '#d0636b'][(r() * 3) | 0]; c.strokeStyle = k; c.lineWidth = 2; c.beginPath(); c.moveTo(32, 64); c.quadraticCurveTo(32 + (ex - 32) * .25, ey - 8, ex, ey); c.stroke(); for (let q = 1; q < 8; q++) { const t = q / 8, u = 1 - t, x = u * u * 32 + 2 * u * t * (32 + (ex - 32) * .25) + t * t * ex, y = u * u * 64 + 2 * u * t * (ey - 8) + t * t * ey, w = 6.5 * (1 - t * .7); oval(c, x - w * .7, y + 1, w * .8, 1.9, .5, k); oval(c, x + w * .7, y + 1, w * .8, 1.9, -.5, k); } } };
D.tufo_gelo = c => { const r = Nucleo.sorteio(39); for (let i = 0; i < 16; i++) { const x = 14 + r() * 36, h = 12 + r() * 20, d = (x - 32) * .7 + (r() - .5) * 6; c.fillStyle = ['#5f9fc4', '#8cc6e0', '#b4e0f0'][i % 3]; c.beginPath(); c.moveTo(x - 2.4, 64); c.lineTo(x + d, 64 - h); c.lineTo(x + 2.4, 64); c.fill(); oval(c, x + d, 64 - h, 1.7, 1.7, 0, '#ffffff'); } };
D.capim_seco = c => { const r = Nucleo.sorteio(41); for (let i = 0; i < 9; i++) { const x = 24 + r() * 16, y = 20 + r() * 26, d = 14 + r() * 22; c.strokeStyle = ['#a07c3e', '#c29b55', '#e0c078'][i % 3]; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 64); c.quadraticCurveTo(x + d * .15, y - 6, x + d * .8, y + 6); c.stroke(); } };
D.grama_praia = c => { const r = Nucleo.sorteio(43); for (let i = 0; i < 13; i++) { const x = 26 + r() * 12, h = 14 + r() * 18, d = (r() - .5) * 40; c.fillStyle = ['#6f9c5c', '#93ba6e', '#c3d68c'][i % 3]; c.beginPath(); c.moveTo(x - 1.8, 64); c.quadraticCurveTo(x, 64 - h * .8, x + d, 64 - h); c.quadraticCurveTo(x + 2, 64 - h * .7, x + 1.8, 64); c.fill(); } };
D.musgo_lume = c => { const r = Nucleo.sorteio(45); for (let i = 0; i < 60; i++) { const g = r() * 6.28, d = Math.sqrt(r()) * 22; oval(c, 32 + Math.cos(g) * d * 1.15, 32 + Math.sin(g) * d * .9, 3 + r() * 4, 3 + r() * 3, g, ['#1c6660', '#2a8a7a', '#3aa892'][i % 3]); } for (let i = 0; i < 16; i++) { const g = r() * 6.28, d = Math.sqrt(r()) * 18; oval(c, 32 + Math.cos(g) * d, 32 + Math.sin(g) * d, 1.4, 1.4, 0, '#b9fff0'); } };
}
const bola = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, b); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const talo = (c, x, y0, y1, k, w = 3, d = 0) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + d, (y0 + y1) / 2, x + d * .5, y1); c.stroke(); };
const flor = (a, b, m, n) => c => { talo(c, 32, 64, 26, '#2f8a72', 3, 6); c.fillStyle = '#5cb98a'; c.beginPath(); c.ellipse(24, 50, 9, 3.4, .5, 0, 7); c.ellipse(43, 45, 9, 3.4, -.6, 0, 7); c.fill(); for (let i = 0; i < n; i++) { c.save(); c.translate(35, 22); c.rotate(i / n * 6.283); c.fillStyle = i % 2 ? a : b; c.beginPath(); c.ellipse(9, 0, 9, 4.6, 0, 0, 7); c.fill(); c.restore(); } bola(c, 35, 22, 5, m, '#fff'); };
D.flor_ambar = flor('#ff9f3a', '#ffc861', '#8a3b1c', 8); D.flor_lilas = flor('#9a7bff', '#d0b6ff', '#5fe8ff', 5);
D.brasa_flor = flor('#d8362a', '#ff7a52', '#4a1010', 6); D.sol_seco = flor('#f4c02a', '#ffe478', '#7a4a10', 10); D.estrela_gelo = flor('#cfe4ff', '#ffffff', '#6fa8e0', 6); D.flor_fel = flor('#7fc41c', '#d2ff6a', '#24400a', 5); D.flor_abissal = flor('#22cbe0', '#a8fbff', '#2a1a6a', 7);
D.cogumelo = c => { for (const [x, y, r] of [[30, 30, 15], [48, 44, 9], [14, 47, 8]]) { talo(c, x, 64, y, '#e8dcf0', r * .45, 2); c.fillStyle = '#2bb7c9'; c.beginPath(); c.ellipse(x, y, r, r * .72, 0, Math.PI, 0); c.fill(); c.fillStyle = '#c8fbff'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(x + i * r * .5, y - r * .32 - (i ? 0 : r * .15), r * .13, 0, 7); c.fill(); } } };
D.cogu_pao = c => { for (const [x, y, w] of [[28, 34, 20], [48, 50, 10]]) { talo(c, x, 64, y, '#efe0c0', w * .45, 1); c.fillStyle = '#eed9ad'; c.fillRect(x - w * .8, y - 2, w * 1.6, 5); c.fillStyle = '#a8682f'; c.beginPath(); c.ellipse(x, y - 2, w, w * .62, 0, Math.PI, 0); c.fill(); } };
D.cogu_amargo = c => { for (const [x, y, w] of [[30, 34, 14], [48, 46, 8]]) { talo(c, x, 64, y, '#e8dcf0', w * .35, -3); c.fillStyle = '#6a2f96'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - w * 1.7); c.lineTo(x + w, y); c.fill(); c.fillStyle = '#cdf25a'; for (const [a, b] of [[-.35, -.35], [.3, -.6], [.45, -.15], [-.05, -1.1]]) { c.beginPath(); c.arc(x + a * w, y + b * w, w * .14, 0, 7); c.fill(); } } };
const moita = f => c => { const r = Nucleo.sorteio(9); for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 24; c.fillStyle = ['#23705f', '#378f74', '#63bd8c'][i % 3]; c.beginPath(); c.ellipse(32 + Math.cos(a) * d, 40 + Math.sin(a) * d * .85, 7, 4, a, 0, 7); c.fill(); } if (f) for (const [x, y] of [[20, 34], [34, 26], [45, 38], [28, 46], [40, 52], [16, 48]]) bola(c, x, y, 4.6, '#8c1f5e', '#ff86b4'); };
D.arbusto = moita(true); D.arbusto_vazio = moita(false);
for (let i = 0; i < 4; i++) D['grao' + i] = c => { const r = Nucleo.sorteio(20 + i), h = [14, 28, 44, 52][i]; for (let k = 0; k < 9; k++) { const x = 7 + k * 6.3, y = 64 - h * (.8 + r() * .25); talo(c, x, 64, y, i > 2 ? '#d9a441' : '#5cb98a', 2.4, (r() - .5) * 8); if (i > 1) { c.fillStyle = i > 2 ? '#ffd87a' : '#a6e0a0'; for (let q = 0; q < 4; q++) { c.beginPath(); c.ellipse(x + (q % 2 ? 2.4 : -2.4), y + q * 3.4, 2.6, 2, .6, 0, 7); c.fill(); } } } };
const canteiro = (fundo, escuro, pontos) => (u, v) => { const f = Math.sin(v * 6.283 * 4) * .5 + .5, A = terra(u, v); let c = mescla(mescla(A.c, fundo, escuro), A.c, f * (1 - escuro)); if (pontos && Nucleo.acaso(91, u * 22 | 0, v * 22 | 0) < .09) c = hex('#d9c07a'); return { c, h: f, e: escuro > .4 ? .35 : .05 }; };
P.arada_umida = canteiro([0, 0, 0], .62, false); P.arada_adubo = canteiro([0, 0, 0], .35, true); P.arada_adubo_umida = canteiro([0, 0, 0], .62, true);
const folhagem = (c, s, n, alt, cor) => { const r = Nucleo.sorteio(s); for (let i = 0; i < n; i++) { const x = 8 + r() * 48; talo(c, x, 64, 64 - alt * (.5 + r() * .5), cor, 2.6, (r() - .5) * 14); c.fillStyle = cor; c.beginPath(); c.ellipse(x + (r() - .5) * 8, 64 - alt * r(), 5, 3, r() * 3, 0, 7); c.fill(); } };
for (let i = 0; i < 4; i++) {
  D['cen' + i] = c => { folhagem(c, 40 + i, 5 + i * 2, 12 + i * 9, '#4fae6d'); if (i === 3) for (const x of [14, 32, 50]) { c.fillStyle = '#f08a2c'; c.beginPath(); c.moveTo(x - 6, 50); c.lineTo(x + 6, 50); c.lineTo(x, 64); c.fill(); } };
  D['bat' + i] = c => { folhagem(c, 50 + i, 7 + i * 3, 10 + i * 7, '#3f8f62'); if (i === 3) { for (const x of [16, 34, 50]) bola(c, x, 58, 7, '#a9733f', '#e3bd7f'); for (const x of [22, 44]) bola(c, x, 32, 4, '#d9c8f0', '#ffffff'); } };
  D['abo' + i] = c => { folhagem(c, 60 + i, 5 + i, 10 + i * 5, '#3d9a5c'); if (i === 2) bola(c, 34, 52, 10, '#6f9a35', '#b8d86a'); if (i === 3) { bola(c, 32, 47, 18, '#c2621a', '#ffa640'); for (const x of [24, 40]) talo(c, x, 62, 33, '#a84f14', 2, x < 32 ? -5 : 5); talo(c, 32, 30, 22, '#4c7a35', 4, 3); } };
  D['alg' + i] = c => { folhagem(c, 70 + i, 4 + i, 14 + i * 11, '#6f9a58'); if (i >= 2) { const r = Nucleo.sorteio(80); for (let k = 0; k < (i === 3 ? 7 : 4); k++) { const x = 12 + r() * 40, y = 14 + r() * 30; bola(c, x, y, i === 3 ? 7 : 3, '#d8d2e4', '#ffffff'); } } };
}
//@@LAVA_TEXTURA@@
//@@OBJETOS_TEXTURAS@@
//@@PLANTAS_TEXTURAS@@
//@@MINERIO_TEXTURA@@
//@@FRENTES_TEXTURAS@@
D.folha_fruta = c => { c.drawImage(telas[Nucleo.T.folha_mar], 0, 0, 64, 64); for (const [x, y] of [[18, 20], [44, 30], [28, 48]]) { bola(c, x, y, 8, '#a8202c', '#ff7b72'); talo(c, x, y - 7, y - 12, '#4c7a35', 2, 2); } };
D.muda = c => { talo(c, 32, 64, 26, '#8a5f42', 4, 3); for (const [x, y, rr] of [[24, 30, 9], [42, 28, 9], [33, 18, 11]]) bola(c, x, y, rr, '#2f8a62', '#8fe0a8'); bola(c, 40, 30, 3.5, '#a8202c', '#ff7b72'); };
D.alga = c => { for (const [x, l, f, cor] of [[20, 5, 0, '#1f7a4c'], [34, 6, 2.2, '#2f9a5a'], [46, 4, 4.1, '#17603f']]) { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); for (let y = 66; y >= -2; y -= 4) c.lineTo(x + Math.sin(y / 11 + f) * 6, y); c.stroke(); for (let y = 8; y < 60; y += 12) { c.fillStyle = cor; c.beginPath(); c.ellipse(x + Math.sin(y / 11 + f) * 6 + (y % 24 ? 6 : -6), y, 6, 3, y % 24 ? -.6 : .6, 0, 7); c.fill(); } } };
D.capim_mar = c => { for (let i = 0; i < 9; i++) talo(c, 8 + i * 6, 64, 26 + (i * 17 % 22), i % 2 ? '#3fae6a' : '#2a8a5c', 3, (i % 3 - 1) * 6); };
D.coral = c => { for (const [x, y, dx, cor] of [[30, 26, -16, '#e8576f'], [34, 20, 4, '#ff8a5c'], [36, 32, 18, '#d94c9a']]) { c.strokeStyle = cor; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(32, 66); c.quadraticCurveTo(32 + dx * .2, 44, 32 + dx, y); c.stroke(); c.lineWidth = 4; for (const l of [-9, 9]) { c.beginPath(); c.moveTo(32 + dx * .55, (y + 50) / 2); c.lineTo(32 + dx * .55 + l, y + 6); c.stroke(); bola(c, 32 + dx * .55 + l, y + 6, 3, cor, '#ffd9c2'); } bola(c, 32 + dx, y, 4, cor, '#ffd9c2'); } };
D.corda = c => { for (let y = -8; y < 72; y += 8) { c.fillStyle = y / 8 % 2 ? '#c79a63' : '#e4c08c'; c.beginPath(); c.ellipse(32, y, 5.6, 6.4, .6, 0, 7); c.fill(); } };
D.cristal = c => { for (const [x, w, h, d, a, b] of [[20, 7, 34, -9, '#3b9fd6', '#a9ecff'], [45, 7, 38, 9, '#7a5be0', '#d6c4ff'], [32, 9, 56, 1, '#39c9d9', '#e8ffff']]) { c.fillStyle = a; c.beginPath(); c.moveTo(x - w, 64); c.lineTo(x - w + d, 64 - h * .75); c.lineTo(x + d, 64 - h); c.lineTo(x + w + d, 64 - h * .75); c.lineTo(x + w, 64); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(x - w, 64); c.lineTo(x - w + d, 64 - h * .75); c.lineTo(x + d, 64 - h); c.lineTo(x + d * .6, 64 - h * .6); c.lineTo(x, 64); c.fill(); } };
const BRILHA = { musgo_lume: .35, cogumelo: .9, cristal: 1, flor_lilas: .5, estrela_gelo: .35, flor_fel: .35, flor_abissal: .8 };

const telas = [], corMedia = []; // preenchidas por carga.js
// Uma textura de cada vez, sem depender da página: as pintadas em código (P) rodam em Workers, e as desenhadas (D) recebem um canvas. Quem chama é carga.js.
function pintarUma(k, c) {
  const nome = Nucleo.TEX[k], cor = new Uint8Array(TS * TS * 4), nrm = new Uint8Array(TS * TS * 4), alt = new Float32Array(TS * TS), fundo = new Uint8Array(TS * TS);
  let img, m = [0, 0, 0], q = 0; const esp = new Float32Array(TS * TS), luz = new Float32Array(TS * TS);
  if (D[nome]) {
    c.scale(TS / DESENHO, TS / DESENHO); D[nome](c); img = c.getImageData(0, 0, TS, TS);
    for (let i = 0; i < TS * TS; i++) { const a = img.data[i * 4 + 3]; if (a > 127) { for (let e = 0; e < 3; e++) m[e] += img.data[i * 4 + e]; q++; } alt[i] = (img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2]) / 765; luz[i] = BRILHA[nome] || 0; esp[i] = nome === 'cristal' ? .9 : .08; }
    // Cor média atrás do transparente, para o mipmap não puxar preto na borda.
    for (let i = 0; i < TS * TS; i++) if (img.data[i * 4 + 3] < 8) for (let e = 0; e < 3; e++) img.data[i * 4 + e] = m[e] / q;
  } else {
    img = { data: new Uint8ClampedArray(TS * TS * 4) };
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
      const i = y * TS + x, o = P[nome]((x + .5) / TS, 1 - (y + .5) / TS);
      // Grão fino: é o que dá nitidez de perto e some sozinho ao longe (mipmap).
      const grao = nome === 'vidro' ? 0 : Nucleo.acaso(977 + k, x, y) - .5; alt[i] = o.h + grao * .05; esp[i] = o.e; luz[i] = o.l || 0;
      for (let e = 0; e < 3; e++) { const v = trava(o.c[e] * (1 + grao * .11)) * 255; img.data[i * 4 + e] = v; m[e] += v; } img.data[i * 4 + 3] = (o.a ?? 1) * 255; q++;
    }
  }
  // Profundidade para o relevo: 0 na superfície. Textura quase plana afunda pouco.
  let lo = 9, hi = -9; if (!D[nome]) for (const h of alt) { lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const faixa = Math.max(hi - lo, .7);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const i = y * TS + x, j = ((TS - 1 - y) * TS + x) * 4, w = v => (v + TS) % TS, dx = alt[y * TS + w(x + 1)] - alt[y * TS + w(x - 1)], dy = alt[w(y - 1) * TS + x] - alt[w(y + 1) * TS + x];
    for (let e = 0; e < 4; e++) cor[j + e] = img.data[i * 4 + e];
    fundo[j / 4] = D[nome] ? 0 : trava((hi - alt[i]) / faixa) * 255;
    nrm[j] = trava(.5 - dx * .75 * TS / DESENHO) * 255; nrm[j + 1] = trava(.5 - dy * .75 * TS / DESENHO) * 255; nrm[j + 2] = trava(esp[i]) * 255; nrm[j + 3] = trava(luz[i] / 2) * 255;
  }
  return { k, pontos: img.data, cor, nrm, fundo, media: m.map(v => (v / q / 255) ** 2) };
}
function pontosRuido() {
  const n = 256, d = new Uint8Array(n * n * 4), r = Nucleo.sorteio(5);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, u = x / n, v = y / n; d[i] = vfbm(u, v, 4, 401, 5) * 255; d[i + 1] = vfbm(u, v, 9, 411, 4) * 255; d[i + 2] = trava(voro(u, v, 12, 421).borda * 1.4) * 255; d[i + 3] = r() * 255; }
  return d;
}
function montarTexturas(cor, nrm, fundo, ruido) {
  [U.uTex.value, U.uNrm.value, U.uAlt.value] = [cor, nrm, fundo].map(d => { const t = new THREE.DataArrayTexture(d, TS, TS, Nucleo.TEX.length); t.format = d === fundo ? THREE.RedFormat : THREE.RGBAFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; });
  LAVA_IMAGENS.forEach((src, i) => new THREE.TextureLoader().load(src, tx => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; U[i ? 'uLava2' : 'uLava'].value = tx; }));
  const t = U.uRuido.value = new THREE.DataTexture(ruido, 256, 256); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
}

/* ====================== SHADERS ====================== */
const QUAL = {
  baixa: { nome: 'Baixa', relevo: 8, dist: 5, longe: 208, sombra: 1024, tapas: 4, nuv: 10, ssr: 0, vel: 6, escala: .7, mato: false, sombraCada: 3, fxaa: false },
  media: { nome: 'Média', relevo: 12, dist: 7, longe: 304, sombra: 1536, tapas: 6, nuv: 14, ssr: 14, vel: 10, escala: .8, mato: true, sombraCada: 2, fxaa: true },
  alta: { nome: 'Alta', relevo: 18, dist: 9, longe: 400, sombra: 2048, tapas: 9, nuv: 20, ssr: 24, vel: 16, escala: 1, mato: true, sombraCada: 2, fxaa: true },
  ultra: { nome: 'Ultra', relevo: 28, dist: 13, longe: 480, sombra: 2048, tapas: 14, nuv: 28, ssr: 40, vel: 24, escala: 1, mato: true, sombraCada: 2, fxaa: true },
};
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const U = {
  uTempo: { value: 0 }, uSol: { value: v3(0, 1, 0) }, uLuz: { value: v3(0, 1, 0) }, uLuzCor: { value: v3() }, uSolCor: { value: v3() }, uAmb: { value: v3() }, uZen: { value: v3() }, uHor: { value: v3() }, uPor: { value: v3() },
  uNev: { value: .008 }, uBruma: { value: 0 }, uFecha: { value: 0 }, uCob: { value: 0 }, uMolha: { value: 0 }, uPingo: { value: 0 }, uCorT: { value: v3() }, uCam: { value: v3() }, uSM: { value: new THREE.Matrix4() }, uSombra: { value: null }, uLava: { value: null }, uLava2: { value: null }, uTex: { value: null }, uNrm: { value: null }, uAlt: { value: null }, uRelevo: { value: 1 }, uRuido: { value: null },
  uMao: { value: 0 }, uMaoP: { value: v3() }, uCorte: { value: new THREE.Vector3(0, 0, -1) }, uAgua: { value: 0 }, uNoite: { value: 0 }, uCeuCam: { value: 1 }, uCena: { value: null }, uProf: { value: null }, uRes: { value: new THREE.Vector2() }, uPV: { value: new THREE.Matrix4() }, uIPV: { value: new THREE.Matrix4() }, uSombraTx: { value: 1 / 2048 },
  uMgN: { value: 0 }, uMgP: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) }, uMgC: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) }, // luzes de magia (src/frentes/45-magias-d-desenho.js): lugar e 1/raio², cor. Zero acesas: nada muda
};
const COMUM = /* glsl */`
precision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;
uniform float uTempo,uNev,uBruma,uFecha,uCob,uMolha,uPingo,uAgua,uNoite,uCeuCam,uSombraTx,uMao; uniform vec3 uCorT; uniform vec3 uSol,uLuz,uLuzCor,uSolCor,uAmb,uZen,uHor,uPor,uCam,uMaoP; uniform mat4 uSM,uPV,uIPV; uniform vec2 uRes;
uniform sampler2D uRuido;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 ceuBase(vec3 d){
  float y=max(d.y,0.),s=max(dot(d,uSol),0.);
  vec3 c=mix(uHor,uZen,1.-exp(-y*3.4));
  c+=uPor*(pow(s,3.)*.8+.2)*exp(-y*5.5);
  c+=uSolCor*(pow(s,260.)*.22+pow(s,24.)*.05);
  return mix(c,uCorT,uFecha);
}
vec3 nevoa(vec3 c,vec3 w,float ceu){
  vec3 v=w-uCam; float d=length(v); vec3 dir=v/d; float luz=max(ceu,uCeuCam);
  if(uAgua>.5){ vec3 fundo=vec3(.012,.115,.14)*(uAmb*1.6+uLuzCor*.12+.01)*(.15+.85*uCeuCam); return c*exp(-d*vec3(.16,.055,.04))+fundo*(1.-exp(-d*.085)); }
  float f=1.-exp(-pow(d*uNev,3.)), b=(1.-exp(-d*.02))*exp(-max(w.y-37.,0.)*.11)*uBruma;
  dir.y=max(dir.y,.015); return mix(c,ceuBase(normalize(dir))*luz*luz,clamp(max(f,b),0.,1.));
}
vec3 vento(vec3 w,float a){ float t=uTempo; vec2 r=vec2(sin(t*1.3+w.x*.35+w.z*.22),cos(t*1.1+w.z*.4-w.x*.17))+.45*vec2(sin(t*3.7+w.z*1.9+w.y),cos(t*3.1+w.x*2.1)); float g=.55+.45*sin(t*.37+w.x*.05+w.z*.04); return vec3(r.x,-abs(r.x*r.y)*.25,r.y)*a*g; }
`;
const DOBRA = /* glsl */`vec3 dobra(vec3 p){ return vec3(p.xy/(length(p.xy)*.86+.14),p.z); }`;
const LUZES = /* glsl */`
uniform sampler2DShadow uSombra; uniform int uMgN; uniform vec4 uMgP[5],uMgC[5]; ${DOBRA}
float sombra(vec3 w,vec3 n){
  vec3 p=(uSM*vec4(w,1.)).xyz; float l=length(p.xy); if(l>.97) return 1.;
  p=(uSM*vec4(w+n*(.035+.3*l),1.)).xyz; float k=length(p.xy)*.86+.14; vec3 c=dobra(p)*.5+.5; c.z-=.0006+.0012*l;
  float a=ign(gl_FragCoord.xy)*6.283,s=0.; float r=uSombraTx*(1.1+.5/k);
  for(int i=0;i<TAPAS;i++){ float f=(float(i)+.5)/float(TAPAS),t=a+float(i)*2.39996; s+=texture(uSombra,vec3(c.xy+vec2(cos(t),sin(t))*sqrt(f)*r,c.z)); }
  return mix(s/float(TAPAS),1.,smoothstep(.85,.97,l));
}
vec3 iluminar(vec3 alb,vec3 N,vec3 w,vec4 L,float esp,float emi,float planta){
  vec3 V=normalize(uCam-w); float ceu=L.x*L.x*(.35+.65*L.x),ao=L.a; float nl=dot(N,uLuz);
  float dif=planta>.5?.42+.3*max(nl,0.):max(nl,0.), sv=0.;
  float aberto=smoothstep(.45,.9,L.x);
  if(aberto>0.&&dif>0.) sv=sombra(w,planta>.5?vec3(0.,.4,0.):N)*aberto;
  vec3 amb=uAmb*mix(.62,1.12,N.y*.5+.5)*ceu*ao+uLuzCor*.045*ceu*max(0.,-N.y*.5+.6);
  float q=L.y*L.y*(.25+.75*L.y),f=L.z*L.z*(.25+.75*L.z); q*=.94+.06*sin(uTempo*9.+w.x*2.+sin(uTempo*5.));
  float dm=length(uMaoP-w), lm=uMao*clamp(1.-dm/13.,0.,1.)*mix(.45,1.,smoothstep(.8,3.,dm))*(1.-.6*ceu*(1.-uNoite)); q=max(q,lm*lm*(.3+.7*lm)*(.55+.45*max(dot(N,V),0.)));
  vec3 bl=(vec3(1.95,1.15,.56)*q+vec3(.32,1.0,1.45)*f)*(.35+.65*ao);
  vec3 c=alb*(amb+bl+uLuzCor*dif*sv+vec3(.012,.013,.02)*ao);
  if(planta>.5) c+=alb*uLuzCor*sv*pow(max(dot(-V,uLuz),0.),5.)*.9;
  vec3 Hv=normalize(V+uLuz); float g=mix(10.,150.,esp*esp);
  c+=uLuzCor*sv*pow(max(dot(N,Hv),0.),g)*esp*esp*g*.012*step(planta,.5);
  float fr=pow(1.-max(dot(N,V),0.),5.); c+=ceuBase(normalize(reflect(-V,N)*vec3(1.,.8,1.)+vec3(0.,.15,0.)))*fr*esp*ceu*ao*.6;
  if(uMgN>0){ vec3 mg=vec3(0.); for(int i=0;i<uMgN;i++){ vec3 d=uMgP[i].xyz-w; float r=dot(d,d),k=1.-r*uMgP[i].w; if(k>0.) mg+=uMgC[i].rgb*k*k*(planta>.5?.55:.12+.88*max(dot(N,d)*inversesqrt(r+.02),0.)); } c+=alb*mg/(1.+.22*max(mg.r,max(mg.g,mg.b)))*(.45+.55*ao); }
  return c+alb*emi*3.2;
}`;
const VT_TERRENO = /* glsl */`
in vec4 aD; in vec4 aL; out vec3 vW; out vec3 vUv; out vec4 vL; flat out int vN; flat out int vB;
const vec3 NO[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0));
void terreno(){ int nf=int(aD.y+.5); vN=nf&7; vB=nf>>3; vUv=vec3(aD.zw/16.,aD.x); vL=aL; vW=(modelMatrix*vec4(position,1.)).xyz; if(vB==1) vW+=vento(vW,.055); if(vB==6) vW+=vento(vW,.045); if(vB==2) vW+=vento(vW,.13);
  // Árvores: o balanço grande usa ondas largas, para a copa ir inteira; o miúdo faz as folhas tremerem.
  if(vB>=8){ float k=float(vB-8)/15.; vW+=vento(vW*vec3(.25,0.,.25),.42*k*k)+vento(vW,.05*k); } }`;
const FS_CEU = /* glsl */`
float dens(vec3 p){ vec2 q=p.xz*.0011+uTempo*vec2(.0009,.0004); float b=textureLod(uRuido,q,0.).r*.68+textureLod(uRuido,q*3.3+.3,0.).g*.32, h=(p.y-150.)/46.; return clamp((b-.53+uCob*.3-.035*uNoite-pow(abs(h-.32),1.6)*.32)*6.,0.,1.); }
vec4 nuvens(vec3 d,int n,float j){
  if(d.y<.025) return vec4(0.); float a=(150.-uCam.y)/d.y,b=(196.-uCam.y)/d.y,pa=(min(b,a+420.)-a)/float(n),T=1.; vec3 c=vec3(0.);
  float s=max(dot(d,uLuz),0.), fase=.75+1.6*pow(s,6.);
  for(int i=0;i<n;i++){ vec3 p=uCam+d*(a+pa*(float(i)+j)); float k=dens(p); if(k<.01) continue; float o=dens(p+uLuz*15.),t=exp(-k*pa*.055);
    vec3 l=uLuzCor*exp(-o*2.4)*fase*.42+uAmb*(1.05+.35*(p.y-150.)/46.); c+=l*(1.-t)*T; T*=t; if(T<.03) break; }
  float v=smoothstep(.025,.2,d.y); return vec4(c*v,(1.-T)*v);
}
vec3 veu(vec3 d,int n,float j){ // aurora: a marca do mundo; acende quando a noite cai
  if(uNoite<.01||d.y<.04) return vec3(0.); vec3 c=vec3(0.);
  for(int i=0;i<n;i++){ float f=(float(i)+j)/float(n); vec2 p=d.xz/(d.y+.12)*(1.+f*.75); float o=textureLod(uRuido,p*.035+uTempo*.0011,0.).r,o2=textureLod(uRuido,p*.13-uTempo*.002,0.).g;
    float r=1.-abs(fract(p.x*.32+p.y*.11+o*2.6)-.5)*2.; r=pow(r,9.)*smoothstep(.36,.66,o2)*(1.-f)*(.35+f*2.);
    c+=mix(vec3(.10,1.,.62),vec3(.62,.22,1.),smoothstep(.0,.75,f))*r; }
  return c/float(n)*uNoite*2.3*smoothstep(.04,.3,d.y);
}`;
const FRAG = {
  terreno: /* glsl */`
in vec3 vW; in vec3 vUv; in vec4 vL; flat in int vN; flat in int vB; out vec4 cor; uniform sampler2DArray uTex,uNrm,uAlt; uniform float uRelevo; ${LUZES}
const vec3 NO[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0));
const vec3 TU[7]=vec3[7](vec3(0,0,-1),vec3(0,0,1),vec3(1,0,0),vec3(1,0,0),vec3(1,0,0),vec3(-1,0,0),vec3(1,0,0));
const vec3 TV[7]=vec3[7](vec3(0,1,0),vec3(0,1,0),vec3(0,0,-1),vec3(0,0,1),vec3(0,1,0),vec3(0,1,0),vec3(0,0,1));
uniform sampler2D uLava,uLava2;
void main(){
  bool planta=vN==6; vec3 uv=vUv; float cava=0.,tapa=0.;
  vec2 gx=dFdx(vUv.xy)*.7, gy=dFdy(vUv.xy)*.7; // gradiente menor = mipmap mais nítido
  float dist=length(uCam-vW);
  // Relevo (paralaxe): só em cubos próximos; anda pelo raio da câmera dentro da textura.
  if(uRelevo>.5 && !planta && vB==0 && dist<28.){
    vec3 v=(uCam-vW)/dist, vt=vec3(dot(v,TU[vN]),dot(v,TV[vN]),dot(v,NO[vN]));
    float forca=.085*smoothstep(28.,14.,dist), n=ceil(mix(float(PASSOS_RELEVO),float(PASSOS_RELEVO)*.35,clamp(vt.z,0.,1.)));
    vec2 passo=-vt.xy/max(vt.z,.3)*forca/n; float camada=0., h=textureGrad(uAlt,uv,gx,gy).r, ant=h;
    for(int i=0;i<PASSOS_RELEVO;i++){ if(camada>=h) break; uv.xy+=passo; camada+=1./n; ant=h; h=textureGrad(uAlt,uv,gx,gy).r; }
    float depois=h-camada, antes=ant-camada+1./n; if(depois<0.) uv.xy-=passo*(depois/(depois-antes));
    cava=textureGrad(uAlt,uv,gx,gy).r;
    // Sombra do próprio relevo, na direção do sol ou da lua.
    vec3 lt=vec3(dot(uLuz,TU[vN]),dot(uLuz,TV[vN]),dot(uLuz,NO[vN]));
    if(cava>.04 && lt.z>0.) for(int i=1;i<=4;i++){ float f=float(i)/4.; tapa=max(tapa,cava*(1.-f)-textureGrad(uAlt,uv+vec3(lt.xy/max(lt.z,.35)*forca*cava*f,0.),gx,gy).r); }
    float perto=forca/.085; tapa=clamp(tapa*3.,0.,1.)*perto; cava*=perto;
    // Na parede, o relevo não pode dar a volta: passar da base traria o topo do desenho (a franja de capim) para baixo.
    uv.x=fract(uv.x); uv.y=vN==2||vN==3?fract(uv.y):clamp(uv.y,0.,1.);
  }
  vec4 t=textureGrad(uTex,uv,gx,gy);
  if(planta&&vB==1){ vec2 q=vUv.xy-.5; if(dot(q,q)>.235+.06*sin(atan(q.y,q.x)*7.)) discard; }
  if(t.a*(planta?1.25:1.)<.5) discard;
  vec3 alb=t.rgb*t.rgb;
  if(int(vUv.z+.5)==MAGMA){
    // Deitada, a lava deriva devagar; na parede, escorre. As duas pinturas se revezam em manchas, para não se ver a repetição.
    vec2 p=vN==2||vN==3?vW.xz/7.+uTempo*vec2(.012,.007):vec2(vW.x+vW.z,vW.y)/6.+vec2(0.,uTempo*.05);
    float a=texture(uRuido,p*.45+uTempo*.004).r; vec2 torce=(vec2(a,texture(uRuido,p*.6-uTempo*.006).g)-.5)*.09;
    vec3 l1=texture(uLava,p+torce).rgb,l2=texture(uLava2,p*.83-torce+vec2(.37,.11)-uTempo*.004).rgb, l=mix(l1,l2,smoothstep(.38,.62,texture(uRuido,vW.xz*.021+uTempo*.0035).r));
    cor=vec4(nevoa(l*l*vec3(2.3,1.55,1.),vW,1.),1.); return; }
  vec4 m=textureGrad(uNrm,uv,gx,gy); vec2 x=m.xy*2.-1.; x*=1.6*smoothstep(70.,8.,dist);
  // Chão úmido só onde a coluna vê o céu: a luz cheia (15) cai já no primeiro bloco coberto.
  if(uMolha>0.&&!planta){ float s=uMolha*smoothstep(.94,1.,vL.x), cima=max(NO[vN].y,0.), poca=s*cima*smoothstep(.46,.66,texture(uRuido,vW.xz*.037+.21).r); alb*=1.-s*(.2+.18*cima)-.14*poca; m.z=mix(m.z,.9,s*(.25+.25*cima)+poca*.45); x*=1.-.6*poca; }
  alb*=(1.-.3*cava)*(1.-.4*tapa);
  vec3 N=planta?normalize(vec3(0.,1.,0.)+normalize(uCam-vW)*.35):normalize(NO[vN]+TU[vN]*x.x+TV[vN]*x.y);
  // Peças sólidas (trilho e vagonete): a face de verdade recebe o sol, não a luz de folha.
  bool peca=planta&&vB==3; if(peca){ N=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(N,uCam-vW)<0.) N=-N; }
  // Barro perto da lava puxa para o vermelho: sem isto a luz quente o deixa laranja e ele se confunde com ela.
  if(int(vUv.z+.5)==BARRO) alb*=mix(vec3(1.),vec3(.8,.34,.3),smoothstep(.35,.85,vL.y));
  float g=texture(uRuido,vW.xz*.013).r; alb*=.72+.56*g; if((planta&&!peca)||vB==1) alb*=.8+.4*texture(uRuido,vW.xz*.05+.5).g;
  cor=vec4(nevoa(iluminar(alb,N,vW,vL,m.z,m.w,(planta&&!peca)||vB==1?1.:0.),vW,vL.x),1.);
}`,
  longe: /* glsl */`
in vec3 vW; in vec3 vUv; in vec4 vL; flat in int vN; out vec4 cor; uniform sampler2DArray uTex; uniform vec3 uCorte; ${LUZES}
const vec3 NO[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0));
void main(){
  // Onde há chunk carregado (mesma conta do carregamento) o relevo simplificado não aparece.
  if(length(floor((vW.xz-NO[vN].xz*.5)/16.)-uCorte.xy)<=uCorte.z) discard;
  vec3 t=textureLod(uTex,vec3(fract(vUv.xy*3.),vUv.z),3.).rgb, alb=t*t, N=NO[vN];
  alb*=.72+.56*texture(uRuido,vW.xz*.013).r;
  vec3 c=iluminar(alb,N,vW,vec4(1.,0.,0.,vL.a),.85,0.,0.);
  if(int(vUv.z+.5)==AGUA){ vec3 v=normalize(vW-uCam), r=reflect(v,vec3(0.,1.,0.)); float f=.04+.96*pow(1.-max(-v.y,0.),5.); c=mix(c*.45,ceuBase(r),f); }
  cor=vec4(nevoa(c,vW,1.),1.);
}`,
  peca: /* glsl */`
in vec3 vW,vN; in vec2 vUv; in vec4 vL,vC; flat in vec3 vT; in float vCima; out vec4 cor; uniform sampler2DArray uTex,uNrm; ${LUZES}
void main(){ vec3 alb=vC.rgb; float e=.25,l=vC.a; if(vT.x>=0.){ float k=abs(vCima)>.5?vT.y:vT.x; vec4 t=texture(uTex,vec3(vUv,k)); if(t.a<.5) discard; alb*=t.rgb*t.rgb; vec4 m=texture(uNrm,vec3(vUv,k)); e=m.z; l+=m.w; }
  vec3 c=iluminar(alb,normalize(vN),vW,vec4(vL.xyz,1.),e,l,0.);
  // Na mão: luz presa à câmera e borda chanfrada, para o volume ler em qualquer direção.
  if(vT.z>.5&&vT.x<0.){ vec3 nv=normalize(mat3(viewMatrix)*vN); c*=.5+.7*max(dot(nv,normalize(vec3(-.45,.72,.53))),0.);
    float b=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)); c*=mix(.66,1.,smoothstep(.02,.11,b)); }
  cor=vec4(vT.z>.5?c:nevoa(c,vW,vL.x),1.); }`,
  nuvem: /* glsl */`
in vec2 vUv; out vec4 cor; ${FS_CEU}
void main(){ vec4 p=uIPV*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uCam); float j=ign(gl_FragCoord.xy); vec4 n=nuvens(d,NUV,j); cor=vec4(n.rgb+veu(d,NUV,j)*(1.-n.a),n.a); }`,
  ceu: /* glsl */`
in vec2 vUv; out vec4 cor; uniform sampler2D uNuv; uniform vec2 uNPx;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 lua(vec3 d,vec3 m,float r,vec3 k,vec3 fundo){ float c=dot(d,m),a=smoothstep(cos(r),cos(r*.965),c); vec3 u=normalize(cross(m,vec3(0,0,1))),v=cross(u,m); vec2 q=vec2(dot(d,u),dot(d,v))/r; float n=texture(uRuido,q*.11+.3).r; vec3 s=k*(.55+.75*n)*(.55+.45*sqrt(max(1.-dot(q,q),0.))); return mix(fundo+k*.05*pow(max(c,0.),90.)*uNoite,s,a*uNoite); }
// O gigante anelado que a lua Terravéu orbita: visível de dia, pálido, e de noite, aceso.
vec3 planeta(vec3 d,vec3 c){
  vec3 m=normalize(vec3(-.55,.42,-.72)); float cd=dot(d,m); if(cd<.8) return c;
  vec3 u=normalize(cross(m,vec3(0,1,0))),w=cross(u,m); const float R=.17;
  vec2 q=vec2(dot(d,u),dot(d,w))/(R*cd), k=vec2(q.x*.95+q.y*.31,-q.x*.31+q.y*.95);
  float forca=mix(.55,1.,uNoite)*smoothstep(-.02,.2,d.y), raio=length(vec2(k.x,k.y*3.4)), r=length(q);
  float faixa=smoothstep(1.34,1.42,raio)*smoothstep(2.3,2.16,raio)*(.55+.45*texture(uRuido,vec2(raio*.83,.37)).r)*(1.-.75*smoothstep(.05,.0,abs(raio-1.86)-.03));
  if(r<1.){
    float z=sqrt(1.-r*r); vec3 n=u*q.x+w*q.y-m*z; float luz=smoothstep(-.25,.55,dot(n,uSol));
    float b=texture(uRuido,vec2(q.x*.04+uTempo*.0004,k.y*.42+texture(uRuido,q*.15).g*.09)).r;
    vec3 s=mix(vec3(.20,.14,.38),vec3(.93,.60,.42),smoothstep(.34,.66,b))*(.16+1.05*luz)*mix(1.,.62,uNoite)+vec3(.25,.45,.9)*pow(1.-z,3.)*(.3+luz);
    c=mix(c,mix(c*.45+s*.75,s,uNoite),smoothstep(1.,.985,r)*forca);
  }
  if(faixa>.001&&(r>=1.||k.y<0.)) c=mix(c,vec3(.86,.74,.62)*mix(.95,.75,uNoite),faixa*forca*.8);
  return c;
}
// Estrelas cadentes: uma por vez em cada uma das duas faixas de tempo.
vec3 meteoros(vec3 d){
  vec3 c=vec3(0.);
  for(int i=0;i<2;i++){
    float t=uTempo/(5.+float(i)*3.)+float(i)*.37, n=floor(t), f=fract(t)*4.; if(f>1.) continue;
    vec3 a=normalize(vec3(h13(vec3(n,1.,float(i)))-.5,.35+.4*h13(vec3(n,2.,float(i))),h13(vec3(n,3.,float(i)))-.5));
    vec3 v=normalize(cross(a,vec3(h13(vec3(n,4.,float(i)))-.5,1.,.3))); v*=v.y>0.?-1.:1.;
    vec3 p=d-a; float s=clamp(dot(p,v),max(f*.5-.12,0.),f*.5), l=length(p-v*s);
    c+=vec3(1.,.85,.65)*smoothstep(.0026,.0,l)*(1.-(f*.5-s)/.12)*(1.-f)*3.;
  }
  return c*uNoite*smoothstep(.02,.2,d.y);
}
void main(){ vec4 p=uIPV*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uCam);
  if(uAgua>.5){ cor=vec4(nevoa(vec3(0.),uCam+d*90.,1.),1.); return; }
  vec3 c=ceuBase(d);
  if(uNoite>.01&&d.y>0.){ vec3 g=d*170.,i=floor(g); float h=h13(i); if(h>.9965){ vec3 f=fract(g)-.5; c+=mix(vec3(.6,.8,1.),vec3(1.,.8,.7),fract(h*913.))*smoothstep(.36,.0,length(f))*(.6+.4*sin(uTempo*2.+h*900.))*uNoite*1.6*smoothstep(0.,.2,d.y); } }
  c=lua(d,normalize(-uSol+vec3(.12,0.,.1)),.075,vec3(.95,.86,1.1),c); c=lua(d,normalize(vec3(-uSol.x,-uSol.y*.8,-uSol.z)+vec3(-.42,.1,.5)),.032,vec3(.35,.95,.9),c);
  c=planeta(d,c); if(uNoite>.01) c+=meteoros(d);
  c+=uSolCor*smoothstep(.99935,.9997,dot(d,uSol))*9.;
  vec4 n=vec4(0.); for(int x=0;x<2;x++) for(int y=0;y<2;y++) n+=texture(uNuv,vUv+(vec2(x,y)*2.-1.)*uNPx)*.25; c=c*(1.-n.a)+n.rgb;
  if(uFecha>0.){ float m=texture(uRuido,d.xz/(abs(d.y)+.45)*.22+uTempo*vec2(.011,.004)).r; c=mix(c,uCorT*(.62+.8*m),uFecha); }
  cor=vec4(c*mix(.02,1.,uCeuCam),1.);
}`,
  agua: /* glsl */`
in vec3 vW; in vec3 vUv; in vec4 vL; flat in int vN; flat in int vB; out vec4 cor; uniform sampler2D uCena,uProf; uniform sampler2DArray uTex; ${LUZES} ${FS_CEU}
vec3 mundoDe(vec2 uv,float z){ vec4 p=uIPV*vec4(vec3(uv,z)*2.-1.,1.); return p.xyz/p.w; }
float onda(vec2 p){ return texture(uRuido,p*.021+uTempo*vec2(.0065,.004)).r*1.5+texture(uRuido,p*.06-uTempo*vec2(.006,.011)).g*.62+texture(uRuido,p*.17+uTempo*vec2(.013,-.01)).g*.16; }
// Anéis dos pingos de chuva: um por célula, cada um no seu tempo.
vec2 aneis(vec2 p){ vec2 s=vec2(0.); for(int k=0;k<3;k++){ vec2 q=p*(1.25+float(k)*.55)+float(k)*7.3,c=floor(q),f=fract(q)-.5; float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),u=uTempo*(.9+.5*h)+h*9.,t=fract(u),v=fract(sin(h*91.7+floor(u)*3.17)*7919.31); vec2 d=f-(vec2(v,fract(v*57.))-.5)*.5; float r=length(d),R=t*.3; s+=d/max(r,.01)*sin((r-R)*46.)*smoothstep(.09,0.,abs(r-R))*(1.-t)*step(fract(v*31.),uPingo); } return s; }
float caust(vec2 p){ float a=texture(uRuido,p*.045+uTempo*.009).b,b=texture(uRuido,p*.057-uTempo*.008+.4).b; return pow(1.-min(a,b),7.)*2.4; }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float z0=texture(uProf,uv).r; if(gl_FragCoord.z>z0) discard;
  vec3 V=normalize(vW-uCam); float dist=length(vW-uCam); vec3 N;
  if(vB==4){ // vidro: fundo levemente distorcido, reflexo do céu e moldura
    const vec3 K[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
    vec3 n=K[vN]; if(dot(n,V)>0.) n=-n; float ceu=vL.x*vL.x;
    vec2 q=abs(n.y)>.5?vW.xz:vec2(vW.x+vW.z,vW.y);
    vec2 o=vec2(texture(uRuido,q*.31).r,texture(uRuido,q*.31+.41).r)-.5; o+=(vec2(texture(uRuido,q*1.1).g,texture(uRuido,q*1.1+.27).g)-.5)*.3;
    vec2 suv=clamp(uv+o*.045/(1.+dist*.09),.002,.998); if(texture(uProf,suv).r<gl_FragCoord.z) suv=uv;
    vec3 c=texture(uCena,suv).rgb*vec3(.86,.96,.95)+(uAmb*ceu+uLuzCor*.08*ceu)*vec3(.02,.04,.045);
    c=mix(c,ceuBase(normalize(reflect(V,n)+vec3(o*.15,0.)))*ceu,.05+.55*pow(1.-abs(dot(V,n)),4.));
    float risco=smoothstep(.93,1.,sin((q.x+q.y)*4.2)); c+=risco*(uAmb*ceu+vec3(.05))*.05;
    if(texture(uTex,vUv).a>.5){ vec2 e=abs(fract(vUv.xy)-.5); c=mix(c,vec3(.5,.72,.78)*(uAmb*1.3*ceu+uLuzCor*.3*ceu+vec3(1.4,.85,.4)*vL.y*vL.y+.02),max(e.x,e.y)>.41?1.:.18); }
    cor=vec4(nevoa(c,vW,vL.x),1.); return;
  }
  if(vN==2){ float e=.22,a=onda(vW.xz); N=normalize(vec3(a-onda(vW.xz+vec2(e,0.)),e*1.15,a-onda(vW.xz+vec2(0.,e)))); N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(20.,140.,dist)*.75)); if(uPingo>0.&&dist<26.) N=normalize(N+vec3(aneis(vW.xz),0.).xzy*.6*smoothstep(26.,8.,dist)*smoothstep(.94,1.,vL.x)); }
  else { const vec3 K[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1)); float a=onda(vec2(vW.x+vW.z,vW.y*.5+uTempo*1.6)*1.4); N=normalize(K[vN]+(a-1.1)*.35); }
  bool baixo=vN==2?uCam.y<vW.y:uAgua>.5; if(baixo) N=-N; float vn=dot(V,N); if(vn>-.02) N=normalize(N-V*(vn+.02));
  vec3 fundo=mundoDe(uv,z0); float esp=length(fundo-vW); vec2 suv=uv+N.xz*.055*min(esp*.5,1.)/(1.+dist*.06); suv=clamp(suv,.002,.998);
  float z1=texture(uProf,suv).r; if(z1<gl_FragCoord.z){ suv=uv; z1=z0; }
  fundo=mundoDe(suv,z1); esp=length(fundo-vW); vec3 c=texture(uCena,suv).rgb; float ceu=vL.x*vL.x;
  float sv=vL.x>.4?sombra(vW,vec3(0.,1.,0.)):0.;
  vec3 R=reflect(V,N); vec3 corR; float peso=0.;
  if(!baixo){
    float fz=max(vW.y-fundo.y,0.); if(z1<1.) c*=1.+caust(fundo.xz+uLuz.xz*fz)*sv*exp(-fz*.16)*min(dot(uLuzCor,vec3(.3)),1.)*smoothstep(0.,.6,fz);
    c=c*exp(-esp*vec3(.42,.12,.085))+vec3(.012,.115,.13)*(uAmb*1.5*ceu+uLuzCor*sv*.16+vec3(1.3,.7,.3)*vL.y*vL.y*.25)*(1.-exp(-esp*.3));
    R.y=abs(R.y);
#if SSR>0
    float t=.25,j=ign(gl_FragCoord.xy); vec3 ult=vW; for(int i=0;i<SSR;i++){ float pa=.18+t*.17; t+=pa*(i==0?j:1.); vec3 q=vW+R*t; vec4 h=uPV*vec4(q,1.); if(h.w<=0.) break; vec3 s=h.xyz/h.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.) break;
      float zc=textureLod(uProf,s.xy,0.).r; if(zc<s.z){ vec3 hit=mundoDe(s.xy,zc); if(length(hit-q)<pa*2.2+.6&&zc<1.){ vec2 b=abs(s.xy*2.-1.); peso=(1.-smoothstep(.75,1.,max(b.x,b.y)))*(1.-float(i)/float(SSR)*.5); corR=textureLod(uCena,s.xy,0.).rgb; } break; } }
#endif
    vec3 cr=ceuBase(R);
#if SSR>0
    vec4 nv=nuvens(R,3,.5); cr=cr*(1.-nv.a)+nv.rgb; cr+=veu(R,5,.5);
#endif
    cr*=ceu; corR=mix(cr,corR,peso);
    float fr=.025+.975*pow(1.-max(dot(-V,N),0.),5.); c=mix(c,corR,fr); c+=uLuzCor*pow(max(dot(reflect(V,N),uLuz),0.),420.)*14.*sv;
    float esc=vN==2?1.-smoothstep(.02,.38,esp*max(-V.y,.25)):0.; esc*=smoothstep(.42,.75,texture(uRuido,vW.xz*.22+uTempo*.02).g+esc*.3); c=mix(c,(uAmb*ceu+uLuzCor*sv*.55+vec3(1.2,.6,.25)*vL.y*vL.y)*.85,esc*.75);
  } else { float fr=smoothstep(.35,.75,1.-abs(dot(V,N))); c=mix(c,vec3(.02,.16,.19)*(uAmb*1.5+uLuzCor*.1)*ceu,fr*.85); }
  cor=vec4(nevoa(c,vW,vL.x),1.);
}`,
  marca: /* glsl */`
in vec3 vP; out vec4 cor; uniform float uProg; uniform vec3 uTam;
void main(){ vec3 q=abs(vP)*2.; vec3 b=step(vec3(1.)-.045/uTam,q); float bor=step(1.5,b.x+b.y+b.z); vec3 m=q; float canto=step(.62,min(max(q.x,q.y),min(max(q.y,q.z),max(q.x,q.z))));
  vec2 p=q.x>.999?vP.yz:q.y>.999?vP.xz:vP.xy; float f=texture(uRuido,p*.42+.5).b+texture(uRuido,p*.9).g*.14, r=uProg>0.?smoothstep(uProg*.42+.05,uProg*.2,f):0.;
  vec3 c=vec3(1.6,.72,.2)*r*(1.+uProg*2.5)+vec3(1.,.86,.6)*bor*canto*.9; float a=max(r*.92,bor*canto*.85); if(a<.02) discard; cor=vec4(c,a); }`,
  copia: 'in vec2 vUv; out vec4 cor; uniform sampler2D uA; void main(){ cor=texture(uA,vUv); }',
  desce: /* glsl */`in vec2 vUv; out vec4 cor; uniform sampler2D uA; uniform vec2 uPx; uniform float uLim;
vec3 s(vec2 o){ return min(texture(uA,vUv+o*uPx).rgb,vec3(24.)); }
void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.1875; if(uLim>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(l-uLim,0.)/max(l,.001); } cor=vec4(c,1.); }`,
  sobe: /* glsl */`in vec2 vUv; out vec4 cor; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture(uA,vUv+vec2(x,y)*uPx).rgb*float((2-abs(x))*(2-abs(y))); cor=vec4(c/16.,1.); }`,
  raios: /* glsl */`in vec2 vUv; out vec4 cor; uniform sampler2D uA,uZ; uniform vec3 uTela;
void main(){ vec3 c=vec3(0.); if(uTela.z>0.){ vec2 d=(uTela.xy-vUv)/float(VEL)*.85,p=vUv+d*ign(gl_FragCoord.xy); float k=1.; for(int i=0;i<VEL;i++){ if(textureLod(uZ,p,0.).r>=1.){ float r=length((p-uTela.xy)*vec2(1.6,1.)); c+=min(textureLod(uA,p,0.).rgb,vec3(3.))*k*exp(-r*4.5); } p+=d; k*=.965; } c*=uTela.z/float(VEL); } cor=vec4(c,1.); }`,
  fim: /* glsl */`in vec2 vUv; out vec4 cor; uniform sampler2D uA,uB,uR,uV; uniform float uExp,uDano,uBrilho,uVol; uniform vec2 uPx;
void main(){ vec2 uv=vUv; if(uAgua>.5) uv+=vec2(sin(uv.y*22.+uTempo*2.2),cos(uv.x*19.+uTempo*1.9))*.0022;
  vec3 c=texture(uA,uv).rgb; vec3 viz=(texture(uA,uv+vec2(uPx.x,0.)).rgb+texture(uA,uv-vec2(uPx.x,0.)).rgb+texture(uA,uv+vec2(0.,uPx.y)).rgb+texture(uA,uv-vec2(0.,uPx.y)).rgb)*.25; c=max(c+clamp(c-viz,-.12,.12)*.55,0.);
  c+=texture(uB,uv).rgb*.22+(texture(uR,uv+uPx*vec2(3.,1.)).rgb+texture(uR,uv+uPx*vec2(-1.,3.)).rgb+texture(uR,uv+uPx*vec2(-3.,-1.)).rgb+texture(uR,uv+uPx*vec2(1.,-3.)).rgb)*.2;
  if(uVol>0.){ vec2 o=uPx*2.; c+=(texture(uV,uv+o*vec2(1.,.4)).rgb+texture(uV,uv+o*vec2(-.4,1.)).rgb+texture(uV,uv+o*vec2(-1.,-.4)).rgb+texture(uV,uv+o*vec2(.4,-1.)).rgb)*.25; }
  c*=uExp;
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.12);
  c=c*(1.+c*.055)/(1.+c*.62)*1.02; l=dot(c,vec3(.2126,.7152,.0722)); c+=mix(vec3(-.006,.002,.014),vec3(.016,.006,-.012),smoothstep(0.,.7,l));
  vec2 q=vUv-.5; float v=1.-dot(q,q)*.62; c*=v; c=mix(c,vec3(.55,.03,.05)*(l+.15),uDano*smoothstep(.1,.55,length(q)));
  c=pow(clamp(c*uBrilho,0.,1.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.32); cor=vec4(c+(ign(gl_FragCoord.xy)-.5)/255.,1.); }`,
  fxaa: /* glsl */`in vec2 vUv; out vec4 cor; uniform sampler2D uA; uniform vec2 uPx; float l(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){ vec3 m=texture(uA,vUv).rgb; float a=l(texture(uA,vUv+vec2(-.5,-.5)*uPx).rgb),b=l(texture(uA,vUv+vec2(.5,-.5)*uPx).rgb),c=l(texture(uA,vUv+vec2(-.5,.5)*uPx).rgb),d=l(texture(uA,vUv+vec2(.5,.5)*uPx).rgb),e=l(m),mi=min(e,min(min(a,b),min(c,d))),ma=max(e,max(max(a,b),max(c,d)));
  if(ma-mi<max(.035,ma*.11)){ cor=vec4(m,1.); return; } vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*uPx;
  vec3 A=.5*(texture(uA,vUv-g/6.).rgb+texture(uA,vUv+g/6.).rgb),B=A*.5+.25*(texture(uA,vUv-g*.5).rgb+texture(uA,vUv+g*.5).rgb); float k=l(B); cor=vec4(k<mi||k>ma?A:B,1.); }`,
};
// Luz no ar: caminha pelo raio de visão perguntando à sombra onde o sol chega.
FRAG.volume = `in vec2 vUv; out vec4 cor; uniform sampler2D uZ; uniform sampler2DShadow uSombra; uniform float uForca; ${DOBRA}
void main(){ float z=texture(uZ,vUv).r; vec4 p=uIPV*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 v=p.xyz/p.w-uCam; float d=length(v); vec3 dir=v/max(d,1e-4);
  float passo=min(d,64.)/float(PASSOS), j=ign(gl_FragCoord.xy), sol=0., ar=0.;
  for(int i=0;i<PASSOS;i++){ vec3 q=uCam+dir*(passo*(float(i)+j)); vec3 c=dobra((uSM*vec4(q,1.)).xyz)*.5+.5;
    float luz=all(greaterThan(c,vec3(0.)))&&all(lessThan(c,vec3(1.)))?texture(uSombra,vec3(c.xy,c.z-.002)):1.;
    float dens=exp(-max(q.y-40.,0.)*.07); sol+=luz*dens*passo; ar+=dens*passo; }
  float g=max(dot(dir,uLuz),0.), fase=.3+2.4*g*g*g;
  cor=vec4((uLuzCor*sol*fase*.0062+uAmb*ar*.0006)*uForca,1.); }`;
const VERT = {
  terreno: `${COMUM}${VT_TERRENO} void main(){ terreno(); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  terrenoS: `${COMUM}${VT_TERRENO}${DOBRA} void main(){ terreno(); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); gl_Position.xyz=dobra(gl_Position.xyz); }`,
  agua: `${COMUM}${VT_TERRENO} void main(){ terreno(); if(vB!=4&&(vN==2||position.y-floor(position.y)>.01)) vW.y+=(sin(vW.x*.7+uTempo*1.4)+sin(vW.z*.9-uTempo*1.1))*.022-.03; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  peca: /* glsl */`${COMUM} in vec4 iC,iL; in vec3 iT; out vec3 vW,vN; out vec2 vUv; out vec4 vL,vC; flat out vec3 vT; out float vCima; ${DOBRA}
void main(){ float r=iL.w; vec3 e=normalize(position),p=mix(position,e*.5*mix(1.,1.12,1.-r),r),n=normalize(mix(normal,e,r)); mat3 m=mat3(instanceMatrix); n/=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))+1e-6; vN=normalize(m*n);
  vW=(instanceMatrix*vec4(p,1.)).xyz; vUv=uv; vL=vec4(iL.xyz,1.); vC=iC; vT=iT; vCima=normal.y; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
#ifdef SOMBRA
  if(iT.z>.5) gl_Position=vec4(9.); gl_Position.xyz=dobra(gl_Position.xyz);
#else
  if(iT.z>.5) gl_Position.z=gl_Position.z*.04-gl_Position.w*.955;
#endif
}`,
  marca: 'out vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  tela: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fundo: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }',
};

/* ====================== PIPELINE ====================== */
class Render {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.autoClear = false; r.setPixelRatio(1); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.cam = new THREE.PerspectiveCamera(74, 1, .07, 700); this.camS = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 420);
    this.sol = new THREE.Scene(); this.pla = new THREE.Scene(); this.agu = new THREE.Scene(); this.pec = new THREE.Scene(); this.ext = new THREE.Scene();
    this.lon = new THREE.Scene(); this.vid = new THREE.Scene(); for (const s of [this.sol, this.pla, this.agu, this.vid, this.pec, this.ext]) s.matrixWorldAutoUpdate = true;
    // As cenas do mundo não se mexem: sem isto o three refazia a matriz de milhares de malhas em cada passada de cada quadro.
    for (const s of [this.sol, this.pla, this.agu, this.vid, this.lon]) { s.updateMatrix(); s.matrixAutoUpdate = false; }
    this.camT = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cenaT = new THREE.Scene(); this.cenaT.add(this.quad);
    this.idx = null; this.quadros = 0; this.escala = 1; this.ms = 16; this.dano = 0; this.exp = 1; this.expAlvo = 1; this.brilho = 1; this.dia = 1; this.noite = 0;
    this.pecas(3600); this.marca();
  }
  mat(vs, fs, o = {}, u = {}) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: COMUM + fs, uniforms: { ...U, ...u }, defines: { AGUA: Nucleo.TEX.indexOf('agua'), TAPAS: this.q.tapas, NUV: this.q.nuv, SSR: this.q.ssr, VEL: this.q.vel, PASSOS_RELEVO: this.q.relevo, MAGMA: Nucleo.T.magma, BARRO: Nucleo.T.barro, ...o.defines }, ...o.m }); }
  qualidade(nome) {
    const q = this.q = QUAL[nome]; this.nomeQ = nome; for (const m of Object.values(this.m || {})) m.dispose();
    const semProf = { depthTest: false, depthWrite: false }, A = { uA: { value: null }, uPx: { value: new THREE.Vector2() } }, alfa = 'in vec3 vUv; flat in int vB; flat in int vN; uniform sampler2DArray uTex; out vec4 cor; void main(){ if(vN==6&&vB==1&&length(vUv.xy-.5)>.48) discard; if(texture(uTex,vUv).a<.5) discard; cor=vec4(1.); }';
    this.m = {
      sol: this.mat(VERT.terreno, FRAG.terreno), longe: this.mat(VERT.terreno, FRAG.longe), pla: this.mat(VERT.terreno, FRAG.terreno, { m: { side: THREE.DoubleSide } }), agua: this.mat(VERT.agua, FRAG.agua, { m: { side: THREE.DoubleSide } }),
      solS: this.mat(VERT.terrenoS, alfa, { m: { side: THREE.DoubleSide } }), pec: this.mat(VERT.peca, FRAG.peca), pecS: this.mat(VERT.peca, 'out vec4 cor; void main(){ cor=vec4(1.); }', { defines: { SOMBRA: 1 } }),
      ceu: this.mat(VERT.fundo, FRAG.ceu, { m: { depthWrite: false, depthFunc: THREE.LessEqualDepth } }, { uNuv: { value: null }, uNPx: { value: new THREE.Vector2() } }), nuvem: this.mat(VERT.tela, FRAG.nuvem, { m: semProf }), copia: this.mat(VERT.tela, FRAG.copia, { m: semProf }, { uA: { value: null } }),
      desce: this.mat(VERT.tela, FRAG.desce, { m: semProf }, { uA: { value: null }, uPx: { value: new THREE.Vector2() }, uLim: { value: 0 } }), sobe: this.mat(VERT.tela, FRAG.sobe, { m: { ...semProf, blending: THREE.AdditiveBlending, transparent: true } }, A),
      raios: this.mat(VERT.tela, FRAG.raios, { m: semProf }, { uA: { value: null }, uZ: { value: null }, uTela: { value: v3() } }),
      fim: this.mat(VERT.tela, FRAG.fim, { m: semProf }, { uV: { value: null }, uVol: { value: 0 }, uA: { value: null }, uB: { value: null }, uR: { value: null }, uExp: { value: 1 }, uDano: { value: 0 }, uBrilho: { value: 1 }, uPx: { value: new THREE.Vector2() } }),
      volume: this.mat(VERT.tela, FRAG.volume, { m: semProf, defines: { PASSOS: Math.max(8, this.q.vel) } }, { uZ: { value: null }, uForca: { value: 1 } }),
      fxaa: this.mat(VERT.tela, FRAG.fxaa, { m: semProf }, { uA: { value: null }, uPx: { value: new THREE.Vector2() } }), ...this.materiaisExtras(),
    };
    this.mPec.material = this.m.pec; this.sol.traverse(o => { if (o.isMesh) o.material = this.m.sol; }); this.lon.traverse(o => { if (o.isMesh) o.material = this.m.longe; }); this.pla.traverse(o => { if (o.isMesh) o.material = this.m.pla; }); for (const s of [this.agu, this.vid]) s.traverse(o => { if (o.isMesh) o.material = this.m.agua; });
    this.sm?.depthTexture.dispose(); this.sm?.dispose();
    const dt = new THREE.DepthTexture(q.sombra, q.sombra, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
    this.sm = new THREE.WebGLRenderTarget(q.sombra, q.sombra, { depthTexture: dt, format: THREE.RedFormat }); U.uSombra.value = dt; U.uSombraTx.value = 1 / q.sombra;
    this.escala = q.escala; this.quadros = 0; this.tamanho();
  }
  // Ganchos da chuva (src/frentes/40-clima.js): materiais próprios e o que é desenhado sobre a cena pronta, já com água e vidro.
  materiaisExtras() { return {}; }
  sobreCena(cena) {}
  // 0 = a distância da qualidade escolhida. O relevo ao longe e o alcance da câmera acompanham.
  distancia(d) {
    const base = QUAL[this.nomeQ], dist = d || base.dist, longe = dist > base.dist ? Math.max(base.longe, dist * 16 + 220) : base.longe;
    this.q = { ...base, dist, longe }; const far = Math.max(700, longe * 1.5); if (this.cam.far !== far) { this.cam.far = far; this.cam.updateProjectionMatrix(); }
  }
  tamanho(L = innerWidth, A = innerHeight) {
    this.r.setSize(L, A, false); const w = Math.max(2, Math.round(L * this.escala)), h = Math.max(2, Math.round(A * this.escala)); this.w = w; this.h = h;
    for (const t of [this.a, this.b, this.tv, this.ldr, this.ra, this.nu, this.vo, ...(this.bl || [])]) { t?.depthTexture?.dispose(); t?.dispose(); }
    const hdr = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, z = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.a = new THREE.WebGLRenderTarget(w, h, { ...hdr, depthTexture: z }); this.b = new THREE.WebGLRenderTarget(w, h, hdr); this.tv = new THREE.WebGLRenderTarget(w, h, hdr); this.ldr = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    this.nu = new THREE.WebGLRenderTarget(Math.ceil(w / 3), Math.ceil(h / 3), { ...hdr, depthBuffer: false }); this.ra = new THREE.WebGLRenderTarget(w >> 2, h >> 2, { ...hdr, depthBuffer: false }); this.vo = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { ...hdr, depthBuffer: false }); this.bl = [1, 2, 3, 4, 5].map(i => new THREE.WebGLRenderTarget(Math.max(1, w >> i), Math.max(1, h >> i), { ...hdr, depthBuffer: false }));
    U.uRes.value.set(w, h); U.uCena.value = this.a.texture; U.uProf.value = z; this.cam.aspect = L / A; this.cam.updateProjectionMatrix();
  }
  passe(m, alvo, u = {}) { for (const k in u) m.uniforms[k].value = u[k]; this.quad.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cenaT, this.camT); }
  indice(n) { if (!this.idx || this.idx.count < n * 1.5) { const q = Math.ceil(Math.max(n / 4, 16384) * 1.5), a = new Uint32Array(q * 6); for (let i = 0; i < q; i++) a.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); this.idx = new THREE.BufferAttribute(a, 1); } return this.idx; }
  malha(g, cx, cz, topo, tipo) {
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(g.p, 3)); b.setAttribute('aD', new THREE.BufferAttribute(g.d, 4)); b.setAttribute('aL', new THREE.BufferAttribute(g.l, 4, true));
    b.setIndex(this.indice(g.n)); b.setDrawRange(0, g.n * 1.5); b.boundingSphere = new THREE.Sphere(v3(8, topo / 2, 8), Math.hypot(8, topo / 2, 8) + (tipo === 'pla' || tipo === 'arv' || tipo === 'arvL' ? 8 : 1.5)); // as copas passam do bloco que as desenha
    const onde = tipo === 'arv' || tipo === 'arvL' ? 'pla' : tipo, m = new THREE.Mesh(b, tipo === 'agu' || tipo === 'vid' ? this.m.agua : this.m[onde]); m.position.set(cx * 16, 0, cz * 16); m.updateMatrix(); m.matrixAutoUpdate = false; this[onde].add(m); return m;
  }
  // O relevo distante é uma malha só, trocada inteira quando o jogador anda.
  horizonte(h) {
    this.soltar(this.malhaLonge); this.malhaLonge = null; if (!h?.sol) return;
    const g = h.sol, b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(g.p, 3)); b.setAttribute('aD', new THREE.BufferAttribute(g.d, 4)); b.setAttribute('aL', new THREE.BufferAttribute(g.l, 4, true));
    // Índice próprio: pode ser maior que o compartilhado dos chunks, que não deve ser trocado por causa disso.
    const q = g.n / 4, i = new Uint32Array(q * 6); for (let k = 0; k < q; k++) i.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6); b.setIndex(new THREE.BufferAttribute(i, 1));
    const m = this.malhaLonge = new THREE.Mesh(b, this.m.longe); m.frustumCulled = false; m.matrixAutoUpdate = false; this.lon.add(m);
  }
  soltar(m) { if (!m) return; m.parent?.remove(m); m.geometry.index = null; m.geometry.dispose(); }
  // Tudo que não é terreno (criaturas, itens no chão, mão, partículas) sai num único desenho instanciado.
  pecas(max) {
    const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4); this.maxP = max; this.iC = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.iL = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.iT = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    g.setAttribute('iC', this.iC); g.setAttribute('iL', this.iL); g.setAttribute('iT', this.iT); this.mPec = new THREE.InstancedMesh(g, undefined, max); this.mPec.frustumCulled = false; this.mPec.count = 0; this.pec.add(this.mPec);
  }
  zerar() { this.nP = 0; }
  peca(M, cor, luz, o = {}) { const i = this.nP; if (i >= this.maxP) return; this.nP++; this.mPec.setMatrixAt(i, M); this.iC.setXYZW(i, cor[0], cor[1], cor[2], o.brilho || 0); this.iL.setXYZW(i, luz[0] / 15, luz[1] / 15, luz[2] / 15, o.redondo ?? .3); this.iT.setXYZ(i, o.lado ?? -1, o.topo ?? o.lado ?? -1, o.mao ? 1 : 0); }
  marca() { this.mMarca = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT.marca, fragmentShader: COMUM + FRAG.marca, uniforms: { ...U, uProg: { value: 0 }, uTam: { value: v3(1, 1, 1) } }, transparent: true, depthWrite: false })); this.mMarca.visible = false; this.ext.add(this.mMarca); }
  // t em 0..1: 0 = nascer do sol, .25 = meio-dia, .5 = pôr do sol.
  ceu(t, dist) {
    const a = t * Math.PI * 2, e = Math.sin(a), sol = U.uSol.value.set(Math.cos(a), e, .32).normalize(), dia = suave(-.04, .34, sol.y), noite = suave(.06, -.16, sol.y), por = Math.exp(-Math.pow((sol.y - .02) / .15, 2));
    const m = (alvo, n, p, d) => { const k = [0, 1, 2].map(i => n[i] * (1 - dia) * (1 - por * .6) + d[i] * dia + p[i] * por * (1 - dia * .65)); U[alvo].value.set(...k); };
    m('uZen', [.006, .010, .032], [.07, .09, .24], [.085, .25, .60]); m('uHor', [.014, .028, .058], [.34, .22, .26], [.42, .66, .84]); m('uAmb', [.034, .050, .098], [.18, .15, .20], [.27, .37, .50]);
    U.uPor.value.set(1.15, .40, .16).multiplyScalar(por * .75); U.uSolCor.value.set(3.3, 2.75 - por * 1.1, 2.15 - por * 1.5).multiplyScalar(suave(-.1, .12, sol.y)); U.uNoite.value = noite;
    const deDia = sol.y > -.03; U.uLuz.value.copy(sol).multiplyScalar(deDia ? 1 : -1); if (!deDia) U.uLuz.value.y = Math.max(U.uLuz.value.y, .12); U.uLuz.value.normalize();
    if (deDia) U.uLuzCor.value.set(2.25, 1.95 - por * .7, 1.55 - por * 1.0).multiplyScalar(suave(-.03, .2, sol.y) * .95); else U.uLuzCor.value.set(.17, .24, .42).multiplyScalar(suave(-.05, -.2, sol.y));
    U.uNev.value = this.malhaLonge && this.lon.visible ? 1.3 / this.q.longe : 1.12 / (dist * 16); U.uBruma.value = .1 + por * .4 + noite * .16; this.dia = dia; this.noite = noite; this.por = por;
  }
  desenhar(dt) {
    const { r, cam, camS, m, q } = this; r.info.reset(); this.quadros++;
    cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.uIPV.value.copy(U.uPV.value).invert(); U.uTempo.value += dt;
    this.mPec.count = this.nP; this.mPec.instanceMatrix.needsUpdate = this.iC.needsUpdate = this.iL.needsUpdate = this.iT.needsUpdate = true;
    if (this.quadros % q.sombraCada === 1 || q.sombraCada === 1) {
      const R = Math.min(q.dist * 16, 120), c = v3(Math.round(cam.position.x / 2) * 2, Math.round(cam.position.y / 2) * 2, Math.round(cam.position.z / 2) * 2);
      camS.left = camS.bottom = -R; camS.right = camS.top = R; camS.position.copy(c).addScaledVector(U.uLuz.value, 200); camS.lookAt(c); camS.updateProjectionMatrix(); camS.updateMatrixWorld();
      U.uSM.value.multiplyMatrices(camS.projectionMatrix, camS.matrixWorldInverse);
      r.setRenderTarget(this.sm); r.clear();
      this.sol.overrideMaterial = m.solS; r.render(this.sol, camS); this.sol.overrideMaterial = null;
      if (q.tapas > 6) { this.pla.overrideMaterial = m.solS; r.render(this.pla, camS); this.pla.overrideMaterial = null; }
      this.pec.overrideMaterial = m.pecS; r.render(this.pec, camS); this.pec.overrideMaterial = null;
    }
    this.passe(m.nuvem, this.nu); m.ceu.uniforms.uNuv.value = this.nu.texture; m.ceu.uniforms.uNPx.value.set(.75 / this.nu.width, .75 / this.nu.height);
    r.setRenderTarget(this.a); r.clear(); r.render(this.pec, cam); r.render(this.sol, cam); r.render(this.pla, cam); r.render(this.lon, cam); this.passe(m.ceu, this.a); r.render(this.ext, cam);
    let cena = this.a;
    if (this.agu.children.length) { this.r.setRenderTarget(this.b); r.clear(); this.passe(m.copia, this.b, { uA: this.a.texture }); r.render(this.agu, cam); cena = this.b; }
    // O vidro lê a cena já com a água, para ela aparecer atrás da janela.
    if (this.vid.children.length) { const de = cena; r.setRenderTarget(this.tv); r.clear(); this.passe(m.copia, this.tv, { uA: de.texture }); U.uCena.value = de.texture; r.render(this.vid, cam); U.uCena.value = this.a.texture; cena = this.tv; }
    this.sobreCena(cena);
    const s = v3().copy(U.uSol.value).multiplyScalar(300).add(cam.position).project(cam), f = v3(); cam.getWorldDirection(f); const vis = f.dot(U.uSol.value) > 0 && !U.uAgua.value ? suave(1.5, .9, Math.max(Math.abs(s.x), Math.abs(s.y))) * suave(-.1, .08, U.uSol.value.y) : 0;
    this.passe(m.raios, this.ra, { uA: cena.texture, uZ: this.a.depthTexture, uTela: v3(s.x * .5 + .5, s.y * .5 + .5, vis) });
    let de = cena; this.bl.forEach((t, i) => { m.desce.uniforms.uPx.value.set(1 / de.width, 1 / de.height); this.passe(m.desce, t, { uA: de.texture, uLim: i ? 0 : .85 }); de = t; });
    for (let i = this.bl.length - 1; i > 0; i--) { m.sobe.uniforms.uPx.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.passe(m.sobe, this.bl[i - 1], { uA: this.bl[i].texture }); }
    // Luz volumétrica: mais forte ao amanhecer, ao entardecer e de noite; fora da qualidade Baixa e da água.
    const vol = this.volume && this.q.mato && !U.uAgua.value ? U.uCeuCam.value * (.13 + (this.por || 0) * 1.5 + this.noite * .5) : 0;
    if (vol > .01) this.passe(m.volume, this.vo, { uZ: this.a.depthTexture, uForca: vol });
    m.fim.uniforms.uV.value = this.vo.texture; m.fim.uniforms.uVol.value = vol > .01 ? 1 : 0;
    this.exp += (this.expAlvo - this.exp) * Math.min(1, dt * 1.6); m.fim.uniforms.uPx.value.set(1 / this.w, 1 / this.h);
    this.passe(m.fim, q.fxaa ? this.ldr : null, { uA: cena.texture, uB: this.bl[0].texture, uR: this.ra.texture, uExp: this.exp, uDano: this.dano, uBrilho: this.brilho });
    if (q.fxaa) { m.fxaa.uniforms.uPx.value.set(1 / this.w, 1 / this.h); this.passe(m.fxaa, null, { uA: this.ldr.texture }); }
  }
  // Resolução dinâmica: cai quando o quadro pesa, volta quando sobra.
  ajustar(ms) {
    this.ms += (Math.min(ms, 120) - this.ms) * .05; if (this.quadros < 150 || this.quadros - (this.ultAj || 0) < 90) return; const min = Math.min(.5, this.q.escala), e = this.escala;
    if (this.ms > 30 && e > min) this.escala = Math.max(min, e - .1); else if (this.ms < 18 && e < this.q.escala) this.escala = Math.min(this.q.escala, e + .05); else return;
    this.ultAj = this.quadros; this.tamanho();
  }
}
