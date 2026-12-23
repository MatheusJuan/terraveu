/* ====================== INIMIGOS DO VÉU: BASE ====================== */
// Quatro hostis: vigia (Sentinela prismática), vulto (Espreitador espectral), cisma (Fragmento vivo) e arauto (Arauto).
// Quem não está nesta lista não nasce, não entra no diário e não ganha ovo no catálogo: o jogo fica como estava. Continua existindo para criarMob e para a prévia, que liga os quatro ao montar.
const IN_NO_JOGO = [];
function IN_criar(k, d, texto, onde) {
  const entra = IN_NO_JOGO.includes(k), regra = d.nasce; d.nasce = l => entra ? regra(l) : 0;
  Object.defineProperty(MOB, k, { value: d, enumerable: entra, writable: true, configurable: true }); Object.defineProperty(BICHOS, k, { value: [texto, onde], enumerable: entra, writable: true, configurable: true });
}
/* ---------- materiais: dois roxos do Véu, sem azul ---------- */
const IN_CR = materia('#8a44ee', 'gelo', { luz: .14, varia: .4, topo: .1 }), IN_CR_E = materia('#4f23a4', 'gelo', { luz: .08, varia: .35, topo: .1 }), IN_CR_C = materia('#c493ff', 'gelo', { luz: .24, varia: .25, topo: .06 }), IN_NEON = materia('#b14bff', null, { luz: 1.05, varia: 0, topo: 0 });
const IN_VOZ = k => MOB[k].voz; // nenhum som novo: cada um fala com a voz de um hostil que já existe
/* ---------- contas comuns ---------- */
const IN_peito = () => [J.j.p[0], J.j.p[1] + J.j.h * .62, J.j.p[2]];
// Nada sólido entre a e b? Mato e flor não contam.
const IN_ve = (a, b) => { const d = b.map((v, i) => v - a[i]), n = Math.hypot(...d); for (let s = .25; s < n; s += .25) if (SOLIDO[J.m.get(...a.map((v, i) => Math.floor(v + d[i] * s / n)))]) return false; return true; };
// Há presa? Agachado, ela só é vista de perto; quem já acordou vê mais longe.
const IN_presa = (m, dist, ve, larga) => !J.criativo && J.estado !== 'morto' && dist < (m.desperto || m.bravo ? larga : J.j.agacha ? ve * .5 : ve);
const IN_perto = (m, longe = 22) => trava(1.1 - Math.hypot(m.p[0] - J.j.p[0], m.p[2] - J.j.p[2]) / longe); // volume pela distância
// Muda de momento. Pose, golpe e desenho leem m.fz e m.fzT, os segundos nele.
const IN_fase = (m, fz) => { m.fz = fz; m.fzT = 0; };
// Fim do quadro de quem cuida da própria ia: ritmo, lava e fogo pela fauna, e o sol, que desfaz as criaturas do Véu.
function IN_corpo(m, dt, { cx, cy, cz }) {
  FA_corpo(m, dt, cx, cy, cz); if (!J.mobs.includes(m) || J.criativo || R.dia <= .55 || J.m.luz(cx, cy + 1, cz, 0) <= 13) return;
  if (Math.random() < .5) part(m.p[0] + sorte(-.4, .4), m.p[1] + sorte(m.h), m.p[2] + sorte(-.4, .4), C.roxo, { v: [0, 1.6, 0], g: 0, brilho: 1.2, vida: .8 }); m.vida -= dt * 3; if (m.vida <= 0) FA_sumir(m);
}
