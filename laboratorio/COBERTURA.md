# Checklist de cobertura

Gerado por `node laboratorio/cobertura.mjs`. O script falha se aparecer algo novo sem escultura nem motivo.

## Criaturas e gente

| Modelo | Situação |
|---|---|
| Bolim | ✅ esculpido |
| Galhudo | ✅ esculpido |
| Pipoco | ✅ esculpido |
| Espreita (aprovado, travado) | ✅ esculpido |
| Lascado | ✅ esculpido |
| Cascudo | ✅ esculpido |
| Guardião do Véu (aprovado, travado) | ✅ esculpido |
| Filhotes e Bolim tosado | ✅ versões próprias |
| Peixes: lambari, tilapia, dourado, palhaco, cirurgiao, listrado, baiacu, arraia | ✅ esculpidos |
| Aves: creme, coral e anil | ✅ esculpidas |
| Viajante: 7 cortes de cabelo (Curto, Raspado, Coque, Chanel, Longo, Crespo, Moicano) e 4 conjuntos prontos | ✅ esculpido, chibi |
| Armadura vestida: Coroa do Véu, Elmo de couro, Peitoral de couro, Botas de couro, Elmo de cuprel, Peitoral de cuprel, Botas de cuprel, Elmo de ferrite, Peitoral de ferrite, Botas de ferrite, Elmo de prisma, Peitoral de prisma, Botas de prisma | ✅ no corpo, com Mk I a IV |
| Fazendeiro | ✅ esculpido, chibi |
| Minerador | ✅ esculpido, chibi |

## Itens

**Ferramentas (25):** Picareta de madeira, Machado de madeira, Pá de madeira, Lâmina de madeira, Enxada de madeira, Picareta de pedra, Machado de pedra, Pá de pedra, Lâmina de pedra, Enxada de pedra, Picareta de cuprel, Machado de cuprel, Pá de cuprel, Lâmina de cuprel, Enxada de cuprel, Picareta de ferrite, Machado de ferrite, Pá de ferrite, Lâmina de ferrite, Enxada de ferrite, Picareta de prisma, Machado de prisma, Pá de prisma, Lâmina de prisma, Enxada de prisma.

**Equipamento (6):** Célula reserva, Vara de pesca, Tesoura, Regador, Estilingue, Multiferramenta do traje.

**Proteção (13):** Coroa do Véu, Elmo de couro, Peitoral de couro, Botas de couro, Elmo de cuprel, Peitoral de cuprel, Botas de cuprel, Elmo de ferrite, Peitoral de ferrite, Botas de ferrite, Elmo de prisma, Peitoral de prisma, Botas de prisma.

**Materiais (21):** Lanterna de brasa, Graveto, Carvite, Cuprel bruto, Ferrite bruto, Barra de cuprel, Barra de ferrite, Prisma, Adamante, Lasca, Felpa, Couro, Essência de sombra, Sementes, Trigálio, Sementes de abobrilha, Abobrilha, Sementes de algodim, Algodim, Adubo, Ração.

**Comida (14):** Peixe cru, Peixe assado, Carne crua, Carne assada, Bagas, Pão, Ensopado de cogumelo, Cenorava, Batatuva, Batatuva assada, Sopa de abobrilha, Torta de abobrilha, Pomalva, Elixir de vigor.

**Mantido:** Barco, forma do barco do mundo, fora do pedido.

**Itens que são blocos (50):** continuam com a textura e a forma do bloco do mundo: Terra, Rocha, Pedra bruta, Areia, Cascalho, Tronco de lumeira, Tronco rubro, Tronco gélido, Tábua, Bancada de criação, Processador, Baú pequeno, Vidro, Tijolo de pedra, Viga, Flor-âmbar, Flor-véu, Cogumelo-lume, Espinheiro, Catre, Corda, Basalto, Lume do véu, Lanterna de abobrilha, Terra de barro, Rocha com musgo, Tábua com musgo, Viga com musgo, Tronco de lumeira com musgo, Tronco rubro com musgo, Lodo, Casco da frota, Painel da frota, Fabricador da cápsula, Gerador solar, Gerador de carvite, Gerador do Véu, Refinador Mk II, Porta, Fogueira, Placa de vidro, Baú grande, Placa, Meio bloco de tábuas, Meio bloco de pedra, Meio bloco de tijolos, Escada de tábuas, Escada de pedra, Cerca, Muda de macieira.

**Versões boa e perfeita (22):** usam a escultura do item comum.

**Ovos do Construtor:** um ovo esculpido, na cor de cada criatura.

## Na mão

Todos os 152 itens têm pegada definida nas duas vistas: 111 em `palma`, 1 em `alca`, 34 em `punho`, 5 em `frente`, 1 em `bico`.

## Provas da revisão

Em `lote-7-revisao/capturas/`, com `antes-` e `depois-`:

| Pedido | Folhas |
|---|---|
| Todos os itens em primeira pessoa | `primeira-1` a `primeira-6` |
| Todos os itens em terceira pessoa | `terceira-1` a `terceira-6` |
| Golpes, comer, mirar e pescar | `golpes-primeira`, `golpes-terceira`, `golpes-costas`, `acoes` |
| Conjuntos de armadura por ângulo | `conjuntos` |
| Mk I a IV | `niveis` |
| As 150 combinações | `combinacoes` |
| Poses com e sem armadura | `poses-nada`, `poses-couro`, `poses-cobre`, `poses-ferro`, `poses-prisma` |
| Cabelo sem elmo, com elmo e com coroa | `cabelos` |
| Animais em seis ângulos | `animal-bolim`, `animal-galhudo`, `animal-pipoco` |
| Lascado e Cascudo em seis ângulos | `animal-lascado`, `animal-cascudo` |
| Lascado e Cascudo no jogo, de dia, à noite e na caverna | `lote-8-hostis/capturas/` |
| Mão vazia e punho com itens, em duas telas | `mao-vazia/` |
