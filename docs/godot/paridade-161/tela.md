# Paridade 1.61.0: tela

Referência: Marmota 1.61.0 (`8fc1906`), a partir da 1.57.0 (`150dabf`). Branch `hualter/godot-161-tela`. O que não mudou na 1.61 continua em [paridade/tela.md](../paridade/tela.md).

| Item | Estado | Prova ou falta |
|---|---|---|
| Arco da recarga em volta da mira (`#recarga`) | igual | Quatro instantes contra a foto do Edge: 10,1%, 35,1%, 64,9% e 94,7% do anel dourado nos dois lados; fora da beirada do anel, no máximo 2 de 255 de diferença. Visto também dentro do jogo. A pintura já tinha `conic-gradient` e máscara radial |
| Onde o arco se esconde | igual | Oito casos contra o navegador: jogo, pronto, construtor, tela, pausa, morte, vista de frente e outra porcentagem |
| Quanto o arco dura | igual | Com o código da frente jogador: mão 0,5 s, espada e multiferramenta 0,7 s, picareta, pá e enxada 0,9 s, machado 1,1 s, com erro de até um quadro |
| Talento Força: "Golpes sem o traje", +6% de dano e −6% de recuperação por nível | igual | Caixa a caixa com o cartão no nível 2 |
| Dano na ficha da mochila, 6% por nível | igual | Caixa a caixa com Força no nível 2 |
| Atualizações e versão do menu | igual na forma, com texto próprio | Decisão de Hualter: a edição Godot tem numeração própria. O menu diz "Versão Alpha 0.2.0" e o histórico sai de `godot/CHANGELOG.md`. Caixa a caixa com a página do jogo lendo o mesmo arquivo |
| Versão gravada nos saves | igual | `Dados.VERSAO` continua 1.61.0, do `CHANGELOG.md` da raiz |
| `Som.golpe` | igual | Não mudou: já escolhia o som pela ferramenta, como no original |
| Golpe toca uma vez só, na descida | igual | Sete armas, com o código da frente jogador: um toque cada, no instante certo. Mão que só balança: um toque, pelo outro caminho |
| Ícones do trilho, do vagonete, do arenito, da ardósia e da obsidiana na mochila | igual | Tirados do próprio jogo pelo Edge, junto com os outros. O modelo na mão é da frente personagem |
| Cores do mapa | igual | 4.096 de 4.096 pontos com a cor do jogo: 60 pedaços do mundo 100 e um ladrilho com todos os blocos de 0 a 255, com as texturas da 1.61 |
| Os cinco blocos novos no mapa | igual ao original, com o defeito dele | Têm número de 256 a 260, e o mapa guarda um byte por amostra. No jogo, o arenito vira buraco e os outros quatro saem com a cor de outro bloco. O porte repete a conta; não vi uma região deles no mapa |

**Números:** 9.717 de 9.721 caixas nas telas montadas pelo porte e 20.240 de 20.258 no traçado, em 39 telas nas duas resoluções. As que sobram são as mesmas da 1.57: medida do espaço no fim da linha e `<br>`. (A contagem das telas caiu em relação a 10.074 porque o histórico da edição Godot é mais curto.)

**Depende da frente jogador:** `J.recargaTot`, `Jogador_.andarGolpe` e a chamada de `mostrarRecarga` em `laco.gd`, já juntos em `hualter/godot-1.61`. Sem ela, o arco não aparece e nada quebra.

**Parciais da 1.57 fechados junto, na branch `hualter/godot-161-tela-parciais`:** dados técnicos, desfoque do modo fotografia, eco de caverna nos efeitos gravados e a janela do Windows ao importar e exportar. As provas estão em [paridade/tela.md](../paridade/tela.md). Seguem parciais ali o vídeo em AVI e a mistura de som, que ninguém ouviu.

**Diferente de propósito:** no original, em 1280 × 720, o menu não cabe inteiro, "Sair do jogo" fica cortado e surge uma barra de rolagem. Nesta edição o logo encolhe em janela baixa e tudo cabe (`BAIXA_CSS`, em `telas.mjs`). Em 960 × 540 a lista ainda rola.

## Como refazer

| Passo | Comando |
|---|---|
| Página, ícones, tabelas e gabarito | `node godot/ferramentas/telas.mjs` (40 s, pega a própria vez) |
| Dados do jogo e texturas (sem isto, as provas comparam a página nova com tabelas velhas) | `node godot/ferramentas/dados.mjs`, `node godot/jogador/dados.mjs` e `node godot/ferramentas/texturas.mjs`, que pega a própria vez: não rodar por dentro do `vez.mjs` |
| Telas, textos e onde o arco se esconde | `node godot/ferramentas/vez.mjs leve provas/tela_funcoes.gd` |
| Arco contra a foto | `node godot/ferramentas/vez.mjs tela "node godot/ferramentas/telas-foto.mjs hud_recarga0-1280 hud_recarga1-1280 hud_recarga2-1280 hud_recarga3-1280"` |
| Um toque por golpe e duração do arco | `node godot/ferramentas/vez.mjs leve provas/tela_golpe.gd` |
