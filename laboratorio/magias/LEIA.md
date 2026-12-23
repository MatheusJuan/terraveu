# Magias do Véu

Biblioteca de feitiços desenhados em 3D no mundo. Mora em `src/frentes/45-magias*`, com prefixo `MG_`. Fora daí, só quatro trechos em `src/render.js`: duas luzes em `U`, a declaração em `LUZES` e um bloco em `iluminar`.

| Arquivo | O que tem | Roda no Node |
|---|---|---|
| `45-magias-a-sinais.js` | os doze sinais, as malhas, o traço (`MG_anel`, `MG_fio`, `MG_grao`) e as luzes | sim |
| `45-magias-b-tempo.js` | fases, medidas padrão (`MG_PADRAO`), quem é atingido, campo de gravidade | sim |
| `45-magias-c-feiticos.js` | o desenho de cada feitiço (`MG_DESENHO`) e a paleta do Véu | sim |
| `45-magias-d-desenho.js` | shader, malhas instanciadas e as cinco vagas de luz | |
| `45-magias-z.js` | encaixe no jogo: lançar, andar, soar, ferir, portal | |

## Lançar um feitiço

```js
const m = MG_lanca('selo', [x, y, z], { dono: chefe, dano: 6, r: 4 });
MG_encerra(m); // desfaz sem golpe; MG_lanca já cuida do resto
```

`[x, y, z]` é o chão, menos no feixe, em que é o ponto das mãos. A magia anda, soa, fere e some sozinha.

| Tipo | Campos próprios | O que faz |
|---|---|---|
| `selo` | `r`, `alt` | doze sinais acendem como relógio; fechou a volta, detona |
| `feixe` | `dir`, `mira()`, `onde()`, `segue`, `r`, `alcance` | segue o alvo, alinha três anéis, trava e dispara; bloco no caminho protege |
| `chuva` | `raio`, `marcas`, `r`, `folga`, `espera`, `passo`, `alvo` | marcas separadas, cada uma no seu tempo; telhado protege |
| `portal` | `dir`, `cria`, `quantas`, `forca`, `aoSair(criatura)` | mostra a sombra e solta a criatura, sem XP nem itens; bater no anel o fecha |
| `campo` | `r`, `rFim`, `vao`, `gira`, `puxa` | fecha e puxa; a abertura nunca estreita |
| `coroa` | `r`, `alto`, `aneis`, `onde()` | um, dois ou três anéis em volta do corpo; dura até `MG_encerra` e não fere |

Campos de todos: `dono` (se a criatura sai do mundo, a magia se desfaz), `ritmo` (1.25 avisa por mais tempo, .8 por menos), `dano`, `motivo` (texto da morte), `s` (semente), `paleta` e `aoMudar(fase, magia)`.

Fases: `nasce`, o aviso (`acende`, `alinha`, `puxa` ou `sombra`), `trava`, `golpe` e `fim`. O estalo duplo de `trava` é o mesmo em todos os feitiços que travam.

**Quem chama cuida do intervalo.** Depois de um dano, o jogador fica 0,55 s sem levar outro. Dois golpes mais juntos que isso se anulam.

## Paleta

```js
{ prende: [r, g, b], fere: [r, g, b], saida: [r, g, b], nucleo: [r, g, b], luz: [r, g, b] } // cor linear; 1 é cheio, o núcleo passa disso
```

`prende` é o que segura, `fere` o que machuca, `saida` por onde escapar e `luz` a cor no ambiente (sem ela, vale `prende`). Se faltar a paleta, vale `MG_VEU`: dois roxos, sem azul. Deixe `fere` bem mais claro que `prende`: é a claridade que mostra o aviso enchendo.

## Desenhar outra coisa com o mesmo traço

Dentro do `desenhar(t)` da sua frente, chame `MG_anel`, `MG_fio`, `MG_grao` e `MG_luz(id, [x, y, z], raio, cor, força, fundo)`. Com `fundo` verdadeiro, a luz é de um lugar e usa uma vaga própria, a quinta: só uma por vez, e sem disputar com os feitiços. Nos anéis com sinais, `apagado` (0 a .9) diz quanto o sinal que ainda não acendeu aparece à noite. Tudo é escrito de novo a cada quadro, então parar de chamar basta para sumir. A frente precisa ter número maior que 45.

Anel e fio são o aviso. Grão é enfeite: só desenhe com `OP.particulas` ligado. Nada gira nem treme com `CALMO.matches`.

## Limites conhecidos

- São quatro luzes de feitiço no mundo inteiro, mais uma de ambiente. Pedindo mais, acendem as que mais pesam perto da câmera.
- A luz não faz sombra e atravessa parede. Por isso o alcance é curto.
- Água e vidro não recebem a luz.
- Uma magia dentro da água, vista de fora, aparece por cima dela.
- Nada é salvo. Quem conjura recomeça sem golpe no ar.

## Refazer

```
node teste-magias.mjs                                  contas, no Node
node laboratorio/magias/folha-sinais.mjs <saida.png>   os doze sinais
```
