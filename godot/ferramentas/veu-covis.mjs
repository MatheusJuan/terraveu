// Os covis da 1.57.1 no original, com o corpo do jogador e o terreno gerado: subir andando da encosta até o pátio do observatório, e sair do magma da Fênix a partir do ponto mais longe da pedra.
// Sai em gerado/provas/veu/covis.json; provas/veu_covis.gd refaz igual.   node godot/ferramentas/veu-covis.mjs
import { abrirJogo, gravar } from './comum.mjs';
const T = await abrirJogo(), { J } = T, V = T.avalia, DT = 1 / 60, SEMENTES = [100, 7, 2024], r4 = v => +v.toFixed(4), saida = { observatorios: [], magmas: [] }, solido = (x, y, z) => V('SOLIDO')[J.m.get(Math.floor(x), Math.floor(y), Math.floor(z))];
V('part = () => {}; efeito = () => {}; recado = () => {}');
const nasce = p => { Object.assign(J.j, { p: [...p], v: [0, 0, 0], vida: 20, ar: 12, chao: true, pit: 0, agacha: false, corre: false, barco: null, inv0: 0, pico: p[1], fogo: 0, tick: 0, fome: 20, sac: 6, exa: 0 }); J.estado = 'jogo'; J.tecla = {}; J.voa = false; J.criativo = false; };
// Anda reto na direção de yaw; quando para de avançar, pula. Devolve quantos segundos levou até chegou(p), ou nada.
function anda(yaw, chegou, limite) { J.j.yaw = yaw; let antes = [...J.j.p]; for (let i = 0; i < limite * 60; i++) { const preso = i > 5 && Math.hypot(J.j.p[0] - antes[0], J.j.p[2] - antes[2]) < .01; antes = [...J.j.p]; J.tecla = { KeyW: true, ...(preso && { Space: true }) }; V('jogador')(DT); if (chegou(J.j.p)) return r4((i + 1) * DT); if (J.estado === 'morto') return null; } return null; }
for (const seed of SEMENTES) {
  T.mundo(seed, { gen: 4 }); J.j.p = [0, 80, 0]; const obs = V('GU_perto')(3).slice(0, 4);
  for (const o of obs) { T.perto(o.x + o.dx * 24, o.z + o.dz * 24, 2); for (const v of [-2, 0, 2]) {
    const x = o.x + .5 + 36 * o.dx - v * o.dz, z = o.z + .5 + 36 * o.dz + v * o.dx, p = [x, J.g.coluna(Math.floor(x), Math.floor(z)).h + 1.02, z]; nasce(p); const t = anda(Math.atan2(o.dx, o.dz), q => (q[0] - o.x - .5) * o.dx + (q[2] - o.z - .5) * o.dz < 16, 25); saida.observatorios.push({ seed, x: o.x, z: o.z, y: o.y, dx: o.dx, dz: o.dz, v, p: p.map(r4), chega: t, onde: J.j.p.map(r4) }); } }
  const F = V('FX_FR'), l = F.craterasPerto(V('FX_contexto')(), 0, 0, 5).filter(l => l.anel).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; if (!l) continue; T.perto(l.x, l.z, 2);
  // Superfície do magma dentro da beira, e a pedra em que se sobe a partir dele: o topo até um bloco acima, com o corpo cabendo.
  const LAVA = V('LAVA'), lava = [], pedra = []; for (let a = -13; a <= 13; a++) for (let b = -13; b <= 13; b++) { const x = l.x + a, z = l.z + b; for (let y = l.y + 4; y > l.y - 6; y--) { const id = J.m.get(x, y, z); if (LAVA[id]) { if (Math.hypot(a, b) < 10.2) lava.push([x, y, z]); break; } if (V('SOLIDO')[id]) { if (!solido(x, y + 1, z) && !solido(x, y + 2, z)) pedra.push([x, y, z]); break; } } }
  let pior = null; for (const q of lava) { let m = null; for (const s of pedra) { if (s[1] - q[1] > 1) continue; const d = Math.hypot(s[0] - q[0], s[2] - q[2]); if (!m || d < m.d) m = { d, s }; } if (m && (!pior || m.d > pior.d)) pior = { q, ...m }; }
  const p = [pior.q[0] + .5, pior.q[1] + .3, pior.q[2] + .5]; nasce(p); const yaw = Math.atan2(p[0] - pior.s[0] - .5, p[2] - pior.s[2] - .5); let i = 0, t = null; J.j.yaw = yaw; for (; i < 600 && t === null; i++) { J.tecla = { KeyW: true, Space: true }; V('jogador')(DT); const c = J.j.p.map(Math.floor); if (!LAVA[J.m.get(...c)] && J.j.chao) t = r4((i + 1) * DT); if (J.j.vida <= 0) break; }
  saida.magmas.push({ seed, x: l.x, z: l.z, y: l.y, celulas: lava.length, longe: r4(pior.d), p, yaw: r4(yaw), sai: t, vida: r4(J.j.vida) });
}
gravar('provas/veu/covis.json', JSON.stringify(saida)); const o = saida.observatorios; console.log(`observatórios: ${o.length} subidas em ${o.length / 3}, ${o.filter(q => q.chega).length} chegam ao pátio; tempos ${o.map(q => q.chega).join(' ')}`); for (const m of saida.magmas) console.log('magma', JSON.stringify(m)); process.exit(0);
