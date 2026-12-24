# Matriz de paridade

Gerada por `node godot/ferramentas/paridade.mjs` a partir das fichas em [paridade/](paridade/). Referência: 1.57.0 (`150dabf`). `igual` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
| [mundo](paridade/mundo.md) | 10 | 2 | 1 | 0 |
| [ar](paridade/ar.md) | 20 | 4 | 1 | 0 |
| [jogador](paridade/jogador.md) | 25 | 1 | 0 | 0 |
| [oficios](paridade/oficios.md) | 13 | 4 | 0 | 0 |
| [vida](paridade/vida.md) | 14 | 4 | 0 | 0 |
| [veu](paridade/veu.md) | 2 | 9 | 3 | 2 |
| [magia](paridade/magia.md) | 20 | 4 | 0 | 0 |
| [robos](paridade/robos.md) | 21 | 4 | 1 | 0 |
| **Total** | **125** | **32** | **6** | **2** |

Sem ficha até agora: tela.

## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
| mundo | `Blocar.por`: árvore do Véu que perde o chão, metade de baú grande, letreiro e fogueira | parcial | Traduzido; sem comparação aqui |
| mundo | Malha depois de trocar um bloco | parcial | O jogo refaz no mesmo quadro; aqui aparece um quadro depois |
| mundo | Abrir sem esperar tudo quando a carga para por 20 s | falta | Não portado |
| ar | Raios e trovão | parcial | Clarão portado, sem foto. O som depende de `Som.efeito("trovao")` |
| ar | Lufadas de areia e neve | parcial | Portadas e visíveis; sem comparação própria |
| ar | Luz volumétrica | parcial | Mesma conta; a sombra vem do mapa do céu, e não do mapa de sombra, que o Godot não empresta. Foto `tarde`. Grão igual ao do jogo, 1,0 (era 3,25) |
| ar | Brilho em volta das luzes | parcial | É o do motor, com força e pesos medidos contra as fotos. Peças acesas de noite: 2,9 (eram 3,6); de dia: 1,5 (era 1,8). O formato do halo ainda não é idêntico |
| ar | Som da chuva e do vento | falta | O ar já chama `Som.chuva(ganho, corte)` e `Som.vento(ganho, freq)`; quem toca é a frente tela |
| jogador | Muda, plantação e folha de fruta que crescem | parcial | `Receitas.maquinas` conta o tempo e chama a frente oficios, que prova o resto |
| oficios | Viagem entre fogueiras e ida ao bioma | parcial | As contas são iguais (1 cena). No jogo, trava em "Viajando": viajar põe `J.pronto` em falso, e `base/alfa.gd` só o devolve na primeira carga do mundo. `renascer` tem o mesmo problema |
| oficios | Construtor: cliques, arrasto, faixas e clima | parcial | Cliques de verdade na página. Os valores esperados foram lidos do código do original, não gerados por ele |
| oficios | Letreiros sobre o mundo, barra do chefe, medidor da pesca, fala escrita aos poucos, 1 a 9 na conversa | parcial | Vistos em foto (`provas/oficios_telas.gd`), sem comparação com o original. As teclas 1 a 9, sem prova |
| oficios | Placa, com o texto que o jogador escreve | parcial | O HTML é igual. Escrever e gravar dependem de `_por_campo`, em `tela/pagina.gd`: o campo nasce sem foco |
| vida | Cabeça da coruja que acompanha quem passa | parcial | Portada, sem comparação de imagem |
| vida | Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| vida | Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| vida | Bolim tosado e os três cogumelos do fujão | parcial | Juntas ligadas pelo código, sem comparação de imagem |
| veu | Sentinela prismática: IA, pose, feixe | parcial | luta e pose iguais; o feixe é da frente magia, e a luta comparada usa só o relógio dele |
| veu | Espreitador espectral: IA, pose, rasgo | parcial | luta e pose iguais; corpo igual em imagem; o traço do rasgo só foi visto em foto |
| veu | Fragmento vivo: IA, pose, divisão, círculo | parcial | luta e pose iguais, inteiro e em metades; corpo igual em imagem; o traço só foi visto em foto |
| veu | Arauto: IA, pose, fios, reforço dos aliados | parcial | luta e pose iguais; corpo igual em imagem; o traço só foi visto em foto |
| veu | Nascimento dos quatro | parcial | as regras estão ligadas em `MOB`; quem sorteia é `Vida.povoar`, ainda não testado junto |
| veu | Sandworm: tempestade alonga o aviso | falta prova | depende de `Oficios.tempoEm` |
| veu | Sandworm: derruba Bulbeira natural | falta prova | depende de `Construir.arvoreDoVeu` e `tombarDoVeu` |
| veu | Sino, espera, fuga, recompensa, salvar e reabrir | parcial | provado no Godot, sem comparar com o Node |
| veu | Toca e ninho: achar, dormir, acordar | parcial | depende de `J.g.tocaDaRegiao`; testado com uma toca de prova |
| veu | `CH_arenaEm` | parcial | outras frentes somam a delas em `CH_arenas`; toca e sino dependem de `J.g.tocaDaRegiao` e `J.g.sinosPerto` |
| veu | Efeitos na areia, tremor e marcas | parcial | mesmos sorteios; imagem só vista em foto |
| veu | Sons das lutas | falta | chamados nos momentos certos; mudos até a junção trazer `Som.tom`, `Som.chiado` e `Som.sopro`, já gravados pela frente tela em `bf25ed0` |
| veu | Ícones da Presa e do Manto | fora daqui | saem com os ícones da frente ofícios |
| veu | Presa e Manto na mão e no corpo | fora daqui | peças exportadas pela frente ar, vestidas pela frente ofícios |
| magia | Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| magia | Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`, da frente tela. Ninguém ouviu |
| magia | Pluma: 45 s acesa, 90 s fria | parcial | A conta está provada. Falta `Jogador_.ferir` perguntar a `Fenix.FX_protege`, pedido à frente jogador |
| magia | Aparência da Fênix, do ovo, do magma e do fogo | parcial | Quatro fotos na cratera de verdade, comparadas a olho com o vídeo aprovado, sem a mesma câmera |
| robos | Telas: aparência | parcial | HTML e CSS do jogo; falta comparar imagem |
| robos | Tela do robô aberta, por quadro | parcial | 0,4 ms parada e 11 ms no quadro em que a bateria muda de número (traçado da página), sem janela |
| robos | Desenho na cena: robôs, peças, terminal, mesa, garra, marcas, tiros, farol | parcial | Farol conferido pela conta; falta comparar imagem |
| robos | Sons | parcial | Chamados nos mesmos momentos; dependem da frente tela |
| robos | Custo por quadro com seis robôs | falta |  |
