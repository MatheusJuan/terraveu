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
| Bloco acima de 255 no mundo aberto | igual | Na cena, com a obsidiana, número 259: colocar com clique, afastar-se até o chunk sair da memória, voltar, salvar e reabrir. Os outros quatro passam só pela prova do arquivo |

Prova inteira sobre os dados da 1.61: 17 grupos, nenhuma diferença acima da tolerância e nenhum erro de script fora de `tela/`. A prova geral não monta a página, então `Tela_` reclama disso no log; esses erros não contam.

**Pela cena,** na integração `0d79f11`, com as seis frentes juntas: criar, andar, quebrar, colocar, golpear, deitar trilho, salvar, reabrir, morrer e renascer, em duas sementes; 900 quadros ao acaso; uma partida curta com 14 tarefas. Nenhum erro de script, e agora as provas reprovam se houver um. O machado de pedra acertou 0,65 s depois do clique; a conta do original dá 0,644 s, e a diferença é de um quadro.

## Diferença de propósito

- **Recusa de mundo mais novo:** o original diz "mais nova que esta (1.61.0). Atualize o jogo antes de importar." Aqui diz "Estes mundos são da versão X do jogo original, mais nova que a 1.61.0, que esta edição acompanha." O menu mostra Alpha 0.2.0, e o número antigo confundiria. Decisão de Hualter em 24/12.
- **O formato não muda:** o campo `jogo` leva a versão do acervo, 1.61.0, e nunca a da edição.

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

**Na junção:** com a DLL ou os arquivos gerados de outra versão, o jogo abre cheio de erros de script. `juntar.sh` já traz os dois. À mão: a DLL da frente mundo, `corpo/partes.mjs`, `ferramentas/telas.mjs --pagina` e `ferramentas/texturas.mjs` (252 texturas; eram 230).
