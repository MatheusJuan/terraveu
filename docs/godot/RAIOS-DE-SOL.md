# Raios de sol no Godot: o que faltava e o que mudou

Prévia de 24/12/2026, separada da candidata `ca1b9c7`, que continua como estava. Base de comparação: Three.js 1.57.0, mesma semente, posição, câmera, hora e qualidade.

## O que estava errado

A matriz dizia "Raios de sol: igual", e não era verdade. A foto que sustentava isso não tinha árvores, e a média da imagem inteira escondia o defeito.

1. **O sol virava um clarão com o dobro do tamanho.** Raios e luz no ar entravam na cena antes do brilho do motor, que os borrava de novo. No original, eles entram depois.
2. **A luz no ar não conhecia o sol.** Ela perguntava só a altura de cada coluna de blocos, até 31 blocos. Copas e troncos não recortavam nada, e barrancos ganhavam listras escuras.
3. **Copas ao longe ficavam acesas contra o sol,** porque a sombra do motor acabava a 120 blocos.
4. **O sol atrás do morro atravessava** a borda do mundo carregado.

## Como ficou

- Um mapa de sombra visto do sol, como o do jogo, com terreno, criaturas e peças; na Alta e na Ultra, também as copas.
- Raios a um quarto da resolução, luz no ar à metade e bloom em cinco níveis, na mesma ordem do original.
- Por qualidade: a Baixa tem raios e não tem luz no ar; Média, Alta e Ultra têm os dois, com mais passos a cada nível. "Luz volumétrica" nas opções liga e desliga a luz no ar.

## Quanto cada efeito soma à imagem, isolado

| Cena | Raios: original e Godot | Luz no ar: original e Godot | Bloom: original e Godot |
|---|---|---|---|
| Nascer, Média | 6,97 e 6,93 | 7,26 e 7,21 | 2,42 e 2,48 |
| Nascer, Alta | 8,49 e 8,40 | 6,57 e 6,56 | 1,76 e 1,78 |
| Crepúsculo, Média | 3,51 e 3,51 | 25,21 e 25,22 | 0,64 e 0,65 |
| Crepúsculo, Alta | 2,47 e 2,46 | 20,98 e 21,03 | 0,47 e 0,42 |
| Sol às costas, Alta | 0 e 0 | 1,81 e 1,83 | 2,50 e 2,45 |

## Custo, de frente para o sol

Intel UHD, máquina parada, candidata anterior contra a versão nova, uma volta de oito segundos por cena.

| | Antes | Agora |
|---|---|---|
| Média, 1280 × 720 | 90 FPS | 86 FPS |
| Média, 1920 × 1080 | 57 FPS | 54 FPS |
| Alta, 1920 × 1080 | 44 FPS | 48 FPS |

Fora do sol, a perda ficou entre 3% e 10% na Média, e na Alta foi de 9% a menos a 14% a mais. Depois dessa medida entrou a correção do item 4, que não foi medida sozinha. Uma comparação nova com o original foi descartada, porque outras tarefas rodavam ao mesmo tempo.

## O que ainda difere

- Um fio claro no topo de algumas copas, na Alta e na Ultra: é a sombra do motor.
- Com o sol atrás do morro, a luz no ar soma 3,90 contra 4,20 na Média.
- O mapa do sol é refeito a cada quatro quadros na Média, três na Alta e dois na Ultra.
- Nuvens e capim aparecem em outro instante do vento nas fotos.

## Provas

- Executável, com teclado e mouse: 36 de 36 em quatro de cinco mundos sorteados. No quinto, só havia basalto da cratera em volta, e a prova não achou chão que a ferramenta inicial quebrasse.
- Criaturas, chefes, robôs, telas, clima e viagem pela cena principal: certos.
- As capturas 1 vieram do executável, em 1920 × 1080; as de 2 a 5, do projeto, em 1280 × 720.
