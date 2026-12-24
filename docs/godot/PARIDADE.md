# Matriz de paridade

Gerada por `node godot/ferramentas/paridade.mjs` a partir das fichas em [paridade/](paridade/). Referência: 1.57.0 (`150dabf`). `igual` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
| [ar](paridade/ar.md) | 19 | 5 | 1 | 0 |
| [jogador](paridade/jogador.md) | 24 | 1 | 1 | 0 |
| [oficios](paridade/oficios.md) | 14 | 2 | 1 | 0 |
| [veu](paridade/veu.md) | 2 | 9 | 3 | 2 |
| [magia](paridade/magia.md) | 16 | 5 | 2 | 0 |
| **Total** | **75** | **22** | **8** | **2** |

Sem ficha até agora: mundo, vida, robos, tela.

## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
| ar | Raios e trovão | parcial | Clarão portado, sem foto. O som depende de `Som.efeito("trovao")` |
| ar | Lufadas de areia e neve | parcial | Portadas e visíveis; sem comparação própria |
| ar | Luz volumétrica | parcial | Mesma conta; a sombra vem do mapa do céu, e não do mapa de sombra, que o Godot não empresta. Foto `tarde`: metade dos pontos a 2 |
| ar | Sombra do sol | parcial | É a do motor, com o viés e o borrão do jogo. Escolhida numa varredura de 36 combinações contra as fotos |
| ar | Brilho em volta das luzes | parcial | É o do motor; o halo sai um pouco mais largo |
| ar | Som da chuva e do vento | falta | O ar já chama `Som.chuva(ganho, corte)` e `Som.vento(ganho, freq)`; quem toca é a frente tela |
| jogador | Muda, plantação e folha de fruta que crescem | falta provar | Chama a frente oficios |
| jogador | `criarMundo` | parcial | Cria, salva e reabre pela cena da alfa. O terreno ainda é o recorte da POC |
| oficios | Construtor: cliques e faixas (`clicarCri`, `mudarCri`, `soltarCri`) | parcial | Escrito, sem prova: no original são ouvintes de clique |
| oficios | Letreiros sobre o mundo | parcial | Escrito, sem prova: projeta pela câmera do Godot |
| oficios | Chuva e peixes na tela | falta | Chamados em `desenharVida`: `Ar.desenharChuva` e `Vida.desenharPeixes` |
| veu | Sentinela prismática: IA, pose, feixe | parcial | luta e pose iguais; o feixe é da frente magia, e a luta comparada usa só o relógio dele |
| veu | Espreitador espectral: IA, pose, rasgo | parcial | luta e pose iguais; corpo igual em imagem; o traço do rasgo só foi visto em foto |
| veu | Fragmento vivo: IA, pose, divisão, círculo | parcial | luta e pose iguais, inteiro e em metades; corpo igual em imagem; o traço só foi visto em foto |
| veu | Arauto: IA, pose, fios, reforço dos aliados | parcial | luta e pose iguais; corpo igual em imagem; o traço só foi visto em foto |
| veu | Nascimento dos quatro | parcial | as regras estão ligadas em `MOB`; quem sorteia é `Vida.povoar`, ainda não testado junto |
| veu | Sandworm: tempestade alonga o aviso | falta prova | depende de `Oficios.tempoEm` |
| veu | Sandworm: derruba Bulbeira natural | falta prova | depende de `Construir.arvoreDoVeu` e `tombarDoVeu` |
| veu | Sino, espera, fuga, recompensa, salvar e reabrir | parcial | provado no Godot, sem comparar com o Node |
| veu | Toca e ninho: achar, dormir, acordar | parcial | depende de `J.g.tocaDaRegiao`; testado com uma toca de prova |
| veu | `CH_arenaEm` | parcial | depende de `J.g.tocaDaRegiao` e `J.g.sinosPerto` |
| veu | Efeitos na areia, tremor e marcas | parcial | mesmos sorteios; imagem só vista em foto |
| veu | Sons das lutas | falta | chamados nos momentos certos; mudos até existirem `Som.tom`, `Som.chiado` e `Som.sopro` |
| veu | Ícones da Presa e do Manto | fora daqui | saem com os ícones da frente ofícios |
| veu | Presa e Manto na mão e no corpo | fora daqui | peças exportadas pela frente ar, vestidas pela frente ofícios |
| magia | Luz das magias no terreno e nas peças | parcial | A conta entrega as cinco vagas ao shader da frente ar. Vista só no chão liso das fotos |
| magia | Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| magia | Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`. Ninguém ouviu |
| magia | Pluma: 45 s acesa, 90 s fria | parcial | A conta está provada. Falta `Jogador_.ferir` perguntar a `Fenix.FX_protege`, pedido à frente jogador |
| magia | Aparência do Guardião, da Fênix e do fogo | parcial | Fotos em chão liso, comparadas a olho com as aprovadas. Sem diferença medida, e não na arena de verdade |
| magia | Observatório e cratera no mundo | falta | Nascem no gerador da frente mundo. A ponte já chama `observatoriosPerto`, `crateraEm` e `craterasPerto` |
| magia | Robô não minera nas arenas do Guardião e da Fênix | falta | Precisa de `Chefes.CH_arenas`, na frente veu |
