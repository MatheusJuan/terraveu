/* ====================== FAZENDA ====================== */
// Água, adubo, qualidade, culturas, missões de plantação e árvore frutífera. O montar cola este arquivo no jogo.js.
const CULTURAS = {
  trigo: { n: 'Trigálio', semente: 'semente', fruto: 'espiga', bloco: 'grao', qtd: [1, 2] },
  cenoura: { n: 'Cenorava', semente: 'cenoura', fruto: 'cenoura', bloco: 'cenoura', qtd: [2, 3] },
  batata: { n: 'Batatuva', semente: 'batata', fruto: 'batata', bloco: 'batata', qtd: [2, 3] },
  abobora: { n: 'Abobrilha', semente: 'semente_abobora', fruto: 'abobora', bloco: 'abobora', qtd: [1, 1] },
  algodao: { n: 'Algodim', semente: 'semente_algodao', fruto: 'algodao', bloco: 'algodao', qtd: [2, 3] },
};
const NOME_Q = ['comum', 'boa', 'perfeita'], SUFIXO = ['', '_boa', '_perfeita'];
const baseDe = k => itens[k]?.base || k;
const chaveDe = (x, y, z) => x + ',' + y + ',' + z, deChave = k => k.split(',').map(Number);
const qualidade = pontos => pontos >= 5 ? 2 : pontos >= 3 ? 1 : 0;
const terraDe = (umida, adubo) => B['arada' + (adubo ? '_adubo' : '') + (umida ? '_umida' : '')];
const ehArada = id => !!blocos[id].arada;

function aguaPerto(x, y, z) {
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (const dy of [0, -1]) if (NIVEL[J.m.get(x + a, y + dy, z + b)]) return true;
  return false;
}
const molhado = (x, y, z) => (J.solo.get(chaveDe(x, y, z)) || 0) > 0 || aguaPerto(x, y, z) || (J.clima.i > .5 && tempoEm(x, z) === 'chuva' && exposto(x, y, z));
// Ajusta a cor do canteiro ao estado dele.
function atualizarSolo(x, y, z) {
  const id = J.m.get(x, y, z); if (!ehArada(id)) return false;
  const novoId = terraDe(molhado(x, y, z), blocos[id].adubo); if (novoId !== id) por(x, y, z, novoId);
  return true;
}
const planta = k => { let d = J.plantas.get(k); if (!d) J.plantas.set(k, d = { m: 0, t: 0, p: 0 }); return d; };
// Passa a planta para o próximo estágio; quem ficou úmido a maior parte do tempo ganha um ponto de cuidado.
function avancar(x, y, z) {
  const k = chaveDe(x, y, z), cu = blocos[J.m.get(x, y, z)].cultura; if (!cu || cu.e >= 3) return;
  const d = planta(k); if (d.t > 0 && d.m / d.t >= .7) d.p++; d.m = d.t = 0;
  por(x, y, z, B[CULTURAS[cu.c].bloco + (cu.e + 1)]); if (cu.e + 1 < 3) J.cresce.set(k, sorte(45, 80));
}
function plantio(dt) {
  if ((J.relPlantio = (J.relPlantio || 0) + dt) < 1) return; const passo = J.relPlantio; J.relPlantio = 0;
  for (const [k, t] of J.solo) {
    const [x, y, z] = deChave(k); if (!J.m.chunk(x >> 4, z >> 4)) continue;
    if (t > 0) J.solo.set(k, Math.max(0, t - passo)); if (!atualizarSolo(x, y, z)) J.solo.delete(k);
  }
  for (const [k, t] of J.cresce) {
    const [x, y, z] = deChave(k); if (!J.m.chunk(x >> 4, z >> 4) || !blocos[J.m.get(x, y, z)].cultura) continue;
    const chao = chaveDe(x, y - 1, z); if (!J.solo.has(chao)) J.solo.set(chao, 0);
    const d = planta(k), agua = molhado(x, y - 1, z); d.t += passo; if (agua) d.m += passo; else J.cresce.set(k, t + passo * .4); // seco cresce mais devagar
  }
}
// Dormir adianta um estágio; só conta como regado se o canteiro estava úmido.
function dormirPlantas() {
  for (const k of [...J.cresce.keys()]) {
    const [x, y, z] = deChave(k); if (!J.m.chunk(x >> 4, z >> 4) || !blocos[J.m.get(x, y, z)].cultura) continue;
    const d = planta(k); d.t = 1; d.m = molhado(x, y - 1, z) ? 1 : 0; J.cresce.delete(k); avancar(x, y, z);
  }
}
// O que cai ao tirar uma planta. Também registra a colheita.
function colher(x, y, z, id) {
  const { c, e } = blocos[id].cultura, C_ = CULTURAS[c], k = chaveDe(x, y, z), d = J.plantas.get(k); J.plantas.delete(k);
  if (e < 3) return [[C_.semente, 1]];
  const solo = J.m.get(x, y - 1, z), adubada = !!blocos[solo].adubo, q = qualidade((d?.p || 0) + (adubada ? 2 : 0));
  if (adubada) por(x, y - 1, z, terraDe(molhado(x, y - 1, z), false));
  const n = C_.qtd[0] + (Math.random() * (C_.qtd[1] - C_.qtd[0] + 1) | 0) + q, lista = [[C_.fruto + SUFIXO[q], n]];
  if (C_.semente !== C_.fruto) lista.push([C_.semente, 1 + (q === 2 ? 1 : 0)]); else if (q === 2) lista.push([C_.fruto, 1]);
  conta('h_' + c); if (q) conta('boas'); if (q === 2) conta('perfeitas'); if (adubada) conta('adubadas');
  stats()['q_' + c] = Math.max(stats()['q_' + c] || 0, q); if (q) recado(`${C_.n}: colheita ${NOME_Q[q]}`);
  return lista;
}
function plantar(x, y, z, c) {
  por(x, y, z, B[CULTURAS[c].bloco + '0']); J.plantas.delete(chaveDe(x, y, z)); J.cresce.set(chaveDe(x, y, z), 50);
  J.solo.set(chaveDe(x, y - 1, z), J.solo.get(chaveDe(x, y - 1, z)) || 0); Som.bloco(B.capim, true);
}
// Clique direito numa planta madura: colhe e replanta com uma das sementes colhidas.
function colherReplantando(a) {
  const { c } = blocos[a.id].cultura, lista = colher(a.x, a.y, a.z, a.id), semente = lista.find(l => baseDe(l[0]) === CULTURAS[c].semente);
  if (semente) semente[1]--;
  for (const [k, n] of lista) if (n > 0) soltar(novo(k, n), [a.x + .5, a.y + .4, a.z + .5]);
  if (semente) plantar(a.x, a.y, a.z, c); else por(a.x, a.y, a.z, 0); J.golpe = 1;
}
function regar(x, y, z) {
  const s = mao(); if (!(s.d > 0)) return recado('O regador está vazio. Encha na água.');
  if (!J.criativo) s.d--; let molhou = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if (!ehArada(J.m.get(x + a, y, z + b))) continue; J.solo.set(chaveDe(x + a, y, z + b), 120); atualizarSolo(x + a, y, z + b); molhou++;
    for (let i = 0; i < 3; i++) part(x + a + sorte(.2, .8), y + 1.5, z + b + sorte(.2, .8), [.6, .8, 1], { v: [0, -sorte(.5, 1.5), 0], g: 8, vida: .5, tam: .06, brilho: .2 });
  }
  if (molhou) conta('regas'); Som.chiado(2500, .35, .22); J.golpe = 1; J.mudou = true;
}
// Botão direito ligado à fazenda. Devolve true se tratou o clique.
function usarFazenda() {
  const j = J.j, a = J.alvo, s = mao(), it = s && itens[s.k];
  if (it?.regador) {
    const c = miraAgua(5); if (c) { s.d = it.dur; recado('Regador cheio'); Som.chiado(700, .5, .3); J.golpe = 1; return true; }
  }
  if (!a || j.agacha) return false;
  const b = blocos[a.id], embaixo = b.cultura ? [a.x, a.y - 1, a.z] : [a.x, a.y, a.z];
  if (it?.regador && ehArada(J.m.get(...embaixo))) { regar(...embaixo); return true; }
  if (it?.aduba && ehArada(J.m.get(...embaixo))) {
    const solo = J.m.get(...embaixo), acima = blocos[J.m.get(embaixo[0], embaixo[1] + 1, embaixo[2])].cultura;
    if (blocos[solo].adubo) recado('Este canteiro já tem adubo'); else if (acima && acima.e > 0) recado('Adube antes de a planta brotar');
    else { por(...embaixo, terraDe(molhado(...embaixo), true)); J.solo.set(chaveDe(...embaixo), J.solo.get(chaveDe(...embaixo)) || 0); gastarMao(); Som.bloco(B.terra, true); J.golpe = 1; }
    return true;
  }
  if (b.cultura && b.cultura.e === 3) { colherReplantando(a); return true; }
  const c = it && Object.keys(CULTURAS).find(c => CULTURAS[c].semente === baseDe(s.k));
  if (c && ehArada(a.id) && !J.m.get(a.x, a.y + 1, a.z)) { plantar(a.x, a.y + 1, a.z, c); gastarMao(); J.golpe = 1; return true; }
  if (b.k === 'folha_fruta') {
    por(a.x, a.y, a.z, B.folha_mar); J.cresce.set(chaveDe(a.x, a.y, a.z), 300); soltar(novo('maca', 2), [a.x + .5 + a.n[0], a.y + .3, a.z + .5 + a.n[2]]); Som.bloco(a.id, true); J.golpe = 1; return true;
  }
  return false;
}
// Muda de árvore do Véu: só cresce com espaço para o tronco inteiro.
function brotarDoVeu(x, y, z, base) {
  const { alto, tronco } = blocos[base];
  for (let h = 1; h < alto; h++) if (SOLIDO[J.m.get(x, y + h, z)]) return J.cresce.set(chaveDe(x, y, z), 60);
  const caule = blocos.findIndex(b => b.oca && b.tronco === tronco);
  por(x, y, z, base); for (let h = 1; h < alto; h++) por(x, y + h, z, caule);
}
// Muda que virou árvore.
function brotarArvore(x, y, z) {
  for (let h = 1; h < 5; h++) if (SOLIDO[J.m.get(x, y + h, z)]) return J.cresce.set(chaveDe(x, y, z), 60);
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let h = 2; h <= 4; h++) {
    if (Math.abs(a) + Math.abs(b) + Math.abs(h - 3) > 3 || J.m.get(x + a, y + h, z + b)) continue;
    por(x + a, y + h, z + b, (a * 3 + b * 5 + h + 20) % 5 === 0 ? B.folha_fruta : B.folha_mar);
  }
  for (let h = 0; h < 4; h++) por(x, y + h, z, B.tronco_mar);
}
function textoAlvo() {
  const a = J.alvo; if (!a) return '';
  const b = blocos[a.id], cu = b.cultura, chao = cu ? [a.x, a.y - 1, a.z] : [a.x, a.y, a.z];
  if (b.k === 'folha_fruta') return 'Frutas maduras';
  if (b.k === 'muda_fruta') return 'Muda de macieira';
  if (!cu && !b.arada) return '';
  const solo = blocos[J.m.get(...chao)], estado = `${molhado(...chao) ? 'úmido' : 'seco'}${solo.adubo ? ' · adubado' : ''}`;
  if (!cu) return `Canteiro · ${estado}`;
  const pts = (J.plantas.get(chaveDe(a.x, a.y, a.z))?.p || 0) + (solo.adubo ? 2 : 0);
  return `${CULTURAS[cu.c].n} · ${cu.e === 3 ? 'pronta' : Math.round(cu.e / 3 * 100) + '%'} · ${estado} · cuidado ${pts}/5`;
}

/* ---------- missões de plantação ---------- */
const PONTOS_META = 3;
const METAS = [
  ['horta', 'Primeira horta', 'Colher 10 trigálios', () => stats().h_trigo || 0, 10],
  ['mao', 'Mão verde', 'Colher 10 culturas boas ou perfeitas', () => stats().boas || 0, 10],
  ['adubo', 'Terra rica', 'Colher 15 culturas adubadas', () => stats().adubadas || 0, 15],
  ['variedade', 'Variedade', 'Colher as 5 culturas', () => Object.keys(CULTURAS).filter(c => stats()['h_' + c]).length, 5],
  ['mestre', 'Mestre da colheita', 'Colher 20 culturas perfeitas', () => stats().perfeitas || 0, 20],
];
function missoesPlantio() {
  const j = J.j, feitas = j.metas || (j.metas = {});
  for (const [id, nome, , quanto, alvo] of METAS) {
    if (feitas[id] || quanto() < alvo) continue;
    feitas[id] = 1; j.pontos += PONTOS_META; J.mudou = true; recado(`${nome}: +${PONTOS_META} pontos de talento`); [523, 784, 1046].forEach((f, i) => Som.tom(f, f, .3, .18, 'triangle', i * .1));
  }
}
function telaPlantio() {
  if (J.criativo) return '';
  const feitas = J.j.metas || {}, s = stats();
  return `<h3>Missões de plantação <small>${Object.keys(feitas).length} de ${METAS.length}</small></h3><div class="missoes">${METAS.map(([id, nome, texto, quanto, alvo]) => `<div class="missao meta${feitas[id] ? ' feita' : ''}" data-meta="${id}"><b>${feitas[id] ? '✓' : ''}</b><span>${nome}: ${texto}<small>${Math.min(alvo, quanto())}/${alvo} · ${PONTOS_META} pontos de talento</small></span></div>`).join('')}</div>`
    + `<h3>Culturas</h3><div class="missoes">${Object.entries(CULTURAS).map(([c, d]) => { const n = s['h_' + c] || 0; return `<div class="missao cultura${n ? ' feita' : ''}" data-cultura="${c}"><img src="${icone(d.fruto)}" alt="" width="28" height="28"><span>${d.n}<small>${n ? `${n} colheitas · melhor: ${NOME_Q[s['q_' + c] || 0]}` : 'Ainda não colhida'}</small></span></div>`; }).join('')}</div>`;
}
