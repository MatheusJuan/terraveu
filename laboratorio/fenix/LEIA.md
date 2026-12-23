# Fênix de Obsidiana

Chefe raro da ilha vulcânica. Tudo mora em `src/frentes/60-fenix*`, em `laboratorio/fenix/` e em `teste-fenix.mjs`. Nenhum arquivo de outra frente mudou. Dos comuns, só o encaixe `relevo`, em `src/nucleo.js` e no guia das frentes.

| Arquivo | O que tem |
|---|---|
| `60-fenix.nucleo.js` | quais crateras têm Fênix, a arena e a Pluma |
| `60-fenix.texturas.js` | duas pinturas: a obsidiana e o chão rachado em brasa |
| `60-fenix-a-modelo.js` | modelo, poses e cor da brasa pelo calor |
| `60-fenix-b-luta.js` | lugar, voo, golpes, queda, renascimento, derrota e o ovo |
| `60-fenix-c-cena.js` | marcas no chão, fogo, ovo, coluna de brasa e sons |
| `60-fenix-z.js` | Pluma, registro em `CH_LUTA`, salvamento e ícone |

## Onde ela vive

- Só em vulcão, que existe em mundo criado desde a 1.50. Cerca de 30% das crateras têm uma.
- **De longe:** uma coluna de brasa sobe da cratera viva. Vencida a Fênix, ela se apaga. A coroa de garras também se vê de longe: o relevo distante já mostra o cume rebaixado (`relevo`, no núcleo), e as garras são desenhadas à parte até o chunk delas ganhar malha.
- **O cume foi rebaixado** cerca de 16 blocos: lá em cima o cone é estreito e íngreme demais para lutar ou subir a pé.
- **A cratera** perde o cume e vira uma caldeira: lago de magma no meio, anel de pedra, três línguas sobre o magma, três pousos em degraus, três pilares e uma rampa que sobe do pé do cone.
- **Obra do jogador:** se havia algo construído a até 54 blocos do centro, o terreno não muda, ela acorda com alguém na beira da cratera e a luta usa o que houver.

## A luta

300 de vida. No ar recebe metade do dano; pousada, o dano cheio.

| Momento | O que acontece | Resposta |
|---|---|---|
| Ovo | acorda com alguém na ponta de uma língua de pedra, ou com um tiro | é o jogador que começa |
| Mergulho | faixa de brasa no chão segue o alvo, trava, e a sombra dela corre pela faixa | sair da faixa. Ao lado de um pilar ela não passa |
| Rajada | asas abertas, cinco raios no chão, lascas correm por eles, duas ou três vezes. Se um pilar esconde o alvo, ela atira de lado | ficar entre dois raios |
| Sopro, abaixo de 55% | o peito acende e o fogo varre um arco do anel | correr na frente dele ou ficar atrás de um pilar |
| Dois mergulhos, abaixo de 55% | um seguido do outro | sair da faixa duas vezes |
| Pouso | depois de todo golpe, 3,6 a 4,6 s com as asas no chão | é a hora de bater |
| Queda | na primeira vez que a vida acaba, cai no magma e vira ovo por 5 s | recuperar o fôlego |
| Volta | 40% da vida, 24% mais rápida, e colunas de fogo que estouram do contorno ao miolo | andar entre as marcas |

Nenhum golpe empurra para o magma, e nenhum muda bloco. O pilar protege do sopro e do mergulho, mas não da rajada: nenhum canto é seguro para sempre. Descer a rampa além da borda por 5 s encerra a luta.

## O que fica salvo

`J.frentes.fenix.crateras` guarda um número por cratera: 1 caiu e está voltando, 2 já renasceu, 3 vencida. A vida e a recompensa usam o salvamento dos chefes.

- Fechar entre a queda e a volta reabre com ela saindo do ovo, com 40%.
- Fugir depois da volta e voltar: ela continua renascida, com no máximo 40%.
- Vencida, a cratera não tem outra Fênix. É diferente dos outros dois chefes, que voltam em cinco dias.

## Pluma da Fênix

Usada na mão, dá 45 s sem queimar, nem no magma, e uma queda lenta. Depois esfria por 90 s. Não gasta. Mirando em baú, porta ou bancada, eles abrem normalmente. O tempo que falta fica salvo em `J.frentes.fenix.pluma`.

## Encaixes feitos daqui, sem editar os outros

- `CH_LUTA.fenix`, com os seis campos do sistema de chefes.
- `CH_arenaEm` passa a responder também pela cratera e pela rampa: o Escavador respeita sem mudar nada nele.
- `ferir` deixa passar só o que não é fogo enquanto a Pluma está acesa.

## Refazer

```
node teste-fenix.mjs                              (tudo o que é Node, sem navegador)
node teste-fenix.mjs pagina                       (só no navegador: pagina, longe, custo ou previa, uma por vez)
node laboratorio/fenix/luta.mjs esp_ferro 1 3     (uma luta simulada: arma, dificuldade, acaso)
node laboratorio/fenix/retrato.mjs <saida.png> luta sopro 3.4
node laboratorio/fenix/montar.cjs lab <pasta>     (ou previa)
node laboratorio/fenix/fotos.mjs <pasta com laboratorio.html> <pasta de saída>
node laboratorio/fenix/video.mjs <pasta>
```

`trava.mjs` garante um navegador por vez na máquina, entre todas as sessões, e só abre com 2,5 GB livres. É cópia do módulo da frente das magias: mudou lá, mude aqui.

`nodo.mjs` abre o jogo inteiro no Node, com um DOM de mentira. Serve a contas e lutas; imagem, som e desempenho só no navegador. `bot.js` é o jogador automático, só para testes e vídeos.
