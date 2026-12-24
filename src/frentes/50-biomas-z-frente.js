/* ---------- a ligação da fauna dos biomas com o jogo ---------- */
// Uma vez por segundo, quem tem busca própria tenta nascer, com os mesmos limites de povoar().
function BI_nascer() {
  if (J.estado !== 'jogo' || J.gen < 2) return; let maus = 0; const ha = {}; for (const m of J.mobs) { ha[m.t] = (ha[m.t] || 0) + 1; if (m.d.mau) maus++; }
  for (const { t, tenta } of BI_NASCEM) { const D = MOB[t], vagas = Math.min((D.teto ?? 99) - (ha[t] || 0), !D.mau ? 99 : !J.dif || J.criativo ? 0 : (J.dif === 2 ? 16 : 10) - maus), antes = J.mobs.length; if (vagas <= 0) continue; tenta(vagas); if (D.mau) maus += J.mobs.length - antes; }
}
novaFrente({ nome: 'biomas', nascer: BI_nascer, tick(dt) { BI_cuidarLume(dt); if ((J.biEspera = (J.biEspera ?? 1) - dt) <= 0) { J.biEspera = 1; BI_nascer(); } } });
if (TESTE) queueMicrotask(() => { window.BI_T = { BI_ehBrejo, BI_ehPantano, BI_ehVulcao, BI_naBeira, BI_NASCEM, BI_nascer, teto: BI_tetoEm, marFundo: BI_marFundo, chamarSerpente: BI_chamarSerpente, FREQ: BI_FREQ, lume: () => PEIXES.find(e => e.nome === 'lume') }; });
