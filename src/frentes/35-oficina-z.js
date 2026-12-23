/* ====================== OFICINA: LIGAÇÃO COM O JOGO ====================== */
novaFrente({
  nome: 'oficina', tick: OF_tique, desenhar: OF_desenha, // o botão direito passa por OF_usar, chamado pelos robôs: a estação é deles
  tela(tipo, k) { if (tipo !== 'pesquisa') return false; OF_telaPesquisa(k); return true; },
  aoMudar(x, y, z, era) { if (era === B.robo_estacao) OF_tiraModulo(chaveDe(x, y, z), true); },
  guardar: () => OF.o,
  abrir(d) { OF.o = { ...OF_novo(), ...(d ? structuredClone(d) : {}) }; OF.t = 0; OF_heranca(); },
});
if (TESTE) queueMicrotask(() => { if (window.T) Object.assign(window.T, { OF, OF_PROJETOS, OF_TIPOS, OF_ver, OF_estuda, OF_usaRegistro, OF_tiraModulo, OF_energia, OF_heranca, OF_mod }); });
