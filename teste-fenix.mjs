// Testes da Fênix de Obsidiana. As partes do Node rodam o código do jogo sem navegador; portas 9651 a 9659 ficam para as que abrem o Edge.
//   node teste-fenix.mjs            tudo o que é Node, uma parte por processo, duas por vez
//   node teste-fenix.mjs arena      só uma ou mais partes
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const PARTES = {}, falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, typeof info === 'string' ? info : JSON.stringify(info)); if (!ok) falhas.push(nome); }, req = createRequire(import.meta.url);

/* ---------- arena: só o núcleo ---------- */
const nucleo = () => { const N = req('./src/nucleo.js'), LISTA = req('./src/frentes.js'); return { N, LISTA, F: LISTA.find(f => f.nome === 'fenix') }; }, ctx = (N, g, seed, livre = () => true) => ({ ...g, seed, livre, acaso: N.acaso, MAR: N.MAR, BIOMA: N.BIOMA });
// Blocos de uma cratera inteira, com o mapa de quem pisa onde.
function bloco(N, g, l, raio = 5) { const m = new Map(), cx = l.x >> 4, cz = l.z >> 4; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) m.set((cx + a) + ',' + (cz + b), g.gerar(cx + a, cz + b)); return Object.assign((x, y, z) => m.get((x >> 4) + ',' + (z >> 4))?.b[x & 15 | (z & 15) << 4 | y << 8] ?? 1, { m }); }
const anda = (N, em) => (x, y, z) => N.SOLIDO[em(x, y - 1, z)] && !N.SOLIDO[em(x, y, z)] && !N.SOLIDO[em(x, y + 1, z)] && !N.LAVA[em(x, y, z)];
// Tudo o que se alcança a pé, na ida e na volta: um bloco por vez, com espaço para a cabeça.
function alcance(N, em, inicio) {
  const pisa = anda(N, em), visto = new Set([inicio.join()]), fila = [inicio]; while (fila.length) { const [x, y, z] = fila.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let d = 1; d >= -1; d--) { const p = [x + a, y + d, z + b]; if (!pisa(...p) || d === 1 && N.SOLIDO[em(x, y + 2, z)] || d < 0 && N.SOLIDO[em(x + a, y + 1, z + b)]) continue; const k = p.join(); if (!visto.has(k)) { visto.add(k); fila.push(p); } break; } }
  return visto;
}
const crateras = (N, F, seeds, raio = 6) => seeds.flatMap(seed => { const g = N.gerador(seed); return F.craterasPerto(ctx(N, g, seed), 0, 0, raio).map(l => ({ seed, g, l })); });

PARTES.arena = () => {
  const { N, F, LISTA } = nucleo(), { B, SOLIDO, LAVA } = N, SEEDS = [2024, 5, 77, 901], todas = crateras(N, F, SEEDS), com = todas.filter(c => c.l.tem);
  confere('vulcões achados sem percorrer o mapa, os mesmos da contagem direta', SEEDS.every(seed => { const g = N.gerador(seed), v = new Set(); for (let x = -2880; x < 3360; x += 60) for (let z = -2880; z < 3360; z += 60) { const c = g.coluna(x, z); if (c.centro && c.bio === 7) v.add(c.centro.join()); } return v.size === todas.filter(c => c.seed === seed).length && todas.every(c => c.seed !== seed || v.has(c.l.k)); }), `${todas.length} em quatro mundos`);
  const prop = com.length / todas.length; confere('uma cratera em três tem Fênix', prop > .22 && prop < .45, `${com.length} de ${todas.length}, ${(prop * 100).toFixed(0)}%`);
  confere('sem Fênix, o vulcão fica como era', (() => { const c = todas.find(c => !c.l.tem), i = LISTA.indexOf(F), a = c.g.gerar(c.l.x >> 4, c.l.z >> 4).b; LISTA.splice(i, 1); try { return Buffer.compare(Buffer.from(a), Buffer.from(N.gerador(c.seed).gerar(c.l.x >> 4, c.l.z >> 4).b)) === 0; } finally { LISTA.splice(i, 0, F); } })());
  let pior = 0, ruins = [], alturas = []; for (const { seed, g, l } of com.slice(0, 8)) {
    const em = bloco(N, g, l), P = l.y, [ix, iz] = F.em(l, F.RAMPA, 13).map(Math.round), v = alcance(N, em, [ix, P, iz]), longe = [...v].reduce((m, k) => { const [x, , z] = k.split(',').map(Number); return Math.max(m, Math.hypot(x - l.x, z - l.z)); }, 0), foi = (x, y, z) => v.has([Math.round(x), y, Math.round(z)].join()), onde = `${seed} ${l.k}`;
    if (longe < 66) ruins.push([onde, 'a rampa não chega à praia', longe]);
    for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; let ok = false; for (let r = 11; r < 19; r += .5) { const [x, z] = F.em(l, a, r); for (let q = 0; q <= 2; q++) ok ||= foi(x, P + q, z); } if (!ok) ruins.push([onde, 'anel cortado em ' + i * 5]); }
    for (const p of l.pousos) if (!foi(p.x - .5, P + 2, p.z - .5)) ruins.push([onde, 'pouso fora de alcance']);
    for (const b of F.LINGUAS) { const [x, z] = F.em(l, b, 5.4); if (!foi(x, P - 1, z)) ruins.push([onde, 'língua fora de alcance']); }
    // Magma: de qualquer célula, a que distância fica uma beira na mesma altura? E nada de lava solta no anel, nem buraco embaixo dele.
    const lava = [], beira = []; for (let x = l.x - 12; x <= l.x + 12; x++) for (let z = l.z - 12; z <= l.z + 12; z++) if (LAVA[em(x, P - 2, z)]) lava.push([x, z]); else if (anda(N, em)(x, P - 1, z)) beira.push([x, z]);
    if (lava.length < 90) ruins.push([onde, 'lago pequeno', lava.length]); for (const [x, z] of lava) { const d = Math.min(...beira.map(([a, b]) => Math.hypot(a - x, b - z))); pior = Math.max(pior, d); if (em(x, P - 1, z)) ruins.push([onde, 'magma tampado']); }
    for (let x = l.x - 24; x <= l.x + 24; x++) for (let z = l.z - 24; z <= l.z + 24; z++) { const r = Math.hypot(x - l.x, z - l.z); if (r > 9.6 && r < 21) for (let q = -6; q < 5; q++) { const id = em(x, P + q, z); if (LAVA[id]) ruins.push([onde, 'lava no anel', x, q, z]); if (q < -2 && !SOLIDO[id]) ruins.push([onde, 'oco sob o anel', x, q, z]); } if (r < 18) for (let q = 6; q < 22; q++) if (em(x, P + q, z)) ruins.push([onde, 'pedra no ar', x, q, z]); }
    // Parede em volta: fora da rampa, nenhum passo leva para fora do anel.
    for (let i = 0; i < 180; i++) { const a = i * Math.PI / 90, [x, z] = F.em(l, a, 20.6).map(Math.floor), { u, v } = F.naRampa(l, x, z); if (u > 0 && Math.abs(v) < 4) continue; if (!SOLIDO[em(x, P + 1, z)]) ruins.push([onde, 'falha na borda em ' + i * 2]); }
    alturas.push(Math.max(...[...em.m.values()].map(c => c.topo)));
  }
  confere('sobe a pé pela rampa, dá a volta no anel e alcança os três pousos e as três línguas', !ruins.length, ruins.slice(0, 6)); confere('no magma, a saída fica a no máximo 3,3 blocos', pior <= 3.3, pior.toFixed(2)); confere('o topo devolvido cobre os chifres', alturas.every(t => t >= 36 + 26 + 16 && t < 95), alturas);
};

// O que a frente não pode mudar: ordem dos chunks, obra do jogador, relevo antigo, custo e números de bloco.
PARTES.terreno = () => {
  const { N, F, LISTA } = nucleo(), com = crateras(N, F, [2024], 3).filter(c => c.l.tem);
  { const { seed, l } = com[0], cx = l.x >> 4, cz = l.z >> 4, L = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) L.push([a, b]); const junta = o => { const g = N.gerador(seed); return new Map(o.map(([a, b]) => [a + ',' + b, g.gerar(cx + a, cz + b).b])); }, A = junta(L), C = junta([...L].reverse()); confere('a mesma cratera em qualquer ordem de chunk', [...A].every(([k, b]) => Buffer.compare(Buffer.from(b), Buffer.from(C.get(k))) === 0));
    const i = LISTA.indexOf(F); LISTA.splice(i, 1); let cru; try { cru = junta(L); } finally { LISTA.splice(i, 0, F); } const [ox, oz] = F.em(l, F.RAMPA, 40).map(v => Math.floor(v) >> 4), g = N.gerador(seed, 3, [N.chave(ox, oz)]); confere('com obra em qualquer ponto da área, nada muda', L.every(([a, b]) => Buffer.compare(Buffer.from(g.gerar(cx + a, cz + b).b), Buffer.from(cru.get(a + ',' + b))) === 0) && [...A].some(([k, b]) => Buffer.compare(Buffer.from(b), Buffer.from(cru.get(k))))); }
  confere('relevo antigo não tem cratera', [1].every(v => !F.craterasPerto(ctx(N, N.gerador(2024, v), 2024), 0, 0, 3).length));
  { const mede = (g, x, z) => { const t = process.cpuUsage().user; for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) g.gerar((x >> 4) + a, (z >> 4) + b); return (process.cpuUsage().user - t) / 64e3; }, med = l => l.sort((a, b) => a - b)[l.length >> 1], i = LISTA.indexOf(F), { seed, l } = com[0]; mede(N.gerador(seed), 0, 0);
    for (const [nome, x, z] of [['lugar comum', 8, 8], ['cratera', l.x, l.z]]) { const c = [], s = []; for (let k = 0; k < 5; k++) { c.push(mede(N.gerador(seed), x, z)); LISTA.splice(i, 1); s.push(mede(N.gerador(seed), x, z)); LISTA.splice(i, 0, F); } const a = med(c), b = med(s); confere(`${nome}: menos de 0,6 ms a mais por chunk`, a - b < .6, `${b.toFixed(2)} → ${a.toFixed(2)} ms de CPU`); } }
  confere('nenhum bloco novo e uma textura só', N.blocos.length === 251 && F.texturas.length === 1, [N.blocos.length, N.TEX.length]);
};

/* ---------- modelo: o jogo aberto no Node ---------- */
PARTES.modelo = async () => {
  const { jogo } = await import('./laboratorio/fenix/nodo.mjs'), { POSES, posar } = await import('./laboratorio/fenix/poses.mjs'), T = await jogo(), v = new T.THREE.Vector3(), F0 = T.prepararModelo(T.ESCULPIDOS.fenix), juntas = Object.entries(F0.juntas);
  const tris = juntas.reduce((s, [, k]) => s + F0.partes[k].tris.length, 0), malhas = Object.keys(F0.partes).length; confere('até 12 mil triângulos e 30 malhas', tris < 12000 && malhas <= 30, { tris, malhas, juntas: juntas.length });
  confere('nenhum vértice inválido nem na origem', Object.values(F0.partes).every(p => { const a = p.g.attributes.position.array; for (let i = 0; i < a.length; i += 3) if (![a[i], a[i + 1], a[i + 2]].every(Number.isFinite) || Math.hypot(a[i], a[i + 1], a[i + 2]) < 1e-4) return false; return true; }));
  // Extremos de um conjunto de juntas, no mundo.
  const caixa = (F, quais) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const [j, k] of juntas) if (quais.test(j)) { const a = F.partes[k].g.attributes.position; for (let i = 0; i < a.count; i++) { v.fromArray(a.array, i * 3).applyMatrix4(F.M[j]).toArray().forEach((q, e) => { lo[e] = Math.min(lo[e], q); hi[e] = Math.max(hi[e], q); }); } } return { lo, hi }; };
  const r = {}, ruins = []; for (const [nome, p] of Object.entries(POSES)) for (const t of [p.t ?? 1.5, (p.t ?? 1.5) + .37, (p.t ?? 1.5) + 1.1]) { const { F } = posar(T, p, t), tudo = caixa(F, /./); if (![...tudo.lo, ...tudo.hi].every(Number.isFinite)) ruins.push([nome, t, 'número inválido']);
    if (p.q.voa || p.q.cai) { r[nome] = tudo.hi.map((q, e) => +(q - tudo.lo[e]).toFixed(1)); continue; } const pes = caixa(F, /^pe/), cauda = caixa(F, /^(ra|ol)/), asa = caixa(F, /^(p\d|s\d|t\d|um|ul|ma)/); r[nome] = { alto: +tudo.hi[1].toFixed(1), pe: +pes.lo[1].toFixed(2), cauda: +cauda.lo[1].toFixed(2), asa: +asa.lo[1].toFixed(2), largo: +(tudo.hi[0] - tudo.lo[0]).toFixed(1) };
    if (Math.abs(pes.lo[1]) > .12) ruins.push([nome, t, 'pé fora do chão', pes.lo[1]]); if (cauda.lo[1] < -.25 || cauda.lo[1] > .7) ruins.push([nome, t, 'cauda', cauda.lo[1]]); if (asa.lo[1] < (p.q.cansa ? -1.2 : -.35)) /* o pouso fica dois blocos acima do anel: a ponta da asa caída passa da borda dele */ ruins.push([nome, t, 'asa no chão', asa.lo[1]]); }
  confere('pés no chão, cauda arrastando e asas fora da pedra em toda pose pousada', !ruins.length, ruins.slice(0, 5)); confere('porte de colosso: mais de 8 blocos de altura e de 20 de asa a asa', r.pousada.alto > 8 && r.abre.largo > 20, r);
  // O diário e o ovo do Construtor usam o modelo sem luta; na luta, o corpo e os pedaços só aparecem pela frente.
  const e = {}, m = { t: 'fenix', p: [0, 0, 0], fase: 0, chao: true }; confere('sem luta, o modelo aparece', !F0.pose(T.estadoVisual(m, 0, () => 1), m, 0, F0.por, F0.M)); void e; const c = { ...m, ch: { lugar: {}, pose: {} } }, d = { ...m, de: c }; confere('na luta e nos pedaços, o desenho comum fica escondido', [c, d].every(q => Object.keys(F0.pose(T.estadoVisual(q, 0, () => 1), q, 0, F0.por, F0.M) || {}).length === juntas.length));
};

/* ---------- quem chama ---------- */
const pedidas = process.argv.slice(2);
if (pedidas.length === 1) { await PARTES[pedidas[0]](); if (falhas.length) { console.log(falhas.length + ' falha(s)'); process.exitCode = 1; } }
else { const fila = pedidas.length ? pedidas : Object.keys(PARTES), eu = fileURLToPath(import.meta.url), ruins = []; const linha = async () => { for (let p; p = fila.shift();) await new Promise(f => { let s = ''; const c = spawn(process.execPath, [eu, p], { windowsHide: true }); c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('close', k => { console.log(`== ${p}\n${s}`); if (k) ruins.push(p); f(); }); }); }; await Promise.all([linha(), linha()]); console.log(ruins.length ? 'com falha: ' + ruins.join(', ') : 'tudo passou'); process.exitCode = ruins.length ? 1 : 0; }
