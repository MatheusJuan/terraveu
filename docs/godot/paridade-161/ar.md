# Paridade 1.61: imagem

Original: `git diff 150dabf..8fc1906 -- src/render.js src/plantas-texturas.js src/lava-textura.js src/minerio-textura.js src/frentes/90-blocos.texturas.js`. A função `iluminar()` não mudou entre as duas versões: o que mudou na luz é o que está na tabela.

Fotos de 0 a 255, na mesma câmera, hora e instante. "Vitrine": blocos arrumados à mão e malhados pelo próprio jogo (`godot/ar/vitrine.mjs`), com os mesmos bytes nos dois lados, para a foto comparar só sombreador e textura. "Forma": correlação do que muda entre dois instantes, 1 = o mesmo desenho.

| Item | Estado | Prova ou falta |
|---|---|---|
| Texturas: 252 camadas, eram 230 | igual | 196 refeitas no Node e iguais ao Edge, byte a byte; 56 vêm do canvas do jogo. Contra as 230 antigas, por nome: 151 idênticas, 16 mudaram de propósito e 63 só no grão, que o jogo sorteia pelo número da camada |
| Lava: `uLava` e `uLava2` | igual | Vitrine: 0,76 de dia e 0,67 de noite. Entre dois instantes, 11,6% da imagem muda nos dois lados, forma 1,000 |
| Barro perto da lava | igual | A mesma vitrine, com barro a cada distância |
| Risca de capim na base da parede | igual | Vitrine do barranco, de raspão: 0,69 |
| Capim em três alturas | igual | Vitrine: 0,75 |
| Veios com pontinhos, minérios e cristais em duas versões | igual | Vitrine: 1,35 de dia, 0,68 de noite |
| Arenito, folhas caídas, ardósia, obsidiana, neve compactada | igual | Vitrine: 0,89 |
| Vento nas árvores (`vB` 8 a 23) | igual | Vitrine em dois instantes: 0,80 e 0,80; 19,0% da imagem muda nos dois lados, forma 0,999 |
| Vento na sombra das copas (Alta e Ultra) | igual | Vitrine de cima, em dois instantes: 1,86 e 1,83, forma 0,983 |
| Peça sólida (`vB` 3): trilho, vagonete e cristais gigantes | igual | Vitrine: 0,84 de dia, 0,70 com a lanterna, 0,69 de perto, 0,65 à tarde |
| `sombraCada` 2 na Alta | de fora | O porte usa a sombra do motor, refeita a cada quadro. O mapa que serve à luz no ar tem cadência própria (`MAPA_CADA`), mantida |
| Cenas naturais: vulcão de perto e de longe, duas minas, floresta em dois instantes | falta | As fotos do jogo estão tiradas; as do Godot dependem da malha da frente mundo |
| Raios, luz no ar e brilho: `crepusculo-alta`, `nascer`, `nascer-alta` | falta | Idem. `lado-sol.mjs` agora para o vento no mesmo instante dos dois lados: sem isso, a copa anda entre a foto com o efeito e a foto sem ele |

## Para quem juntar

`godot/gerado/` não vai no git, e os números das camadas mudaram. Na ordem: `ferramentas/texturas.mjs`, `corpo/partes.mjs`, `corpo/icones.mjs`, `ar/partes.mjs`, `ferramentas/modelos.mjs`, `ferramentas/mundo.mjs`, `ar/gabarito.mjs`, `ar/vitrine.mjs` e `ferramentas/vez.mjs leve importa`. Textura nova com malha antiga, ou o contrário, sai com bloco trocado.

## Achado no original

`P.arenito` existe duas vezes: a do Sandworm (`20-chefes.texturas.js`) e a do bloco novo (`90-blocos.texturas.js`), que é lida depois e vence. Na 1.61, a pele do Sandworm passou a usar as faixas do arenito. O porte repete isso, por ser a referência; se não foi de propósito, o conserto é no original.
