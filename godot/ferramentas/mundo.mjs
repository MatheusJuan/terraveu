// A tabela dos blocos, os itens e o lugar de começo da POC, tirados do próprio núcleo do jogo. O terreno quem gera é a biblioteca nativa (nativo.mjs).
import { abrirJogo, compacta, gravar } from './comum.mjs';
export const LUGAR = { semente: 100, geracao: 4, centro: [40, 19], raio: 13 }; // campina encostada na ilha do vulcão
const { semente, geracao, centro: [CX, CZ], raio: R } = LUGAR, T = await abrirJogo(), N = T.Nucleo, g = N.gerador(semente, geracao), m = new N.Mundo(), VEDA = N.blocos.map(b => +!!(b.op && b.tipo === 1));

/* ---------- blocos ---------- */
const nove = c => [...c.slice(0, 6), c[6] ?? -1, c[7] ?? 0, c[8] ?? 0];
gravar('mundo/blocos.json', JSON.stringify(N.blocos.map((b, i) => ({
  k: b.k, n: b.n, tipo: b.tipo, veda: VEDA[i], opac: N.OPAC[i], solido: N.SOLIDO[i], folha: N.FOLHA[i], luz: b.luz || [0, 0], nivel: N.NIVEL[i], lava: N.LAVA[i], tex: b.tex || [0, 0, 0], dureza: Number.isFinite(b.dureza) ? b.dureza : -1, drop: b.drop ?? null, ferr: b.ferr || '', mk: b.nivel || 0, troca: +!!b.troca, sobe: +!!b.sobe, vidro: +!!b.vidro, oca: +!!b.oca, arvore: b.arvore || '', tronco: b.tronco || '',
  colisao: N.colisao[i], mira: (b.tipo === 2 ? [[2.4, 0, 2.4, 13.6, 13.6, 13.6]] : b.caixas ? (b.porta || b.vira ? b.corpo : b.caixas) || b.caixas : [[0, 0, 0, 16, 16, 16]]).map(c => c.slice(0, 6).map(v => v / 16)), caixas: b.caixas?.map(nove), porta: b.porta?.eixo || '', var: b.var, relevo: b.relevo, malha: b.malha, firme: +!!b.firme, frutos: b.frutos, tapete: +!!b.tapete, lado: b.lado ? N.T[b.lado] : -1,
}))));

gravar('mundo/itens.json', JSON.stringify(Object.fromEntries(Object.values(N.itens).map(i => [i.k, { n: i.n, bloco: i.bloco ?? 0, max: i.max }]))));

for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) { const c = g.gerar(CX + a, CZ + b); m.entrar(CX + a, CZ + b, c.b, c.topo); }
/* ---------- onde se começa ---------- */
// Campina quase plana, a céu aberto, a mais perto possível do vulcão.
let melhor = null, vul = null; for (let x = (CX - R) * 16; x < (CX + R + 1) * 16; x += 4) for (let z = (CZ - R) * 16; z < (CZ + R + 1) * 16; z += 4) { const c = g.coluna(x, z); if (c.bio === N.BIOMA.VULCAO && c.centro) vul = c.centro; }
for (let x = (CX - 7) * 16; x < (CX + 8) * 16; x += 2) for (let z = (CZ - 7) * 16; z < (CZ + 8) * 16; z += 2) { const y = g.coluna(x, z).h, d = Math.hypot(x - vul[0], z - vul[1]); if (y < N.MAR + 2 || melhor && d >= melhor[3] || N.blocos[m.get(x, y, z)].k !== 'relva' || N.SOLIDO[m.get(x, y + 1, z)]) continue; let ok = true; for (let a = -6; a <= 6 && ok; a += 2) for (let b = -6; b <= 6; b += 2) { const c = g.coluna(x + a, z + b); if (c.bio !== N.BIOMA.CAMPINA || Math.abs(c.h - y) > 3) { ok = false; break; } } if (ok) melhor = [x, y + 1, z, d]; }
const [ix, iy, iz] = melhor, yaw = Math.atan2(ix - vul[0], iz - vul[1]);
gravar('mundo/regiao.json', JSON.stringify({ ...LUGAR, altura: N.H, mar: N.MAR, inicio: [ix + .5, iy + .01, iz + .5], giro: yaw, vulcao: vul, vistas: [{ nome: 'agua', p: [522.5, 39.01, 356.5], giro: 4.712, olhar: -.14 }, { nome: 'magma', p: [628.5, 46, 298.5], giro: Math.atan2(628.5 - vul[0], 298.5 - vul[1]), olhar: -.3 }], magma: N.B.magma }));
{ const L = (2 * R + 1) * 16; compacta('mundo/bioma.gz', Uint8Array.from({ length: L * L }, (_, i) => g.coluna((CX - R) * 16 + i % L, (CZ - R) * 16 + (i / L | 0)).bio)); } // o bioma de cada coluna
console.log(`mundo: ${N.blocos.length} blocos; começo em ${melhor.slice(0, 3)}, vulcão em ${vul}`); process.exit(0);
