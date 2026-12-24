/* ====================== OFICINA: LIGAÇÃO COM O JOGO ====================== */
novaFrente({
  nome: 'oficina', tick: OF_tique, desenhar: OF_desenha, // o botão direito passa por OF_usar, chamado pelos robôs: a estação é deles
  tela(tipo, k) { if (tipo === 'pesquisa') OF_telaPesquisa(k); else if (tipo === 'montagem') OF_telaMontagem(k); else return false; return true; },
  aoMudar(x, y, z, era, id) {
    if (ehBau(era) && !ehBau(id) && J.j) OF_bauDeLugar(x, y, z); // quebrado sem abrir: roda antes de o jogo sortear o que cai
    if (era === B.robo_estacao) OF_tiraModulo(chaveDe(x, y, z), true); for (const [k, v] of OF_cenas) { const e = deChave(k); if (Math.abs(x - e[0]) < 3 && Math.abs(z - e[2]) < 3 && y >= e[1] - 1 && y < e[1] + 3) v.sujo = true; }
  },
  guardar: () => OF.o,
  abrir(d) { OF.o = { ...OF_novo(), ...(d ? structuredClone(d) : {}) }; OF.t = 0; OF_cenas.clear(); OF_heranca(); },
});
if (TESTE) queueMicrotask(() => { if (window.T) Object.assign(window.T, { OF, OF_PROJETOS, OF_TIPOS, OF_ver, OF_estuda, OF_usaRegistro, OF_tiraModulo, OF_energia, OF_heranca, OF_mod, OF_vis, OF_PLANTA, OF_gira, OF_escolhe, OF_encaixa, OF_mexe, OF_T, OF_MONTA, OF_PASSOS, OF_TIPOS, OF_comeca, OF_ESP, OF_poeRobo, OF_especializa, OF_tiraEsp, OF_retrato, RO_T }); }); // para teste-oficina.mjs
