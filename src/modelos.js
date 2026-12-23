/* ====================== MODELOS ESCULPIDOS ====================== */
// Uma malha facetada por junta, desenhada com o mesmo shader das peças. Frente = -z, chão em y = 0.
// Só o visual: aqui se lê o estado da criatura (velocidade, bote, espera), nunca se escreve nele.

/* ---------- ferramentas de escultura ---------- */
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };
const chanfro = c => { const a = .5 - c; return [[-.5, -a], [-.5, a], [-a, .5], [a, .5], [.5, a], [.5, -a], [a, -.5], [-a, -.5]]; };
const LOSANGO = [[0, .5], [.5, 0], [0, -.5], [-.5, 0]], CAIXA = chanfro(.14), OITAVO = chanfro(.24);
// Liga anéis de mesmo número de pontos e fecha as pontas. mat pode ser função (anel, lado); as faces saem sempre para fora.
function tubo(aneis, mat) {
  const tris = [], n = aneis[0].length, de = (i, k) => typeof mat === 'function' ? mat(i, k) : mat;
  const tri = (a, b, c, m) => { const v = vet(sub3(b, a), sub3(c, a)); if (Math.hypot(...v) > 1e-7) tris.push({ v: [a, b, c], m }); };
  for (let i = 0; i + 1 < aneis.length; i++) for (let k = 0; k < n; k++) { const q = (k + 1) % n, A = aneis[i], B = aneis[i + 1], m = de(i, k); tri(A[k], B[k], B[q], m); tri(A[k], B[q], A[q], m); }
  for (const [i, A] of [[-1, aneis[0]], [aneis.length - 1, aneis.at(-1)]]) for (let k = 1; k + 1 < n; k++) i < 0 ? tri(A[0], A[k], A[k + 1], de(-1, 0)) : tri(A[0], A[k + 1], A[k], de(i, 0));
  const vol = tris.reduce((s, { v: [a, b, c] }) => { const w = vet(b, c); return s + a[0] * w[0] + a[1] * w[1] + a[2] * w[2]; }, 0);
  if (vol < 0) for (const t of tris) t.v.reverse(); return tris;
}
// Seções [x, y, z, largura, altura, perfil?] ao longo de z (corpo deitado) ou de y (corpo em pé; a "altura" vira profundidade).
const loft = (eixo, secoes, perfil, mat) => tubo(secoes.map(([x, y, z, w, h, pf]) => (pf || perfil).map(([u, v]) => eixo === 'z' ? [x + u * w, y + v * h, z] : [x + u * w, y, z + v * h])), mat);
// Varredura por pontos [x, y, z, largura, espessura]; ref aponta para onde fica a espessura.
function haste(pontos, mat, perfil = LOSANGO, ref = [0, 0, 1]) {
  return tubo(pontos.map((p, i) => {
    const d = norma(sub3(pontos[Math.min(i + 1, pontos.length - 1)], pontos[Math.max(i - 1, 0)])), u = norma(vet(d, ref)), v = vet(u, d);
    return perfil.map(([a, b]) => [0, 1, 2].map(e => p[e] + u[e] * a * p[3] + v[e] * b * p[4]));
  }), mat);
}
// Lasca pontuda de a até b.
const ponta = (a, b, w, d, mat, ref, meio = .3) => haste([[...a, w * .72, d * .72], [...a.map((v, i) => v + (b[i] - v) * meio), w, d], [...b, 0, 0]], mat, LOSANGO, ref);
// Bloco lapidado: quinas chanfradas em outra cor, que é o que faz a pedra ler de longe. topo encolhe a parte de cima.
const bloco = (x, y, z, w, h, d, mat, borda, { b = .04, topo = 1, fundo = 1 } = {}) => loft('y', [[x, y - h / 2, z, w * fundo - b * 2, d * fundo - b * 2], [x, y - h / 2 + b, z, w * fundo, d * fundo], [x, y + h / 2 - b, z, w * topo, d * topo], [x, y + h / 2, z, w * topo - b * 2, d * topo - b * 2]], CAIXA, (i, k) => i === 0 || i === 2 || k % 2 ? borda : mat);
// Pano: grade fina com espessura. f(coluna 0..1, linha 0..1) devolve o ponto.
function pano(cols, lins, f, mat, avesso, e = .035) {
  const tris = [], g = lado => Array.from({ length: lins + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => { const p = f(i / cols, j / lins); return [p[0], p[1], p[2] + lado * e / 2]; }));
  const A = g(1), B = g(-1), quad = (a, b, c, d, m) => { tris.push({ v: [a, b, c], m }, { v: [a, c, d], m }); };
  for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) { const m = typeof mat === 'function' ? mat(i, j) : mat; quad(A[j][i], A[j + 1][i], A[j + 1][i + 1], A[j][i + 1], m); quad(B[j][i + 1], B[j + 1][i + 1], B[j + 1][i], B[j][i], avesso); }
  for (let j = 0; j < lins; j++) { quad(B[j][0], B[j + 1][0], A[j + 1][0], A[j][0], avesso); quad(A[j][cols], A[j + 1][cols], B[j + 1][cols], B[j][cols], avesso); }
  for (let i = 0; i < cols; i++) { quad(A[lins][i], B[lins][i], B[lins][i + 1], A[lins][i + 1], avesso); quad(B[0][i], A[0][i], A[0][i + 1], B[0][i + 1], avesso); }
  return tris;
}
const move3 = (tris, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Matrix4(); monta(m, x, y, z, rx, ry, rz, 1, 1, 1); return tris.map(t => ({ ...t, v: t.v.map(p => v3(...p).applyMatrix4(m).toArray()) })); };
const espelha = tris => tris.map(t => ({ ...t, v: [t.v[0], t.v[2], t.v[1]].map(p => [-p[0], p[1], p[2]]) }));
const dois = f => [...f, ...espelha(f)];

// Triângulos → geometria. A textura vem do mundo, na densidade dos blocos (1 bloco = 1 repetição), e a cor é a pedida em média.
function geometria(tris) {
  const n = tris.length * 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), cor = new Float32Array(n * 4), tex = new Float32Array(n * 3);
  const EIXO = [[2, 1], [0, 2], [0, 1]], faixa = EIXO.map(e => e.map(a => { const l = tris.flatMap(t => t.v.map(p => p[a])); return [Math.min(...l), Math.max(...l)]; }));
  tris.forEach(({ v, m }, i) => {
    const N = norma(vet(sub3(v[1], v[0]), sub3(v[2], v[0]))), a = N.map(Math.abs), e = a[0] >= a[1] && a[0] >= a[2] ? 0 : a[1] >= a[2] ? 1 : 2, k = m.tex ? Nucleo.T[m.tex] : -1, media = m.tex ? corMedia[k] : [1, 1, 1];
    const tom = (1 + (acaso(613, i, tris.length) - .5) * (m.varia ?? .16)) * (1 + N[1] * (m.topo ?? .16));
    v.forEach((p, q) => {
      const j = i * 3 + q; pos.set(p, j * 3); if (Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]) < 1e-4) pos[j * 3] = 1e-3; // o shader normaliza a posição: vértice na origem daria NaN
      nor.set(N, j * 3); tex.set([k, k, 0], j * 3); cor.set([0, 1, 2].map(c => m.cor[c] / media[c] * tom).concat(m.luz || 0), j * 4);
      // A textura do mundo não se repete fora de 0..1: a peça inteira cabe nela, reduzindo se for maior que um bloco.
      const c = EIXO[e].map((ax, d) => { const [lo, hi] = faixa[e][d], esc = Math.min(m.esc || 1, .98 / Math.max(hi - lo, 1e-3)); return (p[ax] - lo) * esc + .01; }); uv.set(m.chapa ? [.5, .5] : m.deita ? [c[1], c[0]] : c, j * 2); // chapa: cor lisa, sem a borda escura que o shader da mão tira do uv
    });
  });
  const g = new THREE.BufferGeometry(); for (const [k, a, t] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['iC', cor, 4], ['iT', tex, 3]]) g.setAttribute(k, new THREE.BufferAttribute(a, t)); return g;
}

/* ---------- materiais da família do Véu ---------- */
const materia = (c, tex, o = {}) => ({ cor: hex(c).map(v => v * v), tex, ...o });
const COURO = materia('#494279', 'casca_rubra', { deita: true }), COURO_ESC = materia('#322c57', 'casca_rubra'), VENTRE = materia('#6d5f95', 'casca_gelo', { deita: true }), GARRA = materia('#b9aec6', 'casca_gelo');
const BASALTO = materia('#463f6c', 'rocha', { varia: .2 }), RACHADO = materia('#40376a', 'matriz'), LASCADO = materia('#7f74ad', 'rocha', { varia: .24 }), OSSO = materia('#bdb1c0', 'casca_mar', { varia: .1 }), OSSO_VELHO = materia('#8d8199', 'casca_mar', { varia: .2 });
const VEU = materia('#7436ff', null, { luz: 1, varia: 0, topo: 0 }), VEU_FRACO = materia('#6a35b8', null, { luz: .28, varia: .3 }), CRISTAL = materia('#8a55f2', 'gelo', { luz: .3, varia: .5 }), OCO = materia('#0d0a16', null, { varia: 0, topo: 0 });
const PANO = materia('#4a3a70', 'casca_rubra', { varia: .12 }), PANO_ESC = materia('#30264f', 'casca_rubra', { varia: .1 }), FORRO = materia('#6a3166', 'catre_lencol'), BRASA = materia('#ff6a1a', null, { luz: 1.1, varia: 0, topo: 0 });

/* ---------- a Espreita: predadora baixa, ombros acima da cabeça ---------- */
// Perfil do corpo: espinha em quina, costela larga e quilha embaixo.
const DORSO = [[0, .5], [.27, .4], [.5, .06], [.4, -.26], [.14, -.5], [-.14, -.5], [-.4, -.26], [-.5, .06], [-.27, .4]];
const pele = (i, k) => k === 0 || k === 8 ? COURO_ESC : k >= 3 && k <= 5 ? VENTRE : COURO;
const CRANIO = [[-.3, .5], [.3, .5], [.5, .12], [.36, -.5], [-.36, -.5], [-.5, .12]];
const crista = l => l.flatMap(([y, z, h, d]) => ponta([0, y - .05, z], [0, y + h, z + h * .75], .07, d, (i, k) => i === 1 && k % 2 ? LASCADO : BASALTO, [0, .6, 1], .34));
const dedos = (w, z, l) => [-1, 0, 1].flatMap(s => ponta([s * w * .34, .035, z + Math.abs(s) * .02], [s * w * .42, .004, z - l + Math.abs(s) * .02], .045, .05, GARRA, [0, 1, 0]));
const ESPREITA = () => {
  const omoplata = [...loft('y', [[.0, .13, .03, .07, .16], [.015, .04, .0, .15, .26], [.01, -.1, -.01, .15, .22], [0, -.31, .0, .09, .11]], OITAVO, COURO),
    ...haste([[.05, -.06, -.02, .17, .05], [.075, .1, .03, .24, .07], [.045, .27, .11, .15, .05], [.02, .36, .18, 0, 0]], (i, k) => k === 0 || k === 3 ? LASCADO : BASALTO, LOSANGO, [1, .3, 0])];
  const anca = [...loft('y', [[0, .13, .03, .09, .2], [.02, .03, .02, .17, .33], [.02, -.1, -.03, .16, .27], [0, -.29, 0, .09, .12]], OITAVO, COURO),
    ...haste([[.075, -.12, -.06, .1, .03], [.1, 0, .0, .19, .055], [.07, .13, .12, 0, 0]], (i, k) => k === 0 || k === 3 ? LASCADO : BASALTO, LOSANGO, [1, .2, 0])];
  return {
    peito: [...loft('z', [[0, -.02, .2, .22, .24], [0, -.02, .04, .33, .37], [0, -.01, -.16, .44, .48], [0, .02, -.36, .46, .5], [0, .06, -.52, .33, .37], [0, .08, -.62, .2, .24]], DORSO, pele),
      ...crista([[.2, -.44, .13, .15], [.23, -.26, .2, .19], [.19, -.06, .16, .16], [.13, .1, .11, .13]]),
      // Costelas: três quinas de cada lado, marcando a respiração.
      ...dois([-.2, -.08, .04].flatMap((z, i) => haste([[.13 - i * .01, .1, z + .03, .035, .02], [.225 - i * .026, .0, z, .05, .035], [.15 - i * .02, -.16, z - .05, 0, 0]], VENTRE, LOSANGO, [1, 0, 0])))],
    quadril: [...loft('z', [[0, -.02, -.16, .2, .22], [0, -.01, .0, .28, .31], [0, .01, .2, .33, .36], [0, .03, .34, .24, .27], [0, .05, .42, .12, .14]], DORSO, pele), ...crista([[.13, .02, .1, .13], [.15, .17, .08, .11], [.13, .31, .06, .09]])],
    cabeca: [
      // Pescoço, crânio em cunha e focinho.
      ...loft('z', [[0, -.02, .16, .2, .22], [0, .0, .0, .29, .28], [0, .01, -.1, .4, .31], [0, .0, -.21, .36, .27], [0, -.025, -.32, .23, .18], [0, -.04, -.45, .17, .13], [0, -.045, -.49, .11, .08]], CRANIO, (i, k) => k === 0 || k === 5 ? COURO_ESC : COURO),
      // Máscara de osso: três placas com folga entre elas, como se tivesse rachado.
      ...loft('z', [[0, .165, -.05, .12, .02], [0, .182, -.11, .24, .035], [0, .15, -.225, .25, .035], [0, .1, -.285, .13, .03]], CAIXA, (i, k) => k % 2 ? OSSO_VELHO : OSSO),
      ...loft('z', [[0, .085, -.295, .11, .03], [0, .065, -.335, .18, .045], [0, .028, -.44, .15, .04], [0, .0, -.515, .07, .035]], CAIXA, (i, k) => k % 2 ? OSSO_VELHO : OSSO),
      ...dois(haste([[.19, -.02, -.1, .06, .025], [.195, -.045, -.19, .08, .035], [.13, -.045, -.31, .055, .025], [.1, -.04, -.4, 0, 0]], (i, k) => k === 0 || k === 3 ? OSSO : OSSO_VELHO, LOSANGO, [1, .5, 0])),
      // Três olhos: dois rasgos inclinados e um losango na testa.
      ...dois([...haste([[.2, .105, -.11, 0, 0], [.178, .066, -.225, .105, .045], [.115, .02, -.325, 0, 0]], OCO, LOSANGO, [1, .35, -.7]), ...haste([[.206, .1, -.14, 0, 0], [.187, .068, -.228, .066, .05], [.132, .028, -.312, 0, 0]], VEU, LOSANGO, [1, .35, -.7])]),
      ...haste([[0, .21, -.085, 0, 0], [0, .19, -.175, .085, .035], [0, .132, -.27, 0, 0]], VEU, LOSANGO, [0, 1, -.3]),
      // Orelhas-lâmina viradas para trás.
      ...dois(haste([[.12, .1, -.03, .07, .05], [.165, .2, .04, .11, .045], [.2, .33, .2, .06, .03], [.205, .39, .33, 0, 0]], (i, k) => k < 2 ? COURO_ESC : VENTRE, LOSANGO, [1, .4, 0])),
      ...dois([[-.455, .06, .08], [-.38, .085, .05]].flatMap(([z, x, h]) => ponta([x, -.07, z], [x * .95, -.07 - h, z + .01], .026, .03, OSSO)))],
    mandibula: [...loft('z', [[0, .0, .05, .2, .08], [0, -.014, -.08, .24, .1], [0, -.014, -.22, .17, .075], [0, -.004, -.35, .1, .045]], CRANIO, (i, k) => k === 0 ? VEU_FRACO : COURO_ESC),
      ...dois([[-.315, .04, .08], [-.23, .07, .045]].flatMap(([z, x, h]) => ponta([x, .0, z], [x * 1.05, h, z - .01], .024, .028, OSSO)))],
    frenteD: omoplata, frenteE: espelha(omoplata), ancaD: anca, ancaE: espelha(anca),
    antebraco: loft('y', [[0, .05, .0, .09, .1], [0, -.03, .01, .11, .13], [0, -.16, .0, .08, .09], [0, -.3, -.01, .085, .09]], OITAVO, (i, k) => i === 2 ? COURO_ESC : COURO),
    canela: loft('y', [[0, .05, -.01, .08, .1], [0, -.03, .0, .1, .14], [0, -.15, .015, .07, .09], [0, -.29, .01, .065, .08]], OITAVO, (i, k) => i === 2 ? COURO_ESC : COURO),
    pataF: [...loft('y', [[0, .1, .02, .09, .09], [0, .055, -.02, .15, .19], [0, .012, -.03, .17, .23], [0, .0, -.03, .15, .2]], OITAVO, COURO_ESC), ...dedos(.17, -.1, .11)],
    pataT: [...haste([[0, .19, .09, .07, .08], [0, .1, .05, .075, .08], [0, .04, .0, .1, .1]], COURO, OITAVO), ...loft('y', [[0, .075, -.0, .09, .1], [0, .045, -.03, .13, .18], [0, .01, -.03, .145, .2], [0, .0, -.03, .13, .18]], OITAVO, COURO_ESC), ...dedos(.145, -.09, .09)],
    cauda: loft('z', [[0, 0, -.03, .11, .11], [0, 0, .06, .115, .12], [0, 0, .25, .085, .09]], LOSANGO, (i, k) => k === 0 || k === 3 ? COURO_ESC : COURO),
    // A isca: cristal do Véu preso em três garras, o que ela mostra antes do bote.
    isca: [...ponta([0, 0, .06], [0, .02, .34], .11, .13, CRISTAL, [0, 1, 0], .36), ...[0, 2.094, 4.188].flatMap(a => haste([[Math.sin(a) * .03, Math.cos(a) * .03, -.02, .06, .04], [Math.sin(a) * .075, Math.cos(a) * .075, .09, .05, .03], [Math.sin(a) * .05, Math.cos(a) * .05, .2, 0, 0]], BASALTO, LOSANGO, [Math.sin(a), Math.cos(a), 0]))],
  };
};

/* ---------- o Guardião do Véu: remendava o Véu, e o Véu o remendou ---------- */
// Linha de costura: pontos em X curtos por cima de um rasgo aceso.
const costura = l => l.flatMap(([x, y, z, w, a]) => [a, -a].flatMap(r => haste([[x - Math.cos(r) * w / 2, y - Math.sin(r) * w / 2, z, .02, .02], [x, y, z - .018, .032, .03], [x + Math.cos(r) * w / 2, y + Math.sin(r) * w / 2, z, .02, .02]], OSSO)));
const GUARDIAO = () => {
  // Rasgo do peito: borda lascada, luz no fundo e a costura que segura tudo.
  const rasgo = [[.02, 1.08, -.2, 0, 0], [.05, .9, -.32, .15, .07], [-.05, .69, -.36, .27, .08], [.045, .47, -.32, .17, .07], [-.01, .2, -.2, 0, 0]];
  const coxa = loft('y', [[0, .1, 0, .3, .32], [0, -.1, -.01, .34, .38], [0, -.4, -.01, .26, .28], [0, -.62, 0, .22, .24]], OITAVO, PANO_ESC);
  const lamina = (x, y, z, a, l, w, quebrada) => { const s = Math.sin(a), c = Math.cos(a), em = q => [x + s * l * q, y + c * l * q, z + .12 * q]; return quebrada
    ? haste([[...em(-.05), w * .7, .07], [...em(.3), w, .09], [...em(.52), w * .85, .08], [...em(.62), w * .3, .05]], (i, k) => i === 2 ? VEU_FRACO : k % 2 ? OSSO : OSSO_VELHO)
    : [...haste([[...em(-.05), w * .7, .07], [...em(.3), w, .09], [...em(.74), w * .62, .06]], (i, k) => k % 2 ? OSSO : OSSO_VELHO), ...haste([[...em(.72), w * .6, .055], [...em(.8), w * .55, .05], [...em(1), 0, 0]], CRISTAL)]; };
  const dobraPano = (u, n, a) => ((Math.round(u * n) % 2) - .5) * a;
  return {
    quadril: [...loft('y', [[0, -.2, 0, .5, .36], [0, -.08, 0, .74, .5], [0, .1, 0, .7, .48], [0, .2, 0, .56, .4]], OITAVO, PANO_ESC), ...bloco(0, .07, 0, .82, .13, .58, OSSO_VELHO, OSSO, { b: .03 }),
      ...bloco(0, .06, -.31, .24, .24, .08, BASALTO, LASCADO), ...haste([[0, .15, -.36, 0, 0], [0, .06, -.365, .07, .03], [0, -.03, -.36, 0, 0]], VEU),
      // Placas da cintura, uma maior que a outra.
      ...move3(bloco(0, -.2, 0, .3, .46, .1, BASALTO, LASCADO, { fundo: .7 }), .39, .02, -.02, 0, -1.35, 0), ...move3(bloco(0, -.13, 0, .24, .32, .1, BASALTO, LASCADO, { fundo: .7 }), -.39, .02, -.02, 0, 1.35, 0)],
    tronco: [...loft('y', [[0, .0, .02, .5, .36], [0, .22, .01, .62, .42], [0, .5, -.01, .92, .56], [0, .78, -.01, 1.16, .64], [0, 1.0, .02, 1.1, .6], [0, 1.16, .05, .62, .44]], OITAVO, (i, k) => i < 1 ? PANO_ESC : k % 2 || i === 4 ? LASCADO : BASALTO),
      // Peitoral em duas placas, afastadas pelo rasgo.
      ...dois(loft('y', [[.2, .36, -.23, .1, .1], [.28, .5, -.28, .28, .14], [.36, .8, -.29, .4, .16], [.34, .98, -.24, .34, .14], [.28, 1.05, -.18, .2, .08]], CAIXA, (i, k) => k % 2 || i === 0 || i === 3 ? LASCADO : BASALTO)),
      ...haste(rasgo.map(([x, y, z, w, d]) => [x, y, z + .03, w * 1.55, d]), OCO), ...haste(rasgo, VEU), ...costura([[.03, .91, -.375, .33, .5], [-.02, .7, -.425, .44, .42], [.02, .49, -.38, .34, .5]]),
      // Gola alta de pedra, aberta na frente.
      ...dois(move3(bloco(0, .14, 0, .34, .36, .1, BASALTO, LASCADO, { topo: .72 }), .3, 1.04, .16, -.25, -.75, -.2))],
    cabeca: [
      // Capuz: a borda dobra para dentro e deixa o rosto no escuro.
      ...loft('z', [[0, .24, .4, .1, .12], [0, .23, .28, .4, .44], [0, .2, .08, .62, .72], [0, .19, -.16, .64, .78], [0, .17, -.3, .52, .7], [0, .16, -.27, .42, .58], [0, .16, -.08, .36, .5]], [[-.22, .42], [0, .56], [.22, .42], [.5, .08], [.42, -.34], [.16, -.5], [-.16, -.5], [-.42, -.34], [-.5, .08]], (i, k) => i > 3 ? OCO : i === 3 ? FORRO : k === 0 || k === 1 ? PANO : PANO_ESC),
      // Meia máscara de osso: inteira à direita, quebrada à esquerda.
      ...haste([[.075, .42, -.29, .1, .05], [.095, .29, -.375, .17, .09], [.07, .08, -.45, .14, .1], [.025, -.14, -.46, .075, .07], [.0, -.34, -.4, 0, 0]], (i, k) => k < 2 ? OSSO : OSSO_VELHO),
      ...haste([[-.075, .43, -.29, .09, .04], [-.095, .33, -.35, .14, .07], [-.04, .225, -.39, 0, 0]], OSSO_VELHO),
      ...haste([[.04, .18, -.465, 0, 0], [.105, .215, -.44, .055, .05], [.18, .265, -.375, 0, 0]], BRASA), ...haste([[-.03, .13, -.31, 0, 0], [-.105, .175, -.325, .085, .05], [-.19, .24, -.28, 0, 0]], BRASA),
      // Coroa do Véu: cinco lâminas em leque, uma partida.
      ...lamina(-.24, .4, .12, -1.0, .52, .11), ...lamina(-.15, .5, .14, -.5, .72, .13), ...lamina(0, .54, .15, 0, .74, .15), ...lamina(.15, .5, .14, .5, .72, .13, true), ...lamina(.24, .4, .12, 1.0, .52, .11)],
    // Ombro direito: laje de basalto com cacos. Ombro esquerdo: pano remendado.
    ombreiraD: [...move3(bloco(0, 0, 0, .56, .34, .66, RACHADO, LASCADO, { b: .06, topo: .74 }), .06, .08, 0, 0, 0, -.22), ...ponta([.02, .18, -.16], [.12, .5, -.24], .15, .13, CRISTAL), ...ponta([.12, .16, .06], [.34, .56, .08], .19, .16, CRISTAL)],
    ombreiraE: [...pano(6, 3, (u, v) => { const a = -2.5 + u * 5, r = .2 + v * .17; return [-.03 - Math.cos(a * .5) * r * .95, .24 - v * (.52 + dobraPano(u, 6, .14)) - Math.abs(u - .5) * .12, Math.sin(a * .5) * r * 1.35 + dobraPano(u, 6, .05)]; }, (i, j) => i % 2 ? PANO : PANO_ESC, FORRO), ...bloco(-.02, .17, 0, .34, .16, .42, OSSO_VELHO, OSSO, { topo: .7 })],
    bracoD: [...loft('y', [[0, .08, 0, .26, .28], [0, -.08, 0, .34, .36], [0, -.42, 0, .27, .3], [0, -.6, 0, .24, .26]], OITAVO, PANO_ESC), ...bloco(0, -.28, 0, .37, .18, .4, BASALTO, LASCADO)],
    // Manopla: alarga até o punho, com fendas acesas entre os dedos.
    anteD: [...loft('y', [[0, .08, .0, .26, .28], [0, -.06, .0, .38, .4], [0, -.4, 0, .48, .5], [0, -.54, 0, .4, .42]], CAIXA, (i, k) => k % 2 || i === 2 ? LASCADO : RACHADO), ...bloco(0, -.6, 0, .34, .06, .36, VEU_FRACO, VEU_FRACO, { b: .01 }),
      ...bloco(0, -.76, -.01, .42, .3, .42, RACHADO, LASCADO, { b: .05, fundo: .86 }), ...[-.13, 0, .13].flatMap(x => bloco(x, -.86, -.2, .115, .22, .14, BASALTO, LASCADO, { b: .025 })), ...bloco(-.22, -.74, -.12, .12, .22, .17, BASALTO, LASCADO, { b: .03 })],
    bracoE: [...loft('y', [[0, .08, 0, .2, .22], [0, -.08, 0, .24, .26], [0, -.4, 0, .18, .2], [0, -.58, 0, .16, .18]], OITAVO, PANO), ...[-.2, -.3, -.4].flatMap((y, i) => bloco(0, y, 0, .235 - i * .015, .05, .25 - i * .015, OSSO_VELHO, OSSO, { b: .012 }))],
    anteE: [...loft('y', [[0, .06, 0, .17, .19], [0, -.06, 0, .2, .22], [0, -.42, 0, .14, .15]], OITAVO, PANO_ESC), ...[-.1, -.18, -.26, -.34].flatMap((y, i) => bloco(0, y, 0, .205 - i * .012, .045, .22 - i * .014, OSSO_VELHO, OSSO, { b: .01 })), ...bloco(0, -.5, 0, .16, .16, .17, BASALTO, LASCADO, { b: .03 }), ...[-.05, .0, .05].flatMap(x => bloco(x, -.55, -.1, .045, .13, .07, BASALTO, LASCADO, { b: .012 }))],
    // Agulha de remendar o Véu: ponta embaixo, olho em cima.
    agulha: [...haste([[0, -1.22, 0, 0, 0], [0, -.7, 0, .06, .06], [0, .3, 0, .085, .085], [0, 1.12, 0, .1, .08]], (i, k) => k % 2 ? OSSO : OSSO_VELHO), ...dois(haste([[.03, 1.08, 0, .07, .07], [.105, 1.24, 0, .06, .07], [.095, 1.44, 0, .06, .07], [0, 1.6, 0, .07, .07]], (i, k) => k % 2 ? OSSO : OSSO_VELHO)), ...bloco(0, 1.62, 0, .1, .1, .09, OSSO, OSSO, { b: .025, topo: .6 }), ...bloco(0, -.04, 0, .12, .22, .12, FORRO, FORRO, { b: .02 })],
    coxa, canela: [...loft('y', [[0, .08, 0, .22, .24], [0, -.1, 0, .25, .28], [0, -.6, 0, .24, .26]], OITAVO, PANO_ESC), ...loft('y', [[0, .13, -.12, .12, .08], [0, .04, -.1, .28, .2], [0, -.14, -.05, .33, .34], [0, -.46, -.03, .4, .42], [0, -.54, -.02, .34, .36]], CAIXA, (i, k) => k % 2 || i === 3 || i === 0 ? LASCADO : BASALTO)],
    pe: [...loft('z', [[0, .0, .2, .24, .2], [0, -.01, .12, .34, .26], [0, -.03, -.14, .36, .22], [0, -.075, -.36, .3, .13], [0, -.09, -.42, .22, .08]], CAIXA, (i, k) => k % 2 || i === 0 ? LASCADO : BASALTO)],
    capaCima: [...pano(8, 3, (u, v) => [(u - .5) * (1.02 + v * .22), .1 - v * 1.08, .02 + dobraPano(u, 8, .07 + v * .05) + .1 * Math.sin(v * 3.1) - Math.abs(u - .5) * .2], (i, j) => i === 2 && j === 1 ? FORRO : i % 3 === 1 ? PANO_ESC : PANO, FORRO),
      ...haste([[.1, -.18, .19, 0, 0], [.14, -.42, .23, .06, .04], [.05, -.7, .24, .08, .04], [.1, -.96, .2, 0, 0]], VEU), ...move3(costura([[-.13, -.36, 0, .22, .5], [-.09, -.56, 0, .24, .45], [-.07, -.76, 0, .22, .5]]), 0, 0, .275, 0, Math.PI, 0)],
    capaBaixo: pano(8, 3, (u, v) => { const barra = [.72, .95, .8, 1.02, .86, 1.0, .74, .92, .7][Math.round(u * 8)]; return [(u - .5) * (1.24 + v * .22), .04 - v * barra, dobraPano(u, 8, .12 + v * .06) - Math.abs(u - .5) * .2]; }, (i, j) => i === 6 && j === 1 ? FORRO : i % 3 === 1 ? PANO_ESC : PANO, FORRO),
    avental: [...pano(4, 3, (u, v) => { const barra = [.72, .9, 1.0, .84, .78][Math.round(u * 4)]; return [(u - .5) * (.4 - v * .06), -v * barra, dobraPano(u, 4, .05)]; }, (i, j) => i === 1 || i === 2 ? PANO : PANO_ESC, FORRO), ...haste([[0, -.3, -.045, 0, 0], [0, -.42, -.05, .1, .02], [0, -.54, -.045, 0, 0]], VEU_FRACO)],
    estilhaco: [...haste([[0, -.34, 0, 0, 0], [0, -.08, 0, .15, .13], [0, .1, 0, .17, .15], [0, .36, 0, 0, 0]], CRISTAL)],
  };
};

/* ---------- poses ---------- */
const mistura = (a, b, t) => a + (b - a) * t, VOLTA = Math.PI * 2;
// Perna de dois ossos no plano do corpo: ângulos absolutos de cima e de baixo para o pé cair no alvo.
function dobrar(hy, hz, ay, az, l1, l2, joelho) {
  const f = hz - az, d = hy - ay, L = trava(Math.hypot(f, d), Math.abs(l1 - l2) + .003, l1 + l2 - .003), th = Math.atan2(f, d), a = th + joelho * Math.acos(trava((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1));
  return [a, Math.atan2(Math.sin(th) * L - Math.sin(a) * l1, Math.cos(th) * L - Math.cos(a) * l1)];
}
// Um ciclo de passo. No apoio o pé recua exatamente o que o corpo avança, então não desliza. k = quanto do apoio ou do voo já passou.
const passo = (fase, apoio, S) => { const p = fase - Math.floor(fase); if (p < apoio) { const k = p / apoio; return { z: S * (k - .5), y: 0, k, chao: true }; } const k = (p - apoio) / (1 - apoio); return { z: S * (.5 - suave(0, 1, k)), y: Math.sin(k * Math.PI), k, chao: false }; };

function poseEspreita(e, m, t, por, M) {
  const anda = suave(.1, 1, e.v), corre = suave(3, 4.3, e.v), ar = e.ar, b = e.bote, dor = e.dor, s = e.s;
  const arma = (1 - ar) * (1 - b) * suave(.45, .12, m.espera || 0) * (m.espera > 0 ? 1 : 0), baixo = .035 * (1 - anda) + .1 * arma + .09 * e.pouso;
  const folego = Math.sin(t * 2.1 + s), ph = e.fase, onda = Math.sin(VOLTA * ph), passada = e.passada, apoio = mistura(.54, .36, corre);
  // O corpo inclina com o salto, encolhe antes do bote e ondula no galope.
  const nariz = ar * trava((m.v?.[1] || 0) * .07, -.4, .45) - arma * .1 + b * .06 + corre * onda * .1, frente = -.2 * b + arma * .1;
  por('corpo', null, 0, .59 - baixo + anda * (1 - corre) * .018 * Math.cos(VOLTA * ph * 2) + corre * .05 * Math.cos(VOLTA * ph) + folego * .005, .05 + frente, nariz, 0, dor * .12 * Math.sin(t * 40));
  por('peito', 'corpo', 0, .01, -.03, corre * onda * -.12 + .03 + arma * -.12 + folego * .012, (1 - corre) * anda * onda * .05, 0); por('quadril', 'corpo', 0, -.01, .07, corre * onda * .2 + arma * .12, (1 - corre) * anda * onda * -.06, 0);
  // Cabeça baixa que procura devagar; no bote ela vai na frente com a boca aberta.
  const olha = (1 - anda) * (1 - arma) * (Math.sin(t * .6 + s) * .38 + Math.sin(t * 1.7 + s * 2) * .08), boca = .06 + .05 * folego * (1 - anda) + .55 * ar + .3 * arma + .85 * b * (b > .35 ? 1 : b / .35) + .3 * dor;
  por('cabeca', 'peito', 0, .06 - baixo * .3, -.56 - .1 * b, -.16 - nariz * .7 + arma * .16 + corre * onda * .08 + ar * .2 + dor * .35, olha, dor * .3 + olha * -.25); por('mandibula', 'cabeca', 0, -.085, -.1, -boca, 0, 0);
  // Cauda em S, com a isca sempre acima do lombo.
  const cy = Math.sin(t * 1.5 + s) * .22 * (1 - corre * .6), sobe = .5 + arma * .35 - corre * .32 - ar * .35 + Math.sin(t * .9 + s) * .06;
  por('cauda1', 'quadril', 0, .07, .37, sobe - 1.0 + .35, cy * .6, 0); por('cauda2', 'cauda1', 0, 0, .23, -.42 - sobe * .35, cy, 0); por('cauda3', 'cauda2', 0, 0, .23, .3, cy * 1.2, 0, .82); por('isca', 'cauda3', 0, 0, .23, .55 + sobe * .3, cy * 1.4 + Math.sin(t * 3 + s) * .15, 0, .95 + .08 * Math.sin(t * 4 + s));
  // Trote em diagonal; no galope as da frente e as de trás quase se juntam.
  for (const [lado, tras, trote, galope] of [[1, 0, 0, 0], [-1, 0, .5, .13], [1, 1, .5, .56], [-1, 1, 1, .68]]) {
    const q = passo(ph + mistura(trote, galope, corre), apoio, passada * apoio), nome = (tras ? 't' : 'f') + (lado > 0 ? 'D' : 'E'), pausa = (1 - anda) * lado * (tras ? -.05 : .07);
    const z = mistura((tras ? .46 : -.36) + q.z - pausa + frente * .2 + (tras ? 0 : -.12 * b), tras ? .84 : -.8, ar), vira = q.chao ? 0 : anda * Math.sin(q.k * Math.PI) * .7;
    const H = vA.set(lado * (tras ? .165 : .2), tras ? -.01 : .0, tras ? .24 : -.32).applyMatrix4(M[tras ? 'quadril' : 'peito']), hx = H.x, hy = H.y, hz = H.z, pata = tras ? -vira * .9 - ar * 1.1 : -vira - ar * .5;
    // A garra desce quando a pata aponta para baixo: sobe o mesmo tanto para não entrar no chão.
    const y = mistura(q.y * (.06 + .05 * corre) * anda, tras ? .16 : .3, ar) + .23 * Math.max(0, Math.sin(-pata));
    // Tornozelo: na traseira o jarrete fica atrás e acima da pata.
    const dy = tras ? .19 : .09, dz = tras ? .09 : .015, ay = y + dy * Math.cos(pata) - dz * Math.sin(pata), az = z + dy * Math.sin(pata) + dz * Math.cos(pata), [a1, a2] = dobrar(hy, hz, ay, az, tras ? .29 : .3, tras ? .28 : .29, tras ? 1 : -1);
    por('c' + nome, null, hx, hy, hz, a1, 0, 0); por('b' + nome, 'c' + nome, 0, tras ? -.29 : -.3, 0, a2 - a1, 0, 0); por('p' + nome, null, hx, y, z, pata, 0, 0);
  }
}

function poseGuardiao(e, m, t, por, M) {
  const anda = suave(.1, 1, e.v), b = e.bote, dor = e.dor, s = e.s, ph = e.fase, onda = Math.sin(VOLTA * ph), folego = Math.sin(t * 1.3 + s), gT = Number.isFinite(m.golpeT) ? m.golpeT : 9, /* chamado por ovo não tem contador */ cheio = m.chamou ? 3.2 : 4.5;
  // Anúncio dos dois ataques: a manopla sobe antes do soco; a agulha sobe e junta os estilhaços antes da rajada.
  const arma = (1 - b) * (m.espera > 0 ? suave(.5, .1, m.espera) : 0), carga = gT > -.1 ? suave(1, .15, gT) : 0, solta = suave(cheio - .45, cheio - .02, gT) * (gT <= cheio ? 1 : 0), magia = Math.max(carga, solta);
  const apoio = .6, S = e.passada * apoio, cai = .035 * anda * Math.cos(VOLTA * ph * 2);
  por('quadril', null, onda * .05 * anda, 1.3 - .03 * anda - cai - .06 * b + folego * .006, 0, -.05 * anda, onda * -.1 * anda, onda * .035 * anda);
  const curva = -.1 - .05 * anda + arma * .16 - b * .42 + carga * .14 - solta * .12 + dor * .2 + folego * .014, gira = onda * .14 * anda + arma * -.3 + b * .34 + carga * .18;
  por('tronco', 'quadril', 0, .14, 0, curva, gira, onda * -.03 * anda);
  por('cabeca', 'tronco', 0, 1.12, -.2, -curva * .75 - .06 + Math.sin(t * .8 + s) * .03 + dor * .2, -gira * .7 + (1 - anda) * Math.sin(t * .45 + s) * .22, dor * .15);
  // Braço da manopla: pesado, atrasado em relação à perna.
  const bD = mistura(mistura(.12 - onda * .3 * anda + folego * .02, 2.75, arma), 1.3, b), cD = mistura(mistura(.4 + .12 * anda, .95, arma), .18, b);
  por('bracoD', 'tronco', .74, .9, 0, bD, 0, .1 + .12 * (1 - arma) * (1 - b)); por('anteD', 'bracoD', 0, -.58, 0, cD, 0, -.1); por('ombreiraD', 'tronco', .68, .96, 0, bD * .28, 0, arma * .3);
  // Braço da agulha: segura como cajado; na rajada ergue o olho da agulha para o céu.
  const bE = mistura(.42 + onda * .1 * anda + folego * .02, 2.1, magia) - solta * .5, cE = mistura(1.02, .55, magia);
  por('bracoE', 'tronco', -.68, .9, 0, bE, 0, -.16 - magia * .12); por('anteE', 'bracoE', 0, -.56, 0, cE, 0, .06); por('ombreiraE', 'tronco', -.64, .94, 0, bE * .25, 0, -magia * .2);
  por('agulha', 'anteE', 0, -.52, -.07, -(bE + cE + curva) + onda * .05 * anda - solta * .7 + carga * .15, 0, .1);
  for (const [lado, nome, f] of [[1, 'D', 0], [-1, 'E', .5]]) {
    const q = passo(ph + f, apoio, S), sai = q.chao ? suave(.62, 1, q.k) : 1 - suave(0, .45, q.k), chega = q.chao ? 1 - suave(0, .16, q.k) : suave(.6, 1, q.k), pe = anda * (-.62 * sai + .3 * chega);
    // O calcanhar levanta na saída: o pé gira pela ponta, e na chegada pelo calcanhar.
    const pivo = pe < 0 ? -.38 : .18, ay = .14 * Math.cos(pe) + Math.abs(Math.sin(pe)) * Math.abs(pivo) + q.y * .13 * anda, az = q.z + pivo * (1 - Math.cos(pe)) + .14 * Math.sin(pe) + (1 - anda) * lado * -.1;
    const H = vA.set(lado * .27, -.03, 0).applyMatrix4(M.quadril), hx = H.x + lado * .03, hy = H.y, hz = H.z, [a1, a2] = dobrar(hy, hz, ay, az, .6, .56, 1);
    por('coxa' + nome, null, hx, hy, hz, a1, 0, 0); por('canela' + nome, 'coxa' + nome, 0, -.6, 0, a2 - a1, 0, 0); por('pe' + nome, 'canela' + nome, 0, -.56, 0, pe - a2, 0, 0); e['a' + nome] = a1;
  }
  // Pano: cai na vertical apesar da inclinação do tronco, atrasa na marcha e abre no golpe.
  const vento = Math.sin(t * 1.1 + s) * .03, recua = Math.min(0, -curva * .4 - .1 * anda - .1 * magia + vento + onda * .03 * anda) - .02;
  por('capaCima', 'tronco', 0, 1.0, .34, recua, 0, Math.sin(t * .9 + s) * .012); por('capaBaixo', 'capaCima', 0, -.98, .05, -.05 - .16 * anda - .22 * b + Math.sin(t * 1.4 + s - .8) * .05 + Math.sin(VOLTA * (ph * 2 - .2)) * .05 * anda, 0, onda * .03 * anda);
  por('avental', 'quadril', 0, .0, -.33, .04 + Math.max(0, e.aD, e.aE) * .75 + Math.sin(t * 1.6 + s) * .02, 0, 0);
  // Estilhaços: giram em volta, sobem para a agulha na carga e abrem na rajada.
  const topo = vA.set(0, 1.35, 0).applyMatrix4(M.agulha), tx = topo.x, ty = topo.y, tz = topo.z;
  for (let i = 0; i < 5; i++) { const a = mistura(Math.PI * (.13 + i * .185) + Math.sin(t * .5 + s) * .1, t * 5 + i * VOLTA / 5, magia), r = mistura(1.42 - Math.abs(i - 2) * .06, .42, carga) + solta * .9; por('caco' + i, null, Math.cos(a) * r + tx * carga, mistura(2.05 + .5 * Math.sin(Math.PI * i / 4) + Math.sin(t * 1.3 + i * 2.1) * .12, ty, magia), Math.sin(a) * r + tz * carga, .25 * Math.sin(t + i), -a, .32 + carga * .9 + solta * .8); }
}
// A linha do Véu, do olho da agulha até a costura do peito.
function linhaDoVeu(M, base, luz) {
  const a = v3(0, 1.35, 0).applyMatrix4(M.agulha).applyMatrix4(base), c = v3(-.02, .7, -.4).applyMatrix4(M.tronco).applyMatrix4(base), n = 9, em = k => v3().lerpVectors(a, c, k).setY(mistura(a.y, c.y, k) - Math.sin(k * Math.PI) * .42);
  for (let i = 0; i < n; i++) { const p = em(i / n), d = em((i + 1) / n).sub(p), L = d.length(); mC.compose(p.addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L * 1.05, .02, .02)); R.peca(mC, VEU.cor, luz, { redondo: .3, brilho: .6 }); }
}

/* ---------- desenho ---------- */
// juntas: que malha vai em cada junta. ritmo: ciclos de passo por segundo em cada velocidade.
const ESCULPIDOS = {
  espreita: { malhas: ESPREITA, pose: poseEspreita, ritmo: v => 1.5 + v * .3, juntas: { peito: 'peito', quadril: 'quadril', cabeca: 'cabeca', mandibula: 'mandibula', cauda1: 'cauda', cauda2: 'cauda', cauda3: 'cauda', isca: 'isca', cfD: 'frenteD', cfE: 'frenteE', ctD: 'ancaD', ctE: 'ancaE', bfD: 'antebraco', bfE: 'antebraco', btD: 'canela', btE: 'canela', pfD: 'pataF', pfE: 'pataF', ptD: 'pataT', ptE: 'pataT' } },
  guardiao: { malhas: GUARDIAO, pose: poseGuardiao, ritmo: v => .6 + v * .32, extra: linhaDoVeu, juntas: { quadril: 'quadril', tronco: 'tronco', cabeca: 'cabeca', ombreiraD: 'ombreiraD', ombreiraE: 'ombreiraE', bracoD: 'bracoD', anteD: 'anteD', bracoE: 'bracoE', anteE: 'anteE', agulha: 'agulha', coxaD: 'coxa', coxaE: 'coxa', canelaD: 'canela', canelaE: 'canela', peD: 'pe', peE: 'pe', capaCima: 'capaCima', capaBaixo: 'capaBaixo', avental: 'avental', ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['caco' + i, 'estilhaco'])) } },
};
const MAX_MODELO = 180; // criaturas de um tipo por quadro: o mesmo teto que as peças davam para a Espreita
const visual = new WeakMap(); // passo e transições de cada criatura, fora do estado do jogo e do salvamento
const criadas = []; // toda malha instanciada que já existe
const NO_MUNDO = 0, LISA = 1, NA_MAO = 2;
// A mesma escultura em três jeitos: no mundo; lisa, numa cor por instância (dano, luz de módulo); e na mão, em primeira pessoa.
function malhaDe(parte, jeito) {
  if (parte.malhas[jeito]) return parte.malhas[jeito];
  const g = parte.g, geo = jeito ? new THREE.BufferGeometry() : g, n = jeito === NA_MAO ? 8 : parte.max;
  if (jeito) {
    for (const a of ['position', 'normal', 'uv']) geo.setAttribute(a, g.attributes[a]);
    const mao = jeito === NA_MAO, T = new Float32Array(g.attributes.iT.array.map((v, i) => i % 3 === 2 ? +mao : mao ? v : -1)); geo.setAttribute('iT', new THREE.BufferAttribute(T, 3));
    geo.setAttribute('iC', mao ? g.attributes.iC : new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  }
  geo.setAttribute('iL', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  const o = new THREE.InstancedMesh(geo, R.m.pec, n); o.frustumCulled = false; o.count = 0; o.visible = false; R.pec.add(o); criadas.push(o); return parte.malhas[jeito] = o;
}
const novaParte = (tris, max) => { const p = { tris, g: geometria(tris), max, malhas: [] }; malhaDe(p, NO_MUNDO); return p; };
function soltarParte(p) { for (const o of p.malhas) if (o) { R.pec.remove(o); criadas.splice(criadas.indexOf(o), 1); o.geometry.dispose(); o.dispose(); } p.malhas = []; p.g.dispose(); }
// Troca os triângulos de uma parte já criada. Mesma forma: só repinta. Forma nova: refaz a malha.
function refazerParte(p, tris) {
  const g = geometria(tris), igual = tris.length === p.tris.length && g.attributes.position.array.every((v, i) => v === p.g.attributes.position.array[i]); p.tris = tris;
  if (igual) { p.g.attributes.iC.array.set(g.attributes.iC.array); p.g.attributes.iC.needsUpdate = true; g.dispose(); return; }
  soltarParte(p); p.g = g; malhaDe(p, NO_MUNDO);
}
function prepararModelo(F) {
  if (F.partes) return F; F.partes = {}; F.M = {}; const vezes = {}; for (const k of Object.values(F.juntas)) vezes[k] = (vezes[k] || 0) + 1;
  for (const [k, tris] of Object.entries(F.malhas())) F.partes[k] = novaParte(tris, (F.max || MAX_MODELO) * (vezes[k] || 1));
  F.por = (nome, pai, x, y, z, rx, ry, rz, e = 1) => { const m = F.M[nome] || (F.M[nome] = M()); e.length ? monta(m, x, y, z, rx, ry, rz, ...e) : monta(m, x, y, z, rx, ry, rz, e, e, e); if (pai) m.premultiply(F.M[pai]); }; return F;
}
const abrirModelos = () => { for (const o of criadas) o.count = 0; };
function fecharModelos() {
  for (const o of criadas) { o.visible = o.count > 0; if (!o.visible) continue; o.material = R.m.pec; // a troca de qualidade recria o material
    for (const a of [o.instanceMatrix, o.geometry.attributes.iL, o.geometry.attributes.iC]) if (a.isInstancedBufferAttribute) { a.clearUpdateRanges(); a.addUpdateRange(0, o.count * a.itemSize); a.needsUpdate = true; } }
}
// Põe uma parte na matriz dada. cor: [r, g, b, brilho], só para o jeito LISA.
function porParte(parte, matriz, luz, jeito = NO_MUNDO, cor) {
  if (!parte.tris.length) return;
  const o = malhaDe(parte, jeito), i = o.count; if (i >= o.instanceMatrix.count) return; o.count++;
  o.setMatrixAt(i, matriz); o.geometry.attributes.iL.setXYZW(i, luz[0] / 15, luz[1] / 15, luz[2] / 15, 0); if (jeito === LISA) o.geometry.attributes.iC.setXYZW(i, ...cor);
}
// Avança passo e transições. O passo anda pela distância real: parou ou pausou, a perna para junto. Filhote dá passos do tamanho dele.
function estadoVisual(m, dt, ritmo, escala = 1) {
  let e = visual.get(m); if (!e) visual.set(m, e = { p: [...m.p], v: m.anda || 0, fase: 0, ar: 0, bote: 0, dor: 0, pouso: 0, passada: 0, s: m.fase || 0, aD: 0, aE: 0 });
  const d = Math.hypot(m.p[0] - e.p[0], m.p[2] - e.p[2]) / escala, k = v => 1 - Math.exp(-Math.max(0, dt) * v); e.p[0] = m.p[0]; e.p[2] = m.p[2];
  e.v += ((m.anda || 0) / escala - e.v) * k(10); e.passada = e.v / ritmo(e.v); if (d < 1.5 && e.passada > .02) e.fase = (e.fase + d / e.passada) % 1;
  const voando = m.chao === false ? 1 : 0; if (!voando && e.ar > .5) e.pouso = 1; e.ar += (voando - e.ar) * k(voando ? 12 : 20); e.pouso *= 1 - k(7); e.bote += ((m.bote || 0) - e.bote) * k(34); e.dor += ((m.dor > 0 ? 1 : 0) - e.dor) * k(18); return e;
}
// Desenha as juntas já posadas. fora: juntas escondidas neste quadro.
function desenharJuntas(F, base, luz, lisa, fora) { for (const j in F.juntas) if (!fora?.[j]) porParte(F.partes[F.juntas[j]], mC.multiplyMatrices(base, F.M[j]), luz, lisa ? LISA : NO_MUNDO, lisa); }
// base: posição, giro e escala da criatura no mundo. lisa: cor única, sem textura.
function desenharModelo(m, base, t, dt, luz, lisa) {
  const F = prepararModelo(ESCULPIDOS[m.t]), fora = F.pose(estadoVisual(m, dt, F.ritmo, escalaDe(m)), m, t, F.por, F.M);
  desenharJuntas(F, base, luz, lisa, fora); F.extra?.(F.M, base, luz);
}
// Faces na pose parada, para o retrato do diário.
function facesDoModelo(t) {
  const F = prepararModelo(ESCULPIDOS[t]), m = { t, p: [0, 0, 0], fase: 0, chao: true }, fora = F.pose(estadoVisual(m, 0, F.ritmo), m, 0, F.por, F.M);
  return Object.entries(F.juntas).filter(([j]) => !fora?.[j]).flatMap(([j, k]) => F.partes[k].tris.map(({ v, m: q }) => ({ cor: q.cor, luz: q.luz, v: v.map(p => v3(...p).applyMatrix4(F.M[j]).toArray()) })));
}
function retratoModelo(t, ver, oculto) {
  const faces = facesDoModelo(t).map(f => { const v = f.v.map(p => ver(...p)), n = norma(vet(sub3(v[1], v[0]), sub3(v[2], v[0]))); return { ...f, v, n, fundo: v[0][2] + v[1][2] + v[2][2] }; }).filter(f => f.n[2] < 0).sort((a, b) => b.fundo - a.fundo);
  const X = faces.flatMap(f => f.v.map(p => p[0])), Y = faces.flatMap(f => f.v.map(p => p[1])), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = 156 / Math.max(x1 - x0, y1 - y0);
  const cv = document.createElement('canvas'); cv.width = cv.height = 168; const c = cv.getContext('2d'); c.lineJoin = 'round'; c.lineWidth = .7;
  for (const { v, n, cor, luz } of faces) {
    const claro = luz ? 1.1 : .95 - n[1] * .4 - n[0] * .15 + .15; c.fillStyle = c.strokeStyle = oculto ? '#2b2350' : 'rgb(' + cor.map(q => Math.min(255, Math.sqrt(q) * 255 * claro) | 0).join() + ')';
    c.beginPath(); v.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](84 + (q[0] - (x0 + x1) / 2) * k, 84 + (q[1] - (y0 + y1) / 2) * k)); c.closePath(); c.fill(); c.stroke();
  }
  return cv.toDataURL();
}
