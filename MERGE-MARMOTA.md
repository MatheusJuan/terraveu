# Para o Marmota: como juntar este pacote

Branch: `hualter/pacote-terraveu-2026-12-23`. Base exata: **`alpha-1.54.0` em `f5a0bc6`** (23/12/2026, 19h09). A `main` estava em `ed7b3ff`, na 1.53.0.

Nada foi publicado na `main` nem na `alpha-1.54.0`. Não há PR aberto: você junta quando e como quiser. A versão no `CHANGELOG.md` ficou 1.55.0; renumere se já estiver usando esse número.

## Leia antes: não vai para a `main` ainda

**O Hualter ainda não avaliou o visual do Sandworm e do Urso-coruja.** Junte e teste numa branch sua, mas espere o sinal dele para levar à `main`. Os dois estão aqui porque a Fênix e o Guardião usam o sistema deles.

## Leia antes: os blocos acabaram

**Com este pacote, o jogo usa 256 dos 256 números de bloco.** O mundo salvo guarda um byte por bloco.

| Número | Bloco |
|---|---|
| 0 a 252 | Os seus, até a 1.54.0 em `f5a0bc6`, na mesma ordem |
| 253 | `costela` |
| 254 | `sino_areia` |
| 255 | `robo_estacao` |

- **Se você criou bloco depois de `f5a0bc6`, avise o Hualter antes de juntar.** O núcleo para com erro ao passar de 256.
- Depois que alguém jogar com este pacote, a ordem não pode mais mudar.
- Para caber, o arenito e o gelo aceso dos chefes deixaram de ser blocos. O sino assenta em `barro`, e a toca se acende com `lume`.
- Para blocos novos daqui em diante, alguém precisa decidir entre reaproveitar números ou mudar o formato do mundo. Não mexemos nisso.

## O que entrou

| Parte | Commits de origem | Junção |
|---|---|---|
| Pacote 2: onze criaturas, Sandworm, Urso-coruja, nove robôs e clima visual | `a1e56c8` | `9ef7d29` |
| Fênix de Obsidiana e o encaixe `relevo` (`5e91660`) | `a100633` | `9135f09` |
| Magias 3D, Observatório do Véu e a luta nova do Guardião | `155da52` e `1128270` | `afaebcc` |
| Versão 1.55.0, com `CHANGELOG.md` e `terraveu.html` montado | | `dd18316` |
| A sua atualização das 19h09 (`f5a0bc6`) | | `bf278a2` |
| Lenhador deixa o Lume-gigante de pé: a árvore não tem muda, e o robô travava | | `c765e8f` |
| Provas passadas para a base da 1.54 e jogo remontado | | `9ac44c4` |

Quase tudo mora em `src/frentes/`, que entra sozinho na montagem. O guia é `src/frentes/LEIA.md`.

**O que mudou nos seus arquivos**

| Arquivo | Mudança |
|---|---|
| `src/nucleo.js` | Encaixes das frentes, proteção do que já foi construído e `relevo`, o que se vê de longe |
| `src/jogo.js` | Encaixes das frentes, regras de nascimento por criatura, `protege` e `frentes` no mundo salvo |
| `src/vida.js` | `chefe()` só mostra a barra. O Guardião não surge mais à noite: ele espera no Observatório. A chuva mora em `src/frentes/40-clima.js` |
| `src/render.js` | Ponto de desenho das frentes e luzes de magia. Sem magia, a imagem é a mesma |
| `src/mercado.js` | Uma fala, que mandava procurar o Guardião à noite |
| `montar.cjs` e `montar.py` | Leem `src/frentes/`. O `montar.py` estava com a lista antiga de cenários e não montava mais |

**Som: o seu continua como você fez.** O tema do Guardião e a voz dele são os da 1.54. Só dois acertos:
- `efeito(nome)` sem som próprio usa a `voz` da criatura em `MOB`. Sem isso, as onze novas ficariam mudas.
- A trilha de batalha ignora criatura com `m.oculto`. Ela entregava o cipó disfarçado de árvore.

## O que ficou de fora, de propósito

- **Efeitos e trilhas novos** para os chefes: em avaliação pelo Hualter.
- Vídeos, prévias, EXE e gravações de teste.
- Inimigos do Véu, fauna dos biomas novos e Estação de Montagem: não começaram.

## O que ainda espera avaliação

- **Sandworm e Urso-coruja:** o visual dos dois, como dito no começo.
- **Fênix:** visual aprovado. Em aberto: cume 16 blocos mais baixo, uma por cratera para sempre, cerca de 30% das crateras, e a Pluma.
- **Guardião:** visual aprovado, com os dois roxos e o piso violeta. Em aberto: volta em cinco dias, vida 1900 e raridade do Observatório.
- **Escorpião na luta do Sandworm:** os escorpiões das Dunas continuam aparecendo durante a luta e ferroam quem para. O Guardião afasta os intrusos; o Sandworm, não.
- **Dificuldade para uma pessoa:** quem lutou foi um jogador automático.
- **Sons dos chefes, dos robôs e da chuva:** ninguém ouviu.
- Outra placa de vídeo, controle, Firefox e coop: não testados.

## Mundos salvos

- Mundos antigos abrem com o terreno deles. O que já foi construído não muda: cada frente guarda, na primeira vez que o mundo abre com ela, onde já havia obra.
- **Um mundo salvo neste pacote não deve voltar para a 1.54:** ela não conhece os blocos 253 a 255. Faça cópia antes de testar com mundo de verdade.

## Provas

Rodadas neste computador em 23/12/2026, sobre a branch já junta com `f5a0bc6`. O navegador é o Edge sem janela.

| Prova | Resultado |
|---|---|
| `node montar.cjs` e `python montar.py` | Saída idêntica, igual ao `terraveu.html` da branch, também num checkout limpo |
| `node teste.cjs` | 22 de 22 |
| `teste-personagem.mjs roteiro` | 318 de 318 |
| `teste-mundos.mjs`: mundos da 1.43, 1.49, 1.53 e 1.54 | 71 de 71 |
| `teste-chefes.mjs` | 144 de 144, somando a repetição de `golpes` |
| `teste-robos.mjs` | 130 de 130. O Lume-gigante saiu da lista de corte e é conferido em `teste-juncao.mjs` |
| `teste-clima.mjs` | Passa. Com tempo aberto e sem magia, a imagem em cinco lugares é idêntica à da 1.54 pura, ponto a ponto |
| `teste-magias.mjs`: Node, dano e três vistas | Passa |
| `teste-fauna.mjs`: população, golpes, modos, jogo e nascimento, mais núcleo e mundo antigo | Passa. A fauna não muda nenhum dos 144 chunks comparados |
| `teste-fenix.mjs`: Node e página | 82 de 82. Oito lutas seguidas não acumulam malha |
| `teste-guardiao.mjs`: terreno, lugar, selo, luta, salvar e mundo antigo | 47 de 47 |
| `teste-juncao.mjs`: frentes juntas | 7 de 7 |
| `objetos/teste-objetos.mjs`: direção, baú, fornalha e colisão | Passam |
| `teste-personagem.mjs perfil`, `fluxo`, `memoria` e `hud` | Passam. A HUD é igual à da 1.54 |
| `teste-menu.mjs` | Passa, menos a contagem de shaders, explicada abaixo. Cinco idas e voltas não acumulam malha |
| EXE de ensaio com `npm run release -- --daqui`, a receita do seu workflow | Passa: abre, joga, salva, fecha e reabre com o mundo salvo. Feito em `9ac44c4`; depois dele só mudaram provas e este guia |

**Falhas conhecidas, que a sua 1.54 pura também tem:**
- `teste-menu.mjs`, "sem recompilar shader", nos sete cenários. A 1.54 prepara 18 shaders no menu; com este pacote são 22.
- `teste-personagem.mjs mundo`, "o formato do mundo não mudou", e `objetos/teste-objetos.mjs save`. As duas comparam com a 1.43.

**Prova que não vale nesta base:** `teste-magias.mjs igual`. Nesta branch, a foto dela varia até contra a própria versão, e a causa não foi isolada. Falhar ali não diz nada. A comparação de imagem que vale é a de `teste-clima.mjs seco`.

**Não medido depois da junção:** custo por quadro e memória durante a luta do Guardião. Na branch dele, a luta nova ficou até 1,3 ms por quadro acima da antiga, na Média e na Alta. A Ultra não coube na memória deste computador.

Algumas provas foram ajustadas nesta junção, e o motivo está no commit `9ac44c4` e no seguinte.

## Como juntar sem perder nada seu

1. Guarde o seu trabalho. `git status` precisa sair limpo: faça commit do que estiver aberto.
2. Traga a branch e crie uma sua, só para o teste:

   ```
   git fetch origin
   git switch alpha-1.54.0
   git switch -c teste-pacote-hualter
   git merge --no-ff origin/hualter/pacote-terraveu-2026-12-23
   ```

3. Se der conflito, é em algo que você mudou depois de `f5a0bc6`:

   | Arquivo | O que fazer |
   |---|---|
   | `terraveu.html` | Não resolva à mão. Aceite qualquer lado e monte de novo no passo 4 |
   | `CHANGELOG.md` | Fique com as duas partes |
   | `src/nucleo.js`, lista de texturas e blocos | Os seus vêm antes; `FR` vem sempre por último |
   | `src/vida.js`, `chefe()` | Fique com a versão deste pacote |
   | `teste.cjs`, listas `tem` e `natural` | Some as duas |

4. Monte e confira:

   ```
   node montar.cjs
   node teste.cjs
   ```

5. Abra o `terraveu.html` e jogue num mundo novo.
6. Deu certo: junte `teste-pacote-hualter` na sua branch. Deu errado: no meio de um conflito, `git merge --abort`; depois da junção, `git switch alpha-1.54.0`. Ela não foi tocada.

**EXE.** O workflow do Windows roda sozinho em `main` e `alpha-*`, então esta branch não o dispara. Ele roda quando o pacote entrar numa branch sua, ou à mão, em Actions, Windows, Run workflow.

## Achados no seu código, sem mudança nossa

**1. Menu: uma linha de `src/cenarios.js` virou comentário.** Na linha 19, o texto `// o ar do vulcão e do pântano acompanha o cenário` ficou no meio da linha e engoliu o que vem depois:

```
U.uCorte.value.set(...c.corte); J.t = c.t; J.m.get = () => 0;
```

Sem isso, o cenário do menu não recebe o próprio corte nem a própria hora do dia. Basta quebrar a linha depois de "cenário". Não mexemos porque muda a aparência do seu menu.

**2. Tema do Guardião.** O ruído longo que abre o tema do Guardião pede 2,4 s, mas a amostra em `criarMotor` tem 1 s e não se repete, então ele termina antes. Como o Hualter gostou do tema como está, não mexemos.
