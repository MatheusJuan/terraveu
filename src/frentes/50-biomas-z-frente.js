/* ---------- a ligação da fauna dos biomas com o jogo ---------- */
// Quem vive na água ou no teto não cabe no sorteio de povoar(), que só acha chão seco: cada uma entra em BI_NASCEM com a própria busca, e aqui valem os mesmos limites.
const BI_NASCEM = [];
function BI_nascer() {
  if (J.estado !== 'jogo' || J.gen < 2) return; let maus = 0; const ha = {}; for (const m of J.mobs) { ha[m.t] = (ha[m.t] || 0) + 1; if (m.d.mau) maus++; }
  for (const { t, tenta } of BI_NASCEM) { const D = MOB[t]; if (D.mau && (!J.dif || J.criativo || maus >= (J.dif === 2 ? 16 : 10)) || (ha[t] || 0) >= (D.teto ?? 99)) continue; const m = tenta(ha[t] || 0); if (m && D.mau) maus++; }
}
novaFrente({ nome: 'biomas', nascer: BI_nascer, tick(dt) { BI_cuidarLume(dt); if ((J.biEspera = (J.biEspera ?? 1) - dt) <= 0) { J.biEspera = 1; BI_nascer(); } } });
if (TESTE) queueMicrotask(() => { window.BI_T = { BI_ehBrejo, BI_ehPantano, BI_ehVulcao, BI_naBeira, BI_NASCEM, BI_nascer, lume: () => PEIXES.find(e => e.nome === 'lume') }; });
