// Blocos de paisagem: um para cada bioma que ficava liso demais. O terreno é o mesmo de antes; só troca de que ele é feito.
frente({
  nome: 'blocos', texturas: ['arenito_bloco', 'folhico', 'ardosia', 'obsidiana', 'neve_dura'],
  lote: 1, blocos({ bloco }) {
    bloco('arenito', 'Arenito', ['areia', 'arenito_bloco', 'areia'], { dureza: 1.4, ferr: 'pic' });
    bloco('folhico', 'Folhas caídas', ['folhico', 'terra', 'terra'], { dureza: .6, ferr: 'pa' });
    bloco('ardosia', 'Ardósia', 'ardosia', { dureza: 2, ferr: 'pic', nivel: 1 });
    bloco('obsidiana', 'Obsidiana', 'obsidiana', { dureza: 6, ferr: 'pic', nivel: 3 });
    bloco('neve_dura', 'Neve compactada', 'neve_dura', { dureza: 1.2, ferr: 'pa' });
  },
  itens({ itens }) { // não têm receita: vêm do próprio terreno
    for (const [k, onde] of [['arenito', 'Dunas'], ['folhico', 'Bosque rubro'], ['ardosia', 'Picos'], ['obsidiana', 'Vulcão'], ['neve_dura', 'Geada']]) if (itens[k]) itens[k].achado = onde;
  },
  gerar({ b, x0, z0, seed, por, livre, coluna, acaso, ruido, B, H, MAR, BIOMA }) {
    if (!livre(x0 + 8, z0 + 8, 7)) return 0; // chunk que já tinha obra antes destes blocos fica como estava
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const X = x0 + x, Z = z0 + z, c = coluna(X, Z), { h, bio } = c, i = x | z << 4;
      const em = y => b[i | y << 8], troca = (y, novo, velhos) => por(X, y, Z, novo, id => velhos.includes(id));
      const mancha = (s, k) => ruido.n2(X / s + k, Z / s - k);
      if (h < 2 || h >= H - 1) continue;
      if (bio === BIOMA.DUNAS) { // as laterais das mesas e dos barrancos mostram as camadas; o topo continua areia
        for (let y = Math.max(2, h - 14); y < h; y++) troca(y, B.arenito, [B.areia, B.rocha]);
      } else if (bio === BIOMA.RUBRO) {
        if (!em(h + 1) && mancha(9, 41) + acaso(seed + 901, X, Z) * .25 > .3) troca(h, B.folhico, [B.relva_ouro, B.relva]);
      } else if (bio === BIOMA.PICO) { // veios deitados, em faixas que sobem e descem com o morro
        for (let y = Math.max(MAR + 26, h - 24); y <= h; y++) if (Math.sin((y + mancha(23, 7) * 5) * .7) > .25) troca(y, B.ardosia, [B.rocha]);
      } else if (bio === BIOMA.GEADA) {
        for (let y = Math.max(2, h - 3); y < h; y++) troca(y, B.neve_dura, [B.terra, B.rocha]);
        if (!em(h + 1) && mancha(14, 87) > .38) troca(h, B.neve_dura, [B.relva_neve]);
      } else if (bio === BIOMA.VULCAO) {
        if (!em(h + 1) && mancha(11, 133) + acaso(seed + 902, X, Z) * .15 > .42) troca(h, B.obsidiana, [B.escoria, B.rocha]);
      }
    }
    return 0;
  }
});
