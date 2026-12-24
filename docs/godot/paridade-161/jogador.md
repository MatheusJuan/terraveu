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
| Os cinco blocos novos no mundo aberto | falta | Aqui o chunk ainda guarda um byte por bloco. A frente mundo está trocando; depois da junção, colocar e reabrir pela cena |

Prova inteira sobre os dados da 1.61: 16 grupos, nenhuma diferença acima da tolerância.

**Pela cena,** com as branches de ofícios e tela juntas numa cópia provisória: criar, andar, quebrar, golpear, deitar trilho, salvar, reabrir, morrer e renascer, em duas sementes; 900 quadros ao acaso; quatro partidas curtas. Nenhum erro de script, e as três provas agora reprovam se houver um. O machado de pedra acertou entre 0,649 e 0,657 s depois do clique; a conta do original dá 0,644 s, e a diferença é o quadro.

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

**Na junção:** refazer também `corpo/partes.mjs`, `ferramentas/telas.mjs --pagina` e `ferramentas/texturas.mjs`. Com os arquivos da 1.57, o golpe, o arco da recarga e o minimapa dão erro de script: são 252 texturas, e antes eram 230.
