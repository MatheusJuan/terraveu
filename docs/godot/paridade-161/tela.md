# Paridade 1.61.0: tela

Referência: Marmota 1.61.0 (`8fc1906`), a partir da 1.57.0 (`150dabf`). Branch `hualter/godot-161-tela`. O que não mudou na 1.61 continua em [paridade/tela.md](../paridade/tela.md).

| Item | Estado | Prova ou falta |
|---|---|---|
| Arco da recarga em volta da mira (`#recarga`) | igual | Quatro instantes contra a foto do Edge: 10,1%, 35,1%, 64,9% e 94,7% do anel dourado nos dois lados; fora da beirada do anel, no máximo 2 de 255 de diferença. Visto também dentro do jogo. A pintura já tinha `conic-gradient` e máscara radial |
| Onde o arco se esconde | igual | Oito casos contra o navegador: jogo, pronto, construtor, tela, pausa, morte, vista de frente e outra porcentagem |
| Quanto o arco dura | igual | Com o código da frente jogador: mão 0,5 s, espada e multiferramenta 0,7 s, picareta e pá 0,9 s, machado 1,1 s, com erro de até um quadro. A enxada, também de 0,9 s, não foi medida |
| Talento Força: "Golpes sem o traje", +6% de dano e −6% de recuperação por nível | igual | Caixa a caixa com o cartão no nível 2 |
| Dano na ficha da mochila, 6% por nível | igual | Caixa a caixa com Força no nível 2 |
| Atualizações com 1.57.1 a 1.61.0, e a versão no menu | igual | Caixa a caixa; a versão foi vista no jogo |
| `Som.golpe` | igual | Não mudou: já escolhia o som pela ferramenta, como no original |
| Golpe toca uma vez só, na descida | igual | Seis armas, com o código da frente jogador: um toque cada, no instante certo. Mão que só balança: um toque, pelo outro caminho |
| Ícones do trilho, do vagonete, do arenito, da ardósia e da obsidiana na mochila | igual | Tirados do próprio jogo pelo Edge, junto com os outros. O modelo na mão é da frente personagem |
| Cores do mapa com os blocos novos | parcial | 3.840 de 3.840 pontos com a cor do jogo na região medida do mundo 100, que é Campina e Bosque: os cinco blocos novos não aparecem nela |

**Números:** 10.074 de 10.078 caixas nas telas montadas pelo porte e 20.944 de 20.962 no traçado, em 38 telas nas duas resoluções. As que sobram são as mesmas da 1.57: medida do espaço no fim da linha e `<br>`.

**Depende da frente jogador:** `J.recargaTot`, `Jogador_.andarGolpe` e a chamada de `mostrarRecarga` em `laco.gd`, todos em `efb2203`. Sem ela, o arco não aparece e nada quebra.

**Igual ao original, para não parecer defeito:** em 1280 × 720 o menu não cabe inteiro, "Sair do jogo" fica cortado e surge uma barra de rolagem. No navegador é assim também.

## Como refazer

| Passo | Comando |
|---|---|
| Página, ícones, tabelas e gabarito | `node godot/ferramentas/telas.mjs` (40 s, pega a própria vez) |
| Dados do jogo | `node godot/jogador/dados.mjs` |
| Telas, textos e onde o arco se esconde | `node godot/ferramentas/vez.mjs leve provas/tela_funcoes.gd` |
| Arco contra a foto | `node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs hud_recarga0-1280 hud_recarga1-1280 hud_recarga2-1280 hud_recarga3-1280"` |
| Um toque por golpe e duração do arco | `node godot/ferramentas/vez.mjs leve provas/tela_golpe.gd` |
