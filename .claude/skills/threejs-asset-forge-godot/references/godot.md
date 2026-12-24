# Do Three.js ao Godot

O modelo nasce e muda em `src/`, em Three.js. O Godot recebe uma cópia feita por máquina: GLB, manifesto e animação assada. Nada é redesenhado lá. O que foi portado e o que não foi está em `docs/MIGRACAO-GODOT.md`.

## Como levar um modelo

1. **Termine e aprove no jogo.** O exportador lê a geometria e a pose do jogo rodando no Node; ele não conserta nada.
2. **Escreva a ficha** em `godot/ferramentas/fichas.mjs`: de onde vem, altura e clipes. Cada clipe diz o que a IA do jogo escreveria na criatura (`passo`) e devolve a velocidade.
3. **Rode:**
   ```
   node godot/ferramentas/modelos.mjs <modelo>
   node godot/ferramentas/pipeline.mjs importar conferir
   ```
   Tudo de uma vez: `node godot/ferramentas/pipeline.mjs`.
4. **Compare com o jogo:** ponha o modelo na lista de `godot/ferramentas/galeria.mjs` e rode `node godot/ferramentas/galeria.mjs modelos`. Olhe cada par de imagens.

O caminho do Godot fica em `godot/ferramentas/comum.mjs`, ou na variável `GODOT`.

## O que vai dentro do GLB

| No jogo | No GLB |
|---|---|
| Uma malha por junta | Uma malha só, com um osso por junta e peso 1 |
| `por(nome, pai, ...)` | A hierarquia dos ossos. O pivô é o repouso de cada um |
| Pose calculada a cada quadro | Trilhas a 30 quadros por segundo |
| `iC`: cor multiplicada e luz própria | `COLOR_0` para qualquer visualizador, e o valor exato em `TEXCOORD_2` e `TEXCOORD_3` |
| Textura por camada | PNG embutido, mais outro com luz própria (vermelho) e brilho (verde) |
| Rosto, luzes, linha do Véu | Ossos próprios, porque o jogo os desenha fora das juntas |

O manifesto ao lado traz juntas, pivôs, materiais, clipes, a velocidade em que o pé não patina e o erro da conversão.

## O que assa bem e o que não assa

- **Assa bem:** ciclo de passo, voo, respiração, golpe com começo e fim, peça que gira.
- **Não assa:** o que depende do jogo no instante. Olhar para o alvo, pé que procura o chão, calor da brasa, expressão do rosto, partículas. Fica fixo no clipe ou é refeito no Godot, e a ficha tem de dizer qual.
- **Laço sem emenda:** a passada fecha sozinha, porque o clipe dura um número inteiro de ciclos. O parado mistura ondas de períodos diferentes e nunca fecha; o exportador funde o fim no começo.
- **Giro rápido:** escolha a duração para dar voltas inteiras, e nunca meia volta ou mais por quadro.
- **Junta que some** (`fora`) vira um osso que encolhe a quase zero.

## Erros que já custaram tempo

| Sintoma | Causa | Como evitar |
|---|---|---|
| Cor errada em tudo | O laboratório usa uma cor média aproximada de cada textura | O exportador põe a média verdadeira antes de criar o primeiro modelo |
| Parte torta alguns milímetros | Escala que estica um só eixo numa junta com filhas | O exportador não passa essa escala para a malha. Confira `erroMaximoMm` |
| Cor lavada ou cortada | A cor de vértice do Godot tem 8 bits e não passa de 1 | Usar `CUSTOM0`, que o Godot monta a partir de `TEXCOORD_2` e `_3` |
| Modelo sem rosto | O rosto não é uma junta | Capturar também o que o jogo desenha em volta (`extras`) |
| Pontinhos soltos no céu | Textura que se repete na borda | `repeat_disable`: no jogo elas são travadas |
| Animação "simplificada" | O importador tem LOD, compressão e otimizador ligados | O pipeline grava as opções antes de importar |
| Foto diferente da do jogo sem motivo | Relógios diferentes | Usar `relogio`, do manifesto, nos dois |

## Regras

- `src/` não muda por causa do Godot. O gancho fica no laboratório ou em `godot/ferramentas`.
- Saída gerada não vai para o commit: `godot/gerado/`, `godot/saida/` e `.import`.
- Só diga que ficou igual depois de ver as duas imagens, com o jogo de verdade de um lado.
- Teste gráfico só pela mesa à parte (`godot/ferramentas/abrir-godot.mjs`), um por vez. O Godot não aceita nascer fora da tela.
