// Testes das magias do Véu.
//   node teste-magias.mjs            só as contas, no Node, sem navegador
import { contas } from './laboratorio/magias/contas.mjs';
const PARTES = {}, falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, typeof info === 'string' ? info : JSON.stringify(info)); if (!ok) falhas.push(nome); };
const M = contas(), ANDA = 4.3, CORPO = .3, REAGE = .45, DT = 1 / 60, TIPOS = Object.keys(M.MG_PADRAO), nova = (t, o) => M.MG_nova(t, [0, 0, 0], { s: 5, dir: [0, 0, -1], ...o });
// Quem foge: parado por REAGE, depois anda a 4,3 com a mesma arrancada do jogo.
const andar = (c, alvo, dt, freia = 13) => { const x = alvo[0] - c.p[0], z = alvo[1] - c.p[2], d = Math.hypot(x, z), v = d > .05 ? ANDA : 0, k = Math.min(1, dt * freia); c.v[0] += (x / (d || 1) * v - c.v[0]) * k; c.v[1] += (z / (d || 1) * v - c.v[1]) * k; c.p[0] += c.v[0] * dt; c.p[2] += c.v[1] * dt; };

PARTES.sinais = () => {
  const s = Array.from({ length: M.MG_SINAIS }, (_, i) => M.MG_sinal(i)), a = M.MG_atlas(), b = M.MG_atlas(), cel = i => { const l = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) l.push(a.d[((i >> 2) * 64 + y) * a.L + i % 4 * 64 + x] > 127 ? 1 : 0); return l; }, C = s.map((_, i) => cel(i));
  confere('doze sinais, sem traço nulo', s.length === 12 && s.every(q => q.tracos.length > 8 && q.tracos.every(([x, y, z, w]) => Math.hypot(z - x, w - y) > .05)));
  confere('sempre os mesmos', a.d.every((v, i) => v === b.d[i])); let perto = 1; for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) { let e = 0, ou = 0; C[i].forEach((v, k) => { e += v & C[j][k]; ou += v | C[j][k]; }); perto = Math.min(perto, 1 - e / ou); }
  confere('todos diferentes entre si: o par mais parecido divide menos de 60% da tinta', perto > .4, `${Math.round((1 - perto) * 100)}%`); const tinta = C.map(l => l.reduce((a, b) => a + b) / 4096); confere('peso parecido, e nenhum encosta na borda da casa', Math.max(...tinta) / Math.min(...tinta) < 1.8 && C.every(l => l.every((v, k) => !v || (k % 64 > 1 && k % 64 < 62 && k > 128 && k < 3968))), tinta.map(v => +v.toFixed(2)));
  const g = M.MG_malha([2, 0, 1], 64), o = M.MG_malhaGrao(); confere('malhas inteiras', g.idx.length === 64 * 3 * 6 && Math.max(...g.idx) === g.p.length / 3 - 1 && o.idx.length === 24 && [g, o].every(q => q.p.length === q.n.length && q.p.length / 3 === q.uv.length / 2));
  let pior = 0; for (const d of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, -1], [.6, .64, .48], [-.3, -.9, .3]].map(v => v.map(q => q / Math.hypot(...v)))) { const [u, v] = M.MG_plano(d), e = (a, b) => a.reduce((s, q, i) => s + q * b[i], 0); pior = Math.max(pior, Math.abs(e(u, d)), Math.abs(e(v, d)), Math.abs(e(u, v)), Math.abs(Math.hypot(...u) - 1)); } confere('os eixos do anel ficam no plano dele em qualquer direção', pior < 1e-6, pior.toExponential(1));
};

PARTES.tempo = () => {
  for (const t of TIPOS) {
    const m = nova(t), l = []; let n = 0; while (n++ < 3000) { const f = M.MG_fase(m); if (l.at(-1) !== f.n) l.push(f.n); if (t === 'coroa' && n === 400) M.MG_encerra(m); if (!M.MG_anda(m, DT)) break; }
    confere(`${t}: nasce, avisa, bate e some`, l[0] === 'nasce' && l.at(-1) === 'fim' && l.indexOf('golpe') > 0 && l.indexOf('golpe') < l.indexOf('fim') && n < 3000, l.join(' › ') + ` · aviso ${M.MG_aviso(m).toFixed(2)} s · tudo ${(n * DT).toFixed(1)} s`);
  }
  confere('ritmo muda o aviso e não o golpe', Math.abs(M.MG_aviso(nova('selo', { ritmo: 1.5 })) - 1.5 * M.MG_aviso(nova('selo'))) < 1e-9 && nova('selo', { ritmo: 1.5 }).fases.find(q => q[0] === 'golpe')[1] === .25);
  const ruins = []; for (const t of TIPOS) for (const quando of [.2, 1, 2.6]) { const m = nova(t), c = { p: [0, 0, 0], h: 1.8 }; while (m.t < quando && M.MG_fase(m).n !== 'golpe') M.MG_anda(m, DT); M.MG_encerra(m); let fere = false; for (let i = 0; i < 200 && M.MG_anda(m, DT); i++) if (M.MG_acerto(m, c) || M.MG_dentro(m, c.p)) fere = true; if (fere || M.MG_fase(m).n !== 'acabou') ruins.push(t + ' em ' + quando); }
  confere('interrompida em qualquer hora, nenhuma fere, e todas acabam', !ruins.length, ruins.join());
};

PARTES.fuga = () => {
  // Selo: do pior lugar, o meio, a pé.
  { const m = nova('selo'), c = { p: [0, 0, 0], v: [0, 0], h: 1.8 }; let saiu = 0; while (M.MG_fase(m).n !== 'golpe') { if (m.t > REAGE) andar(c, [9, 0], DT); if (!saiu && !M.MG_dentro(m, c.p)) saiu = m.t; M.MG_anda(m, DT); } confere('selo: do meio dá para sair andando', saiu && M.MG_aviso(m) - saiu > .25, `sobram ${(M.MG_aviso(m) - saiu).toFixed(2)} s`); }
  // Feixe: segue quem corre em volta, trava, e quem anda de lado a partir da trava escapa.
  { let folga = 9; for (const dist of [4, 8, 14, 20]) for (const lado of [1, -1]) { const m = M.MG_nova('feixe', [0, 1.8, 0], { dir: [.5, 0, .8], s: 3 }), c = { p: [0, 0, -dist], v: [0, 0], h: 1.8 }; let t0 = 0, fora = 0, erro = 0; while (M.MG_fase(m).n !== 'golpe') { const f = M.MG_fase(m); if (f.n === 'trava') { t0 ||= m.t; if (m.t > t0 + .3) andar(c, [lado * 9, -dist], DT); } M.MG_mira(m, [c.p[0], 1, c.p[2]], DT); if (f.n === 'trava' && !erro) erro = M.MG_dentro(m, c.p) ? 1 : -1; if (t0 && !fora && !M.MG_dentro(m, c.p)) fora = m.t; M.MG_anda(m, DT); } if (erro !== 1) confere(`feixe a ${dist}: chega apontado ao alvo`, false); folga = Math.min(folga, fora ? M.MG_aviso(m) - fora : -1); }
    confere('feixe: travou, e 0,3 s depois ainda dá para sair de lado andando', folga > .05, `sobram ${folga.toFixed(2)} s no pior caso`); const m = M.MG_nova('feixe', [0, 1.8, 0], { dir: [0, 0, -1] }); m.t = 1.5; const antes = [...m.dir]; M.MG_mira(m, [9, 1, 0], .5); confere('feixe: travado, não vira mais', antes.every((v, i) => v === m.dir[i])); const c = { p: [0, 0, -5], h: 1.8 }; m.t = 2.2; confere('feixe: parede no caminho protege', !M.MG_acerto(m, c, () => true) && !!M.MG_acerto(m, c, () => false) && !M.MG_acerto(m, c)); }
  // Chuva: sempre há corredor, e quem sai da própria marca não cai em outra que esteja para bater.
  { let menor = 9, n = 99, pego = 0, total = 0; for (let s = 1; s <= 200; s++) { const m = nova('chuva', { s, alvo: [M.MG_h(s) * 6 - 3, 0, M.MG_h(s, 2) * 6 - 3] }); n = Math.min(n, m.lista.length); m.lista.forEach((a, i) => m.lista.forEach((b, j) => { if (j < i) menor = Math.min(menor, Math.hypot(a[0] - b[0], a[1] - b[1]) - 2 * m.r); }));
      const c = { p: [m.lista[0][0], 0, m.lista[0][1]], v: [0, 0], h: 1.8 }; let alvo = null; while (M.MG_fase(m).n !== 'fim') { if (m.t > REAGE) { if (!alvo || M.MG_dentro(m, [alvo[0], 0, alvo[1]])) { let d = 99; for (let a = 0; a < 48; a++) for (const r of [1.8, 2.4, 3]) { const q = [c.p[0] + Math.cos(a * .131) * r, c.p[2] + Math.sin(a * .131) * r], w = Math.hypot(q[0] - c.p[0], q[1] - c.p[2]); if (w < d && !M.MG_dentro(m, [q[0], 0, q[1]])) { d = w; alvo = q; } } } if (M.MG_dentro(m, c.p) && alvo) andar(c, alvo, DT); } if (M.MG_acerto(m, c)) pego++; M.MG_anda(m, DT); } total++; }
    confere('chuva: corredor entre todas as marcas, em 200 sorteios', menor >= 1.6 - 1e-6 && n >= 7, `menor ${menor.toFixed(2)} blocos, de ${n} a 9 marcas`); confere('chuva: sair andando da própria marca basta', pego === 0, `${pego} acertos em ${total}`); }
  // Campo: de qualquer ponto, com a abertura em qualquer ângulo e girando para os dois lados, sem correr. Foge pela linha reta até onde a abertura vai estar.
  { let pior = 9, raspou = 0, n = 0, preso = 0; for (const gira of [.32, -.32]) for (let g = 0; g < 16; g++) for (const r of [0, 1.5, 3, 4.5, 6.4]) for (let k = 0; k < (r ? 8 : 1); k++) {
      const m = nova('campo', { a0: g * Math.PI / 8, gira }), c = { p: [Math.cos(k * .785) * r, 0, Math.sin(k * .785) * r], v: [0, 0], h: 1.8 }; let saiu = 0; n++;
      while (M.MG_fase(m).n !== 'golpe' && !saiu) { const { R, a } = M.MG_campo(m), d = Math.hypot(c.p[0], c.p[2]), chega = (R - d * Math.cos(Math.atan2(c.p[2], c.p[0]) - a)) / (ANDA - 1); if (m.t > 1.2) andar(c, [Math.cos(a + gira * Math.max(0, chega) * .6) * (R + 1.5), Math.sin(a + gira * Math.max(0, chega) * .6) * (R + 1.5)], DT); const q = M.MG_arrasta(m, c.p, DT); c.p[0] += q.dx; c.p[2] += q.dz; if (q.raspa) raspou++; M.MG_anda(m, DT); if (Math.hypot(c.p[0], c.p[2]) > M.MG_campo(m).R + .6) saiu = m.t; }
      if (!saiu) preso++; else pior = Math.min(pior, M.MG_aviso(m) - saiu); }
    confere('campo: de todo ponto e com a abertura em qualquer ângulo, dá para sair andando', preso === 0 && pior > .4, `${n} fugas, reagindo 1,2 s depois; no pior caso sobram ${pior.toFixed(2)} s; ${raspou} quadros raspando`);
    let vao = 9; const m = nova('campo'); while (M.MG_fase(m).n !== 'golpe') { const q = M.MG_campo(m); vao = Math.min(vao, 2 * q.R * Math.sin(q.meio)); M.MG_anda(m, DT); } confere('campo: a abertura nunca fica mais estreita que três blocos', vao > 3, vao.toFixed(2));
    const parado = nova('campo'), c = { p: [6, 0, 0], h: 1.8 }; let pego = 0; while (M.MG_fase(parado).n !== 'fim') { const q = M.MG_arrasta(parado, c.p, DT); c.p[0] += q.dx; c.p[2] += q.dz; if (M.MG_acerto(parado, c)) pego++; M.MG_anda(parado, DT); } confere('campo: quem não faz nada leva o golpe, uma vez', pego === 1, pego); }
};

PARTES.traco = () => {
  const roda = (t, c, o = {}) => { const m = nova(t, { quantas: 2, ...o }), r = { anel: 0, fio: 0, grao: 0, luz: 0, alt: 0, finito: true, quadros: [] }; let i = 0; while (i++ < 900) { M.MG_limpa(); M.MG_desenha([m], { calmo: false, graos: true, chao: () => 0, ...c }); const { n, luzes, nAlt } = M.MG_T; for (const k of ['anel', 'fio', 'grao']) { r[k] = Math.max(r[k], n[k]); for (let j = 0; j < n[k] * M.MG_N; j++) if (!Number.isFinite(M.MG_T[k][j])) r.finito = false; } r.luz = Math.max(r.luz, luzes.length); r.alt = Math.max(r.alt, nAlt); if (luzes.some(l => ![...l.p, ...l.cor, l.raio, l.forca].every(Number.isFinite))) r.finito = false; r.quadros.push([n.anel, n.fio, n.grao, luzes.length]); if (t === 'coroa' && i === 300) M.MG_encerra(m); if (!M.MG_anda(m, 1 / 30)) break; } return r; };
  const teto = {}; for (const t of TIPOS) { const r = roda(t); for (const k in M.MG_TETO) teto[k] = Math.max(teto[k] || 0, r[k]); confere(`${t}: tudo finito, dentro do teto`, r.finito && r.anel > 2 && Object.entries(M.MG_TETO).every(([k, v]) => r[k] < v * .6) && r.alt < 60, `anéis ${r.anel}, fios ${r.fio}, grãos ${r.grao}, luzes ${r.luz}, linhas de chão ${r.alt}`);
    const semGrao = roda(t, { graos: false }), calmo = roda(t, { calmo: true }); const ate = Math.ceil(M.MG_aviso(nova(t)) * 30), igual = l => l.quadros.slice(0, ate).every((q, i) => q[0] === r.quadros[i][0] && q[1] === r.quadros[i][1]); confere(`${t}: o aviso é o mesmo sem partículas e com movimento reduzido`, ate > 20 && igual(semGrao) && igual(calmo), ate + ' quadros'); }
  // Desenho e dano no mesmo lugar: a linha de fora do selo é a beira do golpe.
  { const m = nova('selo'); m.t = 1; M.MG_limpa(); M.MG_desenha([m], { chao: () => 0 }); const b = M.MG_T.anel, fora = b[3] + b[20] / 2; confere('selo: a linha de fora é a beira do golpe', Math.abs(fora - m.r) < .06 && M.MG_dentro(m, [fora - .06, 0, 0]) && !M.MG_dentro(m, [m.r + .01, 0, 0]), fora.toFixed(2)); }
  // Chão em degraus: o anel copia a altura.
  { const m = nova('selo'); m.t = 1; M.MG_limpa(); M.MG_desenha([m], { chao: (x) => x > 1 ? 1 : 0 }); const a = [...M.MG_T.alt.slice(0, 41)]; const y = a.map(v => v + M.MG_T.anel[1]); confere('o anel sobe o degrau, sempre um pouco acima do chão', Math.abs(Math.min(...y) - .07) < 1e-6 && Math.abs(Math.max(...y) - 1.07) < 1e-6, [Math.min(...y), Math.max(...y)]); } M.MG_limpa();
};

PARTES.luzes = () => {
  let v = [], maior = 0, salto = 0, ant = new Map(); const pede = t => Array.from({ length: 9 }, (_, i) => ({ id: i, p: [Math.sin(t * .7 + i) * 12, 1, i * 3 - 12], raio: 10, cor: [1, 1, 1], forca: i % 4 === Math.floor(t) % 4 ? 2 : .4 }));
  for (let i = 0; i < 1200; i++) { v = M.MG_vagas(v, pede(i / 60), [0, 1, 0], 1 / 60); maior = Math.max(maior, v.length); for (const l of v) { salto = Math.max(salto, Math.abs(l.k - (ant.get(l.id) || 0))); } ant = new Map(v.map(l => [l.id, l.k])); }
  confere('nunca passam de quatro luzes, com nove pedidas', maior === M.MG_LUZES && new Set(v.map(l => l.id)).size === v.length, maior); confere('nenhuma acende ou apaga de um quadro para o outro', salto < .3, salto.toFixed(2)); for (let i = 0; i < 60; i++) v = M.MG_vagas(v, [], [0, 1, 0], 1 / 60); confere('sem pedido, todas apagam', v.length === 0);
};

const quais = process.argv.slice(2); for (const [k, f] of Object.entries(PARTES)) if (!quais.length || quais.includes(k)) { console.log('\n' + k); await f(); }
console.log(falhas.length ? `\n${falhas.length} falha(s): ${falhas.join('; ')}` : '\nTudo certo.'); process.exitCode = falhas.length ? 1 : 0;
