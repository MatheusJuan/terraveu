# Paridade: tela

Original: `src/pagina.html`, as telas de `src/jogo.js`, `src/foto.js`, `src/personagem.js`, `src/cenarios.js`, `src/carga.js` e o objeto `Som`, na 1.57.0. Porte: `godot/tela/` e `godot/som/`.

**Como funciona:** o Godot lê a própria `pagina.html` e o CSS do jogo. `css.gd` resolve o estilo, `tracado.gd` calcula posição e tamanho, `pintura.gd` desenha. As funções em `tela.gd` montam o mesmo HTML do original.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Textos e tabelas, fora do Git, sem navegador | `node godot/ferramentas/telas.mjs --pagina` |
| Página, ícones, retratos e gabarito, fora do Git | `node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas.mjs"` |
| Cenários do menu, fora do Git | `node godot/ferramentas/cenas-menu.mjs` |
| Sons, fora do Git | `node godot/ferramentas/vez.mjs tela "node godot/som/gravar.mjs"` |
| Traçado contra o navegador | `node godot/ferramentas/vez.mjs leve provas/tela_tracado.gd -- 1280` (ou `1920`) |
| Funções portadas contra o navegador | `node godot/ferramentas/vez.mjs leve provas/tela_funcoes.gd` |
| Tons do jogo original, fora do Git, para a prova dos sons | `node godot/ferramentas/vez.mjs tela "node godot/som/gravar.mjs --tons"` |
| Sons | `node godot/ferramentas/vez.mjs leve provas/som.gd` |
| Eco de caverna | `node godot/ferramentas/vez.mjs leve provas/som_sala.gd` |
| Passe do modo fotografia | `node godot/ferramentas/foto-passe.mjs` (pega a própria vez) e `PROVA=tela_passe.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs"` |
| Janela do Windows ao importar e exportar | `node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-janela.mjs"` |
| Tempo de abrir cada tela | `node godot/ferramentas/vez.mjs leve provas/tela_tempo.gd` |
| Percurso por todas as telas dentro do jogo, com foto | `JANELA=1280x720 PROVA=tela_jogo_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs --teste"` |
| Fechar sem cair, direto do menu, pelo botão e depois de jogar (código de saída 0) | `PROVA=tela_sai.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs menu"` (ou `botao`, `mundo`) |
| Abertura sem atalho, teclado, busca, placa, morte, viagem, volta ao menu, reabrir, cenários e som medido, com o volume geral mudo | `JANELA=1280x720 PROVA=tela_abertura_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs"` |

- **Traçado:** 34 telas em 1280 × 720 e 1920 × 1080. 19.896 de 19.914 caixas e textos a até 1,6 px do que o Edge mede. Sobram 18, e nenhuma se vê: 12 são quebras de linha (`<br>`), que aqui não têm caixa, e 6 são textos de duas linhas em que a prova soma o espaço do fim. Largura de texto: erro médio de 0,04 px em 384 medidas.
- **Funções:** o mesmo estado nos dois lados, e a tela montada pelo porte comparada caixa a caixa com a do jogo. Cada tela é aberta duas vezes, a segunda depois de embaralhar a mochila, trocar de aba, filtrar e buscar. 9.570 de 9.574 iguais; as 4 são o mesmo caso do espaço do fim.
- **Gabarito:** medido com o jogo parado de verdade. Até 4h35 a simulação voltava a andar durante a medida, e a tela de carga nem entrava no gabarito.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Mochila, bancada, baú pequeno e grande, processador, fogueira, refinador, fabricador (criar e refinar), traje, talentos, dica de item | igual | Caixa a caixa com o jogo. Clique, Shift e arrasto dos espaços usam `Receitas`, da frente jogador |
| Gerador | igual | Caixa a caixa com o jogo |
| HUD: vida, fome, XP, bateria, barra, mão esquerda, relógio, lugar, clima, coordenadas, guia | igual | Caixa a caixa com o jogo |
| Calor do laser, setas de perigo, vida baixa, fôlego, nome da criatura, barra do chefe, HUD do construtor | igual | Caixa a caixa com o jogo |
| Força do estilingue | igual | Caixa a caixa com o jogo |
| Dados técnicos | igual | Mesmas linhas e mesma caixa, com o tamanho em que a cena é desenhada. Quadros, desenhos, triângulos e chunks são medidas de cada motor |
| Bússola | igual | Caixa a caixa, com cama e duas fogueiras |
| Minimapa e mapa | igual | Moldura, opções e marcas iguais; 3.840 de 3.840 pontos do terreno com a cor do jogo, em 60 pedaços do mundo 100 |
| Roda de módulos | igual | Caixa a caixa e foto |
| Diário e manual | igual | Caixa a caixa com o jogo, com as missões e culturas dos ofícios |
| Menu, mundos, novo mundo, opções, controles, atualizações, pausa | igual | Caixa a caixa. Cliques de criar mundo, opções, voltar e pausa feitos no jogo |
| Personagem | igual | Painel igual no traçado; prévia e troca de traje vistas no jogo. A tela é da frente dos ofícios |
| Placa | igual | Caixa a caixa com o jogo. O campo nasce com foco, Enter grava e fecha, feito com teclado no jogo |
| Morte, carga, abertura, cápsula | igual | Caixas iguais e percurso no jogo: criar, acordar, morrer, renascer, viajar, sair e reabrir. A barra da carga anda com o progresso do terreno (até 5h40 ficava em 0% até abrir) |
| Botões do programa: Importar mundos, Exportar mundos, Sair do jogo; F11 | igual | Ficam em `desktop/ponte.cjs`, fora da página. Caixas iguais; exportar e importar pelos botões, com a janela de arquivo do Windows de verdade; sair e F11 provados no jogo |
| Cenários do menu | igual | As sete regiões vistas no jogo; na troca, a imagem da antiga segura a tela até a nova estar desenhada e se dissolve |
| Logo da desenvolvedora e barra de carregamento | igual | Vistos no jogo sem atalho: tecla pula o logo, a barra termina e a logo desliza até o lugar |
| Modo fotografia: câmera, ajustes, filtros, enquadramento, trajeto, foto | igual | O passe de imagem inteiro contra o do jogo, com a mesma imagem e a mesma profundidade: sem sorteio, o pior ponto difere em 1 de 255; com desfoque ou grão, a média de cada bloco de 8 × 8 bate (o sorteio é `sin(x)·43758`, e não se repete nem entre duas placas). O desfoque usa a profundidade da cena, e o foco é lido no ponto clicado, com criaturas. Exposição, bloom, hora do dia e foto em arquivo provados no jogo. Como no jogo, água e vidro ficam fora da profundidade: o foco vai para o que está atrás deles |
| Modo fotografia: gravar vídeo | parcial | Grava imagem e som do jogo, sem a tela por cima, a 30 quadros; o jogo não ficou mais lento. Sai em AVI (quadros JPEG), não em webm. Para sozinho perto de 2 GB, uns cinco minutos em 1280 × 720 (provado com teto de 2 MB), e o arquivo fecha direito se o jogo sair no meio. Conferido com `ffprobe` |
| Efeitos sonoros | igual | 144 sons gravados do próprio jogo; todo efeito que o porte pede existe e não é mudo. Falta ouvir no jogo |
| `Som.tom`, `chiado`, `sopro` | igual | Dez casos amostra por amostra contra o Edge: o erro fica de 25 a 80 dB abaixo do som. Tudo a 48 kHz, como o jogo: a 32 kHz o ruído filtrado soava 1,8 dB mais alto |
| Trilhas, ambiente, brisa, vento e chuva | parcial | Gravados do jogo em laço, com os mesmos níveis e a mesma escolha de faixa. Brisa, vento e chuva passam por filtro que se mexe, com as frequências do original. Medidos por barramento; ninguém ouviu a mistura |
| Eco de caverna | igual nos efeitos gravados | Cada um dos 118 efeitos, e as vozes de pedra e de fundo do ambiente, tem a sua gravação passada pela sala do jogo. Seis medidos no Godot: energia a 0,03 dB e cada 0,1 s a 0,4 dB do que o Edge mediu; ao ar livre não toca. Os tons calculados na hora (magias, chefes, robôs) seguem com a reverberação do Godot, na mesma energia e queda. Sons contínuos ficam sem eco: no jogo ele some por baixo deles |
| Teclado nos menus e campos de texto | igual | Tab até Opções, Enter, seta na barra, busca digitada e placa, no jogo |

## Diferenças de propósito

- **`filter`:** `saturate`, `brightness` e `drop-shadow` em ícone. O `drop-shadow` das setas de perigo não aparece nem no original, porque o `clip-path` o corta.
- **Transições:** só opacidade e transform são animadas; altura e cor trocam na hora.
- **`backdrop-filter`:** só atrás das telas cheias. Nos painéis, quase opacos, não aparece.
- **`#queima`:** sem o modo de mistura `screen`.

## Tempo

Sem janela, com a máquina livre (um milhão de voltas de laço em 13 a 19 ms):

| | Antes | Agora |
|---|---|---|
| Abrir a mochila | 103 ms | 9 a 12 ms |
| Abrir o baú | 87 ms | 9 ms |
| Abrir o fabricador | 99 ms | 9 ms |
| Abrir o mapa | 43 ms | 20 ms |
| Abrir o diário | 52 ms | 21 ms |
| Fechar uma tela ou pausar | 20 ms | 6 a 8 ms |
| Mapear o terreno andando, por vez | 11,2 ms por pedaço | 1,0 ms no pior caso |
| HUD, por atualização | 0,23 ms | 0,25 ms |
| Bússola, por atualização | 0,81 ms | 0,64 ms |

Dentro do jogo, com imagem e outras frentes rodando:

| | Antes | Agora |
|---|---|---|
| Abrir a mochila | 155 a 163 ms | 25 a 39 ms |
| Abrir o diário | 82 a 89 ms | 30 a 31 ms |

- **Primeira mochila do mundo:** um quadro de 50 ms, com os outros em até 31 ms. A montagem de verdade, de uns 120 ms, acontece atrás da cortina da carga. Baú e fabricador custam de 54 a 60 ms na primeira vez, sem janela.
- **Como:** o painel que fecha fica guardado inteiro (`Pagina.guardar`) e volta se o HTML que o montou for o mesmo; o corpo da página entrou no cache de estilo; estilo igual não repinta; elemento absoluto que some não retraça o pai.
- **No original**, montar e traçar a mochila leva 5,7 ms no Edge, sem contar a pintura e com a mochila vazia. Não é a mesma medida.
- **Tom novo:** calcular meio segundo leva de 11 a 16 ms, fora do quadro. Só na primeira vez; depois fica guardado.
