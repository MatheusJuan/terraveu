# Paridade: jogador

Original: `src/jogo.js` e a parte de itens de `src/nucleo.js`, na 1.57.0. Porte: `godot/jogador/` e `godot/nucleo/fisica.gd`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Tabelas, fora do Git | `node godot/jogador/dados.mjs` |
| Gabarito do jogo original | `node godot/jogador/gabarito.mjs` |
| Comparação no Godot | `node godot/ferramentas/vez.mjs leve provas/jogador.gd`, com `-- cenas mira` para só algumas partes |
| Mundo regravado, de volta ao original | `node godot/jogador/gabarito.mjs volta` |

Os dois lados usam o mesmo lugar: 45 chunks feitos à mão, com parede, degrau, escada, torre, água, lava, corda, espinheiro, árvores, porta, cama, baús e máquinas, e um pedaço em x = 5000.

**Resultado:** zero diferenças no projeto inteiro, com blocos, gerador em C++, vida, aparência e telas das outras frentes, sem substituto nenhum. A prova não monta a página da tela, então `Tela_` avisa de página nula no caminho. Quatro números alterados de propósito foram todos percebidos.

## Pela cena da alfa

`provas/jogador_alfa.gd` abre a cena principal sem janela e joga por tecla e botão: criar, andar, pular, quebrar, recolher, colocar, ir a 200 blocos, com o chunk mexido saindo da memória, e voltar, salvar, reabrir, morrer e renascer. Tudo certo. `provas/jogador_solto.gd` joga ao acaso por 900 quadros, sem erro de script nem estado impossível. **Com imagem:** `provas/jogador_fotos.gd` tira doze fotos da jogada, com placa de vídeo. Vistos: HUD, contorno e lascas ao minerar, árvore do Véu tombando inteira, madeira no chão, baú abrindo, telas do baú e da mochila, laser, jetpack em terceira pessoa, fogo e tela de morte com o motivo. As fotos não foram postas lado a lado com o jogo original, e ninguém jogou ainda.

## Partida longa

`provas/jogador_partida.gd -- <sorteio> <segundos> [rapido] [tarefas]` joga pela cena, sem janela, a 60 quadros por segundo: anda, corre, mina, coloca, fabrica, come, mexe em telas, luta, usa o laser, voa, viaja, morre, renasce, derruba árvore, dorme, reabre o mundo e vai ao menu. O relógio do mundo corre mais, para atravessar dois dias. A cada 10 s anota memória, objetos, nós, chunks, criaturas, partículas e o pior quadro; no fim salva, reabre e compara.

- **Resultado, em 24/12/2026:** doze partes de 100 s, quatro de 70 a 80 s e duas de 40 s, em sorteios e sementes diferentes: 27 minutos de relógio. Nenhum erro de script, nenhuma queda, nenhum estado impossível, zero diferenças ao reabrir. Nas quatro primeiras partes de 100 s a prova não fazia renascer quem morria lutando, e uma delas passou metade do tempo assim; depois foi corrigida.
- **Vazamento achado e corrigido:** em `corpo/partes.gd` os nós só voltavam ao estoque quando o Godot desenhava. Com a janela minimizada ele não desenha (medido: 60 quadros processados, nenhum desenhado), e nasciam uns 180 nós por segundo.
- **O que sobe e para:** no mesmo ponto do ciclo, logo após reabrir, a memória vai de 308 a 330 MB com telas e fabricação, em 14 voltas, e de 325 a 347 com lutas, em 11. Nos dois casos as últimas cinco voltas ficam planas. São modelos, texturas e telas guardados para reuso.
- **Menu:** a primeira visita custa 53 MB e 860 nós, que ficam; as 16 seguintes somaram 3 MB. Reabrir o mundo 146 vezes somou 2,5 MB.
- **Engasgo que ficou:** abrir uma tela prende o jogo por 50 a 125 ms, toda vez. Avisado à frente tela.
- **Não cobre:** placa de vídeo e memória de vídeo, uma sessão contínua de mais de 100 segundos e partida de uma pessoa.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Andar, correr, agachar, pular, nadar, corda, degrau, escada, parede, queda | igual | 19 cenas, quadro a quadro. Desvio de posição menor que 1 mm perto da origem e de 1 cm em x = 5000 |
| Jetpack, voo do construtor | igual | Mesmas cenas |
| Ar, lava, fogo, espinheiro, fome, veneno, recuperação | igual | Mesmas cenas, com vida, fome e fôlego comparados |
| `ferir`, `morrer`, armadura, dificuldade, `ganhar` | igual | 80 golpes sorteados; na cena, a tela de morte mostra o motivo |
| `renascer` | igual | Lugar, vida, fome, ar, fogo e veneno. Na cena da alfa o carregamento reabre e o jogo segue |
| `mirar`, `raioCaixa` | igual | 400 raios |
| `tempoDe`, `colhe`, `faltaPara` | igual | 255 blocos com 14 ferramentas, módulos e talentos |
| `quebrar`, `derrubar`, `quedas`, árvore do Véu, `parDe` | igual | Blocos trocados e itens que caem, com o sorteio fixo em dois valores |
| `usar`, colocar bloco, porta, cama, baú, placa, lanterna de parede | igual | 22 usos |
| `minerar`, `atacar` | igual | 1.650 quadros de broca, picareta, lâmina, laser, arador e construtor; 48 ataques, conferindo o dano que chega a `Vida.ferirMob` |
| Itens e mochila: `novo`, `contar`, `guardar`, `tirar`, `clicar`, `converter`, `defesaDe`, `saque` | igual | 1.500 operações em sequência, 60 baús sorteados |
| Cliques na mochila, baú, forno, refinador e gerador | igual | 2.400 cliques, com botão direito e Shift |
| Fornalha, fogueira, refinador, geradores | igual | 480 e 400 tiques por caso |
| `Receitas.maquinas`: fornos, geradores e arbusto | igual | 200 tiques, com máquina fora do mundo carregado |
| Muda, plantação e folha de fruta que crescem | igual | `Fazenda.plantio` e `Receitas.maquinas` juntos por 375 s de jogo, 26.795 comparações: cinco culturas ao lado da água, no seco e com adubo, regadas, na chuva, cobertas e dormindo; macieira livre e bloqueada; as quatro mudas do Véu; folha de fruta e arbusto. Dois erros postos de propósito foram percebidos |
| Receitas, baús por perto, `organizar`, reparos, módulos, armadura, talentos | igual | 40 mochilas sorteadas e 19 obras |
| Bateria, laser, estilingue, comer, itens no chão, `largar`, mão esquerda | igual | Quadro a quadro |
| `abrigo` | igual | Quatro casos |
| `dormir`, `adormecer`, amanhecer | igual | Seis noites: de dia, livre, hostil perto e longe, manso perto e madrugada |
| `tingir` | igual | Em pé e agachado, com a aparência da frente oficios |
| `salvar`, `carregar`, importar, exportar | igual | Quatro mundos exportados pelo original, abertos e regravados aqui e abertos de novo no original, sem diferença. Um deles leva oito robôs, oficina, chefes e Fênix, com as frentes ligadas. Aceita `edAlto` e mundo antigo |
| Salvar sem parar o quadro, `Salvar.salvar(true)` | igual | Grava o mesmo arquivo. Num mundo com 300 chunks mexidos, segurou o quadro por 15 a 21 ms, contra 157 a 196 ms esperando o disco, na mesma volta e com a máquina ocupada |
| Recusa de arquivo quebrado, incompleto ou de versão mais nova | igual | Mesmas mensagens de `desktop/mundos.cjs`, menos a de versão, trocada na 1.61 de propósito. Nada é gravado |
| Arquivo estragado no disco | igual | A cópia `.bak` assume, e o estragado fica guardado ao lado |
| `criarMundo`, `abrirMundo` | igual | O lugar de nascer em cinco sementes e quatro gerações. Pela cena da alfa, cria, salva e reabre nas sementes 100 e “Marmota” |
| Mundo antigo: módulos, fabricador, nono espaço da barra e cama | igual | Um mundo sem esses campos, conferido no original |

## Diferenças de propósito

- **Folga da colisão:** passa de 0,0001 para 0,00000012 × distância além de 833 blocos da origem. `Vector3` tem 32 bits, e a folga original sumiria.
- **`remalhar`:** não faz nada. A troca de bloco já marca as fatias que o Godot refaz.
