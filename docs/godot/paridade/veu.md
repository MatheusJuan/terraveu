# Paridade: véu (inimigos do Véu e chefes)

Original: `src/frentes/70-inimigos-*.js` e `src/frentes/20-chefes*.js`, na 1.57.0. Porte: `godot/veu/`.

## Como foi provado
- **Lutas.** `node godot/ferramentas/provas-veu.mjs` roda oito lutas no jogo, no Node, e `provas/veu_lutas.gd` as refaz no Godot com o mesmo terreno, o mesmo caminho do jogador e os mesmos sorteios. Em todo quadro têm de bater o estado, o tempo nele, o número de sorteios gastos, os golpes no jogador e os recados. Resultado: 21.199 quadros iguais; lugar com até 0,1 mm de diferença, vida idêntica.
- **Poses.** As matrizes de todas as juntas, a cada 15 quadros das mesmas lutas: 44.970 juntas, diferença de até 0,02 mm. No Urso-coruja, um antebraço chega a 17 mm no quadro em que ele volta a andar.
- **Encaixe.** `provas/veu_encaixe.gd`: 24 conferências de sino, veneno, fuga, salvar no meio, recompensa pendente, ovo, modo Calmo, Manto, fio do Arauto e arena de outra frente.
- **Todas as frentes juntas.** `provas/veu_junto.gd` roda as seis criaturas sem dublê, com vida, magia e ar de verdade: 3.900 quadros, sem erro nas funções daqui. Ao fechar, o programa cai por funções anônimas guardadas nas tabelas da vida (corrigido por ela em `0e0289c`, falta a junção) e da Oficina (avisada). Só com as frentes daqui, fecha limpo.
- **Imagem.** `ferramentas/veu-lado.mjs` desenha as seis criaturas no jogo e no Godot com as mesmas matrizes, câmera e luz: metade dos pontos difere em até 1 de 255, e 95% em até 15 (o resto é a borda da sombra e a nuvem). `ferramentas/veu-foto.mjs` fotografa nove momentos das lutas no Godot, vistos a olho.

Nas lutas, as funções da frente vida (`FA_*`, `criarMob`) são dublês com a mesma conta, em `provas/veu_dubles.gd`, para o sorteio poder ser repetido.

| Item | Estado | Prova ou falta |
|---|---|---|
| Sentinela prismática: IA, pose, feixe | parcial | luta e pose iguais; o feixe é da frente magia, e a luta comparada usa só o relógio dele |
| Espreitador espectral: IA, pose, rasgo | parcial | luta e pose iguais; corpo igual em imagem; o traço do rasgo só foi visto em foto |
| Fragmento vivo: IA, pose, divisão, círculo | parcial | luta e pose iguais, inteiro e em metades; corpo igual em imagem; o traço só foi visto em foto |
| Arauto: IA, pose, fios, reforço dos aliados | parcial | luta e pose iguais; corpo igual em imagem; o traço só foi visto em foto |
| Nascimento dos quatro | parcial | as regras estão ligadas em `MOB`; quem sorteia é `Vida.povoar`, ainda não testado junto |
| Sandworm: curvas, corpo, quatro fases, contato, jorro, derrota | igual | duas lutas até o fim ou até a quarta fase |
| Sandworm: tempestade alonga o aviso | falta prova | depende de `Oficios.tempoEm` |
| Sandworm: derruba Bulbeira natural | falta prova | depende de `Construir.arvoreDoVeu` e `tombarDoVeu` |
| Urso-coruja: pose, três fases, rugido, gelo, salto, onda, derrota | igual | duas lutas até a derrota |
| Sino, espera, fuga, recompensa, salvar e reabrir | parcial | provado no Godot, sem comparar com o Node |
| Toca e ninho: achar, dormir, acordar | parcial | depende de `J.g.tocaDaRegiao`; testado com uma toca de prova |
| `CH_arenaEm` | parcial | outras frentes somam a delas em `CH_arenas`; toca e sino dependem de `J.g.tocaDaRegiao` e `J.g.sinosPerto` |
| Efeitos na areia, tremor e marcas | parcial | mesmos sorteios; imagem só vista em foto |
| Sons das lutas | falta | chamados nos momentos certos; mudos até a junção trazer `Som.tom`, `Som.chiado` e `Som.sopro`, já gravados pela frente tela em `bf25ed0` |
| Ícones da Presa e do Manto | fora daqui | saem com os ícones da frente ofícios |
| Presa e Manto na mão e no corpo | fora daqui | peças exportadas pela frente ar, vestidas pela frente ofícios |

## Desempenho
Só a conta da luta, em GDScript, sem desenho: inimigos de 0,1 a 0,4 ms por quadro na cena toda; Urso-coruja 0,8 ms; Sandworm 0,9 ms, com pico de 11 ms no quadro em que escolhe o golpe sobre areia nunca olhada. A pose custa de 0,1 a 0,3 ms.

## Diferenças de propósito
- Dictionary não tem getter: a vida é copiada para os pedaços do Sandworm a cada quadro, e o veneno escrito neles é recolhido em `CH_envenena`.
- As curvas de um golpe são montadas quando ele é usado, não quando é cogitado. O resultado é o mesmo.
