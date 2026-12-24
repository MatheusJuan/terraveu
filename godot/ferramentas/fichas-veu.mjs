// Modelos da frente véu: inimigos do Véu, Sandworm, Urso-coruja e as peças soltas dos chefes.
// Aqui a pose é viva (godot/veu/): o corpo segue o terreno, a mira e a vida, e um clipe gravado não daria conta. Por isso o GLB leva só as peças cruas:
// um osso por peça de malhas(), com o nome dela, parado na identidade. O vértice do GLB é o vértice do jogo, pronto para Desenho.parte(modelo, peça, matriz).
const pecas = (nome, altura, fonte, chefe) => ({
  nome, altura, fonte, ritmo: () => 1,
  abre(T, k = this.k) {
    const F0 = chefe ? T.avalia('CH_modelo')(k) : T.prepararModelo(T.ESCULPIDOS[k]), F = { partes: F0.partes, M: {}, juntas: Object.fromEntries(Object.keys(F0.partes).filter(p => F0.partes[p].tris.length).map(p => [p, p])), ritmo: () => 1 };
    F.por = n => { F.M[n] = new T.THREE.Matrix4(); };
    return { F, novo: () => ({ p: [0, 0, 0], v: [0, 0, 0], fase: 0 }), pose: () => { for (const p in F.juntas) F.por(p, null); return {}; } };
  },
  clipes: { peca: { dur: .1, aquece: 0, passo: () => 0 } },
});
const com = o => { for (const k in o) o[k].k = k; return o; };
export const FICHAS = com({
  vigia: pecas('Sentinela prismática', 1.85, 'src/frentes/70-inimigos-b-vigia.js'), vulto: pecas('Espreitador espectral', 1.7, 'src/frentes/70-inimigos-c-vulto.js'), cisma: pecas('Fragmento vivo', 1.35, 'src/frentes/70-inimigos-d-cisma.js'), arauto: pecas('Arauto', 1.75, 'src/frentes/70-inimigos-e-arauto.js'),
  sandworm: pecas('Sandworm', 2.8, 'src/frentes/20-chefes-b-sandworm.js', true), urso: pecas('Urso-coruja', 3.9, 'src/frentes/20-chefes-d-urso.js', true),
  ch_solto: pecas('Torrão e monte de areia', 1, 'src/frentes/20-chefes-a-comum.js', true), ch_neve: pecas('Gelo do teto e monte de neve', 2.2, 'src/frentes/20-chefes-e-urso-luta.js', true), ch_ninho: pecas('Ninho do Urso-coruja', .8, 'src/frentes/20-chefes-e-urso-luta.js', true),
});
