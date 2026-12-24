# Oficina de autômatos

Frente 35, prefixo `OF_`. Mora em `src/frentes/35-oficina*`. Fora daí, ganchos curtos nos `30-robos*`: o botão direito da estação, o despertar e os números que uma especialização troca. Zero bloco e zero textura.

| Arquivo | O que tem | Roda no Node |
|---|---|---|
| `35-oficina.nucleo.js` | os dois módulos, o registro e as duas receitas | sim |
| `35-oficina-a-regras.js` | pesquisa, planta 5 × 5, os quatro encaixes de cada robô, as especializações, percurso da garra, de que lugar é um baú | sim |
| `35-oficina-b-modelos.js` | terminal, holograma, caderneta | |
| `35-oficina-b2-mesa.js` | mesa, ponte, garra e bateria | |
| `35-oficina-b3-pecas.js` | as dezoito peças e onde cada uma prende | |
| `35-oficina-c-mundo.js` | módulos na estação, energia, estudo, registros | |
| `35-oficina-c2-mesa.js` | montagem no mundo, conferência do material e desenho | |
| `35-oficina-c3-despertar.js` | o primeiro dia do robô, na estação de energia | |
| `35-oficina-d-tela.js` | telas de pesquisa e de montagem | |
| `35-oficina-z.js` | ligação com o jogo | |

## Como funciona

- **Módulo na estação:** `OF.o.modulos["x,y,z"]` diz o que há em cada estação livre. O botão direito passa por `OF_usar`, chamado pelos robôs.
- **O estudo cobra tudo no começo**, energia também, e guarda os segundos que faltam. Por isso segue com você longe.
- **O material sai em `OF_fixa`**, no instante do encaixe, conferido de novo. O que está no ar é só desenho: vive em `OF_vis` e some ao sair do mundo.
- **A oficina só se reavalia com os quatro cantos carregados.** Longe, tudo parece rocha, e a mesa cuspiria as peças.
- **Peças no ar são as juntas do modelo aprovado**, escondidas e mostradas pelo `fora` de `desenharJuntas`.
- **Robô novo:** o item leva `dorme: 1`, e o robô nasce com `r.com`. Quem não tem `r.com` nem passa por aqui.

## Acrescentar um robô à mesa

Uma entrada em `OF_MONTA`, com custo e juntas por encaixe, e os gestos em `OF_GESTOS`. O teste reprova se a soma não for a receita ou se faltar junta.

## Especializações

- **A tabela é `OF_ESP`**: preço, ganho, perda e o que muda. `RO_T(r)` devolve o tipo do robô já com a especialização; sem nenhuma, é o próprio `RO_TIPOS[r.t]`. **Nos ofícios, leia os números por `RO_T(r)`**, nunca direto da tabela dos tipos.
- **`tempo` e `gasto`** multiplicam a duração e a bateria de uma ação, num ponto só: `RO_executar`.
- **Na mesa**, o robô é o próprio item da mochila, em `m.robo`, com `passo: 4`. Esvaziar a mesa precisa limpar `m.robo`, senão ele se duplica.
- **Nenhuma cria item do nada.** Tábua do Serrador é a conta da receita; a Peneira só descarta.
- **O Lenhador sempre replanta a mesma espécie**, em qualquer modo (decisão de Hualter, 23/12). `replanta()` prova.
- **Especialização nova:** uma linha em `OF_ESP`, uma peça em `OF_PECAS`, o ganho e a perda em `oficio()` e uma cena em `demo()`, no `painel.js`.

## Ferramentas

```
node teste-oficina.mjs regras                   só as contas, no Node
node teste-oficina.mjs [parte...]               no Edge sem janela, pela trava; pede uns 2,7 GB livres
QUAL=alta FOTOS=<pasta> node teste-oficina.mjs fotos
node laboratorio/magias/montar.cjs galeria <pasta> oficina.html laboratorio/oficina/painel.js previa-oficina-p4
node laboratorio/oficina/previa-teste.mjs <oficina.html> <pasta das fotos> comeco|fim|esp|demo [robôs]
```
