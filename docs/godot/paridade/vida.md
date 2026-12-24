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
| Cabeça da coruja que acompanha quem passa | parcial | Portada, sem comparação de imagem |
| Encolher de dor e o vermelho de quem apanha | igual | A diferença de cada junta vem da pose do jogo (`node godot/vida/dor.mjs`), somada ao clipe |
| Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| Bolim tosado e os três cogumelos do fujão | parcial | Juntas ligadas pelo código, sem comparação de imagem |
| As 30 criaturas vivas na alfa | igual * | `provas/vida_alfa.gd`: nascem, andam, são feridas, morrem e soltam itens no mundo de verdade, sem erro de script. As 26 fotografadas no terreno e conferidas a olho (`provas/vida_foto.gd`). O asterisco: falta a foto lado a lado com o jogo |
| Sons das criaturas | depende do som | Pedidos com os números do original |

## Custo

Com outras oito frentes rodando na máquina, sem janela:

| O quê | Mediana | P95 |
|---|---|---|
| IA de 24 criaturas na Campina, por passo | 1,6 ms | 2,4 ms |
| IA de 35 numa caverna de cristal | 1,8 ms | 2,6 ms |
| Posar 24 perto do jogador, por quadro | 0,7 ms | |
| `povoar()` com a busca dos biomas, a cada 1,4 s | 0,6 ms | |

Acima de 26 blocos a pose anda um quadro sim, outro não; acima de 48, um a cada três.
