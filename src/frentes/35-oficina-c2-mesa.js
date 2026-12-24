/* ====================== OFICINA: MONTAGEM ====================== */
// O que é do mundo fica em OF.o.modulos[k]: tipo, passo, o que já foi pago em cada encaixe. O que é só da cena (garra no ar, brilho) fica em OF_vis e se perde ao sair: a peça ainda não saiu da mochila.
const OF_cenas = new Map(), OF_vis = k => { let v = OF_cenas.get(k); if (!v) OF_cenas.set(k, v = { of: undefined, sujo: true, T: null, passo: 0, giro: 0, abre: 1, nasce: 9, cx: 0, bal: 0 }); return v; };
const OF_novaMesa = () => ({ t: null, passo: 0, pago: [[], [], [], []], auto: false, acertos: 0, pronto: false, robo: null }); // robo: o que veio da mochila para ganhar uma especialização
const OF_carregada = e => [[-2, -2], [2, -2], [-2, 2], [2, 2]].every(([a, c]) => RO_chunk(e[0] + a, e[2] + c)); // fora disso tudo parece rocha: a oficina não se desmonta por estar longe
const OF_custo = m => OF_MONTA[m.t][OF_PASSOS[m.passo]].usa;
// Baú da oficina. No baú grande, vale a metade que guarda os itens.
function OF_bauDe(k) { const v = OF_vis(k), b = v.of?.bau; if (!b) return null; const e = deChave(k), p = b.map((q, i) => q + e[i]), g = blocos[J.m.get(...p)].bauG; if (g?.cabeca) { p[0] -= CAMA[g.d][0]; p[2] -= CAMA[g.d][1]; } return J.cont.get(p.join())?.slots || null; }
const OF_pecas = k => { const b = OF_bauDe(k), l = OF_listas(); return b && !l.includes(b) ? [l[0], b, ...l.slice(1)] : l; }; // mochila, baú da oficina, outros por perto
const OF_temPecas = (k, usa) => J.criativo || Object.entries(usa).every(([q, n]) => OF_conta(OF_pecas(k), q) >= n);
const OF_robo = m => ({ ...novo('robo_' + m.t), c: m.acertos * 8, dorme: 1 }); // sai dormindo: acorda na estação de energia
// Tudo que está na mesa, peça por peça ou o robô já pronto.
function OF_naMesa(m) { return m.robo ? [m.robo] : m.pronto ? [OF_robo(m)] : m.pago.flat(); }
function OF_esvazia(k, p) { const m = OF_mod(k), l = OF_naMesa(m); Object.assign(m, OF_novaMesa()); Object.assign(OF_vis(k), { T: null }); OF_devolve(l, p); J.mudou = true; return l.length; }
function OF_escolhe(k, t) { const m = OF_mod(k); if (m.t || !OF_MONTA[t] || !OF_sabe(t) || !OF_vis(k).of?.pronta) return false; Object.assign(m, OF_novaMesa(), { t }); J.mudou = true; return true; }
// Põe a garra para trabalhar. Nada sai da mochila aqui.
function OF_encaixa(k, auto) { const m = OF_mod(k), v = OF_vis(k); if (!m.t || m.pronto || v.T !== null || !v.of?.pronta || !OF_temPecas(k, OF_custo(m))) return false; m.auto = !!auto; Object.assign(v, { T: 0, passo: m.passo, feito: false, toque: 0 }); efeito('molinete'); return true; }
function OF_brilha(k, y, n, cor) { const e = deChave(k); for (let i = 0; i < n; i++) { const a = Math.random() * VOLTA; part(e[0] + .5 + Math.cos(a) * .25, e[1] + y, e[2] + .5 + Math.sin(a) * .25, cor || pega([[2.6, 1.6, .3], [2.4, .9, .15], [2.8, 2.4, 1.4]]), { v: [Math.cos(a) * sorte(.6, 2.2), sorte(.4, 2.4), Math.sin(a) * sorte(.6, 2.2)], vida: sorte(.35, .8), tam: .05, g: 9, brilho: 1.6 }); } }
// O instante do encaixe: confere outra vez, e só então o material sai.
function OF_fixa(k) {
  if (OF_vis(k).passo === 4) return OF_fixaEsp(k); const m = OF_mod(k), v = OF_vis(k), usa = OF_custo(m), e = deChave(k); if (!OF_temPecas(k, usa)) { m.auto = false; efeito('errou'); return recado(`O material do encaixe não está mais com você. Nada foi gasto`); }
  m.pago[m.passo] = J.criativo ? [] : Object.entries(usa).flatMap(([q, n]) => OF_retira(OF_pecas(k), q, n)); m.passo++; J.mudou = true; OF_brilha(k, .334 + v.topo * .8, 26); RO_som(e, g => { efeito('martelo', g); if (m.passo === 3) efeito('recarga', g); });
  if (m.passo < 4) return; m.pronto = true; if (!OF.o.montou.includes(m.t)) OF.o.montou.push(m.t); OF_brilha(k, .9, 30, [.4, 2, 1.7]); efeito('missao'); recado(`${OF_nome(m.t)} montado e dormindo. Pegue-o e leve a uma estação de robô com energia`);
}
function OF_pegaRobo(k) { const m = OF_mod(k); if (!m.pronto) return; const t = m.t; OF_esvazia(k, J.j.p); efeito('pegar'); recado(`${OF_nome(t)} na mochila. Use-o numa estação de robô com energia`); }
// Botão direito na mesa: pega o robô pronto, tenta o toque no momento do encaixe, ou abre a tela.
function OF_mexe(k) {
  const m = OF_mod(k), v = OF_vis(k); if (m.pronto && v.T === null && !m.robo) return OF_pegaRobo(k); /* com a garra ainda em cena, o clique é do momento certo */ if (v.T === null) { v.sujo = true; OF_reavalia(k); return abrirTela('montagem', k); }
  if (v.toque || v.T < OF_T.leva) return; if (OF_certo(v.T)) { v.toque = 1; m.acertos++; J.mudou = true; efeito('xp'); OF_brilha(k, .5, 14, [.5, 2.2, 1.6]); recado('No momento certo: ele acorda com um pouco mais de bateria'); } else v.toque = -1;
}
/* ---------- especializar: um robô da mochila volta à mesa, e a garra troca a peça ---------- */
// O próprio item fica em m.robo, com nome, carga e tudo. O passo 4 é o quinto encaixe.
function OF_poeRobo(k, i) { const m = OF_mod(k), v = OF_vis(k), s = J.j.inv[i], t = itens[s?.k]?.robo; if (!t || m.t || v.T !== null || !v.of?.pronta) return false; J.j.inv[i] = null; Object.assign(m, OF_novaMesa(), { t, passo: 4, pronto: true, robo: s }); J.mudou = true; return true; }
function OF_especializa(k, q) { const m = OF_mod(k), v = OF_vis(k), E = OF_ESP[m.t]?.[q]; if (!E || !m.robo || m.robo.esp === q || v.T !== null || !v.of?.pronta || !OF_temPecas(k, E.usa)) return false; Object.assign(v, { T: 0, passo: 4, esp: q, feito: false, toque: -1, giro: voltas(v.giro) }); /* a mesa volta à posição, e a garra acerta o lugar */ efeito('molinete'); return true; }
// Sai a peça que estava, com o material dela de volta.
function OF_tiraEsp(k) { const m = OF_mod(k), E = OF_ESP[m.t]?.[m.robo?.esp]; if (!m.robo) return; const { esp, ...s } = m.robo; m.robo = s; J.mudou = true; if (E && !J.criativo) OF_devolve(Object.entries(E.usa).map(([q, n]) => novo(q, n))); }
function OF_fixaEsp(k) {
  const m = OF_mod(k), v = OF_vis(k), E = OF_ESP[m.t][v.esp]; if (!OF_temPecas(k, E.usa)) { efeito('errou'); return recado('O material da peça não está mais com você. Nada foi gasto'); }
  if (!J.criativo) OF_paga(OF_pecas(k), E.usa); OF_tiraEsp(k); m.robo.esp = v.esp; J.mudou = true; OF_brilha(k, .334 + v.topo * .8, 30, [.4, 2, 1.7]); RO_som(deChave(k), g => efeito('martelo', g)); efeito('missao'); recado(`${OF_nome(m.t)} agora é ${E.n}. Pegue-o na mesa`);
}
// Reconhece a oficina de novo. Só com os quatro cantos carregados.
function OF_reavalia(k) {
  const e = deChave(k), v = OF_vis(k), m = OF_mod(k); if (!v.sujo || !OF_carregada(e)) return; v.sujo = false; const antes = v.of; v.of = OF_oficina((x, y, z) => blocos[J.m.get(e[0] + x, e[1] + y, e[2] + z)].k); if (antes === undefined && v.of.pronta) return;
  if (v.of.pronta && !antes?.pronta) { v.nasce = 0; efeito('bancada'); recado('Oficina pronta. Use a mesa para montar'); } if (!v.of.pronta && antes?.pronta && m.t) { const n = OF_esvazia(k, [e[0] + .5, e[1] + .8, e[2] + .5]); recado(`A oficina perdeu uma peça e parou${n ? '. O que estava na mesa caiu ao lado' : ''}`); }
}
function OF_mesaTique(k, dt) {
  const e = deChave(k), m = OF_mod(k), v = OF_vis(k); if (!OF_carregada(e)) return; OF_reavalia(k); v.nasce += dt; if (v.T === null) return;
  const perto = Math.hypot(J.j.p[0] - e[0] - .5, J.j.p[1] - e[1], J.j.p[2] - e[2] - .5) < 12; let T = v.T + dt; if (!v.feito && T >= OF_T.encaixa) { if (!perto) T = OF_T.encaixa - .01; else { v.feito = true; OF_fixa(k); if (OF_vis(k).T === null) return; } } // longe, a garra espera você voltar
  if (v.T < OF_T.leva && T >= OF_T.leva) RO_som(e, g => efeito('estica', g)); if (v.T < OF_T.desce && T >= OF_T.desce) RO_som(e, g => efeito('pegar', g)); v.T = T; if (T < OF_T.fim) return; v.T = null;
  if (m.auto && !m.pronto && !OF_encaixa(k, true)) { m.auto = false; recado(`Montagem parada: falta ${Object.entries(OF_custo(m)).filter(([q, n]) => OF_conta(OF_pecas(k), q) < n).map(([q]) => itens[q].n).join(' e ')}`); }
}

/* ---------- desenho ---------- */
const OF_mM = Array.from({ length: 7 }, () => new THREE.Matrix4()); // mesa, robô, peça no ar, e três de uso rápido
// Barra fina entre dois pontos do mundo, para eslingas e contornos.
function OF_barra(a, b, esp, cor, brilho) { const d = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-3) return; mC.compose(v3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), qA.setFromUnitVectors(v3(1, 0, 0), d.multiplyScalar(1 / L)), vB.set(L, esp, esp)); R.peca(mC, cor, OF_LUZ, { redondo: .2, brilho }); }
// Caixa que envolve as juntas de um encaixe, na pose da mesa: [cx, topo, cz]. Contada uma vez por tipo.
const OF_caixas = {}; function OF_caixa(G, t, passo) {
  if (passo > 3) { const [j, x, y, z, , alto = .16] = OF_LUGAR[t], p = v3(x, y, z).applyMatrix4(G.M[j]); return [p.x, p.y + alto, p.z]; } const q = t + passo; if (OF_caixas[q]) return OF_caixas[q]; const P = OF_MONTA[t], js = P[OF_PASSOS[passo]].juntas.filter(j => !P.baixo?.includes(j)); if (!js.length) { const [j, x, y, z] = P.pilha, p = v3(x, y, z).applyMatrix4(G.M[j]); return OF_caixas[q] = [p.x, p.y + .12, p.z]; }
  let a = [9, -9, 9, -9], topo = -9; for (const j of js) for (const f of G.partes[G.juntas[j]].tris) for (const p of f.v) { vA.set(...p).applyMatrix4(G.M[j]); a = [Math.min(a[0], vA.x), Math.max(a[1], vA.x), Math.min(a[2], vA.z), Math.max(a[3], vA.z)]; topo = Math.max(topo, vA.y); } return OF_caixas[q] = [(a[0] + a[1]) / 2, topo, (a[2] + a[3]) / 2];
}
function OF_desenhaMesa(k, m, t, dt) {
  const e = deChave(k), v = OF_vis(k), d = v.of?.d ?? 0, yaw = v.of ? -d * Math.PI / 2 : m.yaw, luz = luzEm([e[0] + .5, e[1] + .8, e[2] + .5]), base = monta(OF_mM[0], e[0] + .5, e[1], e[2] + .5, 0, yaw, 0, 1, 1, 1), F = prepararModelo(ESCULPIDOS.of_mesa), pronta = !!v.of?.pronta;
  v.giro = m.pronto && !(v.passo === 4 && v.T !== null) ? v.giro + dt * .55 : v.giro * Math.exp(-dt * 4); v.abre += ((m.pronto || !m.passo ? 1 : 0) - v.abre) * (1 - Math.exp(-dt * 6)); OF_poseMesa(F.por, v.giro, v.abre); desenharJuntas(F, base, luz);
  if (!pronta) { if (v.of) OF_contorno(e, v.of, t); return; }
  const anda = v.T !== null, G = m.t && prepararModelo(ESCULPIDOS['robo_' + m.t]), P = m.t && OF_MONTA[m.t]; let caixa = [0, .5, 0], q = null;
  if (m.t) { q = OF_boneco(m.t, m.passo > 2 ? 'desligado' : 'sem_bateria', 'mesa'); if (!q.assentou) { q.assentou = true; for (let i = 60; i; i--) G.pose(estadoVisual(q, .1, G.ritmo), q, t - i * .1, G.por, G.M); } /* a pose leva um instante para assentar, e a altura da garra sai dela */ q._pose = G.pose(estadoVisual(q, dt, G.ritmo), q, t, G.por, G.M) || {}; caixa = OF_caixa(G, m.t, anda ? v.passo : Math.min(m.passo, 3)); v.topo = caixa[1]; }
  // Garra. O percurso é o de OF_curso; parada, ela descansa num canto e, quando a oficina acende, a ponte corre a travessa uma vez.
  const bau = OF_gira(v.of.bau, (4 - d) % 4), baixa = (anda ? v.passo : m.passo) === 0 ? P?.afunda || 0 : 0, /* o chassi pousa mais baixo quando ainda não tem pernas */ c = anda ? OF_curso(v.T, [bau[0], bau[2]], 1.24, .334 - baixa + caixa[1] + .3, [-caixa[0], -caixa[2]]) : { x: OF_DESCANSO[0] + (v.nasce < 4 ? Math.sin(v.nasce / 4 * Math.PI) * 2.1 : 0), z: OF_DESCANSO[1], y: OF_ALTO, aberta: .55, leva: false };
  const vx = dt > 0 ? (c.x - v.cx) / dt : 0; v.cx = c.x; v.bal += (trava(vx * -.05, -.12, .12) - v.bal) * (1 - Math.exp(-dt * 5)); const H = prepararModelo(ESCULPIDOS.of_ponte); OF_posePonte(H.por, c, v.bal + Math.sin(t * 2.1) * .006); desenharJuntas(H, base, luz);
  OF_ponto(H.M.carrinho === undefined ? base : OF_mM[4].multiplyMatrices(base, H.M.carrinho), .11, 2.895, .02, .045, .045, .045, anda ? [2.2, 1.1, .2] : [.3, 1.4, 1.1], anda ? 1 + Math.sin(t * 9) * .6 : .7, .9);
  if (!m.t) return; const sem = (P.afunda || 0) * (m.passo > 1 ? 0 : anda && v.passo === 1 ? 1 - OF_liso(OF_T.encaixa - .7, OF_T.encaixa, v.T) : 1), rb = OF_mM[1].makeRotationY(Math.PI + v.giro).setPosition(0, .334 - sem, 0).premultiply(base), tem = new Set(OF_PASSOS.slice(0, m.passo).flatMap(p => P[p].juntas)), fora = { ...q._pose }; for (const j in G.juntas) if (!tem.has(j)) fora[j] = true; desenharJuntas(G, rb, luz, null, fora);
  const sobe = OF_liso(OF_T.leva - .3, OF_T.encaixa, v.T ?? 0), [pj, px, py, pz] = P.pilha, B_ = prepararModelo(ESCULPIDOS.of_bateria), pilha = (mb, y) => { OF_mM[5].makeTranslation(px, py + y, pz).premultiply(G.M[pj]).premultiply(mb); porParte(B_.partes.pilha, OF_mM[5], luz); };
  if (m.robo?.esp && !(v.passo === 4 && anda && v.T > OF_T.leva && !v.feito)) OF_desenhaEsp({ t: m.t, esp: m.robo.esp }, G, rb, luz); // a antiga sai quando a nova chega
  if (m.passo === 3) pilha(rb, anda && v.passo === 3 ? -.17 * sobe : 0);
  if (anda && c.leva && !v.feito) { // a peça no ar: as próprias juntas do robô, deslocadas pelo que falta para a garra chegar ao encaixe
    const no = OF_mM[2].makeTranslation(c.x + caixa[0], c.y - (.334 + caixa[1] + .3), c.z + caixa[2]).multiply(OF_mM[3].makeRotationY(Math.PI + v.giro).setPosition(0, .334, 0)).premultiply(base), js = v.passo > 3 ? [] : P[OF_PASSOS[v.passo]].juntas, cima = js.filter(j => !P.baixo?.includes(j)), mostra = l => { const f = { ...q._pose }; for (const j in G.juntas) if (!l.includes(j)) f[j] = true; return f; };
    if (cima.length) { desenharJuntas(G, no, luz, null, mostra(cima)); const g = v3(c.x, c.y - .2, c.z).applyMatrix4(base); for (const j of cima) { const p = v3().setFromMatrixPosition(G.M[j]); if (Math.hypot(p.x - caixa[0], p.z - caixa[2]) < .2) continue; p.applyMatrix4(no); OF_barra([g.x, g.y, g.z], [p.x, p.y + .05, p.z], .014, [.62, .66, .74], 0); } } else if (v.passo > 3) OF_desenhaEsp({ t: m.t, esp: v.esp }, G, no, luz); else pilha(no, 0);
    const b = P.baixo?.filter(j => js.includes(j)); if (b?.length && v.T > OF_T.sobe) { OF_mM[6].makeTranslation(0, -.42 * (1 - sobe), 0).multiply(rb); OF_mM[6].copy(rb).setPosition(rb.elements[12], rb.elements[13] - .42 * (1 - sobe), rb.elements[14]); desenharJuntas(G, OF_mM[6], luz, null, mostra(b)); }
  }
  if (m.passo > 2) { const cor = RO_corDe({ t: m.t, est: m.pronto ? 'carregando' : 'sem_energia' }), pulsa = m.pronto ? .35 + Math.sin(t * 1.6) * .25 : .4; for (const [j, x, y, z, s] of RO_LUZES[m.t]) if (tem.has(j)) OF_ponto(OF_mM[4].multiplyMatrices(rb, G.M[j]), x, y, z, s, s, s, cor, pulsa, .9); } if (m.t === 'explorador' && m.pronto) porParte(G.partes.lente, OF_mM[4].multiplyMatrices(rb, G.M.lente), luz, LISA, [.2, .2, .22, .05]); if (m.pronto) RO_rosto(q, OF_mM[4].multiplyMatrices(rb, G.M.visor), luz, t);
  // Anel do momento certo: fecha até a borda do disco no instante do encaixe.
  if (anda && !v.feito && !v.toque && v.T > OF_T.leva) { const k_ = (OF_T.encaixa - v.T) / (OF_T.encaixa - OF_T.leva), certo = OF_certo(v.T), R_ = .36 + k_ * .62; for (let i = 0; i < 20; i++) { const a = i / 20 * VOLTA; OF_ponto(base, Math.cos(a) * R_, .345, Math.sin(a) * R_, .05, .016, .05, certo ? [.4, 2, 1.5] : [1.9, 1.05, .25], certo ? 1.8 : .9, .6); } }
}
// Contorno do que falta: quadro no chão para o piso, moldura em pé para as vigas e uma caixa para o baú. Bloco errado no lugar fica coral.
function OF_contorno(e, of, t) {
  if (Math.hypot(J.j.p[0] - e[0] - .5, J.j.p[2] - e[2] - .5) > 10) return; const br = .32 + Math.sin(t * 3) * .12, COR = { piso: [.35, .6, 1.1], viga: [1.2, .62, .14], bau: [.2, 1, .8], tampa: [1.4, .16, .14] };
  for (const [x, y, z, tipo] of [...of.falta, ...of.tampa.map(p => [...p, 'tampa'])]) { const id = J.m.get(e[0] + x, e[1] + y, e[2] + z), errado = tipo !== 'tampa' && SOLIDO[id], cor = errado && tipo !== 'piso' ? COR.tampa : COR[tipo], X = e[0] + x, Y = e[1] + y, Z = e[2] + z, a = .06, b = .94;
    if (tipo === 'piso') { const h = Y + 1.02, l = [[X + a, h, Z + a], [X + b, h, Z + a], [X + b, h, Z + b], [X + a, h, Z + b]]; l.forEach((p, i) => OF_barra(p, l[(i + 1) % 4], .035, cor, br)); continue; }
    const c = [[a, a], [b, a], [b, b], [a, b]]; c.forEach(([u, w], i) => { const [u2, w2] = c[(i + 1) % 4]; OF_barra([X + u, Y + .02, Z + w], [X + u, Y + .98, Z + w], .035, cor, br); if (tipo !== 'viga' || y === 2) OF_barra([X + u, Y + .98, Z + w], [X + u2, Y + .98, Z + w2], .035, cor, br); }); }
}
