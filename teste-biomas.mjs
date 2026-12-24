// Testes da fauna dos biomas novos. Tudo no Node, com o jogo inteiro e sem navegador: não prova imagem, som nem custo de vídeo.
//   node teste-biomas.mjs nascer [semente...]   quem nasce onde, com o povoar() de verdade e um juiz que refaz a conta por fora; sem semente: terra, 2024, 7 e abc
//   node teste-biomas.mjs jeito [criatura...]   comportamento de cada uma
//   node teste-biomas.mjs forma [criatura...]   poses: sem salto com uma hora de relógio, nada abaixo do chão, tamanho
//   node teste-biomas.mjs regras                blocos, texturas, limites de população, Calmo, relevo antigo e as onze aprovadas intactas
import { jogo } from './laboratorio/fenix/nodo.mjs';
const [parte, ...args] = process.argv.slice(2), falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, typeof info === 'string' ? info : JSON.stringify(info)); if (!ok) falhas.push(nome); };
export const NOVAS = ['ra', 'salamandra', 'eremita', 'peixelume'];
const PEIXE = k => k === 'peixelume'; // é peixe da lista PEIXES: não nasce como criatura
const T = await jogo(), { J, R, Nucleo: N, MOB } = T, { BIOMA, MAR, blocos, NIVEL, SOLIDO, B } = N; const hora = noite => { R.noite = noite ? 1 : 0; R.dia = noite ? 0 : 1; J.t = noite ? .72 : .2; };
const acha = (f, passo = 8, max = 170, pula = 0) => { for (let r = 0; r < max; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]) { const x = a * passo, z = b * passo, c = J.g.coluna(x, z); if (f(c, x, z) && pula-- <= 0) return [x, z, c]; } return null; };
const topo = (x, z) => { let y = N.H - 2; while (y > 1 && !SOLIDO[J.m.get(x, y, z)] && !NIVEL[J.m.get(x, y, z)]) y--; return y + 1; };
function ir(x, z, y) { T.perto(x, z, 4); const j = J.j; j.p = [x + .5, y ?? topo(x, z) + .01, z + .5]; j.v = [0, 0, 0]; j.vida = 20; j.inv0 = 0; J.mobs.length = 0; return j; }
// Lugares por fora das regras: contas próprias, sem usar nada com prefixo BI_.
const brejo = c => c.bio === BIOMA.PRAIA && !c.mar && !c.frio && (c.pesos?.[1] || 0) > .5, LUGARES = {
  'beira do brejo': c => brejo(c) && c.h === MAR - 1, 'lodo do pântano': c => c.bio === BIOMA.TOXICO && c.poca, 'pântano seco': c => c.bio === BIOMA.TOXICO && c.tox < .4 && !c.poca, 'ilha vulcânica': c => c.bio === BIOMA.VULCAO && c.vul > .6 && c.vul < .8, 'pé da cratera': c => c.bio === BIOMA.VULCAO && c.vul > .2 && c.vul < .3,
  'mar fundo': c => c.mar && c.h <= MAR - 11, 'costa do mar': c => c.bio === BIOMA.PRAIA && c.mar && c.h === MAR + 1 && c.pesos[2] < .2, Campina: c => c.bio === 0 && c.mis < .1, 'Bosque rubro': c => c.bio === 1 && c.mis < .1 && c.h > MAR + 6, sumidouro: c => c.bio === BIOMA.SUMIDOURO && c.sumi < .5, Geada: c => c.bio === 3 && c.mis < .1,
};
const em = (x, z, r, f) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.hypot(a, b) <= r + .5 && f(x + a, z + b)) return true; return false; };
const noSumidouro = (x, z) => J.g.coluna(x, z).bio === BIOMA.SUMIDOURO;
// Dentro de uma caverna grande, pela forma do salão e não pela regra do jogo.
const noSalao = (x, y, z) => J.g.cavernasPerto(x, z).find(s => Math.hypot((x - s.x) / s.ax, (z - s.z) / s.az) < .97 && y >= s.y - 5 && y <= s.y + s.alto + 3), salas = (tipo, raio = 700) => { const v = new Map(); for (let x = -raio; x <= raio; x += 176) for (let z = -raio; z <= raio; z += 176) for (const s of J.g.cavernasPerto(x, z)) if (s.tipo === tipo) v.set(s.x + ',' + s.z, s); return [...v.values()].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); };
const entra = (s, f = .4) => { const x = Math.round(s.x + s.ax * f), z = Math.round(s.z); T.perto(s.x, s.z, 4); let y = s.y + 7; while (y > 3 && !SOLIDO[J.m.get(x, y - 1, z)]) y--; return ir(x, z, y + .01); };
const JUIZ = {
  ra: (x, y, z, c) => !noSumidouro(x, z) && (c.bio === BIOMA.TOXICO ? em(x, z, 5, (a, b) => J.m.get(a, J.g.coluna(a, b).h, b) === B.lodo_toxico) : em(x, z, 5, (a, b) => NIVEL[J.m.get(a, MAR, b)] && brejo(J.g.coluna(a, b)))),
  eremita: (x, y, z) => { const s = noSalao(x, y, z); return s?.tipo === 'cristal'; },
  salamandra: (x, y, z, c) => c.bio === BIOMA.VULCAO && c.vul > .4 && !c.lava && y - c.h <= 2 && y - c.h >= 0,
};
const abre = (semente, o = {}) => T.mundo(N.sementeDe(semente), { gen: 4, ...o });

if (parte === 'nascer') {
  for (const s of args.length ? args : ['terra', '2024', '7', 'abc']) {
    abre(s); const visto = {}, ruins = []; let perto = 99;
    const sorteia = nome => { for (const noite of [false, true]) { hora(noite); for (let i = 0; i < 260; i++) { J.mobs.length = 0; T.povoar(); for (const fr of T.FRENTES) if (fr.nome === 'biomas') fr.nascer?.(); for (const m of J.mobs) { if (!NOVAS.includes(m.t)) continue; const [x, y, z] = m.p.map(Math.floor), v = (visto[m.t] ??= {}); v[nome] = (v[nome] || 0) + 1; if (!JUIZ[m.t](x, y, z, J.g.coluna(x, z))) ruins.push([m.t, nome, x, y, z]); if (m.d.mau) perto = Math.min(perto, Math.hypot(...m.p.map((p, k) => p - J.j.p[k]))); } } } };
    for (const [nome, f] of Object.entries(LUGARES)) for (const pula of [0, 40]) {
      const q = acha(f, 8, 170, pula); if (!q) { if (!pula) console.log(`       ${s}: ${nome} não existe até 1.300 blocos`); continue; } ir(q[0], q[1]); sorteia(nome);
    }
    for (const tipo of ['cristal', 'vila', 'lago']) for (const q of salas(tipo).slice(0, 2)) { entra(q); sorteia('salão ' + tipo); }
    confere(`${s}: ninguém fora do lugar`, !ruins.length, ruins.length ? ruins.slice(0, 5) : Object.entries(visto).map(([k, v]) => k + ' ' + Object.entries(v).map(e => e.join(' ')).join(', ')).join(' | ')); confere(`${s}: todas nasceram`, NOVAS.every(k => visto[k] || PEIXE(k)), NOVAS.filter(k => !visto[k] && !PEIXE(k)).join()); confere(`${s}: hostil a 15 blocos ou mais`, perto >= 14.9, perto.toFixed(1));
  }
}

// Põe a criatura num lugar e roda só o laço das criaturas. ver(m, t) a cada passo.
const roda = (seg, ver) => { for (let i = 0; i < seg * 60; i++) { J.j.inv0 = 0; T.mobs(1 / 60); if (ver?.(i / 60) === false) return i / 60; } return seg; };
const dentro = m => { let n = 0; const q = m.l * .7; for (const [a, c] of [[-q, -q], [q, -q], [-q, q], [q, q]]) for (const h of [.12, m.h * .5, m.h * .9]) { const id = J.m.get(Math.floor(m.p[0] + a), Math.floor(m.p[1] + h), Math.floor(m.p[2] + c)); if (SOLIDO[id] && N.TIPOS[id] === 1) n = 1; } return n; };
const JEITO = {
  ra() {
    abre('terra'); const [x, z] = acha(LUGARES['beira do brejo']), j = ir(x, z), poe = n => { J.mobs.length = 0; const l = []; for (let k = 0; l.length < n && k < 900; k++) { const X = x + Math.round((Math.random() - .5) * 14), Z = z + Math.round((Math.random() - .5) * 14), y = topo(X, Z); if (!NIVEL[J.m.get(X, y - 1, Z)] && em(X, Z, 3, (a, b) => NIVEL[J.m.get(a, MAR, b)])) l.push(T.criarMob('ra', [X + .5, y + .02, Z + .5])); } return l; };
    hora(true); j.p = [x + 40, 60, z + 40]; let l = poe(5), saltos = 0, juntas = 0, canta = 0, presa = 0, longe = 0, ar = l.map(() => false); roda(60, () => { const c = l.filter(m => m.canta > 0).length; canta += c > 0; juntas = Math.max(juntas, c); l.forEach((m, i) => { if (!m.chao && !ar[i]) saltos++; ar[i] = !m.chao; presa += dentro(m); if (!em(Math.floor(m.p[0]), Math.floor(m.p[2]), 11, (a, b) => NIVEL[J.m.get(a, MAR, b)])) longe++; }); });
    confere('rã: pula, canta em coro à noite, fica perto da água e não atravessa bloco', saltos > 20 && juntas >= 2 && canta > 60 && !longe && presa < 8, { saltos, juntas, segundosDeCanto: +(canta / 60).toFixed(1), longe, presa });
    let fugiu = 0, molhou = 0, n = 0; for (let k = 0; k < 12; k++) { const [m] = poe(1); if (!m) continue; n++; roda(1.5); j.p = [m.p[0] + 1.6, m.p[1], m.p[2] + .6]; const p0 = [...m.p]; let agua = false; roda(3.5, () => { agua ||= m.boia; }); if (agua) molhou++; if (agua || Math.hypot(m.p[0] - j.p[0], m.p[2] - j.p[2]) > 3.4) fugiu++; else console.log('       ficou', { d: +Math.hypot(m.p[0] - j.p[0], m.p[2] - j.p[2]).toFixed(1), chao: m.chao, medo: +m.medo.toFixed(1), pulo: +m.pulo.toFixed(1), prep: m.prepara, poca: m.poca?.[3].toFixed(1), andou: +Math.hypot(m.p[0] - p0[0], m.p[2] - p0[2]).toFixed(1) }); j.p = [x + 40, 60, z + 40]; }
    confere('rã: foge de quem chega, boa parte para a água', fugiu >= n * .8 && molhou >= n * .25, { n, fugiu, molhou });
    { const [m] = poe(1); m.p = [...m.p]; const q = acha(c => brejo(c) && c.h <= MAR - 3); T.perto(q[0], q[1], 2); m.p = [q[0] + .5, MAR + .5, q[1] + .5]; m.molho = 1; let fundo = 99, saiu = null; j.p = [q[0] + 30, 60, q[1] + 30]; roda(40, t => { if (m.boia) fundo = Math.min(fundo, m.p[1] - MAR); else if (t > 2 && m.chao && saiu === null) saiu = t; }); confere('rã: boia com os olhos de fora e sai da água sozinha', fundo > .15 && saiu !== null, { fundo: +fundo.toFixed(2), saiu }); }
    { abre('terra'); const [X, Z] = acha(LUGARES.Campina); ir(X, Z); const m = T.criarMob('ra', [X + .5, topo(X, Z) + .02, Z + .5]); j.p = [X + 30, 90, Z]; roda(20); confere('rã: longe da água vive e pula sem erro', J.mobs.includes(m) && m.p.every(Number.isFinite) && !dentro(m)); }
  },
  salamandra() {
    abre('terra'); const lava = (x, z, y) => N.LAVA[J.m.get(Math.floor(x), Math.floor(y), Math.floor(z))], q = acha((c, x, z) => c.bio === BIOMA.VULCAO && c.vul > .5 && c.vul < .85 && c.brasa), j = ir(q[0], q[1]), poe = () => { J.mobs.length = 0; for (let k = 0; k < 500; k++) { const X = q[0] + Math.round((Math.random() - .5) * 20), Z = q[1] + Math.round((Math.random() - .5) * 20), y = topo(X, Z); if (SOLIDO[J.m.get(X, y - 1, Z)] && !N.LAVA[J.m.get(X, y, Z)] && !NIVEL[J.m.get(X, y, Z)]) return T.criarMob('salamandra', [X + .5, y + .02, Z + .5]); } };
    hora(false); j.p = [q[0] + 45, 70, q[1] + 45]; let banhos = 0, presa = 0, viva = 0, saiu = 0; for (let k = 0; k < 6; k++) { const m = poe(); let b = false, s = false; roda(60, () => { presa += dentro(m); if (m.boia) b = true; else if (b && m.chao) s = true; }); banhos += b; saiu += s; viva += J.mobs.includes(m) && m.vida === m.d.vida; }
    confere('salamandra: toma banho de lava, sai dele e não perde vida', banhos >= 2 && saiu >= 2 && viva === 6 && presa < 8, { banhos, saiu, viva, presa });
    let fugiu = 0, baixou = 0; for (let k = 0; k < 10; k++) { const m = poe(); j.p = [m.p[0] + 1.8, m.p[1], m.p[2]]; let a = 0; roda(3.5, () => { a = Math.max(a, m.achata); }); baixou += a > .2; fugiu += m.boia || Math.hypot(m.p[0] - j.p[0], m.p[2] - j.p[2]) > 4.5; j.p = [q[0] + 45, 70, q[1] + 45]; } confere('salamandra: encolhe e foge de quem chega', fugiu >= 8 && baixou === 10, { fugiu, baixou });
    const a = acha(c => brejo(c) && c.h === MAR - 2); ir(a[0], a[1]); const m = T.criarMob('salamandra', [a[0] + .5, MAR + .3, a[1] + .5]); j.p = [a[0] + 30, 60, a[1] + 30]; let apagou = false, seca = null; roda(40, t => { apagou ||= m.apaga > 0; if (apagou && seca === null && m.chao && !NIVEL[J.m.get(...m.p.map(Math.floor))]) seca = +t.toFixed(1); }); confere('salamandra: a água a apaga, e ela sai', apagou && seca !== null && J.mobs.includes(m), { apagou, seca });
  },
  eremita() {
    abre('terra'); const s = salas('cristal')[0], j = entra(s, .3), p0 = [...j.p]; let n = 0; const poe = () => { J.mobs.length = 0; for (let k = 0; k < 400; k++) { const X = Math.floor(s.x + (Math.random() - .5) * s.ax), Z = Math.floor(s.z + (Math.random() - .5) * s.az); let y = s.y + 7; while (y > 3 && !SOLIDO[J.m.get(X, y - 1, Z)]) y--; if (y < s.y + 4 && !J.m.get(X, y, Z) && !J.m.get(X, y + 1, Z)) return T.criarMob('eremita', [X + .5, y + .02, Z + .5]); } };
    j.p = [s.x, 90, s.z]; let andou = 0, presa = 0; for (let k = 0; k < 5; k++) { const m = poe(), a = [...m.p]; let longe = 0; roda(40, () => { presa += dentro(m); longe = Math.max(longe, Math.hypot(m.p[0] - a[0], m.p[2] - a[2])); }); if (longe > 1.5) andou++; } confere('eremita: passeia pelo salão sem atravessar pedra', andou >= 4 && presa < 8, { andou, presa });
    const m = poe(); J.j.v = [0, 0, 0]; j.p = [m.p[0] + 2.2, m.p[1], m.p[2]]; roda(.5); const fechou = m.fecha > 0, v0 = m.vida; T.ferirMob(m, 4, 0, 0); const leve = v0 - m.vida; let espiou = false; roda(6, () => { espiou ||= m.espia > 0; }); j.p = [m.p[0] + 12, m.p[1], m.p[2]]; roda(8); confere('eremita: fecha a porta, sofre um quarto do dano, espia e volta a andar', fechou && leve === 1 && espiou && !(m.fecha > 0), { fechou, leve, espiou, aberto: !(m.fecha > 0) });
  },
  peixelume() {
    // Quantos de cada espécie aparecem em cada água, com o peixes() de verdade.
    const conta = (seg, noite) => { hora(noite); const n = {}; for (let k = 0; k < 6; k++) { J.peixes.length = 0; for (let i = 0; i < seg * 60; i++) { J.j.vida = 20; J.j.ar = 12; J.j.v = [0, 0, 0]; const p = [...J.j.p]; hora(noite); T.simular(1); J.j.p = p; } for (const f of J.peixes) n[f.e.nome] = (n[f.e.nome] || 0) + 1; } J.mobs.length = 0; return n; };
    abre('terra', { dif: 0 }); J.livre = false; const l = salas('lago')[0]; entra(l, .62); const lago = conta(4, false), fora = J.peixes.filter(f => !NIVEL[J.m.get(...f.p.map(Math.floor))]).length; confere('peixe-lume: é o único peixe do lago subterrâneo, e fica na água', lago.lume > 10 && Object.keys(lago).length === 1 && !fora, lago);
    { const f = J.peixes[0], j = J.j; j.diario = {}; j.p = [f.p[0], f.p[1] + 1, f.p[2]]; T.simular(3); confere('peixe-lume: chegar perto anota no diário', !!j.diario.peixelume); j.inv.fill(null); J.pesca = { p: [...f.p], t: 0, janela: 0, k: j.sel, e: f.e, jogo: { tipo: 0, zona: .4, vz: 0, f: .5, alvo: .5, troca: 9, prog: 1.2, dentro: 1, total: 1 } }; j.inv[j.sel] = N.novo('vara'); const v0 = j.diario.peixelume?.vencidos || 0; T.simular(2); confere('peixe-lume: pescado, dá peixe e conta no diário', j.inv.some(s => /^peixe_cru/.test(s?.k)) && j.diario.peixelume.vencidos === v0 + 1, j.inv.filter(Boolean).map(s => s.k)); }
    J.livre = true; const b = acha(c => brejo(c) && c.h <= MAR - 3); ir(b[0], b[1], MAR + 1); const nb = conta(3, true); confere('peixe-lume: não aparece no brejo', !nb.lume && Object.keys(nb).length > 0, nb);
    const m = acha(c => c.mar && c.h <= MAR - 12); ir(m[0], m[1], MAR + 1); const nd = conta(3, false), nn = conta(3, true); confere('peixe-lume: no mar fundo, só à noite, junto dos outros', !nd.lume && nn.lume > 0 && Object.keys(nn).length > 1, { dia: nd, noite: nn });
    hora(true); const antes = J.peixes.filter(f => f.e.nome === 'lume').length; for (let i = 0; i < 60 * 12; i++) { const p = [...J.j.p]; hora(false); T.simular(1); J.j.p = p; J.j.vida = 20; } confere('peixe-lume: de manhã os do mar somem', antes > 0 && !J.peixes.some(f => f.e.nome === 'lume'), { antes });
    J.mobs.length = 0; const o = T.criarMob('peixelume', [m[0] + .5, MAR - 1, m[1] + .5]); T.mobs(1 / 60); const virou = !J.mobs.includes(o) && J.peixes.some(f => f.e.nome === 'lume' && f.solto), g = acha(LUGARES.Campina); ir(g[0], g[1]); const s = T.criarMob('peixelume', [g[0] + 3.5, topo(g[0] + 3, g[1]) + .02, g[1] + .5]); roda(8); confere('peixe-lume: o ovo solta peixe na água e, em terra, ele se vai', virou && !J.mobs.includes(s), { virou });
  },
};
if (parte === 'jeito') for (const k of args.length ? args : NOVAS) JEITO[k]();

if (parte === 'forma') {
  const { posar, BI_CAT } = await import('./laboratorio/biomas/retrato.mjs'); const v = new T.THREE.Vector3();
  for (const k of args.length ? args : NOVAS) for (const [est] of BI_CAT[k].estados) {
    // Caixa e chão com o relógio em uma hora, e o maior passo de qualquer vértice extremo entre dois quadros.
    let y0 = 9, y1 = -9, lx = 0, ruim = 0, salto = 0, ant = null; const F0 = T.prepararModelo(T.ESCULPIDOS[k]), cantos = Object.fromEntries(Object.entries(F0.partes).map(([n, p]) => [n, (b => [[b.min.x, b.min.y, b.min.z], [b.max.x, b.max.y, b.max.z]])((p.g.computeBoundingBox(), p.g.boundingBox))]));
    const mede = ({ F, m, fora }, chao) => { const agora = {}; for (const j in F.juntas) { if (fora?.[j]) continue; const M = F.M[j]; if (!M.elements.every(Number.isFinite)) { ruim++; continue; } agora[j] = cantos[F.juntas[j]].map(p => v.set(...p).applyMatrix4(M).toArray()); if (chao) for (const t of F.partes[F.juntas[j]].tris) for (const p of t.v) { v.set(...p).applyMatrix4(M); y0 = Math.min(y0, v.y + m.p[1]); y1 = Math.max(y1, v.y); lx = Math.max(lx, Math.abs(v.x), Math.abs(v.z)); } } if (ant) for (const j in agora) if (ant[j]) agora[j].forEach((p, i) => { salto = Math.max(salto, Math.hypot(...p.map((q, e) => q - ant[j][i][e]))); }); ant = agora; };
    for (const t0 of [0, 3600]) { ant = null; posar(T, k, est, 4, t0, (r, c) => { if (c > .5) mede(r, Math.round(c * 60) % 6 === 0); }); }
    const nada = BI_CAT[k].solto?.includes(est), limite = BI_CAT[k].rapido?.[est] || .2; confere(`${k} ${est}: sem salto, sem furo no chão`, !ruim && salto < limite && (nada || y0 > -.05), { chao: +y0.toFixed(3), altura: +y1.toFixed(2), raio: +lx.toFixed(2), maiorPasso: +salto.toFixed(3) });
  }
}

if (parte === 'regras') {
  const F = T.Frentes.find(f => f.nome === 'biomas'); confere('nenhum bloco, item ou terreno novo', !F?.blocos && !F?.gerar && !F?.itens && blocos.length === 256, `${blocos.length} blocos`); confere('no máximo quatro texturas', (F?.texturas?.length || 0) <= 4 && N.TEX.length <= 256, `${F?.texturas?.length || 0} novas, ${N.TEX.length} no total`);
  confere('todas com diário, ovo, modelo e regra de lugar', NOVAS.every(k => T.BICHOS[k]?.every(Boolean) && T.ESCULPIDOS[k] && MOB[k].n && MOB[k].voz && MOB[k].pecas?.length && MOB[k].cai.every(c => N.itens[c[0]])), NOVAS.filter(k => !MOB[k]?.cai?.every(c => N.itens[c[0]])).join());
  for (const gen of [1, 2, 3]) { abre('terra', { gen }); let erro = null, n = 0; for (const f of [c => c.bio === BIOMA.PRAIA, c => c.bio === BIOMA.VULCAO, c => c.bio === 1]) { const q = acha(f); if (!q) continue; ir(q[0], q[1]); try { for (const noite of [0, 1]) { hora(noite); for (let i = 0; i < 120; i++) { J.mobs.length = 0; T.povoar(); T.FRENTES.find(f => f.nome === 'biomas')?.nascer?.(); n += J.mobs.filter(m => NOVAS.includes(m.t)).length; } } } catch (e) { erro = e.message; } } confere(`relevo da ${gen}ª geração: sem erro${gen === 1 ? ', e ninguém novo' : ''}`, !erro && (gen > 1 || !n), erro || n + ' nasceram'); }
}
if (!['nascer', 'jeito', 'forma', 'regras'].includes(parte)) { console.log('Diga a parte: nascer, jeito, forma ou regras.'); process.exitCode = 2; } else { console.log(falhas.length ? `${falhas.length} falha(s): ${falhas.join('; ')}` : parte + ': tudo certo'); if (falhas.length) process.exitCode = 1; }
