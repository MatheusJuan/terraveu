/* ====================== MAGIAS DO VÉU: SINAIS, MALHAS E TRAÇO ====================== */
// Conta pura, como 45-magias-b e 45-magias-c: nada de three.js, mundo ou página. teste-magias.mjs roda os três no Node.
const MG_SEG = 64, MG_PASSOS = 24, MG_VOLTA = Math.PI * 2;
const MG_h = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

/* ---------- os doze sinais ---------- */
// Um véu rasgado e costurado: 3 miolos (losango rasgado, fenda com pontos, losango partido) × 4 cascas (arcos, órbitas, meia-volta, fendas).
// Como 3 e 4 não têm divisor comum, i % 3 e i % 4 dão doze pares diferentes. Nada aqui é letra.
const MG_SINAIS = 12, MG_TRACO = .085;
function MG_sinal(i) {
  const tracos = [], pontos = [], g = i * .62 + .3, polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const vira = [0, 1.57, .6, -.6][i % 4], C = Math.cos(vira), S = Math.sin(vira), miolo = l => linha(l.map(([x, y]) => [x * C - y * S, x * S + y * C])); // o miolo gira com a casca: dois sinais do mesmo miolo não se confundem
  const linha = l => { for (let k = 1; k < l.length; k++) tracos.push([...l[k - 1], ...l[k]]); }, ponto = (a, r, s = .13) => pontos.push([...polar(a, r), s]);
  const arco = (a, abre) => { const n = Math.max(2, Math.round(abre / .42)); linha(Array.from({ length: n + 1 }, (_, k) => polar(a - abre / 2 + abre * k / n, .94))); }; // facetado, como o resto do jogo
  if (i % 3 === 0) { miolo([[-.44, 0], [0, .6], [.44, 0], [.3, -.19]]); miolo([[.13, -.42], [0, -.6], [-.44, 0]]); pontos.push([0, 0, .15]); }
  else if (i % 3 === 1) { miolo([[-.04, .68], [-.2, .3], [-.11, 0], [-.23, -.3], [-.05, -.62]]); miolo([[.05, .56], [.21, .22], [.13, -.06], [.24, -.34], [.04, -.7]]); for (const [x, y] of [[-.34, .26], [.35, .18], [-.38, -.28], [.38, -.36]]) miolo([[x - .1, y + .03], [x + .1, y - .03]]); }
  else { miolo([[-.5, .1], [-.12, .6], [.3, .1], [-.5, .1]]); miolo([[-.3, -.12], [.5, -.12], [.12, -.62], [-.3, -.12]]); }
  const c = i % 4;
  if (c === 0) { arco(g, 1.3); arco(g + Math.PI, 1.3); }
  else if (c === 1) for (let k = 0; k < 3; k++) { arco(g + k * MG_VOLTA / 3, .9); ponto(g + (k + .5) * MG_VOLTA / 3, .92); }
  else if (c === 2) { arco(g, 3.5); ponto(g + Math.PI, .92, .17); }
  else for (let k = 0; k < 4; k++) { const a = g + k * Math.PI / 2; linha([polar(a, .78), polar(a + .12, 1.08)]); if (k % 2) ponto(a + Math.PI / 4, .88, .1); }
  return { tracos, pontos };
}
// Distância até o sinal, em unidades dele. Negativa é dentro do traço.
function MG_distSinal(s, x, y) {
  let d = 9;
  for (const [a, b, c, e] of s.tracos) { const u = c - a, v = e - b, k = trava(((x - a) * u + (y - b) * v) / (u * u + v * v)); d = Math.min(d, Math.hypot(x - a - u * k, y - b - v * k) - MG_TRACO); }
  for (const [a, b, r] of s.pontos) d = Math.min(d, (Math.abs(x - a) + Math.abs(y - b) - r) * .7071);
  return d;
}
// Os doze num quadro só, 4 × 3 células de 64 pontos, guardando a distância: o traço fica nítido de perto e de longe.
const MG_CEL = 64, MG_LADO = 1.3, MG_FAIXA = .4;
function MG_atlas() {
  const L = MG_CEL * 4, d = new Uint8Array(L * MG_CEL * 3);
  for (let i = 0; i < MG_SINAIS; i++) { const s = MG_sinal(i), X = i % 4 * MG_CEL, Y = (i >> 2) * MG_CEL; for (let y = 0; y < MG_CEL; y++) for (let x = 0; x < MG_CEL; x++) d[(Y + y) * L + X + x] = trava(.5 - MG_distSinal(s, ((x + .5) / MG_CEL * 2 - 1) * MG_LADO, ((y + .5) / MG_CEL * 2 - 1) * MG_LADO) / (2 * MG_FAIXA)) * 255; }
  return { L, A: MG_CEL * 3, d };
}

/* ---------- malhas ---------- */
// position: (passo ao longo, ponta do passo, lado). uv.x guarda a parte × 10: 0 linha de dentro, 1 linha de fora, 2 faixa dos sinais, 3 fio, 4 grão.
// Cada passo tem os próprios pontos: é o que deixa o anel se partir em arcos.
function MG_malha(partes, passos) {
  const p = [], n = [], uv = [], idx = [];
  for (const q of partes) for (let i = 0; i < passos; i++) { const o = p.length / 3; for (const [e, l] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { p.push(i, e, l); n.push(0, 0, 1); uv.push(q * 10, 0); } idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  return { p: new Float32Array(p), n: new Float32Array(n), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
}
// O grão é um octaedro: partícula quando pequeno, fragmento de cristal quando esticado. uv traz o canto do triângulo, para acender a aresta.
function MG_malhaGrao() {
  const p = [], n = [], uv = [], idx = [], r = 1 / Math.sqrt(3);
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) for (const [k, v] of [[sx, 0, 0], [0, sy, 0], [0, 0, sz]].entries()) { idx.push(p.length / 3); p.push(...v); n.push(sx * r, sy * r, sz * r); uv.push(40 + (k === 0), +(k === 1)); }
  return { p: new Float32Array(p), n: new Float32Array(n), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
}

/* ---------- traço ---------- */
// Tudo é escrito de novo a cada quadro nestas listas; 45-magias-d desenha e zera. Passou do teto, o que sobra não aparece.
const MG_N = 28, MG_TETO = { anel: 96, fio: 420, grao: 720 }, MG_LINHAS = 64, MG_COL = MG_SEG + 1;
const MG_T = { n: { anel: 0, fio: 0, grao: 0 }, anel: new Float32Array(MG_TETO.anel * MG_N), fio: new Float32Array(MG_TETO.fio * MG_N), grao: new Float32Array(MG_TETO.grao * MG_N), alt: new Float32Array(MG_LINHAS * MG_COL), nAlt: 0, luzes: [] };
const MG_limpa = () => { MG_T.n.anel = MG_T.n.fio = MG_T.n.grao = MG_T.nAlt = MG_T.luzes.length = 0; };
const MG_DEITADO = [0, 0, 0, 1];
// Giro que leva o eixo do anel (para cima) até a direção dada.
function MG_olha(x, y, z) { if (y < -.9999) return [1, 0, 0, 0]; const n = Math.hypot(z, x, 1 + y); return [z / n, 0, -x / n, (1 + y) / n]; }
// Dois eixos no plano de quem olha para d, na mesma volta que o shader dá em MG_olha.
function MG_plano(d) { const q = MG_olha(...d), g = (x, y, z) => { const a = q[1] * z - q[2] * y + q[3] * x, b = q[2] * x - q[0] * z + q[3] * y, c = q[0] * y - q[1] * x + q[3] * z; return [x + 2 * (q[1] * c - q[2] * b), y + 2 * (q[2] * a - q[0] * c), z + 2 * (q[0] * b - q[1] * a)]; }; return [g(1, 0, 0), g(0, 0, 1)]; }
// Anel de raio r em p: duas linhas e, com n sinais, a faixa entre elas. prog desenha a partir de um ponto, para os dois lados.
// apagado, de 0 a .9: quanto o sinal que ainda não acendeu aparece fora do sol. Vai na fração de n, que é inteiro.
// arco: [centro, metade] em radianos. incl: 0 é faixa deitada, π/2 é faixa em pé. chao(x, z, y): altura do chão ali; com ela o anel acompanha os degraus, alto acima deles.
function MG_anel(p, r, { q = MG_DEITADO, larg = .4, esp = .045, incl = 0, seg = 40, cor, sinal = cor, escuro = 0, alfa = 1, giro = 0, quebra = 0, arco, prog = 1, n = 0, acesos = 99, apagado = 0, chao, alto = .07, s = 1 } = {}) {
  const i = MG_T.n.anel; if (i >= MG_TETO.anel || alfa < .004 || prog <= 0 || r <= .01) return; MG_T.n.anel++;
  let lin = -1; const c = arco ? arco[0] : s * 2.4, meio = (arco ? arco[1] : Math.PI) * prog;
  if (chao && MG_T.nAlt < MG_LINHAS) { lin = MG_T.nAlt++; for (let k = 0; k < MG_COL; k++) { const a = c + trava(k / seg * 2 - 1, -1, 1) * Math.PI, x = Math.cos(a), z = Math.sin(a); MG_T.alt[lin * MG_COL + k] = Math.max(...[r - larg / 2, r + larg / 2].map(v => chao(p[0] + x * v, p[2] + z * v, p[1]))) + alto - p[1]; } }
  MG_T.anel.set([p[0], p[1], p[2], r, q[0], q[1], q[2], q[3], cor[0], cor[1], cor[2], escuro, sinal[0], sinal[1], sinal[2], alfa, c, meio, giro, quebra, larg, esp, incl, seg, n && n + apagado, acesos, lin, s], i * MG_N);
}
// Fio de a até b, dobrado por c. torto: rachadura. forma: 0 linha, 1 feixe, 2 fita escura de beira acesa. lado: direção da largura; sem ele, a fita olha para a câmera.
function MG_fio(a, b, { c, esp = .03, espB = esp, cor, nucleo = cor, escuro = 0, alfa = 1, de = 0, ate = 1, torto = 0, forma = 0, fase = 0, s = 1, lado } = {}) {
  const i = MG_T.n.fio; if (i >= MG_TETO.fio || alfa < .004 || ate <= de) return; MG_T.n.fio++; const m = c || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  MG_T.fio.set([a[0], a[1], a[2], esp, b[0], b[1], b[2], espB, cor[0], cor[1], cor[2], escuro, nucleo[0], nucleo[1], nucleo[2], alfa, m[0], m[1], m[2], torto, de, ate, forma, fase, ...(lado || [0, 0, 0]), s], i * MG_N);
}
// Grão em p. estica: quantas vezes mais comprido no eixo q. escuro 1: cristal de corpo fechado e aresta acesa.
function MG_grao(p, tam, { q = MG_DEITADO, estica = 1, cor, aresta = cor, escuro = 0, alfa = 1 } = {}) {
  const i = MG_T.n.grao; if (i >= MG_TETO.grao || alfa < .004 || tam < .002) return; MG_T.n.grao++;
  MG_T.grao.set([p[0], p[1], p[2], tam, q[0], q[1], q[2], q[3], cor[0], cor[1], cor[2], escuro, aresta[0], aresta[1], aresta[2], alfa, estica], i * MG_N);
}

/* ---------- luzes ---------- */
// Quem conjura pede quantas quiser; o jogo acende as quatro que mais pesam perto de quem olha. A vaga é de um id, então a luz entra e sai aos poucos em vez de pular.
// fundo: luz de um lugar, não de um feitiço. Tem vaga própria, a quinta, e não disputa com os avisos.
const MG_LUZES = 4, MG_luz = (id, p, raio, cor, forca, fundo = false) => { if (forca > .003) MG_T.luzes.push({ id, p, raio, cor, forca, fundo }); };
function MG_vagas(vagas, pedidos, olho, dt) {
  const peso = l => { const d = Math.hypot(l.p[0] - olho[0], l.p[1] - olho[1], l.p[2] - olho[2]); return l.forca * l.raio / (3 + Math.max(0, d - l.raio * .5)) * (vagas.some(v => v.id === l.id) ? 1.25 : 1); };
  const quer = pedidos.filter(l => !l.fundo).map(l => [peso(l), l]).sort((a, b) => b[0] - a[0]).slice(0, MG_LUZES).map(q => q[1]), passo = 1 - Math.exp(-dt * 16);
  const fica = vagas.filter(v => { const l = quer.find(q => q.id === v.id); if (l) Object.assign(v, l); v.k += ((l ? 1 : 0) - v.k) * passo; return l || v.k > .02; });
  for (const l of quer) if (fica.length < MG_LUZES && !fica.some(v => v.id === l.id)) fica.push({ ...l, k: passo });
  return fica;
}
