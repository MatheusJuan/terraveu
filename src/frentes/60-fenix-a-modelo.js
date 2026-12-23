/* ====================== FÊNIX DE OBSIDIANA: O MODELO E AS POSES ====================== */
// Uma ave de lâminas lascadas em volta de um miolo em brasa. O fogo não fica por fora: aparece nas frestas entre as placas e na garganta.
// Tudo o que é brasa (peças com b na frente) é desenhado com cor própria por quadro: é o calor dela, que sobe antes do sopro e some na derrota.
const FX_OBS = materia('#181b24', 'fx_obsidiana', { varia: .4, topo: .3 }), FX_OBS_E = materia('#0e1017', 'fx_obsidiana', { varia: .3, topo: .2 }), FX_OBS_C = materia('#3b4356', 'fx_obsidiana', { varia: .36, topo: .24 }), FX_PE = materia('#4a4448', 'rocha', { varia: .24, topo: .16 }), FX_QUENTE = materia('#33130e', 'fx_obsidiana', { luz: .05, varia: .4, topo: .1 }), FX_BRASA = materia('#ff6a1c', null, { luz: 1, varia: .3, topo: 0 }), FX_FIO = materia('#ff8a30', null, { luz: 1.05, varia: .2, topo: 0 }), FX_OLHO = materia('#ffbe4a', null, { luz: 1.1, varia: 0, topo: 0 }), FX_OCO = materia('#0b0a10', null, { varia: 0, topo: 0 });
// Uma lâmina: nasce em p, corre para d, com a face virada para n e uma quina no meio dos dois lados. fim: cor da ponta.
const FX_lam = (p, d, n, l, w, { e = .16, fim = FX_OBS_C, arco = .06, base = .55 } = {}) => {
  const D = norma(d), em = k => p.map((v, i) => v + D[i] * l * k + n[i] * Math.sin(k * Math.PI) * l * arco);
  return haste([[...em(0), w * base, e * .6], [...em(.3), w, e], [...em(.72), w * .74, e * .8], [...em(1), 0, 0]], (i, k) => i === 2 ? (k === 1 || k === 2 ? FX_OBS_E : fim) : k === 0 ? FX_OBS : k === 3 ? FX_OBS_C : FX_OBS_E, LOSANGO, n);
};
// Seções do corpo deitado: [y, z, largura, altura]. A brasa é a mesma forma, um pouco menor.
const FX_CORPO = [[.12, 1.35, .75, .55], [.06, .7, 1.65, 1.25], [0, -.2, 2.3, 1.9], [-.04, -1.15, 2.85, 2.4], [.08, -1.95, 2.4, 2.05], [.3, -2.6, 1.2, 1.1]];
const FX_corte = z => { let i = 0; while (i < FX_CORPO.length - 2 && z < FX_CORPO[i + 1][1]) i++; const a = FX_CORPO[i], b = FX_CORPO[i + 1], k = trava((a[1] - z) / (a[1] - b[1])); return [mistura(a[2], b[2], k) / 2, mistura(a[3], b[3], k) / 2, mistura(a[0], b[0], k)]; };
// Fileira de placas nas costas, de um flanco ao outro. ang 0 é a espinha.
const FX_fileira = (z, n, l, lim, folga = 1) => { const [rx, ry, cy] = FX_corte(z); return Array.from({ length: n }, (_, i) => { const a = (n > 1 ? i / (n - 1) * 2 - 1 : 0) * lim, s = Math.sin(a), c = Math.cos(a), q = norma([s / rx, c / ry, 0]); return FX_lam([s * rx * .97, cy + c * ry * .97, z - .12], [q[0] * .22, q[1] * .22, 1], q, l * (.92 + acaso(971, i, z * 10 + 60 | 0) * .2), 2.1 * lim * Math.max(rx, ry) / n * folga, { e: .2 }); }).flat(); };
const FX_MALHAS = () => {
  const bCorpo = loft('z', FX_CORPO.map(([y, z, w, h]) => [0, y, z, w * .8, h * .8]), OITAVO, FX_BRASA);
  const corpo = [...[[-2.4, 5, 1.0, 1.75], [-1.95, 6, 1.1, 1.8], [-1.45, 7, 1.15, 1.85], [-.9, 8, 1.15, 1.85], [-.35, 7, 1.15, 1.85], [.2, 6, 1.05, 1.8], [.75, 5, .95, 1.7]] /* número par e ímpar se alternam: cada placa tapa a fresta da fileira de trás */.flatMap(([z, n, l, lim]) => FX_fileira(z, n, l, lim)),
    // Peito: pares de placas grandes que saem da quilha, como pontas de flecha encaixadas. As frestas entre elas são as costelas de brasa.
    ...dois([-2.45, -1.9, -1.3, -.65, 0, .55].flatMap((z, i) => { const [rx, ry, cy] = FX_corte(z), t = 1.55 - Math.abs(i - 2) * .12; return FX_lam([.05, cy - ry * 1.02, z], [.8, .42 + i * .02, .62], norma([.45, -.85, -.1]), t, .84, { e: .22, arco: .2, fim: i % 2 ? FX_OBS_C : FX_OBS }); })),
    ...haste([[0, -.42, -2.75, .1, .16], [0, -1.12, -1.9, .3, .3], [0, -1.32, -1.1, .34, .3], [0, -1.05, -.1, .24, .22], [0, -.62, .8, 0, 0]], (i, k) => k === 0 || k === 3 ? FX_OBS_C : FX_OBS, LOSANGO, [0, 1, 0]),
    // Espinha: lâminas em pé que diminuem para a cauda, e as coberteiras da cauda.
    ...[[-1.9, .75], [-1.35, .95], [-.75, .85], [-.15, .65], [.4, .48]].flatMap(([z, h]) => { const [, ry, cy] = FX_corte(z); return FX_lam([0, cy + ry * .9, z], [0, 1, .85], [1, 0, 0], h, .42, { e: .15, arco: 0 }); }),
    ...[-2, -1, 0, 1, 2].flatMap(i => FX_lam([i * .15, .22 - Math.abs(i) * .05, 1.05], [i * .3, .12, 1], [0, 1, 0], 1.75 - Math.abs(i) * .22, .46, { fim: FX_QUENTE }))];
  // Gomo do pescoço, em pé. Na frente não há placa: a garganta é uma faixa de brasa do peito ao bico.
  const bColo = loft('y', [[0, -.12, 0, .66, .72], [0, .3, 0, .7, .78], [0, .86, 0, .58, .64]], OITAVO, FX_BRASA);
  const colo = [.55, 1.35, 2.2, Math.PI, 4.08, 4.93, 5.73].flatMap((a, i) => { const s = Math.sin(a), c = -Math.cos(a); return FX_lam([s * .36, .92, c * .4], [s * .26, -1, c * .28], [s, .15, c], i === 3 ? 1.15 : 1.0, .52, { e: .15, arco: .1 }); });
  // Cabeça: crânio em cunha, sobrancelha pesada que vira chifre, bico em gancho e olho em fenda.
  const cabeca = [...loft('z', [[0, 0, .42, .52, .5], [0, .05, .02, .84, .74], [0, .06, -.42, .82, .68], [0, .0, -.9, .5, .46]], OITAVO, (i, k) => k === 2 || k === 3 ? FX_OBS_C : k > 5 || k < 1 ? FX_OBS_E : FX_OBS),
    ...haste([[0, .06, -.72, .5, .42], [0, .06, -1.15, .42, .42], [0, -.04, -1.6, .27, .33], [0, -.26, -1.92, .15, .2], [0, -.62, -1.98, 0, 0]], (i, k) => i > 2 ? FX_QUENTE : k === 1 || k === 2 ? FX_OBS_C : i ? FX_OBS_E : FX_OBS, OITAVO, [0, 1, 0]),
    ...dois([...haste([[.1, .24, -1.2, .1, .12], [.3, .34, -.78, .26, .2], [.52, .46, -.2, .3, .2], [.72, .78, .42, .2, .14], [.8, 1.22, .98, 0, 0]], (i, k) => k === 0 || k === 3 ? FX_OBS_C : FX_OBS_E, LOSANGO, [.2, 1, 0]), ...haste([[.3, .2, -.98, 0, 0], [.41, .13, -.66, .3, .14], [.42, .16, -.28, 0, 0]], FX_OCO, LOSANGO, [1, 0, 0]),
      ...FX_lam([.34, -.08, -.4], [.42, -.32, 1], [1, .1, -.3], .95, .3), ...FX_lam([.36, .12, -.12], [.5, .1, 1], [1, .2, -.4], .95, .3)])];
  const bOlhos = dois(haste([[.36, .19, -.92, 0, 0], [.46, .14, -.66, .2, .12], [.46, .18, -.36, 0, 0]], FX_OLHO, LOSANGO, [1, 0, 0]));
  const crista = [...FX_lam([0, .3, -.35], [0, .62, 1], [1, 0, 0], 2.35, .5, { e: .2, arco: 0, fim: FX_QUENTE }), ...dois([...FX_lam([.17, .3, -.22], [.16, .5, 1], [1, .1, 0], 1.9, .42, { fim: FX_QUENTE }), ...FX_lam([.3, .22, -.05], [.34, .3, 1], [1, .3, 0], 1.45, .36, { fim: FX_QUENTE })])];
  const mandibula = [...haste([[0, .0, .16, .46, .2], [0, -.03, -.35, .36, .2], [0, -.03, -.75, .2, .13], [0, .06, -1.02, 0, 0]], (i, k) => k < 1 || k > 6 ? FX_OBS_E : FX_OBS, OITAVO, [0, 1, 0]), ...dois(FX_lam([.17, -.08, .1], [.3, -.6, .8], [1, 0, 0], .6, .22))];
  const bBoca = loft('z', [[0, -.14, .1, .4, .3], [0, -.13, -.45, .36, .26], [0, -.12, -1.0, .2, .16]], OITAVO, FX_BRASA);
  // Asa direita, aberta no plano: x para fora, z para trás. Osso em brasa por baixo, placas no bordo de ataque e uma fileira de coberteiras.
  const osso = (l, a, b) => haste([[-.1, 0, 0, a, a * .8], [l * .5, .02, -.02, (a + b) * .52, (a + b) * .42], [l + .05, 0, 0, b, b * .8]], FX_BRASA, OITAVO, [0, 1, 0]);
  const braco = (l, a, b, n, cobre, tam) => [...Array.from({ length: n }, (_, i) => { const x = i / n * l - .12, r = mistura(a, b, i / n); return [...FX_lam([x, r * .34, -r * .2], [1, .03, .1], [0, 1, -.35], l / n * 1.55, r * 1.05, { e: .15 }), ...FX_lam([x, -r * .3, -r * .15], [1, -.03, .1], [0, -1, -.3], l / n * 1.5, r * 1.0, { e: .13 }), ...FX_lam([x + .05, .02, -r * .5], [1, 0, .05], [0, .15, -1], l / n * 1.5, r * .8, { e: .14 })]; }).flat(), ...Array.from({ length: cobre }, (_, i) => { const x = (i + .35) / cobre * l; return FX_lam([x, .13, .08], [.18, .05, 1], [0, 1, .1], tam * (.92 + acaso(977, i, l * 10 | 0) * .2), l / cobre * .98, { e: .12 }); }).flat()];
  const umero = braco(2.1, .74, .6, 3, 4, 1.5), ulna = braco(2.6, .6, .46, 4, 6, 1.35), mao = [...braco(1.5, .46, .3, 3, 3, 1.15), ...FX_lam([.1, .06, -.14], [1, .05, -.55], [0, 1, 0], 1.05, .28, { fim: FX_QUENTE })];
  // Rêmiges: lâminas compridas com duas quinas e um sulco no meio, dos dois lados. O fio de brasa corre dentro do sulco: de quina, a pedra o esconde.
  const SULCO = [[-.5, 0], [-.2, .5], [0, .2], [.2, .5], [.5, 0], [.2, -.5], [0, -.2], [-.2, -.5]];
  const pena = (l, w) => haste([[0, 0, -.1, w * .4, .16], [0, 0, l * .22, w * .92, .24], [0, -.02, l * .6, w, .2], [0, -.05, l * .86, w * .7, .13], [0, -.09, l, 0, 0]], (i, k) => i > 2 ? (k > 3 ? FX_OBS_E : FX_QUENTE) : k > 3 ? FX_OBS_E : k < 2 ? FX_OBS_C : FX_OBS, SULCO, [0, 1, 0]), fio = l => [1, -1].flatMap(s => haste([[0, .045 * s, l * .04, .05, .03], [0, .056 * s - .01, l * .3, .07, .03], [0, .048 * s - .02, l * .6, .06, .03], [0, .03 * s - .045, l * .8, 0, 0]], FX_FIO, LOSANGO, [0, 1, 0]));
  // Cauda: gomos em fila e, na ponta, uma lâmina vazada com um olho de brasa.
  const cauda = [...haste([[0, 0, -.15, .24, .14], [0, .02, .4, .66, .22], [0, 0, 1.1, .46, .16], [0, 0, 1.6, .14, .06]], (i, k) => k === 0 ? FX_OBS : k === 3 ? FX_OBS_C : FX_OBS_E, LOSANGO, [0, 1, 0]), ...dois(FX_lam([.12, .02, .3], [.5, 0, 1], [0, 1, 0], 1.05, .32, { e: .1 }))], bCauda = haste([[0, .1, 0, .06, .05], [0, .115, .5, .08, .05], [0, .08, 1.2, 0, 0]], FX_FIO, LOSANGO, [0, 1, 0]);
  const olho = [...dois(haste([[.03, 0, -.1, .14, .1], [.34, .02, .45, .24, .14], [.4, .02, .95, .22, .12], [.16, 0, 1.5, .16, .08], [0, 0, 2.05, 0, 0]], (i, k) => i > 2 ? FX_QUENTE : k === 0 ? FX_OBS_C : k === 3 ? FX_OBS : FX_OBS_E, LOSANGO, [0, 1, 0])), ...haste([[0, .02, .52, 0, 0], [0, .02, .75, .16, .2], [0, .02, .98, 0, 0]], FX_OCO, LOSANGO, [0, 1, 0])];
  const bOlho = haste([[0, 0, .3, 0, 0], [0, 0, .72, .36, .16], [0, 0, 1.2, 0, 0]], FX_FIO, LOSANGO, [0, 1, 0]);
  // Pernas: calção de placas, canela de pedra e garras.
  const coxa = [...loft('y', [[0, .3, 0, .85, .95], [0, 0, 0, .95, 1.1], [0, -.7, 0, .62, .7], [0, -1.35, 0, .34, .36]], OITAVO, FX_OBS_E), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * VOLTA / 7, s = Math.sin(a), c = Math.cos(a); return [...FX_lam([s * .42, .2, c * .48], [s * .1, -1, c * .1], [s, .1, c], 1.05, .46), ...FX_lam([s * .38, -.42, c * .42], [-s * .04, -1, -c * .04], [s, .1, c], .95, .36, { fim: FX_OBS })]; })];
  const tarso = [...loft('y', [[0, .16, 0, .3, .34], [0, 0, .02, .4, .44], [0, -.22, 0, .27, .3], [0, -1.1, 0, .24, .26], [0, -1.45, 0, .32, .34]], OITAVO, (i, k) => i === 1 ? FX_QUENTE : k % 2 ? FX_PE : FX_OBS_E), ...[-.35, -.62, -.89].flatMap(y => FX_lam([0, y, -.12], [0, -1, -.12], [0, .1, -1], .4, .3, { e: .1 })), ...FX_lam([0, .1, .16], [0, .35, 1], [1, 0, 0], .5, .22)];
  const dedo = (a, l) => { const s = Math.sin(a), c = -Math.cos(a), em = (q, y, w, h) => [s * q, y, c * q, w, h]; return haste([em(.05, .2, .26, .26), em(l * .4, .2, .24, .22), em(l * .72, .16, .2, .2), em(l * .86, .19, .16, .2), em(l * 1.12, .1, .1, .13), em(l * 1.25, -.02, 0, 0)], (i, k) => i > 2 ? (k === 0 || k === 3 ? FX_OBS_C : FX_OBS_E) : k % 2 ? FX_PE : FX_OBS, LOSANGO, [0, 1, 0]); };
  const pe = move3([...loft('y', [[0, .34, .02, .32, .34], [0, .16, 0, .46, .5], [0, .02, 0, .38, .42]], OITAVO, FX_PE), ...dedo(0, 1.15), ...dedo(.62, 1.05), ...dedo(-.62, 1.05), ...dedo(Math.PI, .7)], 0, -.3, 0); // a junta é o tornozelo
  return { bCorpo, corpo, bColo, colo, cabeca, bOlhos, crista, mandibula, bBoca, bUmD: osso(2.1, .56, .46), bUlD: osso(2.6, .46, .36), bMaD: osso(1.5, .36, .22), bUmE: espelha(osso(2.1, .56, .46)), bUlE: espelha(osso(2.6, .46, .36)), bMaE: espelha(osso(1.5, .36, .22)), umeroD: umero, umeroE: espelha(umero), ulnaD: ulna, ulnaE: espelha(ulna), maoD: mao, maoE: espelha(mao), remP: pena(4.5, .72), remS: pena(2.9, .72), bRemP: fio(4.5), bRemS: fio(2.9), cauda, bCauda, olho, bOlho, coxa, tarso, pe };
};
const FX_PRIM = 7, FX_SEC = 6, FX_TER = 3, FX_LADOS = [[1, 'D'], [-1, 'E']];
const FX_JUNTAS = { bCorpo: 'bCorpo', corpo: 'corpo', ...Object.fromEntries([1, 2, 3, 4].flatMap(i => [['bCo' + i, 'bColo'], ['co' + i, 'colo']])), cabeca: 'cabeca', bOlhos: 'bOlhos', crista: 'crista', mandibula: 'mandibula', bBoca: 'bBoca',
  ...Object.fromEntries(FX_LADOS.flatMap(([, L]) => [['um' + L, 'umero' + L], ['ul' + L, 'ulna' + L], ['ma' + L, 'mao' + L], ['bUm' + L, 'bUm' + L], ['bUl' + L, 'bUl' + L], ['bMa' + L, 'bMa' + L], ...Array.from({ length: FX_PRIM }, (_, i) => [['p' + i + L, 'remP'], ['bp' + i + L, 'bRemP']]).flat(), ...Array.from({ length: FX_SEC }, (_, i) => [['s' + i + L, 'remS'], ['bs' + i + L, 'bRemS']]).flat(), ...Array.from({ length: FX_TER }, (_, i) => [['t' + i + L, 'remS'], ['bt' + i + L, 'bRemS']]).flat(), ['cx' + L, 'coxa'], ['ta' + L, 'tarso'], ['pe' + L, 'pe']])),
  ...Object.fromEntries([0, 1, 2].flatMap(i => [...[0, 1, 2].flatMap(k => [['ra' + i + k, 'cauda'], ['bra' + i + k, 'bCauda']]), ['ol' + i, 'olho'], ['bol' + i, 'bOlho']])) };

/* ---------- poses ---------- */
// Cor da brasa pelo calor: 0 apagada, .6 em voo, 1 acordada, 1,6 antes do sopro. [r, g, b, luz], para o jeito LISA.
const FX_cor = c => { const k = trava(c / .6), q = trava((c - .6) / .5), b = trava((c - 1.05) / .6); return [mistura(.02, .72, k) + q * .28, mistura(.012, .1, k) + q * .2 + b * .4, mistura(.016, .018, k) + q * .03 + b * .22, k * .5 + q * .4 + b * .5]; }, FX_ehBrasa = j => j[0] === 'b', FX_COLADA = /^b(p|s|t|ra|ol)\d/;
// Os fios ardem um pouco mais que o corpo, e os olhos, bem mais. Sem calor, tudo vira pedra.
const FX_corDe = (j, c) => FX_cor(j === 'bOlhos' ? Math.min(1.5, c * 1.9) : FX_COLADA.test(j) ? c * 1.4 : c);
// A luta escreve intenções em m.ch.pose; aqui elas viram movimento, suavizadas no estado visual (e), que não é do jogo.
// voa: 1 no ar. bate: força da batida de asa. abre: asas em leque, para cima. mergulha: asas recolhidas. sopra: pescoço à frente. boca, crista: abertas. cansa: cabeça e asas caídas. cai: tombada. rabo: cauda erguida, por cima da borda. arfa: bico para cima (+) ou para baixo. rola: inclina na curva. olha, mira: giro e altura da cabeça.
const FX_POSE = { voa: 0, bate: 0, abre: 0, mergulha: 0, sopra: 0, boca: 0, crista: 0, cansa: 0, cai: 0, rabo: 0, arfa: 0, rola: 0, olha: 0, mira: 0 }, FX_PRESSA = { boca: 12, mergulha: 7, abre: 7, voa: 6, cai: 3.5, arfa: 9, rola: 5, olha: 6, crista: 8 }, FX_RETRATO = { abre: .45, crista: .7 };
const FX_TAM = 1.2, FX_mTam = new THREE.Matrix4().makeScale(FX_TAM, FX_TAM, FX_TAM); // esculpida menor e ampliada inteira no fim da pose
const FX_SUMIDA = Object.fromEntries(Object.keys(FX_JUNTAS).map(j => [j, 1]));
function FX_poseAve(e, m, t, por, M) {
  if ((m.ch?.lugar || m.de) && !FX.pinta) return FX_SUMIDA; // na luta quem desenha é a frente: brasa com cor própria, e um pedaço do corpo não é outra ave
  const dt = trava(t - (e.t0 ?? t), 0, .1), alvo = m.ch?.pose || FX_RETRATO, q = {}; e.t0 = t; for (const k in FX_POSE) { if (e['q' + k] === undefined) e['q' + k] = alvo[k] || 0; q[k] = seguir(e, 'q' + k, alvo[k] || 0, FX_PRESSA[k] || 5, dt); }
  const s = e.s, voa = q.voa, chao = 1 - voa, cai = q.cai, cansa = q.cansa * (1 - cai), mer = q.mergulha * voa, bate = q.bate * (1 - mer), f = e.bat = (e.bat || 0) + dt * (4.6 + bate * 2.6), folego = Math.sin(t * mistura(1.5, 2.9, cansa) + s), dor = e.dor;
  // Corpo: no ar sobe e desce contra a batida; pousada, peito erguido e respirando.
  const arfa = mistura(.6 - cansa * .34 + folego * .02 + q.abre * .2 - q.sopra * .3, q.arfa + q.abre * .55, voa) * (1 - cai) + cai * -.08, y = mistura(mistura(2.86, 2.5, cansa) + folego * .035 - q.sopra * .3 * chao, 2.86, voa) * (1 - cai) + cai * 1.15 - Math.sin(f + .5) * .32 * bate * voa;
  por('corpo', null, 0, y, mistura(-.25, 0, voa), arfa, 0, q.rola * voa + cai * .5 + dor * Math.sin(t * 44) * .03); por('bCorpo', 'corpo', 0, 0, 0, 0, 0, 0, 1 + folego * .008);
  // Pescoço em S quando pousada, esticado no voo. Cada gomo guarda o ângulo que quer no mundo e desconta o do anterior.
  const recuo = q.boca * (1 - q.sopra), alvoP = [[-.62, -1.35], [.02, -1.42], [.3, -1.3], [-.12, -1.1]].map(([a, b], i) => mistura(mistura(a - cansa * (.5 + i * .16) - q.sopra * (.5 + i * .12) + recuo * .16 * (i - 1) + folego * .02 * i, b + arfa * .55 + q.abre * .55, voa), -1.5 - i * .06, cai)); let ant = arfa, pai = 'corpo', vira = q.olha / 5;
  for (let i = 0; i < 4; i++) { por('co' + (i + 1), pai, 0, i ? .8 * (1 - i * .07) : .34, i ? 0 : -2.3, alvoP[i] - ant, vira, i ? 0 : -q.rola * voa * .3, i ? .93 : 1.12); ant = alvoP[i]; pai = 'co' + (i + 1); por('bCo' + (i + 1), pai, 0, 0, 0, 0, 0, 0); }
  const rosto = mistura(q.mira - cansa * .5 + q.boca * .12 * (1 - q.sopra) + Math.sin(t * .7 + s) * .03, q.mira + arfa * .5, voa) * (1 - cai) - cai * .1 + dor * .2; por('cabeca', 'co4', 0, .78, -.02, rosto - ant, vira + (chao * (1 - cansa) * (1 - q.sopra) * Math.sin(t * .5 + s) * .1), cansa * Math.sin(t * 2.2) * .05 - q.rola * voa * .4, 1.22);
  por('crista', 'cabeca', 0, .04, .1, mistura(-.42, .3, q.crista) + dor * .3 - cansa * .2 + Math.sin(f) * .05 * voa, 0, 0); const abreB = q.boca * .62 + cansa * (.16 + folego * .06) + cai * .3; por('mandibula', 'cabeca', 0, -.2, -.42, -abreB, 0, 0); por('bBoca', 'cabeca', 0, -.04, -.42, -abreB * .5, 0, 0);
  // Asas: o plano da asa gira no ombro; dentro dele, três ossos e as penas. fecha: 0 aberta, 1 dobrada no flanco.
  const fecha = trava(chao * (1 - q.abre) * (1 - cansa * .72) * (1 - cai) + cai * .3), G = Math.PI / 180;
  for (const [l, L] of FX_LADOS) {
    const at = i => Math.sin(f - i) * bate, [a1, a2, a3] = [[16, -26, 10, -72], [-6, -10, -14, 66], [-22, -66, -4, -76]].map(([ab, me, le, fe]) => mistura(mistura(mistura(ab, le, q.abre), me, mer), fe, fecha) * G), bat = i => at(i) * .34;
    // Cansada, ela se apoia nas asas: o ombro desce até o punho encostar na pedra, e a mão se deita.
    const apoio = -Math.asin(trava((vA.set(l, .5, -1.5).applyMatrix4(M.corpo).y - .85) / (2.1 * Math.cos(a1) + 2.6 * Math.cos(a2)), 0, .98)), plano = mistura(mistura(mistura(.1 + at(0) * .62 + q.abre * .62 + mer * .12, -1.22, fecha * fecha), apoio, cansa), l > 0 ? -.12 : .05, cai * .8);
    por('omb' + L, 'corpo', l * 1.0, .5, -1.5, 0, 0, l * plano); por('um' + L, 'omb' + L, 0, 0, 0, 0, l * a1, 0); por('ul' + L, 'um' + L, l * 2.1, 0, 0, 0, l * (a2 - a1), l * (bat(.9) - q.abre * .08 + (1 - fecha) * -.06 * (1 - cansa))); por('ma' + L, 'ul' + L, l * 2.6, 0, 0, 0, l * (a3 - a2), l * (bat(1.6) + q.abre * .1 - (1 - fecha) * .05 * (1 - cansa) - apoio * cansa));
    for (const [b, a] of [['bUm', 'um'], ['bUl', 'ul'], ['bMa', 'ma']]) por(b + L, a + L, 0, 0, 0, 0, 0, 0);
    const pena = (nome, pai, x, base, ab, me, fe, sobe, es, z = .1) => { const F = mistura(mistura(ab, me, mer), fe, fecha) * G; por(nome + L, pai + L, l * x, .0 + z * .2, z, -at(2.1) * .1 + sobe - q.abre * .06, l * (F - base), 0, es); };
    for (let i = 0; i < FX_PRIM; i++) { const k = i / (FX_PRIM - 1); pena('p' + i, 'ma', .1 + k * 1.35, a3, mistura(30, 92, k) + q.abre * mistura(-2, 6, k), mistura(6, 24, k), mistura(12, 2, k), k * .03 * (1 - fecha) - fecha * k * .012, (.82 + Math.sin(k * 2.6) * .2) * mistura(1, .86, fecha)); }
    for (let i = 0; i < FX_SEC; i++) { const k = i / (FX_SEC - 1); pena('s' + i, 'ul', .2 + k * 2.25, a2, mistura(4, 27, k), mistura(0, 8, k), mistura(8, 14, k), -.02 * fecha, .92 + k * .16); }
    for (let i = 0; i < FX_TER; i++) { const k = i / (FX_TER - 1); pena('t' + i, 'um', .35 + k * 1.4, a1, mistura(-8, 3, k), -4, 4, 0, .74 + k * .12); }
    // Pernas: no chão, o pé fica onde está e a canela dobra para trás; no ar, recolhidas; antes do pouso, esticadas à frente.
    const H = vA.set(l * .78, -.42, .1).applyMatrix4(M.corpo), hx = H.x, hy = H.y, hz = H.z, px = l * 1.15, [c1, c2] = dobrar(hy, hz, .3, -.35 + l * .12, 1.35, 1.45, -1), freia = q.abre * voa, v1 = mistura(1.15, -.35 + freia * -.9, freia) - arfa * 0, v2 = mistura(1.55, .55, freia);
    por('cx' + L, null, hx, hy, hz, mistura(c1, -v1 + arfa * .5, voa) + cai * 1.0, 0, l * mistura(Math.atan2(Math.abs(px) - Math.abs(hx), hy) * .9, .08, voa) + cai * .6); por('ta' + L, 'cx' + L, 0, -1.35, 0, mistura(c2 - c1, v1 - v2, voa), 0, 0); por('pe' + L, 'ta' + L, 0, -1.45, 0, mistura(-c2, mistura(-1.1, .75, freia), voa), l * -.12, 0);
  }
  // Cauda: três correntes de lâminas que atrasam em relação ao corpo; pousada, desce até o chão e arrasta. Cada gomo guarda o ângulo que quer no mundo.
  for (let i = 0; i < 3; i++) {
    const lado = i - 1, tam = lado ? 1.12 : 1.3, raiz = vA.set(0, .06, 1.15).applyMatrix4(M.corpo).y, cai_ = Math.asin(trava((raiz - .14) / (3.4 * tam), 0, .9)); let P = 'corpo', ant = arfa; for (let k = 0; k < 4; k++) { const onda = Math.sin(t * 1.9 + s - k * .8 + i * .7) * (.04 + k * .03), quer = mistura(mistura(cai_ * [1, .8, .5, .03][k], [-.5, -.22, .05, .2][k], q.rabo), arfa * (.75 - k * .2) + Math.sin(f - 1.2 - k * .7) * .1 * bate + q.abre * .25, voa) * (1 - cai) + onda * mistura(k > 1 ? .15 : .4, 1, voa) * (1 - cai);
      por(k < 3 ? 'ra' + i + k : 'ol' + i, P, k ? 0 : lado * .24, k ? 0 : .06, k ? 1.55 : 1.15, quer - ant, (k ? lado * mistura(-.03, .05, voa) : lado * .32) + onda * .8 - q.rola * .12 * voa, 0, k ? .97 : tam); ant = quer; P = k < 3 ? 'ra' + i + k : P; }
  }
  // Fios e olhos de brasa andam colados na peça deles.
  por('bOlhos', 'cabeca', 0, 0, 0, 0, 0, 0); for (const j in FX_JUNTAS) if (FX_COLADA.test(j)) (M[j] ||= new THREE.Matrix4()).copy(M[j.slice(1)]);
  for (const j in FX_JUNTAS) M[j].premultiply(FX_mTam);
}
ESCULPIDOS.fenix = { malhas: FX_MALHAS, pose: FX_poseAve, ritmo: () => 1, max: 2, juntas: FX_JUNTAS };
MOB.fenix = { n: 'Fênix de Obsidiana', mau: true, chefe: true, vida: 300, l: 1.5, h: 4.6, vel: 0, dano: 5, xp: 140, voz: [140, 60], pecas: [[0, 0, 0, 1, 1, 1, FX_BRASA.cor]], cai: [['pluma_fenix', 1, 1], ['essencia', 4, 6], ['prisma', 2, 3], ['diamante', 1, 2]] };
BICHOS.fenix = ['Dorme num ovo de pedra no meio do magma. Mergulha pela linha de brasa que risca no chão, e só no pouso as placas se abrem. Quando cai, ainda não acabou.', 'Em vulcões com três garras de basalto na borda e uma coluna de brasa subindo da cratera'];

/* ---------- peças soltas: o ovo, as lascas e a cinza ---------- */
ESCULPIDOS.fx_solto = { malhas: () => ({
  petala: FX_lam([0, 0, 0], [0, 1, 0], [0, 0, 1], 1.75, .98, { e: .26, arco: .2, base: .7 }), bOvo: loft('y', [[0, .05, 0, .9, .9], [0, .7, 0, 1.9, 1.9], [0, 1.6, 0, 2.05, 2.05], [0, 2.6, 0, 1.4, 1.4], [0, 3.2, 0, .3, .3]], OITAVO, FX_BRASA),
  lasca: haste([[0, 0, .55, 0, 0], [0, 0, .12, .3, .14], [0, 0, -.2, .24, .12], [0, 0, -.75, 0, 0]], (i, k) => i === 2 ? FX_QUENTE : k % 3 ? FX_OBS_E : FX_OBS_C, LOSANGO, [0, 1, 0]), brasa: haste([[0, -.5, 0, 0, 0], [0, -.1, 0, 1, 1], [0, .5, 0, 0, 0]], FX_FIO, LOSANGO, [0, 0, 1]),
}), pose() {}, ritmo: () => 1, max: 160, juntas: { petala: 'petala', bOvo: 'bOvo', lasca: 'lasca', brasa: 'brasa' } };
