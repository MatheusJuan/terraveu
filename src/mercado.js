/* ====================== MERCADORES ====================== */
// Fazendeiro e minerador, cada um no seu posto pelo mapa. O montar cola este arquivo no jogo.js.
// Cada oferta: [o que você entrega, quantos, o que recebe, quantos, trocas por dia].
const MERCADORES = {
  fazendeiro: { n: 'Fazendeiro', fala: 'Colheita boa vale coisa boa.', cor: '#ffd84d', icone: 3, ofertas: [
    ['espiga', 10, 'ferro', 2, 3], ['cenoura', 8, 'semente_algodao', 4, 3], ['abobora', 3, 'torta', 2, 3], ['algodao', 6, 'felpa', 3, 3],
    ['felpa', 5, 'muda_fruta', 1, 1], ['maca', 5, 'adubo', 4, 3], ['cobre', 3, 'regador', 1, 1], ['carvao', 6, 'semente_abobora', 3, 3], ['ferro', 1, 'batata', 6, 3]] },
  minerador: { n: 'Minerador', fala: 'Do fundo da terra eu entendo.', cor: '#ff8a3d', icone: 2, ofertas: [
    ['carvao', 12, 'lanterna', 6, 3], ['cobre', 6, 'ferro', 3, 3], ['pedra', 20, 'corda', 6, 3], ['pao', 3, 'carvao', 8, 3],
    ['cobre', 4, 'pa_cobre', 1, 1], ['ferro', 5, 'pic_ferro', 1, 1], ['ferro', 8, 'prisma', 1, 1], ['prisma', 3, 'pic_prisma', 1, 1]] },
};
const postos = () => J.g.estruturasPerto(J.j.p[0], J.j.p[2]).filter(e => MERCADORES[e.tipo]);
const lugarDe = e => [e.x + .5, e.h + 1, e.z + .5];
const caixaMercador = e => { const [x, y, z] = lugarDe(e); return [x - .4, y, z - .4, x + .4, y + 1.9, z + .4]; };
function mercadorNaMira() {
  const o = olho(), f = frente(); let achou = null, t = 4.5;
  for (const e of postos()) { const h = raioCaixa(o, f, caixaMercador(e)); if (h && h.t < t) { t = h.t; achou = e; } }
  return achou;
}
// Quem você já viu fica no mapa e no minimapa.
function lembrarPostos() {
  const l = J.j.postos || (J.j.postos = []);
  for (const e of postos()) {
    if (Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) > 30 || Math.abs(e.h - J.j.p[1]) > 20 || l.some(p => p.p[0] === e.x && p.p[2] === e.z)) continue;
    l.push({ p: [e.x, e.h, e.z], tipo: e.tipo }); J.mudou = true; recado(`${MERCADORES[e.tipo].n} encontrado: marcado no mapa`); Som.tom(660, 990, .2, .15, 'triangle');
  }
}
const PELE = hex('#d99a72').map(v => v * v), PALHA = hex('#e0c060').map(v => v * v), CAMISA = hex('#4f8a4a').map(v => v * v), MACACAO = hex('#3d5f9a').map(v => v * v),
  COLETE = hex('#8a5a32').map(v => v * v), CALCA = hex('#4a4458').map(v => v * v), CAPACETE = hex('#e8a33a').map(v => v * v), BARBA = hex('#6b4a36').map(v => v * v), ESCURO = [.02, .015, .03];
// Peças: x, y, z, largura, altura, fundo, cor. A frente é +z.
const CORPO = (tronco, perna) => [
  [-.13, .32, 0, .2, .64, .24, perna], [.13, .32, 0, .2, .64, .24, perna], [0, .93, 0, .54, .6, .32, tronco],
  [-.36, .92, .04, .16, .58, .2, tronco], [.36, .92, .04, .16, .58, .2, tronco], [-.36, .6, .06, .14, .12, .17, PELE], [.36, .6, .06, .14, .12, .17, PELE],
  [0, 1.45, 0, .42, .42, .4, PELE], [-.1, 1.49, .21, .07, .08, .02, ESCURO], [.1, 1.49, .21, .07, .08, .02, ESCURO]];
const TRAJE = {
  fazendeiro: [...CORPO(CAMISA, MACACAO), [0, .84, .17, .36, .34, .03, MACACAO], [0, 1.68, 0, .78, .06, .76, PALHA], [0, 1.78, 0, .44, .18, .42, PALHA]],
  minerador: [...CORPO(COLETE, CALCA), [0, 1.3, .2, .34, .2, .05, BARBA], [0, 1.72, 0, .5, .2, .48, CAPACETE], [0, 1.64, .24, .54, .05, .1, CAPACETE]],
};
function desenharMercadores(t) {
  for (const e of postos()) {
    if (Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) > 70 || !J.m.chunk(e.x >> 4, e.z >> 4)) continue;
    const [x, y, z] = lugarDe(e), perto = Math.hypot(x - J.j.p[0], z - J.j.p[2]) < 9, giro = perto ? Math.atan2(J.j.p[0] - x, J.j.p[2] - z) : 0;
    const luz = luzEm([x, y + 1.2, z]); monta(mA, x, y + Math.sin(t * 1.6 + e.x) * .012, z, 0, giro, 0, 1, 1, 1);
    for (const [a, b, c, sx, sy, sz, cor] of TRAJE[e.tipo]) { monta(mB, a, b, c, 0, 0, 0, sx, sy, sz); mB.premultiply(mA); R.peca(mB, cor, luz, { redondo: .2 }); }
    if (e.tipo === 'minerador') { monta(mB, 0, 1.73, .27, 0, 0, 0, .12, .1, .05); mB.premultiply(mA); R.peca(mB, [2, 1.7, .8], [15, 0, 0], { redondo: .5, brilho: 1 }); }
  }
}
const nomesMercadores = () => postos().filter(e => Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) < 9).map(e => [`${MERCADORES[e.tipo].n} · clique direito`, e.x + .5, e.h + 3.25, e.z + .5]);
function usadas() { const j = J.j; if (j.trocas?.dia !== J.dia) j.trocas = { dia: J.dia, n: {} }; return j.trocas.n; }
function telaTroca(tipo) {
  const m = MERCADORES[tipo], n = usadas(), fig = (k, q) => `<span class="troca-item"><img src="${icone(k)}" alt=""><span><b>${q}×</b> ${esc(itens[k].n)}</span></span>`;
  $('#tela').innerHTML = `<div class="painel troca"><header class="topo-tela"><h2>${m.n}</h2><span><kbd>E</kbd> fecha</span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><p class="dica">${m.fala} O estoque volta a cada dia.</p><div class="ofertas">${m.ofertas.map(([de, q, para, r, max], i) => {
    const tem = contar(J.j.inv, de), resta = max - (n[tipo + i] || 0);
    return `<button class="oferta" data-troca="${i}" ${tem >= q && resta > 0 ? '' : 'disabled'}>${fig(de, q)}<i>→</i>${fig(para, r)}<small>${resta > 0 ? `você tem ${tem} · restam ${resta}` : 'esgotado hoje'}</small></button>`;
  }).join('')}</div></div>`;
}
function trocar(tipo, i) {
  const [de, q, para, r, max] = MERCADORES[tipo].ofertas[i], n = usadas(); if (contar(J.j.inv, de) < q || (n[tipo + i] || 0) >= max) return;
  tirar(J.j.inv, de, q); const sobra = guardar(J.j.inv, novo(para, r)); if (sobra) soltar(novo(para, sobra), [J.j.p[0], J.j.p[1] + 1, J.j.p[2]]);
  n[tipo + i] = (n[tipo + i] || 0) + 1; conta('trocas'); J.mudou = true; Som.tom(520, 880, .15, .16, 'triangle'); telaTroca(tipo);
}
$('#tela').addEventListener('click', e => { const b = e.target.closest('[data-troca]'); if (b && J.tela?.t === 'troca') trocar(J.tela.k, +b.dataset.troca); });
// Um baú de mina já aberto continua existindo mesmo que a geração atual não o coloque mais ali.
function preservarBaus() {
  for (const [k, c] of J.cont) {
    if (c.t !== 'bau' || c.slots.length !== 24) continue; const [x, y, z] = k.split(',').map(Number); if (y > 30) continue;
    const ch = chave(x >> 4, z >> 4), i = x & 15 | (z & 15) << 4 | y << 8; if (!J.ed.has(ch)) J.ed.set(ch, new Map()); if (!J.ed.get(ch).has(i)) J.ed.get(ch).set(i, B.bau);
  }
}
