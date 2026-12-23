/* ====================== CHEFES: ENCAIXE NO JOGO ====================== */
const CH_LUTA = { sandworm: { fases: CH_FASES, pensa: CH_vermePensa, monta: CH_montaVerme, acorda: CH_acordaVerme, toca: CH_vermeToca, desenha: CH_desenhaLuta }, urso: { fases: CH_FASES_U, pensa: CH_ursoPensa, monta: CH_montaUrso, acorda: CH_acordaUrso, toca: CH_ursoToca, desenha: CH_desenhaUrso } };
for (const k in CH_LUTA) { MOB[k].ia = () => true; MOB[k].aoFerir = (m, d) => { m.ch?.ferir(d, 0); return 0; }; }
// Recompensa de quem já levou o golpe final: vale mesmo que o chefe saia do mundo ou o jogo feche antes de ela cair.
const CH_deveDe = m => ({ t: m.t, p: m.ch.pos ? [...m.ch.pos] : [m.ch.toca[0], CH_chao(...m.ch.toca), m.ch.toca[1]] });
novaFrente({
  nome: 'chefes',
  tick(dt) {
    CH_efeitos(dt); if (!J.j) return; CH.sino.t = Math.max(0, CH.sino.t - dt);
    // Recompensa que ficou por pagar: o golpe final já tinha sido dado quando o jogo foi fechado ou o chefe saiu do mundo.
    if (CH.deve && !CH.m) { const { t, p } = CH.deve; CH_paga(t, p, 5); recado(`A recompensa ficou onde ${MOB[t].n} caiu`); }
    if (CH.retoma) { const r = CH.retoma; if (Math.hypot(r.centro[0] - J.j.p[0], r.centro[2] - J.j.p[2]) > CH_ARENA || J.estado === 'morto') CH.retoma = null; else if ((r.espera -= dt) <= 0) { CH.retoma = null; if (CH_LUTA[r.t].acorda(r.centro, r.vida)) recado(`${MOB[r.t].n} ainda está aqui`); } }
    // O motor pode tirar o chefe do mundo (longe demais, noite dormida); e um chefe chamado por ovo entra na luta por aqui.
    if (CH.m && !J.mobs.includes(CH.m)) { const c = CH.m.ch; if (c?.fatal) CH.deve ??= CH_deveDe(CH.m); CH_some(CH.m); } let m = CH.m || J.mobs.find(m => CH_LUTA[m.t] && !m.de);
    if (m && !m.ch) { if (J.mobs.some(o => o !== m && o.d.chefe && !o.de)) { CH_some(m); recado('Um chefe de cada vez'); m = null; } else CH_LUTA[m.t].monta(m, [...m.p]); }
    if (m) { CH_envenena(m, dt); CH_LUTA[m.t].pensa(m, dt); if (CH.m) CH_LUTA[m.t].toca(m, dt); } CH_vermeTiros(dt); CH_gelos(dt); CH_vigiaToca(dt);
    // O Manto segura a queda: conta no máximo a que tira 3 de vida.
    if (J.j.veste[1]?.k === 'manto_coruja') J.j.pico = Math.min(J.j.pico, J.j.p[1] + 6.7);
    // Combinado com a frente do clima: ela lê J.chefeAreia, de 0 a 1. Sem ela, ninguém lê.
    const quer = m?.t === 'sandworm' && m.ch && m.ch.estado !== 'foge' && m.ch.estado !== 'morre' ? [.15, .3, .6, 1][m.ch.fase] : 0; CH.areia += (quer - CH.areia) * Math.min(1, dt * .8); if (!quer && CH.areia < .01) CH.areia = 0; J.chefeAreia = CH.areia;
  },
  desenhar(t) { if (!J.j) return; const m = CH.m; if (m?.ch) CH_LUTA[m.t].desenha(m, t); CH_desenhaToca(t); CH_desenhaEfeitos(t); },
  usar(a) { if (a?.id !== B.sino_areia) return false; CH_tocaSino(a); return true; },
  aoMudar(x, y, z) { CH.solo.delete(x + ',' + z); },
  // salvar() zera chefeDia com qualquer chefe vivo, para o Guardião poder voltar. Se o vivo é daqui, a data dele vai junto.
  guardar() { const c = CH.m?.ch; return { volta: CH.volta, deve: CH.deve || (c?.fatal ? CH_deveDe(CH.m) : null), luta: c && !c.fatal && c.estado !== 'foge' ? { t: CH.m.t, vida: CH.m.vida, centro: c.centro } : CH.retoma, chefeDia: CH.m ? J.chefeDia : null }; },
  abrir(d) {
    Object.assign(CH, { m: null, graos: [], poeira: [], montes: [], tiros: [], solo: new Map(), tremor: 0, areia: 0, gelo: [], vigia: { t: 0, n: 0, toca: null, avisou: false }, sino: { n: 0, t: 0 }, volta: { ...d?.volta }, deve: d?.deve || null, retoma: d?.luta ? { ...d.luta, espera: 3 } : null }); J.chefeAreia = 0; if (d?.chefeDia != null) J.chefeDia = d.chefeDia;
  },
});
if (TESTE) queueMicrotask(() => Object.assign(window.T, { CH, CH_LUTA, CH_faseDe, CH_acordaVerme, CH_solo, CH_cabe, CH_livre, CH_chao, CH_tenta, CH_arco, CH_engolida, CH_jorro, CH_novoCorpo, CH_tocaSino, CH_faseUrso, CH_acordaUrso, CH_tocas, CH_arenaEm, CH_noSalao, CH_ninho, CH_soltaGelo, CH_FR, CH_NA, CH_RAIO, CH_ESC, CH_LONGE, CH_MORTE, CH_desfezEm, MOB, criadas, ferirMob, MISSOES }));
// Ícones próprios, no traço dos outros: contorno escuro, cor chapada e um brilho.
function CH_icone(k, pinta) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; const forma = (cor, l, fecha = true) => { c.beginPath(); for (const p of l) p.length === 2 ? (p === l[0] ? c.moveTo(...p) : c.lineTo(...p)) : c.quadraticCurveTo(...p); if (fecha) c.closePath(); c.fillStyle = cor; c.fill(); }; const contorno = (l, w = 5) => { c.beginPath(); for (const p of l) p.length === 2 ? (p === l[0] ? c.moveTo(...p) : c.lineTo(...p)) : c.quadraticCurveTo(...p); c.closePath(); c.strokeStyle = '#1c1730'; c.lineWidth = w; c.stroke(); }; pinta({ c, forma, contorno }); icones[k] = cv.toDataURL(); }
CH_icone('presa_sandworm', ({ c, forma, contorno }) => {
  const dente = [[24, 42], [22, 30, 34, 18], [44, 8, 58, 6], [54, 22, 46, 32], [40, 42, 32, 48]], cabo = [[8, 52], [22, 38], [28, 44], [14, 58]], guarda = [[16, 34], [22, 30], [38, 48], [33, 53]]; for (const l of [dente, cabo, guarda]) contorno(l);
  forma('#7d4f2b', cabo); forma('#f0dfb8', dente); forma('#fffaf0', [[28, 40], [28, 30, 38, 20], [46, 12, 57, 7], [46, 18, 40, 26], [34, 34, 28, 40]]); forma('#ff9a2e', [[29, 43], [30, 36, 37, 30], [36, 38, 32, 45]]); forma('#b9824e', guarda); c.strokeStyle = '#e9d6b2'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 34); c.lineTo(33, 49); c.stroke();
});
CH_icone('manto_coruja', ({ c, forma, contorno }) => {
  const corpo = [[14, 16], [24, 10], [32, 18], [40, 10], [50, 16], [60, 30], [49, 36], [47, 57], [32, 60], [17, 57], [15, 36], [4, 30]]; contorno(corpo); forma('#dfe8f4', corpo);
  for (const [y, n] of [[24, 5], [35, 4], [46, 5]]) for (let i = 0; i < n; i++) { const x = 32 + (i - (n - 1) / 2) * 7; forma(i % 2 ? '#b4c2d6' : '#ffffff', [[x - 4, y], [x + 4, y], [x + 3, y + 8], [x, y + 13], [x - 3, y + 8]]); forma('#596781', [[x - 2, y + 9], [x + 2, y + 9], [x, y + 13]]); }
  forma('#b4c2d6', [[14, 16], [6, 29], [14, 33]]); forma('#b4c2d6', [[50, 16], [58, 29], [50, 33]]); c.fillStyle = '#ffa41c'; c.beginPath(); c.arc(32, 21, 4, 0, 7); c.fill();
});
