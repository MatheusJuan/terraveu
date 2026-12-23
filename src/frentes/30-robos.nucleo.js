// Robôs de automação: a estação de recarga, os itens e as receitas. O resto da frente está em 30-robos-*.js.
frente({
  nome: 'robos',
  blocos({ bloco, T }) {
    // Berço baixo: base, mesa de luz e quatro garras nos cantos. Igual dos quatro lados, então não precisa de direção.
    const canto = (x, z) => [[x, 0, z, x + 3, 5, z + 3, T.casco], [x + .5, 5, z + .5, x + 2.5, 6.4, z + 2.5, T.ciano, 1]];
    bloco('robo_estacao', 'Estação de robô', ['casco', 'casco', 'casco'], { tipo: 4, dureza: 1.4, ferr: 'pic', opac: 0, luz: [7, 0], corpo: [[0, 0, 0, 16, 3, 16]],
      caixas: [[1, 0, 1, 15, 2, 15, T.casco], [3, 2, 3, 13, 2.6, 13, T.cobre_liso, 1], [4.5, 2.6, 4.5, 11.5, 3, 11.5, T.casco_luz], ...canto(0, 0), ...canto(13, 0), ...canto(0, 13), ...canto(13, 13)] });
  },
  itens({ item, itens, receita, receitas }) {
    itens.robo_estacao.info = 'Casa e carregador de um robô. Usa gerador a até 4 blocos, ou uma célula';
    const robo = (k, n, info) => item('robo_' + k, n, { max: 1, robo: k, info: info + '. Use numa estação de robô' });
    robo('semeador', 'Semeador', 'Drone que planta, rega, colhe e guarda');
    robo('lenhador', 'Lenhador', 'Corta árvores maduras e replanta');
    robo('sentinela', 'Sentinela', 'Acompanha você e ajuda contra os hostis');
    robo('carregador', 'Carregador', 'Leva itens entre baús, processadores e geradores');
    robo('pescador', 'Pescador', 'Pesca com isca e guarda os peixes');
    robo('cuidador', 'Cuidador', 'Tosa, alimenta e recolhe o que cai no cercado');
    robo('escavador', 'Escavador', 'Cava uma área por camadas e deixa escada para subir');
    robo('explorador', 'Explorador', 'Ilumina o caminho e aponta veios por perto');
    robo('construtor', 'Construtor', 'Monta piso, muro e cabana com os seus blocos');
    // 'fab' com estágio explícito: o fabricador libera nos reparos 2 e 3. A bancada comum mostra tudo, como já faz com o resto; lá quem segura é o material refinado.
    const fab = (k, estagio, usa) => { receita(k, 1, usa, 'fab', 'Robôs'); receitas.at(-1).estagio = estagio; };
    fab('robo_estacao', 2, { cobre: 4, ferro: 3, placa_vidro: 2 });
    fab('robo_semeador', 2, { celula: 1, regador: 1, cobre: 4, ferro: 4 });
    fab('robo_lenhador', 2, { celula: 1, mac_cobre: 1, cobre: 3, ferro: 6 });
    fab('robo_carregador', 2, { celula: 1, bau: 1, cobre: 4, ferro: 4 });
    fab('robo_pescador', 2, { celula: 1, vara: 1, cobre: 4, ferro: 3 });
    fab('robo_cuidador', 2, { celula: 1, tesoura: 1, cobre: 4, ferro: 4 });
    fab('robo_escavador', 3, { celula: 1, pic_ferro: 1, prisma: 2, ferro: 8 });
    fab('robo_explorador', 3, { celula: 1, lanterna: 4, prisma: 2, ferro: 4 });
    fab('robo_construtor', 3, { celula: 1, prisma: 2, cobre: 6, ferro: 8 });
    fab('robo_sentinela', 3, { celula: 1, prisma: 2, essencia: 6, ferro: 6 });
  },
});
