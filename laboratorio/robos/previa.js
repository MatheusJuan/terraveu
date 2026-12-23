
/* ====================== PRÉVIA DOS ROBÔS ====================== */
// Colado no fim do jogo montado por montar.cjs desta pasta: uma base pronta e um painel de revisão (tecla P). Não vai para o jogo.
const PV = { vel: 1, Y: 0, X: 0, Z: 0 };
const pvP = (x, y, z, k) => por(PV.X + x, PV.Y + y, PV.Z + z, typeof k === 'string' ? B[k] : k, false), pvK = (x, y, z) => [PV.X + x, PV.Y + y, PV.Z + z].join();
function pvBau(x, z, l = []) { pvP(x, 0, z, 'bau'); const s = Array(24).fill(null); l.forEach(([k, n], i) => { s[i] = novo(k, n); }); J.cont.set(pvK(x, 0, z), { t: 'bau', slots: s }); }
function pvGerador(x, z, tipo, en = 160) { pvP(x, 0, z, 'ger_' + tipo); const g = Nucleo.novoGerador(); g.en = en; if (tipo === 'carvite') g.slots[0] = novo('carvao', 30); J.cont.set(pvK(x, 0, z), g); }
function pvPlaca(x, z, texto) { pvP(x, 0, z, 'letreiro_z'); J.cont.set(pvK(x, 0, z), { t: 'placa', texto }); }
function pvRobo(t, x, z, area, bau, o = {}) { pvP(x, 0, z, 'robo_estacao'); const r = RO_criar(t, [PV.X + x, PV.Y, PV.Z + z], { bat: 90, yaw: Math.PI, ...o }); if (area) r.area = { x0: PV.X + area[0], z0: PV.Z + area[1], x1: PV.X + area[2], z1: PV.Z + area[3], y: PV.Y }; if (bau) r.bau = pvK(bau[0], 0, bau[1]); return r; }
// Da 1.49 em diante, uma espécie do Véu em cada lugar, a Bulbeira na areia. Antes, a árvore da muda.
const BOSQUE = [[8, -5, 'chorao'], [13, -6, 'cristalino'], [17, -3, 'lumeira'], [9, 0, 'bulbeira'], [14, 1, 'chorao']];
const pvArvore = (x, z, tipo) => { const X = PV.X + x, Z = PV.Z + z, veu = B['arv_' + tipo]; if (tipo === 'bulbeira' && veu) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) pvP(x + a, -1, z + b, 'areia'); if (veu) brotarDoVeu(X, PV.Y, Z, veu); else brotarArvore(X, PV.Y, Z); RO.mudas.add(chaveDe(X, PV.Y, Z)); };
// Cada pátio: onde o visitante para, para onde olha e o que há nele.
const PATIOS = {
  semeador: { n: 'Horta do Semeador', vai: [-12, 9.5, .15], faz() {
    for (let x = -17; x <= -8; x++) for (const z of [-6, 5]) pvP(x, 0, z, z === 5 && (x === -12 || x === -13) ? 0 : 'cerca0'); for (let z = -6; z <= 5; z++) for (const x of [-18, -7]) pvP(x, 0, z, 'cerca0');
    const C_ = ['grao', 'cenoura', 'abobora', 'algodao']; for (let x = -17; x <= -8; x++) for (let z = -5; z <= 3; z++) { if (z === -5) { pvP(x, -1, z, 'agua'); pvP(x, -2, z, 'rocha'); continue; } pvP(x, -1, z, 'arada_umida'); const c = C_[z < -2 ? 0 : z < 0 ? 1 : z < 2 ? 0 : 3], e = z > 2 || mod(x + z, 3) === 0 ? 3 : mod(x * 7 + z * 3, 4); if (z === 3 && x > -12) continue; pvP(x, 0, z, c + e); if (e < 3) J.cresce.set(pvK(x, 0, z), 20 + (x + z + 60) % 5 * 14); J.solo.set(pvK(x, -1, z), 100); }
    pvBau(-15, 7, [['semente', 20], ['cenoura', 12], ['semente_algodao', 10]]); pvGerador(-9, 7, 'solar'); pvRobo('semeador', -12, 7, [-17, -5, -8, 3], [-15, 7], { agua: 8 }); pvPlaca(-17, 8, 'Semeador'); } },
  lenhador: { n: 'Bosque do Lenhador', vai: [12, 10, -.1], faz() { for (const q of BOSQUE) pvArvore(...q); pvBau(9, 7, [['muda_fruta', 6], ...['lumeira', 'chorao', 'cristalino', 'bulbeira'].filter(k => itens['muda_' + k]).map(k => ['muda_' + k, 3])]); pvGerador(15, 7, 'carvite'); pvRobo('lenhador', 12, 7, [6, -8, 18, 3], [9, 7]); pvPlaca(7, 8, 'Lenhador'); } },
  sentinela: { n: 'Pátio da Sentinela', vai: [0, -10, 0], faz() { for (let x = -5; x <= 5; x++) for (let z = -19; z <= -12; z++) pvP(x, -1, z, (x + z) % 5 ? 'tijolo' : 'pedra'); for (const [x, z] of [[-5, -19], [5, -19], [-5, -12], [5, -12]]) { pvP(x, 0, z, 'viga'); pvP(x, 1, z, 'lanterna'); } pvGerador(-3, -13, 'carvite'); pvRobo('sentinela', 0, -14, null, null, { op: { modo: 'guardar' } }); pvPlaca(3, -12, 'Sentinela'); } },
};
function pvChao() { const L = 24; for (let x = -L; x <= L; x++) for (let z = -L; z <= L; z++) { for (let y = 16; y >= 0; y--) if (J.m.get(PV.X + x, PV.Y + y, PV.Z + z)) pvP(x, y, z, 0); for (let y = -1; y > -18; y--) if (blocos[J.m.get(PV.X + x, PV.Y + y, PV.Z + z)].tronco) pvP(x, y, z, 0); /* árvore do Véu enterrada pelo terraço: a copa atravessaria o piso */ const caminho = Math.abs(x) <= 1 && z > -12 && z < 13 || Math.abs(z - 9) <= 1 && Math.abs(x) < 20; pvP(x, -1, z, caminho ? 'cascalho' : 'relva'); for (let y = -2; y >= -4; y--) pvP(x, y, z, y > -4 ? 'terra' : 'rocha'); } }
function pvBase() {
  for (const r of [...RO.lista]) RO_tirar(r); RO.mudas.clear(); J.solto.length = 0; pvChao(); for (const p of Object.values(PATIOS)) p.faz(); for (const [x, z] of [[-3, 6], [3, 6], [-3, -8], [3, -8], [-19, 9], [19, 9]]) { pvP(x, 0, z, 'cerca0'); pvP(x, 1, z, 'lanterna'); }
  for (let x = -24; x <= 24; x++) for (let z = -24; z <= 24; z++) if (blocos[J.m.get(PV.X + x, PV.Y, PV.Z + z)].cerca) vizinhanca(PV.X + x, PV.Y, PV.Z + z); J.fluxo.clear(); for (const c of J.m.c.values()) c.sujo = true; J.j.previa = [PV.X, PV.Y, PV.Z]; J.mudou = true;
}
const pvVai = ([x, z, yaw]) => { Object.assign(J.j, { p: [PV.X + x + .5, PV.Y + .05, PV.Z + z + .5], v: [0, 0, 0], yaw, pit: -.12, pico: PV.Y, jato: false }); };
function pvKit() { const j = J.j; j.fab = 3; j.mod = { pic: 3, mac: 3, pa: 3, esp: 3, enx: 3, las: 3 }; [['robo_estacao', 4], ['robo_semeador', 1], ['robo_lenhador', 1], ['robo_sentinela', 1], ['celula', 1], ['tabua', 60], ['bau', 4], ['semente', 40]].forEach(([k, n], i) => { const s = novo(k, n); if (k === 'celula' || itens[k].robo) s.c = 100; j.inv[1 + i] = s; }); j.veste = ['elmo_ferro', 'peito_ferro', 'bota_ferro'].map(k => novo(k)); }
async function pvAbrir() {
  const l = ler('mundos', []), w = l.find(q => q.previa); if (w) return carregar(w.id);
  criarMundo('Base dos robôs', '2024', 1); const m = ler('mundos', []); m[0].previa = 1; gravar('mundos', m); J.t = .12;
  while (!J.pronto) await cede(); const [x, y, z] = J.j.p.map(Math.floor); Object.assign(PV, { X: x, Y: y + 6, Z: z }); // terraço acima do relevo, para nada do terreno invadir a base
  J.j.p = [x + .5, PV.Y + 2, z + .5]; while (![-2, -1, 0, 1, 2].every(a => [-2, -1, 0, 1, 2].every(b => J.m.chunk((x >> 4) + a, (z >> 4) + b)))) await cede(); pvBase(); pvKit(); J.j.nasce = [PV.X + .5, PV.Y + .05, PV.Z + 12.5]; pvVai([0, 12, 0]); J.j.passo = 99; salvar(); recado('Tecla P abre o painel de revisão');
}
const pvDe = t => RO.lista.find(r => r.t === t && J.j.previa && Math.abs(r.e[0] - PV.X) < 26);
const pvAjeita = r => { if (!r) return recado('Este robô não está na base'); r.tarefa = null; r._.rota = null; r._.pensa = 0; r._.evita.clear(); return r; };
// Provas do painel: [rótulo, o que faz].
const PROVAS = {
  semeador: [['Amadurecer tudo', () => { for (let x = -17; x <= -8; x++) for (let z = -5; z <= 3; z++) { const b = blocos[J.m.get(PV.X + x, PV.Y, PV.Z + z)]; if (b.cultura) { pvP(x, 0, z, CULTURAS[b.cultura.c].bloco + 3); J.cresce.delete(pvK(x, 0, z)); } } }], ['Secar canteiros', () => { for (let x = -17; x <= -8; x++) for (let z = -5; z <= 3; z++) if (z !== -5) J.solo.set(pvK(x, -1, z), 0); pvDe('semeador').agua = 0; }], ['Tirar sementes', () => { const r = pvDe('semeador'), s = J.cont.get(r.bau)?.slots, tira = l => l?.forEach((q, i) => { if (q && RO_SEMENTES()[baseDe(q.k)]) l[i] = null; }); tira(r.slots); tira(s); for (let x = -17; x <= -13; x++) pvP(x, 0, 2, 0); }]],
  lenhador: [['Replantar árvores', () => { for (const [x, z, k] of BOSQUE) { const b = blocos[J.m.get(PV.X + x, PV.Y, PV.Z + z)]; if (b.k !== 'tronco_mar' && !b.arvore) { pvP(x, 0, z, 0); pvArvore(x, z, k); } } }], ['Tirar mudas', () => { const r = pvDe('lenhador'), t = l => l?.forEach((q, i) => { if (q && RO_ehMuda(q.k)) l[i] = null; }); t(r.slots); t(J.cont.get(r.bau)?.slots); }]],
  sentinela: [['Chamar Espreita', () => pvHostil('espreita', 7)], ['Chamar Lascado', () => pvHostil('lascado', 9)], ['Chamar Guardião', () => pvHostil('guardiao', 9)], ['Acompanhar', () => { pvDe('sentinela').op.modo = 'seguir'; }], ['Guardar a estação', () => { pvDe('sentinela').op.modo = 'guardar'; }]],
};
function pvHostil(t, d) { const r = pvDe('sentinela'), c = r?.op.modo === 'guardar' ? RO_doca(r) : J.j.p, a = Math.random() * 6.28, m = criarMob(t, [c[0] + Math.cos(a) * d, PV.Y + .1, c[2] + Math.sin(a) * d]); m.bravo = true; if (t === 'guardiao') m.golpeT = 5; J.t = .7; }
const COMUNS = [['Bateria quase no fim', r => { r.bat = 8; }], ['Acabar a bateria agora', r => { r.bat = 0; }], ['Desligar a energia', r => { for (const [k, c] of J.cont) if (c.t === 'ger' && RO_dist(...deChave(k), r.e) < 7) { c.en = 0; c.slots[0] = null; c.fogo = 0; if (tipoGerador(k) === 'solar') por(...deChave(k), 0); } r.bat = Math.min(r.bat, 8); }], ['Devolver a energia', r => { let ok; for (const [k, c] of J.cont) if (c.t === 'ger' && RO_dist(...deChave(k), r.e) < 7) { c.en = 200; ok = true; } if (!ok) pvGerador(r.e[0] - PV.X + 3, r.e[2] - PV.Z, 'carvite', 200); }], ['Encher o baú', r => { J.cont.get(r.bau)?.slots.forEach((s, i, l) => { l[i] ||= novo('pedra', 60); }); r.slots.forEach((s, i, l) => { if (i > 1) l[i] ||= novo('pedra', 60); }); }], ['Esvaziar o baú', r => { J.cont.get(r.bau)?.slots.fill(null); r.slots.forEach((s, i, l) => { if (s?.k === 'pedra') l[i] = null; }); }], ['Cercar a estação', r => { const [x, y, z] = r.e; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let h = 0; h <= 3; h++) if ((a || b || h > 2) && !J.m.get(x + a, y + h, z + b)) por(x + a, y + h, z + b, B.vidro, false); r.p = RO_doca(r); }], ['Abrir a cerca', r => { const [x, y, z] = r.e; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let h = 0; h <= 3; h++) if (J.m.get(x + a, y + h, z + b) === B.vidro) por(x + a, y + h, z + b, 0, false); }]];
let pvAlvo = 'semeador';
function pvTela() {
  const r = pvDe(pvAlvo), bt = (d, n, on) => `<button data-pv="${d}" class="${on ? 'on' : ''}">${n}</button>`;
  $('#tela').innerHTML = `<div class="painel previa"><header class="topo-tela"><h2>Painel de revisão</h2><span><kbd>E</kbd> fecha · só existe na prévia</span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><section class="lado">
    <h3>Ir até</h3><div class="robo-ops">${Object.entries(PATIOS).map(([k, p]) => bt('ir:' + k, p.n, k === pvAlvo)).join('')}</div>
    <h3>${RO_TIPOS[pvAlvo].n} <small>${r ? RO_ESTADOS[r.est][0] + ' · bateria ' + Math.floor(r.bat) + '%' : 'fora da base'}</small></h3><div class="robo-ops">${bt('tela', 'Abrir a tela dele')}${PROVAS[pvAlvo].map(([n], i) => bt('prova:' + i, n)).join('')}</div>
    <h3>Estados</h3><div class="robo-ops">${COMUNS.map(([n], i) => RO_TIPOS[pvAlvo].slots || !/baú/.test(n) ? bt('comum:' + i, n) : '').join('')}</div>
    <h3>Mundo</h3><div class="robo-ops">${bt('hora:.12', 'Dia')}${bt('hora:.47', 'Fim de tarde')}${bt('hora:.7', 'Noite')}${[1, 3, 8].map(v => bt('vel:' + v, `Velocidade ${v}×`, PV.vel === v)).join('')}${bt('kit', 'Encher a mochila com robôs')}${bt('refazer', 'Refazer a base')}</div></section><div hidden><div class="ficha"></div><small id="ocupado"></small></div></div>`;
}
document.head.append(el('style', '', '.painel.previa{display:block;width:min(560px,94vw)}.painel.previa .lado{margin-top:12px}.painel.previa .robo-ops button{padding:8px 13px;font-size:13px}'));
novaFrente({ nome: 'previa', tela(t) { if (t !== 'previa') return false; pvTela(); return true; }, abrir() { const p = J.j.previa; if (p) Object.assign(PV, { X: p[0], Y: p[1], Z: p[2] }); } });
$('#tela').addEventListener('click', e => {
  const b = J.tela?.t === 'previa' && e.target.closest('[data-pv]'); if (!b) return; const [f, v] = b.dataset.pv.split(':'), r = pvDe(pvAlvo); Som.tom(420, 640, .07, .14); J.mudou = true;
  if (f === 'ir') { pvAlvo = v; pvVai(PATIOS[v].vai); return pvTela(); } if (f === 'vel') { PV.vel = +v; return pvTela(); } if (f === 'hora') { J.t = +v; return; } if (f === 'kit') { pvKit(); return recado('Robôs e estações na barra'); } if (f === 'refazer') { pvBase(); fecharTela(); pvVai(PATIOS[pvAlvo].vai); return travar(); }
  if (!r) return recado('Este robô não está na base: use Refazer a base'); if (f === 'tela') { fecharTela(); return abrirTela('robo', r.k); } if (f === 'prova') PROVAS[pvAlvo][v][1](); if (f === 'comum') COMUNS[v][1](r); pvAjeita(r); fecharTela(); travar();
});
addEventListener('keydown', e => { if (e.code === 'KeyP' && !e.repeat && !e.target.matches?.('input')) { if (J.estado === 'jogo') { document.exitPointerLock?.(); abrirTela('previa'); } else if (J.tela?.t === 'previa') { fecharTela(); travar(); } } });
{ const base = simular; simular = dt => { for (let i = 0; i < PV.vel; i++) base(dt); }; } // acelerar o mundo inteiro, sem mudar as regras
{ const b = el('button', '', 'Base dos robôs'); b.type = 'button'; b.className = $('#inicio button').className; b.id = 'abrirPrevia'; b.addEventListener('click', e => { e.stopPropagation(); Som.iniciar(); pvAbrir(); }); $('#inicio button').before(b); }
{ const mao_ = desenharMaos; desenharMaos = (...a) => window.semMao || mao_(...a); const aves_ = desenharAves; desenharAves = t => window.semMao || aves_(t); } // fotos sem a mão nem as aves na frente
{ const p = passoQuadro; passoQuadro = dt => { if (!window.soFilme || window.filmando) p(dt); }; } // na gravação só andam os quadros pedidos
if (TESTE) Object.assign(window, { PV, PATIOS, PROVAS, COMUNS, pvAbrir, pvVai, pvDe, pvHostil, pvBase, PATIOS_BOSQUE: BOSQUE });
