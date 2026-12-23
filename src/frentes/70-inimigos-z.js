/* ====================== INIMIGOS DO VÉU: ENCAIXE NO JOGO ====================== */
// Nada é salvo: hostil não fica no mundo guardado. Quem tem traca desenha por cima do corpo, com o traço das magias.
novaFrente({
  nome: 'inimigos',
  tick() { for (const a of J.mobs || []) if (a.fio && !J.mobs.includes(a.fio.de)) IN_enfraquece(a); }, // o Arauto pode sair do mundo sem passar por aoMorrer: longe demais, sol ou lava
  desenhar(t) { if (J.mobs) for (const m of J.mobs) m.d.traca?.(m, t); },
});
