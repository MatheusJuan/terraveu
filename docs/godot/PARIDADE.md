# Matriz de paridade

Gerada por `node godot/ferramentas/paridade.mjs` a partir das fichas. [paridade/](paridade/): o jogo até a 1.57.0 (`150dabf`). [paridade-161/](paridade-161/): o que mudou de lá até a 1.61.0 (`8fc1906`). `igual` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
| [paridade/mundo](paridade/mundo.md) | 11 | 2 | 0 | 0 |
| [paridade/ar](paridade/ar.md) | 22 | 4 | 0 | 0 |
| [paridade/jogador](paridade/jogador.md) | 25 | 1 | 0 | 0 |
| [paridade/oficios](paridade/oficios.md) | 20 | 3 | 0 | 0 |
| [paridade/vida](paridade/vida.md) | 18 | 3 | 0 | 0 |
| [paridade/veu](paridade/veu.md) | 12 | 3 | 0 | 1 |
| [paridade/magia](paridade/magia.md) | 22 | 4 | 0 | 0 |
| [paridade/robos](paridade/robos.md) | 29 | 4 | 0 | 0 |
| [paridade/tela](paridade/tela.md) | 18 | 6 | 0 | 0 |
| [paridade-161/mundo](paridade-161/mundo.md) | 15 | 0 | 1 | 0 |
| [paridade-161/ar](paridade-161/ar.md) | 12 | 0 | 1 | 0 |
| [paridade-161/jogador](paridade-161/jogador.md) | 11 | 0 | 0 | 0 |
| [paridade-161/oficios](paridade-161/oficios.md) | 6 | 0 | 1 | 0 |
| [paridade-161/veu](paridade-161/veu.md) | 8 | 0 | 0 | 0 |
| [paridade-161/tela](paridade-161/tela.md) | 12 | 0 | 0 | 0 |
| **Total** | **241** | **30** | **3** | **1** |

## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
| paridade/mundo | `Blocar.por`: árvore do Véu que perde o chão, metade de baú grande, letreiro e fogueira | parcial | Traduzido; sem comparação aqui |
| paridade/mundo | Malha depois de trocar um bloco | parcial | O jogo refaz no mesmo quadro; aqui aparece um quadro depois |
| paridade/ar | Luz volumétrica | parcial | Agora pergunta ao sol de verdade: `MapaSol` refaz o mapa de sombra do jogo, com chão, copas (Alta e Ultra), criaturas e peças, e o passe tem metade da resolução, como lá. O que ela soma à imagem, isolado, com sol de frente: 7,21 contra 7,26 na Média; 6,55 contra 6,57 e 6,86 contra 6,92 na Alta; 15,9 contra 16,1 sobre a água; e no pico, com o sol no horizonte, 25,22 contra 25,21 na Média e 21,03 contra 20,98 na Alta, com o feixe cortado pelo tronco no mesmo lugar. Com o sol atrás do morro, 3,90 contra 4,20 na Média. Difere: mapa com metade do lado, refeito a cada 4 quadros na Média, 3 na Alta e 2 na Ultra, uma leitura por passo em vez de quatro, e bloco vazado do chão conta como cheio |
| paridade/ar | Sombra do sol | parcial | É a do motor, com o viés de `sombra()`. Corrigido: ela sumia a 120 blocos de profundidade, e copas ao longe ficavam acesas contra o sol; agora vai até 168. O terreno faz sombra com as duas faces, como lá: antes, o sol atrás do morro atravessava a borda do mundo carregado. Difere: um fio claro no topo de algumas copas, na Alta e na Ultra, e o borrão da borda |
| paridade/ar | Cenas de sol, a imagem inteira | parcial | `node godot/ferramentas/lado-sol.mjs`: 20 cenas na alfa e no original 1.57.0, mesma semente, lugar, câmera, hora e qualidade. Diferença mediana de 0,3 a 2 em 255. O que sobra é nuvem e capim em outro instante do vento, e a borda das copas. Água com sol baixo, temporal, meio-dia, Baixa e Ultra vistos lado a lado |
| paridade/ar | Som da chuva e do vento | parcial | Cada um no seu barramento, com o filtro do jogo. A resposta, gravada antes e depois do filtro, bate com a do navegador até 0,1 dB: chuva em 620, 2361 e 8990 Hz, vento em 380 e 700 Hz (`provas/ar_som.gd`). Ganho e corte em seis situações de teto, erro zero contra o Node. Na cena, 623 Hz no barramento debaixo do teto. A gravação da chuva já traz o corte de 9000 Hz: a céu aberto sobra até 1 dB acima de 5 kHz. Ninguém ouviu |
| paridade/jogador | Muda, plantação e folha de fruta que crescem | parcial | `Receitas.maquinas` conta o tempo e chama a frente oficios, que prova o resto |
| paridade/oficios | Construtor: cliques, arrasto, faixas e clima | parcial | Cliques de verdade na página. Os valores esperados foram lidos do código do original, não gerados por ele. Pela cena: tecla E, vagas 1 a 9, busca escrita no teclado, troca de aba, itens visíveis na lista e X |
| paridade/oficios | Personagem: cor livre, arrastar e setas para girar, movimento reduzido | parcial | Pela cena, com mouse e teclado: o seletor abre e a cor muda, 50 pixels giram 0,6 radiano, cada seta gira 15 graus. A cor livre abre o seletor do Godot, não o do sistema. O Godot não informa a preferência por movimento reduzido: a prévia sempre gira |
| paridade/oficios | Letreiros sobre o mundo, medidor da pesca, fala escrita aos poucos | parcial | Vistos em foto (`provas/oficios_telas.gd`), sem comparação com o original |
| paridade/vida | Desenho dos cardumes e das aves | parcial | Mesma conta do original, sem comparação de imagem |
| paridade/vida | Pose misturada | parcial | Um clipe por estado, com transição de 0,16 s |
| paridade/vida | Chicote do cipó no alcance da presa | parcial | Três alcances gravados (2,2, 3,2 e 4,2 blocos), e não o exato |
| paridade/veu | Espera, fuga, recompensa pendente, salvar e reabrir | parcial | provado no Godot e pela cena, sem comparar com o Node |
| paridade/veu | `CH_arenaEm` | parcial | usa a toca, os sinos e as arenas de `CH_arenas`; sem comparação ponto a ponto |
| paridade/veu | Efeitos na areia, tremor e marcas | parcial | mesmos sorteios e mesmo teto de 320 torrões por quadro: o corte só pega poeira, nunca o torrão que fere; imagem só vista em foto |
| paridade/veu | Presa e Manto: ícone, mão e corpo | fora daqui | frentes ofícios e ar |
| paridade/magia | Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| paridade/magia | Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`, da frente tela. Ninguém ouviu |
| paridade/magia | Aparência da Fênix, do ovo, do magma e do fogo | parcial | Três vistas com câmera e hora das aprovadas: cor média a no máximo 9 em 255. A diferença ponto a ponto não serve de medida, porque o voo é sorteado e a ave está noutro lugar |
| paridade/magia | Sinal da cratera de longe: brasa, fumaça e garras de pedra | parcial | Vista de 138 blocos, com a câmera do vídeo aprovado, comparada a olho |
| paridade/robos | Telas: aparência | parcial | Cinco telas ao lado das fotos do jogo (Serrador, pesquisa, montagem, mesa, especialização): mesmo traçado, texto e cor. Falta a página tratar `filter`: o retrato do projeto trancado deveria ficar quase cinza (frente tela avisada) |
| paridade/robos | Tela do robô aberta, por quadro | parcial | 0,4 ms parada e 11 ms no quadro em que a bateria muda de número (traçado da página), sem janela |
| paridade/robos | Sons | parcial | Chamam os mesmos `Som.tom`, `Som.chiado` e `Som.efeito`, com os mesmos números, mas as provas rodam mudas: ninguém ouviu |
| paridade/robos | Custo com seis robôs à vista | parcial | Sem a trava de vídeo, na UHD, em Média: quadro mediano de 14,1 ms sem robô e 15,1 ms com seis, P95 de 15,1 e 16,4 ms. No processador, 0,4 ms para simular e 2,1 ms para desenhar os seis. Pior quadro de um robô trabalhando um minuto: de 1 a 16 ms, na derrubada de uma árvore (`provas/robos_custo.gd`). No jogo original, a mesma cena gasta 0,1 e 0,3 ms no processador: aqui são 2,1 ms a mais, preço da conta em GDScript |
| paridade/tela | Dados técnicos | parcial | Mesmas linhas; os números são os do Godot |
| paridade/tela | Botões do programa: Importar mundos, Exportar mundos, Sair do jogo; F11 | parcial | Ficam em `desktop/ponte.cjs`, fora da página, e faltavam no porte. Caixas iguais; exportar e importar pelo arquivo, sair e F11 provados no jogo. O seletor de arquivo do Windows não foi aberto em prova |
| paridade/tela | Modo fotografia: câmera, ajustes, filtros, enquadramento, trajeto, foto | parcial | Aberto no jogo; filtro Véu, corte 2,39, hora do dia e foto em arquivo provados. Exposição e bloom entram no passe final, como no original, e mudam a luz da imagem. O desfoque é o do Godot, não o do original |
| paridade/tela | Modo fotografia: gravar vídeo | parcial | Grava imagem e som do jogo, sem a tela por cima, a 30 quadros; o jogo não ficou mais lento. Sai em AVI (quadros JPEG), não em webm. Para sozinho perto de 2 GB, uns cinco minutos em 1280 × 720 (provado com teto de 2 MB), e o arquivo fecha direito se o jogo sair no meio. Conferido com `ffprobe` |
| paridade/tela | Trilhas, ambiente, brisa, vento e chuva | parcial | Gravados do jogo em laço, com os mesmos níveis e a mesma escolha de faixa. Brisa, vento e chuva passam por filtro que se mexe, com as frequências do original. Medidos por barramento; ninguém ouviu a mistura |
| paridade/tela | Eco de caverna | parcial | Reverberação do Godot, não a sala sintética do original. Acertada por medida: mesma energia, e a queda acompanha a do jogo com até 1,5 dB em 1,4 s (`provas/som_eco.gd`). O timbre é um pouco mais grave |
| paridade-161/mundo | Aparência com as texturas novas | falta | Só depois de juntar com a frente ar: as texturas entram no meio da lista e deslocam os índices |
| paridade-161/ar | Desempenho com o vento e a lava | falta | Não medido: o computador estava dividido com outras frentes |
| paridade-161/oficios | Colocar trilho e vagonete no mundo | falta | Colocar é da frente jogador; o bloco, da frente mundo |
