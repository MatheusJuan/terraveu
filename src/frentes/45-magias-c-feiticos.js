/* ====================== MAGIAS DO VÉU: OS SEIS FEITIÇOS ====================== */
// Cada feitiço é traçado do zero a partir da idade e da fase: pausar, câmera lenta e vídeo dão sempre a mesma imagem.
// c, o contexto do quadro: calmo (movimento reduzido: nada gira nem treme), graos ("Partículas no ar") e chao(x, z, y), a altura do chão ali.
// Aviso nunca é grão: anéis, sinais, linhas do chão e abertura aparecem iguais com as duas opções.
// Dois roxos, sem azul (Hualter, 23/12): o violeta profundo do Véu no que prende, o roxo neon dos outros efeitos no que fere. Quem separa um do outro é a claridade, não só o tom.
// saida: por onde escapar, um lilás quase branco. luz: a cor no ambiente, com vermelho bastante para a pedra não ficar azul; sem ela, vale prende.
const MG_VEU = { prende: [.098, .01, .42], fere: [.36, .11, 1.25], saida: [.9, .68, 1.45], nucleo: [1.2, 1.02, 1.5], luz: [.42, .1, .8] };
const MG_x = (c, k) => [c[0] * k, c[1] * k, c[2] * k], MG_sobe = (p, y) => [p[0], p[1] + y, p[2]], MG_vai = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k], MG_une = v => { const n = Math.hypot(...v) || 1; return v.map(q => q / n); };
// Tudo o que os feitiços querem saber do momento. acende: enquanto avisa; preso: 1 depois que trava; u: 0 a 1 do golpe até sumir; gira: para no instante em que trava.
function MG_momento(m, c) {
  const f = MG_fase(m), antes = f.n === 'nasce' ? 0 : f.n === 'acende' || f.n === 'alinha' ? f.k : 1, bateu = !m.solta && (f.n === 'golpe' || f.n === 'fim'), G = m.golpe;
  const P = m.paleta || MG_VEU; return { f, P, lume: P.luz || P.prende, traco: MG_traco(m, f), acende: m.solta ? .6 : antes, preso: f.n === 'trava' ? 1 : +bateu, pisca: f.n === 'trava' ? 1 - suave(0, .6, f.k) : 0, quebra: f.n === 'fim' ? f.k : 0, u: bateu ? (f.n === 'golpe' ? f.t : G + f.t) / (G + m.fim) : 0, bateu, gira: c.calmo ? 0 : Math.min(m.idade, m.para), corre: c.calmo ? 0 : m.idade };
}
// Rachaduras acesas entre dois círculos do mesmo centro, no plano (a, b). volta: quanto cada uma escorrega de lado.
function MG_racha(p, a, b, r0, r1, n, { volta = .5, torto = .2, cor, alfa = .8, ate = 1, fase = 0, s = 1, esp = .02, chao } = {}) {
  const em = (g, r) => { const x = Math.cos(g) * r, z = Math.sin(g) * r, q = [0, 1, 2].map(i => p[i] + a[i] * x + b[i] * z); if (chao) q[1] = chao(q[0], q[2], p[1]) + .08; return q; };
  for (let i = 0; i < n; i++) { const g = (i + MG_h(s, i) * .6) * MG_VOLTA / n, v = volta * (.5 + MG_h(s + 3, i)); MG_fio(em(g, r0), em(g + v, r1), { c: chao ? undefined : em(g + v * .25, (r0 + r1) * .56), esp, cor, escuro: .7, alfa: alfa * (.6 + .4 * MG_h(s + 5, i)), ate, torto, fase, s: s + i }); }
}
// Grãos soltos: sobem, caem e somem. t em segundos desde o estouro.
function MG_estouro(p, n, t, vida, { abre = 3, sobe = 6, tam = .12, cor, s = 1, dir } = {}) {
  for (let i = 0; i < n; i++) { const a = MG_h(s, i) * MG_VOLTA, k = MG_h(s + 1, i), w = MG_h(s + 2, i), q = trava(t / (vida * (.5 + .5 * w))); if (q >= 1) continue; const v = abre * (.25 + k), o = [p[0] + Math.cos(a) * v * t, p[1] + sobe * (.35 + w) * t - 8 * t * t, p[2] + Math.sin(a) * v * t]; MG_grao(dir ? MG_vai(o, dir, sobe * w * t) : o, tam * (.4 + k) * (1 - q * q), { q: MG_olha(...MG_une([Math.cos(a + t * 5), .3, Math.sin(a + t * 5)])), estica: 1.6, cor }); }
}
const MG_X = [1, 0, 0], MG_Z = [0, 0, 1];

const MG_DESENHO = {
  /* Selo: relógio de doze sinais no chão, dois anéis no ar que descem ao travar, coluna de anéis no golpe. */
  selo(m, c) {
    const { f, P, lume, traco, acende, preso, pisca, quebra, u, bateu, gira, corre } = MG_momento(m, c), { p, r, s } = m, chao = c.chao, linha = mescla(P.prende, P.nucleo, pisca * .8), fica = 1 - u;
    MG_anel(MG_sobe(p, .07), r - .47, { larg: .9, esp: .06, seg: 40, cor: linha, sinal: P.fere, escuro: .62, giro: gira * .5, quebra, prog: traco, n: 12, acesos: 12 * acende, apagado: .9, chao, s });
    for (let k = 0; k < 3; k++) MG_anel(MG_sobe(p, .09), r * .55, { larg: .18, esp: .035, seg: 30, cor: P.prende, escuro: .4, quebra, prog: traco, arco: [k * MG_VOLTA / 3 - gira * .8, .78], chao, alto: .09, s: s + k });
    MG_anel(MG_sobe(p, .11), r * .29, { larg: .5, esp: .042, seg: 16, cor: linha, sinal: P.fere, escuro: .5, giro: -gira, quebra, prog: traco, n: 6, acesos: 6 * acende, apagado: .9, chao, alto: .11, s: s + 4 });
    MG_racha(p, MG_X, MG_Z, r * .38, r * .74, 14, { cor: P.prende, esp: .032, alfa: 1 - quebra, ate: traco, fase: corre * .5, s, chao, torto: .24, volta: .7 }); MG_racha(p, MG_X, MG_Z, .1, r * .22, 5, { cor: P.fere, esp: .03, alfa: acende * (1 - quebra), fase: corre, s: s + 40, chao, torto: .16 });
    const aparece = suave(.05, .5, acende) * fica * fica * (1 - quebra), solta = bateu ? 5.5 * Math.sqrt(u) : 0;
    for (const [y, k, larg, n, gi] of [[1.05, .82, .26, 0, .7], [2.1, .5, .5, 7, -.9]]) MG_anel(MG_sobe(p, y * (1 - .45 * preso) + solta * y * .5), r * k, { q: MG_olha(...MG_une([Math.sin(gira * .9 + y) * .07, 1, Math.cos(gira * .9 + y) * .07])), larg, esp: .032, incl: n ? .35 : .9, seg: 32, cor: linha, sinal: P.fere, escuro: .35, alfa: aparece, giro: gira * gi, n, acesos: n * acende, s: s + y });
    if (bateu && u < 1) {
      const abre = Math.min(1, u * 3.4), cor = mescla(P.nucleo, P.fere, trava(u * 9)), b = (1 - u) ** 2;
      for (let i = 0; i < 5; i++) MG_anel(MG_sobe(p, .25 + (i + .3) * 1.1 * abre), r * (1.02 - .13 * i) * (.92 + .14 * u), { larg: .5 - .05 * i, esp: .06 * (1 - u) + .015, incl: .5, seg: 32, cor: i % 2 ? mescla(cor, P.prende, .75) : cor, sinal: P.fere, escuro: .35, n: i % 2 ? 0 : 12 - i, giro: corre * (i % 2 ? .8 : -.8), alfa: b, quebra: u * .55, s: s + i * 3 });
      for (let i = 0; i < 12; i++) { const a = i * MG_VOLTA / 12, x = p[0] + Math.cos(a) * r * .93, z = p[2] + Math.sin(a) * r * .93, y = chao(x, z, p[1]); MG_fio([x, y, z], [x, y + 4.6 * abre * (.45 + .55 * MG_h(s, i)), z], { esp: .11, espB: .01, cor: P.fere, nucleo: P.nucleo, alfa: b, forma: 1 }); }
      MG_fio(p, MG_sobe(p, 6.5 * abre), { esp: r * .3 * b, espB: .05, cor: P.fere, nucleo: P.nucleo, alfa: b * .85, forma: 1 });
      if (c.graos) MG_estouro(MG_sobe(p, .3), 34, u * (m.golpe + m.fim), 1, { abre: r * 1.1, sobe: 8, cor, s });
    }
    MG_luz(m.id, MG_sobe(p, 1.4), r + 7, bateu ? mescla(P.nucleo, P.fere, trava(u * 2)) : mescla(lume, P.fere, acende * .35), bateu ? 2.4 * fica ** 2.5 : (.35 * traco + .55 * acende + .5 * pisca) * (1 - quebra));
  },

  /* Feixe: disco inclinado diante das mãos, três anéis que se alinham um a um, e duas linhas no chão que mostram a faixa quando trava. p é o ponto das mãos. */
  feixe(m, c) {
    const { f, P, lume, traco, acende, preso, pisca, quebra, u, bateu, gira, corre } = MG_momento(m, c), { p: o, dir: d, r, s, livre } = m, [a, b] = MG_plano(d), torto = 1 - suave(.7, 1, acende), linha = mescla(P.prende, P.nucleo, pisca * .8), forte = f.n === 'golpe' ? suave(0, .1, f.k) * (1 - suave(.82, 1, f.k)) : 0;
    const eixo_ = MG_une(d.map((v, i) => v + a[i] * .34 * torto + b[i] * .2 * torto)), disco = MG_vai(o, d, .75), [da, db] = MG_plano(eixo_), some = 1 - quebra;
    MG_anel(disco, 1.2, { q: MG_olha(...eixo_), larg: .62, esp: .06, seg: 30, cor: linha, sinal: P.fere, escuro: .55, giro: gira * .8, quebra, prog: traco, n: 9, acesos: 9 * acende, s });
    MG_anel(MG_vai(disco, eixo_, .1), .4, { q: MG_olha(...eixo_), larg: .15, esp: .045, seg: 14, cor: linha, escuro: .3, giro: -gira, quebra, prog: traco, s: s + 1 });
    MG_racha(disco, da, db, .47, .92, 13, { volta: 1.3, torto: .06, esp: .034, cor: P.prende, alfa: some, ate: traco, fase: corre, s });
    const pe = c.chao(o[0], o[2], o[1] - 2); if (Math.abs(pe - o[1]) < 4) MG_anel([o[0], pe + .06, o[2]], 1.7, { larg: .5, esp: .045, seg: 30, cor: P.prende, sinal: P.fere, escuro: .5, giro: -gira * .5, quebra, prog: traco, n: 10, acesos: 10 * acende, chao: c.chao, s: s + 2 });
    for (let i = 0; i < 3; i++) {
      const v = m.solta ? .5 : acende, j = suave(.08 + .29 * i, .32 + .29 * i, v), bate = j > .02 && j < 1 ? Math.sin(j * Math.PI) : 0, g = MG_h(s, i + 20) * MG_VOLTA, fora = 1 - j, n = MG_une(d.map((q, e) => q + (a[e] * Math.cos(g) + b[e] * Math.sin(g)) * .9 * fora)), q = MG_vai(o, d, 1.65 + i * .85).map((w, e) => w + (a[e] * Math.cos(g) + b[e] * Math.sin(g)) * .55 * fora);
      MG_anel(q, [.92, .7, .5][i], { q: MG_olha(...n), larg: .34 - .06 * i, esp: .045, n: 8 - i, incl: .3, sinal: P.fere, seg: 20 - i * 4, cor: mescla(mescla(P.prende, P.fere, j), P.nucleo, Math.max(bate * .6, pisca * .8)), escuro: .4, alfa: suave(0, .15, v - .2 * i) * traco, giro: gira * (i % 2 ? -1.6 : 1.6), quebra, s: s + 3 + i });
    }
    const mira = m.solta ? 0 : suave(.45, .9, acende) * (bateu ? 1 - u : 1); // a linha fina antes, a faixa inteira quando trava
    if (mira > 0) {
      MG_fio(MG_vai(o, d, 3.5), MG_vai(o, d, livre), { esp: .012 + .02 * preso, cor: P.fere, escuro: .8, alfa: mira * (.3 + .5 * preso) });
      const corre_ = preso ? f.n === 'trava' ? suave(0, .45, f.k) : 1 : .25, L = Math.hypot(d[0], d[2]) * livre, n = Math.min(24, Math.ceil(L)), ux = d[0] / (Math.hypot(d[0], d[2]) || 1), uz = d[2] / (Math.hypot(d[0], d[2]) || 1);
      if (Math.abs(d[1]) < .8) for (const l of [-1, 1]) for (let i = 0; i < n * corre_; i++) { const em = k => { const x = o[0] + ux * k - uz * l * (r + .1), z = o[2] + uz * k + ux * l * (r + .1); return [x, c.chao(x, z, o[1] + d[1] * k - 1.5) + .07, z]; }, A = em(1 + i * (L - 1) / n), B = em(1 + (i + (preso ? 1 : .45)) * (L - 1) / n); A[1] = B[1] = Math.max(A[1], B[1]); /* no degrau vale o lado alto: a linha nunca some dentro do bloco */ if (Math.abs(A[1] - o[1]) < 6) MG_fio(A, B, { esp: .03 + .03 * preso, cor: mescla(P.fere, P.nucleo, pisca * .6), escuro: .9, alfa: mira * (.35 + .65 * preso) }); }
    }
    if (forte > 0) {
      const w = r * forte * (c.calmo ? 1 : 1 + .07 * Math.sin(m.idade * 47)), de = MG_vai(o, d, .8), ate = MG_vai(o, d, livre), fim = MG_vai(o, d, livre - .15);
      MG_fio(de, ate, { esp: w * 1.5, cor: MG_x(P.prende, .8), escuro: .55, alfa: .85, forma: 1 }); MG_fio(de, ate, { esp: w * .85, cor: P.fere, nucleo: P.nucleo, alfa: .95, forma: 1, fase: corre * 6 });
      for (let i = 0; i < 3; i++) for (let k = 0; k < livre; k += 5) MG_fio(MG_vai(o, d, .8 + k), MG_vai(o, d, Math.min(livre, 5.8 + k)), { esp: .04, cor: i % 2 ? P.fere : P.prende, nucleo: P.nucleo, torto: w * .75, fase: corre * 9 + i * 2 + k, s: s + i * 7 + k, alfa: .95 }); // raios presos ao eixo de cinco em cinco blocos
      for (let i = 0; i < 7; i++) { const k = ((i + corre * 3) / 7) % 1; MG_anel(MG_vai(o, d, 1 + k * (livre - 1.4)), w * (1.2 + .35 * k), { q: MG_olha(...d), larg: .26, esp: .05, seg: 18, cor: P.prende, sinal: P.fere, escuro: .4, n: 8, alfa: Math.sin(k * Math.PI) ** .5, giro: corre * 3, s: i }); }
      MG_grao(de, w * .5, { cor: P.nucleo, aresta: P.nucleo }); MG_grao(fim, w * .7, { cor: P.nucleo, aresta: P.nucleo });
      for (let i = 0; i < 2; i++) MG_anel(fim, w * (1.3 + .6 * i), { q: MG_olha(...d), larg: .3, esp: .06, seg: 18, cor: i ? P.prende : P.fere, giro: corre * (i ? -2 : 2), s: s + 11 + i });
      if (c.graos) for (let i = 0; i < 4; i++) MG_estouro(fim, 9, (corre * 1.7 + i / 4) % 1 * .7, .7, { abre: 4, sobe: 5, tam: .11, cor: P.fere, s: s + i * 5, dir: MG_x(d, -1) });
    }
    MG_luz(m.id, MG_vai(o, d, 1.1), 9, mescla(lume, P.fere, preso), (.35 * traco + .6 * acende + .6 * pisca) * some + 1.1 * forte); if (forte > 0) { MG_luz(m.id + .1, MG_vai(o, d, Math.max(1, livre - 1)), 11, mescla(P.fere, P.nucleo, .3), 1.5 * forte); if (livre > 9) MG_luz(m.id + .2, MG_vai(o, d, livre * .5), 11, P.fere, 1.1 * forte); }
  },

  /* Chuva: pilha de discos no céu e marcas no chão. Em cada marca, um losango fecha do contorno ao miolo; no fim dele cai o fragmento. */
  chuva(m, c) {
    const { f, P, lume, traco, quebra, gira, corre } = MG_momento(m, c), { p, r, s } = m, Y = p[1] + m.alto, quando = m.solta ? .6 : trava(m.t / (MG_aviso(m) || 1));
    for (let i = 0; i < 4; i++) MG_anel([p[0], Y + i * 1.15, p[2]], m.raio * (.52 - .115 * i), { q: MG_olha(...MG_une([Math.sin(gira * .5 + i) * .05, 1, Math.cos(gira * .5 + i) * .05])), larg: .62 - .1 * i, esp: .06 - .008 * i, seg: 44 - i * 8, cor: P.prende, sinal: P.fere, escuro: .5, giro: gira * (i % 2 ? -.5 : .35), quebra, prog: trava(traco * 1.6 - i * .2), n: 14 - i * 3, acesos: (14 - i * 3) * quando, s: s + i });
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const a = k * MG_VOLTA / 3 + i + gira * .3, q = j => [p[0] + Math.cos(a + j * .7) * m.raio * (.5 - .115 * (i + j)), Y + (i + j) * 1.15, p[2] + Math.sin(a + j * .7) * m.raio * (.5 - .115 * (i + j))]; MG_fio(q(0), q(1), { cor: P.prende, alfa: .8 * (1 - quebra), ate: traco, torto: .16, fase: corre * .6, s: s + i * 3 + k }); }
    MG_luz(m.id, MG_sobe(p, 5), 15, lume, .6 * traco * (1 - quebra)); let maior = 0;
    m.lista.forEach(([x, z, Y0], i) => {
      const { q, b } = MG_marca(m, i); if (q <= 0) return; const y = c.chao(x, z, Y0 ?? p[1]), o = [x, y + .07, z], e = s + i * 11, perto = suave(.5, .95, q), cai = suave(.7, 1, q); // sem o ciano, quem separa a marca que vai cair da que enche é o brilho e a espessura
      if (b < 0) {
        MG_anel(o, r - .25, { larg: .46, esp: .045 + .05 * perto, seg: 16, cor: mescla(mescla(P.prende, P.fere, perto), P.nucleo, cai * .8), sinal: P.fere, escuro: .85, n: 6, acesos: 6 * q, giro: (gira + i) * (i % 2 ? .4 : -.4), prog: suave(0, .28, q), quebra, chao: c.chao, s: e });
        MG_anel(MG_sobe(o, .02), Math.max(.12, (r - .5) * (1 - q)), { larg: .12, esp: .05 + .04 * perto, seg: 4, escuro: .85, cor: mescla(P.fere, P.nucleo, cai * .8), giro: 0, arco: [.785, Math.PI], quebra, chao: c.chao, alto: .1, s: e });
        for (let k = 0; k < 4; k++) { const a = .785 + k * Math.PI / 2, C = Math.cos(a), S = Math.sin(a); MG_fio([x + C * (r - .48), o[1], z + S * (r - .48)], [x + C * (r - .5) * (1 - q), o[1], z + S * (r - .5) * (1 - q)], { esp: .028 + .03 * perto, cor: mescla(P.prende, P.fere, perto), alfa: 1 - quebra }); }
        const k = 1 + b / .36; if (k > 0 && !m.solta) { const h = mistura(Y - .4, y + .7, k * k); MG_grao([x, h, z], .3, { estica: 3.4, cor: MG_x(P.prende, .35), aresta: P.fere, escuro: 1 }); MG_fio([x, h + .8, z], [x, h + 5.5, z], { esp: .2, espB: .01, cor: P.fere, nucleo: P.nucleo, alfa: .8, forma: 1 }); }
        return;
      }
      if (m.solta || b > 1) return; const w = trava(b / .55), forte = (1 - w) ** 2;
      MG_anel(o, r * (.45 + .65 * Math.sqrt(w)), { larg: .16, esp: .07 * (1 - w) + .01, seg: 14, cor: mescla(P.nucleo, P.fere, trava(w * 2)), alfa: forte, chao: c.chao, s: e });
      MG_grao([x, y + .55, z], .3 * (1 - suave(.4, 1, b)), { q: MG_olha(...MG_une([MG_h(e) - .5, 2.4, MG_h(e, 1) - .5])), estica: 2.6, cor: MG_x(P.prende, .35), aresta: mescla(P.nucleo, P.fere, trava(w * 1.6)), escuro: 1 });
      for (let k = 0; k < 5; k++) { const a = k * MG_VOLTA / 5 + e, t = Math.sqrt(w); MG_fio([x + Math.cos(a) * .3, y + .1, z + Math.sin(a) * .3], [x + Math.cos(a) * r * t, y + 1.3 * t * (1 - w) + .1, z + Math.sin(a) * r * t], { esp: .06 * (1 - w), espB: .005, cor: P.fere, nucleo: P.nucleo, alfa: forte }); }
      if (c.graos) MG_estouro([x, y + .2, z], 9, b, .8, { abre: 3.4, sobe: 5, tam: .1, cor: P.fere, s: e }); const luz = 2.1 * (1 - trava(b / .5)) ** 2; if (luz > maior) { maior = luz; MG_luz(m.id + .01 * (i + 1), [x, y + 1, z], 7, mescla(P.fere, P.nucleo, .3), luz); }
    });
  },

  /* Portal: anel em pé de borda que vibra, com uma fenda escura. dir: para onde a criatura sai. m.dor: acabou de apanhar. */
  portal(m, c) {
    const { f, P, lume, traco, quebra, gira, corre } = MG_momento(m, c), { p, r, s } = m, d = MG_une([m.dir?.[0] || 0, 0, m.dir ? m.dir[2] : 1]), q = MG_olha(...d), C = MG_sobe(p, r + .3), lado = [d[2], 0, -d[0]], treme = c.calmo ? 0 : .022 + .06 * (m.dor || 0), vibra = k => 1 + treme * Math.sin(m.idade * (21 + k * 5) + k * 2), sai = f.n === 'golpe' ? 1 - f.k : 0;
    const abre = m.solta ? (1 - quebra) * suave(.4, 1, m.solta.traco) : f.n === 'nasce' ? suave(.45, 1, f.k) : f.n === 'fim' ? 1 - suave(0, .6, f.k) : 1, linha = mescla(P.prende, P.nucleo, Math.max(m.dor || 0, sai) * .7), quando = f.n === 'sombra' ? f.k : f.n === 'nasce' || m.solta ? 0 : 1;
    MG_anel(C, r * vibra(0), { q, larg: .32, esp: .06, seg: 24, cor: linha, sinal: P.fere, escuro: .6, giro: gira * .7, quebra, prog: traco, n: 10, acesos: 10 * quando, s });
    for (let k = 0; k < 3; k++) MG_anel(MG_vai(C, d, -.16), r * 1.2 * vibra(1), { q, larg: .1, esp: .03, seg: 30, cor: P.prende, quebra, prog: traco, arco: [k * MG_VOLTA / 3 - gira * 1.1, .72], s: s + k });
    MG_anel(MG_vai(C, d, .16), r * .8 * vibra(2), { q, larg: .1, esp: .032, incl: .5, seg: 18, cor: linha, quebra, prog: traco, giro: -gira, s: s + 5 });
    if (abre > 0) for (const [k, z, w] of [[1, .02, .5], [.84, -.05, .32]]) MG_fio(MG_vai(MG_sobe(C, -r * .82 * k), d, z), MG_vai(MG_sobe(C, r * .82 * k), d, z), { esp: r * w * abre * (1 + .25 * sai), cor: mescla(P.prende, P.fere, quando * .4), nucleo: P.nucleo, escuro: 1, forma: 3, lado, fase: corre * 2, s });
    MG_racha(C, MG_plano(d)[0], MG_plano(d)[1], r * .5, r * .84, 7, { volta: .7, torto: .1, cor: P.prende, alfa: abre * .9, fase: corre, s });
    MG_anel(MG_sobe(p, .06), .95, { larg: .24, esp: .03, seg: 18, cor: P.prende, escuro: .5, giro: gira, quebra, prog: traco, n: 7, acesos: 7 * quando, chao: c.chao, s: s + 8 });
    if (c.graos && abre > 0) for (let i = 0; i < 16; i++) { const t = (corre * .55 + MG_h(s, i)) % 1, a = MG_h(s + 1, i) * MG_VOLTA + t * 1.4, R = r * (1.5 - 1.2 * t); MG_grao([C[0] + lado[0] * Math.cos(a) * R + d[0] * .7 * (1 - t), C[1] + Math.sin(a) * R, C[2] + lado[2] * Math.cos(a) * R + d[2] * .7 * (1 - t)], .055 * Math.sin(t * Math.PI), { cor: P.prende, alfa: abre }); }
    MG_luz(m.id, MG_vai(C, d, .9), 8, mescla(lume, P.fere, quando * .3), (.75 * traco + 1.3 * sai + (m.dor || 0)) * (1 - quebra));
  },

  /* Campo: parede de anéis que fecha, fitas escuras puxadas para o meio, e a abertura entre dois postes, com setas no chão para fora. O círculo de dentro é onde o golpe final pega. */
  campo(m, c) {
    const { f, P, lume, traco, preso, pisca, quebra, u, bateu, gira, corre } = MG_momento(m, c), { p, s } = m, k = MG_campo(m), { R, a, meio } = k, q = MG_aperto(m, f), arco = [a + Math.PI, Math.PI - meio], chao = c.chao, linha = mescla(P.prende, P.nucleo, pisca * .8), some = (1 - quebra) * (bateu ? 1 - u : 1), em = (g, r, y) => { const x = p[0] + Math.cos(g) * r, z = p[2] + Math.sin(g) * r; return [x, chao(x, z, p[1]) + y, z]; };
    MG_anel(MG_sobe(p, .07), R, { larg: .8, esp: .06, seg: 48, cor: linha, sinal: P.prende, escuro: .62, quebra, prog: traco, arco, giro: gira * .2, n: 16, chao, s });
    MG_anel(MG_sobe(p, 1.05), R, { larg: .5, esp: .04, incl: Math.PI / 2, seg: 48, cor: linha, sinal: P.prende, escuro: .4, alfa: .9, quebra, prog: traco, arco, giro: -gira * .3, n: 24, s: s + 1 });
    MG_anel(MG_sobe(p, 2.15), R * .985, { larg: .18, esp: .03, incl: 1.2, seg: 48, cor: linha, alfa: .75, quebra, prog: traco, arco, s: s + 2 });
    for (let i = 0; i < 16; i++) { const g = arco[0] + (i / 15 * 2 - 1) * arco[1]; MG_fio(em(g, R, .1), em(g, R, 2.15), { esp: .016, cor: P.prende, alfa: .5 * some, ate: traco }); }
    for (const l of [-1, 1]) { const g = a + l * meio, b = em(g, R, 0), h = 2.7 * traco; MG_fio(b, MG_sobe(b, h), { esp: .075, cor: P.saida, nucleo: P.nucleo, alfa: some, forma: 1 }); MG_grao(MG_sobe(b, h + .25), .17 * some, { estica: 1.7, cor: P.saida, aresta: P.nucleo }); }
    for (let i = 0; i < 4; i++) { const r = R - 1.5 + i * .8, onda = c.calmo ? .8 : .35 + .65 * Math.max(0, Math.sin(m.idade * 5 - i * 1.3)), w = .62 / Math.max(r, .8); if (r < .5) continue; const o = em(a, r + .42, .09); for (const l of [-1, 1]) MG_fio(em(a + l * w, r, .09), o, { esp: .06, cor: P.saida, escuro: .9, alfa: onda * some * suave(.5, 1, traco) }); }
    MG_anel(MG_sobe(p, .1), m.rFim + .2, { larg: .12, esp: .04, escuro: .7, seg: 24, cor: mescla(P.fere, P.nucleo, pisca * .6), alfa: (.3 + .7 * q) * (bateu ? 1 - u : 1), quebra, prog: traco, chao, alto: .1, s: s + 3 });
    const miolo = MG_sobe(p, 1.5), gordo = (.26 + .3 * q) * (bateu ? Math.max(0, 1 - u * 3) : 1) * (1 - quebra);
    for (let i = 0; i < 8; i++) { const g = i * MG_VOLTA / 8 + gira * .3 + MG_h(s, i) * .5, r = R * 1.35 + 1.2, y = 1.6 + 2.6 * MG_h(s + 1, i), x = v => [p[0] + Math.cos(g + v[0]) * v[1], p[1] + v[2], p[2] + Math.sin(g + v[0]) * v[1]]; MG_fio(x([0, r, y]), miolo, { c: x([1.5, r * .62, y * .7 + 1]), esp: .24, espB: .03, cor: MG_x(P.prende, .9), escuro: .92, forma: 2, ate: traco, de: bateu ? trava(u * 2.5) : 0, alfa: 1 - quebra, torto: c.calmo ? 0 : .07, fase: corre * 1.4 + i, s: s + i }); }
    MG_grao(miolo, gordo, { q: MG_olha(...MG_une([Math.sin(gira), 1.2, Math.cos(gira * .8)])), estica: 1.25, cor: MG_x(P.prende, .16), aresta: mescla(P.prende, P.nucleo, .35 + .5 * q), escuro: 1 });
    for (const [i, v] of [[Math.sin(gira * .9), .55, Math.cos(gira * .9)], [Math.cos(gira * 1.2), -.4, Math.sin(gira * 1.2)]].entries()) MG_anel(miolo, gordo * (2.1 + .7 * i), { q: MG_olha(...MG_une(v)), larg: .1, esp: .03, seg: 16, cor: linha, giro: gira, quebra, prog: traco, s: s + 5 + i });
    if (c.graos && !bateu) for (let i = 0; i < 44; i++) { const t = (corre * (.3 + .25 * MG_h(s, i)) + MG_h(s + 2, i)) % 1, g = MG_h(s + 3, i) * MG_VOLTA + t * t * 4, r = R * (1 - t) + .2; MG_grao([p[0] + Math.cos(g) * r, p[1] + mistura(.2 + 2.4 * MG_h(s + 4, i), 1.5, t * t), p[2] + Math.sin(g) * r], .07 * Math.sin(t * Math.PI), { estica: 2, q: MG_olha(-Math.sin(g), 0, Math.cos(g)), cor: P.prende, alfa: traco * (1 - quebra) }); }
    if (bateu && u < 1) {
      const b = (1 - u) ** 2, cor = mescla(P.nucleo, P.fere, trava(u * 9)); for (let i = 0; i < 4; i++) MG_anel(MG_sobe(p, .2 + i * .85), (m.rFim + .2) * (.35 + .65 * Math.sqrt(trava(u * 5))) * (1 - .12 * i), { larg: .5 - .06 * i, esp: .06 * (1 - u) + .012, incl: .6, seg: 28, cor: i % 2 ? mescla(cor, P.prende, .75) : cor, sinal: P.fere, escuro: .35, n: i % 2 ? 0 : 9, giro: corre * (i % 2 ? 1 : -1), alfa: b, quebra: u * .5, s: s + i });
      MG_racha(miolo, MG_X, MG_Z, .2, m.rFim * trava(u * 4), 10, { torto: .4, esp: .06 * (1 - u), cor, alfa: b, s: s + 9 }); MG_grao(miolo, .8 * b, { cor: mescla(P.nucleo, P.prende, trava(u * 6)), aresta: P.nucleo, alfa: b }); if (c.graos) MG_estouro(miolo, 34, u * (m.golpe + m.fim), 1, { abre: 6, sobe: 5, tam: .13, cor, s });
    }
    MG_luz(m.id, MG_sobe(p, 1.8), R + 5, bateu ? mescla(P.nucleo, P.fere, trava(u * 2)) : lume, bateu ? 2.4 * (1 - u) ** 2.5 : (.5 * traco + .55 * q + .5 * pisca) * (1 - quebra)); if (!bateu) MG_luz(m.id + .1, em(a, R, 1.2), 4.5, P.saida, .8 * traco * some);
  },

  /* Coroa: até três anéis em volta do corpo, cada um na sua altura, inclinação e velocidade. aneis: quantos, a começar pelo do meio. */
  coroa(m, c) {
    const { P, lume, traco, quebra, gira, corre } = MG_momento(m, c), { p, r, alto, s } = m, L = [[.12, 1, .36, 9, [.2, .06], .5], [.54, 1.32, .42, 14, [-.13, .19], -.36], [.98, .82, .28, 8, [.05, -.24], .75]], tem = i => [1, 0, 2].indexOf(i) < m.aneis, pulsa = c.calmo ? .8 : .7 + .3 * Math.sin(m.idade * 2.2);
    L.forEach(([y, k, larg, n, [ix, iz], v], i) => { if (!tem(i)) return; const g = gira * .4 + i * 2, C = Math.cos(g), S = Math.sin(g), prog = trava(traco * 1.8 - i * .4); MG_anel(MG_sobe(p, y * alto + .15), r * k, { q: MG_olha(...MG_une([ix * C - iz * S, 1, ix * S + iz * C])), larg, esp: .05 - .006 * i, incl: .25 + i * .25, seg: 36 - i * 6, cor: P.prende, sinal: MG_x(P.fere, pulsa), escuro: .5, giro: gira * v, quebra, prog, n, s: s + i }); });
    for (let j = 0; j < 2; j++) if (tem(j) && tem(j + 1)) for (let i = 0; i < 4; i++) { const g = i * MG_VOLTA / 4 + gira * .5 + j, q = k => [p[0] + Math.cos(g + k * .9) * r * L[j + k][1], p[1] + L[j + k][0] * alto + .15, p[2] + Math.sin(g + k * .9) * r * L[j + k][1]]; MG_fio(q(0), q(1), { esp: .022, cor: P.prende, alfa: .75 * (1 - quebra), ate: traco, torto: .2, fase: corre * .8, s: s + i + j * 5 }); }
    if (c.graos) for (let i = 0; i < 18; i++) { const t = (corre * .3 + MG_h(s, i)) % 1, g = MG_h(s + 1, i) * MG_VOLTA + t * 3; MG_grao([p[0] + Math.cos(g) * r * 1.1, p[1] + t * alto * 1.15, p[2] + Math.sin(g) * r * 1.1], .06 * Math.sin(t * Math.PI), { estica: 1.8, cor: i % 3 ? P.prende : P.fere, alfa: traco * (1 - quebra) }); }
    MG_luz(m.id, MG_sobe(p, alto * .6), 10, lume, (.75 + .2 * pulsa) * traco * (1 - quebra));
  },
};
const MG_desenha = (lista, c) => { for (const m of lista) MG_DESENHO[m.tipo](m, c); };
