// Pré-calcula os cenários do menu: guarda em cenarios/*.bin só a malha que a câmera vê ou que faz sombra no que ela vê.
// Uso: node cenarios.cjs [nome], e depois node montar.cjs. Só precisa rodar de novo se a geração, a malha ou as cenas mudarem.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const N = require('./src/nucleo.js');

// x, z: onde a câmera passeia; alto: acima do chão; rumo: graus de +x para +z; vai: metade do passeio [para a direita, para cima, para a frente, giro, inclinação].
// t: hora do dia (0 nasce o sol, .25 meio-dia, .5 pôr do sol); volta: segundos de ida e volta.
// O assunto fica à direita: a interface e o degradê dela cobrem a metade esquerda.
const CENAS = [
  { nome: 'bosque', seed: 23, x: 136, z: -200, alto: 11, rumo: 218, inclina: -7, vai: [9, 1.4, 6, 7, 1], volta: 80, t: .09 },
  { nome: 'serra', seed: 23, x: -36, z: 252, alto: 34, rumo: 0, inclina: -4, vai: [9, 2, 6, 7, 1], volta: 80, t: .13 },
  { nome: 'dunas', seed: 169, x: -104, z: -320, alto: 16, rumo: 136, inclina: -4, vai: [8, .8, 4, 6, 0], volta: 80, t: .488 },
  { nome: 'vulcao', seed: 23, x: -390, z: 583, alto: 22, rumo: 0, inclina: -5, vai: [10, 3, 8, 8, 1], volta: 80, t: .475 },
  { nome: 'pantano', seed: 169, x: -305, z: -746, alto: 14, rumo: 0, inclina: -10, vai: [8, 1.5, 6, 7, 1], volta: 80, t: .16 },
  { nome: 'geada', seed: 23, x: -900, z: -684, alto: 14, rumo: 180, inclina: -7, vai: [9, 1.5, 6, 7, 1], volta: 80, t: .055 },
  { nome: 'sumidouro', seed: 23, gen: 4, x: 50, z: -279, alto: 16, rumo: 10, inclina: -23, vai: [6, 1.5, 4, 6, 1], volta: 80, t: .2 },
];
const RAIO = 7, RAIO_MATO = 5.5, LONGE = 480; // em chunks, chunks e blocos
const MEIO_H = 65, MEIO_V = 50; // meio ângulo que o menu pode mostrar; o horizontal também está em src/cenarios.js
const UN = 16; // posições em dezesseis avos de bloco
const RAD = Math.PI / 180, { H, OP, TIPOS, FOLHA, FACES } = N;

// inteira: sem recorte nenhum, para o teste comparar as duas imagens.
function assar(c, inteira = false) {
  const g = N.gerador(c.seed, c.gen), D = RAIO, cx = Math.floor(c.x / 16), cz = Math.floor(c.z / 16), dir = [Math.cos(c.rumo * RAD), Math.sin(c.rumo * RAD)];
  const m = new N.Mundo(), E = D + 2;
  for (let i = -E; i <= E; i++) for (let j = -E; j <= E; j++) if (Math.hypot(i, j) <= E + .5) { const r = g.gerar(cx + i, cz + j); m.entrar(cx + i, cz + j, r.b, r.topo); }
  const [la, su, fr, gi, inc] = c.vai, cam = [c.x + .5, g.coluna(c.x, c.z).h + 1 + c.alto, c.z + .5, Math.atan2(-dir[0], -dir[1]), c.inclina * RAD];
  const vai = [-dir[1] * la + dir[0] * fr, su, dir[0] * la + dir[1] * fr, gi * RAD, inc * RAD], pose = s => cam.map((v, i) => v + vai[i] * s);

  // Cópia corrida da região, para os raios andarem rápido.
  const L = (2 * E + 1) * 16, x0 = (cx - E) * 16, z0 = (cz - E) * 16, b = new Uint8Array(L * L * H), ver = new Uint8Array(b.length), tapa = new Uint8Array(b.length);
  for (const k of m.c.values()) for (let y = 0; y < H; y++) for (let z = 0; z < 16; z++) b.set(k.b.subarray(z << 4 | y << 8, (z << 4 | y << 8) + 16), (y * L + k.cz * 16 + z - z0) * L + k.cx * 16 - x0);
  const passos = [1, L * L, L]; // x, y, z
  // Marca todo bloco atravessado até o primeiro opaco. Copa é casca: depois de algumas não passa mais nada que se note.
  function raio(o, d, marca, max) {
    const q = [o[0] - x0, o[1], o[2] - z0], v = q.map(Math.floor), s = d.map(Math.sign), dt = d.map(a => a ? Math.abs(1 / a) : 1e9), t = q.map((a, i) => d[i] ? (d[i] > 0 ? v[i] + 1 - a : a - v[i]) * dt[i] : 1e9), lim = [L, H, L];
    let i = (v[1] * L + v[2]) * L + v[0], copas = 0, era = 0;
    for (;;) {
      const e = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2; if (t[e] > max) return;
      v[e] += s[e]; if (v[e] < 0 || (v[e] >= lim[e] && !(e === 1 && s[1] < 0))) return; i += s[e] * passos[e]; t[e] += dt[e];
      const id = v[1] < H ? b[i] : 0; if (id) { marca[i] = 1; if (OP[id] || (FOLHA[id] && !FOLHA[era] && ++copas > 4)) return; } era = id;
    }
  }
  const PASSO = .15 * RAD;
  for (const s of [-1, -.5, 0, .5, 1]) {
    const [x, y, z, yaw, pit] = pose(s); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (m.get(Math.floor(x + i), Math.floor(y + j), Math.floor(z + k))) throw new Error(`${c.nome}: a câmera encosta num bloco em ${[x, y, z].map(Math.floor)}`);
    for (let el = Math.max(-89 * RAD, pit - MEIO_V * RAD); el < pit + MEIO_V * RAD; el += PASSO) for (let a = -MEIO_H * RAD; a < MEIO_H * RAD; a += PASSO) raio([x, y, z], [-Math.sin(yaw + a) * Math.cos(el), Math.sin(el), -Math.cos(yaw + a) * Math.cos(el)], ver, 1e8);
  }
  // Mesma conta do sol em Render.ceu.
  const h = c.t * Math.PI * 2, n = Math.hypot(1, .32), sol = [Math.cos(h) / n, Math.sin(h) / n, .32 / n];
  for (let i = 0; i < ver.length; i++) if (ver[i]) { const y = i / (L * L) | 0, z = (i / L | 0) % L, x = i % L; for (const [p, q] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8]]) raio([x + x0 + p, y + .9, z + z0 + q], sol, tapa, 130); }
  const engorda = a => { for (const p of passos) { const de = a.slice(); for (let i = p; i < a.length - p; i++) if (de[i - p] | de[i + p]) a[i] = 1; } return a; }; engorda(ver); engorda(tapa);

  const fica = (q, X, Z, dobrada) => {
    if (inteira) return true;
    let px = 0, py = 0, pz = 0; for (let k = 0; k < 4; k++) { px += q.p[k * 3] / 4; py += q.p[k * 3 + 1] / 4; pz += q.p[k * 3 + 2] / 4; }
    const nf = q.d[1] & 7, f = nf < 6 ? FACES[nf].n : [0, 0, 0]; px += X; pz += Z;
    const i = (Math.floor(py - f[1] * .01) * L + Math.floor(pz - f[2] * .01) - z0) * L + Math.floor(px - f[0] * .01) - x0;
    const frente = dobrada || [-1, 1].some(s => { const e = pose(s); return (e[0] - px) * f[0] + (e[1] - py) * f[1] + (e[2] - pz) * f[2] > 0; });
    // Copa tem furos: a sombra dela é a soma de todas as faces e tufos, não só das que olham para o sol.
    return (ver[i] && frente) || (tapa[i] && (nf === 6 || q.d[1] >> 3 === 1 || f[0] * sol[0] + f[1] * sol[1] + f[2] * sol[2] > 0));
  };
  const quadras = o => o ? Array.from({ length: o.n / 4 }, (_, i) => ({ p: o.p.subarray(i * 12, i * 12 + 12), d: o.d.subarray(i * 16, i * 16 + 16), l: o.l.subarray(i * 16, i * 16 + 16) })) : [];
  const cam_ = { sol: [], pla: [], agu: [], lon: [], arv: [] }, lista = []; let brutos = 0;
  // Árvores passam do próprio bloco: fica toda face que esteja no rumo da câmera. Perto vão inteiras, longe na versão leve.
  const largo = (MEIO_H + 4) * RAD + Math.abs(vai[3]), naVista = (q, X, Z) => [-1, 1].some(s => { const e = pose(s), a = Math.atan2(-(q.p[0] + X - e[0]), -(q.p[2] + Z - e[2])) - cam[3]; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < largo; });
  for (let i = -D; i <= D; i++) for (let j = -D; j <= D; j++) {
    const d = Math.hypot(i, j); if (d > D + .5) continue; const k = m.chunk(cx + i, cz + j), o = N.malhar(m.recorte(k)), X = k.cx * 16, Z = k.cz * 16; if (o.vid) console.warn(c.nome + ': vidro ignorado');
    for (const t of ['sol', 'pla', 'agu']) brutos += (o[t]?.n || 0) / 4;
    const sol_ = quadras(o.sol).filter(q => fica(q, X, Z)), agu = quadras(o.agu).filter(q => fica(q, X, Z, true)), pla = d < RAIO_MATO ? quadras(o.pla).filter(q => fica(q, X, Z, true)) : [];
    // Flores e capim alto vêm antes: a qualidade Baixa desenha só eles, como no jogo.
    const planta = q => TIPOS[m.get(Math.floor((q.p[0] + q.p[3]) / 2) + X, Math.floor(q.p[1] + .3), Math.floor((q.p[2] + q.p[5]) / 2) + Z)] === 2, base = pla.filter(planta);
    const arv = quadras(d < 2.6 ? o.arv : o.arvL).filter(q => naVista(q, X, Z));
    if (sol_.length + agu.length + pla.length + arv.length === 0) continue;
    cam_.sol.push(...sol_); cam_.agu.push(...agu); cam_.pla.push(...base, ...pla.filter(q => !planta(q))); cam_.arv.push(...arv); lista.push([k.cx, k.cz, k.topo + 1, sol_.length, pla.length, agu.length, base.length, arv.length]);
  }
  // Relevo distante: a mesma malha do jogo, sem o que fica sob os chunks (uCorte já esconderia) nem o que está fora da vista.
  const fora = q => { const f = FACES[q.d[1] & 7].n; let algum = false; for (let k = 0; k < 4; k++) if (Math.hypot(Math.floor((q.p[k * 3] - f[0] * .5 + (k % 3 ? -.01 : .01)) / 16) - cx, Math.floor((q.p[k * 3 + 2] - f[2] * .5) / 16) - cz) > D + .5) algum = true; return algum; };
  const largura = (MEIO_H + 2) * RAD + Math.abs(vai[3]), noRumo = q => [-1, 1].some(s => { const e = pose(s); return [0, 1, 2, 3].some(k => { const a = Math.atan2(-(q.p[k * 3] - e[0]), -(q.p[k * 3 + 2] - e[2])) - cam[3]; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < largura; }); });
  const virada = q => { const f = FACES[q.d[1] & 7].n; return [-1, 1].some(s => { const e = pose(s); return (e[0] - q.p[0]) * f[0] + (e[1] - q.p[1]) * f[1] + (e[2] - q.p[2]) * f[2] > 0; }); };
  cam_.lon = quadras(N.horizonte(g, c.x, c.z, LONGE, D * 16 - 40).sol).filter(q => fora(q) && (inteira || (noRumo(q) && virada(q)))).map(q => ({ ...q, p: q.p.map((v, i) => i % 3 === 0 ? v - cx * 16 : i % 3 === 2 ? v - cz * 16 : v) }));

  // Cada face vira: canto (diferença para a anterior), número do formato (tabela), textura e luz. Colunas separadas comprimem melhor.
  // A textura vai pelo nome: a lista do jogo pode mudar de ordem sem estragar os cenários prontos.
  const tex = [], texDe = n => { const k = N.TEX[n]; if (!tex.includes(k)) tex.push(k); return tex.indexOf(k); }, formas = new Map(), tabela = [], partes = [], curtos = a => { const u = new Uint8Array(a.length * 2); a.forEach((v, i) => { u[i] = v & 255; u[a.length + i] = v >> 8 & 255; }); return u; };
  for (const t of ['sol', 'pla', 'agu', 'lon', 'arv']) {
    const Q = cam_[t], canto = [[], [], []], forma = [], ant = [0, 0, 0];
    for (const q of Q) {
      const p = Array.from(q.p, v => Math.round(v * UN)), f = [...p.slice(3).map((v, i) => v - p[i % 3]), ...[0, 1, 2, 3].flatMap(k => [q.d[k * 4 + 1], q.d[k * 4 + 2], q.d[k * 4 + 3]])], k = f.join();
      if (!formas.has(k)) { formas.set(k, formas.size); tabela.push(...f); } forma.push(formas.get(k));
      for (let e = 0; e < 3; e++) { canto[e].push(p[e] - ant[e]); ant[e] = p[e]; }
    }
    partes.push(...canto.map(curtos), curtos(forma), Uint8Array.from(Q, q => texDe(q.d[0])));
    for (let e = 0; e < 4; e++) { const u = new Uint8Array(Q.length * 4); Q.forEach((q, i) => { for (let k = 0; k < 4; k++) u[i * 4 + k] = q.l[k * 4 + e]; }); partes.push(u); }
  }
  const cab = Buffer.from(JSON.stringify({ nome: c.nome, seed: c.seed, gen: c.gen, t: c.t, cam, vai, volta: c.volta, corte: [cx, cz, D + .5], un: UN, tex, formas: formas.size, chunks: lista, longe: cam_.lon.length })), tam = Buffer.alloc(4); tam.writeUInt32LE(cab.length);
  const cru = Buffer.concat([tam, cab, curtos(tabela), ...partes]), bin = zlib.deflateSync(cru, { level: 9, memLevel: 9 });
  return { bin, texto: `${c.nome}: ${lista.length} chunks, faces ${brutos} → ${cam_.sol.length + cam_.pla.length + cam_.agu.length} (árvores ${cam_.arv.length}, terreno ${cam_.sol.length}, plantas ${cam_.pla.length}, água ${cam_.agu.length}), relevo distante ${cam_.lon.length}, formatos ${formas.size}, ${Math.round(cru.length / 1024)} KB → ${Math.round(bin.length / 1024)} KB` };
}

module.exports = { assar, CENAS };
if (require.main === module) {
  fs.mkdirSync(path.join(__dirname, 'cenarios'), { recursive: true });
  for (const c of CENAS) if (!process.argv[2] || process.argv[2] === c.nome) { const t = performance.now(), r = assar(c); fs.writeFileSync(path.join(__dirname, 'cenarios', c.nome + '.bin'), r.bin); console.log(r.texto + `, em ${((performance.now() - t) / 1000).toFixed(1)} s`); }
}
