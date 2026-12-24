# Inimigos do Véu

Quatro hostis. Tudo mora em `src/frentes/70-inimigos*`, em `laboratorio/inimigos/` e em `teste-inimigos.mjs`. Nenhum arquivo comum mudou. Zero bloco, zero textura e zero som novos.

| Arquivo | O que tem |
|---|---|
| `70-inimigos-a-base.js` | o interruptor `IN_NO_JOGO`, materiais, visão, sol, quem flutua |
| `70-inimigos-b-vigia.js` | Sentinela prismática |
| `70-inimigos-c-vulto.js` | Espreitador espectral |
| `70-inimigos-d-cisma.js` | Fragmento vivo e as metades |
| `70-inimigos-e-arauto.js` | Arauto e os fios |
| `70-inimigos-z.js` | encaixe no jogo |

## Ligar no jogo

`IN_NO_JOGO`, em `70-inimigos-a-base.js`, começa vazia: ninguém nasce, aparece no diário ou ganha ovo. Para pôr alguém no jogo, escreva o nome interno dele na lista.

```js
const IN_NO_JOGO = ['vigia', 'vulto', 'cisma', 'arauto'];
```

| Nome interno | Na tela | Onde nasce, quando ligado | Ao mesmo tempo |
|---|---|---|---|
| `vigia` | Sentinela prismática | no escuro; um pouco mais em caverna | 2 |
| `vulto` | Espreitador espectral | no escuro; mais na superfície | 2 |
| `cisma` | Fragmento vivo | no escuro; mais em caverna | 2 |
| `arauto` | Arauto | no escuro, raro | 1 |

Todos obedecem às regras dos hostis do jogo: longe de luz de tocha, dentro do limite de 10 (16 no Duro) e desfeitos pelo sol.

## Como cada um luta

| Quem | Vida | Dano | Aviso | Resposta |
|---|---|---|---|---|
| Sentinela | 20 | 6 | 1,35 s de mira e 0,7 s travada, com a faixa no chão | sair da faixa ou pôr um bloco no meio. Depois do tiro, mais de 2 s sem mirar |
| Espreitador | 14 | 4 | o rasgo brilha 1 s onde ele vai sair, e ele leva mais 0,8 s para bater | afastar-se do brilho, ou bater assim que ele surge: perde o golpe, sofre uma vez e meia e fica tonto 1,6 s |
| Fragmento | 24 | 5 | círculo que enche em 0,8 s | recuar. A rachadura abre com o dano |
| Metades | 7 cada | 2 | círculo de 0,5 s, onde ela vai cair | sair do círculo. Não se dividem, não dão XP nem itens e não contam no diário |
| Arauto | 16 | 2 | círculo de 0,75 s, só para quem chega perto | recuar. Bater nele corta os fios e o deixa tonto 1,8 s |

O fio do Arauto leva 1,2 s para se firmar. Ligado, o aliado bate 35% mais, anda 20% mais e sofre 35% menos. Ele nunca liga chefe nem outro Arauto.

## Como funciona

- **O momento da criatura mora em `m.fz`**, com os segundos em `m.fzT`. Golpe, pose e desenho leem os dois.
- **A Sentinela lança o feixe de `MG_lanca`**, com `dono`: se ela cai, o feixe se desfaz.
- **O aliado ligado ganha uma ficha por cima da dele** (`Object.create(m.d)`). Nada em `MOB` muda, e a original volta quando o fio some.
- **`traca(m, t)`**, na ficha, desenha avisos com o traço das magias.

## Refazer

```
node teste-inimigos.mjs                                          tudo, no Node
node laboratorio/inimigos/retrato.mjs <saida.png> vulto          retrato sem navegador
node laboratorio/inimigos/retrato.mjs <saida.png> lado-a-lado    prancha com os hostis atuais
node laboratorio/inimigos/montar.cjs previa <pasta>              prévia com a arena
node laboratorio/inimigos/previa-teste.mjs <pasta> <fotos>       clica em tudo e fotografa; espera a vez do navegador
```
