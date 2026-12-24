/* ====================== ROBÔS: MODELOS ====================== */
// Máquinas pequenas: casca arredondada em facetas, junta de grafite à mostra, uma cor por ofício e o rosto no visor.
// Mesmas ferramentas dos outros modelos. Frente = -z, chão em y = 0. As poses só leem o robô. O visor e as luzes têm a cor do estado.
const RO_M = { casca: tom('#efe6d3', { varia: .05, topo: .14 }), sombra: tom('#cbbfac', { varia: .05 }), graf: tom('#363843', { varia: .06, topo: .14 }), escuro: tom('#1f2028'), aco: tom('#9aa1b1', { varia: .07 }), acoC: tom('#d3d8e2', { topo: .16 }), vidro: tom('#0e0f15', { varia: 0, topo: .04 }), borr: tom('#26272f') };
const RO_RODA = n => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * VOLTA; return [Math.cos(a) / 2, Math.sin(a) / 2]; }), RO_8 = RO_RODA(8), RO_12 = RO_RODA(12), RO_16 = RO_RODA(16);
// Quadrado de cantos bem redondos, em doze pontos: a casca dos robôs que andam.
const RO_CASCO = RO_RODA(12).map(([u, v]) => [Math.sign(u) * Math.abs(u * 2) ** .62 / 2, Math.sign(v) * Math.abs(v * 2) ** .62 / 2]);
// Cilindro com bisel entre dois pontos quaisquer.
function RO_pino(a, b, raio, mat, bisel = .014, lados = RO_12, raio2 = raio) { const d = norma(sub3(b, a)), p = (o, k, r) => [...o.map((v, i) => v + d[i] * k), r * 2, r * 2]; return haste([p(a, 0, raio - bisel), p(a, bisel, raio), p(b, -bisel, raio2), p(b, 0, raio2 - bisel)], mat, lados, Math.abs(d[1]) > .8 ? [0, 0, 1] : [0, 1, 0]); }
const RO_bola = (x, y, z, r, mat) => loft('y', [[x, y - r, z, r * .7, r * .7], [x, y - r * .55, z, r * 1.7, r * 1.7], [x, y, z, r * 2, r * 2], [x, y + r * .55, z, r * 1.7, r * 1.7], [x, y + r, z, r * .7, r * .7]], RO_8, mat);
// Visor redondo: aro saliente e vidro escuro um pouco abaulado. O rosto é desenhado por cima, em RO_rosto.
const RO_visor = (y, z, r, aro, aro2) => loft('z', [[0, y, z + .05, r * 2 + .03, r * 2 + .03], [0, y, z + .035, r * 2 + .07, r * 2 + .07], [0, y, z - .012, r * 2 + .07, r * 2 + .07], [0, y, z - .03, r * 2 + .024, r * 2 + .024], [0, y, z - .018, r * 2 - .004, r * 2 - .004], [0, y, z - .032, r * 1.5, r * 1.5], [0, y, z - .037, r * .7, r * .7]], RO_16, (i, k) => i >= 3 ? RO_M.vidro : i === 2 ? aro2 : aro);
// Anel aberto no meio, em pé no eixo y: a proteção das hélices.
const RO_anel = (raio, larg, alt, mat, n = 14) => haste(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * VOLTA; return [Math.cos(a) * raio, 0, Math.sin(a) * raio, larg, alt]; }), mat, CAIXA, [0, 1, 0]);

/* ---------- rosto ---------- */
// Traços de luz no visor, num quadrado de -1 a 1. Um traço por expressão: lê de longe e no escuro.
const RO_LUZ = tom('#ffffff', { luz: 1, varia: 0, topo: 0 }), RO_traco = (l, w = .15) => haste(l.map(([x, y]) => [x, y, 0, w, .06]), RO_LUZ, CAIXA, [0, 0, 1]);
const RO_dois = l => [...RO_traco(l.map(([x, y]) => [x + .37, y + .12]), .17), ...RO_traco(l.map(([x, y]) => [-x - .37, y + .12]), .17)];
const RO_arco = (x, y, r, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; });
const RO_ROSTO = { max: 60, ritmo: () => 1, pose() {}, juntas: {}, malhas: () => ({
  o_feliz: RO_dois(RO_arco(0, -.1, .22, Math.PI * .96, Math.PI * .04)), b_feliz: RO_traco(RO_arco(0, -.2, .3, Math.PI * 1.1, Math.PI * 1.9), .13),
  o_calmo: RO_dois([[0, -.15], [0, .16]]), b_calmo: RO_traco([[-.13, -.42], [.13, -.42]], .1),
  o_dorme: RO_dois(RO_arco(0, .1, .22, Math.PI * 1.08, Math.PI * 1.92)), b_dorme: RO_traco([[-.07, -.42], [.07, -.42]], .1),
  o_triste: [...RO_dois([[0, -.16], [0, .06]]), ...RO_dois([[-.17, .3], [.2, .17]])], b_triste: RO_traco(RO_arco(0, -.62, .24, Math.PI * .86, Math.PI * .14), .12),
  o_espanto: RO_dois(RO_arco(0, .02, .19, 0, VOLTA, 9)), b_espanto: RO_traco(RO_arco(0, -.46, .1, 0, VOLTA, 7), .1),
  o_tonto: [...RO_dois([[-.18, .18], [.18, -.18]]), ...RO_dois([[-.18, -.18], [.18, .18]])], b_tonto: RO_traco([[-.28, -.44], [-.14, -.34], [0, -.46], [.14, -.34], [.28, -.44]], .1),
  o_bravo: [...RO_dois([[-.24, .02], [.22, .26]]), ...RO_dois([[-.04, -.12], [.04, -.04]])], b_bravo: RO_traco([[-.2, -.42], [.2, -.42]], .12),
  anel: move3(RO_anel(.185, .03, .045, RO_LUZ, 16), 0, 0, .06, Math.PI / 2, 0, 0), // luz de dentro da Sentinela, à vista quando as pétalas abrem
  // Pilha com um risco só: sem bateria não precisa de texto.
  o_fraco: [...RO_traco([[-.52, -.27], [-.52, .27], [.42, .27], [.42, -.27], [-.52, -.27]], .12), ...RO_traco([[.56, -.1], [.56, .1]], .13), ...RO_traco([[-.3, -.1], [-.3, .1]], .16)], b_fraco: [],
}) };
const RO_corDe = r => { const c = RO_ESTADOS[r.est]?.[2] || RO_TIPOS[r.t].cor; return RO_corDe[c] ||= hex(c).map(v => v * v); };
function RO_rosto(r, m, luz, t) {
  const F = prepararModelo(RO_ROSTO), c = RO_corDe(r), q = RO_ESTADOS[r.est]?.[3] || 'feliz', s = r._?.s || 0, pisca = q !== 'fraco' && q !== 'dorme' && (t * .27 + s) % 1 < .025, apaga = q === 'fraco' && t % 1.4 > .9;
  if (apaga) return; const cor = [...c, 1.15]; mA.copy(m); if (pisca) mA.multiply(mB.makeScale(1, .16, 1)); porParte(F.partes['o_' + q], mA, luz, LISA, cor); porParte(F.partes['b_' + q], m, luz, LISA, cor);
}

/* ---------- Semeador: um regador que aprendeu a voar ---------- */
const RO_SEMEADOR = () => {
  const c = tom('#3fbf8a', { varia: .06, topo: .12 }), cE = tom('#2a8a66'), folha = tom('#7bd65a', { topo: .2 }), folhaE = tom('#4a9c44'), M = RO_M;
  const corpo = [...loft('z', [[0, 0, -.2, .3, .29], [0, 0, -.165, .41, .39], [0, 0, -.05, .49, .45], [0, 0, .09, .48, .44], [0, .005, .19, .37, .34], [0, .01, .235, .24, .22]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.aco : k === 2 || k === 3 ? c : i === 4 || i === 5 ? M.sombra : M.casca), ...RO_visor(.005, -.2, .15, c, cE),
    // Tambor das sementes atrás, com tampa de rosca; entalhes de respiro dos lados.
    ...RO_pino([0, .015, .2], [0, .015, .325], .115, (i, k) => i === 1 ? k % 3 ? M.casca : M.sombra : M.graf), ...RO_pino([0, .015, .315], [0, .015, .36], .075, c), ...dois([-.03, .035, .1].flatMap(z => cubo(.236, -.02, z, .03, .1, .026, M.graf, { r: .008 })))];
  const duto = [...RO_anel(.135, .034, .085, (i, k) => (i + 1) % 7 < 2 ? c : M.casca), ...RO_pino([-.15, 0, 0], [0, 0, 0], .02, M.graf, .006, RO_8), ...RO_pino([0, 0, -.12], [0, 0, .12], .012, M.graf, .004, RO_8), ...RO_pino([0, -.035, 0], [0, .035, 0], .034, M.graf, .01)];
  const perna = [...haste([[0, .02, 0, .035, .035], [.045, -.06, 0, .032, .032], [.035, -.15, 0, .028, .028]], M.graf, RO_8, [0, 0, 1]), ...cubo(.035, -.158, -.012, .075, .03, .11, M.borr, { r: .012 })];
  return {
    corpo, dutoD: duto, dutoE: espelha(duto), pernaD: perna, pernaE: espelha(perna),
    helice: [0, 1, 2].flatMap(i => move3(haste([[.02, .004, 0, .03, .012], [.07, .012, 0, .055, .01], [.116, .006, 0, .035, .008]], (j, k) => j ? M.acoC : M.aco, LOSANGO, [0, 1, 0]), 0, .03, 0, 0, i * VOLTA / 3, 0)),
    // Bico de chuveiro com pescoço sanfonado.
    bico: [...[0, 1, 2].flatMap(i => RO_pino([0, .0 - i * .03, 0], [0, -.034 - i * .03, 0], .042 - i * .003, i % 2 ? M.borr : M.graf, .008)), ...loft('y', [[0, -.085, 0, .06, .06], [0, -.1, 0, .1, .1], [0, -.145, 0, .17, .17], [0, -.165, 0, .17, .17], [0, -.172, 0, .14, .14]], RO_12, (i, k) => i < 2 ? c : i === 2 ? M.acoC : M.graf), ...[0, 1, 2, 3, 4, 5].flatMap(i => cubo(Math.cos(i * 1.047) * .045, -.174, Math.sin(i * 1.047) * .045, .018, .008, .018, M.acoC, { r: .003 }))],
    broto: [...RO_pino([0, -.02, 0], [0, .02, 0], .05, M.graf), ...haste([[0, 0, 0, .03, .03], [.004, .06, .008, .024, .024], [0, .11, .02, .022, .022]], folhaE, RO_8, [0, 0, 1])],
    folhaD: haste([[0, 0, 0, .02, .016], [.06, .03, 0, .1, .022], [.13, .045, 0, .105, .02], [.2, .035, 0, .06, .014], [.235, .02, 0, 0, 0]], (i, k) => k === 0 || k === 3 ? folha : folhaE, LOSANGO, [0, 1, 0]), folhaE: null,
  };
};
function RO_poseSemeador(e, r, t, por) {
  const dt = trava(t - (e.t0 ?? t), 0, .1), a = r.tarefa?.f ? r.tarefa.a : '', no = r._ ? RO_naDoca(r) || r.est === 'sem_bateria' : false, s = e.s; e.t0 = t;
  const pousa = seguir(e, 'pousa', no ? 1 : 0, 5, dt), voo = 1 - pousa, trab = seguir(e, 'trab', a ? 1 : 0, 8, dt), rega = seguir(e, 'rega', a === 'regar' || a === 'encher' ? 1 : 0, 8, dt), murcho = seguir(e, 'murcho', RO_ESTADOS[r.est]?.[4] ? 1 : 0, 4, dt), pulso = Math.sin(t * 9) * trab;
  e.giro = (e.giro || 0) + dt * (4 + 34 * voo) * (r.est === 'sem_bateria' ? .05 : 1);
  const bob = (Math.sin(t * 2.3 + s) * .025 + Math.sin(t * 5.1 + s) * .008) * voo;
  por('corpo', null, 0, mistura(.47 + bob - trab * .07 + pulso * .012, .345, pousa), 0, trava(e.v * -.11, -.34, 0) - rega * .16 + pulso * .02, Math.sin(t * .9 + s) * .12 * voo * (1 - trab), Math.sin(t * 1.7 + s) * .05 * voo);
  por('visor', 'corpo', 0, .005, -.243, 0, 0, 0, .15);
  for (const [l, L] of [[1, 'D'], [-1, 'E']]) {
    por('duto' + L, 'corpo', l * .345, .075, .02, 0, 0, l * (-.1 - Math.sin(t * 3 + s) * .03 * voo + pousa * -.12)); por('helice' + L, 'duto' + L, 0, 0, 0, 0, e.giro * l, 0);
    por('perna' + L, 'corpo', l * .1, -.17, .05, voo * 1.1, 0, l * voo * -.25);
  }
  por('broto', 'corpo', 0, .215, -.03, e.v * .08, 0, Math.sin(t * 2 + s) * .06); // as folhas são as orelhas: batem no voo, murcham quando algo falta
  for (const [l, L] of [[1, 'D'], [-1, 'E']]) por('folha' + L, 'broto', 0, .1, .018, 0, l * -.35, l * (.3 + Math.sin(t * (4 + voo * 5) + s) * (.08 + .1 * voo) - murcho * .95));
  por('bico', 'corpo', 0, -.185, -.05, rega * .35, 0, rega * Math.sin(t * 6) * .25, [1, 1 + rega * .35 - pousa * .3, 1]);
}

/* ---------- Lenhador: um castor de oficina ---------- */
const RO_LENHADOR = () => {
  const c = tom('#f08327', { varia: .06, topo: .12 }), cE = tom('#b65514'), M = RO_M, toco = materia('#8a5f42', 'casca_mar', { varia: .1 }), miolo = tom('#e3b77c');
  const coxa = [...RO_bola(0, 0, 0, .062, M.graf), ...cubo(.018, -.075, 0, .1, .15, .13, M.casca, { r: .034, fundo: .86 }), ...cubo(.07, -.05, 0, .014, .06, .06, c, { r: .005 })];
  const canela = [...RO_bola(0, 0, 0, .048, M.graf), ...RO_pino([0, .0, 0], [0, -.13, 0], .034, M.graf, .01), ...RO_pino([0, -.01, .042], [0, -.11, .03], .014, M.acoC, .004, RO_8)];
  return {
    corpo: [...loft('z', [[0, 0, -.3, .3, .24], [0, .005, -.25, .42, .33], [0, .01, -.06, .48, .37], [0, .01, .14, .47, .36], [0, 0, .28, .38, .29], [0, -.01, .33, .24, .19]], RO_CASCO, (i, k) => k >= 7 && k <= 10 ? M.graf : i < 2 && k >= 1 && k <= 4 ? c : i === 4 ? M.sombra : M.casca),
      // Ombreiras com parafuso, respiros e o para-lama laranja atrás.
      ...dois([...cubo(.225, .0, -.17, .07, .19, .2, M.sombra, { r: .03 }), ...RO_pino([.25, .0, -.17], [.275, .0, -.17], .04, c, .008), ...cubo(.22, -.02, .19, .06, .17, .19, M.sombra, { r: .03 }), ...RO_pino([.24, -.02, .19], [.262, -.02, .19], .036, c, .008), ...[-.03, .02, .07].flatMap(z => cubo(.235, .05, z, .02, .09, .022, M.graf, { r: .006 }))]),
      // Berço da lenha: dois arcos no lombo.
      ...[.07, .25].flatMap(z => haste([[-.17, .15, z, .03, .035], [-.2, .25, z, .03, .035], [-.185, .31, z, .026, .03]], cE, CAIXA, [0, 0, 1])), ...[.07, .25].flatMap(z => haste([[.17, .15, z, .03, .035], [.2, .25, z, .03, .035], [.185, .31, z, .026, .03]], cE, CAIXA, [0, 0, 1])), ...cubo(0, .19, .16, .34, .03, .24, M.graf, { r: .01 })],
    cabeca: [...loft('z', [[0, 0, .12, .24, .24], [0, .01, .08, .36, .34], [0, .01, -.04, .42, .4], [0, .01, -.09, .4, .38]], RO_12, (i, k) => k >= 7 && k <= 10 ? M.sombra : M.casca), ...RO_visor(.01, -.1, .165, c, cE),
      // Orelhas redondas e os dois dentes de roedor, em aço.
      ...dois([...RO_pino([.13, .17, .02], [.165, .235, .025], .05, M.graf), ...RO_pino([.15, .2, -.03], [.153, .206, -.018], .03, c, .004)]), ...dois(cubo(.034, -.205, -.1, .058, .085, .034, M.sombra, { r: .01, fundo: .9 })), ...cubo(0, -.175, -.085, .19, .035, .06, M.graf, { r: .012 })],
    braco1: [...RO_pino([-.05, 0, 0], [.05, 0, 0], .055, M.graf), ...cubo(0, .12, 0, .07, .23, .085, c, { r: .02, topo: .85 }), ...RO_pino([0, .04, .055], [0, .2, .04], .015, M.acoC, .004, RO_8)],
    braco2: [...RO_pino([-.048, 0, 0], [.048, 0, 0], .046, M.graf), ...cubo(0, .15, 0, .055, .28, .07, M.casca, { r: .018, topo: .9 })],
    // Disco com dentes: a peça mais clara do robô, para o olho ir para ela.
    serra: [...tubo([-.009, .009].map(x => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * VOLTA, q = i % 2 ? .138 : .172; return [x, Math.cos(a) * q, Math.sin(a) * q]; })), (i, k) => i < 0 || i > 0 ? M.acoC : M.aco), ...RO_pino([-.022, 0, 0], [.022, 0, 0], .06, c, .008), ...RO_pino([-.03, 0, 0], [.03, 0, 0], .022, M.graf, .006, RO_8)],
    capa: [...haste(Array.from({ length: 7 }, (_, i) => { const a = -1.5 + i * .5; return [0, -Math.cos(a) * .185, Math.sin(a) * .185, .05, .022]; }), M.graf, CAIXA, [1, 0, 0])],
    // Cauda chata, com ranhuras: bate no chão quando ele está contente.
    cauda: [...haste([[0, 0, -.02, .1, .07], [0, .01, .06, .15, .055], [0, .03, .17, .25, .045], [0, .05, .28, .27, .04], [0, .06, .37, .2, .034], [0, .065, .41, .1, .026]], (i, k) => k % 2 ? M.graf : M.borr, CAIXA, [0, 1, 0]), ...[.13, .21, .29].flatMap((z, i) => cubo(0, .056 + i * .012, z, .2, .012, .018, c, { r: .004 }))],
    coxaD: coxa, coxaE: espelha(coxa), canela, pata: [...cubo(0, .028, -.012, .115, .056, .15, M.borr, { r: .02, topo: .84 }), ...cubo(0, .034, -.088, .09, .036, .02, c, { r: .008 })],
    lenha: [...RO_pino([-.2, 0, 0], [.2, 0, 0], .056, (i, k) => i < 0 || i > 1 ? miolo : i === 1 ? toco : miolo, .01, RO_8)],
  };
};
function RO_poseLenhador(e, r, t, por, M) {
  const dt = trava(t - (e.t0 ?? t), 0, .1), s = e.s, anda = suave(.08, .8, e.v), a = r.tarefa?.f ? r.tarefa.a : '', no = r._ ? RO_naDoca(r) : false, dorme = seguir(e, 'dorme', no && /carregando|desligado|sem_energia/.test(r.est) || r.est === 'sem_bateria' ? 1 : 0, 4, dt); e.t0 = t;
  const corta = seguir(e, 'corta', a === 'cortar' ? 1 : 0, 6, dt), planta = seguir(e, 'planta', a === 'mudar' ? 1 : 0, 8, dt), ph = e.fase, onda = Math.sin(VOLTA * ph * 2), treme = corta > .8 ? Math.sin(t * 52) * .006 : 0, contente = r.est === 'trabalhando' || !r.est ? 1 : 0; e.giro = (e.giro || 0) + dt * (corta > .3 ? 30 : 0);
  const baixo = dorme * .115;
  por('corpo', null, treme, .395 - baixo - planta * .05 + Math.abs(onda) * .012 * anda + Math.sin(t * 1.9 + s) * .004, corta * .15, planta * -.16 + corta * .03, 0, Math.sin(VOLTA * ph) * .035 * anda);
  por('cabeca', 'corpo', 0, .06 - dorme * .05, -.31, -planta * .25 - dorme * .12 + corta * -.08, (1 - corta) * (1 - anda) * (1 - dorme) * Math.sin(t * .7 + s) * .3, (1 - corta) * Math.sin(t * .9 + s * 2) * .06); por('visor', 'cabeca', 0, .01, -.143, 0, 0, 0, .165);
  // Parado, o braço fica dobrado e o disco em pé sobre os ombros. No corte ele passa por cima da cabeça e deita o disco no tronco.
  const vai = corta * (1 + Math.sin(t * 2.2) * .06); por('braco1', 'corpo', 0, .19, -.12, mistura(.35, -.85, vai), 0, 0); por('braco2', 'braco1', 0, .235, 0, mistura(-1.5, -.8, vai), 0, 0);
  por('punho', 'braco2', 0, .295, 0, vai * 1.65, 0, corta * Math.PI / 2); por('serra', 'punho', 0, 0, 0, e.giro, 0, 0); por('capa', 'punho', 0, 0, 0, mistura(-.4, -1.9, corta), 0, 0);
  por('cauda', 'corpo', 0, -.02, .32, .12 - dorme * .3 + contente * (1 - anda) * Math.max(0, Math.sin(t * 2.6 + s)) * .35 + anda * onda * .08, anda * Math.sin(VOLTA * ph) * .22 + (1 - anda) * Math.sin(t * 1.1 + s) * .1, 0);
  const apoio = .56; for (const [l, tras, f] of [[1, 0, 0], [-1, 0, .5], [1, 1, .5], [-1, 1, 0]]) {
    const q = passo(ph + f, apoio, e.passada * apoio), n = (tras ? 't' : 'f') + (l > 0 ? 'D' : 'E'), H = vA.set(l * .2, -.075, tras ? .19 : -.17).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, y = q.y * .075 * anda, z = (tras ? .205 : -.185) + q.z * anda + corta * .13, [a1, a2] = dobrar(hy, hz, y + .055, z, .165, .15, tras ? 1 : -1);
    por('c' + n, null, hx, hy, hz, a1, 0, 0); por('b' + n, 'c' + n, l * .008, -.165, 0, a2 - a1, 0, 0); por('p' + n, null, hx + l * .008, y, z, q.chao ? 0 : -anda * Math.sin(q.k * Math.PI) * .3, 0, 0);
  }
  for (const [i, x, y] of [[0, 0, .262], [1, 0, .262], [2, 0, .358]]) por('lenha' + i, 'corpo', x, y, i === 2 ? .16 : i ? .222 : .1, 0, 0, 0);
  const n = r.slots ? r.slots.reduce((q, s) => q + (s && /^tronco/.test(s.k) ? s.n : 0), 0) : 0; return { lenha0: n < 1, lenha1: n < 8, lenha2: n < 20 };
}

/* ---------- Sentinela: um botão de flor de três pernas ---------- */
const RO_SENTINELA = () => {
  const c = tom('#2f8fe0', { varia: .06, topo: .12 }), cE = tom('#1f5fa0'), M = RO_M, PET = [[-.5, -.42], [-.34, .12], [-.12, .42], [.12, .42], [.34, .12], [.5, -.42], [.2, -.1], [-.2, -.1]];
  return {
    // Miolo escuro com um anel de aço: é o que aparece quando as pétalas abrem.
    miolo: [...loft('z', [[0, 0, -.15, .27, .27], [0, 0, -.1, .33, .33], [0, 0, .02, .36, .36], [0, 0, .12, .3, .3], [0, 0, .18, .18, .18]], RO_12, (i, k) => i === 1 ? M.aco : M.graf), ...RO_visor(0, -.155, .125, M.acoC, M.aco), ...RO_pino([0, 0, .17], [0, 0, .215], .075, c), ...RO_pino([0, -.2, 0], [0, -.13, 0], .1, M.graf), ...RO_pino([0, -.225, 0], [0, -.19, 0], .125, M.aco)],
    // Pétala: nasce atrás, abraça o miolo e termina em ponta na frente. A dobradiça fica na origem.
    petala: haste([[0, 0, 0, .1, .05], [0, .1, -.05, .2, .075], [0, .145, -.17, .25, .085], [0, .135, -.27, .2, .07], [0, .1, -.335, .1, .05], [0, .085, -.355, .03, .02]], (i, k) => k > 4 ? M.sombra : i >= 3 ? c : i === 0 ? cE : M.casca, PET, [0, 1, 0]),
    canhao: [...RO_pino([-.035, 0, .02], [.035, 0, .02], .035, M.graf, .008), ...RO_pino([0, 0, .03], [0, 0, -.1], .028, M.aco, .008), ...RO_pino([0, 0, -.085], [0, 0, -.125], .036, c, .008), ...RO_pino([0, 0, -.12], [0, 0, -.128], .02, M.escuro, .003)],
    antena: [...RO_pino([0, 0, 0], [0, .035, 0], .024, M.graf, .006, RO_8), ...haste([[0, .02, 0, .014, .014], [0, .13, .03, .01, .01]], M.aco, RO_8, [0, 0, 1])],
    femur: [...RO_bola(0, 0, 0, .046, M.graf), ...cubo(0, -.085, 0, .062, .13, .07, M.casca, { r: .02, fundo: .84 }), ...cubo(0, -.085, .034, .034, .08, .014, c, { r: .005 })],
    tibia: [...RO_bola(0, 0, 0, .04, M.graf), ...loft('y', [[0, .0, 0, .05, .05], [0, -.05, 0, .066, .072], [0, -.17, 0, .046, .05], [0, -.23, 0, .03, .03]], RO_8, (i, k) => i ? M.graf : M.aco), ...RO_pino([0, -.225, 0], [0, -.262, 0], .036, M.borr, .01, RO_8, .044)],
  };
};
const RO_TRES = [[2.62, 0], [-2.62, 1 / 3], [0, 2 / 3]]; // ângulo de cada perna em volta do corpo (0 = atrás) e fase do passo
function RO_poseSentinela(e, r, t, por, M) {
  const dt = trava(t - (e.t0 ?? t), 0, .1), s = e.s, anda = suave(.1, 1.2, e.v), v = r._ || {}, luta = seguir(e, 'luta', r.est === 'lutando' ? 1 : 0, 9, dt), no = v.pensa !== undefined && RO_naDoca(r), dorme = seguir(e, 'dorme', no && /carregando|reparando|desligado|sem_energia/.test(r.est) || r.est === 'sem_bateria' ? 1 : 0, 4, dt), ar = e.ar; e.t0 = t;
  if (v.coice) { e.coice = 1; v.coice = 0; } e.coice = (e.coice || 0) * Math.exp(-dt * 9); const ph = e.fase, onda = Math.sin(VOLTA * ph * 3), dor = e.dor;
  por('miolo', null, 0, .475 - dorme * .1 - luta * .03 + Math.abs(onda) * .012 * anda + Math.sin(t * 2.1 + s) * .008 * (1 - dorme) + ar * .05, e.coice * .05, -anda * .08 + e.coice * .16 - dorme * .1 + dor * .2, (1 - luta) * (1 - anda) * (1 - dorme) * Math.sin(t * .8 + s) * .4, Math.sin(t * 1.3 + s) * .04 + dor * Math.sin(t * 40) * .1); por('visor', 'miolo', 0, 0, -.198, 0, 0, 0, .125);
  // Fechada é um botão; em combate a flor se abre e mostra a luz de dentro.
  const abre = .06 + luta * .62 + Math.sin(t * 2.1 + s) * .02 - dorme * .06 + e.coice * .15; for (let i = 0; i < 5; i++) { const g = i * VOLTA / 5; por('eixo' + i, 'miolo', 0, 0, .16, 0, 0, g); por('petala' + i, 'eixo' + i, 0, .055, 0, abre * (i === 2 || i === 3 ? .55 : 1), 0, 0); }
  por('canhao', 'miolo', 0, -.165, -.12 + e.coice * .05, luta * .05, 0, 0, .4 + luta * .75); por('antena', 'miolo', 0, .06, .19, .5 + anda * .3 + Math.sin(t * 3 + s) * .06, 0, 0);
  for (const [i, [g, f]] of RO_TRES.entries()) {
    const q = passo(ph + f, .62, e.passada * .62), H = vA.set(Math.sin(g) * .085, -.185, Math.cos(g) * .085).applyMatrix4(M.miolo), hx = H.x, hy = H.y, hz = H.z, R_ = .27 + luta * .05 + dorme * .05, x = Math.sin(g) * R_, z = Math.cos(g) * R_ + q.z * anda, y = q.y * .1 * anda + ar * .06, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y + .26 * .0 + .0, -Math.hypot(dx, dz), .17, .262, 1);
    por('q' + i, null, hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + i, 'q' + i, 0, 0, 0, a1, 0, 0); por('t' + i, 'f' + i, 0, -.17, 0, a2 - a1, 0, 0);
  }
}

/* ---------- registro ---------- */
// max baixo: poucos robôs à vista de cada vez. juntas e pose como nas criaturas; o nome robo_* não entra em MOB, então nada vira bicho.
Object.assign(ESCULPIDOS, {
  robo_semeador: { max: 18, malhas: () => { const c = RO_SEMEADOR(); c.folhaE = espelha(c.folhaD); return c; }, pose: RO_poseSemeador, ritmo: () => 1, juntas: { corpo: 'corpo', dutoD: 'dutoD', dutoE: 'dutoE', heliceD: 'helice', heliceE: 'helice', pernaD: 'pernaD', pernaE: 'pernaE', broto: 'broto', folhaD: 'folhaD', folhaE: 'folhaE', bico: 'bico' } },
  robo_lenhador: { max: 18, malhas: RO_LENHADOR, pose: RO_poseLenhador, ritmo: v => 1.3 + v * .9, juntas: { corpo: 'corpo', cabeca: 'cabeca', braco1: 'braco1', braco2: 'braco2', serra: 'serra', capa: 'capa', cauda: 'cauda', cfD: 'coxaD', cfE: 'coxaE', ctD: 'coxaD', ctE: 'coxaE', bfD: 'canela', bfE: 'canela', btD: 'canela', btE: 'canela', pfD: 'pata', pfE: 'pata', ptD: 'pata', ptE: 'pata', lenha0: 'lenha', lenha1: 'lenha', lenha2: 'lenha' } },
  robo_sentinela: { max: 18, malhas: RO_SENTINELA, pose: RO_poseSentinela, ritmo: v => 1.4 + v * .55, juntas: { miolo: 'miolo', canhao: 'canhao', antena: 'antena', ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['petala' + i, 'petala'])), ...Object.fromEntries([0, 1, 2].flatMap(i => [['f' + i, 'femur'], ['t' + i, 'tibia']])) } },
});
// Luzinhas na cor do estado, vistas de qualquer lado: [junta, x, y, z, tamanho].
const RO_LUZES = { semeador: [['corpo', 0, .015, .365, .07], ['bico', 0, -.095, 0, .05]], lenhador: [['corpo', .11, .12, .3, .05], ['corpo', -.11, .12, .3, .05]], sentinela: [['antena', 0, .145, .034, .05], ['miolo', 0, 0, .22, .06]] };
function RO_desenhar(r, t, dt) {
  const c = R.cam.position, d = Math.hypot(r.p[0] - c.x, r.p[2] - c.z); if (d > 80 || !RO_chunk(r.p[0], r.p[2])) return; const v = r._; v.s ??= sorte(9); r.fase ??= v.s;
  const F = prepararModelo(ESCULPIDOS['robo_' + r.t]), luz = luzEm([r.p[0], r.p[1] + .5, r.p[2]]), base = monta(v.base ??= M(), ...r.p, 0, r.yaw, 0, 1, 1, 1), fora = F.pose(estadoVisual(r, dt, F.ritmo), r, t, F.por, F.M); desenharJuntas(F, base, luz, null, fora); if (r.esp) OF_desenhaEsp(r, F, base, luz); RO_acender(r, F, base, luz, t); RO_TIPOS[r.t].extra?.(r, F, base, luz, t);
}
// Rosto e luzes: a parte que fala. Serve também para o laboratório e a tela.
function RO_acender(r, F, base, luz, t) {
  RO_rosto(r, mC.multiplyMatrices(base, F.M.visor).clone(), luz, t); const cor = RO_corDe(r), forte = RO_ESTADOS[r.est]?.[4] ? .5 + .9 * +(t % .8 < .45) : /carregando|reparando/.test(r.est) ? .7 + Math.sin(t * 4) * .5 : 1;
  if (r.t === 'sentinela') porParte(prepararModelo(RO_ROSTO).partes.anel, mC.multiplyMatrices(base, F.M.miolo), luz, LISA, [...cor, 1]);
  if (r.t === 'explorador') porParte(F.partes.lente, mC.multiplyMatrices(base, F.M.lente), luz, LISA, r.op.luz && r.bat > 0 && !/desligado|carregando/.test(r.est) ? [1, .86, .55, 1.5] : [.2, .2, .22, .05]);
  for (const [j, x, y, z, s] of RO_LUZES[r.t]) { monta(mB, x, y, z, 0, 0, 0, s, s, s); mB.premultiply(F.M[j]).premultiply(base); R.peca(mB, cor, luz, { redondo: .9, brilho: forte }); }
}
