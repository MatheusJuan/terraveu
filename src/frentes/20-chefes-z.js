/* ====================== CHEFES: ENCAIXE NO JOGO ====================== */
const CH_LUTA = { sandworm: { pensa: CH_vermePensa, monta: CH_montaVerme, acorda: CH_acordaVerme, toca: CH_vermeToca, desenha: CH_desenhaLuta } };
MOB.sandworm.ia = () => true; MOB.sandworm.aoFerir = (m, d) => { m.ch?.ferir(d, 0); return 0; };
novaFrente({
  nome: 'chefes',
  tick(dt) {
    CH_efeitos(dt); if (!J.j) return; CH.sino.t = Math.max(0, CH.sino.t - dt);
    // Recompensa que ficou por pagar: o golpe final já tinha sido dado quando o jogo foi fechado.
    if (CH.deve && !CH.m) { const { t, p } = CH.deve; CH_paga(t, p, 5); recado(`A recompensa ficou onde ${MOB[t].n} caiu`); }
    if (CH.retoma) { const r = CH.retoma; if (Math.hypot(r.centro[0] - J.j.p[0], r.centro[2] - J.j.p[2]) > CH_ARENA || J.estado === 'morto') CH.retoma = null; else if ((r.espera -= dt) <= 0) { CH.retoma = null; if (CH_LUTA[r.t].acorda(r.centro, r.vida)) recado(`${MOB[r.t].n} ainda está aqui`); } }
    // O motor pode tirar o chefe do mundo (longe demais, noite dormida); e um chefe chamado por ovo entra na luta por aqui.
    if (CH.m && !J.mobs.includes(CH.m)) CH_some(CH.m); let m = CH.m || J.mobs.find(m => CH_LUTA[m.t] && !m.de);
    if (m && !m.ch) { if (J.mobs.some(o => o !== m && o.d.chefe && !o.de)) { CH_some(m); recado('Um chefe de cada vez'); m = null; } else CH_LUTA[m.t].monta(m, [...m.p]); }
    if (m) { CH_LUTA[m.t].pensa(m, dt); if (CH.m) CH_LUTA[m.t].toca(m, dt); } CH_vermeTiros(dt);
    // Combinado com a frente do clima: ela lê J.chefeAreia, de 0 a 1. Sem ela, ninguém lê.
    const quer = m?.t === 'sandworm' && m.ch && m.ch.estado !== 'foge' && m.ch.estado !== 'morre' ? [.15, .3, .6, 1][m.ch.fase] : 0; CH.areia += (quer - CH.areia) * Math.min(1, dt * .8); if (!quer && CH.areia < .01) CH.areia = 0; J.chefeAreia = CH.areia;
  },
  desenhar(t) { if (!J.j) return; const m = CH.m; if (m?.ch) CH_LUTA[m.t].desenha(m, t); CH_desenhaEfeitos(t); },
  usar(a) { if (a?.id !== B.sino_areia) return false; CH_tocaSino(a); return true; },
  aoMudar(x, y, z) { CH.solo.delete(x + ',' + z); },
  // salvar() zera chefeDia com qualquer chefe vivo, para o Guardião poder voltar. Se o vivo é daqui, a data dele vai junto.
  guardar() { const c = CH.m?.ch; return { volta: CH.volta, deve: CH.deve || (c?.fatal ? { t: CH.m.t, p: [c.toca[0], CH_chao(...c.toca), c.toca[1]] } : null), luta: c && !c.fatal && c.estado !== 'foge' ? { t: CH.m.t, vida: CH.m.vida, centro: c.centro } : CH.retoma, chefeDia: CH.m ? J.chefeDia : null }; },
  abrir(d) {
    Object.assign(CH, { m: null, graos: [], poeira: [], montes: [], tiros: [], marcas: [], solo: new Map(), tremor: 0, areia: 0, sino: { n: 0, t: 0 }, volta: { ...d?.volta }, deve: d?.deve || null, retoma: d?.luta ? { ...d.luta, espera: 3 } : null }); J.chefeAreia = 0; if (d?.chefeDia != null) J.chefeDia = d.chefeDia;
  },
});
if (TESTE) queueMicrotask(() => Object.assign(window.T, { CH, CH_LUTA, CH_faseDe, CH_acordaVerme, CH_solo, CH_livre, CH_chao, CH_tenta, CH_arco, CH_engolida, CH_jorro, CH_novoCorpo, CH_tocaSino, CH_NA, CH_RAIO, CH_ESC, CH_LONGE, CH_MORTE, CH_desfezEm, MOB, criadas, ferirMob, MISSOES }));
// Ícones próprios, no traço dos outros: contorno escuro, cor chapada e um brilho.
function CH_icone(k, pinta) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; const forma = (cor, l, fecha = true) => { c.beginPath(); for (const p of l) p.length === 2 ? (p === l[0] ? c.moveTo(...p) : c.lineTo(...p)) : c.quadraticCurveTo(...p); if (fecha) c.closePath(); c.fillStyle = cor; c.fill(); }; const contorno = (l, w = 5) => { c.beginPath(); for (const p of l) p.length === 2 ? (p === l[0] ? c.moveTo(...p) : c.lineTo(...p)) : c.quadraticCurveTo(...p); c.closePath(); c.strokeStyle = '#1c1730'; c.lineWidth = w; c.stroke(); }; pinta({ c, forma, contorno }); icones[k] = cv.toDataURL(); }
CH_icone('presa_sandworm', ({ c, forma, contorno }) => {
  const dente = [[24, 42], [22, 30, 34, 18], [44, 8, 58, 6], [54, 22, 46, 32], [40, 42, 32, 48]], cabo = [[8, 52], [22, 38], [28, 44], [14, 58]], guarda = [[16, 34], [22, 30], [38, 48], [33, 53]]; for (const l of [dente, cabo, guarda]) contorno(l);
  forma('#7d4f2b', cabo); forma('#f0dfb8', dente); forma('#fffaf0', [[28, 40], [28, 30, 38, 20], [46, 12, 57, 7], [46, 18, 40, 26], [34, 34, 28, 40]]); forma('#ff9a2e', [[29, 43], [30, 36, 37, 30], [36, 38, 32, 45]]); forma('#b9824e', guarda); c.strokeStyle = '#e9d6b2'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 34); c.lineTo(33, 49); c.stroke();
});
