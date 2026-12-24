/* ====================== ROBÔS: TELA, ÍCONES E MARCAS ====================== */
LISTAS.robo = () => RO_em(J.tela?.k)?.slots || []; LISTAS.robocel = () => RO_em(J.tela?.k)?.cel || [null];
document.head.append(el('style', '', `.robo-topo{display:flex;gap:14px;align-items:center}.robo-topo img{width:84px;height:84px;border-radius:14px;background:radial-gradient(circle at 50% 35%,rgba(127,200,240,.22),rgba(14,21,32,.45));border:1px solid var(--linha)}.robo-topo b{display:flex;align-items:center;gap:8px;font-size:17px}.robo-topo b i{width:11px;height:11px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}.robo-topo p{margin:4px 0 0;font-size:12.5px;color:var(--fraco);max-width:34ch}
.robo-med{display:grid;grid-template-columns:auto 1fr auto;gap:7px 12px;align-items:center;margin:14px 0 2px;font-size:12.5px;color:var(--fraco)}.robo-med b{color:var(--texto);font-weight:600;text-align:right}.robo-med .barra-ger{height:9px}.robo-linha{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px}.robo-linha>span{flex:1;min-width:0}.robo-linha small{display:block;color:var(--fraco);font-size:11.5px}.robo-ops{display:flex;flex-wrap:wrap;gap:5px}.robo-ops button{padding:5px 11px;border-radius:9px;background:rgba(205,222,240,.1);border:1px solid transparent;color:var(--texto);font-size:12px}.robo-ops button.on{background:rgba(255,182,72,.2);border-color:var(--ambar);color:var(--ambar)}.robo-bag{display:flex;gap:18px;align-items:flex-start}.robo-bag .grade.c6{grid-template-columns:repeat(5,52px)}.robo-bag .vaga{margin-left:auto}.robo-bag .vaga:only-child{margin-left:0}.robo-bag .vaga .grade{grid-template-columns:52px;justify-content:center}.robo-bag .vaga small{max-width:70px}`));

// O próprio modelo, em três quartos, com o rosto aceso.
function RO_figura(t) {
  const F = prepararModelo(ESCULPIDOS['robo_' + t]), corpo = facesDoModelo('robo_' + t), cor = hex(RO_TIPOS[t].cor).map(v => v * v), rosto = prepararModelo(RO_ROSTO).partes, m = F.M.visor;
  return [...corpo, ...[...rosto.o_feliz.tris, ...rosto.b_feliz.tris].map(q => ({ cor, luz: 1, v: q.v.map(p => v3(...p).applyMatrix4(m).toArray()) }))];
}
function RO_retrato(t, faces = RO_figura(t)) {
  const ga = .5, el3 = .3, ver = ([x, y, z]) => { const X = x * Math.cos(ga) - z * Math.sin(ga), Z = x * Math.sin(ga) + z * Math.cos(ga); return [-X, -(y * Math.cos(el3) + Z * Math.sin(el3)) * -1 * -1, Z * Math.cos(el3) - y * Math.sin(el3)]; };
  const l = faces.map(f => { const v = f.v.map(ver), n = norma(vet(sub3(v[1], v[0]), sub3(v[2], v[0]))); return { ...f, v, n, fundo: v[0][2] + v[1][2] + v[2][2] - (f.luz ? .03 : 0) }; }).filter(f => f.n[2] < 0).sort((a, b) => b.fundo - a.fundo);
  const X = l.flatMap(f => f.v.map(p => p[0])), Y = l.flatMap(f => f.v.map(p => p[1])), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = 156 / Math.max(x1 - x0, y1 - y0), cv = document.createElement('canvas'); cv.width = cv.height = 168; const c = cv.getContext('2d'); c.lineJoin = 'round'; c.lineWidth = .8;
  for (const { v, n, cor, luz } of l) { const claro = luz ? 1.12 : .97 - n[1] * .36 - n[0] * .14; c.fillStyle = c.strokeStyle = 'rgb(' + cor.map(q => Math.min(255, Math.sqrt(q) * 255 * claro) | 0).join() + ')'; c.beginPath(); v.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](84 + (q[0] - (x0 + x1) / 2) * k, 84 + (q[1] - (y0 + y1) / 2) * k)); c.closePath(); c.fill(); c.stroke(); }
  return cv.toDataURL();
}
// Ícones feitos na primeira vez que aparecem; na mão e no chão vai o robô inteiro, reduzido.
for (const t of Object.keys(RO_TIPOS)) {
  let img; Object.defineProperty(icones, 'robo_' + t, { get: () => img ||= RO_retrato(t), configurable: true, enumerable: true });
  ITEM3D['robo_' + t] = () => RO_figura(t).map(({ v, cor, luz }) => ({ v: v.map(([x, y, z]) => [x * .82, (y - .45) * .82, z * .82]), m: { cor, luz: luz && Math.min(luz, 1), chapa: true, varia: .03, topo: .12 } }));
}
{ let img; Object.defineProperty(icones, 'robo_estacao', { get: () => { if (img) return img; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); iconeObjeto(c, blocos[B.robo_estacao]); return img = cv.toDataURL(); }, configurable: true, enumerable: true }); }

const RO_marcasDe = T => T.marcas || (T.slots ? ['bau'] : []);
function RO_tela(k) {
  const r = RO_em(k); if (!r) return fecharTela(); if (r.com?.f === 'nome') return OF_telaNome(r); const T = RO_T(r);
  $('#tela').innerHTML = `<div class="painel robo"><header class="topo-tela"><h2>${esc(r.nome || T.n)}</h2><span><kbd>Shift</kbd> + clique move rápido · <kbd>E</kbd> fecha</span><button class="mini" data-ro="lig"></button><button class="mini" data-ro="recolher">Recolher</button><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <section class="mochila"><div class="perfil"><div class="equip">${espacos('veste', 0, 3, 'contents')}${espacos('mao2', 0, 1, 'contents')}</div><div class="ficha"></div></div><h3>Itens <small id="ocupado"></small><button class="mini" data-acao="organizar">Organizar</button></h3>${espacos('inv', BARRA, ESPACOS)}<h3>Barra rápida</h3>${espacos('inv', 0, BARRA, 'barra')}</section>
    <section class="lado"><div class="robo-topo"><img src="${OF_retrato(r.t, r.esp)}" alt=""><div><b role="status"><i></i><span></span></b><p></p>${T.esp ? `<p><strong>${T.esp.n}.</strong> ${T.esp.mais}. ${T.esp.menos}.</p>` : ''}</div></div><div class="robo-med"></div>
    ${T.slots ? '<h3>Bagagem</h3>' : '<h3>Estação</h3>'}<div class="robo-bag">${T.slots ? espacos('robo', 0, T.slots, 'c6') : ''}<div class="vaga">${espacos('robocel', 0, 1)}<small>Célula da estação</small></div></div>
    <div class="robo-escolhas"></div>
    ${T.precisaArea ? '<div class="robo-linha" data-linha="area"><span></span><button class="mini" data-ro="area">Marcar área</button></div>' : ''}${RO_marcasDe(T).map(q => `<div class="robo-linha" data-linha="${q}"><span></span><button class="mini" data-ro="${q}">Escolher ${{ bau: 'baú', de: 'origem', para: 'destino' }[q]}</button></div>`).join('')}</section></div>`;
  if (r.area || r.de || r.para) RO.mostra = { r, ate: RO.t + 6 }; atualizarTela(); RO_atualizar();
}
// O que muda enquanto a tela está aberta. Só toca no que mudou.
function RO_atualizar() {
  const r = RO_em(J.tela.k); if (!r || !$('.painel.robo')) return; const T = RO_T(r), [nome, frase, , ] = RO_ESTADOS[r.est], poe = (s, h) => { const e = $(s); if (e && e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }, med = ([n, v, txt]) => `<span>${n}</span><div class="barra-ger"><i style="width:${Math.round(trava(v) * 100)}%"></i></div><b>${txt}</b>`;
  $('.robo-topo i').style.setProperty('--c', RO_ESTADOS[r.est][2] || T.cor); poe('.robo-topo b span', nome); poe('.robo-escolhas', (T.opcoes?.(r) || []).filter(([op]) => !T.sem?.includes(op)).map(([op, nome, l]) => `<h3>${nome}</h3><div class="robo-ops" data-op-robo="${op}">${l.map(([v, n]) => `<button data-ro="op" data-v="${v}">${n}</button>`).join('')}</div>`).join('')); poe('.robo-topo p', T.frases?.[r.est] || frase || T.frase || itens['robo_' + r.t].info.split('. ')[0] + '.');
  poe('.robo-med', [['Bateria', r.bat / RO_BAT, Math.floor(r.bat) + '%'], ...(T.ficha?.(r) || [])].map(med).join('')); poe('[data-ro=lig]', r.lig ? 'Desligar' : 'Ligar');
  const a = r.area; poe('[data-linha=area] span', a ? `Área de ${a.x1 - a.x0 + 1} × ${a.z1 - a.z0 + 1}<small>Marcada no chão quando a tela fecha</small>` : 'Sem área<small>Marque dois cantos no chão</small>');
  for (const q of ['de', 'para']) if (RO_marcasDe(T).includes(q)) { const c = RO_rec(r[q]); poe(`[data-linha=${q}] span`, `${q === 'de' ? 'Tira de' : 'Leva para'}: ${c ? `${c.nome}, a ${Math.round(RO_dist(...deChave(r[q]), r.e))} blocos` : 'nada ainda'}<small>${q === 'de' ? 'Baú ou processador' : 'Baú, processador, fogueira ou gerador'}</small>`); }
  if (RO_marcasDe(T).includes('bau')) { const b = RO_bau(r), q = b && deChave(r.bau); poe('[data-linha=bau] span', b ? `Baú a ${Math.round(RO_dist(...q, r.e))} blocos<small>${b.filter(s => !s).length} de ${b.length} espaços livres</small>` : 'Sem baú<small>Ele para quando a bagagem enche</small>'); }
  for (const g of document.querySelectorAll('[data-op-robo]')) for (const q of g.children) { const op = r.op[g.dataset.opRobo] ?? ''; q.classList.toggle('on', Array.isArray(op) ? op.length ? op.includes(q.dataset.v) : !q.dataset.v : q.dataset.v === String(op)); }
}
$('#tela').addEventListener('click', e => {
  if (J.tela?.t !== 'robo') return; const b = e.target.closest('[data-ro]'), r = RO_em(J.tela.k); if (!b || !r) return; const f = b.dataset.ro; J.mudou = true;
  if (RO_MARCAS[f]) return RO_marcar(r, f); if (f === 'recolher') { RO_recolher(r); travar(); return; }
  if (f === 'lig') { if (!r.lig && RO_ligados(r.dono) >= RO_MAX) return recado(`Limite de ${RO_MAX} robôs ligados`); r.lig = !r.lig; r.tarefa = null; r._.rota = null; r._.pensa = 0; }
  if (f === 'op') { const g = b.parentElement.dataset.opRobo, x = b.dataset.v, novo_ = Array.isArray(r.op[g]) ? !x ? [] : r.op[g].includes(x) ? r.op[g].filter(q => q !== x) : [...r.op[g], x] : x; if (Array.isArray(novo_) || r.op[g] !== novo_) { r.op[g] = novo_; r.tarefa = null; r._.rota = null; r._.pensa = 0; RO_TIPOS[r.t].mudouOpcao?.(r, g); } }
  Som.tom(420, 640, .07, .14); RO_atualizar();
});
// Antes do tratamento comum: o que não pode entrar no robô e o Shift + clique da mochila para ele.
$('#tela').addEventListener('mousedown', e => {
  if (J.tela?.t !== 'robo') return; const b = e.target.closest('.esp'), l = b?.dataset.l, r = RO_em(J.tela.k); if (!l || !r) return; const serve = k => l === 'robocel' ? k === 'celula' : l !== 'robo' || k !== 'multi';
  if (cursor && !serve(cursor.k)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  const i = +b.dataset.i, s = l === 'inv' && J.j.inv[i]; if (!e.shiftKey || cursor || !s || s.k === 'multi') return;
  e.preventDefault(); e.stopImmediatePropagation(); const para = s.k === 'celula' && !r.cel[0] ? r.cel : r.slots, q = guardar(para, s); if (q) s.n = q; else J.j.inv[i] = null; Som.tom(380, 460, .04, .1); J.mudou = true; atualizarTela(); RO_atualizar();
}, true);

/* ---------- marcas no mundo ---------- */
// Só aparecem ao configurar e nos segundos seguintes. Uma fita baixa acompanha o chão, com um mastro em cada canto.
function RO_chaoEm(x, z, y) { for (let q = y + 5; q > y - 7; q--) { const id = J.m.get(x, q, z); if (SOLIDO[id] && !blocos[id].folha) return q + RO_topo(x, q, z); } return y; }
function RO_fita(a, cor, t) {
  const n = [], pulso = .55 + Math.sin(t * 4) * .2, cx = [a.x0, a.x1 + 1], cz = [a.z0, a.z1 + 1];
  const peca = (x, y, z, sx, sy, sz, br = pulso) => { monta(mA, x, y, z, 0, 0, 0, sx, sy, sz); R.peca(mA, cor, [15, 15, 15], { redondo: .2, brilho: br }); };
  for (let x = a.x0; x <= a.x1; x++) for (const z of cz) peca(x + .5, RO_chaoEm(x, z === a.z0 ? z : z - 1, a.y) + .05, z, .8, .05, .06); for (let z = a.z0; z <= a.z1; z++) for (const x of cx) peca(x, RO_chaoEm(x === a.x0 ? x : x - 1, z, a.y) + .05, z + .5, .06, .05, .8);
  for (const x of cx) for (const z of cz) { const y = RO_chaoEm(x === a.x0 ? x : x - 1, z === a.z0 ? z : z - 1, a.y); peca(x, y + .45, z, .07, .9, .07, 1); peca(x, y + .98, z, .16, .16, .16, 1.3); }
}
const RO_ERRO = [3, .35, .3];
function RO_desenharMarcas(t) {
  const m = RO.mira, s = RO.mostra; if (s && RO.t > s.ate) RO.mostra = null;
  if (m && J.alvo) { const a = J.alvo; if (m.q === 'area') { const q = RO_quadro(m.a || [a.x, a.y, a.z], [a.x, a.y, a.z]); RO_fita(q, RO_problema(m.r, q) ? RO_ERRO : RO_corDe({ t: m.r.t }), t); } else { const k = blocos[a.id].k, ok = /^bau/.test(k) || m.q !== 'bau' && (ehProcessador(k) || ehFogo(a.id) || k === 'fabricador' || m.q === 'para' && !!blocos[a.id].gerador); RO_fita({ x0: a.x, x1: a.x, z0: a.z, z1: a.z, y: a.y }, ok ? RO_corDe({ t: m.r.t }) : RO_ERRO, t); } }
  else if (s && !m) { const cor = RO_corDe({ t: s.r.t }); if (s.r.area) RO_fita(s.r.area, cor, t); for (const k of [s.r.de, s.r.para]) if (k) { const [x, y, z] = deChave(k); RO_fita({ x0: x, x1: x, z0: z, z1: z, y }, cor, t); } }
}
function RO_desenharTiros() { for (const s of RO.tiros) { const a = [s.m.p[0], s.m.p[1] + s.m.h * .5, s.m.p[2]], p = s.de.map((v, i) => v + (a[i] - v) * s.t), y = Math.atan2(s.de[0] - a[0], s.de[2] - a[2]); monta(mA, ...p, 0, y, 0, .08, .08, .34); R.peca(mA, [.5, 1.8, 3], [15, 15, 15], { redondo: .7, brilho: 1.8 }); } }
if (TESTE) queueMicrotask(() => { if (window.T) Object.assign(window.T, { RO, RO_TIPOS, RO_ESTADOS, RO_ACOES, RO_criar, RO_colocar, RO_doca, RO_naDoca, RO_rota, RO_marcar, RO_recolher, RO_desfazer, RO_vivo, ESCULPIDOS, MOB, COMIDA, RO_rec, RO_planta, RO_noCercado, RO_cavavel, RO_arvore, RO_MARCAS, RO_sondar, posto }); }); // para teste-robos.mjs
