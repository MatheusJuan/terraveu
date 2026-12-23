/* ====================== SANDWORM: O MODELO E O CORPO ====================== */
// Arenito vivo que nada na areia. As costas são uma chapada: lajes em degraus, com as camadas à mostra, e torres de pedra gasta.
// Boca redonda com oito lâminas: fechadas, viram a broca que abre caminho; abertas, mostram três anéis de dentes.
// O corpo inteiro é uma função do tempo (CH_arco, CH_engolida, CH_jorro): pose, colisão, laboratório e testes usam a mesma conta.
const CH_AREN = materia('#a5714d', 'arenito', { varia: .2 }), CH_OCRE = materia('#c49a68', 'arenito', { varia: .18 }), CH_CLARO = materia('#e9d6b2', 'arenito', { varia: .12 }), CH_TERRA = materia('#6d4636', 'rocha', { varia: .22 }), CH_FUNDO = materia('#46302a', 'rocha', { varia: .2, topo: .06 });
const CH_CARNE = materia('#5e302a', 'barro', { varia: .25, topo: .04 }), CH_GOELA = materia('#2b1014', 'barro', { varia: .25, topo: 0 }), CH_DENTE = materia('#f0e6cc', 'costela', { varia: .1 }), CH_DENTE_V = materia('#c4ab84', 'costela', { varia: .16 }), CH_AMBAR = materia('#ff8a1e', null, { luz: .85, varia: .3, topo: 0 }), CH_BRASA_E = materia('#c2480f', null, { luz: .5, varia: .5, topo: 0 }), CH_LUME = materia('#ffb14a', null, { luz: 1.2, varia: .1, topo: 0 }), CH_SECO = materia('#a99a4e', 'relva_topo', { varia: .25 });
const CH_QUADRO = [[.5, .5], [.5, -.5], [-.5, -.5], [-.5, .5]], CH_roda = (n, r, z, giro = 0) => Array.from({ length: n }, (_, i) => { const a = i * VOLTA / n + giro; return [Math.sin(a) * r, Math.cos(a) * r, z]; });
// Laje em degraus, como uma chapada: cada camada [largura, fundo, altura]. Nasce em y = 0 e cresce para fora.
function CH_laje(camadas, cores, perfil = CAIXA) {
  const aneis = [], mats = []; let y = 0;
  camadas.forEach(([w, d, h], i) => { aneis.push(perfil.map(([u, v]) => [u * w, y, v * d])); mats.push(cores[i][0]); y += h; aneis.push(perfil.map(([u, v]) => [u * w * .97, y, v * d * .97])); mats.push(cores[i][1]); });
  return tubo(aneis, (i, k) => i < 0 ? CH_FUNDO : i % 2 && k % 2 && perfil === CAIXA ? cores[i >> 1][0] : mats[i]);
}
// Prende uma peça no aro do corpo: a é o ângulo em volta dele, zero nas costas; cai é quanto a borda de trás levanta.
const CH_noAro = (tris, a, r, z = 0, cai = 0) => move3(move3(tris, 0, 0, z, cai, 0, 0), Math.sin(a) * r, Math.cos(a) * r, 0, 0, 0, -a);
// Metade da casca de um aro, presa pela espinha: as duas se erguem como guelras e mostram a brasa dos flancos a quem está no chão. v: variação; l: 1 direita, -1 esquerda.
const CH_EIXO = [.1, 1.24], CH_CASCA = (v, l) => {
  const s = q => acaso(977, v, q * l + 40) - .5, lajes = [0, 1, 2].flatMap(i => {
    const a = l * (.34 + i * .66), q = i + 3, alto = 1 - i * .24, w = .9 + s(q) * .08, d = 1.66 + s(q + 9) * .14, dorso = i < 1 || i < 2 && v !== 1;
    return CH_noAro(CH_laje([[w, d, .2 * (.8 + alto * .4)], [w * .8, d * .8, .15 + .1 * alto], ...(dorso ? [[w * .56, d * (.5 + s(q + 20) * .2), .12 + .14 * alto]] : [])], [[CH_TERRA, CH_AREN], [CH_OCRE, CH_AREN], [CH_CLARO, CH_OCRE]], dorso ? CAIXA : CH_QUADRO), a, 1.2, s(q + 31) * .1, -.1);
  });
  // O que o vento deixou em cima: torre com chapéu de pedra, dentes baixos ou uma moita seca.
  const torre = (x, z, h, w) => loft('y', [[x, 1.5, z, w * 1.1, w * 1.1], [x, 1.5 + h * .35, z + .04, w * .72, w * .72], [x + .03, 1.5 + h * .62, z + .07, w * .5, w * .52], [x + .03, 1.5 + h * .66, z + .07, w * 1.02, w], [x + .05, 1.5 + h * .88, z + .1, w * .94, w * .9], [x + .05, 1.5 + h, z + .1, w * .5, w * .5]], OITAVO, (i, k) => i === 3 || i === 4 ? CH_CLARO : i === 0 ? CH_AREN : CH_OCRE);
  const topo = l > 0 ? [() => [...torre(.4, .05, 1.2, .5), ...torre(.72, .42, .5, .32)], () => ponta([.42, 1.5, .1], [.6, 2.1, .45], .3, .26, CH_OCRE), () => []][v]() : [() => ponta([-.5, 1.45, .2], [-.72, 1.95, .5], .26, .22, CH_OCRE), () => torre(-.42, -.1, .7, .42), () => [[-.5, .1, -.32, .6], [-.42, -.06, .02, .74], [-.3, .14, .3, .58], [-.45, .3, -.12, .5], [-.34, -.1, .42, .44]].flatMap(([x, z, q, h]) => ponta([x, 1.6, z], [x + q * .8, 1.6 + h, z + q * .4], .07, .03, CH_SECO, [0, 0, 1]))][v]();
  return move3([...lajes, ...topo], -l * CH_EIXO[0], -CH_EIXO[1], 0);
};
const CH_VERME = () => {
  // Miolo: carne escura com uma faixa de brasa que só aparece quando as lajes se abrem; barriga em placas claras.
  const miolo = [...tubo([[-.86, .98], [-.5, 1.17], [-.16, 1.2], [.2, 1.2], [.54, 1.17], [.86, .98]].map(([z, r]) => CH_roda(12, r, z, VOLTA / 24)), (i, k) => i > 0 && i < 4 && (k < 3 || k > 8) ? (i === 2 ? CH_AMBAR : CH_BRASA_E) : k > 3 && k < 8 ? CH_AREN : CH_CARNE),
    ...[-.44, .02, .48].flatMap((z, i) => CH_noAro(CH_laje([[1.24 - i % 2 * .1, .4, .16]], [[CH_AREN, CH_OCRE]]), Math.PI, 1.06, z)), ...dois([-.24, .3].flatMap(z => CH_noAro(CH_laje([[.5, .42, .12]], [[CH_AREN, CH_OCRE]], CH_QUADRO), 2.5, 1.1, z)))];
  const pa = haste([[0, 0, 0, .34, .2], [.34, -.05, .12, .62, .2], [.78, -.14, .42, .7, .14], [1.12, -.22, .86, .44, .1], [1.24, -.26, 1.3, 0, 0]], (i, k) => i > 1 ? (k < 2 ? CH_CLARO : CH_DENTE_V) : k < 2 ? CH_AREN : CH_TERRA, OITAVO, [0, 1, 0]);
  const gola = Array.from({ length: 10 }, (_, i) => { const a = i * VOLTA / 10, baixo = Math.cos(a) < -.6; return CH_noAro(CH_laje([[.9, 1.25, .26], [.72, 1, .2], [.48, .66, baixo ? .08 : .2]], [[CH_TERRA, CH_AREN], [CH_OCRE, CH_AREN], [CH_CLARO, CH_OCRE]]), a, 1.22, .16, baixo ? -.05 : -.24); }).flat();
  const cabeca = [
    // Por fora até o lábio, e do lábio para dentro: um funil que termina aceso.
    ...tubo([[2.1, .8], [1.75, .98], [1.5, .9], [1.2, 1.04], [.95, .98], [.6, 1.24], [-.3, 1.42], [-.62, 1.46], [-.78, 1.34], [-.72, 1.14], [-.3, 1.02], [.2, .8], [.62, .52], [.9, .3]].map(([z, r]) => CH_roda(16, r, z)), (i, k) => i < 0 ? CH_CARNE : i > 12 ? CH_LUME : i === 12 ? CH_AMBAR : i > 8 ? (k % 2 ? CH_GOELA : CH_CARNE) : i > 6 ? (k % 2 ? CH_CLARO : CH_OCRE) : i > 4 ? CH_TERRA : i % 2 ? CH_GOELA : CH_CARNE), ...gola,
    // Fendas que sentem o tremor: não há olhos.
    ...Array.from({ length: 8 }, (_, i) => CH_noAro(haste([[0, .02, -.2, 0, 0], [0, .07, 0, .13, .1], [0, .02, .2, 0, 0]], CH_AMBAR, LOSANGO, [0, 1, 0]), (i + .5) * VOLTA / 8, 1.4, -.42))].flat();
  const petala = [...loft('z', [[0, -.02, .1, .82, .24], [0, .06, -.2, 1.04, .34], [0, .13, -.75, 1.0, .34], [0, .1, -1.3, .72, .26], [0, 0, -1.78, .4, .2]], [[-.32, .5], [.32, .5], [.5, 0], [.36, -.5], [-.36, -.5], [-.5, 0]], (i, k) => k === 3 ? CH_GOELA : k === 2 || k === 4 ? CH_TERRA : [CH_OCRE, CH_AREN, CH_OCRE, CH_CLARO][Math.max(0, Math.min(3, i))]),
    ...move3(CH_laje([[.66, .8, .12], [.44, .52, .1]], [[CH_AREN, CH_OCRE], [CH_CLARO, CH_CLARO]]), 0, .26, -.62, .02, 0, 0),
    // Garra da ponta e duas fileiras de dentes por dentro, voltados para a goela.
    ...haste([[0, .03, -1.6, .34, .22], [0, -.02, -1.95, .26, .2], [0, -.2, -2.36, .14, .12], [0, -.42, -2.62, 0, 0]], (i, k) => k % 2 ? CH_DENTE : CH_DENTE_V, OITAVO, [0, 1, 0]),
    ...[[-.26, -.3, .3], [.26, -.3, .3], [-.24, -.8, .34], [.24, -.8, .34], [0, -1.2, .32]].flatMap(([x, z, h]) => ponta([x, -.02, z], [x * .9, -.1 - h, z + .2], .15, .13, CH_DENTE, [0, 0, 1]))];
  // Anel de dentes de raio 1: cresce para dentro e aponta para a goela.
  const anel = Array.from({ length: 13 }, (_, i) => { const a = i * VOLTA / 13, l = i % 2 ? .5 : .4, s = Math.sin(a), c = Math.cos(a); return ponta([s * 1.02, c * 1.02, -.04], [s * (1 - l), c * (1 - l), .2], .3, .2, i % 3 ? CH_DENTE : CH_DENTE_V, [0, 0, 1]); }).flat();
  const cauda = [...tubo([[-.8, 1.05], [0, .95], [.9, .66], [1.7, .36], [2.1, .16]].map(([z, r]) => CH_roda(10, r, z)), (i, k) => i > 2 ? CH_DENTE_V : k % 5 < 2 ? CH_OCRE : CH_AREN), ...[0, 1, 2, 3].flatMap(i => CH_noAro(haste([[0, .1, -.4, .1, .3], [0, .5, .5, .12, .5], [0, .62, 1.5, .08, .4], [0, .3, 2.7, 0, 0]], (j, k) => j > 1 ? CH_DENTE : k < 2 ? CH_CLARO : CH_AREN, LOSANGO, [0, 1, 0]), i * VOLTA / 4, .6))];
  return { cabeca, petala, anel, miolo, ...Object.fromEntries([0, 1, 2].flatMap(v => [1, -1].map(l => ['casca' + 'ABC'[v] + (l > 0 ? 'D' : 'E'), CH_CASCA(v, l)]))), paD: pa, paE: espelha(pa), cauda };
};

/* ---------- corpo: aros atrás da cabeça ---------- */
const CH_ESC = [1, 1, 1.03, 1.06, 1.06, 1.05, 1.02, .98, .93, .87, .8, .72, .63, .54, .45], CH_NA = CH_ESC.length; // escala de cada aro; o 0 é a cabeça e o último, a cauda
const CH_LONGE = CH_ESC.reduce((l, e, i) => [...l, i ? l[i - 1] + (i === 1 ? 1.75 : 1.4 * (e + CH_ESC[i - 1]) / 2) : 0], []), CH_RAIO = 1.45; // distância da cabeça e raio de colisão na escala 1
const CH_novoCorpo = () => ({ a: CH_ESC.map(e => ({ x: 0, y: 0, z: 0, pit: 0, yaw: 0, rol: 0, e })), boca: 0, abre: 0, nado: 0 });
// Escreve as matrizes de todas as peças a partir dos aros. Serve ao mundo, ao diário e ao laboratório.
function CH_poseVerme(c, t, por) {
  const [q] = c.a, giro = t * (1.2 + c.boca * 3); por('cabeca', null, q.x, q.y, q.z, q.pit, q.yaw, q.rol, q.e);
  for (let i = 0; i < 8; i++) { por('g' + i, 'cabeca', 0, 0, 0, 0, 0, i * VOLTA / 8); por('p' + i, 'g' + i, 0, 1.24, -.62, mistura(-.34, .95, c.boca) + Math.sin(t * 7 + i * 2.4) * .05 * c.boca, 0, 0); }
  [[.98, -.5, 1], [.8, -.06, -1.3], [.6, .36, 1.7]].forEach(([r, z, v], i) => por('d' + i, 'cabeca', 0, 0, z - c.boca * .12, 0, 0, giro * v, [r, r, 1]));
  for (let i = 1; i < CH_NA; i++) {
    const s = c.a[i]; por('m' + i, null, s.x, s.y, s.z, s.pit, s.yaw, s.rol, s.e); if (i === CH_NA - 1) continue;
    // Fechadas, as lajes escondem a brasa. Abertas, sobem, giram para trás e mostram o vão.
    const arfa = c.abre * (1 + Math.sin(t * 6 - i * .5) * .22); for (const [l, L] of [[1, 'D'], [-1, 'E']]) por('c' + L + i, 'm' + i, l * CH_EIXO[0], CH_EIXO[1] + arfa * .06, arfa * .08, arfa * -.05, 0, l * arfa * .52);
    if (i > 1 && i < 11) for (const [l, L] of [[1, 'D'], [-1, 'E']]) { const r = Math.sin(t * 9 - i * .9) * c.nado; por('n' + L + i, 'm' + i, l * 1.08, -.42, -.1, r * .25, l * (-.25 - r * .5), l * (-.15 + r * .3)); }
  }
}
const CH_JUNTAS = { cabeca: 'cabeca', ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['p' + i, 'petala'])), d0: 'anel', d1: 'anel', d2: 'anel' }, CH_PECAS = [Object.keys(CH_JUNTAS)]; // peças de cada aro
for (let i = 1; i < CH_NA; i++) { const l = CH_PECAS[i] = ['m' + i]; CH_JUNTAS['m' + i] = i < CH_NA - 1 ? 'miolo' : 'cauda'; if (i === CH_NA - 1) continue; for (const L of 'DE') { l.push('c' + L + i); CH_JUNTAS['c' + L + i] = 'casca' + 'ABCBAC'[i % 6] + L; } if (i > 1 && i < 11) for (const L of 'DE') { l.push('n' + L + i); CH_JUNTAS['n' + L + i] = 'pa' + L; } }

/* ---------- as curvas ---------- */
// Uma forma é a inclinação ao longo do comprimento. Misturar inclinações dobra o corpo sem esticar nem encolher.
// pontos: [para a frente, altura]. Devolve { ang(s), S, em(i) }: em(i) é o comprimento até o ponto i.
function CH_forma(pontos) {
  const P = [], marcas = [], n = pontos.length, passo = .25; let S = 0, ant = null; const dens = [];
  for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(q => pontos[Math.min(n - 1, Math.max(0, i + q))]); for (let k = 0; k < 24; k++) { const u = k / 24; dens.push([0, 1].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u))); if (!k) marcas.push(dens.length - 1); } } dens.push(pontos[n - 1]); marcas.push(dens.length - 1);
  const comp = [0]; for (let i = 1; i < dens.length; i++) comp.push(S += Math.hypot(dens[i][0] - dens[i - 1][0], dens[i][1] - dens[i - 1][1]));
  for (let s = 0, i = 1; s <= S; s += passo) { while (i < dens.length - 1 && comp[i] < s) i++; const a = dens[i - 1], b = dens[i]; let g = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ant !== null) g = ant + voltas(g - ant); P.push(ant = g); }
  return { S, em: i => comp[marcas[i]], ang(s) { const q = trava(s / passo, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(q)); return P[i] + (P[i + 1] - P[i]) * (q - i); } };
}
// Parte da âncora (s0 no ponto f0, y0), vai até a cabeça em h e volta pelo corpo, um passo de cada vez.
function CH_traca(corpo, ang, s0, f0, y0, h, { x, z, yaw }, onda = null) {
  let s = s0, f = f0, y = y0; const vai = alvo => { while (Math.abs(alvo - s) > 1e-6) { const d = trava(alvo - s, -.25, .25), a = ang(s + d / 2); f += Math.cos(a) * d; y += Math.sin(a) * d; s += d; } }, dx = -Math.sin(yaw), dz = -Math.cos(yaw);
  vai(h); corpo.a.forEach((q, i) => { vai(h - CH_LONGE[i]); const l = onda ? onda(i) : 0, k = onda ? (onda(i - .5) - onda(i + .5)) / 1.4 : 0; q.x = x + dx * f - dz * l; q.z = z + dz * f + dx * l; q.y = y; q.pit = ang(s); q.yaw = k ? Math.atan2(dz * k - dx, -dz - dx * k) : yaw; q.rol = 0; });
}

/* ---------- os golpes, cada um uma função do tempo ---------- */
// o: { x, z, yaw }, onde a areia se abre e para onde ele vai. chao(x, z): altura da areia. v: ritmo, 1 na primeira fase.
// em(t, corpo) põe o corpo no lugar e devolve { bate, aberto }: se o corpo machuca e se as lajes estão abertas.
// marcos: tempos em segundos. bate: começa a sair; cai: bate no chão; aberto e fecha: a hora de atacar; fim: já sumiu.
const CH_perto = (o, chao) => f => chao(o.x - Math.sin(o.yaw) * f, o.z - Math.cos(o.yaw) * f), CH_deita = 1.05; // altura do eixo do corpo deitado
const CH_ARCO_L = 14, CH_ARCO_P = 19; // onde a boca bate no chão e onde ele para, a partir da saída
function CH_arco(o, chao, v = 1, pausa = 3.6) {
  const c = CH_perto(o, chao), d = CH_deita, y0 = c(0), yL = c(CH_ARCO_L), yP = c(CH_ARCO_P), yE = c(24), alto = Math.max(y0, yL, c(7)) + 6.8, some = [[21.2, Math.max(yP, c(21)) + 1.7], [23.4, yE + .9], [24.8, yE - 1.8], [25.4, yE - 7], [25.6, yE - 30]];
  const A = CH_forma([[-2.4, y0 - 26], [-1.9, y0 - 8], [-1, y0 - 3], [.6, y0 + 1.2], [3, y0 + 4.9], [6.8, alto], [10.6, yL + 5.2], [13.2, yL + 2.3], [15.4, c(15.4) + d + .1], [17.2, c(17.2) + d], [CH_ARCO_P, yP + d], ...some]);
  const B = CH_forma([[-1.6, y0 - 26], [-1.4, y0 - 7], [-.7, y0 - 2.4], [.8, y0 + .3], [3, c(3) + d + .15], [6, c(6) + d], [9, c(9) + d], [12, c(12) + d], [15.4, c(15.4) + d], [17.2, c(17.2) + d], [CH_ARCO_P, yP + d], ...some]);
  const pa = A.em(10), pb = B.em(10), sai = A.em(3) - pa, T = 1.85 / v, cai = T * .66, aberto = T + .35, fecha = aberto + pausa, dura = 2 / v, fim = fecha + dura;
  return { tipo: 'arco', o, marcos: { bate: 0, cai, aberto, fecha, fim }, buracos: [[0, 0, cai + 1.4], [24, fecha, fim + .4]], perigo: [CH_ARCO_L, 2.6],
    em(t, corpo, ergue = 0, agita = 0) {
      const u = trava(t / T), w = trava((t - cai) / (.6 / Math.sqrt(v))) ** 2, e = trava((t - fecha) / dura), h = t < fecha ? mistura(sai - 3.5, 0, 1 - (1 - u) ** 1.55) : (.25 * e + .75 * e * e) * (A.em(15) - pa - 1), folga = t > T && t < fecha ? 1 : 0, arfa = Math.sin(t * 2.6) * .03 * folga;
      CH_traca(corpo, s => mistura(A.ang(pa + s), B.ang(pb + s), w) + arfa * suave(-6, 0, s) + ergue * suave(-6.5, -1, s) * (1 - suave(-1, 1, s) * .5) + agita * Math.sin(s * .9 + t * 21) * .2 * suave(-16, -2, s), -2.2, ...CH_arcoEm(A, B, pa, pb, w, yP + d), h, o, i => Math.sin(i * .62 + 1) * .75 * w * suave(0, 3, i));
      corpo.boca = t < fecha ? Math.max(suave(.25 * T, .55 * T, t) * (1 - suave(cai - .08, cai + .06, t)), folga * (.34 + Math.sin(t * 2.6) * .1)) : (1 - suave(0, .12, e)) * .3; corpo.boca = Math.max(corpo.boca, agita); corpo.abre = suave(aberto - .3, aberto, t) * (1 - suave(fecha - .15, fecha + .1, t)); corpo.nado = folga ? .12 + agita : 1;
      return { bate: t < aberto - .25, aberto: t >= aberto - .15 && t < fecha };
    } };
}
// A âncora do arco é o ponto onde a cabeça para. Um pouco antes dela o corpo já está no chão nas duas formas.
function CH_arcoEm(A, B, pa, pb, w, y) { let f = CH_ARCO_P, h = y; for (let s = 0; s > -2.2 + 1e-6; s -= .2) { const a = mistura(A.ang(pa + s - .1), B.ang(pb + s - .1), w); f -= Math.cos(a) * .2; h -= Math.sin(a) * .2; } return [f, h]; }
// Do buraco para fora: em pé (reta ou de cobra) e tombado na areia.
const CH_tombo = (y0, c) => { const d = CH_deita; return CH_forma([[0, y0 - 30], [0, y0 - 2.2], [.3, y0 - .3], [1.5, y0 + 1.35], [3.4, Math.max(y0, c(3.4)) + 1.6], [5.6, c(5.6) + d + .1], [7.4, c(7.4) + d], [11, c(11) + d]]); };
function CH_engolida(o, chao, v = 1, pausa = 3.6) {
  const c = CH_perto(o, chao), y0 = c(0), A = CH_forma([[0, y0 - 30], [0, y0 - 2.2], [.1, y0 + 2], [.35, y0 + 5], [1, y0 + 9]]), B = CH_tombo(y0, c), alto = 9.6, sobe = .6 / Math.sqrt(v), tomba = sobe + .75 / v, cai = tomba + .75, aberto = cai + .2, fecha = aberto + pausa, fim = fecha + 1.5 / v, a0 = A.em(1), b0 = B.em(1);
  return { tipo: 'engolida', o, marcos: { bate: 0, cai, aberto, fecha, fim }, buracos: [[0, 0, fim]], perigo: [0, 2.9],
    em(t, corpo, ergue = 0, agita = 0) {
      const u = trava(t / sobe), w = trava((t - tomba) / .75) ** 2.2, e = trava((t - fecha) / (fim - fecha)), h = t < fecha ? mistura(-3.4, alto, 1 - (1 - u) ** 2) : mistura(alto, -4.5, e * e * (1.6 - .6 * e)), folga = t > cai && t < fecha ? 1 : 0, treme = t > sobe && t < tomba ? Math.sin(t * 34) * .035 : 0, arfa = Math.sin(t * 2.6) * .03 * folga;
      CH_traca(corpo, s => mistura(A.ang(a0 + s), B.ang(b0 + s), w) + treme * suave(1, 8, s) + arfa * suave(3, 9, s) + ergue * suave(2, 8, s) + agita * Math.sin(s * .9 + t * 21) * .2 * suave(0, 8, s), 0, 0, y0 - 2.2, h, o);
      corpo.boca = Math.max(t < fecha ? Math.max(1 - suave(sobe * .75, sobe * .95, t), suave(tomba, cai - .1, t) * (1 - suave(cai - .05, cai + .1, t)) * .8, folga * (.34 + Math.sin(t * 2.6) * .1)) : (1 - suave(0, .2, e)) * .3, agita); corpo.abre = suave(aberto - .3, aberto, t) * (1 - suave(fecha - .15, fecha + .1, t)); corpo.nado = folga ? .12 + agita : .8;
      return { bate: t < sobe + .1 || t > tomba + .15 && t < cai + .05, aberto: t >= aberto - .15 && t < fecha };
    } };
}
// Erguido como uma cobra: jorra areia, cansa e tomba para a frente. tiros: quando cada rajada sai. mira(t): giro a mais, para seguir o alvo.
function CH_jorro(o, chao, v = 1, pausa = 3.6, tiros = 3, entrada = false) {
  const c = CH_perto(o, chao), y0 = c(0), A = CH_forma([[0, y0 - 30], [0, y0 - 2.2], [-.5, y0 + 1.4], [-.7, y0 + 4], [.2, y0 + 6.2], [2, y0 + 7], [3.6, y0 + 6.5]]), B = CH_tombo(y0, c), sobe = 1.1 / v, passo = .85 / v, saem = Array.from({ length: tiros }, (_, i) => sobe + .75 / v + i * passo), tomba = entrada ? 3.3 : saem.at(-1) + .55, cai = tomba + .8, aberto = cai + .2, fecha = entrada ? tomba : aberto + pausa, fim = fecha + 1.5 / v, a0 = A.em(1), b0 = B.em(1), alto = 10;
  return { tipo: entrada ? 'entrada' : 'jorro', o, tiros: entrada ? [] : saem, marcos: { bate: 0, cai, aberto, fecha, fim }, buracos: [[0, 0, fim]], perigo: null,
    em(t, corpo, ergue = 0, agita = 0) {
      const u = suave(0, sobe, t), w = entrada ? 0 : trava((t - tomba) / .8) ** 2.2, e = trava((t - fecha) / (fim - fecha)), h = t < fecha ? mistura(-3.4, alto, u) : mistura(alto, -4.5, e * e * (1.6 - .6 * e)), folga = t > cai && t < fecha ? 1 : 0, vivo = (1 - w) * u;
      // Antes de cada rajada a cabeça recua; no disparo, vai para a frente.
      let puxa = 0; for (const s of entrada ? [] : saem) puxa += suave(s - .5, s - .06, t) * (1 - suave(s - .06, s + .06, t)) * .3 - suave(s - .05, s + .04, t) * (1 - suave(s + .04, s + .4, t)) * .25; const ruge = entrada ? suave(1.2, 1.5, t) * (1 - suave(2.7, 3.1, t)) : 0;
      CH_traca(corpo, s => mistura(A.ang(a0 + s), B.ang(b0 + s), w) + (Math.sin(t * 1.7 - s * .35) * .07 + puxa + ruge * (Math.sin(t * 40) * .025 - .03)) * vivo * suave(2, 9, s) + Math.sin(t * 2.6) * .03 * folga * suave(3, 9, s) + ergue * suave(2, 8, s) + agita * Math.sin(s * .9 + t * 21) * .2 * suave(0, 8, s), 0, 0, y0 - 2.2, h, o, i => Math.sin(t * 1.3 - i * .5) * .35 * vivo * suave(7, 0, i));
      let boca = 0; for (const s of entrada ? [] : saem) boca = Math.max(boca, suave(s - .45, s - .1, t) * (1 - suave(s + .15, s + .4, t))); corpo.boca = Math.max(boca, ruge, folga * (.34 + Math.sin(t * 2.6) * .1), agita, vivo * .14);
      corpo.abre = entrada ? ruge * .5 : suave(aberto - .3, aberto, t) * (1 - suave(fecha - .15, fecha + .1, t)); corpo.nado = folga ? .12 + agita : .5;
      return { bate: t < sobe * .8 || !entrada && t > tomba + .2 && t < cai + .05, aberto: !entrada && t >= aberto - .15 && t < fecha };
    } };
}

/* ---------- registro ---------- */
const CH_SUMIDO = Object.fromEntries(Object.keys(CH_JUNTAS).map(j => [j, 1])), CH_RETRATO = CH_novoCorpo();
// Na luta quem desenha é a frente, aro por aro, cada um com a própria luz. Aqui fica a pose do diário: erguido, com o que está fora da areia.
function CH_poseSandworm(e, m, t, por) {
  if (m.ch || m.de) return CH_SUMIDO; CH_jorro({ x: 0, z: 0, yaw: 0 }, () => 0, 1, 1).em(1.1 + 1e-3, CH_RETRATO); CH_RETRATO.boca = .8; CH_poseVerme(CH_RETRATO, t, por);
  return Object.fromEntries(CH_PECAS.flatMap((l, i) => CH_RETRATO.a[i].y < -.6 ? l.map(j => [j, 1]) : []));
}
ESCULPIDOS.sandworm = { malhas: CH_VERME, pose: CH_poseSandworm, ritmo: () => 1, max: 3, juntas: CH_JUNTAS };
MOB.sandworm = { n: 'Sandworm', mau: true, chefe: true, vida: 240, l: 1.4, h: 2.8, vel: 0, dano: 6, xp: 110, voz: [60, 32], pecas: [[0, 0, 0, 1, 1, 1, CH_OCRE.cor]], cai: [['presa_sandworm', 1, 1], ['essencia', 3, 5], ['prisma', 3, 4]] };
BICHOS.sandworm = ['Nada na areia e sente cada passo. Entre um golpe e outro ele cansa, tomba e abre as lajes: é a hora de bater. Só acorda se alguém tocar o sino três vezes.', 'Nas Dunas, onde costelas de pedra guardam um sino'];

/* ---------- derrota ---------- */
// Parte da pose em que ele caiu: estremece, ergue a cabeça num último urro, tomba e vira areia, da cauda para a boca.
const CH_MORTE = { tomba: 1.9, desfaz: 2.2, passo: .09, fim: 2.2 + .09 * CH_NA + .5 };
const CH_morrer = t => ({ agita: suave(0, .25, t) * (1 - suave(1.6, 2.3, t)), ergue: .3 * suave(.2, .9, t) * (1 - suave(CH_MORTE.tomba - .1, CH_MORTE.tomba + .25, t)) });
const CH_desfezEm = i => CH_MORTE.desfaz + (CH_NA - 1 - i) * CH_MORTE.passo; // quando cada aro começa a virar areia
const CH_desfaz = (corpo, t) => { corpo.a.forEach((s, i) => { const k = suave(0, .45, t - CH_desfezEm(i)); s.e = CH_ESC[i] * (1 - k * .999); s.y -= k * 1.1; }); corpo.abre = Math.max(corpo.abre, 1); };

/* ---------- desenho no mundo ---------- */
// luz(aro): a luz de cada pedaço. dor: aros feridos agora, que piscam em vermelho. some: aros fora de vista.
function CH_desenhaVerme(corpo, t, luz, dor, some) {
  const F = prepararModelo(ESCULPIDOS.sandworm); if (!F.fino) { F.fino = true; for (const p of Object.values(F.partes)) CH_texturaDoMundo(p); }
  CH_poseVerme(corpo, t, F.por); CH_PECAS.forEach((l, i) => { if (some?.(i) || corpo.a[i].e < .02) return; const L = luz(corpo.a[i], i), cor = dor?.(i) ? [1, .22, .18, .4] : null; for (const j of l) porParte(F.partes[CH_JUNTAS[j]], F.M[j], L, cor ? LISA : NO_MUNDO, cor); });
}

/* ---------- recompensa: a Presa ---------- */
// Um dente inteiro do anel de dentro, encabado: curvo, com o fio claro e a raiz ainda acesa. Usa a pegada comum das lâminas.
METAL.presa = { f: CH_DENTE, g: tom('#fff6de'), e: CH_DENTE_V, cabo: tom('#6e4630'), junta: CH_OCRE }; COR_MAT.presa = hex('#f0dfb8').map(v => v * v);
FERRAMENTA.esp = (de => (mat, m) => mat !== 'presa' ? de(mat, m) : [...torno(0, 0, 0, [[-.32, .036], [-.3, .043], [-.1, .037], [-.06, .036]], m.cabo), ...[-.27, -.21, -.15].flatMap(y => torno(0, y, 0, [[0, .038], [.01, .047], [.03, .047], [.04, .038]], CORDA_)), ...bloco(0, -.35, 0, .1, .08, .1, CH_AREN, CH_CLARO, { b: .024 }),
  ...bloco(0, -.035, 0, .25, .075, .12, CH_AREN, CH_CLARO, { b: .02 }), ...dois(ponta([.09, -.03, 0], [.2, .06, 0], .08, .08, CH_OCRE, [0, 0, 1])), ...haste([[0, 0, 0, .16, .09], [.01, .1, 0, .175, .085], [.0, .24, 0, .155, .072], [-.035, .4, 0, .12, .056], [-.1, .55, 0, .07, .04], [-.19, .68, 0, 0, 0]], (i, k) => k === 2 || k === 3 ? m.g : k === 0 || k === 5 ? m.e : m.f, HEX6, [0, 0, 1]), ...haste([[.005, .02, 0, .03, .1], [.0, .16, 0, .034, .092], [-.012, .28, 0, 0, 0]], CH_AMBAR, LOSANGO, [0, 0, 1])])(FERRAMENTA.esp);
