# Mundo: paridade com a 1.57.0

Gerador, luz, malha e relevo distante rodam em C++ (`godot/nativo/`), com as contas de `src/nucleo.js` na mesma ordem. O GDScript só dá a forma que o jogo espera.

| Para | Comando |
|---|---|
| Compilar a biblioteca (13 s, sem baixar nada) | `node godot/ferramentas/nativo.mjs` |
| Blocos, contra o Node | `node godot/ferramentas/nativo.mjs prova` e `node godot/provas/mundo-nativo.mjs` |
| Luz, malha e relevo distante, contra o Node | `node godot/provas/mundo-malha.mjs` (um lugar só: acrescente o nome) |
| Lugares, colunas, água, lava e `por()` | `node godot/provas/mundo-gabarito.mjs` e `vez.mjs leve provas/mundo_regras.gd` |
| `por()`, basalto e chunks protegidos | `node godot/provas/mundo-por.mjs` e `vez.mjs leve provas/mundo_por.gd` |
| Imagem, contra o jogo no Edge | `vez.mjs tela "node godot/mundo/lado.mjs --so-jogo"`, depois `--so-godot`, depois `node godot/mundo/lado.mjs --folha` |
| Abrir e correr 200 blocos | `vez.mjs tela "node godot/ar/abre.mjs provas/mundo_corrida.gd --teste [semente]"` |
| O terreno em volta do jogador | `vez.mjs leve provas/mundo_terreno.gd` |

A biblioteca fica em `godot/nativo/bin/nucleo.dll`, fora do Git. Sem ela não há mundo: o Godot avisa e diz o comando.

| Item | Estado | Como foi provado |
|---|---|---|
| Terreno, biomas, minas, cavernas, obras, árvores, sino, toca, cratera da Fênix e observatório | igual | 382 chunks de seis mundos, nas gerações 1 a 4, bloco a bloco |
| Luz do céu, quente e fria, em chunk novo e depois de uma troca | igual | Seis lugares, byte a byte |
| Malha do chunk, com árvores, plantas, água e modelos | igual | 3 milhões de vértices nos mesmos seis lugares |
| Relevo distante | igual | Os mesmos seis lugares |
| `coluna`, `cavado`, `nascer`, `arvoresDe`, `sumidouro`, `acharSumidouro` e os `*Perto` | igual | 1.264 colunas e 159 lugares de três mundos |
| Água e lava que escorrem | igual | Um balde de cada: 15 e 26 trocas, na mesma ordem, com a mesma luz |
| Água e lava que se encontram e viram basalto | igual | 60 voltas num tabuleiro com as duas, contra o jogo inteiro no Node |
| `Blocar.por`: `J.ed`, filas de água e lava, apoio, espinheiro, baú e fornalha | igual | 78 blocos postos e 4 tirados, contra o jogo inteiro no Node |
| `Blocar.por`: árvore do Véu que perde o chão, metade de baú grande, letreiro e fogueira | parcial | Traduzido; sem comparação aqui |
| Chunks protegidos (`J.protege`) | igual | Um lugar de cada frente: observatório, sino e cratera |
| Chunk que some e volta com as trocas | igual | `mundo_terreno.gd` |
| Malha depois de trocar um bloco | parcial | O jogo refaz no mesmo quadro; aqui aparece um quadro depois |
| Abrir sem esperar tudo quando a carga para por 20 s, se houver chão em volta | igual | `conferirCarga()` traduzida; `mundo_terreno.gd` para a carga de propósito, com e sem o chão em volta |

## Imagem

Oito lugares em duas sementes, na qualidade Média, em 1280 x 720, sem mão, HUD, criaturas nem partículas. O lado do jogo é o código da 1.57.0 no Edge sem janela, não o executável em Electron. Diferença por pixel, de 0 a 255, no canal que mais difere:

| Lugar | Semente | Média | Mediana | 95% dos pixels até |
|---|---|---|---|---|
| Vulcão | 100 | 1,3 | 1 | 4 |
| Geada, à noite | 2024 | 1,7 | 1 | 5 |
| Pântano tóxico | 2024 | 1,7 | 1 | 6 |
| Picos | 100 | 2,6 | 1 | 11 |
| Sumidouro | 100 | 5,4 | 1 | 20 |
| Começo | 100 | 5,4 | 2 | 19 |
| Dunas | 2024 | 6,7 | 3 | 20 |
| Praia, à tarde | 100 | 7,1 | 4 | 26 |

O relevo, as árvores e as plantas ocupam os mesmos pixels. O que sobra está nas bordas, nas ondas da água e no desenho das sombras.

Fotografados em sequência, os lugares podem mostrar chunks do lugar anterior: no jogo e aqui, o chão fica à vista até o chunk sair da memória. Para comparar um lugar, peça-o sozinho.

## Custo

Mundo novo da semente 4242, qualidade Média, pela cena da alfa, com a simulação ligada. Havia outras provas na fila e o computador não estava parado: **vale como ordem de grandeza, não como FPS.**

| | |
|---|---|
| Do pedido até jogar | 0,8 a 1,2 s, com 253 chunks gerados e 177 malhas |
| Gerar um chunk, fora do quadro | 1,2 a 1,3 ms |
| Malhar um chunk, fora do quadro | 2,4 a 2,5 ms |
| Acender um chunk, no quadro | 0,3 a 0,5 ms |
| Terreno no quadro, correndo 200 blocos | mediana de 0,5 ms, P99 de 5 a 6 ms, pior de 7,8 ms |

**Engasgos na corrida:** 46 de 1.773 quadros passaram de 50 ms, e nenhum por causa do terreno. Quem pesava era o mapa (`Cartografia.amostrar`, da frente tela), com 11 ms por chunk novo. Com a correção enviada à frente tela, nenhum quadro passou de 50 ms; o pior foi de 41 ms.
