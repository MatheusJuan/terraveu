# Paridade: robôs e oficina

Original: `src/frentes/30-robos-*.js` e `35-oficina-*.js`, na 1.57.0. Porte: `godot/robos/`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Tabelas e retratos, fora do Git | `node godot/ferramentas/fichas-robos.mjs dados`, `node godot/jogador/dados.mjs` e `node godot/oficios/dados.mjs` |
| Gabaritos do jogo original | `node godot/ferramentas/fichas-robos.mjs provas`, depois `tarefas`, depois `lugares` |
| Comparação no Godot, sem janela | `node godot/ferramentas/vez.mjs leve provas/robos_oficios.gd`, e o mesmo com `robos_estacao`, `robos_oficina`, `robos_especial`, `robos_vivos`, `robos_tarefas`, `robos_corpo`, `robos_regras` e `robos_telas`. Aceita partes: `-- pescador lenhador` |

Os cenários e os números esperados são os de `teste-robos.mjs` e `teste-oficina.mjs`, os testes do jogo original.

O resultado é a última linha: `robôs: N provas, 0 falhas`. Algumas (`robos_tarefas`, `robos_oficina`, `robos_vivos`, `robos_telas`) terminam e só então o Godot cai ao descarregar o script da prova (saída 139). O código do jogo, carregado e encerrado sem a prova, sai com 0.

Tudo foi repetido com o `Blocar.por` da frente mundo (`19c2658`). `provas/ensaio_por.gd` só entra se ele estiver vazio.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Nove modelos, com os clipes por estado | igual | Peças exportadas do jogo, erro 0 mm |
| Poses vivas: andar, trabalhar, dormir, tristeza, rosto | igual | 5.520 matrizes de junta, maior diferença 0,000008 |
| Caminho: andar, voar, porta, degrau, queda | igual | 219 de 220 trajetos iguais no terreno do jogo; o outro é empate de custo. A busca é feita aos poucos, para não travar o quadro |
| Escavador, Construtor e Carregador | igual | Mesma sequência de tarefas do jogo (365 em seis cenas), mesmo mapa final em 9.375 blocos por cena, mesmos baús. Um empate exato de distância no piso troca a ordem, não o resultado |
| Escavador: escada, água, trilho, árvore, adamante, queda | igual | 11 provas |
| Pescador, Lenhador, árvores do Véu, replantio | igual | 19 provas; mudas crescem com o tempo do jogo |
| Semeador: colher, plantar, regar, encher, área | igual | 12 provas |
| Cuidador: tosar, tratar, criar, recolher, bicho desconhecido | igual | 10 provas |
| Sentinela: seguir, lutar, chefe, camuflagem, cair, pulo a jato | igual | 11 provas |
| Explorador: farol, sonar, lanterna, voltar | igual | 6 provas |
| Bateria, gerador, célula, bloqueio, soterramento | igual | 10 provas |
| Pôr, marcar área, origem, destino e baú com o clique; limite de seis; recolher; quebrar a estação | igual | 14 provas pelo botão direito |
| Salvar e reabrir no meio do trabalho | igual | 15 momentos e 24 modos: nada some nem duplica |
| Mundo sem robôs, mundo da 1ª leva, robô desconhecido | igual | 4 provas |
| Pesquisa, receitas, planta 5 × 5 e curso da garra | igual | 1.221 comparações com o jogo |
| Terminal, estudo, registro, mesa, garra, quatro encaixes | igual | 24 provas |
| Despertar e primeiro dia dos nove | igual | 11 provas |
| Dezoito especializações: pôr, trocar, tirar, falhar no ar | igual | 15 provas |
| Ganho e perda de cada especialização | igual | Contra os números medidos no jogo: contagens exatas; tempos com folga de até 5%, porque o robô pensa em intervalos sorteados |
| Registro no primeiro baú de ruína, mina e vila | igual | 1.468 pontos do gerador, com a resposta do jogo |
| Telas do robô, pesquisa, mesa, especialização e nome: textos, botões, arrastar, Shift + clique | igual | 36 provas com cliques na página da frente tela, mais os 27 robôs em 24 estados, sempre dentro da janela de 1280 × 720 |
| Telas: aparência | parcial | HTML e CSS do jogo; falta comparar imagem |
| Tela do robô aberta, por quadro | parcial | 0,4 ms parada e 11 ms no quadro em que a bateria muda de número (traçado da página), sem janela |
| Desenho na cena: robôs, peças, terminal, mesa, garra, marcas, tiros, farol | parcial | Farol conferido pela conta; falta comparar imagem |
| Sons | parcial | Chamados nos mesmos momentos; dependem da frente tela |
| Custo por quadro com seis robôs | falta | |
