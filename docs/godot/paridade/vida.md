# Paridade: vida

Original: criaturas de `src/jogo.js`, `src/frentes/10-fauna*`, `src/frentes/50-biomas*` e o desenho em `src/bichos.js`, `src/hostis.js` e `src/modelos.js`, na 1.57.0. Porte: `godot/vida/`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Modelos, fora do Git | `node godot/ferramentas/modelos.mjs`, depois `node godot/ferramentas/vez.mjs leve importa`, e `node godot/vida/dor.mjs` |
| Gabarito | `node godot/vida/gabarito.mjs veu` e `node godot/vida/gabarito-serpente.mjs` |
| Comportamento | `node godot/ferramentas/vez.mjs leve provas/vida.gd`, com `-- lobo ver` para uma só, mostrando onde a conta se separa |
| Nascimento | `... leve provas/vida_nasce.gd` |
| Boneco e clipes | `... leve provas/vida_boneco.gd` |
| Serpente | `... leve provas/vida_serpente.gd` |
| Juntas de todos os modelos | `... leve roteiros/conferir_modelos.gd` |
| Na alfa de verdade | `... leve provas/vida_alfa.gd` |
| Foto dos dois lados | `node godot/ferramentas/vez.mjs tela "node godot/vida/lado.mjs"`: folha em `godot/saida/vida/lado.jpg` e diferença em `diferenca.json` |

O gabarito roda o jogo original no Node, com sorteio de semente fixa e as contas em 32 bits. O Godot refaz a mesma cena e compara posição, giro, vida, golpe, dano, sons pedidos, itens e **quantos sorteios foram feitos**. Trocar dois números de propósito derrubou 6 de 16 cenas: a prova pega erro.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| `criarMob`, `ferirMob`, `mobs`, veneno, fogo, lava, sol, medo, bando | igual | 104 cenas de 5 s, 26 criaturas, duas sementes, jogador passando e jogador que chega e bate. Desvio 0,0000 |
| Morte, itens que caem, experiência | igual | As mesmas 104 cenas, até matar |
| Bolim, Pipoco, Galhudo, Espreita, Lascado, Cascudo, Lúmia | igual | 4 cenas cada |
| Onze da fauna | igual | 4 cenas cada |
| Oito dos biomas | igual | 4 cenas cada |
| `lugarEm`, `povoar`, tetos, 10 e 16 hostis | igual | 2.563 nascimentos em onze lugares, de dia e de noite, na mesma ordem e no mesmo ponto, com os inimigos do Véu na disputa |
| Busca própria de eremita, morcego, sanguessuga e serpente | igual | Nas mesmas levas. A serpente quase não aparece nelas: depende de tempo no mar |
| `povoarSumidouro` (Lúmias) | igual | Nas mesmas levas, dentro de um sumidouro |
| Fujão que brota de um cogumelo do mundo | igual | 52 fujões em 252 cogumelos de três lugares: os mesmos blocos nos dois |
| Peixes, aves e criação: regra | de ofícios | Ver `oficios.md`. Aqui, `BI_ondeLume`, `BI_pescouLume` e o desenho |
| Modelos: forma, textura, juntas | igual | Os 24 GLB desta frente, em cinco instantes de cada clipe, a menos de 2 mm. Na salamandra assustada a labareda difere em até 2 cm |
| `Boneco`: clipe por estado | igual | 55 estados das 25 criaturas com modelo tocam o clipe certo |
| Corpo da serpente pelo rastro | igual | Gomo a gomo contra a pose do jogo, 0,1 mm |
| Cabeça da coruja | igual * | A varredura solta bate na foto. O asterisco: quando ela acompanha quem passa, só foi portada, sem foto |
| Encolher de dor e o vermelho de quem apanha | igual | A diferença de cada junta vem da pose do jogo (`node godot/vida/dor.mjs`), somada ao clipe |
| Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| Bolim tosado e os três cogumelos do fujão | igual * | Tosado e cogumelo azul iguais na foto. O asterisco: os outros dois cogumelos não foram fotografados |
| Asa e nadadeira que acendem contra o sol | igual | Mariposa, morcego e serpente na foto. A junta espelhada mostra a face de dentro, como no jogo |
| As 30 criaturas vivas na alfa | igual | `provas/vida_alfa.gd`: nascem, andam, são feridas, morrem e soltam itens no mundo de verdade, sem erro de script |
| Aparência de 24 criaturas e da Lúmia | igual * | 26 fotos aos pares (o Bolim também tosado), com mesmo ponto, câmera, hora e instante da pose. Forma, cor, textura e pose batem a olho. O asterisco é da luz, não das criaturas: ver abaixo. O peixe-lume e os quatro do Véu não foram fotografados aqui |
| Sons das criaturas | depende do som | Pedidos com os números do original |

## O que a foto ainda mostra de diferente

A diferença média por pixel é de 9,6 em 255 no meio da foto, onde está a criatura, e de 7,8 no resto. O que se vê a olho são três coisas da luz geral, fora desta frente:

- a imagem do Godot sai 3,9% mais escura, no cenário e na criatura, e isso sozinho responde por mais da metade da diferença;
- o clarão em volta do que tem luz própria é mais fraco: olho do lobo, mancha da mariposa, casco do cascudo;
- a sombra das criaturas tem a borda mais dura.

A nadadeira da serpente aparece em outra fase da batida. É da foto: a fase acumula por quadro, e cada lado rodou um número diferente deles.

## Ainda em aberto

- Fechar o programa depois de uma vigia ter vivido no mundo derruba o processo (saída 139), já com o jogo salvo. Vulto, cisma, Bolim e o povoamento sozinhos saem com 0. Está com a frente veu.

## Custo

Com outras oito frentes rodando na máquina, sem janela:

| O quê | Mediana | P95 |
|---|---|---|
| IA de 24 criaturas na Campina, por passo | 1,6 ms | 2,4 ms |
| IA de 35 numa caverna de cristal | 1,8 ms | 2,6 ms |
| Posar 24 perto do jogador, por quadro | 0,7 ms | |
| `povoar()` com a busca dos biomas, a cada 1,4 s | 0,6 ms | |

Acima de 26 blocos a pose anda um quadro sim, outro não; acima de 48, um a cada três.
