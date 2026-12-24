// Núcleo do Terravéu: dados, geração do mundo, luz, água, malhas e inventário.
// Sem DOM e sem three.js: roda igual na página, no Worker e no teste em Node.
const Nucleo = (() => {
'use strict';
const OB = typeof module !== 'undefined' ? require('./objetos.js') : Objetos;
const PL = typeof module !== 'undefined' ? require('./plantas.js') : Plantas;
const FR = typeof module !== 'undefined' ? require('./frentes.js') : Frentes;
const H = 144, MAR = 36;

/* ---------- blocos ---------- */
const TEX = ['relva_topo','relva_lado','ouro_topo','ouro_lado','neve','neve_lado','terra','rocha','pedra','areia','cascalho',
  'casca_mar','miolo_mar','folha_mar','casca_rubra','miolo_rubro','folha_rubra','casca_gelo','miolo_gelo','folha_gelo','tabua',
  'v_carvao','v_cobre','v_ferro','v_prisma','bancada_topo','bancada_lado','forno_topo','forno_lado','forno_aceso','bau_topo','bau_lado',
  'lanterna','vidro','tijolo','gelo','agua','magma','matriz','viga','capim','flor_ambar','flor_lilas','cogumelo','arbusto','arbusto_vazio',
  'espinheiro','catre','arada','grao0','grao1','grao2','grao3','corda','basalto','cristal','lume','porta','capim_ouro','porta_cima','catre_manta','catre_lencol','arada_umida','arada_adubo','arada_adubo_umida',
  'cen0','cen1','cen2','cen3','bat0','bat1','bat2','bat3','abo0','abo1','abo2','abo3','alg0','alg1','alg2','alg3','abobora_lado','abobora_topo','abobora_cara','folha_fruta','muda',
  'barro','musgo_topo','musgo_lado','espinho','espinho_ponta',
  'musgo_topo1','musgo_topo2','musgo_topo3','musgo_lado1','musgo_lado2','musgo_lado3','tabua_musgo0','tabua_musgo1','tabua_musgo2','viga_musgo0','viga_musgo1','viga_musgo2','casca_mar_musgo0','casca_mar_musgo1','casca_mar_musgo2','casca_rubra_musgo0','casca_rubra_musgo1','casca_rubra_musgo2',
  'lodo','alga','capim_mar','coral','casco','casco_luz','v_diamante','solar_topo','ger_carvite','ger_veu','ref2_lado','ref2_aceso', ...OB.TEX, ...PL.TEX, 'brasa_flor','sol_seco','estrela_gelo','flor_fel','flor_abissal','chapeu_lume','talo_cogu','capim_baixo','capim_alto','capim_ouro_baixo','capim_ouro_alto','mina_madeira','mina_ferro','mina_cobre', ...FR.flatMap(f => f.texturas || [])];
const T = Object.fromEntries(TEX.map((n, i) => [n, i]));
const TIPO = { NADA: 0, CUBO: 1, CRUZ: 2, LIQ: 3, MODELO: 4 };

const blocos = [{ k: 'ar', n: 'Ar', tipo: 0, op: false, solido: false, opac: 0 }];
const B = { ar: 0 };
function bloco(k, n, tex, o = {}) {
  const t = Array.isArray(tex) ? tex : [tex, tex, tex];
  const d = { k, n, tipo: 1, op: true, solido: true, opac: 15, dureza: 1, ferr: null, nivel: 0, drop: k, ...o,
    tex: t.map(x => T[x]) };
  if (d.tipo !== 1) { d.op = false; d.opac = o.opac ?? 0; }
  if (d.tipo === 2) d.solido = false;
  B[k] = blocos.length; blocos.push(d);
}
const CRUZ = { tipo: 2, dureza: 0.05, opac: 0 };
bloco('relva', 'Relva', ['relva_topo', 'relva_lado', 'terra'], { dureza: .7, ferr: 'pa', drop: 'terra' });
bloco('relva_ouro', 'Relva dourada', ['ouro_topo', 'ouro_lado', 'terra'], { dureza: .7, ferr: 'pa', drop: 'terra' });
bloco('relva_neve', 'Terra nevada', ['neve', 'neve_lado', 'terra'], { dureza: .7, ferr: 'pa', drop: 'terra' });
bloco('terra', 'Terra', 'terra', { dureza: .6, ferr: 'pa' });
bloco('rocha', 'Rocha', 'rocha', { dureza: 2, ferr: 'pic', nivel: 1, drop: 'pedra' });
bloco('pedra', 'Pedra bruta', 'pedra', { dureza: 2.2, ferr: 'pic', nivel: 1 });
bloco('areia', 'Areia', 'areia', { dureza: .6, ferr: 'pa' });
bloco('cascalho', 'Cascalho', 'cascalho', { dureza: .7, ferr: 'pa' });
bloco('tronco_mar', 'Tronco de lumeira', ['miolo_mar', 'casca_mar', 'miolo_mar'], { dureza: 1.8, ferr: 'mac' });
bloco('folha_mar', 'Folhas de lumeira', 'folha_mar', { dureza: .25, op: false, opac: 1, folha: true, drop: null });
bloco('tronco_rubro', 'Tronco rubro', ['miolo_rubro', 'casca_rubra', 'miolo_rubro'], { dureza: 1.8, ferr: 'mac' });
bloco('folha_rubra', 'Folhas rubras', 'folha_rubra', { dureza: .25, op: false, opac: 1, folha: true, drop: null });
bloco('tronco_gelo', 'Tronco gélido', ['miolo_gelo', 'casca_gelo', 'miolo_gelo'], { dureza: 1.8, ferr: 'mac' });
bloco('folha_gelo', 'Folhas gélidas', 'folha_gelo', { dureza: .25, op: false, opac: 1, folha: true, drop: null });
bloco('tabua', 'Tábua', 'tabua', { dureza: 1.5, ferr: 'mac' });
bloco('v_carvao', 'Veio de carvite', 'v_carvao', { dureza: 2.6, ferr: 'pic', nivel: 1, drop: 'carvao', xp: 2 });
bloco('v_cobre', 'Veio de cuprel', 'v_cobre', { dureza: 2.8, ferr: 'pic', nivel: 1, drop: 'cobre_bruto', xp: 1 });
bloco('v_ferro', 'Veio de ferrite', 'v_ferro', { dureza: 3, ferr: 'pic', nivel: 2, drop: 'ferro_bruto', xp: 2 });
bloco('v_prisma', 'Veio de prisma', 'v_prisma', { dureza: 4, ferr: 'pic', nivel: 3, drop: 'prisma', xp: 9, luz: [0, 5] });
bloco('bancada', 'Bancada de criação', ['bancada_topo', 'bancada_lado', 'tabua'], { dureza: 1.6, ferr: 'mac' });
bloco('fornalha', 'Processador', ['forno_topo', 'forno_lado', 'forno_topo'], { dureza: 2.6, ferr: 'pic', nivel: 1 });
bloco('fornalha_on', 'Processador ligado', ['forno_topo', 'forno_aceso', 'forno_topo'], { dureza: 2.6, ferr: 'pic', nivel: 1, drop: 'fornalha', luz: [13, 0] });
bloco('bau', 'Baú pequeno', ['bau_topo', 'bau_lado', 'bau_topo'], { tipo: 4, dureza: 1.6, ferr: 'mac', caixas: [[1, 0, 1, 15, 14, 15]] });
bloco('lanterna', 'Lanterna de brasa', 'lanterna', { tipo: 4, dureza: .1, solido: false, luz: [14, 0], caixas: [[5, 0, 5, 11, 2, 11], [6, 2, 6, 10, 8, 10], [5, 8, 5, 11, 10, 11]] });
bloco('vidro', 'Vidro', 'vidro', { dureza: .4, op: false, opac: 0, drop: null, vidro: true });
bloco('tijolo', 'Tijolo de pedra', 'tijolo', { dureza: 2.4, ferr: 'pic', nivel: 1 });
bloco('gelo', 'Gelo', 'gelo', { dureza: .6, ferr: 'pic', drop: null });
bloco('agua', 'Água', 'agua', { tipo: 3, opac: 2, solido: false, drop: null });
for (let i = 7; i >= 1; i--) bloco('agua' + i, 'Água', 'agua', { tipo: 3, opac: 2, solido: false, drop: null });
bloco('magma', 'Magma', 'magma', { tipo: 3, opac: 0, solido: false, luz: [15, 0], drop: null, lava: 8 });
bloco('matriz', 'Rocha-mãe', 'matriz', { dureza: Infinity, drop: null });
bloco('viga', 'Viga', 'viga', { dureza: 1.6, ferr: 'mac' });
bloco('capim', 'Capim', 'capim', { ...CRUZ, drop: null, troca: true });
bloco('flor_ambar', 'Flor-âmbar', 'flor_ambar', { ...CRUZ });
bloco('flor_lilas', 'Flor-véu', 'flor_lilas', { ...CRUZ, luz: [0, 3] });
bloco('cogumelo', 'Cogumelo-lume', 'cogumelo', { ...CRUZ, luz: [0, 8] });
bloco('arbusto', 'Arbusto de bagas', 'arbusto', { ...CRUZ, dureza: .3, drop: 'bagas' });
bloco('arbusto_vazio', 'Arbusto', 'arbusto_vazio', { ...CRUZ, dureza: .3, drop: null });
// Caule fino com espinhos para os quatro lados: base grossa e ponta vermelha.
const ESPINHOS = [[5, 0, 5, 11, 15, 11]];
for (const [d, y, l] of [[0, 2, 6], [2, 4, 9], [1, 6, 7], [3, 8, 5], [0, 9, 10], [2, 11, 6], [1, 12, 9], [3, 13, 8], [0, 14, 5], [1, 1, 9], [2, 1, 7], [3, 3, 6]]) {
  const e = d >> 1 ? 0 : 2, c = d >> 1 ? 2 : 0, faz = (a0, a1, b0, b1, ya, yb, t) => { const min = [0, ya, 0], max = [0, yb, 0]; min[c] = a0; max[c] = a1; min[e] = b0; max[e] = b1; return [...min, ...max, t]; };
  const vira = d & 1, lado = (a, b) => vira ? [16 - b, 16 - a] : [a, b];
  ESPINHOS.push(faz(...lado(11, 13), l, l + 2, y, y + 2, undefined), faz(...lado(13, 16), l, l + 1, y, y + 1, undefined));
}
for (const [x, z] of [[5, 5], [9, 9], [8, 6]]) ESPINHOS.push([x, 15, z, x + 1, 16, z + 1]);
bloco('espinheiro', 'Espinheiro', 'espinheiro', { tipo: 4, dureza: .5, caixas: ESPINHOS, corpo: [[4, 0, 4, 12, 16, 12]] });
for (const c of blocos[B.espinheiro].caixas.slice(1)) c[6] = T[c[3] === 16 || c[0] === 0 || c[5] === 16 || c[2] === 0 || c[4] === 16 ? 'espinho_ponta' : 'espinho'];
// Caixas da cama: [x0,y0,z0,x1,y1,z1,textura], com a cabeceira virada para +x.
const MAD = T.tabua, MANTA = T.catre_manta, LENCOL = T.catre_lencol;
// Catre de um bloco, mantido para os mundos antigos.
bloco('catre', 'Catre', 'catre_manta', { tipo: 4, dureza: .4, caixas: [[0, 0, 0, 2, 7, 2, MAD], [0, 0, 14, 2, 7, 16, MAD], [0, 3, 2, 2, 6, 14, MAD], [14, 0, 0, 16, 12, 2, MAD], [14, 0, 14, 16, 12, 16, MAD], [14, 3, 2, 16, 11, 14, MAD], [2, 2, 1, 14, 5, 15, MAD], [2, 5, 1, 14, 8, 15, LENCOL], [2, 8, 1, 9, 9, 15, MANTA], [10, 8, 3, 13, 10, 13, LENCOL]] });
bloco('arada', 'Terra arada', ['arada', 'terra', 'terra'], { dureza: .6, ferr: 'pa', drop: 'terra' });
for (let i = 0; i < 4; i++) bloco('grao' + i, 'Trigal', 'grao' + i, { ...CRUZ, drop: 'semente' });
bloco('corda', 'Corda', 'corda', { ...CRUZ, dureza: .15, sobe: true });
bloco('basalto', 'Basalto', 'basalto', { dureza: 6, ferr: 'pic', nivel: 3 });
bloco('cristal', 'Cristal do véu', 'cristal', { ...CRUZ, dureza: .5, ferr: 'pic', drop: 'lasca', luz: [0, 11], xp: 1 });
bloco('lume', 'Lume do véu', 'lume', { dureza: .5, luz: [0, 15] });
// Folha da porta com volume: batentes e travessas salientes, miolo recuado, almofada e maçaneta. A colisão segue lisa.
function folha(eixo, cima) {
  const c = [[0, 0, 0, 2.5, 16, 3], [13.5, 0, 0, 16, 16, 3], [2.5, 0, 0, 13.5, 2.5, 3], [2.5, 13.5, 0, 13.5, 16, 3], [2.5, 2.5, 1, 13.5, 13.5, 2]];
  if (!cima) c.push([4.5, 4.5, .4, 11.5, 11, 2.6], [11.8, 13.4, -1.4, 13.6, 15.2, 0], [11.8, 13.4, 3, 13.6, 15.2, 4.4]);
  return eixo === 'x' ? c : c.map(([a, b, d, e, f, g]) => [d, b, a, g, f, e]);
}
bloco('porta_x', 'Porta', 'porta', { tipo: 4, dureza: 1.2, ferr: 'mac', drop: 'porta', porta: { eixo: 'x' }, corpo: [[0, 0, 0, 16, 16, 3]], caixas: folha('x', false) });
bloco('porta_z', 'Porta', 'porta', { tipo: 4, dureza: 1.2, ferr: 'mac', drop: 'porta', porta: { eixo: 'z' }, corpo: [[0, 0, 0, 3, 16, 16]], caixas: folha('z', false) });
bloco('porta_x_cima', 'Porta', 'porta_cima', { tipo: 4, dureza: 1.2, ferr: 'mac', drop: 'porta', porta: { eixo: 'x', cima: true }, corpo: [[0, 0, 0, 16, 16, 3]], caixas: folha('x', true) });
bloco('porta_z_cima', 'Porta', 'porta_cima', { tipo: 4, dureza: 1.2, ferr: 'mac', drop: 'porta', porta: { eixo: 'z', cima: true }, corpo: [[0, 0, 0, 3, 16, 16]], caixas: folha('z', true) });
// Cama de dois blocos nas quatro direções: CAMA[d] aponta do pé para a cabeceira.
const CAMA = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const girar = ([a, b, c, d, e, f, t], n) => n === 0 ? [a, b, c, d, e, f, t] : n === 1 ? [16 - d, b, 16 - f, 16 - a, e, 16 - c, t] : n === 2 ? [16 - f, b, a, 16 - c, e, d, t] : [c, b, 16 - d, f, e, 16 - a, t];
const PE = [[0, 0, 0, 2, 10, 2, MAD], [0, 0, 14, 2, 10, 16, MAD], [0, 4, 2, 2, 8, 14, MAD], [2, 3, 1, 16, 6, 15, MAD], [2, 6, 1, 16, 9, 15, LENCOL], [2, 9, 1, 16, 10, 15, MANTA]];
const CABECA_CAMA = [[14, 0, 0, 16, 15, 2, MAD], [14, 0, 14, 16, 15, 16, MAD], [14, 4, 2, 16, 14, 14, MAD], [0, 3, 1, 14, 6, 15, MAD], [0, 6, 1, 14, 9, 15, LENCOL], [0, 9, 1, 5, 10, 15, MANTA], [7, 9, 3, 13, 12, 13, LENCOL]];
for (let d = 0; d < 4; d++) for (const [p, caixas, cabeca] of [['p', PE, false], ['c', CABECA_CAMA, true]]) bloco('catre_' + p + d, 'Catre', 'catre_manta', { tipo: 4, dureza: .4, drop: 'catre', cama: { d, cabeca }, caixas: caixas.map(c => girar(c, d)) });
// Placa de vidro, fina e no meio do bloco, nos dois sentidos.
for (const [e, caixa] of [['x', [0, 0, 7, 16, 16, 9]], ['z', [7, 0, 0, 9, 16, 16]]]) bloco('placa_' + e, 'Placa de vidro', 'vidro', { tipo: 4, dureza: .3, opac: 0, drop: 'placa_vidro', vidro: true, caixas: [caixa] });
// Baú grande: duas metades, como a cama. O conteúdo fica na metade "p".
const BAU_P = [[1, 0, 1, 16, 10, 15, T.bau_topo], [1, 10, 1, 16, 15, 15, T.bau_topo], [14, 8, 0, 16, 12, 1, T.ouro_topo], [14, 8, 15, 16, 12, 16, T.ouro_topo]];
const BAU_C = BAU_P.map(([a, b, c, d, e, f, t]) => [16 - d, b, c, 16 - a, e, f, t]);
for (let d = 0; d < 4; d++) for (const [p, caixas, cabeca] of [['p', BAU_P, false], ['c', BAU_C, true]]) bloco('bau_g' + p + d, 'Baú grande', 'bau_topo', { tipo: 4, dureza: 2, ferr: 'mac', drop: 'bau_grande', bauG: { d, cabeca }, caixas: caixas.map(c => girar(c, d)) });
// Baú aberto: só o corpo; a tampa é desenhada à parte enquanto a tela está aberta.
const corpo = ([a, , c, d, , f]) => [a, 0, c, d, 9, f, T.bau_lado];
bloco('bau_ab', 'Baú pequeno', ['bau_topo', 'bau_lado', 'bau_topo'], { tipo: 4, dureza: 1.6, ferr: 'mac', drop: 'bau', caixas: [corpo([1, 0, 1, 15, 14, 15])] });
for (let d = 0; d < 4; d++) for (const [p, caixas] of [['p', BAU_P], ['c', BAU_C]]) bloco('bau_gab' + p + d, 'Baú grande', 'bau_topo', { tipo: 4, dureza: 2, ferr: 'mac', drop: 'bau_grande', caixas: [girar(corpo(caixas[0]), d)] });
// Fogueira: anel de pedras e lenha cruzada. As chamas são desenhadas pelo jogo.
const PED = T.pedra, LENHA = T.casca_mar;
bloco('fogueira', 'Fogueira', ['pedra', 'pedra', 'pedra'], { tipo: 4, dureza: .8, solido: false, luz: [14, 0], caixas: [
  [1, 0, 5, 4, 3, 11, PED], [12, 0, 5, 15, 3, 11, PED], [5, 0, 1, 11, 3, 4, PED], [5, 0, 12, 11, 3, 15, PED], [2, 0, 2, 5, 2, 5, PED], [11, 0, 2, 14, 2, 5, PED], [2, 0, 11, 5, 2, 14, PED], [11, 0, 11, 14, 2, 14, PED],
  [3, 0, 6, 13, 2, 8, LENHA], [3, 0, 9, 13, 2, 11, LENHA], [6, 2, 3, 8, 4, 13, LENHA], [9, 2, 3, 11, 4, 13, LENHA]] });

/* ---------- construção, placas e tochas de parede (sempre no fim: a ordem vale nos mundos salvos) ---------- */
bloco('fogueira_apagada', 'Fogueira', ['pedra', 'pedra', 'pedra'], { tipo: 4, dureza: .8, solido: false, drop: 'fogueira', caixas: blocos[B.fogueira].caixas });
// Tocha de parede: d é o lado onde está o apoio.
for (let d = 0; d < 4; d++) bloco('tocha_w' + d, 'Lanterna de brasa', 'lanterna', { tipo: 4, dureza: .1, solido: false, drop: 'lanterna', luz: [14, 0], tocha: d, caixas: [[12, 3, 6, 16, 5, 10, T.tabua], [10, 4, 5, 14, 11, 11], [9, 11, 4, 15, 13, 12, T.tabua]].map(c => girar(c, d)) });
for (const [e, caixas] of [['x', [[7, 0, 7, 9, 7, 9], [6, 7, 0, 10, 16, 16]]], ['z', [[7, 0, 7, 9, 7, 9], [0, 7, 6, 16, 16, 10]]]]) bloco('letreiro_' + e, 'Placa', 'tabua', { tipo: 4, dureza: .6, ferr: 'mac', drop: 'letreiro', letreiro: true, caixas });
for (const [k, n, tex, ferr] of [['tabua', 'tábuas', 'tabua', 'mac'], ['pedra', 'pedra', 'pedra', 'pic'], ['tijolo', 'tijolos', 'tijolo', 'pic']]) bloco('degrau_' + k, 'Meio bloco de ' + n, tex, { tipo: 4, dureza: 1.4, ferr, caixas: [[0, 0, 0, 16, 8, 16]] });
// Escada: d é o sentido em que ela sobe.
for (const [k, n, tex, ferr] of [['tabua', 'tábuas', 'tabua', 'mac'], ['pedra', 'pedra', 'pedra', 'pic']]) for (let d = 0; d < 4; d++) bloco('escada_' + k + d, 'Escada de ' + n, tex, { tipo: 4, dureza: 1.6, ferr, drop: 'escada_' + k, caixas: [[0, 0, 0, 16, 8, 16], [8, 8, 0, 16, 16, 16]].map(c => girar(c, d)) });
// Cerca: a máscara diz para que lados saem as travas (1 +x, 2 -x, 4 +z, 8 -z).
for (let m = 0; m < 16; m++) bloco('cerca' + m, 'Cerca', 'tabua', { tipo: 4, dureza: 1.6, ferr: 'mac', drop: 'cerca', cerca: true, caixas: [[6, 0, 6, 10, 16, 10], ...[0, 1, 2, 3].filter(d => m >> d & 1).flatMap(d => [[10, 11, 7, 16, 14, 9], [10, 5, 7, 16, 8, 9]].map(c => girar(c, d)))] });

// Fazenda: canteiros (úmido e adubado mudam o bloco), culturas, árvore frutífera e lanterna de abobrilha.
for (const [k, tex, adubo] of [['arada_umida', 'arada_umida', false], ['arada_adubo', 'arada_adubo', true], ['arada_adubo_umida', 'arada_adubo_umida', true]]) bloco(k, 'Terra arada', [tex, 'terra', 'terra'], { dureza: .6, ferr: 'pa', drop: 'terra', adubo });
for (const k of ['arada', 'arada_umida', 'arada_adubo', 'arada_adubo_umida']) blocos[B[k]].arada = true;
for (const [k, n, tex] of [['cenoura', 'Cenorava', 'cen'], ['batata', 'Batatuva', 'bat'], ['abobora', 'Abobrilha', 'abo'], ['algodao', 'Algodim', 'alg']]) for (let i = 0; i < 4; i++) { bloco(k + i, n, tex + i, { ...CRUZ, drop: null }); blocos[B[k + i]].cultura = { c: k, e: i }; }
for (let i = 0; i < 4; i++) { blocos[B['grao' + i]].cultura = { c: 'trigo', e: i }; blocos[B['grao' + i]].drop = null; }
bloco('lanterna_abobora', 'Lanterna de abobrilha', ['abobora_topo', 'abobora_cara', 'abobora_topo'], { dureza: .6, ferr: 'mac', luz: [15, 0] });
bloco('folha_fruta', 'Folhas com frutas', 'folha_fruta', { dureza: .25, op: false, opac: 1, folha: true, drop: null });
bloco('muda_fruta', 'Muda de macieira', 'muda', { ...CRUZ });
bloco('barro', 'Terra de barro', 'barro', { dureza: .7, ferr: 'pa' });
bloco('rocha_musgo', 'Rocha com musgo', ['musgo_topo', 'musgo_lado', 'musgo_lado'], { dureza: 2.1, ferr: 'pic', nivel: 1, drop: 'pedra' });
// Madeira com musgo: quebrada, devolve a madeira limpa.
bloco('tabua_musgo', 'Tábua com musgo', 'tabua_musgo0', { dureza: 1.5, ferr: 'mac', drop: 'tabua' });
bloco('viga_musgo', 'Viga com musgo', 'viga_musgo0', { dureza: 1.6, ferr: 'mac', drop: 'viga' });
bloco('tronco_mar_musgo', 'Tronco de lumeira com musgo', ['miolo_mar', 'casca_mar_musgo0', 'miolo_mar'], { dureza: 1.8, ferr: 'mac', drop: 'tronco_mar', casca: 'tronco_mar' });
bloco('tronco_rubro_musgo', 'Tronco rubro com musgo', ['miolo_rubro', 'casca_rubra_musgo0', 'miolo_rubro'], { dureza: 1.8, ferr: 'mac', drop: 'tronco_rubro', casca: 'tronco_rubro' });
// Variações: a malha sorteia uma por face, para o musgo não repetir.
blocos[B.rocha_musgo].var = [0, 1, 2, 3].map(k => [T['musgo_topo' + (k || '')], T['musgo_lado' + (k || '')], T['musgo_lado' + (k || '')]]);
for (const k of ['tabua_musgo', 'viga_musgo']) blocos[B[k]].var = [0, 1, 2].map(v => [T[k + v], T[k + v], T[k + v]]);
for (const [k, c, m] of [['tronco_mar_musgo', 'casca_mar_musgo', 'miolo_mar'], ['tronco_rubro_musgo', 'casca_rubra_musgo', 'miolo_rubro']]) blocos[B[k]].var = [0, 1, 2].map(v => [T[m], T[c + v], T[m]]);

// Lava que escorreu (do nível 7 ao 1), lodo do fundo e a vida submersa.
for (let i = 7; i >= 1; i--) bloco('magma' + (8 - i), 'Magma', 'magma', { tipo: 3, opac: 0, solido: false, luz: [14, 0], drop: null, lava: i });
bloco('lodo', 'Lodo', 'lodo', { dureza: .7, ferr: 'pa' });
for (const [k, n] of [['alga', 'Alga'], ['capim_mar', 'Capim do mar'], ['coral', 'Coral']]) bloco(k, n, k, { ...CRUZ, opac: 2, drop: null, troca: true, submersa: true });

// Destroços da frota: o casco da cápsula e o painel que ainda tem energia.
bloco('casco', 'Casco da frota', 'casco', { dureza: 3, ferr: 'pic', nivel: 1 });
bloco('casco_luz', 'Painel da frota', 'casco_luz', { dureza: 2, ferr: 'pic', luz: [12, 0] });
// O fabricador da cápsula: console com pés, mesa de luz e antena.
bloco('fabricador', 'Fabricador da cápsula', ['casco_luz', 'casco', 'casco'], { tipo: 4, dureza: 1.4, opac: 0, luz: [10, 0], caixas: [[1, 0, 1, 15, 9, 15, T.casco], [3, 9, 3, 13, 11, 13, T.casco], [0, 11, 0, 16, 13, 16, T.casco_luz], [2, 13, 2, 4, 16, 4, T.casco]] });
bloco('v_diamante', 'Veio de adamante', 'v_diamante', { dureza: 5, ferr: 'pic', nivel: 4, drop: 'diamante', xp: 14, luz: [0, 4] });
// Geradores do traje: carregam a bateria de quem estiver por perto.
bloco('ger_solar', 'Gerador solar', ['solar_topo', 'casco', 'casco'], { tipo: 4, dureza: 1.4, ferr: 'pic', opac: 0, gerador: 'solar', caixas: [[2, 0, 2, 14, 5, 14, T.casco], [6, 5, 6, 10, 9, 10, T.casco], [0, 9, 0, 16, 11, 16, T.solar_topo]] });
bloco('ger_carvite', 'Gerador de carvite', ['casco', 'ger_carvite', 'casco'], { dureza: 2.2, ferr: 'pic', gerador: 'carvite' });
bloco('ger_veu', 'Gerador do Véu', ['casco', 'ger_veu', 'casco'], { dureza: 2.6, ferr: 'pic', gerador: 'veu', luz: [9, 0] });
bloco('refinador', 'Refinador Mk II', ['forno_topo', 'ref2_lado', 'forno_topo'], { dureza: 2.8, ferr: 'pic', nivel: 1 });
bloco('refinador_on', 'Refinador Mk II ligado', ['forno_topo', 'ref2_aceso', 'forno_topo'], { dureza: 2.8, ferr: 'pic', nivel: 1, drop: 'refinador', luz: [13, 0] });

OB.montar({ blocos, B, T, girar }); // direções de bancada, processador, baú e lanterna: números novos, sempre no fim
// Cogumelos novos entram no fim: o número do bloco é dado salvo.
bloco('cogu_pao', 'Cogumelo-pão', 'cogu_pao', { ...CRUZ });
bloco('cogu_amargo', 'Amargoso', 'cogu_amargo', { ...CRUZ });
// Matos por bioma. Os rasteiros ('mato') dão sementes como o capim.
const MATO = { ...CRUZ, drop: null, troca: true, mato: true };
bloco('trevo', 'Trevo-do-Véu', 'trevo', { ...MATO, tapete: true, lado: 'trevo_lado' });
bloco('junco', 'Junco', 'junco', { ...CRUZ });
bloco('samambaia', 'Samambaia rubra', 'samambaia', { ...MATO });
bloco('tufo_gelo', 'Tufo de gelo', 'tufo_gelo', { ...MATO });
bloco('capim_seco', 'Capim seco', 'capim_seco', { ...MATO });
bloco('grama_praia', 'Grama-da-praia', 'grama_praia', { ...MATO });
bloco('musgo_lume', 'Musgo-lume', 'musgo_lume', { ...CRUZ, tapete: true, troca: true, luz: [0, 5] });
// Árvores do Véu: o bloco da base desenha a árvore inteira; os de caule só dão corpo ao tronco.
for (const [k, caule, nome, copa, casca, madeira, alto] of [
  ['lumeira', 'mar', 'Lumeira', 'av_mar', 'av_casca_mar', 'tronco_mar', 4], ['chorao', 'rubro', 'Chorão-do-véu', 'av_rosa', 'av_casca_rubra', 'tronco_rubro', 6],
  ['cristalino', 'gelo', 'Cristalino', 'av_gelo', 'av_casca_gelo', 'tronco_gelo', 7], ['bulbeira', 'duna', 'Bulbeira', 'av_oliva', 'av_casca_duna', 'tronco_mar', 4]]) {
  const o = { dureza: 1.8, ferr: 'mac', op: false, opac: 1, drop: madeira };
  bloco('arv_' + k, nome, [copa, casca, casca], { ...o, arvore: k, tronco: k, alto });
  bloco('caule_' + caule, nome, [copa, casca, casca], { ...o, oca: true, tronco: k });
}
for (const [k, nome] of [['lumeira', 'Muda de lumeira'], ['chorao', 'Muda de chorão'], ['cristalino', 'Muda de cristalino'], ['bulbeira', 'Muda de bulbeira']]) bloco('muda_' + k, nome, 'muda', { ...CRUZ, muda: 'arv_' + k });
bloco('limo', 'Limo do pântano', ['limo', 'musgo_toxico_lado', 'rocha_toxica'], { dureza: .8, ferr: 'pa' });
bloco('rocha_toxica', 'Rocha negra', 'rocha_toxica', { dureza: 2.2, ferr: 'pic', nivel: 1 });
bloco('musgo_toxico', 'Rocha com limo', ['limo', 'musgo_toxico_lado', 'rocha_toxica'], { dureza: 2.2, ferr: 'pic', nivel: 1 });
bloco('lodo_toxico', 'Lodo tóxico', 'lodo_toxico', { dureza: .8, ferr: 'pa', luz: [9, 0] });
bloco('escoria', 'Escória vulcânica', 'escoria', { dureza: 2.4, ferr: 'pic', nivel: 1 });
bloco('cinza', 'Areia negra', 'cinza', { dureza: .6, ferr: 'pa' });
for (const [id, nome, luz] of [['olho', 'Bulbo-olho', 0], ['dedos', 'Dedos-pálidos', 0], ['ampola', 'Ampola roxa', 9]]) bloco('arv_' + id, nome, 'tox_pele', { ...CRUZ, arvore: id, dureza: .5, drop: null, luz: [0, luz] });
// Chão das fronteiras: 1/4, 1/2 e 3/4 do caminho de um clima ao outro.
for (const [a, c] of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]) for (let d = 1; d <= 3; d++) {
  const lado = ['relva_lado', 'ouro_lado', 'areia', 'neve_lado'][d > 2 ? c : a];
  bloco('mix' + a + c + d, 'Chão de fronteira', ['mix' + a + c + d, lado, 'terra'], { dureza: .7, ferr: 'pa', drop: 'terra' });
}

// Cavernas e minas: cristais gigantes (no chão e no teto), trilhos, vagonete e caixote.
for (const [c, nome, luz] of [['c', 'ciano', [0, 13]], ['v', 'violeta', [7, 10]], ['a', 'âmbar', [13, 0]]]) {
  bloco('cristalao_' + c, 'Cristal ' + nome + ' gigante', 'cx_' + (c === 'c' ? 'ciano' : c === 'v' ? 'violeta' : 'ambar'), { ...CRUZ, arvore: 'cristal_' + c, dureza: 1.4, ferr: 'pic', drop: 'lasca', luz, xp: 3 });
  bloco('pendente_' + c, 'Cristal ' + nome + ' do teto', 'cx_' + (c === 'c' ? 'ciano' : c === 'v' ? 'violeta' : 'ambar'), { ...CRUZ, arvore: 'teto_' + c, dureza: 1.4, ferr: 'pic', drop: 'lasca', luz, xp: 3 });
}
// Cenário que se recolhe e se põe onde quiser; não há receita.
bloco('trilho_x', 'Trilho', 'cx_ferro', { ...CRUZ, arvore: 'trilho_x', dureza: .4, ferr: 'pic', drop: 'trilho' });
bloco('trilho_z', 'Trilho', 'cx_ferro', { ...CRUZ, arvore: 'trilho_z', dureza: .4, ferr: 'pic', drop: 'trilho' });
bloco('vagonete', 'Vagonete', 'cx_ferro', { ...CRUZ, arvore: 'vagonete', dureza: 1.5, ferr: 'pic', drop: 'vagonete' });
bloco('caixote', 'Caixote', 'cx_caixote', { dureza: 1, ferr: 'mac', drop: 'tabua' });
// Flores do Véu e os cogumelos gigantes do sumidouro. Sobram poucos números de bloco (o mundo guarda um byte por bloco).
for (const [k, nome, luz] of [['brasa_flor', 'Flor-brasa'], ['sol_seco', 'Sol-seco'], ['estrela_gelo', 'Estrela-de-gelo', 6], ['flor_fel', 'Flor-fel', 5], ['flor_abissal', 'Flor abissal', 10]]) bloco(k, nome, k, { ...CRUZ, ...(luz && { luz: [0, luz] }) });
// O Lume-gigante é uma árvore do Véu: a base desenha o cogumelo inteiro e os caules dão corpo ao talo.
{ const o = { dureza: 1.8, ferr: 'mac', op: false, opac: 1, drop: 'cogumelo', luz: [0, 10] }, t = ['talo_cogu', 'talo_cogu', 'talo_cogu'];
  bloco('arv_lume', 'Lume-gigante', t, { ...o, arvore: 'lume', tronco: 'lume', alto: 4 }); bloco('caule_lume', 'Lume-gigante', t, { ...o, oca: true, tronco: 'lume' }); }

// O número do bloco está nos mundos salvos: os de 0 a 255 não mudam nunca mais. Bloco novo, de quem for, entra por uma frente com `lote`, e cada lote publicado vem depois do anterior.
for (const f of [...FR].sort((a, b) => (a.lote || 0) - (b.lote || 0))) f.blocos?.({ bloco, blocos, B, T, girar, CRUZ });

PL.montar({ blocos, B, T }); // volume das plantações e dos veios: só o desenho

const N = blocos.length; if (N > 65536) throw new Error(`${N} blocos: o mundo salvo guarda números de 0 a 65535`);
const Celulas = N > 256 ? Uint16Array : Uint8Array; // os blocos de um chunk: um byte cada enquanto couber
const tab = f => Uint8Array.from({ length: Math.max(256, N) }, (_, i) => i < N ? f(blocos[i], i) : 0);
const TIPOS = tab(b => b.tipo), OP = tab(b => +!!b.op), VEDA = tab(b => +!!(b.op && b.tipo === 1)), OPAC = tab(b => b.opac), SOLIDO = tab(b => +!!b.solido);
const FOLHA = tab(b => +!!b.folha), LUZ1 = tab(b => b.luz?.[0] || 0), LUZ2 = tab(b => b.luz?.[1] || 0);
const AGUA = B.agua, nivel = id => id >= AGUA && id <= AGUA + 7 ? 8 - (id - AGUA) : 0;
// As plantas submersas contam como água cheia: dá para nadar e não abre buraco na superfície.
const NIVEL = tab((b, i) => b.submersa ? 8 : nivel(i)), LAVA = tab(b => b.lava || 0);
const cheia = [[0, 0, 0, 1, 1, 1]];
const colisao = blocos.map(b => !b.solido ? [] : b.cerca ? b.caixas.map(c => [c[0] / 16, c[1] / 16, c[2] / 16, c[3] / 16, 1.5, c[5] / 16]) : b.caixas ? (b.corpo || b.caixas).map(c => c.slice(0, 6).map(v => v / 16)) : cheia);

/* ---------- itens ---------- */
const itens = {};
const PILHA = 60;
function item(k, n, o = {}) { itens[k] = { k, n, max: PILHA, ...o }; }
for (const b of blocos) {
  if (b.vira && b.k !== b.vira.k) continue; // as outras direções não são itens
  if (/^(ar|matriz|magma|fornalha_on|refinador_on|capim|cristal|gelo|arbusto.*|porta_.*|catre_.*|placa_.|bau_g.*|bau_ab|fogueira|fogueira_apagada|tocha_w.|letreiro_.|degrau_.*|escada_.*|cerca.*|arada.*|relva.*|folha_.*|v_.*|agua.*|magma[0-9]|alga|capim_mar|coral|trevo|samambaia|tufo_gelo|capim_seco|grama_praia|mix.*|arv_.*|caule_.*|grao.|(cenoura|batata|abobora|algodao)[0-3]|muda_fruta|cristalao_.|pendente_.|trilho_.|caixote)$/.test(b.k)) continue;
  item(b.k, b.n, { bloco: B[b.k] });
}
item('porta', 'Porta', { bloco: B.porta_x });
item('trilho', 'Trilho', { bloco: B.trilho_x, info: 'Cenário. Deita na direção para onde você olha.' });
item('fogueira', 'Fogueira', { bloco: B.fogueira, info: 'Ilumina, cozinha e faz carvite. Marca o lugar na bússola e no mapa.' });
item('ger_solar', 'Gerador solar', { bloco: B.ger_solar, info: 'Carrega o traje por perto, de dia e a céu aberto' });
item('ger_carvite', 'Gerador de carvite', { bloco: B.ger_carvite, info: 'Queima carvite para carregar o traje por perto' });
item('ger_veu', 'Gerador do Véu', { bloco: B.ger_veu, info: 'Usa essência de sombra: carga muito rápida' });
item('refinador', 'Refinador Mk II', { bloco: B.refinador, info: 'Funde dois materiais ao mesmo tempo, 20% mais rápido' });
item('celula', 'Célula reserva', { max: 1, info: 'Carrega num gerador; use para recarregar o traje' });
item('placa_vidro', 'Placa de vidro', { bloco: B.placa_x, info: 'Deixa a luz passar' });
item('bau_grande', 'Baú grande', { bloco: B.bau_gp0, info: '48 espaços, ocupa 2 blocos' });
item('letreiro', 'Placa', { bloco: B.letreiro_x, info: 'Escreva um nome para baús e lugares' });
for (const k of ['tabua', 'pedra', 'tijolo']) item('degrau_' + k, blocos[B['degrau_' + k]].n, { bloco: B['degrau_' + k] });
for (const k of ['tabua', 'pedra']) item('escada_' + k, blocos[B['escada_' + k + '0']].n, { bloco: B['escada_' + k + '0'] });
item('cerca', 'Cerca', { bloco: B.cerca0, info: 'Segura os animais' });
item('vara', 'Vara de pesca', { max: 1, pesca: true, dur: 80, info: 'Use na água e puxe quando fisgar' });
item('barco', 'Barco', { max: 1, info: 'Use na água; use de novo para embarcar' });
item('tesoura', 'Tesoura', { max: 1, tosa: true, dur: 90, info: 'Colhe a felpa do Bolim' });
item('peixe_cru', 'Peixe cru', { come: 2, sac: 1 }); item('peixe_assado', 'Peixe assado', { come: 7, sac: 7 });
item('coroa_veu', 'Coroa do Véu', { max: 1, veste: 0, def: 4, dur: 2000, mat: 'prisma', info: 'Deixada pelo Guardião do Véu' });
item('graveto', 'Graveto'); item('carvao', 'Carvite');
item('cobre_bruto', 'Cuprel bruto'); item('ferro_bruto', 'Ferrite bruto');
item('cobre', 'Barra de cuprel'); item('ferro', 'Barra de ferrite'); item('prisma', 'Prisma'); item('diamante', 'Adamante', { info: 'Raro, bem no fundo. Pede broca Mk IV.' });
item('lasca', 'Lasca', { info: 'Munição do estilingue' });
item('felpa', 'Felpa'); item('couro', 'Couro'); item('essencia', 'Essência de sombra');
item('semente', 'Sementes', { info: 'Plante em terra arada' }); item('espiga', 'Trigálio');
item('carne_crua', 'Carne crua', { come: 2, sac: 1 }); item('carne_assada', 'Carne assada', { come: 8, sac: 8 });
item('bagas', 'Bagas', { come: 2, sac: 1 }); item('pao', 'Pão', { come: 5, sac: 5 });
item('ensopado', 'Ensopado de cogumelo', { come: 7, sac: 9 });
item('cenoura', 'Cenorava', { come: 3, sac: 2, info: 'Coma ou plante' }); item('batata', 'Batatuva', { come: 1, sac: 1, info: 'Plante ou asse' });
item('batata_assada', 'Batatuva assada', { come: 6, sac: 6 }); item('semente_abobora', 'Sementes de abobrilha'); item('abobora', 'Abobrilha');
item('semente_algodao', 'Sementes de algodim'); item('algodao', 'Algodim');
item('sopa_abobora', 'Sopa de abobrilha', { come: 9, sac: 10 }); item('torta', 'Torta de abobrilha', { come: 10, sac: 9 });
item('adubo', 'Adubo', { aduba: true, info: 'Use no canteiro antes de a planta brotar' }); item('regador', 'Regador', { max: 1, regador: true, dur: 12, info: 'Encha na água e regue os canteiros' });
item('racao', 'Ração', { info: 'Qualquer animal aceita' }); item('muda_fruta', 'Muda de macieira', { bloco: B.muda_fruta }); item('maca', 'Pomalva', { come: 4, sac: 3 });
item('elixir', 'Elixir de vigor', { come: 1, sac: 4, cura: 10, max: 10 });
item('cogu_assado', 'Cogumelo assado', { come: 5, sac: 4 }); item('pao_recheado', 'Pão recheado', { come: 10, sac: 11 });
item('veneno', 'Frasco de veneno', { info: 'Base para preparados tóxicos' });
item('carga_toxica', 'Carga tóxica', { carga: 30, info: 'Use com o botão direito: os próximos 30 tiros do laser envenenam' });
Object.assign(itens.cogu_amargo, { come: 1, sac: 0, venenoso: true, info: 'Venenoso. Não coma: serve para fazer veneno' });
const MATERIAIS = {
  madeira: { n: 'madeira', nivel: 1, vel: 1, dano: 0, dur: 60, base: 'tabua' },
  pedra: { n: 'pedra', nivel: 2, vel: 1.6, dano: 1, dur: 130, base: 'pedra' },
  cobre: { n: 'cuprel', nivel: 3, vel: 2.5, dano: 2, dur: 210, base: 'cobre' },
  ferro: { n: 'ferrite', nivel: 4, vel: 3.5, dano: 3, dur: 380, base: 'ferro' },
  prisma: { n: 'prisma', nivel: 5, vel: 5, dano: 5, dur: 1100, base: 'prisma' },
};
const FERR = { pic: ['Picareta', 2, 3], mac: ['Machado', 4, 3], pa: ['Pá', 1.5, 1], esp: ['Lâmina', 5, 2], enx: ['Enxada', 1, 2] };
// Armas de corte têm dano próprio por material; as outras somam o do material ao da ferramenta.
const CORTE = { esp: [6, 8, 10, 12, 14], mac: [7, 9, 11, 13, 16] };
const danoDe = (f, d) => CORTE[f]?.[d.nivel - 1] ?? FERR[f][1] + d.dano;
// A ferramenta fabricada rende 15% mais que o mesmo nível da multiferramenta, mas quebra.
const FABRICADA = 1.15, fab = v => Math.round(v * FABRICADA * 100) / 100;
const receitas = [];
const receita = (k, n, usa, em = 'mao', grupo = 'Básico') => receitas.push({ k, n, usa, em, grupo });
// Tinturas saem das flores e colorem o traje.
item('geleia_lume', 'Geleia de Lúmia', { info: 'Só a Lúmia, no fundo do sumidouro, deixa cair' });
for (const [cor, nome, tom, flor] of [['vermelha', 'vermelha', '#e2503c', 'brasa_flor'], ['laranja', 'laranja', '#ff9f3a', 'flor_ambar'], ['amarela', 'amarela', '#f4cf3a', 'sol_seco'], ['verde', 'verde', '#8fd12f', 'flor_fel'], ['ciano', 'ciano', '#3fe0e8', 'flor_abissal'], ['violeta', 'violeta', '#9a7bff', 'flor_lilas'], ['branca', 'branca', '#eef4ff', 'estrela_gelo']]) {
  item('tinta_' + cor, 'Tintura ' + nome, { tinge: tom, max: 20, info: 'Botão direito: tinge os detalhes do traje. Agachado: tinge o tecido' });
  receita('tinta_' + cor, 1, { [flor]: 2 }, 'mao', 'Tinturas');
}
item('cha_floral', 'Chá de flores', { come: 3, sac: 6, cura: 6, max: 10 }); item('tonico_abissal', 'Tônico abissal', { come: 6, sac: 12, cura: 20, max: 5 });
receita('cha_floral', 1, { brasa_flor: 1, sol_seco: 1, bagas: 2 }, 'bancada', 'Comida'); receita('tonico_abissal', 1, { flor_abissal: 2, geleia_lume: 1, vidro: 1 }, 'bancada', 'Comida');
receita('tabua', 4, { tronco_mar: 1 }); receita('tabua', 4, { tronco_rubro: 1 }); receita('tabua', 4, { tronco_gelo: 1 });
receita('graveto', 4, { tabua: 2 }); receita('bancada', 1, { tabua: 4 }); receita('fabricador', 1, { tabua: 8, pedra: 8 }); receita('fogueira', 1, { tabua: 3, pedra: 4 });
receita('letreiro', 2, { tabua: 4, graveto: 1 }, 'bancada', 'Casa'); receita('cerca', 6, { tabua: 4, graveto: 2 }, 'bancada', 'Casa');
for (const [k, de] of [['tabua', 'tabua'], ['pedra', 'pedra'], ['tijolo', 'tijolo']]) receita('degrau_' + k, 6, { [de]: 3 }, 'bancada', 'Casa');
for (const k of ['tabua', 'pedra']) receita('escada_' + k, 4, { [k]: 6 }, 'bancada', 'Casa');
receita('vara', 1, { graveto: 3, felpa: 2 }, 'bancada', 'Ferramentas'); receita('barco', 1, { tabua: 8 }, 'bancada', 'Ferramentas'); receita('tesoura', 1, { cobre: 2 }, 'bancada', 'Ferramentas');
receita('lanterna', 4, { graveto: 1, carvao: 1 });
receita('corda', 3, { felpa: 1 }); receita('lasca', 4, { pedra: 1 });
receita('elixir', 1, { essencia: 1, bagas: 3 }, 'bancada', 'Comida');
receita('pao', 1, { espiga: 3 }, 'mao', 'Comida'); receita('ensopado', 1, { cogumelo: 2, bagas: 1 }, 'bancada', 'Comida');
receita('pao_recheado', 1, { pao: 1, cogu_pao: 2 }, 'bancada', 'Comida'); receita('veneno', 1, { cogu_amargo: 3, vidro: 1 }, 'bancada', 'Ferramentas'); receita('carga_toxica', 1, { veneno: 1, cobre: 1 }, 'bancada', 'Ferramentas');
receita('fornalha', 1, { pedra: 8 }, 'bancada', 'Casa'); receita('bau', 1, { tabua: 8 }, 'bancada', 'Casa'); receita('refinador', 1, { fornalha: 1, ferro: 4, cobre: 4 }, 'bancada', 'Casa');
receita('catre', 1, { felpa: 3, tabua: 3 }, 'bancada', 'Casa'); receita('porta', 2, { tabua: 4 }, 'bancada', 'Casa');
receita('ger_solar', 1, { cobre: 4, placa_vidro: 2, pedra: 4 }, 'bancada', 'Casa'); receita('ger_carvite', 1, { ferro: 4, cobre: 2, pedra: 6 }, 'bancada', 'Casa'); receita('ger_veu', 1, { prisma: 2, diamante: 1, ferro: 4 }, 'bancada', 'Casa'); receita('celula', 1, { cobre: 3, ferro: 2 }, 'bancada', 'Ferramentas');
receita('placa_vidro', 8, { vidro: 3 }, 'bancada', 'Casa'); receita('bau_grande', 1, { bau: 2 }, 'bancada', 'Casa');
receita('tijolo', 4, { rocha: 4 }, 'bancada', 'Casa'); receita('viga', 4, { tabua: 3, graveto: 2 }, 'bancada', 'Casa');
receita('lume', 1, { lasca: 4, essencia: 1 }, 'bancada', 'Casa');
for (const [m, d] of Object.entries(MATERIAIS)) {
  for (const [f, [nome, dano, custo]] of Object.entries(FERR)) {
    item(f + '_' + m, `${nome} de ${d.n}`, { max: 1, ferr: f, mat: m, nivel: d.nivel, vel: fab(d.vel), dano: fab(danoDe(f, d)), dur: d.dur });
    receita(f + '_' + m, 1, { [d.base]: custo, graveto: f === 'esp' ? 1 : 2 }, 'bancada', 'Ferramentas');
  }
}
item('estilingue', 'Estilingue', { max: 1, tiro: 5, dur: 180 });
receita('estilingue', 1, { graveto: 3, couro: 1 }, 'bancada', 'Ferramentas');
const VESTE = { elmo: ['Elmo', 5, 0], peito: ['Peitoral', 8, 1], bota: ['Botas', 4, 2] };
for (const [m, def, dur, b] of [['couro', 1, 90, 'couro'], ['cobre', 1.5, 160, 'cobre'], ['ferro', 2.2, 280, 'ferro'], ['prisma', 3, 700, 'prisma']])
  for (const [p, [nome, custo, i]] of Object.entries(VESTE)) {
    item(p + '_' + m, `${nome} de ${MATERIAIS[m]?.n || m}`, { max: 1, veste: i, mat: m, def: +(def * [1, 1.7, .8][i]).toFixed(1), dur });
    receita(p + '_' + m, 1, { [b]: custo }, 'bancada', 'Proteção');
  }
receita('adubo', 3, { semente: 2, carne_crua: 1 }, 'mao', 'Fazenda'); receita('regador', 1, { cobre: 3 }, 'bancada', 'Fazenda'); receita('racao', 4, { espiga: 1, cenoura: 1 }, 'mao', 'Fazenda');
receita('corda', 3, { algodao: 3 }); receita('lanterna_abobora', 1, { abobora: 1, lanterna: 1 }, 'bancada', 'Casa');
receita('sopa_abobora', 1, { abobora: 1, cenoura: 1 }, 'bancada', 'Comida'); receita('torta', 1, { abobora: 1, espiga: 2 }, 'bancada', 'Comida');
itens.fabricador.info = 'Fabrica e refina. Comece consertando.';
item('multi', 'Multiferramenta do traje', { max: 1, info: 'Troca de módulo sozinha. Melhore no fabricador.' });
const FUSAO = { cogu_pao: ['cogu_assado', 1], batata: ['batata_assada', 1], cobre_bruto: ['cobre', 1], ferro_bruto: ['ferro', 2], areia: ['vidro', .3], pedra: ['rocha', .2], carne_crua: ['carne_assada', 1], peixe_cru: ['peixe_assado', 1],
  tronco_mar: ['carvao', .3], tronco_rubro: ['carvao', .3], tronco_gelo: ['carvao', .3] };
const QUEIMA = { carvao: 64, tronco_mar: 12, tronco_rubro: 12, tronco_gelo: 12, tabua: 10, graveto: 4, viga: 10 };
const T_FUSAO = 8;

/* ---------- qualidade ---------- */
// Cada item de colheita tem versões boa e perfeita; receitas comuns aceitam qualquer uma.
for (const k of ['espiga', 'cenoura', 'batata', 'abobora', 'algodao', 'pao', 'batata_assada', 'sopa_abobora', 'torta', 'peixe_cru', 'peixe_assado']) for (const [q, suf, f] of [[1, 'boa', 1.25], [2, 'perfeita', 1.5]]) {
  const b = itens[k]; itens[k + '_' + suf] = { ...b, k: k + '_' + suf, n: b.n + ' ' + suf + (q === 1 ? ' ★' : ' ★★'), base: k, q, ...(b.come && { come: Math.round(b.come * f), sac: Math.round(b.sac * f) }) };
}
for (const suf of ['_boa', '_perfeita']) {
  for (const r of receitas.filter(r => !r.oculta && ['pao', 'sopa_abobora', 'torta'].includes(r.k))) receitas.push({ ...r, k: r.k + suf, oculta: true, usa: Object.fromEntries(Object.entries(r.usa).map(([k, n]) => [k + suf, n])) });
  FUSAO['batata' + suf] = ['batata_assada' + suf, 1];
  FUSAO['peixe_cru' + suf] = ['peixe_assado' + suf, 1];
}

/* ---------- inventário ---------- */
const novo = (k, n = 1) => { const s = { k, n }; if (itens[k].dur) s.d = itens[k].dur; return s; };
const contar = (inv, k) => inv.reduce((s, x) => s + (x && (x.k === k || itens[x.k].base === k) ? x.n : 0), 0);
// Junta primeiro nas pilhas existentes, depois ocupa vazios. Devolve o que sobrou.
function guardar(inv, s, de = 0, ate = inv.length) {
  const max = itens[s.k].max; let n = s.n;
  if (max > 1) for (let i = de; i < ate && n; i++) if (inv[i]?.k === s.k && inv[i].n < max) { const q = Math.min(n, max - inv[i].n); inv[i].n += q; n -= q; }
  for (let i = de; i < ate && n; i++) if (!inv[i]) { const q = Math.min(n, max); inv[i] = { ...s, n: q }; n -= q; }
  return n;
}
function tirar(inv, k, n) {
  // Pedindo o item comum, gasta primeiro o comum e só depois os de qualidade.
  for (const alvo of [k, k + '_boa', k + '_perfeita']) n = tirarExato(inv, alvo, n);
  return n;
}
function tirarExato(inv, k, n) {
  for (let i = inv.length - 1; i >= 0 && n; i--) if (inv[i]?.k === k) { const q = Math.min(n, inv[i].n); inv[i].n -= q; n -= q; if (!inv[i].n) inv[i] = null; }
  return n;
}
// Estágio do fabricador que libera cada receita.
for (const f of FR) f.itens?.({ item, itens, receita, receitas, blocos, B });
for (const r of receitas) if (r.em === 'bancada') r.estagio = r.k === 'lume' || r.k === 'ger_veu' || /_prisma$/.test(r.k) ? 3 : r.grupo === 'Proteção' || r.k === 'ger_carvite' || r.k === 'celula' || r.k === 'refinador' ? 2 : 1;

/* ---------- multiferramenta e fabricador ---------- */
const MODULOS = { pic: 'Broca', mac: 'Serra', pa: 'Coletor', esp: 'Lâmina de luz', enx: 'Arador', las: 'Laser' };
// Laser por Mk: tiros até superaquecer, dano e segundos travado.
const ARMA = { tiros: [8, 10, 12, 14, 16], dano: [3, 4, 5, 6.5, 8], trava: [3.5, 3.1, 2.7, 2.3, 2] };
const MK = [, 'I', 'II', 'III', 'IV', 'V'];
// Custo e estágio para chegar a cada Mk: o minério fica mais raro a cada passo.
const MELHORIA = { 2: { usa: { cobre: 4 }, estagio: 2 }, 3: { usa: { ferro: 6 }, estagio: 2 }, 4: { usa: { prisma: 4 }, estagio: 3 }, 5: { usa: { diamante: 4 }, estagio: 3 } };
// A refinaria do fabricador também chega ao Mk II: duas linhas, 20% mais rápida.
const REFINO = { usa: { ferro: 4, cobre: 4 }, estagio: 2 };
// Reforço de cada peça de armadura, até o Mk IV.
const BLINDAGEM = { 2: { usa: { essencia: 2 }, estagio: 2 }, 3: { usa: { essencia: 4, diamante: 1 }, estagio: 3 }, 4: { usa: { essencia: 6, diamante: 3 }, estagio: 3 } };
const defesaDe = s => s ? +(itens[s.k].def * (1 + .25 * ((s.mk || 1) - 1))).toFixed(2) : 0;
const REPAROS = [
  { n: 'Restaurar a energia', usa: { tabua: 8, pedra: 6 }, libera: 'Fabricar casa, ferramentas, comida e fazenda' },
  { n: 'Religar a refinaria', usa: { pedra: 12, carvao: 6 }, libera: 'Refinar minérios, proteções, laser, módulos Mk II e III e armadura Mk II' },
  { n: 'Recalibrar o núcleo', usa: { cobre: 4, ferro: 4 }, libera: 'Prisma, lume do véu, módulos Mk IV e V e armadura Mk III e IV' }];
const modulosNovos = () => Object.fromEntries(Object.keys(MODULOS).map(m => [m, 1]));
// Os números da multiferramenta no modo pedido, iguais aos das antigas ferramentas do mesmo nível.
function ferramenta(mod, modo) {
  if (modo === 'las') return { ferr: 'las', nivel: 0, vel: 1, dano: ARMA.dano[(mod?.las || 1) - 1] };
  const mat = Object.keys(MATERIAIS)[(mod?.[modo] || 1) - 1], d = MATERIAIS[mat];
  return { ferr: modo, mat, nivel: d.nivel, vel: d.vel, dano: danoDe(modo, d) };
}
// Mundos antigos: cada ferramenta guardada libera o mesmo nível no módulo, e continua com o jogador.
function converter(mod, listas) {
  let n = 0;
  for (const l of listas) l.forEach(s => { const it = s && itens[s.k]; if (!it?.ferr) return; mod[it.ferr] = Math.max(mod[it.ferr] || 1, it.nivel); n++; });
  return n;
}
// Geradores do traje: energia por segundo, combustível e quanto ele dura.
const GERADOR = { solar: { taxa: 4 }, carvite: { taxa: 9, item: 'carvao', seg: 20 }, veu: { taxa: 22, item: 'essencia', seg: 60 } }, CAP_GERADOR = 200, SAIDA = 25;
const novoGerador = () => ({ t: 'ger', slots: [null, null], fogo: 0, total: 0, en: 0 });
// Produz enquanto houver espaço (o combustível da vaga só é queimado aí) e carrega a célula encaixada.
function tickGerador(g, tipo, sol, dt) {
  const d = GERADOR[tipo]; let ligado = false;
  // A célula fica só com o que sobrou do tique anterior: o traje por perto puxa primeiro.
  const c = g.slots[1]; if (c?.k === 'celula') { const q = Math.min(SAIDA * dt, g.en, 100 - (c.c || 0)); c.c = (c.c || 0) + q; g.en -= q; }
  if (g.en < CAP_GERADOR) {
    if (!d.item) ligado = sol;
    else {
      const f = g.slots[0]; if (g.fogo <= 0 && f?.k === d.item) { if (--f.n <= 0) g.slots[0] = null; g.fogo = g.total = d.seg; }
      if (g.fogo > 0) { ligado = true; g.fogo = Math.max(0, g.fogo - dt); }
    }
    if (ligado) g.en = Math.min(CAP_GERADOR, g.en + d.taxa * dt);
  }
  return ligado;
}
// A fogueira só cozinha e faz carvite; minério pede a refinaria.
const aceitaForno = (f, k) => !!FUSAO[k] && (!f.fogueira || !!itens[FUSAO[k][0]].come || FUSAO[k][0] === 'carvao');
const podeFazer = (inv, r) => Object.entries(r.usa).every(([k, n]) => contar(inv, k) >= n);
// Clique num espaço. aceita(k) filtra o que pode entrar. Devolve o novo cursor.
function clicar(inv, i, cur, direito, aceita = () => true) {
  const s = inv[i];
  if (!cur) {
    if (!s) return null;
    if (direito && s.n > 1) { const q = Math.ceil(s.n / 2); s.n -= q; return { ...s, n: q }; }
    inv[i] = null; return s;
  }
  if (!aceita(cur.k)) {
    // Espaço só de saída: junta no cursor quando for o mesmo item.
    if (s && s.k === cur.k && cur.n + s.n <= itens[s.k].max) { inv[i] = null; return { ...cur, n: cur.n + s.n }; }
    return cur;
  }
  if (!s) { const q = direito ? 1 : cur.n; inv[i] = { ...cur, n: q }; return cur.n > q ? { ...cur, n: cur.n - q } : null; }
  if (s.k === cur.k && itens[s.k].max > 1) {
    const q = Math.min(direito ? 1 : cur.n, itens[s.k].max - s.n); s.n += q;
    return cur.n > q ? { ...cur, n: cur.n - q } : null;
  }
  inv[i] = cur; return s;
}
// Fornalha: f = {slots:[entrada, combustível, saída], fogo, total, prog, xp}. Devolve true se está acesa.
// O Mk II tem duas linhas (entrada, saída e progresso próprios) que dividem o mesmo fogo.
const LINHAS = [[0, 2, 'prog'], [3, 4, 'prog2']], VEL_MK2 = 1.2;
function tickFornalha(f, dt) {
  if (f.apagada) return false;
  const linhas = LINHAS.slice(0, f.mk2 ? 2 : 1).map(([a, b, p]) => { const e = f.slots[a], r = e && aceitaForno(f, e.k) && FUSAO[e.k], s = f.slots[b]; return { a, b, p, e, r, s, cabe: r && (!s || (s.k === r[0] && s.n < itens[s.k].max)) }; });
  const c = f.slots[1];
  if (f.fogo <= 0 && linhas.some(l => l.cabe) && c && QUEIMA[c.k]) { f.fogo = f.total = QUEIMA[c.k]; if (!--c.n) f.slots[1] = null; }
  const aceso = f.fogo > 0; if (aceso) f.fogo = Math.max(0, f.fogo - dt);
  for (const { a, b, p, e, r, s, cabe } of linhas) {
    if (!aceso) f[p] = Math.max(0, (f[p] || 0) - dt * 2);
    else if (!cabe) f[p] = 0;
    else { f[p] = (f[p] || 0) + dt * (f.mk2 ? VEL_MK2 : 1); if (f[p] >= T_FUSAO) { f[p] = 0; f.xp += r[1]; if (s) s.n++; else f.slots[b] = novo(r[0]); if (!--e.n) f.slots[a] = null; } }
  }
  return f.fogo > 0;
}

/* ---------- ruído ---------- */
function sorteio(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mistura(s, x, z) { let h = s ^ Math.imul(x, 374761393) ^ Math.imul(z, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return h ^ h >>> 16; }
const acaso = (s, x, z) => (mistura(s, x, z) >>> 0) / 4294967296;
function sementeDe(txt) { if (/^-?\d{1,9}$/.test(txt)) return +txt | 0; let h = 2166136261; for (const c of txt) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h | 0; }
const lerp = (a, b, t) => a + (b - a) * t, sob = t => t * t * t * (t * (t * 6 - 15) + 10);
const passo = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function ruido(seed) {
  const r = sorteio(seed), p = new Uint8Array(512), q = Uint8Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [q[i], q[j]] = [q[j], q[i]]; }
  for (let i = 0; i < 512; i++) p[i] = q[i & 255];
  const g2 = (h, x, y) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y) + ((h & 4) ? x * .4 : y * .4);
  const g3 = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  const n2 = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), a = X & 255, b = Y & 255; x -= X; y -= Y;
    const u = sob(x), v = sob(y), A = p[a] + b, C = p[a + 1] + b;
    return .75 * lerp(lerp(g2(p[A], x, y), g2(p[C], x - 1, y), u), lerp(g2(p[A + 1], x, y - 1), g2(p[C + 1], x - 1, y - 1), u), v);
  };
  const n3 = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = X & 255, b = Y & 255, c = Z & 255; x -= X; y -= Y; z -= Z;
    const u = sob(x), v = sob(y), w = sob(z), A = p[a] + b, AA = p[A] + c, AB = p[A + 1] + c, D = p[a + 1] + b, DA = p[D] + c, DB = p[D + 1] + c;
    return lerp(lerp(lerp(g3(p[AA], x, y, z), g3(p[DA], x - 1, y, z), u), lerp(g3(p[AB], x, y - 1, z), g3(p[DB], x - 1, y - 1, z), u), v),
      lerp(lerp(g3(p[AA + 1], x, y, z - 1), g3(p[DA + 1], x - 1, y, z - 1), u), lerp(g3(p[AB + 1], x, y - 1, z - 1), g3(p[DB + 1], x - 1, y - 1, z - 1), u), v), w);
  };
  const fbm = (x, y, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; };
  return { n2, n3, fbm };
}

/* ---------- geração do mundo ---------- */
const BIOMA = { CAMPINA: 0, RUBRO: 1, DUNAS: 2, GEADA: 3, PICO: 4, PRAIA: 5, TOXICO: 6, VULCAO: 7, SUMIDOURO: 8 };
const NOME_BIOMA = ['Campina', 'Bosque rubro', 'Dunas', 'Geada', 'Picos', 'Praia', 'Pântano tóxico', 'Vulcão', 'Sumidouro'];
// protege: para cada frente, as colunas de chunks já construídas quando ela chegou ao mundo. Ali ela não muda o terreno.
function gerador(seed, versao = 3, protege = {}) {
  const livres = new Map(FR.map(f => { const guardados = new Set(protege[f.nome]); return [f, (x, z, raio) => { for (let a = x - raio >> 4; a <= x + raio >> 4; a++) for (let b = z - raio >> 4; b <= z + raio >> 4; b++) if (guardados.has(chave(a, b))) return false; return true; }]; }));
  const v2 = versao >= 2, v3 = versao >= 3, v4 = versao >= 4, HA = v3 ? H : 96; // HA: o teto que o relevo antigo conhecia
  const R = ruido(seed), REG = 112, minas = new Map();
  function colunaV1(x, z) {
    const cont = R.fbm(x / 330, z / 330, 4), ero = R.n2(x / 270 + 40, z / 270 - 80), crista = 1 - Math.abs(R.fbm(x / 150 - 7, z / 150 + 31, 4)) * 2.6;
    const m = passo(.08, .5, ero + cont * .5), col = R.fbm(x / 62 + 9, z / 62, 3);
    let h = MAR + 5 + cont * 34 + col * 11 + m * Math.max(0, crista) * 40;
    const temp = R.n2(x / 360 + 200, z / 360) + R.n2(x / 60, z / 60 + 50) * .08, umi = R.n2(x / 300 - 90, z / 300 + 130);
    let bio = temp > .2 && umi < .18 ? BIOMA.DUNAS : temp < -.2 ? BIOMA.GEADA : umi > .02 ? BIOMA.RUBRO : BIOMA.CAMPINA;
    if (bio === BIOMA.DUNAS && h > MAR + 3) h += Math.abs(R.n2(x / 34, z / 21)) * 5;
    h = Math.max(6, Math.min(HA - 12, Math.round(h)));
    if (h <= MAR + 1) bio = BIOMA.PRAIA; else if (h > MAR + 29) bio = BIOMA.PICO;
    return { h, bio };
  }
  // Peso de cada clima no ponto: é o que faz a fronteira ser um degradê e não uma linha.
  const rampa = d => passo(-.085, .085, d);
  // Biomas raros: um vulcão-ilha no mar aberto e o pântano tóxico no coração das Dunas.
  const raros = new Map(), TAM = { vul: 480, tox: 520, sum: 330 };
  const climaEm = (x, z) => {
    const wx = x + R.n2(x / 130 + 7, z / 130) * 55, wz = z + R.n2(x / 130 - 3, z / 130 + 11) * 55;
    const terra = passo(-.2, .02, R.fbm(wx / 900, wz / 900, 4) + .08);
    const temp = R.n2(wx / 950 + 200, wz / 950) * 1.15, umi = R.n2(wx / 850 - 90, wz / 850 + 130) * 1.15;
    return { terra, seco: rampa(temp - .2) * rampa(.18 - umi) };
  };
  function raro(tipo, i, j) {
    const chave_ = tipo + ':' + i + ':' + j; let r = raros.get(chave_); if (r !== undefined) return r;
    if (tipo === 'tox' && acaso(seed + 302, i, j) > .7) { raros.set(chave_, null); return null; }
    if (tipo === 'sum' && acaso(seed + 305, i, j) > .85) { raros.set(chave_, null); return null; }
    const T_ = TAM[tipo], raio = tipo === 'vul' ? 82 : tipo === 'sum' ? 36 + acaso(seed + 303, i, j) * 8 : 78 + acaso(seed + 303, i, j) * 24; r = null;
    for (let k = 0; k < 14 && !r; k++) {
      const x = Math.round((i + .2 + acaso(seed + 310 + k, i, j) * .6) * T_), z = Math.round((j + .2 + acaso(seed + 340 + k, i, j) * .6) * T_);
      const volta = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].map(([a, b]) => climaEm(x + a * raio * 1.15, z + b * raio * 1.15));
      if (tipo === 'sum') {
        // Só em terra úmida e sem grandes desníveis: a boca precisa fechar em volta.
        if (!volta.every(c => c.terra > .9 && c.seco < .25)) continue;
        const alt = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => comum(x + a * raio, z + b * raio).h);
        if (Math.min(...alt) > MAR + 5 && Math.max(...alt) < MAR + 40 && Math.max(...alt) - Math.min(...alt) < 12) { const borda = Math.min(...alt), prof = Math.min(32, borda - 14); r = { x, z, raio, borda, fundo: borda - prof, queda: acaso(seed + 304, i, j) * 6.2832 }; }
      } else if (volta.every((c, q) => tipo === 'vul' ? c.terra < (q ? .6 : .15) : c.terra > .9 && c.seco > .75)) r = { x, z, raio };
    }
    raros.set(chave_, r); return r;
  }
  function perto(tipo, x, z) {
    const T_ = TAM[tipo], i = Math.floor(x / T_), j = Math.floor(z / T_), r = raro(tipo, i, j);
    if (!r) return null;
    const d = Math.hypot(x - r.x, z - r.z); if (d > r.raio * 1.4) return null;
    return { r, t: d / r.raio * (1 + R.n2(x / 23 + (tipo === 'vul' ? 5 : 90), z / 23) * .17), a: Math.atan2(z - r.z, x - r.x) };
  }
  // Sumidouro: cratera funda com rampa em espiral, lago no fundo e uma bica que despeja água da borda.
  function sumido(x, z, c, s) {
    const { r, t } = s, P = 7;
    const dx = x - r.x, dz = z - r.z, giro = s.a - r.queda, lado = Math.sin(giro) * Math.hypot(dx, dz), frente = Math.cos(giro) > 0;
    const bica = frente && Math.abs(lado) < 1.9 && t > .52 && t < 1.14, base = { ...c, bio: BIOMA.SUMIDOURO, mis: 0, mar: false, mesa: 0, oasis: 0, frio: false, fundo: r.fundo, borda: r.borda, sumi: t, centro: [r.x, r.z] };
    if (t >= 1) return { ...c, h: Math.round(lerp(r.borda, c.h, passo(1, 1.28, t))) };
    const prof = r.borda - r.fundo, ang = (s.a + Math.PI) / 6.2832, bruta = Math.min(1, (1 - t) / .46) * (prof + P);
    const desce = Math.max(0, Math.min(prof, Math.round(Math.floor((bruta - ang * P) / P) * P + ang * P)));
    let h = desce ? r.borda - desce : Math.round(lerp(r.borda, c.h, passo(.9, 1, t))), agua = 0;
    const lago = t < .34 + R.n2(x / 9 + 60, z / 9) * .09;
    if (desce >= prof && (lago || (frente && Math.abs(lado) < 4.5 && t < .56))) { h = r.fundo - 3; agua = r.fundo - 1; }
    // Embaixo da bica a água atravessa o ar até o lago.
    if (frente && Math.abs(lado) < 1.9 && t > .46 && t <= .52) { h = r.fundo - 3; agua = r.borda - 1; }
    if (bica) { if (h > r.borda - 5) return { ...base, h: r.borda - 2, agua: r.borda - 1 }; return { ...base, h, agua, bico: r.borda }; }
    return { ...base, h, agua };
  }
  // Nada de mina, caverna ou ruína aparecendo na parede do sumidouro.
  const naCratera = (x, z, folga) => { const s = v4 && perto('sum', x, z); return !!s && s.t < 1.1 + folga / s.r.raio; };
  function especial(x, z, c) {
    const s = v4 && perto('sum', x, z);
    if (s && s.t < 1.28) return sumido(x, z, c, s);
    const v = perto('vul', x, z);
    if (v && v.t < 1.18) {
      const t = v.t; let h, brasa = false, lava = 0, rubro = false, agulha = false;
      if (t < .11) { h = MAR + 33; lava = MAR + 38; brasa = true; }
      else if (t < .56) {
        h = MAR + 5 + Math.round(Math.pow(1 - (t - .11) / .45, 1.45) * 37 + R.n2(x / 7, z / 7) * 1.6);
        const veio = Math.abs(Math.sin(v.a * 2.5 + R.n2(x / 19, z / 19) * 2.4)), largo = Math.cos(v.a - 1.9);
        if (veio < .1 + t * .12 || (largo > .93 && t > .2)) { h -= 1; brasa = true; }
        else rubro = veio < .24 + t * .2 || (largo > .86 && t > .2);
      } else if (t < .88) {
        h = MAR + 4;
        // Chão rachado: a brasa corre nas divisas entre as placas.
        const P_ = 9, ci = Math.floor(x / P_), cj = Math.floor(z / P_); let d1 = 1e9, d2 = 1e9;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const d = Math.hypot(x - (ci + a + acaso(seed + 401, ci + a, cj + b)) * P_, z - (cj + b + acaso(seed + 402, ci + a, cj + b)) * P_); if (d < d1) d2 = d1, d1 = d; else if (d < d2) d2 = d; }
        const quente = R.n2(x / 40 + 60, z / 40) > -.25;
        if (d2 - d1 < 1.1 && quente) brasa = true; else rubro = quente && d2 - d1 < 2.1;
        // Agulhas de rocha em volta do cone.
        const G = 17, gi = Math.floor(x / G), gj = Math.floor(z / G);
        if (acaso(seed + 403, gi, gj) < .3) { const d = Math.hypot(x - (gi + .5) * G, z - (gj + .5) * G), larg = 2.5 + acaso(seed + 404, gi, gj) * 2.5; if (d < larg) { h += Math.round((6 + acaso(seed + 405, gi, gj) * 13) * Math.pow(1 - d / larg, .8)); brasa = false; agulha = true; } }
      } else h = Math.round(lerp(MAR + 4, c.h, passo(.88, 1.18, t)));
      // Degradê do chão, do centro para a praia: preto, barro em brasa apagada, cinza de pedra, terra e areia. A lava não muda.
      // Só escolhe entre blocos que já existem, então não mexe no relevo nem no que o jogador construiu.
      const grao = (acaso(seed + 406, x, z) - .5) * .1, g = t + R.n2(x / 13 - 40, z / 13 + 9) * .13 + grao, mancha = R.n2(x / 6 + 17, z / 6 - 71) + grao * 2;
      let solo;
      if (agulha) solo = mancha > .42 ? 'rocha' : 'escoria';
      else if (rubro) solo = mancha > 0 ? 'barro' : 'escoria';
      else if (t < .56) { const faixa = Math.sin(v.a * 9 + R.n2(x / 11, z / 11) * 2) + mancha; solo = t > .22 && faixa > .95 ? 'rocha' : t > .34 && faixa < -.95 ? 'barro' : mancha > .3 ? 'cinza' : 'escoria'; }
      else if (g < .74) solo = mancha > .5 ? 'barro' : mancha > .15 ? 'cinza' : 'escoria';
      else if (g < .85) solo = mancha > .05 ? 'barro' : mancha > -.3 ? 'terra' : 'escoria';
      else if (g < .95) solo = mancha > .18 ? 'rocha' : mancha > -.2 ? 'cascalho' : 'cinza';
      else solo = h <= MAR + 2 ? (mancha > -.25 ? 'areia' : 'cascalho') : mancha > .2 ? 'cascalho' : mancha > -.2 ? 'terra' : 'rocha';
      if (t < 1.02) return { ...c, solo, h: Math.max(6, Math.min(HA - 12, h)), bio: BIOMA.VULCAO, mis: 0, mar: false, mesa: 0, oasis: 0, frio: false, brasa, lava, vul: t, centro: [v.r.x, v.r.z] };
      return { ...c, h: Math.max(6, Math.min(HA - 12, h)) };
    }
    const p = perto('tox', x, z);
    if (p && p.t < 1.3 && c.h > MAR - 3) {
      if (p.t < 1) {
        const plano = MAR + 5 + R.n2(x / 31, z / 31) * 3.2, poca = R.n2(x / 17 + 44, z / 17 - 71) > .42;
        let h = Math.round(lerp(plano, c.h, passo(.7, 1, p.t))); if (poca && p.t < .8) h -= 1;
        return { ...c, h, bio: BIOMA.TOXICO, mis: 0, mesa: 0, oasis: 0, frio: false, poca: poca && p.t < .8, tox: p.t, centro: [p.r.x, p.r.z], raioT: p.r.raio };
      }
      return { ...c, mancha_t: (1.3 - p.t) / .3 };
    }
    return c;
  }
  function coluna(x, z) { return v2 ? especial(x, z, comum(x, z)) : colunaV1(x, z); }
  function comum(x, z) {
    // Deforma as coordenadas: as bordas saem recortadas, sem círculos.
    const wx = x + R.n2(x / 130 + 7, z / 130) * 55 + R.n2(x / 37, z / 37 + 3) * 12, wz = z + R.n2(x / 130 - 3, z / 130 + 11) * 55 + R.n2(x / 37 + 9, z / 37) * 12;
    const cont = R.fbm(wx / 900, wz / 900, 4) + .08, terra = passo(-.2, .02, cont);
    const col = R.fbm(x / 62 + 9, z / 62, 3), ero = R.n2(x / 270 + 40, z / 270 - 80), crista = 1 - Math.abs(R.fbm(x / 150 - 7, z / 150 + 31, 4)) * 2.6;
    const m = passo(.08, .5, ero + cont * .5);
    let hTerra = MAR + 4 + Math.max(0, cont) * 26 + col * 9 + m * Math.max(0, crista) * 40;
    // Mar aberto com fundo ondulado e arquipélagos.
    const ilha = R.fbm(wx / 105 + 500, wz / 105 - 300, 3), sobe = passo(.04, .32, ilha);
    const hMar = lerp(MAR - 13 + col * 6, MAR + 2 + Math.max(0, ilha - .18) * 55 + col * 4, sobe);
    let h = lerp(hMar, hTerra, terra);
    const grao = R.n2(x / 70, z / 70 + 50) * .035;
    const temp = R.n2(wx / 950 + 200, wz / 950) * 1.15 + grao, umi = R.n2(wx / 850 - 90, wz / 850 + 130) * 1.15 - grao;
    const wD = rampa(temp - .2) * rampa(.18 - umi), wG = rampa(-.2 - temp), resto = Math.max(0, 1 - wD - wG), wR = resto * rampa(umi - .02);
    const pesos = [resto - wR, wR, wD, wG];
    let a = 0, c = 1; if (pesos[c] > pesos[a]) { a = 1; c = 0; } for (let i = 2; i < 4; i++) { if (pesos[i] > pesos[a]) { c = a; a = i; } else if (pesos[i] > pesos[c]) c = i; }
    const mistura_ = pesos[c] / (pesos[a] + pesos[c] || 1), tipo = [];
    // Relevo de cada clima, somado na proporção do peso: a passagem não faz degrau.
    const lago = R.n2(x / 48 + 800, z / 48 - 450), baixo = terra, brejo = passo(.08, .36, R.n2(x / 210 - 33, z / 210 + 71)) * terra;
    let mesa = 0, oasis = 0;
    // Campina: lagoas e colinas suaves. Bosque rubro: brejo de poças. Geada: lagos (que congelam).
    h += pesos[0] * R.n2(x / 90 + 30, z / 90) * 5;
    const poca = pesos[0] * passo(.42, .6, lago) + pesos[1] * passo(.1, .3, R.n2(x / 30 + 60, z / 30 - 20)) + pesos[3] * passo(.3, .5, lago);
    h = lerp(h, MAR + 1.6 + col * 1.5, Math.min(1, pesos[1] * 1.15) * passo(MAR + 24, MAR + 10, h) * brejo); // brejo: baixada quase plana
    h = lerp(h, MAR - 3, Math.min(1, poca * passo(MAR + 15, MAR + 8, h) * brejo));
    if (wD > 0) {
      h += wD * Math.abs(R.n2(x / 46, z / 24 + R.n2(x / 90, z / 90) * 2)) * 8;
      const q = R.n2(x / 105 - 640, z / 105 + 77); if (q > .3 && terra > .9) { mesa = passo(.3, .36, q) + passo(.46, .5, q); h += wD * mesa * 9; }
      const o = R.n2(x / 90 + 910, z / 90 + 55); if (o > .42 && !mesa && terra > .9) { oasis = passo(.42, .62, o) * wD; h = lerp(h, MAR - 2, oasis); }
    }
    // Cordilheiras: cristas altas, com paredões em degraus.
    let serra = 0;
    if (v3) {
      serra = passo(.04, .4, R.n2(wx / 620 + 71, wz / 620 - 19)) * terra * terra;
      if (serra > 0) {
        const cr = 1 - Math.abs(R.fbm(x / 210 + 13, z / 210 - 57, 4)) * 2.3, det = R.fbm(x / 46, z / 46 + 90, 3);
        h += serra * (6 + Math.pow(Math.max(0, cr), 2) * 70 + det * 10);
        const t = h / 9, f = t - Math.floor(t); h = lerp(h, (Math.floor(t) + passo(.28, .72, f)) * 9, serra * .55);
      }
    }
    h = Math.max(6, Math.min(v3 ? H - 10 : HA - 12, Math.round(h)));
    const linhaNeve = MAR + 62 + R.n2(x / 40, z / 40) * 9;
    let bio = [BIOMA.CAMPINA, BIOMA.RUBRO, BIOMA.DUNAS, BIOMA.GEADA][a];
    if (h <= MAR + 1) bio = BIOMA.PRAIA; else if (h > MAR + (v3 ? 44 : 29)) bio = BIOMA.PICO;
    return { h, bio, serra, neve: v3 ? h > linhaNeve || bio === BIOMA.GEADA : undefined, de: a, para: c, mis: mistura_, pesos, frio: wG > .5, mar: terra < .5, mesa, oasis };
  }
  // Cavernas numa grade de 4 em 4 interpolada: barato e contínuo entre chunks.
  const bruto = (x, y, z, o) => { o[0] = R.n3(x / 40, y / 24, z / 40); o[1] = R.n3(x / 40 + 71, y / 24 + 13, z / 40 - 37); o[2] = R.n3(x / 58 - 19, y / 27, z / 58 + 83); };
  const oco = (a, b, c, y, h, mar) => {
    if (y < 2 || y > h) return false;
    if (mar && y > h - 7) return false;
    return a * a + b * b < lerp(.017, .006, Math.min(1, y / 70)) || (y < 34 && c > .36 + y * .004);
  };
  function cavado(x, y, z) {
    const { h } = coluna(x, z), X = Math.floor(x / 4) * 4, Y = y & ~3, Z = Math.floor(z / 4) * 4, v = [0, 0, 0], o = [0, 0, 0];
    for (let i = 0; i < 8; i++) {
      bruto(X + (i & 1) * 4, Y + (i >> 1 & 1) * 4, Z + (i >> 2) * 4, o);
      const p = (i & 1 ? (x - X) / 4 : 1 - (x - X) / 4) * (i & 2 ? (y - Y) / 4 : 1 - (y - Y) / 4) * (i & 4 ? (z - Z) / 4 : 1 - (z - Z) / 4);
      for (let k = 0; k < 3; k++) v[k] += o[k] * p;
    }
    return oco(v[0], v[1], v[2], y, h, h <= MAR + 2);
  }
  // Árvores de um chunk: [x, z, altura do chão, clima]. Os sorteios têm de sair sempre na mesma ordem.
  const bosques = new Map();
  function arvoresDe(cx, cz) {
    const k = chave(cx, cz); let l = bosques.get(k); if (l) return l; l = [];
    const rr = sorteio(mistura(seed ^ 0x2a11, cx, cz)), bx = cx * 16, bz = cz * 16;
    for (let n = 0; n < 9; n++) {
      const x = bx + (rr() * 16 | 0), z = bz + (rr() * 16 | 0), q = rr(); rr(); rr(); const col_ = coluna(x, z), { h } = col_; let bio = col_.bio;
      if (v2 && bio < 4) { let s = acaso(seed + 91, x, z), k = 0; while (k < 3 && (s -= col_.pesos[k]) > 0) k++; bio = k; }
      if (v2 && bio === 1 && h < MAR + 10 && R.n2(x / 30 + 60, z / 30 - 20) > -.02 && R.n2(x / 210 - 33, z / 210 + 71) > .2) continue; // clareira em volta das poças do brejo
      const dens = [.2, v2 ? .55 : .75, .025, .42, 0, 0, 0, 0, 0][bio] * (.55 + R.n2(x / 48 + 5, z / 48) * 1.6);
      if (q > dens || (bio === 2 && h <= MAR + 2) || cavado(x, h, z)) continue;
      l.push([x, z, h, bio]);
    }
    if (bosques.size > 6000) bosques.clear();
    bosques.set(k, l); return l;
  }
  // Galerias: um poço com corda até a superfície e corredores escorados com baús.
  function mina(rx, rz) {
    const k = rx + ',' + rz; let m = minas.get(k); if (m !== undefined) return m;
    const r = sorteio(mistura(seed ^ 0x51f3, rx, rz)); m = null;
    const x = rx * REG + 24 + (r() * 64 | 0), z = rz * REG + 24 + (r() * 64 | 0), { h, bio } = coluna(x, z);
    if (r() < .75 && h > MAR + 3 && bio !== BIOMA.PICO && !naCratera(x, z, 70) && !(v3 && cavernasPerto(x, z).some(s => Math.hypot(x - s.x, z - s.z) < Math.max(s.ax, s.az) + 14))) {
      m = { x, z, h, y: 13 + (r() * 9 | 0), seg: [] };
      const anda = (x, z, dir, prof) => {
        const n = 9 + (r() * (v3 ? 16 : 12) | 0), dx = [1, -1, 0, 0][dir], dz = [0, 0, 1, -1][dir], X = x + dx * n, Z = z + dz * n, fim = prof >= 3 || r() < .25;
        m.seg.push({ x, z, dx, dz, n, fim: fim && r() < .8 });
        if (!fim) for (const d of dir < 2 ? [2, 3, dir] : [0, 1, dir]) if (r() < .6) anda(X, Z, d, prof + 1);
      };
      for (let d = 0; d < 4; d++) if (d < 2 || r() < .6) anda(x, z, d, 0);
      if (!m.seg.some(s => s.fim)) m.seg.at(-1).fim = true;
      // Segundo andar, oito blocos acima, ligado pelo mesmo poço.
      if (v3) { m.andar = m.seg.length; for (let d = 0; d < 4; d++) if (r() < .6 || d === 0) anda(x, z, d, 1); m.seg.forEach((s, i) => s.sobe = i >= m.andar ? 8 : 0); }
      // No máximo dois baús por mina: o primeiro e o último fim de corredor.
      m.seg.filter(s => s.fim).slice(1, -1).forEach(s => s.fim = false);
      // Um corredor que atravessasse o sumidouro ficaria pendurado no vazio: a mina inteira não nasce.
      if (m.seg.some(s => [0, .25, .5, .75, 1].some(f => naCratera(s.x + s.dx * s.n * f, s.z + s.dz * s.n * f, 6)))) m = null;
    }
    minas.set(k, m); return m;
  }
  function minasPerto(x, z) {
    const rx = Math.floor(x / REG), rz = Math.floor(z / REG), l = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const m = mina(rx + i, rz + j); if (m) l.push(m); }
    return l;
  }
  // Cavernas grandes: um salão de pé direito alto, com um túnel que desce da superfície.
  const CAV = 176, salas = new Map();
  function caverna(rx, rz) {
    const k = rx + ',' + rz; let s = salas.get(k); if (s !== undefined) return s;
    s = null; const r = sorteio(mistura(seed ^ 0x2c7b, rx, rz));
    if (v3 && r() < .8) {
      const x = rx * CAV + 56 + (r() * 64 | 0), z = rz * CAV + 56 + (r() * 64 | 0), ax = 19 + r() * 13, az = 19 + r() * 13, y = 8 + (r() * 6 | 0);
      let baixo = 999; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) baixo = Math.min(baixo, coluna(x + Math.round(a * ax), z + Math.round(b * az)).h);
      const alto = Math.min(36, baixo - y - 7), q = r(), cor = 'cva'[r() * 3 | 0], giro = r() * 6.283;
      if (baixo > MAR + 3 && alto >= 18 && !naCratera(x, z, Math.max(ax, az) + 16)) {
        for (let i = 0; i < 12 && !s; i++) {
          const ang = giro + i * .5236, bx = x + Math.cos(ang) * ax * .8, bz = z + Math.sin(ang) * az * .8;
          for (let longe = 24; longe <= 110 && !s; longe += 6) {
            const ex = Math.round(bx + Math.cos(ang) * longe), ez = Math.round(bz + Math.sin(ang) * longe), c = coluna(ex, ez);
            if (c.h > MAR + 2 && c.bio < BIOMA.TOXICO && longe >= (c.h - y) * 1.15) s = { x, z, y, ax, az, alto, cor, tipo: q < .4 ? 'cristal' : q < .75 ? 'vila' : 'lago', ent: [ex, c.h, ez], pe: [bx, y + 1, bz], sem: mistura(seed, rx, rz) };
          }
        }
      }
    }
    salas.set(k, s); return s;
  }
  function cavernasPerto(x, z) {
    const rx = Math.floor(x / CAV), rz = Math.floor(z / CAV), l = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = caverna(rx + i, rz + j); if (s) l.push(s); }
    return l;
  }
  function escavar(s, b, x0, z0, por) {
    const { x, z, y, ax, az, alto, cor, tipo } = s, IDX = (X, Y, Z) => (X - x0) | (Z - z0) << 4 | Y << 8;
    const chaoDe = (X, Z) => { const d = Math.hypot((X - x) / ax, (Z - z) / az) + R.n2(X / 11 + 5, Z / 11) * .16; if (d >= 1) return null;
      const pedra_ = tipo === 'vila' ? 0 : Math.round(R.n2(X / 8 - 40, Z / 8 + 9) * 1.6), borda = d > .74 ? Math.round((d - .74) * 14) : 0;
      return { d, piso: y + borda + pedra_, teto: y + Math.round(alto * Math.sqrt(1 - d * d * .93) + R.n2(X / 7, Z / 7 + 31) * 3) }; };
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const X = x0 + lx, Z = z0 + lz, c = chaoDe(X, Z); if (!c) continue;
      let { d, piso, teto } = c; const lago = tipo === 'lago' ? passo(.72, .45, d + R.n2(X / 9, Z / 9) * .2) : 0;
      const fundoAgua = lago > 0 ? y - 1 - Math.round(lago * 4) : piso;
      for (let Y = Math.max(2, fundoAgua + 1); Y <= teto; Y++) b[IDX(X, Y, Z)] = lago > 0 && Y <= y - 1 ? AGUA : 0;
      for (let Y = Math.max(2, fundoAgua - 2); Y <= fundoAgua; Y++) b[IDX(X, Y, Z)] = lago > 0 ? B.lodo : Y === fundoAgua && R.n2(X / 6, Z / 6 + 77) > .25 ? B.rocha_musgo : B.rocha;
      const q = acaso(s.sem + 5, X, Z), grupo = R.n2(X / 13 + 3, Z / 13 - 8);
      // Estalactites e estalagmites: cones de rocha, mais largos na raiz.
      for (const [dx, dz, n] of [[0, 0, 0], [1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2]]) {
        const t = acaso(s.sem + 9, X + dx, Z + dz); if (t > .016) continue; const tam = 3 + (t * 1e4 % 9 | 0) - n;
        for (let k = 0; k < tam; k++) b[IDX(X, teto - k, Z)] = B.rocha;
      }
      if (tipo !== 'vila' && q > .986 && lago <= 0 && d < .8) for (let k = 1, tam = 2 + (q * 1e4 % 4 | 0); k <= tam; k++) b[IDX(X, piso + k, Z)] = B.rocha;
      // Cristais: feixes grandes em manchas, no chão e no teto.
      const farto = tipo === 'cristal';
      if (lago <= 0 && !b[IDX(X, piso + 1, Z)] && b[IDX(X, piso, Z)]) {
        if (q < (farto ? (grupo > .12 ? .06 : .008) : .004)) b[IDX(X, piso + 1, Z)] = B['cristalao_' + cor];
        else if (tipo !== 'vila' && q < .09) b[IDX(X, piso + 1, Z)] = q < .03 ? B.cristal : q < .05 ? B.cogumelo : B.musgo_lume;
      }
      if (!b[IDX(X, teto, Z)] && acaso(s.sem + 13, X, Z) < (farto ? (grupo > 0 ? .05 : .01) : .008)) b[IDX(X, teto, Z)] = B['pendente_' + cor];
    }
    // Colunas do chão ao teto, para o salão não parecer uma bolha.
    const rp = sorteio(s.sem ^ 77);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256 + rp(), dist = .5 + rp() * .28, px = Math.round(x + Math.cos(a) * ax * dist), pz = Math.round(z + Math.sin(a) * az * dist), gr = 1.6 + rp() * 1.6;
      for (let X = px - 6; X <= px + 6; X++) for (let Z = pz - 6; Z <= pz + 6; Z++) {
        if (X < x0 || X > x0 + 15 || Z < z0 || Z > z0 + 15) continue; const c = chaoDe(X, Z); if (!c) continue;
        for (let Y = Math.max(2, c.piso - 1); Y <= c.teto; Y++) { const f = (Y - y) / alto, raio = gr * (.75 + 1.3 * Math.pow(Math.abs(f - .45) * 1.7, 2)); if (Math.hypot(X - px, Z - pz) <= raio) b[IDX(X, Y, Z)] = R.n3(X / 5, Y / 5, Z / 5) > .3 ? B.rocha_musgo : B.rocha; }
      }
    }
    // Túnel de entrada: desce em rampa da superfície até o salão, com tochas no caminho.
    const [ex, eh, ez] = s.ent, [bx, by, bz] = s.pe, n = Math.ceil(Math.hypot(bx - ex, bz - ez) * 1.5);
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = ex + (bx - ex) * t, pz = ez + (bz - ez) * t, py = Math.round(eh + 1 + (by - eh - 1) * t);
      if (px < x0 - 4 || px > x0 + 19 || pz < z0 - 4 || pz > z0 + 19) continue;
      for (let X = Math.floor(px - 2); X <= px + 2; X++) for (let Z = Math.floor(pz - 2); Z <= pz + 2; Z++) {
        if (Math.hypot(X + .5 - px - .5, Z - pz) > 2.3) continue;
        for (let Y = py; Y <= py + 4; Y++) por(X, Y, Z, 0);
        por(X, py - 1, Z, B.pedra, id => !OP[id]);
      }
      if (i % 14 === 6) por(Math.round(px), py, Math.round(pz) + 2, B.lanterna);
    }
    for (const a of [-3, 3]) for (let k = 1; k <= 4; k++) por(ex + a, eh + k, ez, k < 4 ? B.viga : B.lanterna);
    if (tipo === 'vila') erguerVila(s, por);
  }
  // Vila abandonada: casas caídas, ruas de pedra, uma torre e o marco no centro.
  function erguerVila(s, por) {
    const { x, z, y, cor } = s, r = sorteio(s.sem ^ 0x1717), bloco_ = (X, Y, Z) => acaso(s.sem + Y, X, Z);
    for (let a = -14; a <= 14; a++) for (let l = -1; l <= 1; l++) { por(x + a, y, z + l, bloco_(x + a, 1, z + l) < .7 ? B.pedra : B.cascalho); por(x + l, y, z + a, bloco_(x + l, 2, z + a) < .7 ? B.pedra : B.cascalho); }
    for (const [cx_, cz_] of [[-10, -10], [10, -9], [-9, 10], [11, 10]]) {
      const lx = 3 + (r() * 2 | 0), lz = 3 + (r() * 2 | 0), X0_ = x + cx_, Z0_ = z + cz_, altura = 3 + (r() * 3 | 0);
      for (let a = -lx; a <= lx; a++) for (let b_ = -lz; b_ <= lz; b_++) {
        const X = X0_ + a, Z = Z0_ + b_, parede = Math.abs(a) === lx || Math.abs(b_) === lz, canto = Math.abs(a) === lx && Math.abs(b_) === lz;
        por(X, y, Z, bloco_(X, 3, Z) < .5 ? B.tabua_musgo : B.tabua); for (let k = 1; k <= altura + 2; k++) por(X, y + k, Z, 0);
        if (!parede) continue; const porta = a === 0 && b_ === (cz_ < 0 ? lz : -lz);
        const ate = canto ? altura + 1 : porta ? 0 : altura - (bloco_(X, 4, Z) * bloco_(X, 5, Z) * 5 | 0);
        for (let k = 1; k <= ate; k++) por(X, y + k, Z, canto ? (bloco_(X, 6 + k, Z) < .5 ? B.viga_musgo : B.viga) : k === 2 && a === 0 ? 0 : bloco_(X, 9 + k, Z) < .22 ? B.rocha_musgo : B.tijolo);
      }
      por(X0_ - lx + 1, y + 1, Z0_ - lz + 1, B.caixote); por(X0_ - lx + 2, y + 1, Z0_ - lz + 1, B.caixote); por(X0_ - lx + 1, y + 2, Z0_ - lz + 1, B.caixote);
      por(X0_ + lx - 1, y + 1, Z0_ - lz + 1, B.bau); por(X0_ + lx - 1, y + 1, Z0_ + lz - 1, B.bancada); por(X0_ - lx, y + altura + 2, Z0_ - lz, B.lanterna);
    }
    // Torre rachada no fundo da rua.
    for (let a = -3; a <= 3; a++) for (let b_ = -3; b_ <= 3; b_++) for (let k = 0; k <= 15; k++) {
      const X = x + a, Z = z - 17 + b_, casca = Math.max(Math.abs(a), Math.abs(b_)) === 3;
      if (k === 0 || k % 6 === 0 && !casca && a > -2) por(X, y + k, Z, B.tabua_musgo);
      else if (casca && !(b_ === 3 && a === 0 && k < 3) && bloco_(X, 20 + k, Z) > (k > 11 ? .45 : .06)) por(X, y + k, Z, Math.abs(a) === 3 && Math.abs(b_) === 3 ? B.viga_musgo : B.tijolo);
      else por(X, y + k, Z, 0);
    }
    por(x, y + 1, z - 17, B.bau); for (let k = 1; k <= 12; k++) por(x - 2, y + k, z - 19, B.corda); por(x, y + 6, z - 14, B.lanterna);
    // Marco central com o cristal, e postes de luz nas ruas.
    for (let a = -2; a <= 2; a++) for (let b_ = -2; b_ <= 2; b_++) { por(x + a, y + 1, z + b_, Math.max(Math.abs(a), Math.abs(b_)) === 2 ? B.degrau_pedra : B.pedra); }
    for (let k = 2; k <= 5; k++) por(x, y + k, z, B.pedra); por(x, y + 6, z, B['cristalao_' + cor]);
    for (const [a, b_] of [[-7, 2], [7, -2], [2, 8], [-2, -8], [13, 2], [-13, -2]]) { for (let k = 1; k <= 3; k++) por(x + a, y + k, z + b_, B.viga); por(x + a, y + 4, z + b_, B.lanterna); }
  }
  // Na superfície, de vez em quando: a ruína de um acampamento de mineiros ou um posto de troca.
  const EST = 128, estruturas = new Map();
  function estrutura(rx, rz) {
    const k = rx + ',' + rz; let e = estruturas.get(k); if (e !== undefined) return e;
    const r = sorteio(mistura(seed ^ 0x3c6e, rx, rz)), q = r(); e = null;
    const x = rx * EST + 16 + (r() * 96 | 0), z = rz * EST + 16 + (r() * 96 | 0), { h, bio } = coluna(x, z);
    const plano = [[-4, -4], [4, -4], [-4, 4], [4, 4]].every(([a, b]) => Math.abs(coluna(x + a, z + b).h - h) <= 2);
    if (q < .6 && plano && h > MAR + 2 && bio !== BIOMA.PICO && bio !== BIOMA.PRAIA && bio < BIOMA.TOXICO && !naCratera(x, z, 14) && !cavado(x, h, z) && !minasPerto(x, z).some(m => Math.abs(m.x - x) < 16 && Math.abs(m.z - z) < 16))
      e = { x, z, h, tipo: q < .38 ? 'ruina' : q < .49 ? 'fazendeiro' : 'minerador' };
    estruturas.set(k, e); return e;
  }
  function estruturasPerto(x, z) {
    const rx = Math.floor(x / EST), rz = Math.floor(z / EST), l = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const e = estrutura(rx + i, rz + j); if (e) l.push(e); }
    return l;
  }
  function erguer(e, por) {
    const { x, z, h, tipo } = e, ruina = tipo === 'ruina', R_ = ruina ? 3 : 2;
    for (let a = -R_; a <= R_; a++) for (let b = -R_; b <= R_; b++) {
      for (let y = h - 3; y < h; y++) por(x + a, y, z + b, B.terra, id => !OP[id]);
      for (let y = h + 1; y <= h + 6; y++) por(x + a, y, z + b, 0);
      por(x + a, h, z + b, !ruina ? (tipo === 'minerador' ? B.rocha : B.tabua) : acaso(seed + 11, x + a, z + b) < .55 ? B.tijolo : B.pedra);
    }
    if (ruina) {
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== 3 || (b === 3 && Math.abs(a) < 2)) continue;
        const canto = Math.abs(a) === 3 && Math.abs(b) === 3, alt = canto ? 3 : acaso(seed + 12, x + a, z + b) * 3 | 0;
        for (let y = 1; y <= alt; y++) por(x + a, h + y, z + b, canto ? (acaso(seed + 33 + y, x + a, z + b) < .6 ? B.viga_musgo : B.viga) : B.tijolo);
      }
      por(x - 2, h + 1, z - 2, B.bau); por(x + 3, h + 4, z - 3, B.lanterna); por(x + 2, h + 1, z - 2, B.viga); por(x + 1, h + 1, z - 2, B.pedra);
    } else {
      for (const a of [-2, 2]) for (const b of [-2, 2]) for (let y = 1; y <= 3; y++) por(x + a, h + y, z + b, B.viga);
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) por(x + a, h + 4, z + b, tipo === 'fazendeiro' ? B.degrau_tabua : B.degrau_pedra);
      for (const a of [-1, 0, 1]) por(x + a, h + 1, z + 1, B.tabua);
      const enfeite = tipo === 'fazendeiro' ? B.lanterna_abobora : B.lanterna;
      por(x - 2, h + 1, z - 1, tipo === 'fazendeiro' ? B.abobora3 || enfeite : B.v_carvao); por(x + 2, h + 1, z - 1, tipo === 'fazendeiro' ? enfeite : B.v_ferro);
      por(x - 1, h + 2, z + 1, enfeite);
    }
  }
  function gerar(cx, cz) {
    const b = new Celulas(256 * H), x0 = cx * 16, z0 = cz * 16, cols = [], r = sorteio(mistura(seed, cx, cz));
    const por = (x, y, z, id, so) => { x -= x0; z -= z0; if (x < 0 || x > 15 || z < 0 || z > 15 || y < 1 || y >= H) return; const i = x | z << 4 | y << 8; if (!so || so(b[i])) b[i] = id; };
    const G = new Float32Array(5 * 5 * 37 * 3), o = [0, 0, 0];
    for (let y = 0; y < 37; y++) for (let z = 0; z < 5; z++) for (let x = 0; x < 5; x++) { bruto(x0 + x * 4, y * 4, z0 + z * 4, o); const i = (x + z * 5 + y * 25) * 3; G[i] = o[0]; G[i + 1] = o[1]; G[i + 2] = o[2]; }
    const amostra = (x, y, z, k) => {
      const X = x >> 2, Y = y >> 2, Z = z >> 2, u = (x & 3) / 4, v = (y & 3) / 4, w = (z & 3) / 4, i = (X + Z * 5 + Y * 25) * 3 + k;
      return lerp(lerp(lerp(G[i], G[i + 3], u), lerp(G[i + 15], G[i + 18], u), w), lerp(lerp(G[i + 75], G[i + 78], u), lerp(G[i + 90], G[i + 93], u), w), v);
    };
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) cols.push(coluna(x0 + x, z0 + z));
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const c = cols[x + z * 16], { h, bio } = c, mar = h <= MAR + 2;
      const topo = bio === 2 || bio === 5 ? B.areia : bio === 3 ? B.relva_neve : bio === 4 ? ((c.neve ?? h > MAR + 36) ? B.relva_neve : B.rocha) : bio === 1 ? B.relva_ouro : B.relva;
      let sub = bio === 2 || bio === 5 ? B.areia : bio === 4 ? B.rocha : B.terra, chao = topo;
      if (bio < 4 && c.mis > .06) {
        const dose = Math.min(2, Math.max(0, Math.round((c.mis + R.n2((x0 + x) / 9 + 41, (z0 + z) / 9 - 8) * .16 + (acaso(seed + 77, x0 + x, z0 + z) - .5) * .03) * 4)));
        if (dose) { const [m, n] = c.de < c.para ? [c.de, c.para] : [c.para, c.de]; chao = B['mix' + m + n + (c.de === m ? dose : 4 - dose)]; }
      }
      const ruido9 = R.n2((x0 + x) / 11 - 5, (z0 + z) / 11 + 23);
      if (bio === BIOMA.TOXICO) { sub = B.rocha_toxica; chao = c.poca ? B.lodo_toxico : ruido9 > .02 || Math.abs(R.n2((x0 + x) / 29 + 200, (z0 + z) / 29)) < .07 ? B.rocha_toxica : B.limo; }
      else if (bio === BIOMA.SUMIDOURO) { sub = ruido9 > .08 ? B.rocha_musgo : B.rocha; chao = c.agua ? (ruido9 > 0 ? B.lodo : B.cascalho) : ruido9 > .3 ? B.rocha_musgo : B.relva; }
      else if (bio === BIOMA.VULCAO) { sub = B.escoria; chao = c.brasa ? B.magma : B[c.solo]; }
      else if (c.mancha_t && ruido9 + c.mancha_t * .9 > .75) chao = ruido9 > .2 ? B.rocha_toxica : B.limo;
      // Manchas em degradê: relva, um anel de terra e o barro no miolo; musgo na pedra dos picos.
      const grao = (acaso(seed + 21, x0 + x, z0 + z) - .5) * .2, mancha = R.n2((x0 + x) / 27 + 311, (z0 + z) / 27 - 57) + grao;
      if ((bio === 0 || bio === 1) && h <= MAR + 16) { if (mancha > .46) { chao = B.barro; sub = B.barro; } else if (mancha > .36) chao = B.terra; }
      else if (bio === 4 && chao === B.rocha && mancha > .05) chao = B.rocha_musgo;
      // Debaixo d'água o fundo muda com a profundidade, com a borda falhada para fazer degradê.
      if (h < MAR && bio !== BIOMA.SUMIDOURO) { const d = MAR - h, w = R.n2((x0 + x) / 23 - 130, (z0 + z) / 23 + 88) + grao; if (d >= 9) chao = w > .28 ? B.basalto : B.lodo; else if (d >= 5) chao = w > .2 ? B.cascalho : w < -.18 ? B.lodo : w < -.02 ? B.barro : B.areia; else if (d >= 3) chao = w > .26 ? B.cascalho : w < -.34 ? B.barro : B.areia; }
      if (bio === 5 && c.frio && h >= MAR) { chao = B.relva_neve; sub = B.terra; }
      if (c.mesa && h > MAR + 3) { chao = B.areia; sub = B.terra; }
      if (c.oasis > .01 && h >= MAR && h <= MAR + 7 && acaso(seed + 79, x0 + x, z0 + z) < .35 + c.oasis * 2) chao = B.relva;
      // Encosta íngreme da serra mostra a rocha.
      if (v3 && c.serra > .1 && h > MAR + 12 && bio < 6) {
        const incl = Math.max(...[cols[Math.max(0, x - 1) + z * 16], cols[Math.min(15, x + 1) + z * 16], cols[x + Math.max(0, z - 1) * 16], cols[x + Math.min(15, z + 1) * 16]].map(v => Math.abs(v.h - h)));
        if (incl >= 3) { chao = ruido9 > .18 ? B.rocha_musgo : B.rocha; sub = B.rocha; }
      }
      // Degradê da pedra nos picos e nas encostas: cascalho e musgo embaixo, pedra bruta no alto, veios raros de basalto. A neve fica.
      if ((bio === BIOMA.PICO || (v3 && c.serra > .1 && bio < 6 && h > MAR + 12)) && (chao === B.rocha || chao === B.rocha_musgo)) {
        const alto = passo(MAR + 26, MAR + 80, h) + R.n2((x0 + x) / 17 + 51, (z0 + z) / 17 - 23) * .3 + grao * .5, p = R.n2((x0 + x) / 10 - 91, (z0 + z) / 10 + 37) + grao;
        if (R.n2((x0 + x) / 5 + 133, (z0 + z) / 5 - 147) > .68) chao = B.basalto;
        else if (alto < .35) chao = p > -.02 ? B.rocha_musgo : p < -.3 ? B.cascalho : B.rocha;
        else if (alto < .7) chao = p > .14 ? B.rocha_musgo : p > -.08 ? B.cascalho : p < -.34 ? B.pedra : B.rocha;
        else chao = p > .36 ? B.rocha_musgo : p > .08 ? B.pedra : p < -.3 ? B.cascalho : B.rocha;
      }
      const faixaY = v3 && c.serra > .15 ? Math.round(R.n2((x0 + x) / 31, (z0 + z) / 31) * 4) : null;
      const fundo = bio === BIOMA.VULCAO || bio === BIOMA.TOXICO || bio === BIOMA.SUMIDOURO ? 40 : c.mesa ? 16 : 3 + (acaso(seed + 5, x0 + x, z0 + z) * 2 | 0), i0 = x | z << 4;
      for (let y = 0; y <= Math.max(h, bio === BIOMA.SUMIDOURO ? Math.max(c.agua, (c.bico || 0) - 1) : MAR); y++) {
        let id = y > h ? (bio === BIOMA.SUMIDOURO ? (c.bico ? (y === c.bico - 2 ? B.rocha_musgo : y === c.bico - 1 || y <= c.agua ? AGUA : 0) : AGUA) : y === MAR && c.bio === 5 && (v2 ? c.frio && !c.mar : R.n2((x0 + x) / 360 + 200, (z0 + z) / 360) < -.2) ? B.gelo : AGUA) : y === h ? chao : y > h - fundo ? (c.mesa && y > MAR + 2 ? [B.barro, B.areia, B.terra, B.areia, B.cascalho][(y >> 1) % 5] : sub) : faixaY !== null && y > MAR + 14 ? [B.rocha, B.rocha, B.basalto, B.rocha, B.rocha_musgo, B.rocha, B.cascalho][((y + faixaY) >> 2) % 7] : B.rocha;
        if (y < 1 || (y === 1 && acaso(seed + 6, x0 + x, z0 + z) < .5)) id = B.matriz;
        else if (y <= h && bio !== BIOMA.SUMIDOURO && oco(amostra(x, y, z, 0), amostra(x, y, z, 1), amostra(x, y, z, 2), y, h, mar)) id = y < 7 ? B.magma : 0;
        b[i0 | y << 8] = id;
      }
    }
    // Veios: passeio aleatório preso ao próprio chunk.
    const veio = (id, vezes, tam, y0, y1) => {
      for (let v = 0; v < vezes; v++) {
        let x = r() * 16 | 0, y = y0 + (r() * (y1 - y0) | 0), z = r() * 16 | 0;
        for (let i = 0; i < tam; i++) {
          const j = x | z << 4 | y << 8; if (b[j] === B.rocha) b[j] = id;
          const d = r() * 6 | 0; if (d === 0) x = Math.min(15, x + 1); else if (d === 1) x = Math.max(0, x - 1); else if (d === 2) z = Math.min(15, z + 1); else if (d === 3) z = Math.max(0, z - 1); else if (d === 4) y = Math.min(HA - 1, y + 1); else y = Math.max(2, y - 1);
        }
      }
    };
    veio(B.cascalho, 3, 22, 6, 60); veio(B.v_carvao, 13, 11, 8, 78); veio(B.v_cobre, 9, 8, 8, 52); veio(B.v_ferro, 8, 7, 4, 38); veio(B.v_prisma, 2, 5, 2, 15);
    if (v3 && cols.some(c => c.h > MAR + 30)) { veio(B.v_carvao, 9, 11, 62, 124); veio(B.v_ferro, 6, 7, 52, 108); veio(B.v_cobre, 4, 7, 56, 100); veio(B.v_prisma, 1, 5, 96, 124); }
    // Sorteio próprio: o adamante não desloca o resto do terreno em mundos já salvos.
    const rd = sorteio(mistura(seed ^ 0x5d1a, cx, cz));
    if (rd() < .7) { let x = rd() * 16 | 0, y = 2 + (rd() * 11 | 0), z = rd() * 16 | 0; for (let i = 0; i < 3; i++) { const q = x | z << 4 | y << 8; if (b[q] === B.rocha) b[q] = B.v_diamante; const d = rd() * 3 | 0; if (d === 0) x = Math.min(15, x + 1); else if (d === 1) z = Math.min(15, z + 1); else y++; } }
    // Cavernas: musgo na rocha que encosta no vazio e veios de barro, com a borda falhada.
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) for (let y = 6; y < Math.min(HA - 14, cols[x + z * 16].h - 3); y++) {
      const i = x | z << 4 | y << 8; if (b[i] !== B.rocha || !(!b[i + 256] || !b[i - 256] || (x && !b[i - 1]) || (x < 15 && !b[i + 1]) || (z && !b[i - 16]) || (z < 15 && !b[i + 16]))) continue;
      const g = (acaso(seed + 22 + y, x0 + x, z0 + z) - .5) * .5, X = x0 + x, Z = z0 + z;
      if (R.n3(X / 17 + 9, y / 12, Z / 17) + g > .24) b[i] = B.rocha_musgo; else if (R.n3(X / 21 - 40, y / 14 + 7, Z / 21 + 13) + g > .26) b[i] = B.barro;
    }
    veio(B.barro, 2, 26, 18, 56);
    const grandes = cavernasPerto(x0 + 8, z0 + 8);
    const perto = minasPerto(x0 + 8, z0 + 8);
    for (const m of perto) {
      for (const s of m.seg) {
        const px = +!s.dx, pz = +!s.dz, X = s.x + s.dx * s.n, Z = s.z + s.dz * s.n;
        if (Math.max(s.x, X) < x0 - 2 || Math.min(s.x, X) > x0 + 17 || Math.max(s.z, Z) < z0 - 2 || Math.min(s.z, Z) > z0 + 17) continue;
        for (let i = -1; i <= s.n + 1; i++) for (let l = -1; l <= 1; l++) {
          const x = s.x + s.dx * i + px * l, z = s.z + s.dz * i + pz * l;
          const my = m.y + (s.sobe || 0);
          por(x, my - 1, z, acaso(seed + 31, x, z) < .25 ? B.tabua_musgo : B.tabua, id => !OP[id] || id === B.magma);
          for (let y = 0; y < 3; y++) por(x, my + y, z, 0);
          if (v3) {
            if (!l && i >= 0 && i <= s.n && acaso(seed + 61, x, z) < .86) por(x, my, z, acaso(seed + 62, x, z) < .025 ? B.vagonete : s.dx ? B.trilho_x : B.trilho_z);
            // Veios à mostra nas paredes.
            if (l && i > 1) for (let y = 0; y < 3; y++) { const q = acaso(seed + 63 + y + (s.sobe || 0), x, z); if (q < .09) por(x + px * l, my + y, z + pz * l, q < .045 ? B.v_carvao : q < .065 ? B.v_cobre : q < .085 ? B.v_ferro : s.sobe ? B.v_prisma : B.v_diamante, id => id === B.rocha || id === B.rocha_musgo); }
          }
        }
      }
      // Escoras depois de todos os corredores, para um corredor não apagar a escora do outro.
      for (const s of m.seg) for (let i = 4; i < s.n - 1; i += 5) {
        const px = +!s.dx, pz = +!s.dz, x = s.x + s.dx * i, z = s.z + s.dz * i;
        const my = m.y + (s.sobe || 0);
        for (const l of [-1, 1]) for (let y = 0; y < 2; y++) por(x + px * l, my + y, z + pz * l, acaso(seed + 32 + y, x + l, z) < .4 ? B.viga_musgo : B.viga);
        for (let l = -1; l <= 1; l++) por(x + px * l, my + 2, z + pz * l, B.viga);
        if (acaso(seed + 9, x, z) < .45) por(x + px + s.dx, my, z + pz + s.dz, B.lanterna);
      }
      for (const s of m.seg) if (s.fim) por(s.x + s.dx * s.n, m.y + (s.sobe || 0), s.z + s.dz * s.n, B.bau);
      if (v3) {
        // Salão do poço em cada andar: depósito com caixotes, bancada e fornalha.
        for (const alt of [0, 8]) for (let i = -5; i <= 6; i++) for (let j = -5; j <= 5; j++) {
          const X = m.x + i, Z = m.z + j, y0 = m.y + alt, borda = i === -5 || i === 6 || Math.abs(j) === 5;
          por(X, y0 - 1, Z, borda ? B.pedra : B.tabua_musgo);
          for (let y = 0; y < (alt ? 4 : 5); y++) por(X, y0 + y, Z, 0);
          if (borda && (i + j + 40) % 5 === 0) { for (let y = 0; y < 4; y++) por(X, y0 + y, Z, B.viga); }
        }
        for (const alt of [0, 8]) {
          const y0 = m.y + alt;
          for (const [i, j, h] of [[-4, -4, 2], [-3, -4, 1], [-4, -3, 1], [4, 4, 2], [5, 4, 1]]) for (let k = 0; k < h; k++) por(m.x + i, y0 + k, m.z + j, B.caixote);
          por(m.x - 4, y0, m.z + 4, B.bancada); por(m.x - 3, y0, m.z + 4, B.fornalha); por(m.x + 5, y0, m.z - 4, B.vagonete);
          por(m.x - 5, y0 + 3, m.z - 5, B.lanterna); por(m.x + 6, y0 + 3, m.z + 5, B.lanterna);
        }
      }
      if (Math.abs(m.x - x0 - 8) < 14 && Math.abs(m.z - z0 - 8) < 14) {
        for (let y = m.y; y <= m.h + 4; y++) for (let i = -1; i <= 2; i++) for (let j = -1; j <= 1; j++) {
          const miolo = i >= 0 && i <= 1 && j === 0;
          if (y > m.h) por(m.x + i, y, m.z + j, 0);
          else if (y === m.h && !miolo) por(m.x + i, y, m.z + j, B.tabua);
          if (miolo) por(m.x + i, y, m.z + j, i === 0 && y < m.h + 4 ? B.corda : 0);
        }
        for (const i of [-1, 2]) for (let y = 1; y <= 4; y++) por(m.x + i, m.h + y, m.z, B.viga);
        for (let i = 0; i <= 1; i++) por(m.x + i, m.h + 4, m.z, B.viga);
        por(m.x - 1, m.h + 5, m.z, B.lanterna); por(m.x + 2, m.h + 5, m.z, B.lanterna);
      }
    }
    for (const s of grandes) if (Math.min(s.x - s.ax, s.ent[0]) - 8 < x0 + 16 && Math.max(s.x + s.ax, s.ent[0]) + 8 > x0 && Math.min(s.z - s.az - 6, s.ent[2]) - 8 < z0 + 16 && Math.max(s.z + s.az, s.ent[2]) + 8 > z0) escavar(s, b, x0, z0, por);
    const obras = estruturasPerto(x0 + 8, z0 + 8);
    for (const e of obras) erguer(e, por);
    const noPoco = (x, z) => grandes.some(s => Math.abs(s.ent[0] - x) < 9 && Math.abs(s.ent[2] - z) < 9) || perto.some(m => Math.abs(m.x - x) < 6 && Math.abs(m.z - z) < 6) || obras.some(e => Math.abs(e.x - x) < 8 && Math.abs(e.z - z) < 8);
    // Árvores: cada uma é a base, que desenha tudo, e os caules em cima. As dos chunks vizinhos entram na conta da sombra.
    const lumeiras = []; let copas = 0; // altura das copas desenhadas, que não são blocos
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      for (const [x, z, h, bio] of arvoresDe(cx + i, cz + j)) {
        if (noPoco(x, z)) continue;
        const [arv, caule] = [['lumeira', 'mar'], ['chorao', 'rubro'], ['bulbeira', 'duna'], ['cristalino', 'gelo']][bio], base = blocos[B['arv_' + arv]];
        por(x, h + 1, z, B['arv_' + arv]); for (let y = 2; y <= base.alto; y++) por(x, h + y, z, B['caule_' + caule]);
        if (bio === 0) lumeiras.push([x, z]);
        if (i === 0 && j === 0) copas = Math.max(copas, Math.min(H - 2, h + 11));
      }
    }
    // Hortas selvagens: um canteiro pequeno e maduro, com a cultura típica do bioma.
    {
      const s = sorteio(mistura(seed ^ 0x7a31, cx, cz));
      if (s() < .08) {
        const ox = 2 + (s() * 9 | 0), oz = 2 + (s() * 9 | 0), { h, bio } = cols[ox + 1 + (oz + 1) * 16], lista = [['grao', 'cenoura', 'abobora'], ['algodao', 'algodao', 'grao'], null, ['batata']][bio];
        if (lista && h > MAR + 1 && !noPoco(x0 + ox, z0 + oz)) {
          const cultura = lista[s() * lista.length | 0];
          for (let z = oz; z < oz + 3; z++) for (let x = ox; x < ox + 4; x++) {
            const i = x | z << 4, falha = s() < .2, chao = b[i | h << 8], acima = b[i | h + 1 << 8];
            if (cols[x + z * 16].h !== h || (chao !== B.relva && chao !== B.relva_ouro && chao !== B.relva_neve) || (acima && TIPOS[acima] !== 2)) continue;
            b[i | h << 8] = B.arada; b[i | h + 1 << 8] = falha ? 0 : B[cultura + '3'];
          }
        }
      }
    }
    // Lago de magma na cratera.
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const c = cols[x + z * 16]; if (c.lava) for (let y = c.h + 1; y <= c.lava; y++) b[x | z << 4 | y << 8] = B.magma; }
    // Pântano tóxico: agulhas tortas e arcos de rocha negra com limo por cima.
    const GR = 26;
    if (v2) for (let gi = Math.floor((x0 - 28) / GR); gi <= Math.floor((x0 + 44) / GR); gi++) for (let gj = Math.floor((z0 - 28) / GR); gj <= Math.floor((z0 + 44) / GR); gj++) {
      const s = k => acaso(seed + 500 + k, gi, gj); if (s(0) > .78) continue;
      const cx = (gi + .15 + s(1) * .7) * GR, cz = (gj + .15 + s(2) * .7) * GR, base = coluna(Math.round(cx), Math.round(cz));
      if (base.bio !== BIOMA.TOXICO || base.tox > .85) continue;
      const giro = s(3) * 6.2832, dx = Math.cos(giro), dz = Math.sin(giro), arco = s(4) < .28, alto = arco ? 9 + s(5) * 7 : 8 + s(5) * s(5) * 26, vao = arco ? 8 + s(6) * 6 : alto * (.25 + s(6) * .3), grosso = arco ? 2.3 : 2 + alto / 9;
      for (let k = 0; k <= 40; k++) {
        const t = k / 40, ang = t * Math.PI, av = arco ? -Math.cos(ang) * vao : t * t * vao, sobe = arco ? Math.sin(ang) * alto : t * alto;
        const px = cx + dx * av, py = base.h - 1 + sobe, pz = cz + dz * av, r = arco ? grosso * (1.25 - Math.sin(ang) * .4) : Math.max(.7, grosso * (1 - t * .85));
        for (let X = Math.floor(px - r); X <= px + r; X++) for (let Z = Math.floor(pz - r); Z <= pz + r; Z++) {
          const lx = X - x0, lz = Z - z0; if (lx < 0 || lx > 15 || lz < 0 || lz > 15) continue;
          for (let Y = Math.floor(py - r); Y <= py + r && Y < HA - 1; Y++) if (Math.hypot(X - px, Y - py, Z - pz) <= r) {
            const limo = R.n2(X / 4 + Y / 6, Z / 4 - Y / 3) > .42 || (Y - py > r * .6 && acaso(seed + 520 + Y, X, Z) < .6);
            b[lx | lz << 4 | Y << 8] = limo ? B.musgo_toxico : B.rocha_toxica;
          }
        }
      }
    }
    // Cogumelos gigantes no fundo do sumidouro e nos degraus largos.
    if (v4) for (let gi = Math.floor((x0 - 6) / 9); gi <= Math.floor((x0 + 21) / 9); gi++) for (let gj = Math.floor((z0 - 6) / 9); gj <= Math.floor((z0 + 21) / 9); gj++) {
      const s = k => acaso(seed + 700 + k, gi, gj); if (s(0) > .6) continue;
      const X = gi * 9 + 2 + (s(1) * 5 | 0), Z = gj * 9 + 2 + (s(2) * 5 | 0), k = coluna(X, Z);
      if (k.bio !== BIOMA.SUMIDOURO || k.agua || k.sumi > .62) continue;
      por(X, k.h + 1, Z, B.arv_lume); for (let y = 2; y <= blocos[B.arv_lume].alto; y++) por(X, k.h + y, Z, B.caule_lume);
      copas = Math.max(copas, k.h + 10);
    }
    if (v3) for (let i = 256; i < b.length - 256; i++) {
      const d = blocos[b[i]]; if (!d.arvore || d.tronco) continue;
      const apoio = blocos[b[d.arvore.startsWith('teto_') ? i + 256 : i - 256]];
      if (apoio.tipo !== 1 || apoio.arvore) b[i] = 0;
    }
    // Plantas de superfície e vida das cavernas.
    let topo = 0;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const col_ = cols[x + z * 16], { h, bio } = col_, i = x | z << 4; let chao = b[i | h << 8]; const a = acaso(seed + 2, x0 + x, z0 + z), w = R.n2((x0 + x) / 23, (z0 + z) / 23 + 70);
      if (blocos[chao].k.startsWith('mix')) { const k = blocos[chao].k, d = +k[5], q = d > 2 ? +k[4] : d < 2 ? +k[3] : +k[acaso(seed + 78, x0 + x, z0 + z) < .5 ? 3 : 4]; chao = [B.relva, B.relva_ouro, B.areia, B.relva_neve][q]; }
      // Picos de gelo na Geada.
      if (v2 && bio === 3 && h > MAR + 1 && chao === B.relva_neve && a > .9965 && R.n2((x0 + x) / 55, (z0 + z) / 55) > .15) for (let y = 1, alt = 3 + (a * 1e5 % 7 | 0); y <= alt && h + y < H; y++) if (!b[i | h + y << 8]) b[i | h + y << 8] = B.gelo;
      if (bio === BIOMA.TOXICO && !col_.poca && blocos[chao]?.tipo === 1 && !b[i | h + 1 << 8]) {
        const q = acaso(seed + 530, x0 + x, z0 + z), moita = R.n2((x0 + x) / 13 + 8, (z0 + z) / 13 - 3);
        if (q < .006) b[i | h + 1 << 8] = B.arv_olho; else if (q < .016) b[i | h + 1 << 8] = B.arv_dedos; else if (q < .045 && moita > .2) b[i | h + 1 << 8] = B.arv_ampola;
      }
      if ((h > MAR || bio === BIOMA.SUMIDOURO) && b[i | h + 1 << 8] === 0) {
        let p = 0;
        if (chao === B.relva) p = a < .1 + w * .25 ? B.capim : a > .985 ? B.flor_ambar : a > .975 ? B.arbusto : a > .97 ? B.flor_lilas : 0;
        else if (chao === B.relva_ouro) p = a < .08 ? B.capim : a > .985 ? B.flor_lilas : a > .976 ? B.arbusto : 0;
        else if (chao === B.areia && bio === 2 && a > .991) { const n = 1 + (a * 1e4 % 3 | 0); for (let y = 1; y <= n; y++) if (!b[i | h + y << 8]) b[i | h + y << 8] = B.espinheiro; }
        // Matos novos nascem em manchas, ocupando o lugar do capim; flores e arbustos ficam onde estavam.
        const wx = x0 + x, wz = z0 + z, mancha = R.n2(wx / 9 + 31, wz / 9 - 57), solto = acaso(seed + 6, wx, wz);
        if ((!p || p === B.capim) && !b[i | h + 1 << 8]) {
          let m = 0;
          if (h <= MAR + 2 && (chao === B.relva || chao === B.relva_ouro) && [[3, 0], [-3, 0], [0, 3], [0, -3], [6, 0], [-6, 0], [0, 6], [0, -6]].some(([a, c]) => coluna(wx + a, wz + c).h <= MAR)) { if (solto < .4) m = B.junco; }
          if (!m && mancha > .22 && solto < .5) {
            if (chao === B.areia) m = h <= MAR + 2 ? B.grama_praia : bio === 2 ? B.capim_seco : 0;
            else if (chao === B.relva_neve) m = B.tufo_gelo;
            else if (bio === 1 && (chao === B.relva || chao === B.relva_ouro)) m = B.samambaia;
            else if (bio === 0 && chao === B.relva) m = B.trevo;
          }
          if (m) p = m;
        }
        if (v4) {
          if (bio === BIOMA.SUMIDOURO && !col_.agua && (chao === B.relva || chao === B.rocha_musgo)) p = solto < .12 ? B.samambaia : solto < .2 ? B.capim : solto < .27 ? B.musgo_lume : solto < .3 ? B.flor_abissal : solto < .32 ? B.cogumelo : p;
          else {
            // Canteiros pequenos, uma flor por bioma.
            const flor = chao === B.relva && bio === 1 ? B.brasa_flor : chao === B.relva_ouro ? B.brasa_flor : chao === B.areia && bio === 2 ? B.sol_seco : chao === B.relva_neve && bio === 3 ? B.estrela_gelo : chao === B.limo && bio === BIOMA.TOXICO ? B.flor_fel : 0;
            if (flor && (!p || p === B.capim) && R.n2(wx / 7 - 190, wz / 7 + 44) > .5 && solto < .34) p = flor;
          }
        }
        if (p) b[i | h + 1 << 8] = p;
        else if (!b[i | h + 1 << 8]) {
          // Cogumelo-pão na sombra das árvores da Campina; Amargoso no chão do Bosque rubro.
          const c = acaso(seed + 5, x0 + x, z0 + z); let sombra = false;
          if (bio === 0 && chao === B.relva && c < .07) sombra = lumeiras.some(([X, Z]) => Math.hypot(X - x0 - x, Z - z0 - z) <= 3.2);
          if (sombra) b[i | h + 1 << 8] = B.cogu_pao; else if (bio === 1 && (chao === B.relva || chao === B.relva_ouro) && c < .014) b[i | h + 1 << 8] = B.cogu_amargo;
        }
      }
      // Superfície da água desta coluna: a alga para antes dela (no lago raso do sumidouro, senão furava o espelho).
      const nivel_ = bio === BIOMA.SUMIDOURO ? col_.agua : MAR;
      // Na cascata não nasce planta: onde ela encosta no ar, a parede de água deixaria um buraco.
      const queda = bio === BIOMA.SUMIDOURO && nivel_ - h > 4;
      if (!queda && h < nivel_ - 1 && b[i | h + 1 << 8] === AGUA) {
        const d = nivel_ - h, v = acaso(seed + 41, x0 + x, z0 + z), moita = R.n2((x0 + x) / 17 + 60, (z0 + z) / 17 - 9);
        if (d >= 4 && moita < -.25 && v < .14) b[i | h + 1 << 8] = B.coral;
        else if (v < .03 + Math.max(0, moita) * .32) { const alto = 1 + (acaso(seed + 42, x0 + x, z0 + z) * Math.min(5, d - 1) | 0); for (let y = 1; y <= alto && b[i | h + y << 8] === AGUA; y++) b[i | h + y << 8] = B.alga; }
        else if (v > .86) b[i | h + 1 << 8] = B.capim_mar;
      }
      for (let y = 8; y < Math.min(h - 6, 50); y++) if (!b[i | y << 8] && b[i | y - 1 << 8] === B.rocha) {
        const c = acaso(seed + 3 + y, x0 + x, z0 + z); if (c <= .985 && R.n2((x0 + x) / 7 + y, (z0 + z) / 7 - y) > .32 && acaso(seed + 7 + y, x0 + x, z0 + z) < .4) b[i | y << 8] = B.musgo_lume; if (c > .985) b[i | y << 8] = y < 26 && c > .993 ? B.cristal : y < 22 && c < .987 ? B.cogu_amargo : B.cogumelo;
      }
      for (let y = H - 1; y > topo; y--) if (b[i | y << 8]) { topo = y; break; }
    }
    // Degradê da pedra à vista nas cavernas e no sumidouro. Vem depois dos veios e das minas, então não tira minério de ninguém:
    // só repinta a rocha a até 2 blocos de um vazio. Olhar 2 blocos evita listras na divisa entre chunks.
    {
      const vazio = (x, y, z) => x >= 0 && x < 16 && z >= 0 && z < 16 && !b[x | z << 4 | y << 8];
      for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
        const c = cols[x + z * 16], sumi = c.bio === BIOMA.SUMIDOURO, teto = Math.min(HA - 14, sumi ? Math.max(c.h, c.borda ?? c.h) + 1 : c.h - 3);
        for (let y = 2; y < teto; y++) {
          const i = x | z << 4 | y << 8; if (b[i] !== B.rocha) continue;
          let visto = false; for (let d = 1; d <= 2 && !visto; d++) visto = vazio(x - d, y, z) || vazio(x + d, y, z) || vazio(x, y, z - d) || vazio(x, y, z + d) || vazio(x, y + d, z) || vazio(x, y - d, z);
          if (!visto) continue;
          const X = x0 + x, Z = z0 + z, grao = (acaso(seed + 407 + y, X, Z) - .5) * .14;
          const alto = (sumi ? passo(c.fundo ?? 14, c.borda ?? MAR + 8, y) : passo(8, MAR + 8, y)) + R.n3(X / 19 + 61, y / 13, Z / 19 - 17) * .3 + grao, p = R.n3(X / 9 - 33, y / 8 + 5, Z / 9 + 29) + grao;
          if (R.n3(X / 5 + 71, y / 5, Z / 5 - 53) > .66) b[i] = B.basalto;
          else if (alto < .35) b[i] = p > .24 ? B.pedra : p < -.3 ? B.cascalho : B.rocha;
          else if (alto < .7) b[i] = p > .3 ? B.rocha_musgo : p > .06 ? B.cascalho : p < -.3 ? B.pedra : B.rocha;
          else b[i] = p > .02 ? B.rocha_musgo : p < -.3 ? B.cascalho : B.rocha;
        }
      }
    }
    for (const f of FR) if (f.gerar) topo = Math.max(topo, f.gerar({ b, cx, cz, x0, z0, seed, versao, por, livre: livres.get(f), coluna, cavado, minasPerto, cavernasPerto, estruturasPerto, acaso, sorteio, mistura, ruido: R, B, H, MAR, BIOMA }) || 0);
    return { b, topo: Math.max(topo, copas) };
  }
  function nascer() {
    for (let r = 0; r < 400; r += 6) for (let a = 0; a < 8; a++) {
      const x = Math.round(Math.cos(a * .785) * r), z = Math.round(Math.sin(a * .785) * r), c = coluna(x, z);
      if (c.bio === BIOMA.CAMPINA && c.h > MAR + 2 && c.h < MAR + 22 && !cavado(x, c.h, z) && !cavado(x, c.h - 1, z)) return [x + .5, c.h + 1.01, z + .5];
    }
    return [.5, coluna(0, 0).h + 2, .5];
  }
  const sumidouro = (x, z) => { const s = v4 && perto('sum', x, z); return s && s.t < 1.3 ? s.r : null; };
  const acharSumidouro = (x, z, alcance = 6) => { let m = null; for (let i = -alcance; i <= alcance; i++) for (let j = -alcance; j <= alcance; j++) { const r = v4 && raro('sum', Math.floor(x / TAM.sum) + i, Math.floor(z / TAM.sum) + j); if (r && (!m || Math.hypot(r.x - x, r.z - z) < Math.hypot(m.x - x, m.z - z))) m = r; } return m; };
  // O que se vê de longe. A frente que muda o relevo diz em `relevo` a coluna que vale; sem nenhuma, é a própria coluna.
  const mudam = FR.filter(f => f.relevo).map(f => [f, { seed, versao, livre: livres.get(f), coluna, minasPerto, cavernasPerto, estruturasPerto, acaso, sorteio, mistura, MAR, BIOMA }]);
  const relevo = mudam.length ? (x, z) => mudam.reduce((c, [f, g]) => f.relevo(c, x, z, g) || c, coluna(x, z)) : coluna;
  return { sumidouro, acharSumidouro, arvoresDe, gerar, coluna, relevo, cavado, nascer, minasPerto, estruturasPerto, cavernasPerto };
}
// Baús achados: os das minas (fundos) são de mineiro; os das ruínas (na superfície), de acampamento.
const SAQUE = {
  mina: { chance: .75, ferr: ['pic_pedra', 'pic_pedra', 'pic_cobre', 'pic_cobre', 'pa_cobre', 'mac_cobre', 'elmo_cobre', 'pic_ferro'],
    itens: [['carvao', 4, 12], ['cobre', 2, 6], ['ferro', 1, 4], ['lanterna', 2, 6], ['corda', 3, 8], ['viga', 4, 10], ['lasca', 4, 12], ['pao', 1, 3], ['cobre_bruto', 2, 6], ['ferro_bruto', 1, 5], ['prisma', 1, 1], ['elixir', 1, 1]] },
  ruina: { chance: .5, ferr: ['pic_pedra', 'mac_pedra', 'pa_pedra', 'pic_cobre', 'esp_cobre', 'estilingue', 'vara'],
    itens: [['carvao', 3, 8], ['cobre', 1, 4], ['pao', 1, 3], ['corda', 2, 5], ['lanterna', 1, 4], ['couro', 1, 3], ['semente', 2, 5], ['felpa', 1, 4], ['lasca', 3, 8], ['ferro', 1, 2]] },
};
function saque(seed, x, y, z) {
  const r = sorteio(mistura(seed ^ y * 7919, x, z)), s = Array(24).fill(null), t = SAQUE[y <= 30 ? 'mina' : 'ruina'];
  for (let i = 0, n = 4 + (r() * 4 | 0); i < n; i++) { const [k, a, b] = t.itens[r() * t.itens.length | 0]; s[r() * 24 | 0] = novo(k, a + (r() * (b - a + 1) | 0)); }
  if (r() < t.chance) { const f = novo(t.ferr[r() * t.ferr.length | 0], 1); if (f.d) f.d = Math.ceil(f.d * (.35 + r() * .5)); s[r() * 24 | 0] = f; }
  return s;
}

/* ---------- horizonte ---------- */
// Árvore de longe: tronco de três faces e a copa em poucos triângulos. Mesmo giro e tamanho sorteados da árvore de perto.
function arvoreDistante(sol, bio, x, y, z, X, Z, longe) {
  const esc = .86 + acaso(902, X, Z) * .28, giro = acaso(901, X, Z) * 6.2832;
  const tri = (a, b, c, tex, dentro) => {
    let u = [0, 1, 2].map(e => b[e] - a[e]), v = [0, 1, 2].map(e => c[e] - a[e]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] * ((a[0] + b[0] + c[0]) / 3 - dentro[0]) + n[1] * ((a[1] + b[1] + c[1]) / 3 - dentro[1]) + n[2] * ((a[2] + b[2] + c[2]) / 3 - dentro[2]) < 0) { [b, c] = [c, b]; n = n.map(e => -e); }
    const m = n.map(Math.abs), face = m[1] >= m[0] * .7 && m[1] >= m[2] * .7 ? (n[1] > 0 ? 2 : 3) : m[0] > m[2] ? (n[0] > 0 ? 0 : 1) : (n[2] > 0 ? 4 : 5);
    const luz = face === 2 ? 245 : face === 3 ? 140 : 200;
    [a, b, c, c].forEach((p, i) => sol.v(p[0], p[1], p[2], T[tex], face, i && 16, i > 1 && 16, 255, 0, 0, luz));
  };
  const anel = (alto, r, n, g = 0) => Array.from({ length: n }, (_, k) => [x + Math.cos(giro + g + k / n * 6.2832) * r * esc, y + alto * esc, z + Math.sin(giro + g + k / n * 6.2832) * r * esc]);
  const ponta = alto => [x, y + alto * esc, z];
  // Gomo: um anel com uma ponta em cima e outra embaixo.
  const gomo = (meio, r, cima, baixo, n, tex, g) => { const l = anel(meio, r, n, g), c = ponta(cima), b = ponta(baixo), dentro = ponta(meio); for (let k = 0; k < n; k++) { const q = l[(k + 1) % n]; tri(l[k], q, c, tex, dentro); tri(l[k], q, b, tex, dentro); } };
  const tronco = (alto, r, tex) => { const a = anel(-1, r, 3), b = anel(alto, r * .6, 3), dentro = ponta(alto / 2); for (let k = 0; k < 3; k++) { const l = (k + 1) % 3; tri(a[k], a[l], b[k], tex, dentro); tri(b[k], a[l], b[l], tex, dentro); } };
  if (longe) { const [r, meio, alto, baixo, tex] = [[3, 4.6, 6.3, 1.5, 'av_mar'], [3.2, 6.6, 9.1, 3, 'av_rosa'], [2, 3.8, 5, .5, 'av_oliva'], [2.2, 3.8, 8.4, 1, 'av_gelo']][bio]; return gomo(meio, r, alto, baixo, 4, tex); }
  if (bio === 0) { tronco(3.6, .6, 'av_casca_mar'); gomo(4.6, 3, 6.3, 3.6, 6, 'av_mar'); }
  else if (bio === 1) { tronco(6, .55, 'av_casca_rubra'); gomo(6.9, 3.2, 9.1, 6.1, 6, 'av_rosa'); gomo(5.6, 2.7, 7, 3.6, 5, 'av_rosa2', .5); }
  else if (bio === 3) { tronco(3, .45, 'av_casca_gelo'); gomo(3.4, 2.3, 6.2, 2.4, 5, 'av_gelo2'); gomo(5.6, 1.6, 8.4, 4.9, 5, 'av_gelo', .6); }
  else { gomo(1.4, 1.1, 3.4, -.4, 5, 'av_casca_duna'); gomo(4, 2.1, 5, 3.5, 5, 'av_oliva', .4); }
}
// Colunas de 8 blocos com a cor do terreno, só para ver longe: custa uma malha, sem luz, plantas nem colisão.
const PASSO_H = 8;
function horizonte(g, px, pz, raio, furo) {
  const sol = new Saida(), S = PASSO_H, n = Math.ceil(raio / S), ox = Math.floor(px / S) * S, oz = Math.floor(pz / S) * S, memo = new Map();
  const canto = (i, j) => { const k = (i + 512) * 1024 + j + 512; let c = memo.get(k); if (!c) memo.set(k, c = g.relevo(ox + i * S, oz + j * S)); return c; };
  const celula = (i, j) => {
    const d = Math.hypot((i + .5) * S + ox - px, (j + .5) * S + oz - pz); if (d < furo || d > raio) return null;
    const c = [canto(i, j), canto(i + 1, j), canto(i, j + 1), canto(i + 1, j + 1)];
    const h = Math.round((c[0].h + c[1].h + c[2].h + c[3].h) / 4), bio = c[0].bio, agua = h < MAR && c[0].sumi === undefined;
    const neve = c[0].neve ?? h > MAR + 36; const tex = agua ? T.agua : bio === 6 ? T.limo : bio === 7 ? (c[0].brasa ? T.magma : T[c[0].solo] ?? T.escoria) : bio === 2 || bio === 5 ? T.areia : bio === 3 ? T.neve : bio === 4 ? (neve ? T.neve : T.rocha) : bio === 1 ? T.ouro_topo : T.relva_topo;
    return { y: agua ? MAR + .85 : h + 1, tex, bio, agua };
  };
  const face = (d, x, y0, z, l, y1, tex, a) => {
    const F = FACES[d];
    for (const [cu, cv] of CANTO) {
      const p = [0, 1, 2].map(e => F.o[e] + F.u[e] * cu + F.v[e] * cv);
      sol.v(x + p[0] * l, p[1] ? y1 : y0, z + p[2] * l, tex, d, cu * 64, cv * 64, 255, 0, 0, a);
    }
  };
  const linhas = new Map(), pega = (i, j) => { const k = i + ',' + j; if (!linhas.has(k)) linhas.set(k, celula(i, j)); return linhas.get(k); };
  let topo = MAR;
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    const c = pega(i, j); if (!c) continue;
    const x = ox + i * S, z = oz + j * S; topo = Math.max(topo, c.y + 14);
    face(2, x, c.y - 1, z, S, c.y, c.tex, 235);
    for (const [d, di, dj] of [[0, 1, 0], [1, -1, 0], [4, 0, 1], [5, 0, -1]]) {
      // Na borda de um chunk a parede desce mais: tapa a fresta entre o chunk carregado e o relevo.
      const v = pega(i + di, j + dj), borda = !(((di ? x + (di > 0 ? S : 0) : z + (dj > 0 ? S : 0))) & 15), ate = borda && !c.agua ? Math.min(v ? v.y : c.y, c.y - 8) : v ? v.y : c.y; if (ate < c.y - .5) face(d, x, ate, z, S, c.y, c.agua ? T.agua : c.bio === 4 ? T.rocha : T.terra, 190);
    }
  }
  // Árvores ao longe: as mesmas do terreno, no mesmo lugar, com poucas faces.
  const alcance = Math.ceil(raio / 16), ccx = Math.floor(px / 16), ccz = Math.floor(pz / 16);
  for (let i = ccx - alcance; i <= ccx + alcance; i++) for (let j = ccz - alcance; j <= ccz + alcance; j++) {
    const d = Math.hypot(i * 16 + 8 - px, j * 16 + 8 - pz); if (d < furo - 12 || d > raio - 8) continue;
    for (const [x, z, , bio] of g.arvoresDe(i, j)) {
      const c = pega(Math.floor((x - ox) / S), Math.floor((z - oz) / S)); if (!c || c.agua) continue;
      arvoreDistante(sol, bio, x + .5, c.y - .5, z + .5, x, z, d > Math.max(230, furo + 90));
    }
  }
  return { sol: sol.fim(), topo };
}

/* ---------- mundo em memória: blocos, luz e água ---------- */
const chave = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768);
const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const EMITE = [new Uint8Array(LUZ1.length), LUZ1, LUZ2];
const QM = (1 << 18) - 1, QX = new Int32Array(QM + 1), QY = new Int32Array(QM + 1), QZ = new Int32Array(QM + 1);
class Mundo {
  constructor() { this.c = new Map(); this.ult = null; this.sujos = new Set(); this.qi = 0; this.qf = 0; }
  chunk(cx, cz) { const u = this.ult; if (u && u.cx === cx && u.cz === cz) return u; const c = this.c.get(chave(cx, cz)); if (c) this.ult = c; return c; }
  tirarChunk(c) { this.c.delete(chave(c.cx, c.cz)); if (this.ult === c) this.ult = null; }
  get(x, y, z) { if (y >= H) return 0; if (y < 0) return B.matriz; const c = this.chunk(x >> 4, z >> 4); return c ? c.b[x & 15 | (z & 15) << 4 | y << 8] : B.matriz; }
  luz(x, y, z, k) { if (y >= H) return k ? 0 : 15; if (y < 0) return 0; const c = this.chunk(x >> 4, z >> 4); return c ? c.l[k][x & 15 | (z & 15) << 4 | y << 8] : k ? 0 : 15; }
  por(x, y, z) { QX[this.qf] = x; QY[this.qf] = y; QZ[this.qf] = z; this.qf = this.qf + 1 & QM; }
  marca(x, z) { const lx = x & 15, lz = z & 15, cx = x >> 4, cz = z >> 4; for (let i = lx ? 0 : -1; i <= +(lx === 15); i++) for (let j = lz ? 0 : -1; j <= +(lz === 15); j++) this.sujos.add(chave(cx + i, cz + j)); }
  espalhar(k, marca) {
    while (this.qi !== this.qf) {
      const x = QX[this.qi], y = QY[this.qi], z = QZ[this.qi]; this.qi = this.qi + 1 & QM;
      const c = this.chunk(x >> 4, z >> 4); if (!c) continue;
      const l = c.l[k][x & 15 | (z & 15) << 4 | y << 8]; if (l < 2) continue;
      for (let d = 0; d < 6; d++) {
        const X = x + DIR[d][0], Y = y + DIR[d][1], Z = z + DIR[d][2]; if (Y < 0 || Y >= H) continue;
        const n = this.chunk(X >> 4, Z >> 4); if (!n) continue;
        const i = X & 15 | (Z & 15) << 4 | Y << 8, op = OPAC[n.b[i]]; if (op > 14) continue;
        const v = k === 0 && d === 3 && l === 15 && op === 0 ? 15 : l - Math.max(1, op);
        if (v > n.l[k][i]) { n.l[k][i] = v; if (marca) this.marca(X, Z); this.por(X, Y, Z); }
      }
    }
  }
  // Recebe um chunk recém-gerado e acende a luz dele e a que atravessa as bordas.
  entrar(cx, cz, b, topo) {
    const c = { cx, cz, b, topo, l: [new Uint8Array(b.length), new Uint8Array(b.length), new Uint8Array(b.length)] };
    this.c.set(chave(cx, cz), c); this.ult = c;
    const S = c.l[0], x0 = cx * 16, z0 = cz * 16; S.fill(15, (topo + 1) << 8);
    for (let i = 0; i < 256; i++) { let l = 15; for (let y = topo; y >= 0 && l > 0; y--) { l = Math.max(0, l - OPAC[b[i | y << 8]]); S[i | y << 8] = l; } }
    const viz = [this.chunk(cx + 1, cz), this.chunk(cx - 1, cz), this.chunk(cx, cz + 1), this.chunk(cx, cz - 1)];
    for (let k = 0; k < 3; k++) {
      const L = c.l[k], E = EMITE[k]; let lim = topo + 1;
      if (k) { for (let i = 0; i < b.length; i++) if (E[b[i]]) { L[i] = E[b[i]]; this.por(x0 + (i & 15), i >> 8, z0 + (i >> 4 & 15)); } }
      else for (let y = 0; y <= topo; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
        const i = x | z << 4 | y << 8, l = L[i] - 1; if (l < 1) continue;
        if ((x < 15 && L[i + 1] < l) || (x && L[i - 1] < l) || (z < 15 && L[i + 16] < l) || (z && L[i - 16] < l) || (y && L[i - 256] < l)) this.por(x0 + x, y, z0 + z);
      }
      viz.forEach((v, d) => {
        if (!v) return; const ate = Math.min(H - 1, Math.max(lim, v.topo + 1) + (k ? 15 : 0)); // luz de bloco passa da altura do terreno
        for (let y = 0; y <= ate; y++) for (let t = 0; t < 16; t++) {
          const a = d < 2 ? (d ? 0 : 15) | t << 4 : t | (d === 2 ? 15 : 0) << 4, e = d < 2 ? (d ? 15 : 0) | t << 4 : t | (d === 2 ? 0 : 15) << 4;
          const la = L[a | y << 8], le = v.l[k][e | y << 8];
          if (la > le + 1) this.por(x0 + (a & 15), y, z0 + (a >> 4)); else if (le > la + 1) this.por(v.cx * 16 + (e & 15), y, v.cz * 16 + (e >> 4));
        }
      });
      this.espalhar(k, false);
    }
    return c;
  }
  mudar(x, y, z, id) {
    if (y < 1 || y >= H - 1) return false;
    const c = this.chunk(x >> 4, z >> 4); if (!c) return false;
    const i0 = x & 15 | (z & 15) << 4 | y << 8; if (c.b[i0] === id) return false;
    const era = c.b[i0]; c.b[i0] = id; if (id && y > c.topo) c.topo = y; this.marca(x, z);
    for (let k = 0; k < 3; k++) {
      const E = EMITE[k]; if (k && !c.l[k][i0] && !E[id] && OPAC[era] === OPAC[id]) continue;
      const fila = [x, y, z, c.l[k][i0]], volta = []; c.l[k][i0] = 0;
      if (E[id]) volta.push(x, y, z, E[id]);
      for (let q = 0; q < fila.length; q += 4) {
        const l = fila[q + 3];
        for (let d = 0; d < 6; d++) {
          const X = fila[q] + DIR[d][0], Y = fila[q + 1] + DIR[d][1], Z = fila[q + 2] + DIR[d][2]; if (Y < 0 || Y >= H) continue;
          const n = this.chunk(X >> 4, Z >> 4); if (!n) continue;
          const i = X & 15 | (Z & 15) << 4 | Y << 8, v = n.l[k][i]; if (!v) continue;
          if (v < l || (k === 0 && d === 3 && l === 15 && v === 15)) {
            n.l[k][i] = 0; this.marca(X, Z); fila.push(X, Y, Z, v); const e = E[n.b[i]]; if (e) volta.push(X, Y, Z, e);
          } else this.por(X, Y, Z);
        }
      }
      for (let q = 0; q < volta.length; q += 4) { const X = volta[q], Z = volta[q + 2], n = this.chunk(X >> 4, Z >> 4), i = X & 15 | (Z & 15) << 4 | volta[q + 1] << 8; if (n.l[k][i] < volta[q + 3]) n.l[k][i] = volta[q + 3]; this.por(X, volta[q + 1], Z); }
      this.espalhar(k, true);
    }
    return true;
  }
  // Água: devolve o bloco que a célula deve ter agora, ou -1 se nada muda.
  fluir(x, y, z) {
    const id = this.get(x, y, z);
    if (id === AGUA || LAVA[id] || blocos[id].submersa || (id && TIPOS[id] !== 3 && TIPOS[id] !== 2)) return -1;
    let q = NIVEL[this.get(x, y + 1, z)] ? 7 : 0, fontes = 0;
    if (!q) for (const d of [0, 1, 4, 5]) {
      const X = x + DIR[d][0], Z = z + DIR[d][2], v = this.get(X, y, Z), n = NIVEL[v]; if (n < 2) continue;
      const baixo = this.get(X, y - 1, Z); if (n === 8) fontes++;
      if (n === 8 || SOLIDO[baixo]) q = Math.max(q, n - 1);
    }
    if (fontes > 1 && (SOLIDO[this.get(x, y - 1, z)] || this.get(x, y - 1, z) === AGUA)) q = 8;
    const alvo = q ? AGUA + 8 - q : 0;
    return alvo === id || (!q && TIPOS[id] === 2) ? -1 : alvo;
  }
  // A lava anda menos que a água e nunca vira fonte.
  fluirLava(x, y, z) {
    const id = this.get(x, y, z);
    if (id === B.magma || NIVEL[id] || (id && !LAVA[id] && TIPOS[id] !== 2)) return -1;
    let q = LAVA[this.get(x, y + 1, z)] ? 6 : 0;
    if (!q) for (const d of [0, 1, 4, 5]) {
      const X = x + DIR[d][0], Z = z + DIR[d][2], n = LAVA[this.get(X, y, Z)]; if (n < 3) continue;
      if (n === 8 || SOLIDO[this.get(X, y - 1, Z)]) q = Math.max(q, n - 2);
    }
    const alvo = q ? B.magma1 + 7 - q : 0;
    return alvo === id || (!q && !LAVA[id]) ? -1 : alvo;
  }
  // Cópia de 18x98x18 (o chunk e uma borda de 1) para montar a malha fora daqui.
  recorte(c) {
    const maxY = Math.min(H - 1, c.topo + 1), n = 324 * (maxY + 3), p = { cx: c.cx, cz: c.cz, maxY, b: new Celulas(n), l: [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)] };
    p.b.fill(B.matriz, 0, 324); p.l[0].fill(15, 324 * (maxY + 2));
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const v = this.chunk(c.cx + i, c.cz + j), xa = i < 0 ? 15 : 0, xb = i > 0 ? 1 : 16, za = j < 0 ? 15 : 0, zb = j > 0 ? 1 : 16;
      for (const [de, para] of [[v.b, p.b], [v.l[0], p.l[0]], [v.l[1], p.l[1]], [v.l[2], p.l[2]]])
        for (let y = 0, ate = Math.min(H - 1, maxY + 1); y <= ate; y++) for (let z = za; z < zb; z++) {
          const a = z << 4 | y << 8, q = i * 16 + 1 + (z + j * 16 + 1) * 18 + (y + 1) * 324;
          for (let x = xa; x < xb; x++) para[q + x] = de[a + x];
        }
    }
    return p;
  }
}

/* ---------- trocas de bloco no mundo salvo ---------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
// `ed` leva 3 bytes por troca, dois do lugar e um do bloco, desde a primeira versão. Bloco acima de 255 vai em `edAlto`, com 4 bytes: sem nenhum, o campo não existe e o mundo sai idêntico ao de sempre.
// Todo chunk mexido aparece em `ed`, mesmo vazio: é por ali que se sabe onde alguém construiu.
function guardarEd(ed) {
  const s = { ed: {} }; for (const [k, m] of ed) {
    const baixo = [], alto = []; for (const [p, id] of m) id < 256 ? baixo.push(p & 255, p >> 8, id) : alto.push(p & 255, p >> 8, id & 255, id >> 8);
    s.ed[k] = b64(Uint8Array.from(baixo)); if (alto.length) (s.edAlto ??= {})[k] = b64(Uint8Array.from(alto));
  } return s;
}
function abrirEd(s) {
  const ed = new Map(); for (const [campo, passo] of [['ed', 3], ['edAlto', 4]]) for (const k in s[campo]) {
    const t = atob(s[campo][k]), c = i => t.charCodeAt(i), m = ed.get(+k) || new Map(); ed.set(+k, m); for (let i = 0; i < t.length; i += passo) m.set(c(i) | c(i + 1) << 8, passo > 3 ? c(i + 2) | c(i + 3) << 8 : c(i + 2));
  } return ed;
}

/* ---------- malha ---------- */
// Cada face: canto de origem, eixo u, eixo v (u × v = normal) e normal.
const FACES = [
  { o: [1, 0, 1], u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0] }, { o: [0, 0, 0], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0] },
  { o: [0, 1, 1], u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0] }, { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] },
  { o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, { o: [1, 0, 0], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, -1] }];
const passoDe = a => a[0] + a[2] * 18 + a[1] * 324;
for (const f of FACES) { f.pn = passoDe(f.n); f.pu = passoDe(f.u); f.pv = passoDe(f.v); f.eu = f.u.findIndex(Boolean); f.ev = f.v.findIndex(Boolean); }
const CANTO = [[0, 0], [1, 0], [1, 1], [0, 1]];
class Saida {
  constructor() { this.cap = 2048; this.n = 0; this.p = new Float32Array(this.cap * 3); this.d = new Uint8Array(this.cap * 4); this.l = new Uint8Array(this.cap * 4); }
  v(x, y, z, tex, nf, u, v, s, q, f, ao) {
    if (this.n === this.cap) { this.cap *= 2; for (const k of ['p', 'd', 'l']) { const a = new this[k].constructor(this[k].length * 2); a.set(this[k]); this[k] = a; } }
    const i = this.n * 3, j = this.n * 4; this.n++;
    this.p[i] = x; this.p[i + 1] = y; this.p[i + 2] = z; const d = this.d, l = this.l;
    d[j] = tex; d[j + 1] = nf; d[j + 2] = u; d[j + 3] = v; l[j] = s; l[j + 1] = q; l[j + 2] = f; l[j + 3] = ao;
  }
  fim() { return this.n ? { n: this.n, p: this.p.slice(0, this.n * 3), d: this.d.slice(0, this.n * 4), l: this.l.slice(0, this.n * 4) } : null; }
}
// Árvore inteira desenhada a partir do bloco da base, em triângulos (o material das plantas mostra os dois lados).
function desenharArvore(pla, tipo, x, y, z, X, Z, s, q, f, leve = false) {
  const sorte = k => acaso(k, X, Z);
  const gira = sorte(901) * 6.2832, esc = .86 + sorte(902) * .28, cg = Math.cos(gira), sg = Math.sin(gira);
  const solida = /^(trilho|vagonete|cristal_|teto_)/.test(tipo), balanca = !solida; // cristal, trilho e vagonete ficam parados
  const P = p => [x + .5 + (p[0] * cg - p[2] * sg) * esc, y + p[1] * esc, z + .5 + (p[0] * sg + p[2] * cg) * esc];
  // centro: ponto de dentro da peça, para saber para que lado a face olha (e sombrear).
  const tri = (a, b, c, tex, centro, uv = [0, 0, 16, 0, 8, 16]) => {
    const A = P(a), B_ = P(b), C = P(c), O = P(centro);
    const u = [B_[0] - A[0], B_[1] - A[1], B_[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const m = Math.hypot(nx, ny, nz) || 1;
    if (nx * ((A[0] + B_[0] + C[0]) / 3 - O[0]) + ny * ((A[1] + B_[1] + C[1]) / 3 - O[1]) + nz * ((A[2] + B_[2] + C[2]) / 3 - O[2]) < 0) nx = -nx, ny = -ny, nz = -nz;
    const luz = solida ? 235 : Math.max(95, Math.min(255, 185 + 75 * (nx * .45 + ny * .8 + nz * .35) / m)) | 0, t = T[tex];
    // nf leva o quanto o ponto balança (vB 8 a 23), pela altura acima da base: o pé fica preso e a copa é o que mais se move.
    const V = (p, tu, tv) => pla.v(p[0], p[1], p[2], t, solida ? 6 | 3 << 3 : balanca ? 6 | 8 + Math.round(Math.max(0, Math.min(1, ((p[1] - y) / esc - 1) / 7)) * 15) << 3 : 6, tu, tv, s, q, f, luz);
    V(A, uv[0], uv[1]); V(B_, uv[2], uv[3]); V(C, uv[4], uv[5]); V(C, uv[4], uv[5]);
  };
  const anel = (c, r, n, giro) => Array.from({ length: n }, (_, k) => [c[0] + Math.cos(k / n * 6.2832 + giro) * r, c[1], c[2] + Math.sin(k / n * 6.2832 + giro) * r]);
  // Tubo facetado ao longo de pontos, com raio em cada um: tronco, galhos, raízes, cordões.
  const tubo = (pts, raios, tex, n = 6, inteiro = false) => {
    if (leve) { if (raios[0] < .05) return; n = 3; }
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = anel(pts[i], raios[i], n, i * .25), b = anel(pts[i + 1], raios[i + 1], n, (i + 1) * .25), meio = pts[i].map((v, j) => (v + pts[i + 1][j]) / 2);
      for (let k = 0; k < n; k++) { const l = (k + 1) % n; tri(a[k], a[l], b[k], tex, meio, inteiro ? [0, 0, 16, 0, 0, 16] : undefined); tri(b[k], a[l], b[l], tex, meio, inteiro ? [0, 16, 16, 0, 16, 16] : undefined); }
    }
  };
  // Bola de 80 faces levemente irregular: tufos de folhagem, frutos, vagens.
  const FI = 1.618, VS = [[-1, FI, 0], [1, FI, 0], [-1, -FI, 0], [1, -FI, 0], [0, -1, FI], [0, 1, FI], [0, -1, -FI], [0, 1, -FI], [FI, 0, -1], [FI, 0, 1], [-FI, 0, -1], [-FI, 0, 1]];
  const FS = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const bola = (c, rx, ry, rz, tex, semente, fino = true) => {
    if (leve) { if (rx < .3) return; fino = false; }
    const un = v => { const m = Math.hypot(...v); return v.map(e => e / m); };
    const ponto = v => { const d = un(v), j = fino ? .86 + acaso(semente, Math.round(d[0] * 40), Math.round(d[1] * 40) * 97 + Math.round(d[2] * 40)) * .3 : 1; return [c[0] + d[0] * rx * j, c[1] + d[1] * ry * j, c[2] + d[2] * rz * j]; };
    for (const f of FS) {
      const [a, b, d] = f.map(i => un(VS[i])), meio = (p, r) => un([p[0] + r[0], p[1] + r[1], p[2] + r[2]]);
      const lista = fino ? [[a, meio(a, b), meio(d, a)], [b, meio(b, d), meio(a, b)], [d, meio(d, a), meio(b, d)], [meio(a, b), meio(b, d), meio(d, a)]] : [[a, b, d]];
      for (const t of lista) tri(ponto(t[0]), ponto(t[1]), ponto(t[2]), tex, c);
    }
  };
  const raizes = (tex, r) => { for (let k = 0; k < 5; k++) { const a = k * 1.2566 + .4; tubo([[0, .9, 0], [Math.cos(a) * r, .05, Math.sin(a) * r]], [.26, .06], tex, 5); } };

  if (tipo.startsWith('cristal_') || tipo.startsWith('teto_')) {
    // Feixe de prismas de seis lados com ponta; no teto, o mesmo feixe de cabeça para baixo.
    const teto = tipo[0] === 't', tex = { c: 'cx_ciano', v: 'cx_violeta', a: 'cx_ambar' }[tipo.at(-1)], V = p => [p[0], teto ? 1 - p[1] : p[1], p[2]];
    for (let k = 0; k < (leve ? 2 : 6); k++) {
      const a = k * 1.25 + sorte(k + 3) * 2, incl = k ? .35 + sorte(k + 11) * .5 : .08, alto = k ? 1 + sorte(k + 19) * 1.7 : 3 + sorte(5) * 2.2, r = k ? .16 + sorte(k + 27) * .14 : .42, dx = Math.cos(a) * incl, dz = Math.sin(a) * incl, o = k ? .28 : 0;
      const de = [Math.cos(a) * o, 0, Math.sin(a) * o], meio = [de[0] + dx * alto * .75, alto * .78, de[2] + dz * alto * .75], ponta = [de[0] + dx * alto, alto, de[2] + dz * alto];
      tubo([V(de), V(meio), V(ponta)], [r * .8, r, .02], k % 2 ? tex + '2' : tex, 6, true);
    }
  } else if (tipo.startsWith('trilho') || tipo.startsWith('vagonete')) {
    // Peças retas não giram nem crescem com o sorteio: desfaz o giro e a escala. l corre ao longo do trilho, t atravessa.
    const carro = tipo[0] === 'v', eixo = /_[xz]$/.test(tipo) ? tipo.at(-1) : carro && sorte(905) < .5 ? 'z' : 'x';
    const F = (l, h, t) => { const X_ = eixo === 'x' ? l : t, Z_ = eixo === 'x' ? t : l; return [(X_ * cg + Z_ * sg) / esc, h / esc, (-X_ * sg + Z_ * cg) / esc]; };
    const quad = (a, b_, c, d, tex, centro) => { tri(a, b_, c, tex, centro, [0, 0, 16, 0, 16, 16]); tri(a, c, d, tex, centro, [0, 0, 16, 16, 0, 16]); };
    // sólido entre duas seções de quatro cantos (cada uma num ponto do comprimento)
    const bloco_ = (l0, l1, s0, s1, tex) => {
      const A = s0.map(([t, h]) => F(l0, h, t)), Bq = s1.map(([t, h]) => F(l1, h, t)), meio = [0, 1, 2].map(j => (A.reduce((v, p) => v + p[j], 0) + Bq.reduce((v, p) => v + p[j], 0)) / 8);
      for (let k = 0; k < 4; k++) { const n_ = (k + 1) % 4; quad(A[k], Bq[k], Bq[n_], A[n_], tex, meio); } // o comprimento leva o u: os veios correm ao longo da peça
      quad(A[0], A[1], A[2], A[3], tex, meio); quad(Bq[0], Bq[1], Bq[2], Bq[3], tex, meio);
    };
    const ret = (t0, t1, h0, h1) => [[t0, h0], [t1, h0], [t1, h1], [t0, h1]];
    const caixa_ = (l0, l1, t0, t1, h0, h1, tex) => bloco_(l0, l1, ret(t0, t1, h0, h1), ret(t0, t1, h0, h1), tex);
    if (tipo !== 'vagonete') {
      // Trilho de mina: dormentes de tábua, dois trilhos de ferro e os pregos que os prendem.
      for (const l of [-.34, 0, .34]) { bloco_(l - .09, l + .09, ret(-.43, .43, 0, .07), ret(-.43, .43, 0, .07), 'mina_madeira'); for (const t of [-.27, .27]) { caixa_(l - .1, l + .1, t - .085, t + .085, .068, .082, 'mina_ferro'); for (const o of [-.062, .062]) caixa_(l - .022, l + .022, t + o - .016, t + o + .016, .082, .104, 'mina_cobre'); } }
      for (const t of [-.27, .27]) { caixa_(-.5, .5, t - .022, t + .022, .07, .125, 'mina_ferro'); caixa_(-.5, .5, t - .048, t + .048, .125, .17, 'mina_ferro'); }
    }
    if (carro) {
      // Vagonete de mina: caçamba aberta de tábuas, cintas e aro de ferro, rodas de ferro e minério dentro.
      for (const [h0, h1] of [[.3, .46], [.465, .625], [.63, .78]]) { const meia = h => .24 + (h - .3) / .48 * .16;
        for (const s_ of [-1, 1]) { const tab = [[s_ * (meia(h0) - .04), h0], [s_ * meia(h0), h0], [s_ * meia(h1), h1], [s_ * (meia(h1) - .04), h1]]; bloco_(-.38, .38, tab, tab, 'mina_madeira'); }
        for (const [a0, a1] of [[-.4, -.36], [.36, .4]]) { const tampa = [[-meia(h0), h0], [meia(h0), h0], [meia(h1), h1], [-meia(h1), h1]]; bloco_(a0, a1, tampa, tampa, 'mina_madeira'); } }
      caixa_(-.38, .38, -.22, .22, .28, .33, 'mina_madeira');
      caixa_(-.34, .34, -.17, .17, .22, .28, 'mina_ferro');
      for (const l of [-.33, .33]) for (const s_ of [-1, 1]) { const cinta = [[s_ * .238, .29], [s_ * .258, .29], [s_ * .418, .78], [s_ * .398, .78]]; bloco_(l - .035, l + .035, cinta, cinta, 'mina_ferro'); }
      for (const s_ of [-1, 1]) caixa_(-.42, .42, Math.min(s_ * .36, s_ * .43), Math.max(s_ * .36, s_ * .43), .77, .83, 'mina_ferro');
      for (const l of [-.39, .39]) caixa_(l - .035, l + .035, -.43, .43, .77, .83, 'mina_ferro');
      // rebites de cobre nas cintas
      for (const l of [-.33, .33]) for (const s_ of [-1, 1]) for (const h of [.38, .54, .7]) { const t = s_ * (.248 + (h - .29) / .49 * .16); caixa_(l - .018, l + .018, t - .016, t + .016, h - .018, h + .018, 'mina_cobre'); }
      for (const l of [-.39, .39]) for (const t of [-.395, .395]) caixa_(l - .022, l + .022, t - .022, t + .022, .825, .852, 'mina_cobre');
      for (const l of [-.26, .26]) caixa_(l - .025, l + .025, -.33, .33, .265, .305, 'mina_ferro'); // eixos
      for (const l of [-.26, .26]) for (const t of [-.3, .3]) {
        const roda = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [l + Math.cos(k * .7854) * .125, .29 + Math.sin(k * .7854) * .125]), f = t + Math.sign(t) * .045;
        for (let k = 0; k < 8; k++) { const [l0, h0] = roda[k], [l1, h1] = roda[(k + 1) % 8]; quad(F(l0, h0, t - .04), F(l1, h1, t - .04), F(l1, h1, t + .04), F(l0, h0, t + .04), 'mina_ferro', F(l, .29, t)); tri(F(l0, h0, f), F(l1, h1, f), F(l, .29, f), 'mina_ferro', F(l, .29, t)); }
        caixa_(l - .03, l + .03, f - .014, f + .014, .26, .32, 'mina_cobre');
      }
      // Montinho de minério: pedras escuras de carvite e, às vezes, um cristal.
      for (let k = 0; k < 12; k++) {
        const l = (sorte(k) - .5) * .56, t = (sorte(k + 12) - .5) * .44, r = .08 + sorte(k + 20) * .07, alto = .68 + sorte(k + 4) * .2;
        const base = [F(l - r, .5, t), F(l, .5, t + r), F(l + r, .5, t), F(l, .5, t - r)], ponta = F(l + (sorte(k + 30) - .5) * .1, alto, t), meio = F(l, .56, t);
        const tex_ = k === 4 ? 'cx_ambar' : k === 9 ? 'cx_ciano' : 'pl_ferro';
        for (let j = 0; j < 4; j++) tri(base[j], base[(j + 1) % 4], ponta, tex_, meio);
      }
    }
  } else if (tipo === 'olho') {
    // Cabeça redonda com um furo escuro, sobre tentáculos que se enrolam.
    bola([0, .25, 0], .42, .32, .42, 'av_casca_duna', 41, false);
    tubo([[0, .2, 0], [.04, .9, 0], [.08, 1.45, 0]], [.2, .15, .2], 'tox_amarelo', 7);
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + sorte(k), c = Math.cos(a), s_ = Math.sin(a); tubo([[.05, 1.15, 0], [c * .65, 1.3, s_ * .65], [c * 1.05, .9, s_ * 1.05], [c * 1.0, .55, s_ * 1.0], [c * .78, .66, s_ * .78]], [.11, .09, .07, .045, .02], 'tox_amarelo', 5); }
    bola([.1, 2.15, 0], .86, .8, .86, 'tox_pele', 43); bola([.1, 2.45, 0], .72, .55, .72, 'tox_pele2', 47);
    bola([.1, 2.55, .62], .3, .3, .16, 'tox_furo', 1, false); tubo([[.1, 2.55, .68], [.1, 2.55, .83]], [.34, .3], 'tox_pele2', 9); bola([.1, 2.55, .74], .22, .22, .07, 'tox_furo', 1, false);
  } else if (tipo === 'dedos') {
    for (let k = 0; k < 5; k++) { const a = k * 1.256 + sorte(k), r = k ? .34 : 0, alto = k ? .7 + sorte(k + 7) * .6 : 1.6, c = Math.cos(a) * r, s_ = Math.sin(a) * r;
      tubo([[c * .4, 0, s_ * .4], [c, alto * .5, s_], [c * 1.5, alto, s_ * 1.5]], [.13, .12, .15], 'tox_dedo', 6); bola([c * 1.5, alto, s_ * 1.5], .17, .2, .17, 'tox_dedo', 3, false); }
  } else if (tipo === 'ampola') {
    bola([0, .3, 0], .85, .55, .85, 'rocha_toxica', 51, false);
    for (let k = 0; k < 7; k++) { const a = k * .898 + sorte(k), r = .25 + (k % 3) * .22, alto = 1 + sorte(k + 9) * 1.5, c = Math.cos(a) * r, s_ = Math.sin(a) * r;
      tubo([[c * .5, .5, s_ * .5], [c * 1.2, alto * .6 + .3, s_ * 1.2], [c * 1.05, alto + .3, s_ * 1.05]], [.09, .07, .06], 'tox_haste', 5); bola([c * 1.05, alto + .48, s_ * 1.05], .19, .23, .19, 'tox_ampola', 5, false); }
  } else
  if (tipo === 'lumeira') {
    // Tronco torcido que se abre em três galhos, copas achatadas e vagens de Lume penduradas.
    const forq = [-.25, 3.9, .1];
    raizes('av_casca_mar', 1.25); tubo([[0, 0, 0], [.3, 1.5, .1], [.12, 2.7, -.1], forq], [.6, .44, .38, .34], 'av_casca_mar', 7);
    for (const [c, r, meio] of [[[-2.3, 6.1, .2], 1.95, [-1.5, 4.9, .1]], [[2.1, 6.9, -.5], 1.7, [.9, 5.2, -.3]], [[.1, 8.5, .7], 2.1, [-.5, 6.2, .5]]]) {
      tubo([forq, meio, c], [.3, .2, .12], 'av_casca_mar');
      bola(c, r, r * .55, r, 'av_mar', 11); bola([c[0], c[1] - r * .25, c[2]], r * 1.12, r * .28, r * 1.12, 'av_mar2', 13); bola([c[0] + .3, c[1] + r * .42, c[2] - .2], r * .58, r * .34, r * .58, 'av_mar', 17);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + r, px = c[0] + Math.cos(a) * r * .72, pz = c[2] + Math.sin(a) * r * .72, comp = .9 + k * .35, py = c[1] - r * .35;
        tubo([[px, py, pz], [px, py - comp, pz]], [.025, .025], 'av_casca_mar', 4); bola([px, py - comp - .16, pz], .15, .22, .15, 'av_lume', 1, false); }
    }
  } else if (tipo === 'lume') {
    // Cogumelo gigante: talo bojudo e curvo, chapéu facetado com lamelas acesas por baixo e fios de luz na borda.
    const porte = sorte(910) < .4 ? .68 : 1, lados = leve ? 7 : 14;
    const chapeu = (c, r, h, giro) => {
      const borda = (k, f, dy) => { const g = k / lados * 6.2832 + giro, onda = k % 2 ? .93 : 1; return [c[0] + Math.cos(g) * r * f * onda, c[1] + dy - (f === 1 && !(k % 2) ? h * .12 : 0), c[2] + Math.sin(g) * r * f * onda]; };
      const perfil = [[1, 0], [.95, h * .34], [.72, h * .74], [.4, h * .96], [.04, h * 1.04]];
      for (let k = 0; k < lados; k++) {
        for (let i = 0; i + 1 < perfil.length; i++) { const [f0, y0] = perfil[i], [f1, y1] = perfil[i + 1], a0 = borda(k, f0, y0), a1 = borda(k + 1, f0, y0), b0 = borda(k, f1, y1), b1 = borda(k + 1, f1, y1); tri(a0, a1, b0, 'chapeu_lume', [c[0], c[1] - h, c[2]]); tri(b0, a1, b1, 'chapeu_lume', [c[0], c[1] - h, c[2]]); }
        tri(borda(k, 1, 0), borda(k + 1, 1, 0), [c[0], c[1] + h * .36, c[2]], k % 2 ? 'av_lume' : 'talo_cogu', [c[0], c[1] + h * 2, c[2]]);
      }
      if (!leve) for (let k = 0; k < 7; k++) { const g = k * 2.4 + giro, f = .3 + (k % 3) * .22, y = h * (f < .5 ? .97 : f < .65 ? .86 : .66); bola([c[0] + Math.cos(g) * r * f, c[1] + y, c[2] + Math.sin(g) * r * f], r * .09, r * .05, r * .09, 'av_lume', 1, false); }
    };
    const q = v => v.map(e => e * porte), topo = q([.45, 6.1, .1]);
    bola(q([0, .45, 0]), .72 * porte, .6 * porte, .72 * porte, 'talo_cogu', 61);
    tubo([[0, 0, 0], q([-.3, 1.9, 0]), q([-.05, 4, .1]), topo], [.55, .36, .27, .24].map(e => e * porte), 'talo_cogu', 7);
    tubo([q([-.1, 3.6, .08]), q([-.02, 4.1, .1])], [.55, .2].map(e => e * porte), 'av_lume', 7);
    chapeu(topo, 2.9 * porte, 1.55 * porte, sorte(911) * 6);
    for (let k = 0; k < 2; k++) {
      const g = k * 2.9 + 1, p = q([Math.cos(g) * (1.3 + k * .3), 2.6 - k * .9, Math.sin(g) * (1.3 + k * .3)]);
      tubo([q([0, .4, 0]), [p[0] * .8, p[1] * .55, p[2] * .8], p], [.24, .15, .12].map(e => e * porte), 'talo_cogu', 6); chapeu(p, (1.1 - k * .25) * porte, (.7 - k * .12) * porte, k * 2);
    }
    for (let k = 0; k < 7; k++) {
      const g = k * .898 + sorte(k + 30), px = topo[0] + Math.cos(g) * 2.45 * porte, pz = topo[2] + Math.sin(g) * 2.45 * porte, comp = (.7 + sorte(k + 50) * 1.5) * porte;
      tubo([[px, topo[1], pz], [px, topo[1] - comp, pz]], [.02, .02], 'talo_cogu', 4); bola([px, topo[1] - comp - .12, pz], .11, .17, .11, 'av_lume', 1, false);
    }
  } else if (tipo === 'chorao') {
    // Cúpula larga com véus de folhas caindo pela borda.
    const topo = [.35, 6.3, 0];
    raizes('av_casca_rubra', 1.4); tubo([[0, 0, 0], [-.35, 2, 0], [-.15, 4.2, .1], topo], [.62, .4, .3, .22], 'av_casca_rubra', 7);
    for (const a of [0, 2.1, 4.2]) tubo([[-.15, 4.2, .1], [Math.cos(a) * 1.8, 6.1, Math.sin(a) * 1.8]], [.18, .08], 'av_casca_rubra', 5);
    bola([.35, 6.8, 0], 3.1, 1.25, 3.1, 'av_rosa2', 21); bola([.35, 7.5, 0], 2.3, 1.15, 2.3, 'av_rosa', 23); bola([.1, 8.35, .2], 1.2, .75, 1.2, 'av_rosa', 27);
    for (let k = 0; k < 18; k++) {
      const a = k * .349 + sorte(k) * .2, r = 2.55 + (k % 3) * .22, comp = 1.6 + sorte(k + 40) * 2.2, cx = .35 + Math.cos(a) * r, cz = Math.sin(a) * r, tx = -Math.sin(a) * .26, tz = Math.cos(a) * .26;
      const y0 = 6.6, y1 = y0 - comp * .55, y2 = y0 - comp, fx = .35 + Math.cos(a) * (r + .28), fz = Math.sin(a) * (r + .28), tex = k % 2 ? 'av_rosa' : 'av_rosa2', dentro = [.35, y1, 0];
      tri([cx - tx, y0, cz - tz], [cx + tx, y0, cz + tz], [fx + tx * .7, y1, fz + tz * .7], tex, dentro); tri([cx - tx, y0, cz - tz], [fx + tx * .7, y1, fz + tz * .7], [fx - tx * .7, y1, fz - tz * .7], tex, dentro); tri([fx - tx * .7, y1, fz - tz * .7], [fx + tx * .7, y1, fz + tz * .7], [fx, y2, fz], tex, dentro);
      if (k % 4 === 0) bola([fx, y2 - .1, fz], .13, .18, .13, 'av_lume', 1, false);
    }
  } else if (tipo === 'cristalino') {
    // Pinheiro de gelo: saias em estrela e uma agulha de cristal no alto.
    raizes('av_casca_gelo', 1); tubo([[0, 0, 0], [.05, 2.5, 0], [0, 7.5, 0]], [.5, .3, .1], 'av_casca_gelo', 6);
    [[1.6, 2.6], [2.9, 2.2], [4.1, 1.8], [5.2, 1.45], [6.2, 1.1], [7.05, .8]].forEach(([h, r], i) => {
      const fora = anel([0, h - .25, 0], r, 12, i * .5).map((p, k) => k % 2 ? [p[0] * .5, h + .2, p[2] * .5] : p), alto = [0, h + 1.35, 0], baixo = [0, h + .35, 0];
      for (let k = 0; k < 12; k++) { const a = fora[k], b = fora[(k + 1) % 12]; tri(a, b, alto, i % 2 ? 'av_gelo' : 'av_gelo2', [0, h, 0]); tri(a, b, baixo, 'av_gelo2', [0, h + 1, 0]); }
    });
    const agulha = (base, ponta, r) => { const meio = base.map((v, j) => v + (ponta[j] - v) * .3); tubo([base, meio, ponta], [r * .4, r, .01], 'av_lume', 5); };
    agulha([0, 7.9, 0], [0, 10.2, 0], .3); for (let k = 0; k < 3; k++) { const a = k * 2.1; agulha([Math.cos(a) * .9, 0, Math.sin(a) * .9], [Math.cos(a) * 1.55, .9 + k * .2, Math.sin(a) * 1.55], .17); }
  } else {
    // Bulbeira das Dunas: tronco que guarda água, palmas arqueadas e frutos.
    tubo([[0, 0, 0], [0, .7, 0], [.05, 1.9, 0], [.2, 3.1, .05], [.25, 4.4, .1]], [.7, 1.05, .78, .34, .26], 'av_casca_duna', 9);
    const c = [.25, 4.4, .1];
    for (let k = 0; k < 9; k++) {
      const a = k * .698 + sorte(k) * .25, sobe = k % 2 ? 1.25 : .7, r = k % 2 ? 2.2 : 2.9, dx = Math.cos(a), dz = Math.sin(a), lx = -dz, lz = dx;
      const em = (d, h, larg) => [[c[0] + dx * d + lx * larg, c[1] + h, c[2] + dz * d + lz * larg], [c[0] + dx * d - lx * larg, c[1] + h, c[2] + dz * d - lz * larg]];
      const passos = [em(.15, 0, .14), em(r * .4, sobe, .42), em(r * .75, sobe * .8, .36), em(r, sobe * .05, .03)];
      for (let i = 0; i < 3; i++) { const [a0, a1] = passos[i], [b0, b1] = passos[i + 1], d = [c[0], c[1] - 3, c[2]]; tri(a0, a1, b1, 'av_oliva', d); tri(a0, b1, b0, 'av_oliva', d); }
    }
    for (let k = 0; k < 5; k++) { const a = k * 1.256; bola([c[0] + Math.cos(a) * .42, 4.05 - (k % 2) * .22, c[2] + Math.sin(a) * .42], .24, .29, .24, 'av_fruto', 3, false); }
  }
}
// Capim em três alturas, sem gastar número de bloco: a posição decide. O alto nasce em touceiras (ruído suave), o resto se divide entre baixo e médio.
const CAPIM_ALTURAS = [['_baixo', .45], ['', .9], ['_alto', 1.6]];
function alturaCapim(X, Z) {
  const x = X / 6, z = Z / 6, x0 = Math.floor(x), z0 = Math.floor(z), tx = sob(x - x0), tz = sob(z - z0), n = (a, b) => acaso(911, a, b);
  const mancha = lerp(lerp(n(x0, z0), n(x0 + 1, z0), tx), lerp(n(x0, z0 + 1), n(x0 + 1, z0 + 1), tx), tz), s = acaso(913, X, Z);
  return mancha > .66 && s < .8 ? 2 : s < .6 ? 0 : 1;
}
// nf: bits 0-2 = face (6 = planta), bits 3-4 = balanço (1 folha, 2 topo de planta), bit 5 = bloco de modelo.
function malhar(P, mato = true) {
  const OP = VEDA; // na malha, só cubo inteiro esconde o vizinho; no resto do jogo os modelos que eram cubo seguem contando como opacos
  const { b, l, maxY } = P, sol = new Saida(), pla = new Saida(), arv = new Saida(), arvL = new Saida(), agu = new Saida(), vid = new Saida(), [LS, LQ, LF] = l;
  const s4 = [0, 0, 0, 0], q4 = [0, 0, 0, 0], f4 = [0, 0, 0, 0], a4 = [0, 0, 0, 0], X0 = P.cx * 16, Z0 = P.cz * 16;
  const cruz = (x, y, z, tex, i, larg, alt, gira, bal) => {
    const s = LS[i] * 17, q = LQ[i] * 17, f = LF[i] * 17, cx = x + .5, cz = z + .5;
    for (let k = 0; k < 2; k++) {
      const a = gira + k * Math.PI / 2, dx = Math.cos(a) * larg / 2, dz = Math.sin(a) * larg / 2;
      pla.v(cx - dx, y, cz - dz, tex, 6 | (bal & 1) << 3, 0, 0, s, q, f, 150); pla.v(cx + dx, y, cz + dz, tex, 6 | (bal & 1) << 3, 16, 0, s, q, f, 150);
      pla.v(cx + dx, y + alt, cz + dz, tex, 6 | bal << 3, 16, 16, s, q, f, 255); pla.v(cx - dx, y + alt, cz - dz, tex, 6 | bal << 3, 0, 16, s, q, f, 255);
    }
  };
  // Caixa solta na célula (planta ou saliência de veio): a face inteira recebe o desenho. balanca: só o que está no alto mexe com o vento.
  const caixinha = (x, y, z, c, li, semFace, balanca) => {
    const k = (LS[li] || LS[li + 324]) * 17, q = LQ[li] * 17, f = LF[li] * 17;
    for (let d = 0; d < 6; d++) {
      if (d === semFace) continue; const F = FACES[d];
      for (let n = 0; n < 4; n++) {
        const cu = CANTO[n][0], cv = CANTO[n][1];
        const px = c[3 * (F.o[0] + F.u[0] * cu + F.v[0] * cv)], py = c[1 + 3 * (F.o[1] + F.u[1] * cu + F.v[1] * cv)], pz = c[2 + 3 * (F.o[2] + F.u[2] * cu + F.v[2] * cv)];
        sol.v(x + px / 16, y + py / 16, z + pz / 16, c[6], d | 32 | (balanca && py > 4 ? 16 : 0), cu * 16, cv * 16, k, q, f, py <= 0 && balanca ? 165 : 235);
      }
    }
  };
  const alturaAgua = (i, dx, dz, NIV = NIVEL) => {
    let s = 0, n = 0;
    for (const j of [i, i + dx, i + dz * 18, i + dx + dz * 18]) { const v = NIV[b[j]]; if (!v) continue; if (NIV[b[j + 324]]) return 1; s += v / 9; n++; }
    return n ? s / n : .88;
  };
  for (let y = 0; y <= maxY; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
    const i = x + 1 + (z + 1) * 18 + (y + 1) * 324, id = b[i]; if (!id) continue;
    const tipo = TIPOS[id], def = blocos[id];
    if (def.oca) continue;
    if (def.arvore) {
      // O vagonete se alinha ao trilho vizinho e ganha o pedaço de trilho por baixo.
      const vizinho = k => blocos[b[i + k]]?.arvore, forma = def.arvore !== 'vagonete' ? def.arvore : vizinho(1) === 'trilho_x' || vizinho(-1) === 'trilho_x' ? 'vagonete_x' : vizinho(18) === 'trilho_z' || vizinho(-18) === 'trilho_z' ? 'vagonete_z' : 'vagonete';
      const a = [forma, x, y, z, X0 + x, Z0 + z, (LS[i] || LS[i + 324]) * 17, LQ[i] * 17, LF[i] * 17];
      desenharArvore(def.tronco ? arv : pla, ...a); if (def.tronco) desenharArvore(arvL, ...a, true); continue;
    }
    if (tipo === 1) {
      let exposta = false;
      for (let d = 0; d < 6; d++) {
        const F = FACES[d], v = i + F.pn, nb = b[v]; if (OP[nb] || nb === id) continue;
        exposta = true;
        for (let c = 0; c < 4; c++) {
          const iu = CANTO[c][0] ? F.pu : -F.pu, iv = CANTO[c][1] ? F.pv : -F.pv, A = OP[b[v + iu]], C = OP[b[v + iv]], D = OP[b[v + iu + iv]];
          let s = LS[v], q = LQ[v], f = LF[v], n = 1;
          if (!A) { s += LS[v + iu]; q += LQ[v + iu]; f += LF[v + iu]; n++; }
          if (!C) { s += LS[v + iv]; q += LQ[v + iv]; f += LF[v + iv]; n++; }
          if (!D && !(A && C)) { s += LS[v + iu + iv]; q += LQ[v + iu + iv]; f += LF[v + iu + iv]; n++; }
          s4[c] = s * 17 / n; q4[c] = q * 17 / n; f4[c] = f * 17 / n; a4[c] = A && C ? 0 : 3 - A - C - D;
        }
        const g = a4[0] + a4[2] < a4[1] + a4[3] ? 1 : 0, tex = (def.var ? def.var[acaso(41 + y * 6 + d, X0 + x, Z0 + z) * def.var.length | 0] : def.tex)[d === 2 ? 0 : d === 3 ? 2 : 1], nf = def.vidro ? d | 32 : d | FOLHA[id] << 3, saida = def.vidro ? vid : sol;
        for (let e = 0; e < 4; e++) {
          const c = e + g & 3, [cu, cv] = CANTO[c];
          saida.v(x + F.o[0] + F.u[0] * cu + F.v[0] * cv, y + F.o[1] + F.u[1] * cu + F.v[1] * cv, z + F.o[2] + F.u[2] * cu + F.v[2] * cv, tex, nf, cu * 16, cv * 16, s4[c], q4[c], f4[c], 90 + a4[c] * 55);
        }
        // Veios e vigas: peças saindo da face exposta (sempre, porque é o que distingue o veio da rocha). A face encostada na rocha fica fora da malha.
        if (def.relevo) { const lista = def.relevo[d], feitio = lista[acaso(53 + y * 6 + d, X0 + x, Z0 + z) * lista.length | 0]; for (const c of feitio) caixinha(x, y, z, c, v, d ^ 1, false); }
      }
      if (exposta && mato) {
        const a = acaso(y * 31 + 7, X0 + x, Z0 + z);
        if (FOLHA[id]) { let j = i; for (let d = 0; d < 6; d++) { const v = i + FACES[d].pn; if (!OP[b[v]] && LS[v] >= LS[j]) j = v; } cruz(x, y - .22, z, def.tex[0], j, 1.75, 1.44, a * 1.5, 1); }
        else if ((id === B.relva || id === B.relva_ouro) && !b[i + 324] && a < .5) cruz(x, y + 1, z, id === B.relva ? T.capim : T.capim_ouro, i + 324, 1.05, .28 + a * .7, a * 9, 2);
      }
    } else if (def.malha) {
      for (const c of def.malha[acaso(3, X0 + x, Z0 + z) * 4 | 0]) caixinha(x, y, z, c, i, 3, !def.firme); // o fundo das caixas nunca é visto: a câmera fica acima das plantas
    } else if (tipo === 2) {
      const a = acaso(3, X0 + x, Z0 + z), corda = id === B.corda;
      if (def.frutos) for (const c of def.frutos) caixinha(x, y, z, c, i, -1, true); // as frutas têm volume; a folhagem segue em placas, sem elas
      if (def.tapete) { // deitado no chão; o trevo ainda ganha umas hastes em pé
        const s = LS[i] * 17, q = LQ[i] * 17, f = LF[i] * 17, h = y + .035;
        pla.v(x, h, z + 1, def.tex[0], 6, 0, 0, s, q, f, 255); pla.v(x + 1, h, z + 1, def.tex[0], 6, 16, 0, s, q, f, 255); pla.v(x + 1, h, z, def.tex[0], 6, 16, 16, s, q, f, 255); pla.v(x, h, z, def.tex[0], 6, 0, 16, s, q, f, 255);
        if (def.lado) cruz(x, y, z, T[def.lado], i, 1, .46 + a * .1, a * 6, 2);
      } else
      {
        let tex = def.frutos ? T.arbusto_vazio : def.tex[0], alt = 1;
        if (id === B.capim) { // o alto vira médio se houver teto logo acima
          let v = alturaCapim(X0 + x, Z0 + z); if (v === 2 && OP[b[i + 324]]) v = 1;
          const [sufixo, h] = CAPIM_ALTURAS[v]; tex = T[(b[i - 324] === B.relva_ouro ? 'capim_ouro' : 'capim') + sufixo]; alt = h * (.85 + a * .3);
        }
        cruz(x, y, z, tex, i, corda ? 1 : 1.1, alt, corda ? .785 : .5 + a * .6, corda || id === B.cristal ? 0 : 2);
      }
    } else if (tipo === 3) {
      const s = Math.max(LS[i], LS[i + 324]) * 17, q = LQ[i] * 17, f = LF[i] * 17, NIV = def.lava ? LAVA : NIVEL, saida = def.lava ? sol : agu, cima = NIV[b[i + 324]];
      const hs = cima ? [1, 1, 1, 1] : [alturaAgua(i, -1, -1, NIV), alturaAgua(i, 1, -1, NIV), alturaAgua(i, 1, 1, NIV), alturaAgua(i, -1, 1, NIV)];
      const alt = (cx, cz) => hs[cx ? (cz ? 2 : 1) : cz ? 3 : 0];
      for (let d = 0; d < 6; d++) {
        const F = FACES[d], nb = b[i + F.pn]; if (NIV[nb] || (d !== 2 && OP[nb]) || (d === 2 && cima)) continue;
        for (const [cu, cv] of CANTO) {
          const px = F.o[0] + F.u[0] * cu + F.v[0] * cv, py = F.o[1] + F.u[1] * cu + F.v[1] * cv, pz = F.o[2] + F.u[2] * cu + F.v[2] * cv;
          saida.v(x + px, y + (py ? alt(px, pz) : 0), z + pz, def.tex[0], d, cu * 16, cv * 16, s, q, f, 255);
        }
      }
    } else for (const cx of def.caixas) for (let d = 0; d < 6; d++) {
      if (cx[8] >> d & 1) continue;
      const F = FACES[d], borda = d % 2 ? cx[d >> 1] === 0 : cx[(d >> 1) + 3] === 16; if (borda && (OP[b[i + F.pn]] || (def.vidro && b[i + F.pn] === id))) continue;
      // Modelo que veda a luz não tem luz própria na célula: cada face usa a do vizinho, como num cubo.
      const li = OPAC[id] < 15 ? i : OPAC[b[i + F.pn]] < 15 ? i + F.pn : i + 324, lu = LS[li] || LS[li + 324], k = lu * 17;
      for (let c = 0; c < 4; c++) {
        const cu = CANTO[c][0], cv = CANTO[c][1];
        // Sem criar listas: um bloco de modelo tem até cem faces, e a malha é refeita na hora de colocar.
        const px = cx[3 * (F.o[0] + F.u[0] * cu + F.v[0] * cv)], py = cx[1 + 3 * (F.o[1] + F.u[1] * cu + F.v[1] * cv)], pz = cx[2 + 3 * (F.o[2] + F.u[2] * cu + F.v[2] * cv)];
        const pu = F.eu ? F.eu === 1 ? py : pz : px, pv = F.ev ? F.ev === 1 ? py : pz : px; let u = F.u[F.eu] > 0 ? pu : 16 - pu;
        if (def.porta && d === (def.porta.eixo === 'x' ? 5 : 0)) u = 16 - u; // maçaneta no mesmo lado dos dois lados
        let v = F.v[F.ev] > 0 ? pv : 16 - pv;
        if (cx[7]) { u = cu * 16; v = cv * 16; if (d >> 1 === 1) for (let q = 1; q < cx[7]; q++) { const a = u; u = v; v = 16 - a; } } // desenho inteiro na face; o do topo gira com a frente
        (def.vidro ? vid : sol).v(x + px / 16, y + py / 16, z + pz / 16, cx[6] ?? def.tex[d === 2 ? 0 : d === 3 ? 2 : 1], d | 32, u, v, k, LQ[li] * 17, LF[li] * 17, 235);
      }
    }
  }
  return { sol: sol.fim(), pla: pla.fim(), arv: arv.fim(), arvL: arvL.fim(), agu: agu.fim(), vid: vid.fim() };
}
const buffers = m => [m.sol, m.pla, m.arv, m.arvL, m.agu, m.vid].filter(Boolean).flatMap(g => [g.p.buffer, g.d.buffer, g.l.buffer]);

// Uma árvore solta, com a origem no meio da base: é o que tomba quando ela é derrubada.
function malharArvore(tipo, X, Z, s, q, f) { const m = new Saida(); desenharArvore(m, tipo, -.5, 0, -.5, X, Z, s, q, f); return m.fim(); }

return { b64, guardarEd, abrirEd, malharArvore, CAMA, H, MAR, TEX, T, TIPO, blocos, B, TIPOS, OP, OPAC, SOLIDO, FOLHA, AGUA, NIVEL, LAVA, horizonte, colisao, itens, receitas, GERADOR, CAP_GERADOR, SAIDA, novoGerador, tickGerador, REFINO, VEL_MK2, MODULOS, ARMA, MK, MELHORIA, BLINDAGEM, defesaDe, REPAROS, modulosNovos, ferramenta, converter, aceitaForno, FUSAO, QUEIMA, T_FUSAO, MATERIAIS, PILHA,
  novo, contar, guardar, tirar, podeFazer, clicar, tickFornalha, sorteio, mistura, acaso, sementeDe, ruido, gerador, saque, BIOMA, NOME_BIOMA, Mundo, chave, DIR, FACES, malhar, buffers };
})();
if (typeof module !== 'undefined') module.exports = Nucleo;
