// Abre a prévia no mundo de teste e põe na página o ajudante FT: ir a um bioma, chamar uma criatura e enquadrar a câmera.
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { abrir } from './edge.mjs';
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), SAIDA = path.join(AQUI, 'saida');
const FT = `window.FT = {
  dorme: ms => new Promise(f => setTimeout(f, ms)),
  // Carrega sem desenhar: com a placa de vídeo dividida entre vários navegadores, desenhar cada passo levava minutos.
  async pronto() { const { J, R } = T; R.desenhar = () => {}; try { for (const t = Date.now(); !J.pronto && Date.now() - t < 120000; await FT.dorme(12)) T.quadro(1); if (!J.pronto) throw new Error('mundo não carregou'); for (let n = -1, igual = 0, i = 0; igual < 10 && i < 200; i++) { T.quadro(1); await FT.dorme(40); const q = R.sol.children.length; igual = q === n ? igual + 1 : 0; n = q; } } finally { delete R.desenhar; } },
  // Procura em espiral um ponto que sirva: f(x, z, coluna) verdadeiro.
  acha(f, de = [0, 0], passo = 12, max = 220) { for (let r = 0; r < max; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]) { const x = de[0] + a * passo, z = de[1] + b * passo, c = T.J.g.coluna(x, z); if (f(x, z, c)) return [x, c.h + 1, z]; } return null; },
  bioma(b, extra = () => true, de) { const g = T.J.g; return FT.acha((x, z, c) => c.bio === b && [[14, 0], [-14, 0], [0, 14], [0, -14]].every(([i, j]) => g.coluna(x + i, z + j).bio === b) && !g.cavado(x, c.h, z) && extra(x, z, c), de); },
  async ir([x, y, z], yaw = 0, pit = -.1) { const { J } = T, j = J.j; J.estado = 'jogo'; j.envenenado = 0; j.fogo = 0; Object.assign(j, { p: [x + .5, y + .05, z + .5], v: [0, 0, 0], yaw, pit, pico: y, vida: 20, inv0: 0 }); J.mobs.length = 0; J.lista = null; J.pronto = false; await FT.pronto(); let k = Math.floor(j.p[1]); while (k < T.Nucleo.H - 2 && (T.J.m.get(Math.floor(j.p[0]), k, Math.floor(j.p[2])) || T.J.m.get(Math.floor(j.p[0]), k + 1, Math.floor(j.p[2])))) k++; j.p[1] = k + .01; j.pico = k; j.v = [0, 0, 0]; },
  chao(x, z, y = T.Nucleo.H - 3) { const m = T.J.m, S = T.Nucleo.SOLIDO; while (y > 2 && !S[m.get(Math.floor(x), y - 1, Math.floor(z))]) y--; return y; },
  // Árvore do Véu e cristal gigante são um modelo grande preso a um bloco só: a conta por bloco não vê a copa. Devolve quanto eles tapam a câmera que olha na direção a.
  tapa(a, longe) { const { J, Nucleo: { blocos } } = T, [x, y, z] = J.j.p, k = [x, y, z, longe].join(); if (FT._k !== k) { FT._k = k; FT._a = []; const r = longe + 7; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let q = -5; q <= 5; q++) if (blocos[J.m.get(Math.floor(x + i), Math.floor(y + q), Math.floor(z + j))].arvore) FT._a.push([i, j]); } const s = -Math.sin(a), c = -Math.cos(a); let n = 0; for (const [i, j] of FT._a) { const t = Math.max(0, Math.min(longe + 1, i * s + j * c)), d = Math.hypot(i - s * t, j - c * t); if (d < 5.5) n += (5.5 - d) * 8; } return n; },
  // Longe de Pântano tóxico e Vulcão, que tingem o céu dos vizinhos.
  ceuLimpo(x, z) { for (let i = 0; i < 24; i++) { const r = 50 * (1 + i % 3), a = i * .785; if (T.J.g.coluna(Math.round(x + Math.cos(a) * r), Math.round(z + Math.sin(a) * r)).bio >= 6) return false; } return true; },
  // Cavernas grandes de um tipo, da mais perto para a mais longe do ponto.
  grutas(tipo = 'cristal', [cx, cz] = [0, 0], raio = 700) { const v = new Map(); for (let x = cx - raio; x <= cx + raio; x += 176) for (let z = cz - raio; z <= cz + raio; z += 176) for (const s of T.J.g.cavernasPerto?.(x, z) || []) if (s.tipo === tipo) v.set(s.x + ',' + s.z, s); return [...v.values()].sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); },
  minas([cx, cz] = [0, 0], raio = 500) { const v = new Map(); for (let x = cx - raio; x <= cx + raio; x += 112) for (let z = cz - raio; z <= cz + raio; z += 112) for (const m of T.J.g.minasPerto(x, z)) v.set(m.x + ',' + m.z, m); return [...v.values()].sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); },
  // Um pé no salão, a uma fração do raio na direção do ângulo, olhando para o centro.
  async salao(s, f = .5, a = Math.atan2(s.pe[2] - s.z, s.pe[0] - s.x)) { const { J, Nucleo: { SOLIDO: S } } = T; await FT.ir([Math.round(s.x + Math.cos(a) * s.ax * f), s.y + 6, Math.round(s.z + Math.sin(a) * s.az * f)]); const j = J.j; let y = s.y + 8; const X = Math.floor(j.p[0]), Z = Math.floor(j.p[2]); while (y > 3 && !S[J.m.get(X, y - 1, Z)]) y--; j.p[1] = j.pico = y + .01; j.yaw = Math.atan2(j.p[0] - s.x, j.p[2] - s.z); },
  // Criatura a tantos blocos na frente do olhar, virada para quem olha.
  chama(t, longe = 5, lado = 0, o = {}) { const j = T.J.j, s = Math.sin(j.yaw), c = Math.cos(j.yaw), x = j.p[0] - s * longe + c * lado, z = j.p[2] - c * longe - s * lado, m = T.criarMob(t, [x, FT.chao(x, z, Math.floor(j.p[1]) + 8) + .02, z]); m.yaw = m.alvoYaw = Math.atan2(-(j.p[0] - x), -(j.p[2] - z)); m.chao = true; return Object.assign(m, o); },
  limpa() { const { J } = T; J.mobs.length = 0; J.solto.length = 0; J.proj.length = 0; J.part.length = 0; },
  // Simula com o jogador parado no lugar. ver(i) roda a cada passo e pode parar devolvendo true.
  passa(n, ver) { const { J } = T, p = J.j.p.slice(); for (let i = 0; i < n; i++) { T.simular(1); J.j.p[0] = p[0]; J.j.p[2] = p[2]; if (ver?.(i)) return i; } return n; },
  // Arena plana e vazia no bioma onde se está, para testar comportamento sem o relevo no meio.
  arena(r = 12) { const { J, por, Nucleo: { B } } = T, [x, y, z] = J.j.p.map(Math.floor), base = J.m.get(x, y - 1, z) || B.terra; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -1; c < 5; c++) { const id = c < 0 ? base : 0; if (J.m.get(x + a, y + c, z + b) !== id) por(x + a, y + c, z + b, id, false); } J.solto.length = 0; J.mobs.length = 0; },
};`;
export async function mundo({ arquivo = 'fauna.html', semente = '2024', dif = 1, criativo = 0, qual = 'alta', porta, L, A } = {}) {
  const b = await abrir(pathToFileURL(path.join(SAIDA, arquivo)).href + '?teste', { porta, L, A });
  try {
    await b.espera(`document.body?.classList.contains('ok') && window.T ${arquivo === 'fauna.html' ? '&& window.FA_T' : ''}`); await b.js(`T.OP.qual = '${qual}'; T.R.qualidade('${qual}'); T.R.ajustar = () => {}; 0`); await b.js(FT);
    await b.js(`(async () => { T.criarMundo('Fauna', '${semente}', ${dif}, ${criativo}); T.J.semTrava = true; window.requestAnimationFrame = () => 0; await FT.pronto(); T.J.t = .2; })()`); return b;
  } catch (e) { console.log(b.erros); await b.fechar(); throw e; }
}
