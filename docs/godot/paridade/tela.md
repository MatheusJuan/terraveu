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
| Tempo de abrir cada tela | `node godot/ferramentas/vez.mjs leve provas/tela_tempo.gd` |
| Percurso por todas as telas dentro do jogo, com foto | `JANELA=1280x720 PROVA=tela_jogo_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs --teste"` |
| Abertura sem atalho, teclado, busca, placa, morte, viagem, volta ao menu, reabrir, cenários e som medido, com o volume geral mudo | `JANELA=1280x720 PROVA=tela_abertura_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs"` |

- **Traçado:** 26 telas em 1280 × 720 e 1920 × 1080. 15.732 de 15.738 caixas e textos a até 1,6 px do que o Edge mede. Os 6 que sobram são textos de duas linhas em que a prova soma o espaço do fim; na tela não há diferença. Largura de texto: erro médio de 0,04 px em 384 medidas.
- **Funções:** o mesmo estado nos dois lados, e a tela montada pelo porte comparada caixa a caixa com a do jogo. Cada tela é aberta duas vezes, a segunda depois de embaralhar a mochila, trocar de aba, filtrar e buscar. 9.543 de 9.547 iguais; as 4 são o mesmo caso do espaço do fim.
- **Gabarito:** medido com o jogo parado de verdade. Até 4h35 a simulação voltava a andar durante a medida, e a tela de carga nem entrava no gabarito.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Mochila, bancada, baú pequeno e grande, processador, fogueira, refinador, fabricador (criar e refinar), traje, talentos, dica de item | igual | Caixa a caixa com o jogo. Clique, Shift e arrasto dos espaços usam `Receitas`, da frente jogador |
| Gerador | igual | Caixa a caixa com o jogo |
| HUD: vida, fome, XP, bateria, barra, mão esquerda, relógio, lugar, clima, coordenadas, guia | igual | Caixa a caixa com o jogo |
| Calor do laser, setas de perigo, vida baixa, fôlego, nome da criatura, barra do chefe, HUD do construtor | igual | Caixa a caixa com o jogo |
| Força do estilingue | igual | Caixa a caixa com o jogo |
| Dados técnicos | parcial | Mesmas linhas; os números são os do Godot |
| Bússola | igual | Caixa a caixa, com cama e duas fogueiras |
| Minimapa e mapa | igual | Moldura, opções e marcas iguais; 3.840 de 3.840 pontos do terreno com a cor do jogo, em 60 pedaços do mundo 100 |
| Roda de módulos | igual | Caixa a caixa e foto |
| Diário e manual | igual | Caixa a caixa com o jogo, com as missões e culturas dos ofícios |
| Menu, mundos, novo mundo, opções, controles, atualizações, pausa | igual | Caixa a caixa. Cliques de criar mundo, opções, voltar e pausa feitos no jogo |
| Personagem | igual | Painel igual no traçado; prévia e troca de traje vistas no jogo. A tela é da frente dos ofícios |
| Placa | igual | Campo nasce com foco, Enter grava e fecha, feito com teclado no jogo |
| Morte, carga, abertura, cápsula | igual | Caixas iguais e percurso no jogo: criar, acordar, morrer, renascer, viajar, sair e reabrir |
| Cenários do menu | igual | As sete regiões vistas no jogo; na troca, a imagem da antiga segura a tela até a nova estar desenhada e se dissolve |
| Logo da desenvolvedora e barra de carregamento | igual | Vistos no jogo sem atalho: tecla pula o logo, a barra termina e a logo desliza até o lugar |
| Modo fotografia: câmera, ajustes, filtros, enquadramento, trajeto, foto | parcial | Aberto no jogo; filtro Véu, corte 2,39, hora do dia e foto em arquivo provados. Exposição e bloom entram no passe final, como no original, e mudam a luz da imagem. O desfoque é o do Godot, não o do original |
| Modo fotografia: gravar vídeo | parcial | Grava imagem e som do jogo, sem a tela por cima, a 30 quadros; o jogo não ficou mais lento. Sai em AVI (quadros JPEG), não em webm, e para sozinho perto de 2 GB, uns cinco minutos em 1280 × 720. Arquivo conferido com `ffprobe` |
| Efeitos sonoros | igual | 144 sons gravados do próprio jogo; todo efeito que o porte pede existe e não é mudo. Falta ouvir no jogo |
| `Som.tom`, `chiado`, `sopro` | igual | Dez casos amostra por amostra contra o Edge: o erro fica de 25 a 80 dB abaixo do som. Tudo a 48 kHz, como o jogo: a 32 kHz o ruído filtrado soava 1,8 dB mais alto |
| Trilhas, ambiente, brisa, vento e chuva | parcial | Gravados do jogo em laço, com os mesmos níveis e a mesma escolha de faixa. Brisa, vento e chuva passam por filtro que se mexe, com as frequências do original. Medidos por barramento; ninguém ouviu a mistura |
| Eco de caverna | parcial | Reverberação do Godot, não a sala sintética do original. Acertada por medida: mesma energia, e a queda acompanha a do jogo com até 1,5 dB em 1,4 s (`provas/som_eco.gd`). O timbre é um pouco mais grave |
| Teclado nos menus e campos de texto | igual | Tab até Opções, Enter, seta na barra, busca digitada e placa, no jogo |

## Diferenças de propósito

- **Transições:** só opacidade e transform são animadas; altura e cor trocam na hora.
- **`backdrop-filter`:** só atrás das telas cheias. Nos painéis, quase opacos, não aparece.
- **`#queima`:** sem o modo de mistura `screen`.

## Tempo

Com a máquina livre (um milhão de voltas de laço em 13 a 19 ms), sem janela:

| | Antes | Agora |
|---|---|---|
| Abrir a mochila | 103 ms | 9 a 12 ms |
| Abrir o baú | 87 ms | 9 ms |
| Abrir o fabricador | 99 ms | 9 ms |
| Abrir o mapa | 43 ms | 20 ms |
| Abrir o diário | 52 ms | 21 ms |
| Fechar uma tela ou pausar | 20 ms | 6 a 8 ms |
| HUD, por atualização | 0,23 ms | 0,25 ms |
| Bússola, por atualização | 0,81 ms | 0,64 ms |

- **Primeira vez:** a mochila custa 123 ms e é montada uma vez atrás da cortina da carga, onde não se vê. Baú e fabricador custam de 54 a 60 ms na primeira vez.
- **Como:** o painel que fecha fica guardado inteiro (`Pagina.guardar`) e volta se o HTML que o montou for o mesmo; o corpo da página entrou no cache de estilo; estilo igual não repinta; elemento absoluto que some não retraça o pai.
- **No original**, montar e traçar a mochila leva 5,7 ms no Edge, sem contar a pintura e com a mochila vazia. Não é a mesma medida.
