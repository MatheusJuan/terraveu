/* ====================== ITENS NA MÃO ====================== */
// Como cada item é segurado, para as duas vistas: jeito da mão, ponto da pegada no espaço do item e, na primeira pessoa,
// posição (fração do lado, altura, distância), giro e tamanho. A frente de um item aponta para a mira ou para dentro da tela, nunca para fora.
// Jeitos: punho (corta para a frente), frente (cabo em pé, item olhando adiante), palma (em cima da mão aberta), alca (pendurado) e bico (alça atrás, bico adiante).
const FUNDO_BLOCO = { fogueira: -.33, bau_grande: -.23, catre: -.22, barco: -.14 };
// Onde um item se apoia na palma: o ponto mais baixo da superfície dele perto do eixo, um tico para dentro para não flutuar.
// Mede a face, não só os vértices: o fundo de um pão ou de uma torta é largo e não tem vértice no meio.
function apoioDe(k) {
  const p = itemDe(baseDe(k)); if (!p) return [0, FUNDO_BLOCO[k] ?? -.4, 0]; const toca = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * .05 + .001, z = j * .05 + .001; let y = 9;
    for (const { v: [a, b, c] } of p.tris) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u >= 0 && w >= 0 && u + w <= 1) y = Math.min(y, u * a[1] + w * b[1] + (1 - u - w) * c[1]); }
    if (y < 9) toca.push([x, y, z]); }
  const v = toca.length ? toca : p.tris.flatMap(t => t.v) /* aro, como a coroa: não há nada no eixo */, y = Math.min(...v.map(q => q[1])), pe = v.filter(q => q[1] < y + .03), m = i => pe.reduce((s, q) => s + q[i], 0) / pe.length;
  return [m(0), y + .02, m(2)];
}
const SEGURA = {
  vara: { j: 'frente', pega: [0, -.37, 0], p: [.52, -.17, -.66], r: [-.62, .3, .16], e: .56, e3: .62 },
  estilingue: { j: 'frente', pega: [0, -.3, 0], p: [.52, -.21, -.62], r: [-.1, .2, .05], e: .5, e3: .56 },
  tesoura: { j: 'frente', pega: [0, -.1, 0], p: [.55, -.23, -.6], r: [-.8, .3, .15], e: .44, e3: .62 },
  multi: { j: 'frente', pega: [0, -.17, .18], p: [.56, -.27, -.66], r: [.05, .2, 0], e: .68, e3: .7 },
  lanterna: { j: 'alca', pega: [0, .465, 0], p: [.66, -.36, -.68], r: [.05, .88, 0], e: .34, e3: .44 },
  regador: { j: 'bico', pega: [-.33, -.06, 0], p: [.44, -.25, -.68], r: [0, 2.35, 0], e: .42, e3: .48 },
  graveto: { j: 'frente', pega: [-.12, -.16, 0], p: [.56, -.24, -.6], r: [-.35, .5, .75], e: .42, e3: .46 },
  peixe_cru: { j: 'palma', pega: [0, -.12, 0], p: [.55, -.23, -.62], r: [.12, -.3, 0], e: .36, e3: .54 },
  peixe_assado: { j: 'palma', pega: [0, -.12, 0], p: [.55, -.23, -.62], r: [.12, -.3, 0], e: .36, e3: .54 },
  letreiro: { j: 'punho', pega: [0, -.32, 0], p: [.56, -.25, -.64], r: [-.05, -.35, 0], e: .34, e3: .4 },
};
const FERRAMENTA_NA_MAO = { j: 'punho', pega: [0, -.25, 0], p: [.58, -.2, -.6], r: [-.42, -.85, .3], e: .66, e3: .7 }, LAMINA_NA_MAO = { ...FERRAMENTA_NA_MAO, pega: [0, -.19, 0], r: [-.42, -.5, .3] }, PICARETA_NA_MAO = { ...FERRAMENTA_NA_MAO, r: [-.42, -1.2, .3] };
const seguradas = new Map(); // calculado uma vez por item
function seguraDe(k) {
  let s = seguradas.get(k); if (s) return s; const it = itens[k], b = baseDe(k);
  if (it.ferr) s = { esp: LAMINA_NA_MAO, pic: PICARETA_NA_MAO }[it.ferr] || FERRAMENTA_NA_MAO; else if (SEGURA[b]) s = SEGURA[b];
  else if (MODELOS[k]) s = { j: 'punho', pega: PEGA[k], p: [.56, -.25, -.62], r: [.02, -.3, 0], e: .36, e3: .4 };
  else { const bloco = it.bloco && !itemDe(b); s = { j: 'palma', pega: apoioDe(k), p: [.55, bloco ? -.24 : -.23, -.62], r: [.12, bloco && k !== 'cerca' && blocos[it.bloco].tipo !== 2 ? .6 : it.veste !== undefined ? -.45 : -.3, 0], e: bloco ? .26 : it.veste !== undefined ? .36 : .34, e3: bloco ? .36 : .5 }; }
  seguradas.set(k, s); return s;
}

/* ---------- braço em primeira pessoa ---------- */
// Regra da 1.40.0: na tela o antebraço nunca muda de ângulo, só se desloca. Quem gira, no golpe, é o punho junto com o cabo.
const BRACO_DIR = [.6, -.62, .5], TAM_MAO = .74, PALMA_ABERTA = [-.062, -.085, 0], mG = M(), mH = M();
// eixo: para onde o polegar aponta ao longo do cabo; sem ele, a palma fica para cima e a mão aberta apoia o que está em ponto.
function bracoNaTela(ponto, eixo, lado, luz) {
  const F = pessoaLocal(), L = lado > 0 ? 'D' : 'E', q = R.cam.quaternion, D = v3(lado * BRACO_DIR[0], BRACO_DIR[1], BRACO_DIR[2]).normalize().applyQuaternion(q); let X, Y, Z;
  if (eixo) { Z = eixo.clone().normalize().negate(); Y = D.clone().addScaledVector(Z, -D.dot(Z)).normalize(); X = Y.clone().cross(Z); }
  else { X = v3(0, -lado, 0).applyQuaternion(q); Y = v3(lado * .42, 0, .9).normalize().applyQuaternion(q); Z = X.clone().cross(Y); }
  const [a, b, c] = eixo ? PALMA : PALMA_ABERTA; mG.makeBasis(X, Y, Z).setPosition(ponto).multiply(mF.makeScale(TAM_MAO, TAM_MAO, TAM_MAO)).multiply(mF.makeTranslation(-a * lado, -b, -c)); porParte(F.partes[(eixo ? 'mao' : 'aberta') + L], mG, luz, NA_MAO);
  // Antebraço e manga saem do pulso sempre na mesma direção, com a tela do traje virada para quem joga.
  const pulso = v3().setFromMatrixPosition(mG), cima = v3(-lado * .35, .7, .3).applyQuaternion(q), f = cima.addScaledVector(D, -cima.dot(D)).normalize().negate(); mG.makeBasis(D.clone().cross(f), D, f).setPosition(pulso).multiply(mF.makeScale(TAM_MAO, TAM_MAO, TAM_MAO));
  // Com peitoral, a manga também mostra a braçadeira e a ombreira.
  const peito = J.j?.veste[1], aco = peito && armaduraDe(peito.k); for (const [junta, y] of [['ante', .195], ['braco', .395]]) { mH.copy(mG).multiply(mF.makeTranslation(0, y, 0)); porParte(F.partes[junta + L], mH, luz, NA_MAO); if (aco) porParte(aco[junta + L], mH, luz, NA_MAO); }
}
function segurar(k, pose, lado, luz) {
  const s = seguraDe(k), e = pose.elements, eixo = i => v3(e[i], e[i + 1], e[i + 2]); let a = null;
  if (s.j === 'alca') { a = eixo(0); if (a.dot(v3(lado * .3, 0, -1).applyQuaternion(R.cam.quaternion)) < 0) a.negate(); } else if (s.j !== 'palma') a = eixo(4);
  bracoNaTela(v3(...s.pega).applyMatrix4(pose), a, lado, luz);
}
const naTela = (x, y, z, rx, ry, rz, e) => { monta(mA, x, y, z, rx, ry, rz, e, e, e); return mA.clone().premultiply(R.cam.matrixWorld); };

function desenharMaos(t, s) {
  const j = J.j, g = J.golpe > 0 ? Math.sin((1 - J.golpe) * Math.PI) : 0, bx = Math.sin(j.anda * 1.5) * .018 * j.ritmo, by = -Math.abs(Math.cos(j.anda * 1.5)) * .022 * j.ritmo, co = J.comendo ? 1 : 0, desce = (1 - J.troca) * .4, luz = luzEm(olho());
  const esq = naEsquerda(), dir = s === esq ? null : s, al = forcaTiro(), mix = (a, b) => a + (b - a) * al;
  // Posição na tela: acompanha a proporção, para o item ficar sempre no canto de baixo.
  const lado = Math.tan(R.cam.fov * Math.PI / 360) * .6 * Math.min(R.cam.aspect, 2.4);
  if (esq) { const { p, r, e } = seguraDe('lanterna'), m = naTela(-lado * p[0] + bx, p[1] + by + Math.sin(t * 2.1) * .006, p[2], r[0], -r[1], r[2], e); pecaItem('lanterna', m, luz, true); segurar('lanterna', m, -1, luz); }
  const soco = !dir && J.atq ? poseAtaque(J.atq, J.atq.p) : { x: -g * .2, y: -g * .02, z: -g * .2 };
  if (!dir) return bracoNaTela(v3().setFromMatrixPosition(naTela(lado * .62 + bx + soco.x, -.31 + by - desce + soco.y, -.62 + soco.z, 0, 0, 0, 1)), v3(-1, 0, 0).applyQuaternion(R.cam.quaternion), 1, luz); // vazia: polegar para dentro, dorso para cima, na linha do antebraço
  const k = dir.k, it = itens[k], { p, r, e } = seguraDe(k);
  if (k === 'multi') return multiNaTela(t, lado, bx, by - desce, co, g, luz);
  if (it.ferr) {
    // O golpe das ferramentas tem pose própria, sem o balanço genérico da mão.
    const atq = J.atq, pose = q => { const o = atq ? poseAtaque(atq, q) : poseGolpe(it.ferr, q); return naTela(lado * p[0] + o.x + bx - co * .22, p[1] + o.y + by - desce, p[2] + o.z, r[0] + o.rx, r[1] + (o.ry || 0), r[2] + o.rz, e); }, q = atq ? atq.p : J.golpe > 0 ? 1 - J.golpe : 0, agora = pose(q);
    const de0 = atq ? atq.antes : .22, ate0 = atq ? atq.fim + .2 : .8; pecaItem(k, agora, luz, true); segurar(k, agora, 1, luz);
    // Rastro: liga as posições anteriores da ponta, afinando.
    if (q > de0 + .06 && q < ate0) { const cor = COR_MAT[it.mat].map(v => Math.min(1, v * .8 + .25)), [p0, p1] = PONTA[it.ferr];
      for (let n = 0; n < 4; n++) { const ponto = p0.map((v, i) => v + (p1[i] - v) * n / 4); let de = v3(...ponto).applyMatrix4(agora);
        for (let i = 1; i <= 9 && q - i * .03 > de0; i++) { const ate = v3(...ponto).applyMatrix4(pose(q - i * .03)), d = ate.clone().sub(de), L = d.length(); if (L > .001) { const x = (.034 - n * .006) * (1 - i / 10); mC.compose(de.clone().addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L * 1.1, x, x)); R.peca(mC, cor, luz, { mao: true, redondo: .6, brilho: (1 - i / 10) * .5 }); } de = ate; } } }
    return;
  }
  let m; const x = bx - g * .16, y = by - desce - g * .06;
  if (k === 'estilingue') { const coice = Math.sin((J.solta || 0) * Math.PI) * .06; m = naTela(mix(lado * p[0], .1) + x, mix(p[1], -.17) + y, mix(p[2], -.64) - coice, mix(r[0], -.08), mix(r[1], -.16), mix(r[2], 0), mix(e, .56)); }
  // Lançar e fisgar: a ponta vai para trás e chicoteia para a frente.
  else if (k === 'vara') { const q = J.golpe > 0 ? 1 - J.golpe : 0, lanca = tresTempos(q, .7, -.5); m = naTela(lado * p[0] + bx, p[1] + by - desce, p[2] - Math.max(0, -lanca) * .1, r[0] + lanca, r[1], r[2], e); }
  // Regar: o bico desce e verte.
  else if (k === 'regador') { const q = J.golpe > 0 ? 1 - J.golpe : 0, verte = tresTempos(q, .1, -.75); m = naTela(lado * p[0] + bx, p[1] + by - desce - verte * .05, p[2] + Math.min(0, verte) * .1, r[0], r[1], r[2] + verte, e); }
  // Comer: vem da mão até a boca, no centro de baixo, com mordidas curtas.
  else { const morde = co * Math.abs(Math.sin(t * 11)); m = naTela(lado * p[0] * (1 - co * .82) + x, p[1] + y - co * .02 + morde * .03, p[2] - g * .16 + co * .12 + morde * .03, r[0] - g * .8 + co * .25, r[1] * (1 - co) + g * .35, r[2], e); }
  pecaItem(k, m, luz, true, k === 'vara' && alvoDaLinha()); segurar(k, m, 1, luz);
}
// A multiferramenta aponta para a frente; ao trabalhar, treme e solta um feixe até o alvo.
function multiNaTela(t, lado, bx, by, co, g, luz) {
  const { p, r, e } = SEGURA.multi, a = J.alvo, feixe = !!J.minera && a && J.modo !== 'esp' && J.modo !== 'las', tr = feixe ? Math.sin(t * 61) * .005 : 0, corte = J.modo === 'esp' ? g : 0;
  if (J.atq && !feixe) { const o = poseAtaque(J.atq, J.atq.p), m = naTela(lado * p[0] + bx - co * .22 + o.x, p[1] + by + o.y, p[2] + o.z, r[0] + o.rx * .7, r[1] + (o.ry || 0), r[2] + o.rz * .7, e); pecaItem('multi', m, luz, true); return segurar('multi', m, 1, luz); }
  const pose = naTela(lado * p[0] + bx - co * .22 + tr - corte * .18, p[1] + by + tr, p[2] - g * .05, r[0] - corte * .7, r[1] + corte * 1.1, r[2] - corte * .5, e); pecaItem('multi', pose, luz, true); segurar('multi', pose, 1, luz);
  if (!feixe) return;
  const de = v3(0, 0, -.46).applyMatrix4(pose), ate = v3(a.x + .5 + a.n[0] * .5, a.y + .5 + a.n[1] * .5, a.z + .5 + a.n[2] * .5), d = ate.sub(de), L = d.length();
  if (L < .05) return; const x = .016 + Math.abs(Math.sin(t * 47)) * .012;
  mC.compose(de.clone().addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L, x, x)); R.peca(mC, corModo(), [15, 15, 15], { mao: true, redondo: .6, brilho: 1.5 });
}
// O fio sai da ponta da vara: pende a prumo com a boia, ou vai até a boia que está na água.
const PONTA_VARA = [0, .69, 0], alvoDaLinha = () => { const p = J.pesca; return p ? v3(p.p[0], p.p[1] + .14, p.p[2]) : null; };
function fioDaVara(base, luz, naMao, alvo) {
  const de = v3(...PONTA_VARA).applyMatrix4(base), e = Math.hypot(base.elements[4], base.elements[5], base.elements[6]), ate = alvo || de.clone().add(v3(0, -.42 * e, 0)), d = ate.clone().sub(de), L = d.length(), o = { mao: naMao && !alvo, redondo: .2, brilho: .15 }, fio = alvo ? .012 : .012 * e; if (L < 1e-4) return;
  mC.compose(de.addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L, fio, fio)); R.peca(mC, C.creme, luz, o);
  if (!alvo) for (const [dy, a, cor] of [[0, .085, C.creme], [-.055, .085, C.coral]]) { monta(mC, ate.x, ate.y + dy * e, ate.z, 0, 0, 0, a * e, a * .8 * e, a * e); R.peca(mC, cor, luz, { ...o, redondo: .7 }); }
}
