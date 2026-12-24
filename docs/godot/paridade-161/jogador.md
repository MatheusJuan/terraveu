# Paridade 1.61: golpes, ferramentas, trilho e saves

Original: `git diff 150dabf..8fc1906 -- src/jogo.js src/nucleo.js`. Porte: `godot/jogador/`.

| Item | Estado | Prova ou falta |
|---|---|---|
| `PESO`, `armaDe`, `atacar`, `acertar`, `andarGolpe` | igual | 70 lutas quadro a quadro, 177.200 comparações: todas as armas, multiferramenta de Mk 1 a 5 e com módulo fixo, Força de 0 a 5, construtor, golpe no ar, caindo, troca de arma no meio, alvo que foge, some ou já morreu |
| Combo | igual | Segue com 1,59 s entre golpes e recomeça com 1,61 s |
| Minerar corta o golpe; a arma trava no impacto | igual | Nas mesmas lutas |
| Clique no ar também golpeia | igual | Nas mesmas lutas e na cena, com o botão do mouse |
| `J.golpe` não chega a zero durante o golpe | igual | Nas mesmas lutas |
| Velocidade e dano das ferramentas, `ferramenta` da multiferramenta | igual | As tabelas saem do próprio jogo. Tempo de quebra conferido com todos os blocos |
| `tempoDe`: 1,5 vez mais lento sem a ferramenta do bloco | igual | Mesma prova |
| Trilho e vagonete: recolher, deitar na direção do olhar, vagonete no lugar do trilho | igual | Nas duas direções, contra o original. Na cena, com clique, em duas sementes |
| Mundo da 1.57 aberto na 1.61 | igual | Feito pelo próprio jogo da 1.57.0, tirado do Git, com um de cada um dos 255 blocos. O Godot grava o mesmo arquivo que a 1.61 original, e os 256 números antigos não mudaram |
| Os cinco blocos novos (256 a 260) no arquivo salvo | igual | Colocados, trocados por antigo e vice-versa, no baú e na mochila. O original abre o que o Godot gravou, sem diferença |
| Bloco acima de 255 no mundo aberto | igual | Na cena, com a obsidiana, número 259: colocar com clique, afastar-se até o chunk sair da memória, voltar, salvar e reabrir. Os cinco, no executável, com teclado e mouse: `prova-alfa.mjs --blocos` |

Prova inteira sobre os dados da 1.61: 17 grupos, nenhuma diferença acima da tolerância e nenhum erro de script fora de `tela/`. A prova geral não monta a página, então `Tela_` reclama disso no log; esses erros não contam.

**Pela cena,** na integração `0d79f11`, com as seis frentes juntas: criar, andar, quebrar, colocar, golpear, deitar trilho, salvar, reabrir, morrer e renascer, em duas sementes; 900 quadros ao acaso; uma partida curta com 14 tarefas. Nenhum erro de script, e agora as provas reprovam se houver um. O machado de pedra acertou 0,65 s depois do clique; a conta do original dá 0,644 s, e a diferença é de um quadro.

## Partida longa com a 1.61 inteira

Na integração `94fa3da`, com tudo refeito pelo `pipeline.mjs`, sem janela. Uma sessão contínua de 5 minutos, quatro partes de 100 s com as 16 tarefas e três ciclos de 95 s, em oito sementes: 16 minutos e meio.

- **Quedas e erros de script:** nenhum. Todas fecharam sozinhas; o código 139 não apareceu.
- **Mundo:** nada se perdeu ao salvar, reabrir e passar pelo menu.
- **Nós:** 2.554 ao abrir. A primeira visita ao menu soma uns 860, do cenário, que ficam. Depois disso, 3.418 a 3.421 em sete reaberturas da sessão contínua: o terreno novo não vaza.
- **Memória, sessão contínua:** 374 MB no começo, pico de 547, 508 no fim. Nas partes de 100 s, começo de 336 a 366, pico de 518 a 526, fim de 440 a 481.
- **Ela para de subir?** Medida sempre logo após reabrir: com telas e fabricação vai de 337 a 388 em 11 voltas e fica entre 386 e 392 nas 15 seguintes. Com lutas vai de 382 a 425 em 16 e sobe só mais 6 nas 30 seguintes. Viajando, oscila de 337 a 418 sem direção. São modelos e telas guardados para reuso.
- **Mais que antes:** o mundo aberto partia de 289 MB e 1.313 nós. Agora são 13 nós por chunk, e cada bloco ocupa 4 bytes em vez de 1: pela conta, 27 MB a mais em 253 chunks.
- **Pior quadro:** 173 ms, nos primeiros 10 s. Abrir telas ainda custa de 70 a 120 ms. Três jogos rodavam juntos, então os tempos são só indicação.
- **Não cobre:** placa e memória de vídeo, e sessão de mais de 5 minutos.

## Diferença de propósito

- **Recusa de mundo mais novo:** o original diz "mais nova que esta (1.61.0). Atualize o jogo antes de importar." Aqui diz "Estes mundos são da versão X do jogo original, mais nova que a 1.61.0, que esta edição acompanha." O menu mostra Alpha 0.2.0, e o número antigo confundiria. Decisão de Hualter em 24/12.
- **O formato não muda:** o campo `jogo` leva a versão do acervo, 1.61.0, e nunca a da edição.

- **A frase cabe em 1280 x 720:** duas linhas, dentro do painel e sem encostar no botão. Medido e fotografado com 0, 1, 3, 5, 6 e 8 mundos. Com 8 o painel rola, e quem parou no botão de importar só vê o aviso rolando até o fim. O original não rola a página até o aviso; é assim lá também, pela leitura de `desktop/ponte.cjs`.

**Não verificado:** uma pessoa jogando, e a sensação do golpe com placa de vídeo.

## Como refazer

| Passo | Comando |
|---|---|
| Tabelas | `node godot/ferramentas/dados.mjs` e `node godot/jogador/dados.mjs` |
| Mundo feito pela 1.57 | `node godot/jogador/gabarito.mjs velho` |
| Gabarito | `node godot/jogador/gabarito.mjs` |
| Prova | `node godot/ferramentas/vez.mjs leve provas/jogador.gd`, com `-- golpes mundos` para só estes grupos |
| De volta ao original | `node godot/jogador/gabarito.mjs volta` |
| Pela cena | `node godot/ferramentas/vez.mjs leve provas/jogador_alfa.gd`, com `-- Marmota` para outra semente |
| Partida longa | `LIMITE=140 node godot/ferramentas/vez.mjs leve provas/jogador_partida.gd -- <sorteio> 100` |
| A recusa no menu, com fotos | O comando está no começo de `provas/jogador_recusa.gd` |

**Na junção:** com a DLL ou os arquivos gerados de outra versão, o jogo abre cheio de erros de script. `juntar.sh` já traz os dois. À mão: a DLL da frente mundo, `corpo/partes.mjs`, `ferramentas/telas.mjs --pagina` e `ferramentas/texturas.mjs` (252 texturas; eram 230).
