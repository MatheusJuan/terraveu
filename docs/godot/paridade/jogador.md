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

`provas/jogador_alfa.gd` abre a cena principal sem janela e joga por tecla e botão: criar, andar, pular, quebrar, recolher, colocar, ir a 200 blocos e voltar, salvar, reabrir, morrer e renascer. Só o renascer falha, pelo motivo da tabela. `provas/jogador_solto.gd` joga ao acaso por 900 quadros: em duas sementes, numa cópia com o conserto do carregamento, sem erro de script nem estado impossível, com 7 mortes, 35 trocas de bloco e até 23 criaturas. Sem o conserto a prova acusa logo na primeira morte. Ao fechar, o Godot cai (código 139) quando as frentes magia e vida estão ligadas: vale a última linha, não o código de saída. 

**Com imagem:** `provas/jogador_fotos.gd` tira doze fotos da jogada, com placa de vídeo. Vistos: HUD, contorno e lascas ao minerar, árvore do Véu tombando inteira, madeira no chão, baú abrindo, telas do baú e da mochila, laser, jetpack em terceira pessoa, fogo e tela de morte com o motivo. A última mostra o carregamento parado em 0% ao renascer. As fotos não foram postas lado a lado com o jogo original, e ninguém jogou ainda.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Andar, correr, agachar, pular, nadar, corda, degrau, escada, parede, queda | igual | 19 cenas, quadro a quadro. Desvio de posição menor que 1 mm perto da origem e de 1 cm em x = 5000 |
| Jetpack, voo do construtor | igual | Mesmas cenas |
| Ar, lava, fogo, espinheiro, fome, veneno, recuperação | igual | Mesmas cenas, com vida, fome e fôlego comparados |
| `ferir`, `morrer`, armadura, dificuldade, `ganhar` | igual | 80 golpes sorteados; na cena, a tela de morte mostra o motivo |
| `renascer` | parcial | Lugar, vida, fome, ar, fogo e veneno iguais. Na cena da alfa o mundo não volta a ficar pronto e o jogo congela: falta uma troca em `terreno.gd` e outra em `alfa.gd`, já testadas e enviadas à coordenação |
| `mirar`, `raioCaixa` | igual | 400 raios |
| `tempoDe`, `colhe`, `faltaPara` | igual | 255 blocos com 14 ferramentas, módulos e talentos |
| `quebrar`, `derrubar`, `quedas`, árvore do Véu, `parDe` | igual | Blocos trocados e itens que caem, com o sorteio fixo em dois valores |
| `usar`, colocar bloco, porta, cama, baú, placa, lanterna de parede | igual | 22 usos |
| `minerar`, `atacar` | igual | 1.650 quadros de broca, picareta, lâmina, laser, arador e construtor; 48 ataques, conferindo o dano que chega a `Vida.ferirMob` |
| Itens e mochila: `novo`, `contar`, `guardar`, `tirar`, `clicar`, `converter`, `defesaDe`, `saque` | igual | 1.500 operações em sequência, 60 baús sorteados |
| Cliques na mochila, baú, forno, refinador e gerador | igual | 2.400 cliques, com botão direito e Shift |
| Fornalha, fogueira, refinador, geradores | igual | 480 e 400 tiques por caso |
| `Receitas.maquinas`: fornos, geradores e arbusto | igual | 200 tiques, com máquina fora do mundo carregado |
| Muda, plantação e folha de fruta que crescem | parcial | `Receitas.maquinas` conta o tempo e chama a frente oficios, que prova o resto |
| Receitas, baús por perto, `organizar`, reparos, módulos, armadura, talentos | igual | 40 mochilas sorteadas e 19 obras |
| Bateria, laser, estilingue, comer, itens no chão, `largar`, mão esquerda | igual | Quadro a quadro |
| `abrigo` | igual | Quatro casos |
| `dormir`, `adormecer`, amanhecer | igual | Seis noites: de dia, livre, hostil perto e longe, manso perto e madrugada |
| `tingir` | igual | Em pé e agachado, com a aparência da frente oficios |
| `salvar`, `carregar`, importar, exportar | igual | Quatro mundos exportados pelo original, abertos e regravados aqui e abertos de novo no original, sem diferença. Um deles leva oito robôs, oficina, chefes e Fênix, com as frentes ligadas. Aceita `edAlto` e mundo antigo |
| Salvar sem parar o quadro, `Salvar.salvar(true)` | igual | Grava o mesmo arquivo. Num mundo com 300 chunks mexidos, segurou o quadro por 15 a 21 ms, contra 157 a 196 ms esperando o disco, na mesma volta e com a máquina ocupada |
| Recusa de arquivo quebrado, incompleto ou de versão mais nova | igual | Mesmas mensagens de `desktop/mundos.cjs`. Nada é gravado |
| Arquivo estragado no disco | igual | A cópia `.bak` assume, e o estragado fica guardado ao lado |
| `criarMundo`, `abrirMundo` | igual | O lugar de nascer em cinco sementes e quatro gerações. Pela cena da alfa, cria, salva e reabre nas sementes 100 e “Marmota” |
| Mundo antigo: módulos, fabricador, nono espaço da barra e cama | igual | Um mundo sem esses campos, conferido no original |

## Diferenças de propósito

- **Folga da colisão:** passa de 0,0001 para 0,00000012 × distância além de 833 blocos da origem. `Vector3` tem 32 bits, e a folga original sumiria.
- **`remalhar`:** não faz nada. A troca de bloco já marca as fatias que o Godot refaz.
