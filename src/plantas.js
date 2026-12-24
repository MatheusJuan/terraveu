// Plantações e veios de minério em volume. Só dados, sem DOM e sem three.js: o montar cola este arquivo antes do nucleo.js, que também roda no Worker.
// Só muda o desenho: mira, colisão, crescimento e números de bloco continuam os de antes.
var Plantas = (() => {
'use strict';
// Texturas novas: sempre no fim da lista do núcleo.
const TEX = ['fl_vermelha', 'fl_amarela', 'fl_branca', 'fl_verde', 'fl_ciano', 'fl_laranja', 'fl_violeta', 'pl_folha', 'pl_folha_clara', 'pl_caule', 'pl_palha', 'pl_grao', 'pl_laranja', 'pl_tuberculo', 'pl_branco', 'mi_carvite', 'mi_cuprel', 'mi_ferrite', 'mi_prisma', 'mi_adamante', 'mi_carvite2', 'mi_cuprel2', 'mi_ferrite2', 'mi_prisma2', 'mi_adamante2', 'pl_cristal2', 'pl_cristal_lilas2', 'cx_ciano2', 'cx_violeta2', 'cx_ambar2', 'pl_cristal', 'cx_ciano', 'cx_violeta', 'cx_ambar', 'cx_caixote', 'cx_ferro', 'cx_madeira', 'pl_cristal_lilas', 'pl_baga', 'pl_madeira', 'pl_ferro', 'cg_lume', 'cg_lume_ponto', 'cg_pao', 'cg_pao_base', 'cg_amargo', 'cg_amargo_ponto', 'cogu_pao', 'cogu_amargo', 'trevo', 'junco', 'samambaia', 'tufo_gelo', 'capim_seco', 'grama_praia', 'musgo_lume', 'trevo_lado', 'av_casca_mar', 'av_mar', 'av_mar2', 'av_lume', 'av_casca_rubra', 'av_rosa', 'av_rosa2', 'av_casca_gelo', 'av_gelo', 'av_gelo2', 'av_casca_duna', 'av_oliva', 'av_fruto', 'limo', 'musgo_toxico_lado', 'rocha_toxica', 'lodo_toxico', 'escoria', 'cinza', 'tox_pele', 'tox_pele2', 'tox_amarelo', 'tox_furo', 'tox_dedo', 'tox_ampola', 'tox_haste', 'mix011', 'mix012', 'mix013', 'mix021', 'mix022', 'mix023', 'mix031', 'mix032', 'mix033', 'mix121', 'mix122', 'mix123', 'mix131', 'mix132', 'mix133', 'mix231', 'mix232', 'mix233'];

/* ---------- plantações ---------- */
// Caixa na grade de 16: [x0,y0,z0,x1,y1,z1,textura]. Frente e fundo não importam: a malha gira o canteiro ao acaso.
const caixa = (x, y, z, w, h, d, t) => [x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, t];
// Pés espalhados pelo canteiro, com um pequeno desvio fixo para não formar grade.
const PES3 = [[4.5, 4], [11.5, 6.5], [6, 11.5]], PES4 = [[4, 4.5], [11.5, 4], [4.5, 11.5], [11, 11]], PES6 = [[3.5, 3], [10, 3.5], [13, 8.5], [3, 9], [7.5, 8], [9.5, 13]];
const trigo = e => e === 0 ? PES6.flatMap(([x, z], i) => [caixa(x, 0, z, 1, 2 + i % 2, 1, 'pl_folha_clara')])
  : PES6.flatMap(([x, z], i) => {
    const alto = [0, 6, 9, 11][e] + i % 3, talo = e === 3 ? 'pl_palha' : 'pl_folha', folha = e === 3 ? 'pl_palha' : 'pl_folha_clara', c = [caixa(x, 0, z, 1, alto, 1, talo)];
    c.push(caixa(x + (i % 2 ? 1.5 : -1.5), alto * .35, z, 2, 1, 1, folha), caixa(x, alto * .6, z + (i % 2 ? -1.5 : 1.5), 1, 1, 2, folha));
    if (e === 2) c.push(caixa(x, alto, z, 1.8, 3, 1.8, 'pl_folha_clara'));
    if (e === 3) c.push(caixa(x, alto, z, 2.6, 1.6, 1.6, 'pl_grao'), caixa(x, alto + 1.6, z, 1.6, 1.6, 2.6, 'pl_grao'), caixa(x, alto + 3.2, z, 2.2, 1.6, 1.4, 'pl_grao'), caixa(x, alto + 4.8, z, .6, 1.4, .6, 'pl_palha'));
    return c;
  });
const cenoura = e => e === 0 ? PES3.flatMap(([x, z]) => [caixa(x, 0, z, 1, 2.4, 1, 'pl_folha'), caixa(x + .8, 1.6, z, 1.6, 1, 1, 'pl_folha_clara')])
  : PES3.flatMap(([x, z], i) => {
    const h = [0, 4, 6, 7][e] + i % 2, c = e === 3 ? [caixa(x, 0, z, 3.6, 2.4, 3.6, 'pl_laranja'), caixa(x, 2.4, z, 2.6, .8, 2.6, 'pl_laranja')] : [], y = e === 3 ? 3 : 0;
    c.push(caixa(x, y, z, 1, h, 1, 'pl_folha'), caixa(x, y + h - 1, z, 2.4, 1.6, 2.4, 'pl_folha_clara'));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]].slice(0, e + 1)) c.push(caixa(x + dx * 1.4, y + h * .45, z + dz * 1.4, 1 + Math.abs(dx), 1, 1 + Math.abs(dz), 'pl_folha'), caixa(x + dx * 2.6, y + h * .6, z + dz * 2.6, 1.4, 1.2, 1.4, 'pl_folha_clara'));
    return c;
  });
const batata = e => PES3.flatMap(([x, z], i) => {
  const r = [2, 3.4, 4.6, 5][e], c = [caixa(x, 0, z, 1, [1.5, 3, 4.5, 5][e], 1, 'pl_caule')], y = [1, 2, 3, 3.5][e] + i % 2;
  c.push(caixa(x, y, z, r, 1.6 + e * .4, r * .7, 'pl_folha'), caixa(x + (i % 2 ? .8 : -.8), y + 1.4 + e * .3, z + .6, r * .7, 1.4, r * .7, 'pl_folha_clara'));
  if (e > 1) c.push(caixa(x - 1.6, y - 1, z + 1.4, 2.4, 1.2, 2.4, 'pl_folha'));
  if (e === 3) c.push(caixa(x + 2.4, 0, z + 1.6, 3, 2.2, 2.6, 'pl_tuberculo'), caixa(x - 2, 0, z - 2, 2.4, 1.8, 2.2, 'pl_tuberculo'), caixa(x + .5, y + 3.4, z, 1.6, .9, 1.6, 'pl_branco'), caixa(x + .5, y + 4.3, z, .7, .5, .7, 'pl_grao'));
  return c;
});
const folhaRasteira = (x, z, w, y, t) => [caixa(x, 0, z, .8, y, .8, 'pl_caule'), caixa(x, y, z, w, .8, w * .7, t), caixa(x, y + .1, z, w * .6, .8, w, t)];
const abobora = e => {
  if (e === 0) return [caixa(8, 0, 8, 1, 2.5, 1, 'pl_caule'), caixa(6.5, 2, 8, 3, .8, 2.2, 'pl_folha_clara'), caixa(9.5, 2.4, 8, 3, .8, 2.2, 'pl_folha_clara')];
  const c = [...folhaRasteira(3.5, 4, e + 3, e + 1, 'pl_folha'), ...folhaRasteira(12.5, 3.5, e + 2.5, 2, 'pl_folha_clara'), ...folhaRasteira(3.5, 12.5, e + 2, 2.6, 'pl_folha_clara')];
  if (e === 1) c.push(...folhaRasteira(11.5, 11.5, 5, 2.4, 'pl_folha'), caixa(8, 0, 8, 1, 3, 1, 'pl_caule'), caixa(8, 3, 8, 4, .8, 3, 'pl_folha'));
  if (e === 2) c.push(caixa(9, 0, 9, 6, 5, 5, 'pl_folha_clara'), caixa(9, 0, 9, 5, 5, 6, 'pl_folha_clara'), caixa(9, 5, 9, 1, 2, 1, 'pl_caule'));
  // Três blocos cruzados fazem os gomos; o topo afunda em volta do cabo.
  if (e === 3) c.push(caixa(8.5, 0, 8.5, 11, 8, 8, 'abobora_lado'), caixa(8.5, 0, 8.5, 8, 8, 11, 'abobora_lado'), caixa(8.5, .5, 8.5, 9.8, 8.4, 9.8, 'abobora_lado'), caixa(8.5, 8.9, 8.5, 5, .8, 5, 'abobora_topo'), caixa(8.5, 9.7, 8.5, 1.6, 2.4, 1.6, 'pl_caule'), caixa(10, 11.4, 8.5, 2.2, .9, 1.2, 'pl_caule'));
  return c;
};
const algodao = e => PES3.flatMap(([x, z], i) => {
  const h = [3, 6, 9, 11][e] + i % 2, c = [caixa(x, 0, z, 1, h, 1, e === 3 ? 'pl_tuberculo' : 'pl_caule')];
  c.push(caixa(x + 1.6, h * .35, z, 2.6, .9, 1.8, 'pl_folha'), caixa(x - 1.6, h * .55, z, 2.6, .9, 1.8, 'pl_folha'), caixa(x, h - 1, z, 2, 1.4, 2, 'pl_folha_clara'));
  const tufo = (px, py, pz, r) => c.push(caixa(px, py, pz, r, r * .8, r * .7, 'pl_branco'), caixa(px, py, pz, r * .7, r * .8, r, 'pl_branco'), caixa(px, py + r * .8, pz, r * .6, r * .25, r * .6, 'pl_branco'));
  if (e === 2) tufo(x, h, z, 2);
  if (e === 3) { tufo(x, h, z, 4); tufo(x + 2.4, h * .5, z + 1, 2.8); tufo(x - 2.2, h * .7, z - 1, 2.6); }
  return c;
});
const CULTIVOS = { grao: trigo, cenoura, batata, abobora, algodao };

/* ---------- cristal e bagas ---------- */
// Feixe de prismas: cada haste afina em degraus até a ponta.
const haste = (x, z, w, h, t) => [caixa(x, 0, z, w, h * .72, w, t), caixa(x, h * .72, z, w * .68, h * .18, w * .68, t), caixa(x, h * .9, z, w * .32, h * .1, w * .32, t)];
const CRISTAL = [
  ...haste(8, 8, 4.6, 15.5, 'pl_cristal'), ...haste(4.4, 7, 3.2, 10, 'pl_cristal_lilas'), ...haste(11.6, 9, 3.2, 11.5, 'pl_cristal_lilas'),
  ...haste(9, 4.4, 2.6, 8, 'pl_cristal'), ...haste(6.6, 11.6, 2.6, 6.5, 'pl_cristal'), ...haste(12.4, 5, 1.8, 4.5, 'pl_cristal'), ...haste(3.6, 11, 1.8, 4, 'pl_cristal_lilas'),
];
// Bagas soltas em volta da folhagem (que continua em duas placas): três caixas cruzadas arredondam cada uma.
const baga = ([x, y, z]) => [caixa(x, y + .4, z, 2.1, 1.2, 1.2, 'pl_baga'), caixa(x, y + .4, z, 1.2, 1.2, 2.1, 'pl_baga'), caixa(x, y, z, 1.3, 2, 1.3, 'pl_baga')];
const BAGAS = [[4.4, 7, 5.6], [11.6, 6, 10.4], [11, 9, 4.2], [5, 8, 11.8], [5.8, 3.6, 10.4], [10.6, 3, 4.8], [8.8, 10.4, 7.6], [7.2, 5.6, 8.8], [12.2, 4.6, 12.6]].flatMap(baga);

/* ---------- cogumelos ---------- */
// Lume: três chapéus redondos com pintas que brilham. Pão: chapéu largo e baixo. Amargoso: haste fina e chapéu em cone, com pintas.
const lume = (x, z, h, r, pintas) => [caixa(x, 0, z, r * .5, h, r * .5, 'pl_branco'), caixa(x, h, z, r * 2, r * .45, r * 2, 'cg_lume'), caixa(x, h + r * .45, z, r * 1.45, r * .4, r * 1.45, 'cg_lume'), caixa(x, h + r * .85, z, r * .75, r * .25, r * .75, 'cg_lume'),
  ...(pintas ? [[-.45, .45, .73], [.73, .45, -.3], [-.73, .45, -.35], [.3, .45, -.73], [.1, 1.1, .1]].map(([a, b, c]) => caixa(x + a * r, h + b * r, z + c * r, r * .28, r * .22, r * .28, 'cg_lume_ponto')) : [])];
const paozinho = (x, z, h, r) => [caixa(x, 0, z, r * .7, h, r * .7, 'pl_branco'), caixa(x, h, z, r * 1.7, r * .2, r * 1.7, 'cg_pao_base'), caixa(x, h + r * .2, z, r * 2.3, r * .45, r * 2.3, 'cg_pao'), caixa(x, h + r * .65, z, r * 1.7, r * .3, r * 1.7, 'cg_pao'), caixa(x, h + r * .95, z, r * .9, r * .18, r * .9, 'cg_pao')];
const amargo = (x, z, h, r) => [caixa(x, 0, z, r * .45, h, r * .45, 'pl_branco'), caixa(x, h * .55, z, r * .8, r * .2, r * .8, 'pl_branco'), caixa(x, h, z, r * 2, r * .5, r * 2, 'cg_amargo'), caixa(x, h + r * .5, z, r * 1.45, r * .55, r * 1.45, 'cg_amargo'), caixa(x, h + r * 1.05, z, r * .85, r * .55, r * .85, 'cg_amargo'), caixa(x, h + r * 1.6, z, r * .4, r * .45, r * .4, 'cg_amargo'),
  ...[[.72, .75, .3], [-.3, .75, .72], [-.72, .7, -.2], [.2, .7, -.72], [.43, 1.3, -.1], [-.15, 1.3, .43]].map(([a, b, c]) => caixa(x + a * r, h + b * r, z + c * r, r * .3, r * .3, r * .3, 'cg_amargo_ponto'))];
const COGUMELOS = {
  cogumelo: [...lume(7, 7.4, 6, 3.4, true), ...lume(11.8, 10.4, 3.6, 2.2, true), ...lume(5, 11.8, 2.4, 1.7, false)],
  cogu_pao: [...paozinho(7.2, 7.6, 3.6, 3.6), ...paozinho(11.8, 11, 2, 2.2), ...paozinho(11.4, 4.4, 1.2, 1.5)],
  cogu_amargo: [...amargo(7.4, 8, 7, 2.6), ...amargo(11.4, 5.4, 4.4, 1.9), ...amargo(10.6, 11.6, 2.4, 1.4)],
};

/* ---------- flores ---------- */
// Haste, duas folhas e a corola: três pés de alturas diferentes. Sem "firme", o alto balança com o vento.
const flor = (x, z, h, r, t) => [caixa(x, 0, z, .8, h, .8, 'pl_caule'), caixa(x + 1.2, h * .35, z, 2.2, .6, 1.2, 'pl_folha_clara'), caixa(x - 1.2, h * .55, z, 2.2, .6, 1.2, 'pl_folha'),
  caixa(x, h, z, r * 2, .9, r * .8, t), caixa(x, h, z, r * .8, .9, r * 2, t), caixa(x, h + .4, z, r * 1.2, 1, r * 1.2, t), caixa(x, h + 1.3, z, r * .7, .8, r * .7, 'pl_grao')];
const FLORES = Object.fromEntries([['flor_ambar', 'fl_laranja', 1], ['flor_lilas', 'fl_violeta', .95], ['brasa_flor', 'fl_vermelha', 1], ['sol_seco', 'fl_amarela', .8], ['estrela_gelo', 'fl_branca', .9], ['flor_fel', 'fl_verde', 1], ['flor_abissal', 'fl_ciano', 1.25]]
  .map(([k, t, e]) => [k, [...flor(7, 8, 9 * e, 2.4 * e, t), ...flor(11.6, 5, 5.6 * e, 1.8 * e, t), ...flor(5, 12, 4 * e, 1.5 * e, t)]]));

/* ---------- vigas ---------- */
// Cintas em baixo e em cima, montantes nas bordas e um rebite em cada canto, só nos quatro lados.
function moldura(d, T) {
  const e = d >> 1, lado = (a0, y0, a1, y1, s, t) => naFace(e === 0 ? [y0, a0, y1 - y0, a1 - a0, s] : [a0, y0, a1 - a0, y1 - y0, s], d, T[t]);
  return e === 1 ? [] : [lado(0, 0, 16, 2.2, .9, 'pl_ferro'), lado(0, 13.8, 16, 16, .9, 'pl_ferro'), lado(0, 2.2, 2.4, 13.8, .6, 'pl_madeira'), lado(13.6, 2.2, 16, 13.8, .6, 'pl_madeira'),
    ...[[1, .6], [13.8, .6], [1, 14.2], [13.8, 14.2]].map(([a, y]) => lado(a, y, a + 1.2, y + 1.2, 1.5, 'cobre_liso'))];
}

/* ---------- veios ---------- */
// Na face: [a, b, largura, altura, saliência], em 16 avos. Cada veio tem um feitio, para se reconhecer sem olhar a cor.
const VEIOS = {
  v_carvao: ['mi_carvite', [ // placas largas em degraus
    [[1.5, 1.5, 6.5, 4.5, 1.4], [2.8, 2.4, 4, 2.7, 2.8], [8.5, 9, 6.5, 4.5, 1.8], [10, 10.1, 3.6, 2.3, 3.2], [10.5, 2, 3.5, 3, 1.2]],
    [[2, 7, 7, 6, 1.2], [3.1, 8.1, 4.8, 3.8, 2.4], [4.3, 9.2, 2.4, 1.6, 3.6], [9.5, 1.5, 5, 3.8, 1.8], [10.7, 2.5, 2.6, 1.8, 3], [11, 10.5, 3.5, 3, 1.4]]]],
  v_cobre: ['mi_cuprel', [ // lingotes, com um cubo menor saltando do maior
    [[2, 2, 5.6, 5.6, 1.8], [3.3, 3.3, 3, 3, 3.6], [8, 9, 6.6, 4.4, 2], [10, 2.5, 3.4, 3, 1.4]],
    [[8, 2.5, 6, 4.6, 1.6], [1.5, 7.5, 5.4, 5.4, 2], [2.8, 8.8, 2.8, 2.8, 3.8], [9, 10, 4.6, 4.2, 1.8]]]],
  v_ferro: ['mi_ferrite', [ // barras compridas
    [[2, 3, 2.8, 10, 2], [6.8, 6, 2.8, 9, 2.6], [11.5, 1.5, 2.6, 8.5, 1.6], [11, 12, 3.6, 2.4, 1.2]],
    [[1.5, 2, 9, 2.8, 2], [6, 7, 8.5, 2.8, 2.6], [2, 11.5, 8, 2.6, 1.6], [12, 2, 2.6, 3.4, 1.2]]]],
  v_prisma: ['mi_prisma', [ // cubos acesos, uns saindo dos outros
    [[2, 2, 4.2, 4.2, 3.2], [3, 3, 2.2, 2.2, 5], [8.5, 6, 4.6, 4.6, 3.6], [9.8, 7.3, 2, 2, 5.4], [3, 10.2, 3.4, 3.4, 2.6]],
    [[9, 1.8, 4.2, 4.2, 3], [10, 2.8, 2.2, 2.2, 4.8], [2.5, 7, 4.8, 4.8, 3.6], [3.9, 8.4, 2, 2, 5.6], [10, 10.5, 3.4, 3.4, 2.4]]]],
  v_diamante: ['mi_adamante', [ // pirâmide em degraus, com gemas soltas em volta
    [[4, 3.8, 8.4, 8.4, 1.4], [5.3, 5.1, 5.8, 5.8, 2.8], [6.5, 6.3, 3.4, 3.4, 4.2], [7.4, 7.2, 1.6, 1.6, 5.4], [.8, .8, 3.2, 3.2, 2.4]],
    [[6.5, 6, 8, 8, 1.4], [7.8, 7.3, 5.4, 5.4, 2.8], [9, 8.5, 3, 3, 4.4], [1.5, 1.5, 4, 4, 2.2], [2.5, 2.5, 2, 2, 3.6], [1.5, 11.5, 3, 3, 1.8]]]],
};
// Quarto de volta em torno do eixo do bloco.
const girado = c => [16 - c[5], c[1], c[0], 16 - c[2], c[4], c[3], c[6]];
// Caixa da face d (0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z), saindo do cubo.
function naFace([a, b, w, h, s], d, t) {
  const e = d >> 1, u = (e + 1) % 3, v = (e + 2) % 3, c = [0, 0, 0, 0, 0, 0, t];
  c[e] = d % 2 ? -s : 16; c[e + 3] = d % 2 ? 0 : 16 + s; c[u] = a; c[u + 3] = a + w; c[v] = b; c[v + 3] = b + h;
  return c;
}
function montar({ blocos, B, T }) {
  const textura = c => [...c.slice(0, 6), T[c[6]]];
  const variado = (c, i) => textura(/^pl_cristal/.test(c[6]) && (i / 3 | 0) % 2 ? [...c.slice(0, 6), c[6] + '2'] : c);
  for (const [k, fazer] of Object.entries(CULTIVOS)) for (let e = 0; e < 4; e++) {
    let voltas = fazer(e).map(textura); const def = blocos[B[k + e]]; def.malha = [voltas];
    for (let q = 1; q < 4; q++) def.malha.push(voltas = voltas.map(girado));
  }
  const cristal = blocos[B.cristal]; let volta = CRISTAL.map(variado); cristal.firme = true; cristal.malha = [volta];
  for (let q = 1; q < 4; q++) cristal.malha.push(volta = volta.map(girado));
  blocos[B.arbusto].frutos = BAGAS.map(textura);
  for (const k in COGUMELOS) { const def = blocos[B[k]]; let v = COGUMELOS[k].map(textura); def.firme = true; def.malha = [v]; for (let q = 1; q < 4; q++) def.malha.push(v = v.map(girado)); }
  for (const k in FLORES) { const def = blocos[B[k]]; let v = FLORES[k].map(textura); def.malha = [v]; for (let q = 1; q < 4; q++) def.malha.push(v = v.map(girado)); }
  for (const k of ['viga', 'viga_musgo']) blocos[B[k]].relevo = [0, 1, 2, 3, 4, 5].map(d => [moldura(d, T)]);
  // relevo[d]: dois feitios, cada um em quatro giros na própria face.
  for (const [k, [t, feitios]] of Object.entries(VEIOS)) blocos[B[k]].relevo = [0, 1, 2, 3, 4, 5].map(d => feitios.flatMap(f => {
    const voltas = []; let atual = f;
    for (let q = 0; q < 4; q++) { voltas.push(atual.map((c, i) => naFace(c, d, T[i % 2 ? t + '2' : t]))); atual = atual.map(([a, b, w, h, s]) => [16 - b - h, a, h, w, s]); }
    return voltas;
  }));
}
return { TEX, CULTIVOS, VEIOS, montar };
})();
if (typeof module !== 'undefined') module.exports = Plantas;
