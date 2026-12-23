/* ====================== HOSTIS DE CAVERNA ====================== */
// Lascado e Cascudo, na linguagem da Espreita e do Guardião. Só depende de modelos.js.
const HEX6 = [[-.5, 0], [-.26, .45], [.26, .45], [.5, 0], [.26, -.45], [-.26, -.45]];
const GELO_CR = materia('#67aedb', 'gelo', { luz: .09, varia: .5, topo: .08 }), GELO_ESC = materia('#3a6fae', 'gelo', { luz: .07, varia: .45, topo: .08 }), GELO_PONTA = materia('#9fdcf6', 'gelo', { luz: .14, varia: .3, topo: .06 });

/* ---------- Lascado: um geodo partido que ficou de olho aberto ---------- */
const LASCADO_M = () => {
  // Cristal de seis lados: base escura, corpo claro e ponta acesa.
  const cristal = (l, giro = 0) => haste(l, (i, k) => i === l.length - 2 ? GELO_PONTA : (k + giro) % 3 ? GELO_CR : GELO_ESC, HEX6, [0, 0, 1]);
  // Laje lascada: larga no meio, ponta torta em cima e embaixo.
  const laje = (a, y, w, h, torto) => move3(loft('y', [[torto * -.6, -h * .62, 0, w * .16, .03], [torto * -.3, -h * .36, 0, w * .78, .09], [0, -.02, 0, w, .12], [torto * .5, h * .3, 0, w * .84, .1], [torto, h * .62, 0, w * .14, .03]], CAIXA, (i, k) => k % 2 || i === 3 ? LASCADO : i === 0 ? RACHADO : BASALTO), Math.sin(a) * .245, y, -Math.cos(a) * .245, 0, -a, 0);
  const casca = [...laje(.9, .04, .21, .4, .05), ...laje(1.68, -.03, .25, .5, -.04), ...laje(2.55, .05, .23, .42, .06)];
  return {
    nucleo: [...cristal([[0, .02, .01, .3, .28], [.01, .2, .02, .31, .29], [-.02, .4, .03, .21, .2], [.03, .6, .02, 0, 0]]), ...cristal([[.11, .06, .03, .15, .14], [.2, .24, .05, .17, .16], [.33, .47, .08, 0, 0]], 1), ...cristal([[-.11, .05, .05, .14, .13], [-.19, .18, .08, .16, .15], [-.28, .36, .12, 0, 0]], 2), ...cristal([[.02, .04, .14, .14, .13], [.04, .2, .22, .15, .14], [.05, .4, .32, 0, 0]], 1),
      ...cristal([[0, .02, 0, .32, .3], [.01, -.2, .01, .33, .31], [-.02, -.38, .02, .21, .2], [.02, -.62, 0, 0, 0]], 1), ...cristal([[.1, -.06, .02, .12, .12], [.17, -.2, .03, .13, .12], [.23, -.4, .03, 0, 0]]), ...cristal([[-.1, -.04, .06, .12, .12], [-.16, -.16, .09, .12, .12], [-.21, -.31, .12, 0, 0]], 2),
      // Órbita escura e máscara de osso: inteira à direita, partida à esquerda.
      ...haste([[0, .23, -.17, 0, 0], [0, .03, -.225, .23, .1], [0, -.19, -.17, 0, 0]], OCO),
      ...haste([[.045, .29, -.17, .1, .05], [.125, .15, -.265, .13, .075], [.135, -.03, -.275, .12, .075], [.05, -.27, -.18, 0, 0]], (i, k) => k < 2 ? OSSO : OSSO_VELHO), ...haste([[-.05, .27, -.17, .1, .05], [-.125, .15, -.255, .12, .07], [-.125, .04, -.27, 0, 0]], OSSO_VELHO), ...haste([[-.15, -.05, -.24, 0, 0], [-.11, -.13, -.245, .09, .05], [-.05, -.24, -.19, 0, 0]], OSSO)],
    olho: haste([[0, .125, 0, 0, 0], [0, 0, -.022, .105, .07], [0, -.125, 0, 0, 0]], BRASA),
    cascaD: casca, cascaE: espelha(casca),
    lasca: haste([[0, 0, .17, 0, 0], [0, 0, .05, .1, .06], [0, 0, -.05, .115, .065], [0, 0, -.3, 0, 0]], (i, k) => i === 2 ? GELO_PONTA : k % 2 ? GELO_CR : GELO_ESC, LOSANGO, [0, 1, 0]),
  };
};
// Suaviza um valor da pose sem mexer no estado da criatura.
const seguir = (e, n, alvo, vel, dt) => e[n] = (e[n] || 0) + (alvo - (e[n] || 0)) * (1 - Math.exp(-dt * vel));
function poseLascado(e, m, t, por) {
  const dt = trava(t - (e.t0 ?? t), 0, .1), s = e.s, yaw = m.yaw || 0, [vx, , vz] = m.v || [0, 0, 0], esp = Number.isFinite(m.espera) ? m.espera : 0; e.t0 = t;
  const frente = seguir(e, 'vf', -(vx * Math.sin(yaw) + vz * Math.cos(yaw)), 5, dt), lado = seguir(e, 'vl', vx * Math.cos(yaw) - vz * Math.sin(yaw), 5, dt);
  // O jogo conta o tempo até o próximo tiro em espera: as lascas se alinham no fim dela e dão um coice no disparo.
  const arma = seguir(e, 'arma', esp > 0 ? suave(.85, .15, esp) : 0, 14, dt), coice = esp > 0 ? suave(1.85, 2.3, esp) : 0, bob = Math.sin(t * 2 + s) * .06, dor = e.dor;
  por('nucleo', null, 0, .75 + bob, coice * .14, trava(frente * -.11, -.35, .35) + coice * .3 - arma * .1 + dor * .3, Math.sin(t * .7 + s) * .14 * (1 - arma), trava(lado * -.1, -.3, .3) + Math.sin(t * 1.1 + s) * .05);
  const abre = arma * .07 + dor * .06 + Math.sin(t * 1.4 + s) * .008; for (const [l, L] of [[1, 'D'], [-1, 'E']]) por('casca' + L, 'nucleo', l * abre, 0, abre * .5, 0, l * -abre * 2.5, l * abre);
  const pisca = (t * .23 + s * .37) % 1 < .03 ? .15 : 1; por('olho', 'nucleo', 0, .03, -.262, 0, 0, 0, [1 + arma * .4, pisca * (1 + arma * .3), 1]);
  e.giro = (e.giro || 0) + dt * arma * 5; // armadas, elas giram mais depressa
  for (let i = 0; i < 6; i++) {
    const a = t * 1.3 + e.giro + i * VOLTA / 6 + s, r = .5 + Math.sin(t * 2 + i) * .025 + dor * .22 + coice * .16, some = i || esp <= 0 ? 1 : suave(2.3, 1.45, esp); // a que foi atirada cresce de novo
    let x = mistura(Math.cos(a) * r, Math.cos(a) * .25, arma), z = mistura(Math.sin(a) * r, -.44, arma); const perto = Math.max(1, .43 / (Math.hypot(x, z) || 1)); x *= perto; z *= perto; // contorna o corpo em vez de atravessar
    por('l' + i, null, x, .75 + bob + mistura((i % 2 ? .14 : -.14) + Math.sin(t * 1.7 + i * 2) * .06, .02 + Math.sin(a) * .25, arma), z, mistura(-1.35, 0, arma), voltas(-a - Math.PI / 2) * (1 - arma), 0, Math.max(.001, some));
  }
}

/* ---------- Cascudo: caldeira de pedra sobre seis patas ---------- */
const PEDRA_M = materia('#6d7390', 'rocha', { varia: .24 }), PEDRA_Q = materia('#a3aac4', 'rocha', { varia: .2 }), PEDRA_E = materia('#474b63', 'rocha', { varia: .2 }), CARNE_P = materia('#2b2636', 'basalto', { varia: .15 }), VEIO = materia('#ff6f1c', null, { luz: .95, varia: .35, topo: 0 }), MUSGO_P = materia('#58a884', 'relva_topo', { varia: .14 }), MUSGO_C = materia('#8fd9b4', 'relva_topo', { varia: .1 });
// Casco visto de frente: laterais retas, ombros em quina e topo achatado.
const CASCO_P = [[-.44, -.5], [-.5, -.2], [-.42, .2], [-.2, .46], [.2, .46], [.42, .2], [.5, -.2], [.44, -.5]];
const CASCUDO = () => {
  // Uma placa: quina clara na borda de trás, que passa por cima da seguinte.
  const placa_ = l => loft('z', l, CASCO_P, (i, k) => k === 7 ? PEDRA_E : i >= l.length - 2 || k === 3 && i === 1 ? PEDRA_Q : k === 0 || k === 6 ? PEDRA_E : PEDRA_M);
  const calombo = (x, y, z, w, h, d, r = 0) => move3(bloco(0, 0, 0, w, h, d, PEDRA_M, PEDRA_Q, { b: .035, topo: .62 }), x, y, z, 0, 0, r), veio = l => haste(l.map(([x, y, z, w]) => [x, y, z, w, .03]), VEIO, LOSANGO, [0, 1, 0]);
  const chifre = haste([[.15, .04, -.1, .17, .15], [.36, .03, -.17, .17, .16], [.44, .1, -.36, .13, .13], [.36, .22, -.52, 0, 0]], (i, k) => k < 2 ? OSSO : OSSO_VELHO, OITAVO, [0, 1, 0]);
  return {
    // Corpo escuro; as faixas de brasa ficam nos vãos entre as placas.
    miolo: [...loft('z', [[0, -.02, -.66, .6, .36], [0, .06, -.5, 1.02, .56], [0, .1, -.22, 1.24, .62], [0, .1, -.12, 1.24, .62], [0, .1, .26, 1.28, .63], [0, .1, .36, 1.26, .62], [0, .02, .7, .8, .46], [0, -.04, .8, .4, .26]], CASCO_P, (i, k) => (i === 2 || i === 4) && k !== 7 ? VEIO : CARNE_P),
      // Brasa correndo por baixo da borda do casco: é ela que o denuncia no escuro.
      ...dois(haste([[.3, -.16, -.76, .0, .0], [.5, -.17, -.66, .09, .07], [.665, -.185, -.36, .1, .075], [.7, -.19, .06, .1, .075], [.655, -.185, .46, .1, .075], [.46, -.17, .74, .08, .06], [.3, -.16, .84, 0, 0]], VEIO, LOSANGO, [0, 1, 0])), ...[-.3, .02, .34].flatMap(z => bloco(0, -.25, z, .62, .1, .2, PEDRA_E, PEDRA_E, { b: .03, fundo: .7 }))],
    frente: [...placa_([[0, .1, -.8, .74, .3], [0, .13, -.7, 1.06, .5], [0, .16, -.42, 1.36, .66], [0, .17, -.24, 1.47, .72], [0, .17, -.18, 1.4, .67]]), ...dois(calombo(.34, .42, -.52, .24, .16, .3, -.42)), ...bloco(0, .46, -.42, .26, .1, .34, PEDRA_M, PEDRA_Q, { b: .03, topo: .6 }), ...veio([[-.12, .505, -.26, 0], [-.23, .475, -.38, .04], [-.19, .455, -.5, .035], [-.27, .38, -.62, 0]])],
    meio: [...placa_([[0, .16, -.17, 1.32, .64], [0, .18, .0, 1.48, .72], [0, .18, .24, 1.55, .75], [0, .18, .3, 1.47, .7]]), ...dois([...calombo(.5, .36, .1, .22, .18, .28, -.75)]), ...veio([[.34, .505, .27, 0], [.27, .54, .16, .04], [.35, .49, .04, .035], [.29, .5, -.08, 0]]),
      // Musgo no lombo: placas baixas e umas poucas folhas.
      ...bloco(-.1, .545, .1, .42, .07, .32, MUSGO_P, MUSGO_C, { b: .03, topo: .8 }), ...bloco(.12, .53, .2, .22, .06, .16, MUSGO_C, MUSGO_P, { b: .025, topo: .8 }), ...[[-.2, .04, -.05, .12], [-.06, .14, .03, .16], [.02, .02, .06, .11]].flatMap(([x, z, q, h]) => ponta([x, .56, z], [x + q, .57 + h, z + .02], .06, .025, MUSGO_C, [0, 0, 1]))],
    tras: [...placa_([[0, .12, .31, 1.34, .62], [0, .12, .46, 1.42, .66], [0, .06, .68, 1.12, .54], [0, .0, .84, .66, .34], [0, -.01, .88, .5, .26]]), ...dois(calombo(.36, .32, .54, .2, .15, .24, -.5)), ...calombo(0, .38, .6, .26, .14, .26), ...veio([[-.12, .44, .42, 0], [-.2, .42, .52, .035], [-.15, .36, .66, .03], [-.2, .26, .78, 0]])],
    cabeca: [...loft('z', [[0, .02, .2, .46, .3], [0, .02, .02, .6, .4], [0, -.02, -.18, .52, .33], [0, -.06, -.3, .3, .19]], CRANIO, (i, k) => k === 0 || k === 5 ? PEDRA_E : CARNE_P),
      // Aríete: testa de osso, chifres para a frente e um central mais alto.
      ...loft('z', [[0, .19, .04, .4, .1], [0, .2, -.1, .5, .16], [0, .13, -.27, .36, .16], [0, .08, -.33, .22, .08]], CAIXA, (i, k) => k % 2 ? OSSO_VELHO : OSSO), ...dois(chifre), ...haste([[0, .2, -.06, .2, .17], [0, .34, -.2, .15, .14], [0, .52, -.27, .09, .09], [0, .68, -.25, 0, 0]], (i, k) => k < 2 ? OSSO : OSSO_VELHO, OITAVO, [0, 0, 1]),
      ...dois(haste([[.315, .0, .0, 0, 0], [.285, -.03, -.14, .12, .06], [.2, -.04, -.255, .09, .05], [.12, -.035, -.3, 0, 0]], VEIO, LOSANGO, [1, .1, -.6]))],
    mandD: haste([[0, .02, .06, .1, .09], [.05, 0, -.06, .1, .09], [.02, .01, -.17, .06, .06], [-.05, .02, -.24, 0, 0]], (i, k) => i > 1 ? OSSO : PEDRA_E, OITAVO, [0, 1, 0]), mandE: null,
    femur: [...loft('y', [[0, .05, 0, .13, .15], [0, -.05, 0, .18, .2], [0, -.28, 0, .17, .18], [0, -.41, 0, .11, .12]], OITAVO, (i, k) => k > 4 ? PEDRA_M : PEDRA_E), ...bloco(0, -.27, -.07, .19, .2, .09, PEDRA_M, PEDRA_Q, { b: .03, topo: .8 })],
    tibia: loft('y', [[0, .06, 0, .13, .13], [0, -.03, 0, .17, .18], [0, -.2, .01, .12, .125], [0, -.32, .015, .085, .09], [0, -.4, .01, .024, .024]], OITAVO, (i, k) => i > 2 ? OSSO : i ? CARNE_P : PEDRA_E),
  };
};
const cascudoCompleto = () => { const c = CASCUDO(); c.mandE = espelha(c.mandD); return c; };
const seisPatas = [-.4, .03, .44].flatMap((z, i) => [1, -1].map(l => [l, i, z, (i + (l > 0 ? 0 : 1)) % 2 * .5])); // tripé: três no chão, três no ar
function poseCascudo(e, m, t, por, M) {
  const dt = trava(t - (e.t0 ?? t), 0, .1), s = e.s, anda = suave(.08, .7, e.v), inv = Number.isFinite(m.investe) ? m.investe : 0, ph = e.fase, onda = Math.sin(VOLTA * ph * 2), folego = Math.sin(t * 1.4 + s), b = e.bote, dor = e.dor; e.t0 = t;
  // investe > 0 é a corrida. Abaixo de -2,6 ela sai assim que ele chegar perto; o contador só anda quando ele caça. Nesse tempo ele abre as placas e baixa o aríete.
  if (inv !== e.invV) { e.invV = inv; e.invT = t; } const caca = t - (e.invT ?? -9) < .25;
  const corre = seguir(e, 'corre', inv > 0 ? 1 : 0, 10, dt), arma = seguir(e, 'arma', caca && inv < -1.9 ? suave(-1.9, -2.5, inv) : 0, 9, dt), cava = arma * Math.sin(t * 16) * .02;
  por('miolo', null, cava, .625 + folego * .008 - arma * .05 - corre * .03 + anda * Math.abs(onda) * .018 + b * .05, corre * -.05 + arma * .06, corre * -.07 + arma * .05 + b * .16 + dor * .06, anda * Math.sin(VOLTA * ph) * .03, anda * Math.sin(VOLTA * ph) * .02);
  // Cada placa gira na própria dobradiça. Aberta mostra a brasa; na corrida elas se fecham.
  const abre = folego * .018 + .06 + arma * .11 - corre * .045 + dor * .08, dobra = (n, py, pz, rx, dz) => { const c = Math.cos(rx), q = Math.sin(rx); por(n, 'miolo', 0, py - py * c + pz * q, pz - py * q - pz * c + dz, rx, 0, 0); };
  dobra('frente', -.1, -.7, abre * 1.1, -abre * .25); dobra('meio', -.1, .3, abre * -.6, abre * .1); dobra('tras', -.1, .75, -abre * 1.1, abre * .35);
  const olha = (1 - anda) * (1 - arma) * Math.sin(t * .5 + s) * .16; por('cabeca', 'miolo', 0, -.17 - arma * .05, -.68 - corre * .05 - b * .1, -arma * .34 - corre * .22 + b * .55 + folego * .02 + dor * .25, olha, olha * -.2);
  const morde = Math.max(0, Math.sin(t * 2.3 + s) - .75) * .6 + arma * (.3 + Math.sin(t * 18) * .12) + b * .5; for (const [l, L] of [[1, 'D'], [-1, 'E']]) por('mand' + L, 'cabeca', l * .13, -.12, -.2, 0, l * -morde, 0);
  const apoio = mistura(.56, .5, corre); for (const [l, i, z0, f] of seisPatas) {
    const q = passo(ph + f, apoio, e.passada * apoio), n = i + (l > 0 ? 'D' : 'E'), H = vA.set(l * .4, -.27, z0).applyMatrix4(M.miolo), hx = H.x, hy = H.y, hz = H.z, risca = i === 0 && l > 0 && inv > -2.7 ? arma * Math.max(0, Math.sin(t * 9)) : 0; // a pata da frente risca o chão antes de investir
    const x = l * (.88 + arma * .03), y = q.y * mistura(.1, .075, corre) * anda + risca * .07, z = z0 * 1.38 + q.z - risca * .12, dx = x - hx, dz = z - hz, [a1, a2] = dobrar(hy, 0, y, -Math.hypot(dx, dz), .4, .4, 1);
    por('r' + n, null, hx, hy, hz, 0, Math.atan2(-dx, -dz), 0); por('f' + n, 'r' + n, 0, 0, 0, a1, 0, 0); por('t' + n, 'f' + n, 0, -.4, 0, a2 - a1, 0, 0);
  }
}
Object.assign(ESCULPIDOS, {
  lascado: { malhas: LASCADO_M, pose: poseLascado, ritmo: () => 1, juntas: { nucleo: 'nucleo', olho: 'olho', cascaD: 'cascaD', cascaE: 'cascaE', ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['l' + i, 'lasca'])) } },
  cascudo: { malhas: cascudoCompleto, pose: poseCascudo, ritmo: v => 1.5 + v * .75, juntas: { miolo: 'miolo', frente: 'frente', meio: 'meio', tras: 'tras', cabeca: 'cabeca', mandD: 'mandD', mandE: 'mandE', ...Object.fromEntries(seisPatas.flatMap(([l, i]) => { const n = i + (l > 0 ? 'D' : 'E'); return [['f' + n, 'femur'], ['t' + n, 'tibia']]; })) } },
});
