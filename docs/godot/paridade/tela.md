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
| Sons | `node godot/ferramentas/vez.mjs leve provas/som.gd` |
| Tempo de abrir cada tela | `node godot/ferramentas/vez.mjs leve provas/tela_tempo.gd` |
| Percurso por todas as telas dentro do jogo, com foto | `JANELA=1280x720 PROVA=tela_jogo_cena.gd node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs --teste"` |

- **Traçado:** 24 telas em 1280 × 720 e 1920 × 1080. Na última medida em 1280, 7.291 de 7.297 caixas e textos a até 1,6 px do que o Edge mede. Largura de texto: erro médio de 0,04 px em 384 medidas.
- **Funções:** o mesmo estado nos dois lados, e a tela montada pelo porte comparada caixa a caixa com a do jogo.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Mochila, bancada, baú pequeno e grande, processador, refinador, fabricador, traje, talentos | igual | Caixa a caixa com o jogo. Clique, Shift e arrasto dos espaços usam `Receitas`, da frente jogador |
| Gerador | parcial | Escrito, sem gabarito |
| HUD: vida, fome, XP, bateria, barra, mão esquerda, relógio, lugar, clima, coordenadas, guia | igual | Caixa a caixa com o jogo |
| Calor do laser, força do estilingue, seta de perigo, dados técnicos | parcial | Escrito, sem gabarito |
| Bússola | igual | Caixa a caixa, com cama e duas fogueiras |
| Minimapa e mapa | parcial | Moldura e opções iguais. O desenho do terreno foi visto no jogo, sem comparar ponto a ponto |
| Roda de módulos | igual | Caixa a caixa e foto |
| Diário e manual | parcial | A parte das missões depende da frente dos ofícios |
| Menu, mundos, novo mundo, opções, controles, atualizações, pausa | igual | Caixa a caixa. Cliques de criar mundo, opções, voltar e pausa feitos no jogo |
| Personagem | parcial | Painel igual no traçado. Prévia e botões escritos, ainda não vistos no jogo |
| Morte, carga, abertura, cápsula | parcial | Caixas iguais; abertura e cápsula vistas no jogo. A tela de morte, só no traçado |
| Cenários do menu | parcial | As sete regiões do jogo convertidas; uma vista. Troca com dissolvência sem prova |
| Logo da desenvolvedora e barra de carregamento | parcial | Escrito, sem prova: o modo de teste pula os dois |
| Modo fotografia: câmera, ajustes, filtros, enquadramento, trajeto, foto | parcial | Aberto no jogo, filtro Véu e corte 2,39 vistos. O desfoque é o do Godot, não o do original. Hora do dia, bloom e foto em arquivo sem prova |
| Modo fotografia: gravar vídeo | falta | O Godot não tem codificador para usar com o jogo aberto. O botão avisa |
| Efeitos sonoros | igual | 144 sons gravados do próprio jogo; todo efeito que o porte pede existe e não é mudo. Falta ouvir no jogo |
| `Som.tom`, `chiado`, `sopro` | parcial | Mesmas contas, sem comparar amostra por amostra |
| Trilhas e som ambiente | parcial | Gravados do jogo em laço. A mistura no jogo não foi ouvida |
| Eco de caverna | parcial | Usa a reverberação do Godot, não a sala sintética do original |
| Teclado nos menus e campos de texto | parcial | Tab, Enter, Espaço e setas escritos, sem prova |

## Diferenças de propósito

- **Transições:** só opacidade e transform são animadas; altura e cor trocam na hora.
- **`backdrop-filter`:** só atrás das telas cheias. Nos painéis, quase opacos, não aparece.
- **`#queima`:** sem o modo de mistura `screen`.

## Tempo

Abrir a mochila custou de 230 a 350 ms e o diário de 290 a 530 ms, sempre com a máquina ocupada por outras frentes. Falta medir com ela livre.
