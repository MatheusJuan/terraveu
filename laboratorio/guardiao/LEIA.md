# Guardião do Véu: Observatório e luta

Mora em `src/frentes/80-guardiao*`, com prefixo `GU_`. Usa as magias (`45-magias*`) e o sistema de chefes (`20-chefes*`). Fora daí, `chefe()`, `MOB.guardiao` e `BICHOS.guardiao` em `src/vida.js`, uma fala em `src/mercado.js` e o trecho do Guardião em `teste-navegador.js`.

| Arquivo | O que tem |
|---|---|
| `80-guardiao.nucleo.js` | onde fica e como se ergue o Observatório; nenhum bloco novo |
| `80-guardiao-a-plano.js` | golpes de cada fase, onde cada magia nasce e quando. Conta pura, roda no Node |
| `80-guardiao-b-luta.js` | a luta: estados, dano, passo, soco e movimento |
| `80-guardiao-z.js` | selo da entrada, feixe da noite e encaixe no jogo |

## Como funciona

- **Lugar.** Um candidato por região de 448 blocos, só em campina, bosque e geada. Em mundo antigo, só onde ninguém construiu.
- **Começo.** Dois toques no selo da entrada, a qualquer hora. No Calmo ele não acorda. Vencido, volta em cinco dias.
- **Anéis.** Ele fica atrás de um, dois ou três anéis, conforme a fase. Depois de cada jogada eles se partem e o dano dobra. É a hora de bater.
- **Fases.** 100%, 68% e 36% da vida. Na última, só vêm pares.
- **Pares.** Os permitidos estão em `GU_ORDEM[2]`. Para criar um, acrescente em `GU_GOLPES` e rode `node teste-guardiao.mjs pares`: a prova mira cada magia em quem foge, em qualquer casa onde ele possa estar, e reprova se alguém ficar preso.
- **Estado.** Tudo mora em `m.ch`, nunca na câmera nem no jogador.

## Refazer

```
node teste-guardiao.mjs                              lugar, terreno e pares, no Node
node teste-guardiao.mjs selo                         uma parte no jogo: selo luta salva antigo
node laboratorio/guardiao/vista-node.mjs <saida.png> a ruína, sem navegador
node laboratorio/magias/montar.cjs galeria <pasta> guardiao.html laboratorio/guardiao/painel.js previa-guardiao-p3
```
