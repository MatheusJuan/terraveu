// Blocos arrumados à mão e malhados pelo próprio jogo, com a luz dele: a mesma malha vai para o Edge e para o Godot, e a foto só compara o sombreador e as texturas.
// Quem lê é lado.mjs (cenas v_*).      node godot/ar/vitrine.mjs
import { abrirJogo, gravar } from '../ferramentas/comum.mjs';
const T = await abrirJogo(), N = T.Nucleo, { B, H } = N, Celulas = N.gerador(100, 4).gerar(0, 0).b.constructor, Y = 40, r = {}; // Y: o ar logo acima do chão
const arruma = (nome, chao, faz) => {
  const m = new N.Mundo(), pedacos = [], poe = (x, y, z, k) => { if (B[k] === undefined) throw new Error('bloco que não existe: ' + k); const c = pedacos.find(c => c.cx === x >> 4 && c.cz === z >> 4), i = x & 15 | (z & 15) << 4 | y + Y << 8; c.b[i] = B[k]; c.topo = Math.max(c.topo, y + Y); };
  for (let cx = -2; cx <= 2; cx++) for (let cz = -2; cz <= 2; cz++) { const b = new Celulas(256 * H); for (let y = 0; y < Y; y++) b.fill(B[y === Y - 1 ? chao : 'rocha'], y << 8, y + 1 << 8); pedacos.push({ cx, cz, b, topo: Y - 1 }); }
  faz(poe, (x0, x1, y0, y1, z0, z1, k) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) poe(x, y, z, k); }); for (const c of pedacos) m.entrar(c.cx, c.cz, c.b, c.topo);
  r[nome] = []; for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 1; cz++) { const p = m.recorte(m.chunk(cx, cz)), g = N.malhar(p, true); for (const k of ['sol', 'pla', 'arv']) if (g[k]) r[nome].push({ k, cx, cz, topo: p.maxY, n: g[k].n, ...Object.fromEntries(['p', 'd', 'l'].map(q => [q, Buffer.from(g[k][q].buffer, g[k][q].byteOffset, g[k][q].byteLength).toString('base64')])) }); }
};
// Lava deitada, em queda e em parede, com barro a cada distância dela.
arruma('lava', 'escoria', (poe, caixa) => { caixa(-5, 5, -1, -1, -9, -4, 'magma'); caixa(-3, 1, 0, 4, -10, -10, 'magma'); caixa(-9, -4, 0, 5, -10, -10, 'escoria'); caixa(2, 9, 0, 3, -10, -10, 'barro'); caixa(-9, 9, -1, -1, -3, 3, 'barro'); caixa(6, 9, -1, -1, -9, -4, 'barro'); });
// Mina: trilhos nos dois sentidos, vagonete no trilho e solto, cristais gigantes de pé e do teto.
arruma('mina', 'rocha', (poe, caixa) => { for (let x = -5; x <= 0; x++) poe(x, 0, -2, 'trilho_x'); poe(1, 0, -2, 'vagonete'); poe(2, 0, -2, 'trilho_x'); for (let z = -1; z <= 2; z++) poe(-3, 0, z, 'trilho_z'); poe(4, 0, -1, 'vagonete'); poe(-5, 0, -5, 'cristalao_c'); poe(0, 0, -6, 'cristalao_v'); poe(5, 0, -5, 'cristalao_a'); caixa(-7, 7, 0, 5, -9, -9, 'rocha'); caixa(-2, 2, 5, 5, -8, -4, 'rocha'); poe(-1, 4, -5, 'pendente_v'); poe(1, 4, -5, 'pendente_a'); });
arruma('veios', 'rocha', (poe, caixa) => { caixa(-6, 6, 0, 4, -4, -4, 'rocha'); ['v_carvao', 'v_cobre', 'v_ferro', 'v_prisma', 'v_diamante'].forEach((k, i) => { poe(-4 + i * 2, 1, -4, k); poe(-4 + i * 2, 3, -4, k); poe(-4 + i * 2, 0, -2, k); }); for (const x of [-3, -1, 1, 3]) poe(x, 0, -2, 'cristal'); });
arruma('blocos', 'cascalho', (poe, caixa) => ['arenito', 'folhico', 'ardosia', 'obsidiana', 'neve_dura'].forEach((k, i) => { const x = -7 + i * 3; caixa(x, x + 1, 0, 2, -5, -4, k); caixa(x, x + 1, -1, -1, -3, -1, k); }));
// Campina com o capim das três alturas, metade dourada, e árvores ao fundo.
arruma('campina', 'relva', (poe, caixa) => { caixa(1, 12, -1, -1, -14, 3, 'relva_ouro'); for (let x = -12; x <= 12; x++) for (let z = -12; z <= 1; z++) if (N.acaso(5, x, z) < .7) poe(x, 0, z, 'capim'); for (const [x, z, k] of [[-8, -9, 'arv_lumeira'], [-1, -13, 'arv_chorao'], [7, -10, 'arv_cristalino']]) poe(x, 0, z, k); });
// Barranco de relva visto de raspão: é onde a franja de capim dava a volta e virava risca na base.
arruma('barranco', 'relva', (poe, caixa) => { caixa(-8, 8, 0, 0, -6, -3, 'relva'); caixa(-8, 8, 1, 1, -6, -4, 'relva'); caixa(-8, 8, 0, 2, -8, -6, 'relva_ouro'); });
console.log('vitrine:', Object.entries(r).map(([k, l]) => `${k} ${l.reduce((s, m) => s + m.n / 4, 0)} faces`).join(', '), gravar('provas/ar/vitrine.json', JSON.stringify(r)), 'bytes'); process.exit(0);
