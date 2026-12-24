# Paridade: robôs e oficina

Original: `src/frentes/30-robos-*.js` e `35-oficina-*.js`, na 1.57.0. Porte: `godot/robos/`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Tabelas e retratos, fora do Git | `node godot/ferramentas/fichas-robos.mjs dados`, `node godot/jogador/dados.mjs` e `node godot/oficios/dados.mjs` |
| Gabaritos do jogo original | `node godot/ferramentas/fichas-robos.mjs provas`, depois `tarefas`, depois `lugares` |
| Comparação no Godot, sem janela | `node godot/ferramentas/vez.mjs leve provas/robos_oficios.gd`, e o mesmo com `robos_estacao`, `robos_oficina`, `robos_especial`, `robos_vivos`, `robos_tarefas`, `robos_corpo` e `robos_regras`. Aceita partes: `-- pescador lenhador` |

Os cenários e os números esperados são os de `teste-robos.mjs` e `teste-oficina.mjs`, os testes do jogo original.

**`Blocar.por`:** até a frente mundo entregar o dela, as provas usam `provas/ensaio_por.gd`, o `por` do original sem a malha. Com o verdadeiro no lugar, o ensaio não entra. Os itens com * precisam ser repetidos com ele.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Nove modelos, com os clipes por estado | igual | Peças exportadas do jogo, erro 0 mm |
| Poses vivas: andar, trabalhar, dormir, tristeza, rosto | igual | 5.520 matrizes de junta, maior diferença 0,000008 |
| Caminho: andar, voar, porta, degrau, queda | igual | 219 de 220 trajetos iguais no terreno do jogo; o outro é empate de custo. A busca é feita aos poucos, para não travar o quadro |
| Escavador, Construtor e Carregador | igual * | Mesma sequência de tarefas do jogo (365 em seis cenas), mesmo mapa final em 9.375 blocos por cena, mesmos baús. Um empate exato de distância no piso troca a ordem, não o resultado |
| Escavador: escada, água, trilho, árvore, adamante, queda | igual * | 11 provas |
| Pescador, Lenhador, árvores do Véu, replantio | igual * | 19 provas; mudas crescem com o tempo do jogo |
| Semeador: colher, plantar, regar, encher, área | igual * | 12 provas |
| Cuidador: tosar, tratar, criar, recolher, bicho desconhecido | igual * | 10 provas |
| Sentinela: seguir, lutar, chefe, camuflagem, cair, pulo a jato | igual * | 11 provas |
| Explorador: farol, sonar, lanterna, voltar | igual * | 6 provas |
| Bateria, gerador, célula, bloqueio, soterramento | igual * | 9 provas |
| Pôr, marcar área, origem, destino e baú com o clique; limite de seis; recolher; quebrar a estação | igual * | 14 provas pelo botão direito |
| Salvar e reabrir no meio do trabalho | igual * | 15 momentos e 24 modos: nada some nem duplica |
| Mundo sem robôs, mundo da 1ª leva, robô desconhecido | igual * | 4 provas |
| Pesquisa, receitas, planta 5 × 5 e curso da garra | igual | 1.221 comparações com o jogo |
| Terminal, estudo, registro, mesa, garra, quatro encaixes | igual * | 26 provas |
| Despertar e primeiro dia dos nove | igual * | 9 provas |
| Dezoito especializações: pôr, trocar, tirar, falhar no ar | igual * | 15 provas |
| Ganho e perda de cada especialização | igual * | Contra os números medidos no jogo: contagens exatas; tempos com folga de até 5%, porque o robô pensa em intervalos sorteados |
| Registro no primeiro baú de ruína, mina e vila | igual * | 1.468 pontos do gerador, com a resposta do jogo |
| Telas do robô, pesquisa, mesa, especialização e nome | parcial | Escritas com o HTML do jogo; a conta das opções está provada. Falta provar na página da frente tela |
| Desenho na cena: robôs, peças, terminal, mesa, garra, marcas, tiros, farol | parcial | Farol conferido pela conta; falta comparar imagem |
| Sons | parcial | Chamados nos mesmos momentos; dependem da frente tela |
| Custo por quadro com seis robôs | falta | |
