// Uma noite inteira do jogo no Node, sem criar ninguém à mão: quem nasce, quantos hostis ao mesmo tempo, e se algum nasce sob luz de tocha. provas/veu_noite.gd faz a mesma pela cena principal.
//   node godot/ferramentas/veu-noite.mjs <dificuldade 1|2> <sorteio>     Os sorteios não andam juntos nos dois lados: compara-se a distribuição, não cada nascimento.
import { abrirJogo, gravar } from './comum.mjs';
const [dif, sorteio] = process.argv.slice(2).map(Number), T = await abrirJogo(), { J, R } = T, B = T.Nucleo.B, DT = 1 / 30, suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
T.mundo(100, { gen: 4, dif }); const casa = J.g.nascer(); T.perto(casa[0], casa[2], 5); J.criativo = false; J.j.p = [...casa]; let tochas = 0;
for (let k = 0; k < 12; k++) { const x = Math.floor(casa[0] + Math.cos(k * Math.PI / 6) * 27), z = Math.floor(casa[2] + Math.sin(k * Math.PI / 6) * 27); let y = 130; while (y > 1 && !T.avalia('SOLIDO')[J.m.get(x, y - 1, z)]) y--; T.por(x, y, z, B.lanterna); tochas++; }
let s = sorteio * 7919; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32: o gerador simples das lutas correlaciona sorteios seguidos, e aqui ângulo, distância e altura saem em fila
const visto = new WeakSet(), nasc = {}; let maior = 0, tocha = 0, perto = 0, n = 0; J.t = .5; J.dia = 1; J.mobs.length = 0;
for (let i = 0; i < 12600; i++) {
  const y = Math.sin(J.t * Math.PI * 2) / Math.hypot(1, .32); R.dia = suave(-.04, .34, y); R.noite = suave(.06, -.16, y); J.j.p = [...casa]; J.j.v = [0, 0, 0]; J.j.vida = 20; J.j.fome = 20; J.estado = 'jogo'; J.clima = { chove: false, i: 0, n: 1, t: 1e9 }; T.simular(1, DT);
  for (const m of J.mobs) if (!visto.has(m)) { visto.add(m); if (!m.d.mau || m.parte) continue; n++; nasc[m.t] = (nasc[m.t] || 0) + 1; if (J.m.luz(...m.p.map(Math.floor), 1) > 3) tocha++; if (Math.hypot(m.p[0] - casa[0], m.p[1] - casa[1], m.p[2] - casa[2]) < 13) perto++; }
  maior = Math.max(maior, J.mobs.filter(m => m.d.mau && !m.parte).length); if (i % 900 === 899) J.mobs = J.mobs.filter(m => !m.d.mau);
}
const r = { dif, sorteio, casa, tochas, nasceram: n, nasc, maior, tocha, perto }; gravar(`provas/veu/noite_${dif}_${sorteio}.json`, JSON.stringify(r)); console.log(JSON.stringify(r)); process.exit(0);
