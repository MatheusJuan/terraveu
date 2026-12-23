/* ====================== GUARDIÃO DO VÉU: ENCAIXE NO JOGO ====================== */
CH_LUTA.guardiao = { fases: GU_FASES, pensa: GU_pensa, monta: GU_monta, acorda: GU_acorda, toca: GU_toca, desenha() {} }; // o corpo é desenhado pelo jogo, como sempre; as magias, por 45-magias
// O selo da entrada: um disco em pé sobre o pedestal e um anel no chão. É desenho, sem bloco: quebrar o pedestal não o apaga.
function GU_desenhaSelo(o, t) {
  const luta = CH.m?.t === 'guardiao', dorme = !luta && CH.volta.guardiao > J.dia, p = GU_selo(o), chao = [p[0], o.y + 1, p[2]], calmo = CALMO.matches, gira = calmo ? 0 : t * (GU.toques ? 1.6 : .35), P = MG_VEU, forca = luta ? 0 : dorme ? .35 : 1, boia = calmo ? 0 : Math.sin(t * 1.3) * .06; if (!forca) return;
  MG_anel(MG_sobe(chao, .06), 2.1, { larg: .36, esp: .035, seg: 32, cor: P.prende, sinal: P.fere, escuro: .5, alfa: forca, giro: gira * .5, n: 12, acesos: dorme ? 0 : GU.toques ? 12 : 4 + 3 * Math.sin(calmo ? 0 : t * .8), chao: MG_chao, s: 3 });
  const q = MG_olha(o.dx, 0, o.dz), c = MG_sobe(p, .2 + boia); MG_anel(c, .74, { q, larg: .3, esp: .04, seg: 20, cor: P.prende, sinal: P.fere, escuro: .6, alfa: forca, giro: gira, n: 7, acesos: dorme ? 0 : GU.toques ? 7 : 3, s: 1 }); MG_anel(c, .4, { q, larg: .1, esp: .03, incl: .6, seg: 12, cor: GU.toques ? P.fere : P.prende, alfa: forca, giro: -gira, s: 2 });
  if (dorme) return; MG_grao(c, .13 + .03 * Math.sin(calmo ? 0 : t * 2.2), { q: MG_olha(...MG_une([Math.sin(gira), 2, Math.cos(gira)])), estica: 1.6, cor: MG_x(P.prende, .3), aresta: P.nucleo, escuro: 1 }); MG_luz('selo' + o.x, MG_vai(c, [o.dx, 0, o.dz], .8), 7, P.prende, GU.toques ? 1.1 : .6);
}
// A luz roxa do meio da arena. É de fundo: tem vaga própria e não apaga a luz de nenhum aviso.
const GU_desenhaArena = (o, d) => MG_luz('arena', MG_sobe(GU_meio(o), 4.5), 20, MG_VEU.luz, .75 * trava((90 - d) / 30), true);
// À noite, um feixe fraco sai do meio da ruína para o céu: é o que se vê de longe.
function GU_desenhaFeixe(o, t) {
  const forca = R.noite * .5; if (forca < .02) return; const m = GU_meio(o), pulsa = CALMO.matches ? 1 : .85 + .15 * Math.sin(t * .7);
  MG_fio(MG_sobe(m, 1.5), MG_sobe(m, 120), { esp: 1.1, espB: 2.6, cor: MG_x(MG_VEU.prende, .55), nucleo: MG_x(MG_VEU.saida, .5), alfa: forca * pulsa * .55, forma: 1 }); if (CH.m?.t !== 'guardiao') for (const [y, r, v] of [[7, 3.4, .12], [13, 2.3, -.2]]) MG_anel(MG_sobe(m, y), r, { q: MG_olha(...MG_une([Math.sin(y) * .15, 1, Math.cos(y) * .15])), larg: .3, esp: .045, seg: 28, cor: MG_VEU.prende, sinal: MG_VEU.fere, escuro: .3, alfa: forca * 1.6, giro: CALMO.matches ? 0 : t * v, n: 9, s: y });
}
// O passo dele: um anel se fecha onde ele está e outro se abre, um segundo antes, onde vai aparecer.
function GU_desenhaPasso(c, t) {
  const k = suave(0, 1, trava(c.t)), P = MG_VEU, g = CALMO.matches ? 0 : t * 2; for (const [p, q] of [[c.de, 1 - k], [c.para, k]]) { MG_anel(MG_sobe(p, .05), 1.35, { larg: .5, esp: .045, seg: 20, cor: P.prende, sinal: P.fere, escuro: .55, n: 7, acesos: 7 * k, giro: g, prog: p === c.de ? 1 : Math.min(1, k * 1.6), alfa: p === c.de ? q : 1, chao: MG_chao, s: 2 }); for (const y of [.9, 2.3]) MG_anel(MG_sobe(p, y), 1.05 * (.3 + .7 * q), { larg: .22, esp: .04, incl: 1.2, seg: 18, cor: P.prende, alfa: q, giro: -g, s: y }); MG_luz('passo' + (p === c.de), MG_sobe(p, 1.5), 6, P.prende, 1.1 * q); }
}
// O jogador olha para o selo de perto? Não depende do bloco na mira.
function GU_noSelo(o) { const p = GU_selo(o), e = olho(), f = frente(), d = p.map((v, i) => v + (i === 1 ? .1 : 0) - e[i]), n = Math.hypot(...d); return n < 4.6 && (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / n > 1 - .55 / (n * n + .6); }
function GU_tocaSelo(o) {
  if (CH.m?.t === 'guardiao') return recado('O Guardião já está de pé'); if (CH_outro()) return recado('Há outro chefe por perto. Um de cada vez'); if (!J.dif && !J.criativo) return recado('No Calmo o Guardião não acorda');
  if (CH.volta.guardiao > J.dia) { const n = CH.volta.guardiao - J.dia; return recado(`O selo está apagado. O Guardião volta em ${n} dia${n > 1 ? 's' : ''}`); }
  GU.toques++; GU.tToque = 10; const v = GU.toques; [392, 523, 659].slice(0, v + 1).forEach((f, i) => Som.tom(f, f * .995, .9, .2, 'triangle', i * .12)); if (v < 2) return recado('O selo respondeu. Toque de novo para chamar o Guardião');
  GU.toques = 0; if (GU_acorda(GU_meio(o))) recado('O Guardião do Véu despertou no meio do Observatório');
}
novaFrente({
  nome: 'guardiao',
  tick(dt) {
    if (!J.j) return; if ((GU.busca -= dt) <= 0) { GU.busca = 1.5; GU.obs = GU_perto()[0] || null; } if ((GU.tToque -= dt) <= 0) GU.toques = 0; const o = GU.obs; if (!o) return; const p = GU_selo(o), d = Math.hypot(p[0] - J.j.p[0], p[2] - J.j.p[2]), k = o.x + ',' + o.z;
    if (d < 8 && GU.avisou !== k && J.estado === 'jogo' && CH.m?.t !== 'guardiao') { GU.avisou = k; recado(CH.volta.guardiao > J.dia ? 'O selo do Observatório está apagado' : 'O selo do Observatório está aceso. Toque nele para chamar o Guardião'); } else if (d > 40) GU.avisou = null;
    // A recompensa paga ao reabrir o jogo passa por CH_paga, que não fala da missão: aqui a conta fecha.
    const s = stats(); if ((s.guardiao || 0) > (s.chefes || 0)) s.chefes = s.guardiao;
  },
  desenhar(t) { const c = CH.m?.t === 'guardiao' && CH.m.ch; if (c?.estado === 'passo' && c.para) GU_desenhaPasso(c, t); const o = GU.obs; if (!o || !J.j) return; const d = Math.hypot(o.x - J.j.p[0], o.z - J.j.p[2]); if (d < 380) GU_desenhaFeixe(o, t); if (d < 90) { GU_desenhaArena(o, d); GU_desenhaSelo(o, t); } },
  usar() { const o = GU.obs; if (!o || J.j.agacha || !GU_noSelo(o)) return false; GU_tocaSelo(o); return true; },
  abrir() { Object.assign(GU, { obs: null, busca: 0, toques: 0, tToque: 0, avisou: null }); },
});
if (TESTE) queueMicrotask(() => Object.assign(window.T, { GU, GU_FR, GU_perto, GU_meio, GU_selo, GU_acorda, GU_arenaEm, GU_GOLPES, GU_ORDEM, GU_tocaSelo, GU_noSelo, CH_paga }));
