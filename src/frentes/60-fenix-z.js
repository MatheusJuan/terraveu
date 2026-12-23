/* ====================== FÊNIX DE OBSIDIANA: RECOMPENSA E ENCAIXE NO JOGO ====================== */
// Pluma da Fênix: usada na mão, dá 45 s sem queimar, nem no magma, e uma queda lenta. Depois esfria e volta sozinha. FX.pluma guarda os segundos: acima de zero, acesa; abaixo, esfriando.
const FX_PLUMA = { acesa: 45, esfria: 90 };
ITEM3D.pluma_fenix = () => [...haste([[.0, -.46, 0, .05, .05], [0, -.2, 0, .1, .06], [.03, .06, 0, .24, .07], [.05, .3, 0, .18, .05], [.0, .52, 0, 0, 0]], (i, k) => i > 2 ? FX_QUENTE : k === 0 || k === 3 ? FX_OBS_C : FX_OBS, LOSANGO, [0, 0, 1]), ...[1, -1].flatMap(s => haste([[0, -.3, .035 * s, .03, .02], [.02, .05, .045 * s, .05, .025], [.03, .4, .03 * s, 0, 0]], FX_FIO, LOSANGO, [0, 0, 1])), ...FX_lam([.03, -.12, 0], [.5, 1, 0], [0, 0, 1], .26, .08, { e: .04 }), ...FX_lam([-.02, -.05, 0], [-.55, 1, 0], [0, 0, 1], .28, .08, { e: .04 })];
SEGURA.pluma_fenix = { j: 'frente', pega: [0, -.36, 0], p: [.54, -.2, -.62], r: [-.35, .35, .2], e: .6, e3: .72 };
function FX_usaPluma() {
  const p = FX.pluma; if (p > 0) return recado(`A pluma arde por mais ${Math.ceil(p)} s`); if (p < 0 && !J.criativo) return recado(`A pluma ainda está fria: ${Math.ceil(-p)} s`);
  FX.pluma = FX_PLUMA.acesa; J.golpe = 1; Som.tom(420, 1260, .5, .22, 'triangle'); FX_som.fogo(.5, .5); recado('A pluma se acende: o fogo não o toca'); J.mudou = true;
}
function FX_plumaTick(dt) {
  const j = J.j; if (!FX.pluma) return; if (FX.pluma < 0) { FX.pluma = Math.min(0, FX.pluma + dt); if (!FX.pluma) recado('A Pluma da Fênix voltou a esquentar'); return; }
  FX.pluma -= dt; if (FX.pluma <= 0) { FX.pluma = -FX_PLUMA.esfria; recado('A pluma se apagou. Ela volta em um minuto e meio'); return; } j.fogo = 0; if (!j.chao && !j.jato && !(J.criativo && J.voa) && j.v[1] < -4.2) j.v[1] = Math.min(-4.2, j.v[1] + 60 * dt); j.pico = Math.min(j.pico, j.p[1] + 3);
  if (Math.random() < dt * 14) part(j.p[0] + sorte(-.4, .4), j.p[1] + sorte(.2, 1.4), j.p[2] + sorte(-.4, .4), FX_ACESO, { v: [sorte(-.3, .3), sorte(.4, 1.2), sorte(-.3, .3)], g: 0, vida: .8, tam: .06, brilho: 1.2 });
}
// Só o que vem do fogo deixa de ferir. Mordida, queda e golpe continuam valendo.
ferir = (de => (d, motivo, ...r) => FX.pluma > 0 && (motivo === 'queimou' || motivo === 'virou brasa na lava') ? undefined : de(d, motivo, ...r))(ferir);

CH_LUTA.fenix = { fases: FX_FASES, pensa: FX_pensa, monta: FX_monta, acorda: FX_acorda, toca: FX_toca, desenha: FX_desenha };
MOB.fenix.ia = () => true; MOB.fenix.aoFerir = (m, d) => { m.ch?.ferir(d, 0); return 0; };
// Textura na densidade do mundo, preparada no menu para não engasgar na primeira aparição: uma malha por vez, como nos outros chefes.
const FX_afina = setInterval(() => { const l = ['fenix', 'fx_solto'].filter(k => !ESCULPIDOS[k].fino); if (!l.length) clearInterval(FX_afina); else if (ESCULPIDOS[l[0]].partes) for (const [k, p] of Object.entries(CH_modelo(l[0]).partes)) if (/^b/.test(k)) malhaDe(p, LISA); /* a brasa usa a malha de cor única */ }, 60);
novaFrente({
  nome: 'fenix',
  tick(dt) { if (!J.j) return; FX_vigia(dt); FX_golpes(dt); FX_cenaTick(dt); FX_plumaTick(dt); },
  desenhar(t) { if (J.j) FX_desenhaCena(t); },
  // Mirando em algo que se abre, a mão vazia vence: baú, porta e bancada funcionam com a pluma na mão. Agachado, usa a pluma.
  usar(a, s) { if (s?.k !== 'pluma_fenix') return false; const b = a && !J.j.agacha && blocos[a.id]; if (b && (b.gerador || b.bauG || /^(fabricador|bancada|fogueira|fornalha|refinador|bau|porta|catre|arbusto$)/.test(b.vira?.k || b.k))) return false; FX_usaPluma(); return true; },
  aoMudar(x, y, z) { FX.chao.delete(x + ',' + z); },
  guardar() { return { crateras: FX.crateras, pluma: Math.round(FX.pluma) }; },
  abrir(d) { Object.assign(FX, FX_novo(), { crateras: { ...d?.crateras }, pluma: d?.pluma || 0 }); },
});
if (TESTE) queueMicrotask(() => Object.assign(window.T, { FX, FX_FR, FX_cor, FX_corDe, FX_ehBrasa, FX_acorda, FX_lugar, FX_chao, FX_contexto, FX_arenaEm, FX_faixa, FX_origem, FX_firme, FX_frente, FX_rumo, FX_bico, FX_CX, FX_estado, FX_VEL, FX_CANSA, FX_DANO, FX_LEQUE, FX_FAIXA, FX_LARGO, FX_MEIO, FX_desenhaAve, FX_desenhaOvo, FX_PLUMA, FX_usaPluma, CH_arenaEm }));
CH_icone('pluma_fenix', ({ c, forma, contorno }) => {
  const folha = [[12, 56], [14, 34, 30, 20], [42, 8, 56, 5], [58, 22, 44, 38], [32, 50, 18, 54]], haste_ = [[6, 60], [14, 48], [18, 52], [10, 62]]; contorno(folha); contorno(haste_);
  forma('#3a4156', folha); forma('#59637f', [[14, 52], [18, 34, 32, 22], [44, 11, 55, 6], [44, 22, 32, 34], [22, 44, 14, 52]]); forma('#a8331a', [[46, 11], [52, 7, 57, 5], [58, 16, 50, 26]]); forma('#8d96ad', haste_); c.strokeStyle = '#ff8a30'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(14, 53); c.quadraticCurveTo(28, 34, 51, 11); c.stroke(); c.strokeStyle = '#ffd9a0'; c.lineWidth = 1.2; c.stroke();
});
