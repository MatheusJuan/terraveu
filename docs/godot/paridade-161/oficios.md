# Paridade 1.61: mãos, corpo e ícones

Original: `git diff 150dabf..8fc1906 -- src/maos.js src/jogo.js`. Porte: `godot/corpo/maos.gd` e `godot/corpo/corpo.gd`.

| Item | Estado | Prova ou falta |
|---|---|---|
| `MOVIMENTOS`, `suaveG` e `poseAtaque` | igual | Os seis golpes, 41 instantes, dois tempos de preparo, contra o Node. A tabela vem do jogo, por `partes.mjs` |
| Golpe em primeira pessoa: mão vazia, cinco ferramentas, multiferramenta | igual | 309 casos em até 11 instantes de cada golpe, matriz por matriz. Inclui a multiferramenta minerando, em que vale o feixe, e item comum na mão, que mantém o balanço antigo |
| Rastro da lâmina, com os novos limites | igual | Nos mesmos casos: 65 com rastro |
| Golpe em terceira pessoa | igual | 11 armas, o golpe inteiro, 7 instantes de cada |
| `forcaDoGolpe` | igual (não aparece) | O original calcula e passa a `desenharViajante`, que não usa o valor: o corpo segue só `J.golpe`. Portar criaria um efeito que o jogo não tem |
| Trilho e vagonete na mão e no chão | igual | 4 casos, peça por peça, e foto |
| Ícones do trilho e do vagonete | igual | Tirados do próprio jogo por `icones.mjs`, que não mudou. Todo item abre o seu no Godot |
| As mãos num golpe jogado, com o `J.atq` do jogador | parcial (visto na cena) | Três cliques com cada uma das sete armas: sequência certa, a mão sai e volta ao mesmo lugar, rastro só nas ferramentas. Cadência, dano, som e trava no impacto têm a prova da frente jogador |
| Colocar trilho e vagonete no mundo | igual | Na ficha [jogador](jogador.md), nas duas direções; e pela cena, com clique: `provas/jogador_alfa.gd`, seis vezes seguidas |

Corpo inteiro: 981 casos, 8.802 desenhos, nenhuma diferença. Ofícios sobre os dados da 1.61: 46 cenas, 167.974 comparações, nenhuma diferença.

Fotos: 13 cenas lado a lado com o jogo, no impacto, em primeira e terceira pessoa. Diferença média de 0,73 a 0,99 em 255.

## Como refazer

| Passo | Comando |
|---|---|
| Tabelas | `node godot/ferramentas/dados.mjs`, `node godot/jogador/dados.mjs`, `node godot/oficios/dados.mjs` e `node godot/corpo/partes.mjs` |
| Ícones, com o navegador | `node godot/corpo/icones.mjs` |
| Gabarito | `node godot/corpo/gabarito.mjs` |
| Prova | `node godot/ferramentas/vez.mjs leve provas/oficios_corpo.gd`, com `-- golpe` para só os golpes |
| Golpe jogado | `node godot/ferramentas/vez.mjs leve provas/oficios_golpe_cena.gd`, com a branch do jogador junta |
| Fotos | `node godot/ferramentas/vez.mjs tela "node godot/corpo/golpe-lado.mjs"`, em `godot/saida/golpe-lado/lado.jpg` |

**Na junção:** `corpo.json`, `icones.gz` e `icones.json` ficam fora do Git. Sem o `corpo.json` novo, o primeiro golpe dá erro: falta a tabela `MOVIMENTOS`.
