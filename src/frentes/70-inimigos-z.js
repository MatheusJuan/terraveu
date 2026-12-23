/* ====================== INIMIGOS DO VÉU: ENCAIXE NO JOGO ====================== */
// Nada é salvo: hostil não fica no mundo guardado. Quem tem traca desenha por cima do corpo, com o traço das magias.
novaFrente({ nome: 'inimigos', desenhar(t) { if (J.mobs) for (const m of J.mobs) m.d.traca?.(m, t); } });
