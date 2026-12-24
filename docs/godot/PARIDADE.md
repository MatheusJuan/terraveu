# Matriz de paridade

Gerada por `node godot/ferramentas/paridade.mjs` a partir das fichas em [paridade/](paridade/). Referência: 1.57.0 (`150dabf`). `igual` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
| [mundo](paridade/mundo.md) | 11 | 2 | 0 | 0 |
| [ar](paridade/ar.md) | 20 | 4 | 1 | 0 |
| [jogador](paridade/jogador.md) | 24 | 2 | 0 | 0 |
| [oficios](paridade/oficios.md) | 20 | 3 | 0 | 0 |
| [vida](paridade/vida.md) | 18 | 3 | 0 | 0 |
| [veu](paridade/veu.md) | 12 | 3 | 0 | 1 |
| [magia](paridade/magia.md) | 22 | 4 | 0 | 0 |
| [robos](paridade/robos.md) | 27 | 6 | 0 | 0 |
| [tela](paridade/tela.md) | 6 | 13 | 1 | 0 |
| **Total** | **160** | **40** | **2** | **1** |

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
| oficios | Construtor: cliques, arrasto, faixas e clima | parcial | Cliques de verdade na página. Os valores esperados foram lidos do código do original, não gerados por ele. Pela cena: tecla E, vagas 1 a 9, busca escrita no teclado e X |
| oficios | Personagem: cor livre, arrastar e setas para girar, movimento reduzido | parcial | Pela cena, com mouse e teclado: o seletor abre e a cor muda, 50 pixels giram 0,6 radiano, cada seta gira 15 graus. A cor livre abre o seletor do Godot, não o do sistema. O Godot não informa a preferência por movimento reduzido: a prévia sempre gira |
| oficios | Letreiros sobre o mundo, medidor da pesca, fala escrita aos poucos | parcial | Vistos em foto (`provas/oficios_telas.gd`), sem comparação com o original |
| vida | Desenho dos cardumes e das aves | parcial | Mesma conta do original, sem comparação de imagem |
| vida | Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| vida | Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| veu | Espera, fuga, recompensa pendente, salvar e reabrir | parcial | provado no Godot e pela cena, sem comparar com o Node |
| veu | `CH_arenaEm` | parcial | usa a toca, os sinos e as arenas de `CH_arenas`; sem comparação ponto a ponto |
| veu | Efeitos na areia, tremor e marcas | parcial | mesmos sorteios e mesmo teto de 320 torrões por quadro: o corte só pega poeira, nunca o torrão que fere; imagem só vista em foto |
| veu | Presa e Manto: ícone, mão e corpo | fora daqui | frentes ofícios e ar |
| magia | Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| magia | Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`, da frente tela. Ninguém ouviu |
| magia | Aparência da Fênix, do ovo, do magma e do fogo | parcial | Três vistas com câmera e hora das aprovadas: cor média a no máximo 9 em 255. A diferença ponto a ponto não serve de medida, porque o voo é sorteado e a ave está noutro lugar |
| magia | Sinal da cratera de longe: brasa, fumaça e garras de pedra | parcial | Vista de 138 blocos, com a câmera do vídeo aprovado, comparada a olho |
| robos | Telas: aparência | parcial | Cinco telas ao lado das fotos do jogo (Serrador, pesquisa, montagem, mesa, especialização): mesmo traçado, texto e cor. Falta a página tratar `filter`: o retrato do projeto trancado deveria ficar quase cinza (frente tela avisada) |
| robos | Tela do robô aberta, por quadro | parcial | 0,4 ms parada e 11 ms no quadro em que a bateria muda de número (traçado da página), sem janela |
| robos | Desenho na cena: nove robôs parados, trabalhando e dormindo, rostos, estação | parcial | Fotos na alfa, sem foto do jogo na mesma pose para pôr ao lado; formas e poses são as exportadas e provadas acima: `node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs nove,mesa,marcas,telas,custo robos_foto"` |
| robos | Área marcada no chão, área recusada em laranja e tiros da Sentinela | parcial | Fotos na alfa; não há foto do jogo para pôr ao lado |
| robos | Sons | parcial | Chamam os mesmos `Som.tom`, `Som.chiado` e `Som.efeito`, com os mesmos números, mas as provas rodam mudas: ninguém ouviu |
| robos | Custo com seis robôs à vista | parcial | Não comparado com o original. No processador, 0,3 ms para simular os seis e 1,5 ms para desenhar, com dois trabalhando. O quadro mediano não muda (30,3 e 30,4 ms na UHD, em Média), mas ali quem segura é a placa de vídeo. Pior quadro de um robô trabalhando um minuto: de 1 a 16 ms, na derrubada de uma árvore (`provas/robos_custo.gd`) |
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
