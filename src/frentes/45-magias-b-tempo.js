/* ====================== MAGIAS DO VÉU: TEMPO E ACERTO ====================== */
// Uma magia é um dado no mundo: tipo, lugar, idade e fases. O desenho e o dano leem as mesmas contas daqui, então o que se vê é o que fere.
// fases: [nome, segundos]. ritmo muda só o aviso: 1.25 dá mais tempo, .8 dá menos. Medidas em blocos; velocidades em blocos por segundo.
const MG_PADRAO = {
  // Sair do círculo antes de os doze sinais acenderem.
  selo: { r: 3.5, alt: 4, dano: 7, aviso: [['nasce', .35], ['acende', 1.15], ['trava', .35]], golpe: .25, fim: .9 },
  // Segue o alvo até os anéis alinharem. Travou, não vira mais: sair da linha ou pôr um bloco no meio.
  feixe: { r: .9, alcance: 22, segue: 2.2, dano: 8, aviso: [['nasce', .35], ['alinha', 1.05], ['trava', .8]], golpe: .75, fim: .7 },
  // Cada marca tem o próprio tempo. folga: o corredor que sempre sobra entre duas marcas.
  chuva: { r: 1.5, raio: 9.5, alto: 12, marcas: 9, folga: 1.6, espera: 1.7, passo: .26, dano: 5, aviso: [['nasce', .5]], golpe: 0, fim: .9 },
  // Abre, mostra a sombra e solta. Bater no anel (força) o fecha antes.
  portal: { r: 1.35, forca: 12, cria: 'espreita', quantas: 1, dano: 0, aviso: [['nasce', .8]], sombra: 1.2, sai: .35, golpe: 0, fim: .8 },
  // Puxa para o meio e fecha. vao: largura da abertura, que nunca diminui. Sair por ela.
  campo: { r: 7, rFim: 2.6, vao: 3.2, gira: .32, puxa: 1.5, alt: 5, dano: 9, raspa: 2, aviso: [['nasce', 1], ['puxa', 4.6], ['trava', .35]], golpe: .3, fim: .9 },
  // Anéis em volta do corpo, em três alturas. Fica até MG_encerra: é o sinal da fase final, e não fere.
  coroa: { r: 1.7, alto: 3.3, aneis: 3, dano: 0, aviso: [['nasce', .8]], golpe: Infinity, fim: .9 },
};
let MG_conta = 0;
// p: [x, y, z] no chão. Em o, qualquer campo de MG_PADRAO, mais paleta, dono, s (semente) e o que cada tipo pede (dir, alvo).
function MG_nova(tipo, p, o = {}) {
  const D = MG_PADRAO[tipo], id = ++MG_conta, m = { tipo, id, t: 0, idade: 0, ...D, ritmo: 1, s: id * .37 % 1 * 97 + 1, pegou: new Map(), ...o, p: [...p] };
  m.fases = m.aviso.map(([n, d]) => [n, d * m.ritmo]); m.nasce = m.fases[0][1];
  if (tipo === 'chuva') { m.lista = MG_marcas(p[0], p[2], m.raio, m.marcas, m.r, m.folga, m.s, m.alvo); m.fases.push(['golpe', (m.lista.length - 1) * m.passo + m.espera * m.ritmo + .35]); }
  else if (tipo === 'portal') for (let i = 0; i < m.quantas; i++) m.fases.push(['sombra', m.sombra * m.ritmo], ['golpe', m.sai]);
  else m.fases.push(['golpe', m.golpe]);
  m.fases.push(['fim', m.fim]); m.para = m.fases.some(q => q[0] === 'trava') ? MG_aviso(m) - m.fases.find(q => q[0] === 'trava')[1] : Infinity; // quando os anéis param de girar
  if (tipo === 'feixe') { const d = m.dir || [0, 0, -1], n = Math.hypot(...d); m.dir = d.map(v => v / n); m.livre ??= m.alcance; }
  if (tipo === 'campo') m.a0 ??= MG_h(m.s, 5) * MG_VOLTA;
  return m;
}
// Em que fase está: nome, posição na lista, segundos nela e fração de 0 a 1.
function MG_fase(m, t = m.t) { for (let i = 0; i < m.fases.length; i++) { const [n, d] = m.fases[i]; if (t < d) return { n, i, t, d, k: d === Infinity ? 0 : t / d }; t -= d; } return { n: 'acabou', i: m.fases.length, t, d: 0, k: 1 }; }
// Segundos do nascimento ao primeiro golpe.
const MG_aviso = m => { let s = 0; for (const [n, d] of m.fases) { if (n === 'golpe') break; s += d; } return s + (m.tipo === 'chuva' ? m.espera * m.ritmo : 0); };
// Quanto do traço já nasceu. Interrompida no meio, a magia se parte do tamanho que tinha.
const MG_traco = (m, f) => m.solta ? m.solta.traco : f.n === 'nasce' ? suave(0, 1, f.k) : 1;
// Vai direto para o fim, sem golpe: quem conjurava caiu, ou o portal apanhou.
function MG_encerra(m) { const f = MG_fase(m); if (f.n === 'fim' || f.n === 'acabou') return; m.solta = { traco: MG_traco(m, f), q: MG_aperto(m, f), t: m.t }; m.fases = [m.fases.at(-1)]; m.t = 0; }
function MG_anda(m, dt) { m.t += dt; m.idade += dt; return MG_fase(m).n !== 'acabou'; }

/* ---------- chuva ---------- */
// Marcas separadas por 2r + folga. A primeira cai no alvo; as outras, sem olhar para ele.
function MG_marcas(cx, cz, R, n, r, folga, s, alvo) {
  const l = alvo ? [[alvo[0], alvo[2]]] : [];
  for (let i = 0; i < n * 120 && l.length < n; i++) { const a = MG_h(s, i) * MG_VOLTA, d = Math.sqrt(MG_h(s + 9, i)) * (R - r), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (l.every(q => Math.hypot(q[0] - x, q[1] - z) >= 2 * r + folga)) l.push([x, z]); }
  return l;
}
// q: 0 a 1, do contorno ao miolo; b: segundos desde a batida, negativo antes dela.
function MG_marca(m, i) { const aviso = m.espera * m.ritmo, t = (m.solta ? m.solta.t : m.t) - m.nasce - i * m.passo; return { q: trava(t / aviso), b: t - aviso }; }

/* ---------- campo de gravidade ---------- */
const MG_aperto = (m, f) => m.solta ? m.solta.q : f.n === 'nasce' ? 0 : f.n === 'puxa' ? f.k : 1;
// R: raio de agora; a: ângulo do meio da abertura; meio: metade dela, sempre com a mesma largura em blocos.
function MG_campo(m) { const f = MG_fase(m), R = mistura(m.r, m.rFim, MG_aperto(m, f)); return { f, R, a: m.a0 + m.gira * m.idade, meio: Math.asin(Math.min(1, m.vao / 2 / R)), puxa: f.n === 'puxa' ? m.puxa * suave(0, .1, f.k) : 0 }; }
// O que o campo faz com um corpo em dt: desloca [dx, dz], e raspa quem força a parede por dentro. Na abertura não há puxão nem parede.
// É deslocamento, não velocidade: no ar o jogador freia menos, e pular multiplicaria o puxão.
function MG_arrasta(m, p, dt) {
  const c = MG_campo(m), x = p[0] - m.p[0], z = p[2] - m.p[2], d = Math.hypot(x, z) || 1e-6, r = { dx: 0, dz: 0, raspa: false }; if (c.f.n === 'fim' || c.f.n === 'acabou' || c.f.n === 'nasce' || p[1] > m.p[1] + m.alt || p[1] < m.p[1] - 2 || d > c.R + .6) return r;
  let g = Math.atan2(z, x) - c.a; g = Math.atan2(Math.sin(g), Math.cos(g)); if (Math.abs(g) < c.meio && d > c.R * .3) return r;
  let v = d > c.R ? 0 : -Math.min(d, c.puxa * dt); if (d > c.R - .35) { if (d < c.R) { v = c.R - .35 - d; r.raspa = true; } else v = c.R + .6 - d; v = trava(v, -9 * dt, 9 * dt); }
  r.dx = x / d * v; r.dz = z / d * v; return r;
}

/* ---------- feixe ---------- */
// Vira para o alvo no máximo segue radianos por segundo, cada vez menos até travar.
function MG_mira(m, alvo, dt) {
  const f = MG_fase(m); if (f.n !== 'nasce' && f.n !== 'alinha') return; const d = alvo.map((v, i) => v - m.p[i]), n = Math.hypot(...d); if (n < .01) return; const u = d.map(v => v / n);
  const g = Math.acos(trava(u[0] * m.dir[0] + u[1] * m.dir[1] + u[2] * m.dir[2], -1, 1)), k = Math.min(1, m.segue * dt * (f.n === 'alinha' ? 1 - .8 * suave(.5, 1, f.k) : 1) / Math.max(g, 1e-5)); if (g < 1e-5) return;
  const q = g > 3.1 ? [m.dir[0] + m.dir[2] * k, m.dir[1], m.dir[2] - m.dir[0] * k] : m.dir.map((v, i) => (Math.sin((1 - k) * g) * v + Math.sin(k * g) * u[i]) / Math.sin(g)), l = Math.hypot(...q); m.dir = q.map(v => v / l); // de costas para o alvo, qualquer lado serve
}

/* ---------- quem é atingido ---------- */
// O corpo em p, com altura h, está onde o golpe cai? Vale antes do golpe também: é o que o aviso promete.
function MG_dentro(m, p, h = 1.8, i) {
  if (m.solta) return false; const x = p[0] - m.p[0], z = p[2] - m.p[2], alto = p[1] < m.p[1] + (m.alt || 3) && p[1] + h > m.p[1] - 3.5;
  if (m.tipo === 'selo') return alto && Math.hypot(x, z) < m.r;
  if (m.tipo === 'campo') return alto && Math.hypot(x, z) < m.rFim + .2;
  if (m.tipo === 'chuva') return m.lista.some((q, k) => (i === undefined ? MG_marca(m, k).b < .15 : k === i) && Math.hypot(p[0] - q[0], p[2] - q[1]) < m.r && p[1] < (q[2] ?? m.p[1]) + 3 && p[1] + h > (q[2] ?? m.p[1]) - .3); // q[2]: onde o fragmento para; debaixo de telhado, é em cima dele
  if (m.tipo === 'feixe') { // do eixo do feixe até o corpo, que é um segmento em pé
    let y = p[1] + h / 2; for (let k = 0; k < 2; k++) { const s = trava(x * m.dir[0] + (y - m.p[1]) * m.dir[1] + z * m.dir[2], 0, m.livre), Y = m.p[1] + m.dir[1] * s; y = trava(Y, p[1], p[1] + h); if (k) return Math.hypot(x - m.dir[0] * s, y - Y, z - m.dir[2] * s) < m.r + .25; }
  }
  return false;
}
// O golpe deste instante no corpo c = { p, h }: nada, ou o dano e o empurrão. Cada golpe pega cada corpo uma vez. tapado(m, c): há parede no caminho?
function MG_acerto(m, c, tapado) {
  const f = MG_fase(m); if (f.n !== 'golpe' || !m.dano) return null; const ja = m.pegou.get(c) || 0; let bit = 1, x = c.p[0] - m.p[0], z = c.p[2] - m.p[2], forca = 6;
  if (m.tipo === 'chuva') { const i = m.lista.findIndex((q, i) => { const { b } = MG_marca(m, i); return b >= 0 && b < .15 && !(ja & 1 << i) && MG_dentro(m, c.p, c.h, i); }); if (i < 0) return null; bit = 1 << i; x = c.p[0] - m.lista[i][0]; z = c.p[2] - m.lista[i][1]; forca = 3; }
  else if (ja || !MG_dentro(m, c.p, c.h)) return null;
  if (m.tipo === 'feixe') { [x, , z] = m.dir; forca = 8; } if (tapado?.(m, c)) return null; m.pegou.set(c, ja | bit); const n = Math.hypot(x, z) || 1; return { dano: m.dano, kx: x / n * forca, kz: z / n * forca };
}
