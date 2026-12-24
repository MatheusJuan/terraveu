# Mundo: paridade com a 1.57.0

Gerador, luz, malha e relevo distante rodam em C++ (`godot/nativo/`), com as contas de `src/nucleo.js` na mesma ordem. O GDScript só dá a forma que o jogo espera.

| Para | Comando |
|---|---|
| Compilar a biblioteca (13 s, sem baixar nada) | `node godot/ferramentas/nativo.mjs` |
| Blocos, contra o Node | `node godot/ferramentas/nativo.mjs prova` e `node godot/provas/mundo-nativo.mjs` |
| Luz, malha e relevo distante, contra o Node | `node godot/provas/mundo-malha.mjs` (um lugar só: acrescente o nome) |
| Lugares, colunas, água, lava e `por()` | `node godot/provas/mundo-gabarito.mjs` e `vez.mjs leve provas/mundo_regras.gd` |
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
| Água e lava que se encontram e viram basalto | parcial | Traduzido; sem comparação com o Node |
| `Blocar.por` | parcial | Põe, anota em `J.ed` e avisa as frentes. Apoio, espinheiro, árvore do Véu, baú e fornalha estão traduzidos, sem comparação aqui |
| Chunks protegidos (`J.protege`) | parcial | Traduzido; nenhuma prova passa uma lista |
| Chunk que some e volta com as trocas | igual | `mundo_terreno.gd` |
| Malha depois de trocar um bloco | parcial | O jogo refaz no mesmo quadro; aqui aparece um quadro depois |
| Abrir sem esperar tudo quando a carga para por 20 s | falta | Não portado |

Vista rodando: `cenas/alfa.tscn`, semente 100, qualidade Média. Falta comparar lado a lado com o Electron no mesmo lugar.
