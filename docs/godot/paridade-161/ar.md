# Paridade 1.61: imagem

Original: `git diff 150dabf..8fc1906 -- src/render.js src/plantas-texturas.js src/lava-textura.js src/minerio-textura.js src/frentes/90-blocos.texturas.js`. A função `iluminar()` não mudou entre as duas versões: o que mudou na luz é o que está na tabela.

Fotos de 0 a 255, na mesma câmera, hora e instante. "Vitrine": blocos arrumados à mão e malhados pelo próprio jogo (`godot/ar/vitrine.mjs`), com os mesmos bytes nos dois lados, para a foto comparar só sombreador e textura. "Forma": correlação do que muda entre dois instantes, 1 = o mesmo desenho.

| Item | Estado | Prova ou falta |
|---|---|---|
| Texturas: 252 camadas, eram 230 | igual | 196 refeitas no Node e iguais ao Edge, byte a byte; 56 vêm do canvas do jogo. Contra as 230 antigas, por nome: 151 idênticas, 15 mudaram de propósito, 1 mudou por nome repetido (`arenito`, no fim desta ficha) e 63 só no grão, que o jogo sorteia pelo número da camada |
| Lava: `uLava` e `uLava2` | igual | Vitrine: 0,76 de dia e 0,67 de noite. Entre dois instantes, 11,6% da imagem muda nos dois lados, forma 1,000 |
| Barro perto da lava | igual | A mesma vitrine, com barro a cada distância |
| Risca de capim na base da parede | igual | Vitrine do barranco, de raspão: 0,69. Contraprova: com a conta antiga, a risca volta no pé da parede e a diferença sobe para 1,60 |
| Capim em três alturas | igual | Vitrine: 0,75 |
| Veios com pontinhos, minérios e cristais em duas versões | igual | Vitrine: 1,35 de dia, 0,68 de noite |
| Arenito, folhas caídas, ardósia, obsidiana, neve compactada | igual | Vitrine: 0,89 |
| Vento nas árvores (`vB` 8 a 23) | igual | Vitrine em dois instantes: 0,80 e 0,80; 19,0% da imagem muda nos dois lados, forma 0,999 |
| Vento na sombra das copas (Alta e Ultra) | igual | Vitrine de cima, em dois instantes: 1,78 e 1,77, forma 0,986 |
| Vento na árvore que tomba | igual | Vitrine com as árvores deitadas, em dois instantes: 0,81 e 0,80. Contraprova: somando o balanço no eixo da malha girada, 4,50 e 3,74 |
| Vento nos feixes de luz (`sol_planta`) | igual | O mapa do sol, de onde os feixes saem, comparado ponto a ponto em dois instantes (`v_sombra`, `mapa`): o vento mexe em 3.886 pontos no jogo e 3.823 aqui, 95% os mesmos; mais de um bloco de diferença em 114 de 1.048.576. Contraprova: sem o vento, 0 pontos se mexem. As fotos de `crepusculo-alta` não servem para isto: dão forma 0,997 dos dois jeitos |
| Peça sólida (`vB` 3): trilho, vagonete e cristais gigantes | igual | Vitrine: 0,84 de dia, 0,70 com a lanterna, 0,69 de perto, 0,65 à tarde |
| `sombraCada` 2 na Alta | parcial (adaptado) | O porte usa a sombra do motor, refeita a cada quadro. O mapa que serve à luz no ar tem cadência própria (`MAPA_CADA`), mantida |
| Cenas naturais, com a malha da frente mundo (`ead620c`) | igual | Floresta em dois instantes: 0,94 e 0,94, com 46% da imagem mudando nos dois lados, forma 0,998. Minas: 0,60 e 0,60. Vulcão: 1,57 de perto e 1,48 de longe; o que sobra é a fumaça, que é sorteada |
| Picos, dunas com arenito e geada com neve compactada, com o código final | igual | Picos 2,08 de perto e 1,53 de longe; dunas 1,87; geada 1,49. Os mesmos blocos nos mesmos lugares; sobram flocos, pássaros e partículas sorteadas |
| Raios, luz no ar e brilho: `nascer`, `nascer-alta`, `crepusculo-alta` | igual | Tabela abaixo |
| Peças, itens e criaturas com as camadas novas | igual | Fotos refeitas dos dois lados: peças 0,87 de dia, 0,82 de noite, 0,73 com magia, 0,58 na mão; criaturas 2,01 de manhã e 1,10 à tarde |
| Desempenho com o vento e a lava | parcial | Com o vento, sete cenas em quatro qualidades e duas resoluções, acima do original em todas as comparadas: [ALPHA-0.2.0.md](../ALPHA-0.2.0.md). A lava não tem cena própria na medida |

## Raios de sol, cada efeito isolado

Foto com o efeito menos foto sem ele. "Soma": o que ele acrescenta à imagem, no jogo e no Godot. "1.57": a forma medida antes, na alfa.

| Cena | Efeito | Soma no jogo | Soma no Godot | Forma | 1.57 |
|---|---|---|---|---|---|
| `nascer` | raios | 7,32 | 7,34 | 0,993 | - |
| `nascer` | luz no ar | 7,22 | 7,24 | 0,986 | - |
| `nascer` | brilho | 2,38 | 2,41 | 0,985 | - |
| `nascer-alta` | raios | 8,88 | 8,78 | 0,997 | 0,975 |
| `nascer-alta` | luz no ar | 6,56 | 6,55 | 0,988 | 0,851 |
| `nascer-alta` | brilho | 1,79 | 1,78 | 0,983 | 0,809 |
| `crepusculo-alta` | raios | 2,46 | 2,45 | 0,994 | 0,727 |
| `crepusculo-alta` | luz no ar | 20,46 | 20,42 | 0,997 | 0,957 |
| `crepusculo-alta` | brilho | 0,41 | 0,42 | 0,966 | 0,308 |

Imagem inteira: 1,54 no `nascer`, 2,07 no `nascer-alta` e 2,32 no `crepusculo-alta`; na 1.57 eram 3,41, 4,10 e 4,84.

Parte da melhora é da medida, não do desenho: antes, o relógio corria entre uma foto e outra (nuvens, capim) e cada lado lia o ponto de nascer num instante da queda, até um centímetro de diferença. Agora o instante e o lugar são os mesmos dos dois lados (`lado-sol.mjs`).

## Para quem juntar

`godot/gerado/` não vai no git, e os números das camadas mudaram. Na ordem: `ferramentas/texturas.mjs`, `corpo/partes.mjs`, `corpo/icones.mjs`, `ar/partes.mjs`, `ferramentas/cenas-menu.mjs`, `ferramentas/dados.mjs`, `ferramentas/modelos.mjs`, `ferramentas/mundo.mjs`, `ar/gabarito.mjs`, `ar/vitrine.mjs` e `ferramentas/vez.mjs leve importa`. Textura nova com malha antiga, ou o contrário, sai com bloco trocado.

**As cenas do menu guardam o número da textura já resolvido.** `juntar.sh` traz `gerado/tela` da pasta da frente tela, e lá elas ainda são as da 1.57: lidas com as texturas novas, as árvores do bosque saem com cogumelo, trevo e junco. Refazer com `node godot/ferramentas/cenas-menu.mjs` depois das texturas.

## Achado no original

`P.arenito` existe duas vezes: a do Sandworm (`20-chefes.texturas.js`) e a do bloco novo (`90-blocos.texturas.js`), que é lida depois e vence. Na 1.61, a pele do Sandworm passou a usar as faixas do arenito. O porte repete isso, por ser a referência; se não foi de propósito, o conserto é no original.
