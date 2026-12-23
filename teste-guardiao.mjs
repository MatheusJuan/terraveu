// Testes do Guardião do Véu.
//   node teste-guardiao.mjs          no Node, sem navegador: lugar terreno pares
//   node teste-guardiao.mjs jogo     no Edge, sem janela, portas 9681 a 9689 (uma parte por vez): selo luta salva antigo comuns
import { createRequire } from 'node:module'; import { contas } from './laboratorio/magias/contas.mjs';
const PARTES = {}, falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, typeof info === 'string' ? info : JSON.stringify(info)); if (!ok) falhas.push(nome); };
const pede = createRequire(import.meta.url), N = pede('./src/nucleo.js'), FR = pede('./src/frentes.js'), F = FR.find(f => f.nome === 'guardiao'), CHF = FR.find(f => f.nome === 'chefes');
const mundo = (seed, versao = 3, protege = []) => { const g = N.gerador(seed, versao, protege), guarda = new Set(protege); return { ...g, seed, sorteio: N.sorteio, mistura: N.mistura, MAR: N.MAR, BIOMA: N.BIOMA, livre: (x, z, r) => { for (let a = x - r >> 4; a <= x + r >> 4; a++) for (let b = z - r >> 4; b <= z + r >> 4; b++) if (guarda.has(N.chave(a, b))) return false; return true; } }; };

PARTES.lugar = () => {
  for (const versao of [3, 1]) {
    let n = 0, area = 0, pior = { sino: 1e9, toca: 1e9, mina: 1e9, obra: 1e9, gruta: 1e9 }, bio = {}; const perto = [];
    for (const seed of [2024, 77, 5, 11]) { const g = mundo(seed, versao), l = F.perto(g, 0, 0, 3); n += l.length; area += (7 * F.REG) ** 2; perto.push(Math.min(...l.map(o => Math.hypot(o.x, o.z)))); for (const o of l) { const d = q => Math.hypot(q.x - o.x, q.z - o.z), m = (k, L) => { for (const q of L) pior[k] = Math.min(pior[k], q); }; m('sino', CHF.sinosPerto(g, o.x, o.z).map(d)); m('toca', CHF.tocasPerto(g, o.x, o.z).map(t => CHF.longeDa(t, o.x, o.z))); m('mina', g.minasPerto(o.x, o.z).map(d)); m('obra', g.estruturasPerto(o.x, o.z).map(d)); m('gruta', g.cavernasPerto(o.x, o.z).map(s => Math.hypot(s.ent[0] - o.x, s.ent[2] - o.z))); const b = N.NOME_BIOMA[g.coluna(o.x, o.z).bio]; bio[b] = (bio[b] || 0) + 1; } }
    const lado = Math.sqrt(area / n); confere(`relevo ${versao}: raro, e existe em toda semente`, n > 8 && lado > 500 && perto.every(v => v < 1600), `${n} em 4 sementes, um a cada ${Math.round(lado)} blocos de lado; o mais perto do início: ${perto.map(Math.round).join(', ')}; ${JSON.stringify(bio)}`);
    confere(`relevo ${versao}: longe de sino, toca, mina, obra e entrada de caverna`, pior.sino > 40 && pior.toca > 20 && pior.mina >= 40 && pior.obra >= 34 && pior.gruta >= 44, Object.entries(pior).map(([k, v]) => k + ' ' + Math.round(v)).join(', '));
  }
};
PARTES.terreno = () => {
  let total = 0, buracos = 0, tetos = 0, entra = 0, troncos = 0, mudou = 0, fora = []; for (const seed of [2024, 77]) for (const o of F.perto(mundo(seed), 0, 0, 2).slice(0, 4)) {
    const g = N.gerador(seed, 3), cs = new Map(), bl = (x, y, z) => { const k = (x >> 4) + ',' + (z >> 4); let c = cs.get(k); if (!c) cs.set(k, c = g.gerar(x >> 4, z >> 4)); return (c.b || c)[(x & 15) | (z & 15) << 4 | y << 8]; }; total++;
    for (let a = -17; a <= 17; a++) for (let b = -17; b <= 17; b++) { const d = Math.hypot(a, b); if (d > 15) continue; const { u, v } = F.noObs(o, o.x + a, o.z + b), pilar = F.PILARES.some(([p, q]) => Math.abs(u - p) <= 1 && Math.abs(v - q) <= 1); if (!N.SOLIDO[bl(o.x + a, o.y, o.z + b)]) buracos++; if (!pilar) for (let q = 1; q <= 5; q++) if (N.SOLIDO[bl(o.x + a, o.y + q, o.z + b)]) tetos++; for (let q = 1; q < 20; q++) if (N.blocos[bl(o.x + a, o.y + q, o.z + b)].tronco) troncos++; }
    // Do chão natural até a arena, andando em linha reta e subindo no máximo um bloco por passo.
    let y = null, ok = true; for (let u = 36; u >= 12; u--) { const v = 2, X = o.x + u * o.dx - v * o.dz, Z = o.z + u * o.dz + v * o.dx; let t = y === null ? N.H - 2 : Math.ceil(y) + 3; while (t > 2 && !(N.colisao[bl(X, t - 1, Z)].length)) t--; const alto = t - 1 + Math.max(0, ...N.colisao[bl(X, t - 1, Z)].map(c => c[4])); if (y !== null && Math.abs(alto - y) > 1.01) { ok = false; fora.push([seed, o.x, o.z, u, +(alto - y).toFixed(1)]); } y = alto; } if (ok && Math.abs(y - o.y - 1) < .01) entra++; else fora.push([seed, o.x, o.z, 'chegou a', y - o.y - 1]);
  }
  confere('piso inteiro, sem árvore e com cinco blocos livres por cima', !buracos && !tetos && !troncos, { total, buracos, tetos, troncos }); confere('a entrada se alcança a pé', entra === total, fora.length ? fora.slice(0, 4) : `${entra} de ${total}`);
  // Terreno já construído não muda: com os chunks protegidos, a ruína não nasce e o resto fica igual ao do jogo sem ela.
  { const o = F.perto(mundo(2024), 0, 0, 2)[0], P = []; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) P.push(N.chave((o.x >> 4) + a, (o.z >> 4) + b)); const g = N.gerador(2024, 3, P), cx = o.x >> 4, cz = o.z >> 4, c = g.gerar(cx, cz), b = c.b || c; for (const id of b) if (N.blocos[id].k === 'lume' || N.blocos[id].k === 'basalto') mudou++; confere('onde já se construiu, nada nasce', mudou === 0 && !F.perto(mundo(2024, 3, P), o.x, o.z, 0).some(q => q.x === o.x), mudou); }
  confere('nenhum bloco nem textura a mais', N.blocos.length === 251 && !F.texturas, N.blocos.length);
};

/* ---------- pares: há sempre por onde sair? ---------- */
const M = contas(['80-guardiao-a-plano.js'], ['GU_GOLPES', 'GU_ORDEM', 'GU_PROIBIDOS', 'GU_poe', 'GU_RAIO', 'GU_faseDe', 'GU_FASES']), PASSO = .13, CEL = .5, LADO = 64, REAGE = .5, RETO = [-1, 1, -LADO, LADO], em = i => (i - LADO / 2 + .5) * CEL;
const LIVRE = Array.from({ length: LADO * LADO }, (_, k) => { const x = em(k % LADO), z = em(k / LADO | 0); return Math.hypot(x, z) < M.GU_RAIO + .2 && !F.PILARES.some(([a, b]) => Math.abs(x - a) < 1.8 && Math.abs(z - b) < 1.8); });
// Espalha quem anda por toda casa que não fere, passo a passo. A diagonal só vale um passo sim, outro não: dá de 3,8 a 4,3 blocos por segundo conforme a direção, e o jogo dá 4,3 em todas.
function foge(magias, de, ate, v, parado) {
  for (let t = de; t < ate - 1e-6; t += PASSO) {
    const n = new Uint8Array(LADO * LADO); for (let k = 0; k < v.length; k++) if (v[k]) { n[k] = 1; if (t >= parado || magias.some(m => m.nasce0 < parado - REAGE - .01 && (m.t = t - m.nasce0, M.MG_dentro(m, [em(k % LADO), 0, em(k / LADO | 0)])))) for (const q of Math.round(t / PASSO) % 2 ? RETO : [...RETO, -LADO - 1, 1 - LADO, LADO - 1, LADO + 1]) if (LIVRE[k + q]) n[k + q] = 1; } // surpreso, só anda quem já fugia de outra magia
    for (const m of magias) { m.t = m.idade = t - m.nasce0; const f = M.MG_fase(m); if (f.n !== 'golpe' && f.n !== 'puxa' && f.n !== 'trava') continue; const puxa = []; for (let k = 0; k < n.length; k++) { if (!n[k]) continue; const p = [em(k % LADO), 0, em(k / LADO | 0)]; m.pegou.clear(); if (M.MG_acerto(m, { p, h: 1.8 })) n[k] = 0; else if (m.tipo === 'campo') { const a = M.MG_arrasta(m, p, PASSO); if (a.raspa) n[k] = 0; else if (a.dx || a.dz) { n[k] = 0; puxa.push(p[0] + a.dx, p[2] + a.dz); } } }
      for (let i = 0; i < puxa.length; i += 2) { const X = puxa[i] / CEL + LADO / 2 - .5, Z = puxa[i + 1] / CEL + LADO / 2 - .5, h = M.MG_h(t * 8, X * 31 + Z), w = M.MG_h(t * 8 + 3, Z * 17 + X); n[Math.floor(X) + (h < X - Math.floor(X)) + (Math.floor(Z) + (w < Z - Math.floor(Z))) * LADO] = 1; } }
    v = n; if (!v.includes(1)) return null; }
  return v;
}
// Uma jogada inteira contra quem reage: cada magia nasce mirada em quem foge, em qualquer casa onde ele possa estar naquela hora, e o feixe trava nele do mesmo jeito.
// Depois de cada surpresa ele leva meio segundo para reagir (0,3 s na trava, que os anéis já anunciavam). Devolve o menor número de casas a salvo no fim; zero é preso.
const CASAS = 7;
function prova(golpe, fase, s, alvo, chefe, tempos) {
  const L = (tempos || M.GU_GOLPES[golpe].magias).map(([k, t], i) => ({ t, tipo: 'nasce', k, i })), centro = [0, 0, 0], casa = p => Math.round(p[0] / CEL + LADO / 2 - .5) + Math.round(p[2] / CEL + LADO / 2 - .5) * LADO, um = k => { const v = new Uint8Array(LADO * LADO); v[k] = 1; return v; }, ponto = k => [em(k % LADO), 0, em(k / LADO | 0)];
  const corre = (magias, fila, t, v, parado) => {
    const e = fila[0], fim = Math.max(t, ...magias.map(m => m.nasce0 + M.MG_aviso(m) + m.fases.find(q => q[0] === 'golpe')[1])) + .1, ate = e ? Math.max(t, Math.ceil(e.t / PASSO) * PASSO) : fim; v = foge(magias, t, ate, v, parado); if (!v) return 0; if (!e) return v.reduce((a, b) => a + b, 0); const resto = fila.slice(1); if (e.k === 'portal') return corre(magias, resto, ate, v, parado);
    const vivos = []; v.forEach((q, k) => q && vivos.push(k)); let pior = 1e9; const salto = Math.max(1, Math.floor(vivos.length / CASAS));
    for (let i = Math.floor(salto / 2) % vivos.length; i < vivos.length && pior; i += salto) {
      const k = vivos[i], p = ponto(k); let m; if (e.tipo === 'trava') { const d = [p[0] - e.m.p[0], 1 - e.m.p[1], p[2] - e.m.p[2]], n = Math.hypot(...d); if (n < 2.5) continue; m = { ...e.m, dir: d.map(q => q / n) }; pior = Math.min(pior, corre(magias.map(q => q === e.m ? m : q), resto, ate, um(k), ate + .3)); continue; }
      const [lugar, o] = M.GU_poe(e.k, { centro, chefe, alvo: p, fase, s: s + e.i, i: e.i }); m = M.MG_nova(e.k, lugar, o); m.nasce0 = ate; pior = Math.min(pior, corre([...magias, m], e.k === 'feixe' ? [...resto, { t: ate + m.para, tipo: 'trava', m }].sort((a, b) => a.t - b.t) : resto, ate, um(k), e.k === 'feixe' ? parado : Math.max(parado, ate + REAGE))); // o feixe que começa a carregar não interrompe quem já corre: a surpresa dele é a trava
    }
    return pior;
  };
  return corre([], L, 0, um(casa(alvo)), 0);
}
PARTES.pares = () => {
  const casos = (g, n, fase, tempos) => { let pior = 1e9, preso = 0; for (let s = 1; s <= n; s++) { const a = M.MG_h(s, 1) * 6.283, r = Math.sqrt(M.MG_h(s, 2)) * 13, b = M.MG_h(s, 3) * 6.283, q = M.MG_h(s, 4) * 9; let alvo = [Math.cos(a) * r, 0, Math.sin(a) * r], k = Math.round(alvo[0] / CEL + LADO / 2 - .5) + Math.round(alvo[2] / CEL + LADO / 2 - .5) * LADO; if (!LIVRE[k]) alvo = [alvo[0] * .5, 0, alvo[2] * .5]; const v = prova(g, fase, s * 13, alvo, [Math.cos(b) * q, 0, Math.sin(b) * q], tempos); if (!v) preso++; pior = Math.min(pior, v); } return { pior, preso, n }; };
  const usa = new Set(M.GU_ORDEM.flat()); confere('toda magia aparece na luta, e a fase final só tem pares', ['selo', 'feixe', 'chuva', 'portal', 'campo'].every(t => [...usa].some(g => M.GU_GOLPES[g].magias.some(q => q[0] === t))) && M.GU_ORDEM[2].every(g => g.includes('+')) && M.GU_ORDEM.flat().every(g => !M.GU_PROIBIDOS.includes(g)), [...usa]);
  for (const g of usa) { const fase = M.GU_ORDEM.findLastIndex(l => l.includes(g)), r = casos(g, g === 'selos' || g.includes('+') ? 14 : 30, fase); confere(`${g}: sempre há saída andando`, r.preso === 0, r.pior > 1e8 ? 'só criaturas' : `presos ${r.preso} de ${r.n}; no pior caso restam ${r.pior} casas de meio bloco a salvo`); }
  let pega = 0; for (const g of M.GU_PROIBIDOS) { const [a, b] = g.split('+'), r = [2.4, 3.2, 4].map(t => casos(g, 7, 2, [[a, 0], [b, t]]).preso); if (r.some(q => q)) pega++; console.log('       proibido', g, `prende em ${r.join(', ')} de 7, com o segundo aos 2,4, 3,2 e 4 s`); } confere('a prova acusa todo par proibido', pega === M.GU_PROIBIDOS.length, `${pega} de ${M.GU_PROIBIDOS.length}`);
  // Golpes de uma mesma jogada não caem dentro da imunidade de 0,55 s que segue um dano: o fraco não protege do forte.
  for (const g of M.GU_ORDEM[2]) { const l = M.GU_GOLPES[g].magias.filter(q => q[0] !== 'portal').map(([t, t0], i) => { const [p, o] = M.GU_poe(t, { centro: [0, 0, 0], chefe: [0, 0, 0], alvo: [5, 0, 0], fase: 2, s: 3, i }); return t === 'chuva' ? null : t0 + M.MG_aviso(M.MG_nova(t, p, o)); }).filter(Boolean).sort((a, b) => a - b); if (l.length > 1) confere(`${g}: os golpes ficam a mais de 0,6 s um do outro`, l[1] - l[0] > .6, (l[1] - l[0]).toFixed(2) + ' s'); }
};

const quais = process.argv.slice(2), JOGO = {}; for (const [k, f] of Object.entries({ ...PARTES, ...JOGO })) if (quais.length ? quais.includes(k) || quais.includes('jogo') && JOGO[k] : PARTES[k]) { console.log('\n' + k); await f(); }
console.log(falhas.length ? `\n${falhas.length} falha(s): ${falhas.join('; ')}` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
