# Chefes: Sandworm e Urso-coruja

Documento da frente `chefes`. Tudo mora em `src/frentes/20-chefes*`, em `laboratorio/chefes/` e em `teste-chefes.mjs`. Fora daí, só `chefe()`, em `src/vida.js`.

| Arquivo | O que tem |
|---|---|
| `20-chefes.nucleo.js` | quatro blocos, as duas recompensas, o sino das Dunas e a toca dos Picos |
| `20-chefes.texturas.js` | três pinturas |
| `20-chefes-a-comum.js` | estado (`CH`), areia, avisos no chão, tremor, sons, pedaços do corpo e recompensa |
| `20-chefes-b-sandworm.js` | modelo, curvas do corpo e a Presa |
| `20-chefes-c-sandworm-luta.js` | a luta do Sandworm e o sino |
| `20-chefes-d-urso.js` | modelo, poses e o Manto |
| `20-chefes-e-urso-luta.js` | a toca, o ninho, o sono e a luta do Urso-coruja |
| `20-chefes-z.js` | encaixe no jogo, salvamento e ícones |

## Sandworm

**Como aparece.** Nas Dunas, raramente, costelas de pedra guardam um sino. Três toques seguidos (botão direito, com até 12 s entre eles) acordam o chefe. O primeiro e o segundo só avisam. Andar, correr ou parar no deserto nunca o chama. O diário conta onde procurar antes de ele ser visto.

**Onde fica o sino.** Um lugar possível a cada 160 blocos. Fica de fora o que estiver em mesa ou oásis, com pântano tóxico a até 36 blocos, com entrada de caverna grande a menos de 30 ou túnel dela a menos de 16, e perto de mina ou estrutura. As árvores do Véu saem inteiras da área, com 3 blocos de folga para a copa.

**Luta.** 300 de vida. Fechado, recebe metade do dano; aberto, 1,25 vez.

| Fase | Vida | Golpes |
|---|---|---|
| 1 | até 75% | investida em arco |
| 2 | até 50% | engolida, anunciada por um círculo na areia, e arco |
| 3 | até 25% | jorro de torrões, cada um com a sombra marcada, engolida e arco |
| 4 | final | dois arcos emendados, jorro e engolida, 34% mais rápido |

Depois de todo golpe ele tomba e abre as lajes por 3,5 a 4,6 s, com os flancos em brasa.

**Areia.** Rastro, montes, buracos e círculos são só desenho e somem sozinhos. A única coisa que ele tira do mundo é Bulbeira natural na faixa do golpe: ela tomba inteira e não solta nada. Desviar faria de toda árvore um abrigo. A plantada é edição do mundo, conta como obra e fica de pé.

**Onde pode sair.** Só em coluna natural de areia, a 3 blocos ou mais de qualquer edição do jogador, ruína, mina ou costela, com faixa livre para o corpo deitar. O lugar é conferido de novo na hora de abrir. Quem se fecha numa casa recebe o jorro, que bate nas paredes.

**Clima.** Lê a tempestade de areia do jogo, sem mudar `J.clima`: na força 3, os avisos duram 25% mais. Escreve `J.chefeAreia`: 0,15, 0,3, 0,6 e 1, uma por fase, e volta a 0.

## Urso-coruja

**A toca.** Dentro dos Picos, piso acima de y 50, salão de 32 por 28 blocos e 13 de altura, túnel reto até a encosta e dois dentes de gelo aceso na boca. O centro e a boca ficam na neve (`coluna().neve`), longe de salão, túnel, mina e estrutura. Cerca de 5 por quadrado de 2.000 blocos. Nos relevos antigos, que não informam neve, vale a altura do chão nevado, e só no centro.

As paredes são de gelo comum. Do teto pendem cristais ciano, os mesmos das cavernas grandes. O ninho é desenho: não gasta número de bloco nem barra ninguém.

**Como acorda.** Dorme no ninho. Acorda com passos a 9 blocos, com alguém abaixado a 4, ou com um tiro.

**Luta.** 320 de vida. De guarda fechada, recebe 60% do dano; aberto, 1,25 vez.

| Fase | Vida | Golpes |
|---|---|---|
| 1 | até 66% | duas patadas; investida |
| 2 | até 33% | três patadas; investida; rugido, que derruba gelo do teto |
| 3 | final | tudo isso, o salto com onda no chão, 28% mais rápido |

A investida só para na parede ou num pilar: quem desvia o deixa tonto por até 3,6 s. No túnel, ele entala 7 blocos antes da boca: nunca sai da caverna. O gelo cai até o primeiro sólido, então um telhado protege. A onda do salto se pula.

**Robôs.** `CH_arenaEm(x, y, z)` diz se o ponto é da toca, com o túnel, ou das costelas do sino.

## Regras dos dois

- **Um chefe por vez.** Com um vivo, o sino não responde, o Urso-coruja não acorda e o Guardião espera. O Guardião continua igual.
- **Dificuldade.** No Calmo nenhum dos dois acorda. No Duro vale o acréscimo de dano que o jogo já tem. No Construtor o ovo do catálogo chama a luta, sem ferir ninguém.
- **Fugir, morrer ou sair da área** encerra a luta sem castigo e sem prazo: dá para chamar de novo na hora.
- **Vencer** paga uma vez, no lugar onde ele caiu, e só depois da animação. O chefe volta em cinco dias.
- **Fechar o jogo no meio:** a luta recomeça com a mesma vida. Se o golpe final já tinha sido dado, a recompensa cai ao reabrir.
- **A vitória não conta como vencer o Guardião do Véu**, nem na missão.

| Recompensa | O que faz |
|---|---|
| Presa do Sandworm | lâmina com 12 de dano (a de prisma e a multiferramenta Mk V têm 10) e 1.600 de uso. Não libera módulo |
| Manto do Urso-coruja | peitoral com 6,4 de defesa (o de prisma tem 5,1). Nenhuma queda tira mais de 3 de vida |
| Os dois | 3 a 5 essências; o Sandworm, 3 a 4 prismas; o Urso-coruja, 1 a 2 adamantes |

## Como funciona

- **O corpo do Sandworm é uma função do tempo** (`CH_arco`, `CH_engolida`, `CH_jorro`). Uma curva é a inclinação ao longo do comprimento; dobrar é misturar duas inclinações, então ele nunca estica. Pose, colisão, laboratório e testes usam a mesma conta.
- **Cada aro é um alvo.** Os pedaços entram em `J.mobs` com `de` apontando para o chefe, fora de `MOB`, e repassam o dano. A vida é uma só. Código que procura o chefe deve ignorar quem tem `de`.
- **O corpo do Urso-coruja lê intenções.** A luta escreve `m.ch.pose` e a pose suaviza.
- **O estado da luta mora no chefe** (`m.ch`), não no jogador nem na câmera.
- **A derrota não passa por `ferirMob`,** que contaria como vitória sobre o Guardião.

## Um chefe novo neste sistema

1. **Criatura:** `MOB.nome` com `chefe: true`, `BICHOS.nome` e `ESCULPIDOS.nome`, como qualquer outra.
2. **Luta:** um item em `CH_LUTA`, em `20-chefes-z.js`, com seis campos.

| Campo | O que é |
|---|---|
| `fases` | frações de vida em que cada fase começa, por exemplo `[1, .66, .33]` |
| `monta(m, centro)` | põe o chefe em `CH.m` e cria `m.ch` com `CH_chefe(m, {...})`. Precisa de `estado`, `t`, `fase`, `centro`, `ferir(dano, parte)` e de `pos` ou `toca`, o lugar onde a recompensa cai |
| `acorda(centro, vida)` | devolve `null` se `CH_outro()`; senão `criarMob`, `monta` e o chefe. É por aqui que a luta volta ao reabrir o jogo |
| `pensa(m, dt)` | a decisão de cada quadro |
| `toca(m, dt)` | o contato com o jogador |
| `desenha(m, t)` | o corpo e os avisos no chão |

3. **Vida a zero:** `ferir` põe `c.fatal = true` e segura a vida em `CH_QUASE`; a animação termina em `CH_some(m)` e `CH_paga(nome, lugar, dias)`. Assim a derrota não conta como a do Guardião.
4. **Recompensa:** em `MOB.nome.cai`, com `[item, de, até]`, e o item no núcleo com `achado: 'nome do chefe'`.
5. **De graça:** um chefe por vez, barra com o nome, salvar e reabrir no meio, recompensa que não se perde nem se paga duas vezes, veneno e ovo do Construtor.

## Refazer

```
node laboratorio/chefes/montar.cjs lab <pasta>
node laboratorio/chefes/montar.cjs previa <pasta>
node laboratorio/chefes/folha.mjs <saida.jpg> arco "Q.lado(10,20,6,3)" "-0.7,0.8,2.4"
node laboratorio/chefes/folha-urso.mjs <saida.jpg> rugido "0.6,1.5,2.4"
node laboratorio/chefes/video.mjs sandworm <pasta>
node teste-chefes.mjs                 (uma parte por vez)
node teste-chefes.mjs geracao toca    (só Node, sem navegador)
node teste-chefes.mjs custo
```

O jogador automático de `bot.js` serve só a testes e vídeos.
