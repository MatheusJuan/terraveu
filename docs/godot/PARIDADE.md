# Matriz de paridade

Gerada por `node godot/ferramentas/paridade.mjs` a partir das fichas em [paridade/](paridade/). Referência: 1.57.0 (`150dabf`). `igual` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
| [mundo](paridade/mundo.md) | 11 | 2 | 0 | 0 |
| [ar](paridade/ar.md) | 20 | 4 | 1 | 0 |
| [jogador](paridade/jogador.md) | 24 | 2 | 0 | 0 |
| [oficios](paridade/oficios.md) | 16 | 5 | 0 | 0 |
| [vida](paridade/vida.md) | 18 | 3 | 0 | 0 |
| [veu](paridade/veu.md) | 11 | 4 | 0 | 1 |
| [magia](paridade/magia.md) | 22 | 4 | 0 | 0 |
| [robos](paridade/robos.md) | 25 | 4 | 0 | 0 |
| [tela](paridade/tela.md) | 6 | 13 | 1 | 0 |
| **Total** | **153** | **41** | **2** | **1** |

## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
| mundo | `Blocar.por`: árvore do Véu que perde o chão, metade de baú grande, letreiro e fogueira | parcial | Traduzido; sem comparação aqui |
| mundo | Malha depois de trocar um bloco | parcial | O jogo refaz no mesmo quadro; aqui aparece um quadro depois |
| ar | Raios e trovão | parcial | Clarão portado, sem foto. O som depende de `Som.efeito("trovao")` |
| ar | Lufadas de areia e neve | parcial | Portadas e visíveis; sem comparação própria |
| ar | Luz volumétrica | parcial | Mesma conta; a sombra vem do mapa do céu, e não do mapa de sombra, que o Godot não empresta. Foto `tarde`. Grão igual ao do jogo, 1,0 (era 3,25) |
| ar | Brilho em volta das luzes | parcial | É o do motor, com força e pesos medidos contra as fotos. Peças acesas de noite: 2,1 (eram 3,6); de dia: 1,3 (era 1,8). O formato do halo ainda não é idêntico |
| ar | Som da chuva e do vento | falta | O ar já chama `Som.chuva(ganho, corte)` e `Som.vento(ganho, freq)`; quem toca é a frente tela |
| jogador | `renascer` | parcial | Lugar, vida, fome, ar, fogo e veneno iguais. Na cena da alfa o mundo não volta a ficar pronto e o jogo congela: falta uma troca em `terreno.gd` (mundo) e outra em `alfa.gd` (coordenação), testadas numa cópia sobre a `fbc9524` e enviadas às duas |
| jogador | Muda, plantação e folha de fruta que crescem | parcial | `Receitas.maquinas` conta o tempo e chama a frente oficios, que prova o resto |
| oficios | Viagem entre fogueiras e ida ao bioma | parcial | As contas são iguais (1 cena). No jogo, trava em "Viajando": viajar põe `J.pronto` em falso, e `base/alfa.gd` só o devolve na primeira carga do mundo. `renascer` tem o mesmo problema |
| oficios | Construtor: cliques, arrasto, faixas e clima | parcial | Cliques de verdade na página. Os valores esperados foram lidos do código do original, não gerados por ele |
| oficios | Personagem: cor livre, arrastar e setas para girar, movimento reduzido | parcial | Escrito, sem prova. A cor livre abre o seletor do Godot, não o do sistema. O Godot não informa a preferência por movimento reduzido: a prévia sempre gira |
| oficios | Letreiros sobre o mundo, medidor da pesca, fala escrita aos poucos, 1 a 9 na conversa | parcial | Vistos em foto (`provas/oficios_telas.gd`), sem comparação com o original. As teclas 1 a 9, sem prova |
| oficios | Placa, com o texto que o jogador escreve | parcial | O HTML é igual. Escrever e gravar dependem de `_por_campo`, em `tela/pagina.gd`: o campo nasce sem foco |
| vida | Desenho dos cardumes e das aves | parcial | Mesma conta do original, sem comparação de imagem |
| vida | Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| vida | Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| veu | Traços no chão: rasgo, círculo, fios | parcial | vistos em foto; falta comparar com o jogo |
| veu | Espera, fuga, recompensa pendente, salvar e reabrir | parcial | provado no Godot e pela cena, sem comparar com o Node |
| veu | `CH_arenaEm` | parcial | usa a toca, os sinos e as arenas de `CH_arenas`; sem comparação ponto a ponto |
| veu | Efeitos na areia, tremor e marcas | parcial | mesmos sorteios e mesmo teto de 320 torrões por quadro: o corte só pega poeira, nunca o torrão que fere; imagem só vista em foto |
| veu | Presa e Manto: ícone, mão e corpo | fora daqui | frentes ofícios e ar |
| magia | Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| magia | Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`, da frente tela. Ninguém ouviu |
| magia | Aparência da Fênix, do ovo, do magma e do fogo | parcial | Três vistas com câmera e hora das aprovadas: cor média a no máximo 9 em 255. A diferença ponto a ponto não serve de medida, porque o voo é sorteado e a ave está noutro lugar |
| magia | Sinal da cratera de longe: brasa, fumaça e garras de pedra | parcial | Vista de 138 blocos, com a câmera do vídeo aprovado, comparada a olho |
| robos | Tela do robô aberta, por quadro | parcial | 0,4 ms parada e 11 ms no quadro em que a bateria muda de número (traçado da página), sem janela |
| robos | Desenho da mesa com a garra e a peça no ar, marcas no chão, tiros | parcial | Contas do jogo; falta foto |
| robos | Custo com seis robôs à vista | parcial | Não comparado com o original. Quadro mediano de 30,3 ms sem robô e 30,4 ms com seis, na UHD, em Média. No processador: 0,5 ms para simular e de 0,2 a 0,5 ms por robô para posar e desenhar (`provas/robos_custo.gd`) |
| robos | Fechar o jogo com robôs trabalhando | parcial | A busca de caminho não guarda mais função viva. Falta o `Som` esperar a tarefa que calcula a onda: remendo entregue à frente tela |
| tela | Gerador | parcial | Escrito, sem gabarito |
| tela | Calor do laser, força do estilingue, seta de perigo, dados técnicos | parcial | Escrito, sem gabarito |
| tela | Minimapa e mapa | parcial | Moldura e opções iguais. O desenho do terreno foi visto no jogo, sem comparar ponto a ponto |
| tela | Diário e manual | parcial | A parte das missões depende da frente dos ofícios |
| tela | Personagem | parcial | Painel igual no traçado. Prévia e botões escritos, ainda não vistos no jogo |
| tela | Morte, carga, abertura, cápsula | parcial | Caixas iguais; abertura e cápsula vistas no jogo. A tela de morte, só no traçado |
| tela | Cenários do menu | parcial | As sete regiões do jogo convertidas; uma vista. Troca com dissolvência sem prova |
| tela | Logo da desenvolvedora e barra de carregamento | parcial | Escrito, sem prova: o modo de teste pula os dois |
| tela | Modo fotografia: câmera, ajustes, filtros, enquadramento, trajeto, foto | parcial | Aberto no jogo, filtro Véu e corte 2,39 vistos. O desfoque é o do Godot, não o do original. Hora do dia, bloom e foto em arquivo sem prova |
| tela | Modo fotografia: gravar vídeo | falta | O Godot não tem codificador para usar com o jogo aberto. O botão avisa |
| tela | `Som.tom`, `chiado`, `sopro` | parcial | Mesmas contas, sem comparar amostra por amostra |
| tela | Trilhas e som ambiente | parcial | Gravados do jogo em laço. A mistura no jogo não foi ouvida |
| tela | Eco de caverna | parcial | Usa a reverberação do Godot, não a sala sintética do original |
| tela | Teclado nos menus e campos de texto | parcial | Tab, Enter, Espaço e setas escritos, sem prova |
