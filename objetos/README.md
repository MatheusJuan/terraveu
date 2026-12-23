# Objetos de cenário com frente

Bancada de criação, Processador (fornalha), Baú pequeno e Lanterna de abobrilha redesenhados, com direção gravada no mundo. Comparados com a 1.43.0 (`b4dbd33`).

| Antes e depois | Outras imagens |
|---|---|
| [Bancada](comparativo-bancada.jpg) | [As quatro direções de cada objeto](direcoes.jpg) |
| [Processador](comparativo-fornalha.jpg) | [Save da 1.43.0 aberto na versão nova](save-antigo.jpg) |
| [Baú](comparativo-bau.jpg) | [Baú com parede atrás e com bloco em cima](limites.jpg) |
| [Lanterna](comparativo-lanterna.jpg) | [Na mão e no ícone](mao-e-icone.jpg) |
| | [Contorno da mira e rachaduras](contorno.jpg) |

Todas são capturas do jogo, com a mesma câmera, hora e qualidade (alta) nas duas versões.

## O que mudou em cada objeto

**Bancada.** Era um cubo com o mesmo desenho nos quatro lados. Agora tem tampo grosso, quatro pés, gaveta na frente, caixa de ferramentas embaixo, martelo pendurado à direita, serrote à esquerda e travessa atrás. O tampo leva uma régua de cobre na beira da frente. A altura continua um bloco inteiro: o que estava apoiado nela não flutua.

**Processador.** Boca funda só na frente, com arco de cobre e uma luz ciano. As laterais têm contraforte e as costas são lisas. Ligado, aparecem brasas e fogo com volume. A fumaça é a mesma de antes, sem alteração no código, e agora sai de uma chaminé de cobre que cobre a área de onde ela já nascia.

**Baú.** Fecho com luz ciano na frente, dobradiças nas costas, alças nas laterais e tampa em dois degraus. O corpo é oco, com a luz âmbar do conteúdo no fundo. A tampa gira sempre no mesmo eixo, na traseira.
- Abre 77 graus, para não entrar na parede de trás.
- Com um bloco em cima, só entreabre (8 graus). O inventário abre do mesmo jeito.

**Lanterna.** Corpo em gomos com talo. O rosto é uma única face na frente; o resto é casca. A luz é a mesma (15).

## Como a direção é gravada

O mundo salvo guarda o **número** do bloco em 1 byte. Por isso:

- Os 170 números da 1.43.0 não mudaram. `bancada`, `fornalha`, `fornalha_on`, `bau`, `bau_ab` e `lanterna_abobora` passaram a significar "frente para +z", a direção padrão.
- As outras três direções são 18 blocos novos no fim da lista: `bau_d0`, `bau_d1`, `bau_d3` e assim por diante. São 188 de 256 números possíveis.
- Ao colocar, a frente olha para o jogador.
- Ligar e desligar o processador troca `fornalha_d1` por `fornalha_d1_on`. A direção faz parte do nome, então o código que já existia preserva a direção, o conteúdo e a fumaça.
- As direções novas não viram item. Quebrar qualquer uma devolve o item original.

**Saves antigos** abrem com tudo olhando para +z. Baús gerados no mundo também usam essa direção, então o de uma mina pode ficar de costas para o túnel. A exceção é o baú da cápsula, em mundos novos: ele nasce de frente para a porta.

**O caminho inverso não funciona:** um mundo salvo nesta versão tem números que a 1.43.0 não conhece.

## Como a Asset Forge foi usada

1. **Leitura do jogo.** O shader do terreno só aceita faces retas nos seis eixos. A forma veio de caixas na grade de 16, como a cama e a fogueira, e não de triângulos inclinados. O shader não foi alterado.
2. **Silhueta antes de detalhe.** Um sinal principal por objeto (tampo com pés, chaminé, tampa em degraus, gomos com talo) e no máximo dois secundários.
3. **Paleta única.** Madeira rubra, cobre, pedra azulada e um ponto de ciano. Cada caixa recebe o desenho inteiro com a quina marcada, e isso dá o acabamento chanfrado.
4. **Revisão por captura.** Quatro rodadas. O que foi corrigido: bancada rosada, boca do processador pequena e fogo estourado, ferramentas ilegíveis, abóbora menor que o bloco, tampo branco no item segurado e faces que piscariam na lanterna.

As medidas ficam em `FORMAS`, no `src/objetos.js`, e fazem o papel da ficha JSON da skill.

## Código

| Arquivo | O que tem |
|---|---|
| `src/objetos.js` | formas, colisão, direções e nomes; entra antes do núcleo e também roda no Worker e no Node |
| `src/objetos-texturas.js` | as 12 pinturas; entra no trecho TEXTURAS do `render.js`, o que os Workers do menu novo executam |
| `src/objetos-visual.js` | tampa do baú, item na mão e ícone; entra no `jogo.js` |
| `src/nucleo.js` | chamada do módulo e a malha de modelos: pula faces escondidas, usa a luz do vizinho, aceita o desenho inteiro na face e ficou mais rápida (saída idêntica para os modelos que já existiam) |
| `src/jogo.js` | ganchos de uma linha: colocar, abrir, quebrar, mirar, desenhar item e ícone, cápsula |
| `src/render.js` | saíram as pinturas antigas de `bancada_topo`, `bancada_lado`, `forno_lado`, `forno_aceso`, `abobora_lado`, `abobora_topo` e `abobora_cara`, e entrou a marca `//@@OBJETOS_TEXTURAS@@` |

Os três que eram cubo continuam contando como opacos para o resto do jogo. Luz, tocha de parede, cerca e gerador solar se comportam como antes.

A colisão, a mira e o contorno usam uma caixa só por objeto. Bancada, processador e baú têm a mesma caixa da 1.43.0; a da lanterna ficou 2/16 mais baixa. Na bancada, o contorno e as rachaduras cobrem o bloco inteiro, inclusive o vão entre os pés. O baú agora mantém a altura com a tampa aberta: antes, a caixa dele baixava enquanto o inventário estava aberto.

## Testes

| O que | Resultado |
|---|---|
| Colocar nas quatro direções, salvar, recarregar, quebrar, receitas, tocha e cerca | 52 de 52 |
| Baú: abrir cada direção pelos quatro lados, itens, salvar aberto, reabrir fechando, baú grande, fabricar com baú perto, cápsula | 36 de 36 |
| Processador: fundir, ligar, desligar, fumaça, luz e quebrar ligado nas quatro direções; refinador | 15 de 15 |
| Save feito na 1.43.0 sem alterações e aberto aqui: blocos, luz, recipientes, fusão em andamento e saque de baú gerado | 12 de 12 |
| Colisão, subir em cima e mira; em cima do baú enquanto ele abre | 10 de 10 |
| Roteiro geral do projeto (`teste-navegador.js`) | 285 de 285 |
| Núcleo (`node teste.cjs`), com dois testes novos: números antigos e direção; toda textura tem pintura dentro do trecho dos Workers | 18 de 18 |

Para repetir (Edge sem janela, salvamento de teste, porta sorteada). Os testes montam o que está em `src/`; para testar outro HTML, use a variável `DEPOIS`:

```powershell
$env:ANTES = "C:\caminho\terraveu-1.43.0.html"   # git show b4dbd33:terraveu.html
node objetos/teste-objetos.mjs direcao           # ou bau, fornalha, save, colisao, geral
node objetos/fotos.mjs depois bau                # capturas; depois: python objetos/folha.py
node objetos/medir.mjs 60                       # espera até 60 s por cena pela máquina livre
```

## Desempenho

**Tempo de quadro: não medido.** Outros programas ocuparam a máquina em todas as tentativas. O roteiro está pronto e descarta sozinho as rodadas com a máquina ocupada: `node objetos/medir.mjs 60`.

O que não depende da carga da máquina, contra a 1.43.0:

| 361 objetos encostados, o pior caso | 1.43.0 | Agora |
|---|---|---|
| Chamadas de desenho | 589 | 589 |
| Triângulos no quadro inteiro | 1,94 milhão | 2,05 milhões |
| Vértices nos pedaços de mapa com os objetos | 32.524 | 143.600 |

- Numa casa comum, com 9 objetos, o quadro vai de 2,417 para 2,422 milhões de triângulos.
- Cada objeto tem de 64 a 214 triângulos; antes eram 12.
- São 5 texturas novas, cerca de 1 MB de memória de vídeo.
- **Um custo que apareceu e foi reduzido:** refazer a malha quando se coloca um bloco. O trecho que desenha modelos ficou 3,6 vezes mais rápido (de 80 para 22 ms com 256 objetos num único pedaço, já com a máquina carregada), com saída idêntica. Ainda custa mais que um cubo: um depósito com dezenas de baús é o caso a observar.

## Não testado ou em aberto

- Só a placa de vídeo desta máquina e só a qualidade alta nas capturas.
- O tempo de quadro, com a máquina livre.
- Itens largados: cada um destes agora usa de 6 a 22 peças, e antes usava 1. O teto do jogo é 3.600 peças por quadro. Só preocupa com mais de uma centena de baús ou processadores soltos juntos.
- **Baú grande destoa:** segue roxo, com o fecho igual nos dois lados e a tampa abrindo conforme quem olha. Não foi alterado, como combinado.
- **Refinador:** segue com as quatro faces iguais. Também não foi alterado.

## Ao mexer nestes objetos

- **Números de bloco:** a chamada `OB.montar(...)` precisa continuar sendo a última antes de `const N = blocos.length`, e `...OB.TEX`, o fim da lista de texturas.
- **Pinturas:** ficam em `src/objetos-texturas.js`, que entra no trecho TEXTURAS do `render.js`. É o trecho que os Workers do carregamento executam; pintura fora dele não chega ao menu. O `teste.cjs` acusa.
- **Item na mão:** em `pecaItem`, a linha `blocos[it.bloco].vira` vem antes das outras de bloco.
- **Cenários do menu:** os três atuais não têm nenhum destes objetos. Se um novo tiver, rode `node cenarios.cjs`.
