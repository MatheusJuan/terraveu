# Mundo: porte da 1.61.0 (`8fc1906`)

Continuação de [paridade/mundo.md](../paridade/mundo.md). Tudo abaixo foi comparado com o `src/` da 1.61.0 no Node, salvo onde está dito.

| Item | Estado | Prova ou falta |
|---|---|---|
| Degradê do chão do vulcão (`solo`, `rubro`, `agulha`) | igual | `mundo-nativo.mjs`: 789 chunks, nove mundos, gerações 1 a 4, bloco a bloco |
| Degradê de pedra nos picos e encostas | igual | Os mesmos 789 chunks |
| Degradê nas cavernas e no sumidouro | igual | Os mesmos 789 chunks |
| Relevo distante com a cor de `c.solo` | igual | `mundo-malha.mjs`, dez lugares |
| Cinco blocos de paisagem (90-blocos) | igual | Os cinco aparecem nos 789 chunks |
| Chunks protegidos, agora com a frente `blocos` | igual | Três mundos com metade dos chunks já construída, e um lugar de cada frente em `mundo_por.gd` |
| Números antigos de bloco, 0 a 255 | igual | Os 256 nomes da tabela da 1.57 estão nos mesmos números |
| Bloco acima de 255: pôr, salvar em `edAlto`, reabrir | igual | `mundo_antigo.gd`, com os cinco |
| Bloco que esta versão não conhece, num salvamento | parcial (a mais) | O original quebra ao malhar (`malhar()`, conferido); aqui fica o terreno, e a troca continua guardada |
| Guardião: entrada que se vence a pé (`sobeAPe`) | igual | Lugares em `mundo_regras.gd` e blocos em `mundo-nativo.mjs` |
| Fênix: `RAIO.ninho` 2,9 | igual | Blocos da cratera em `mundo-nativo.mjs` |
| Capim em três alturas, e o alto vira médio sob teto | igual | `mundo-malha.mjs` |
| Trilho e vagonete, com alinhamento ao trilho vizinho | igual | `mundo-malha.mjs`: vagonete solto e nos dois eixos |
| Cristais com textura alternada e veios novos | igual | `mundo-malha.mjs` |
| Balanço das árvores no byte da face, peça sólida em 3 | igual | `mundo-malha.mjs`, byte a byte. Quem balança é o shader, da frente ar |
| Mundo salvo na 1.57 e reaberto | igual | `mundo_antigo.gd`: 11 lugares, 99 chunks e 3.163 blocos construídos, com luz |
| Entrada em parcelas da 1.60.1 | parcial (adaptado) | Só o limite de 2,5 ms por quadro; ver abaixo |
| Aparência com as texturas novas | igual | Com as seis frentes juntas: floresta, duas minas e vulcão, contra o original, na ficha [ar](ar.md) |

## O que muda num mundo antigo

O que foi construído não muda. O terreno em volta, sim, e é o jogo original que decide assim: os degradês da 1.61 valem também nos chunks já construídos. Na prova, 7.182 blocos de terreno foram repintados nesses 19 chunks, quase todos de rocha para musgo, pedra ou cascalho. Só os blocos de paisagem respeitam a proteção.

**A proteção depende de tabela regerada.** `Salvar.protecao()` lê `FRENTES_GERAR`. Com a tabela da 1.57, a frente `blocos` fica de fora e o mundo antigo perde a proteção dela. Rode `node godot/jogador/dados.mjs` depois de juntar; `mundo_antigo.gd` acusa se faltar.

## Mais de 256 blocos

São 261. `Mundo.Chunk.b` passa de um byte para um número de 32 bits por bloco, porque o GDScript não tem lista de 16. Quem ainda entrega bytes ao chunk é convertido na entrada. Um chunk ocupa 144 KB de blocos, contra 36 KB. Ler um bloco ficou por volta de 10 ns mais caro.

Por causa disso mudei, só no tipo ou no tamanho da tabela: `ar/clima.gd`, `robos/robos.gd`, `tela/cartografia.gd`, `vida/vida.gd` e as provas `magia_mundo.gd`, `robos_bancada.gd` e `veu_mundo.gd`.

## Entrada em parcelas (1.60.1): o que entrou e o que não

O original limita, por quadro, 2,5 ms de trabalho, **um** chunk novo e dois recortes. Aqui entrou só o limite de tempo, que era de 5 ms.

- **Um chunk por quadro: não entrou.** No original, acender é o mais caro. Aqui a luz é nativa e custa cerca de 0,3 ms, então o limite só atrasaria a chegada do terreno.
- **Dois recortes por quadro: não entrou.** Não há recorte: a malha lê os chunks direto, em outra linha de execução.

Correndo 200 blocos pela cena, semente 4242, qualidade Média, uma passagem cada, com o computador dividido com outras sessões:

| Folga | Terreno no quadro: P99 | Pior | Quadro inteiro: P99 | Pior | Acima de 50 ms |
|---|---|---|---|---|---|
| 5 ms | 3,6 ms | 15,8 ms | 21,7 ms | 32,1 ms | 0 |
| **2,5 ms** | 3,1 ms | **4,5 ms** | 21,5 ms | 34,4 ms | 0 |

Os quadros mais longos são do laço do jogo, não do terreno. Do pedido até jogar, 0,9 a 1 s nas duas.

## Como refazer

| Passo | Comando |
|---|---|
| Biblioteca e tabelas de bloco | `node godot/ferramentas/nativo.mjs` |
| Tabelas do mundo e do jogo | `node godot/ferramentas/mundo.mjs`, `node godot/jogador/dados.mjs`, `node godot/ferramentas/dados.mjs`, `node godot/ferramentas/fichas-robos.mjs dados` |
| Blocos | `node godot/ferramentas/nativo.mjs prova` e `node godot/provas/mundo-nativo.mjs` |
| Luz, malha e relevo distante | `node godot/provas/mundo-malha.mjs` |
| Mundo da 1.57 | `node godot/provas/mundo-antigo.mjs` e `vez.mjs leve provas/mundo_antigo.gd` |
| Regras, água, lava e `por()` | `mundo-gabarito.mjs`, `mundo-por.mjs`, e `vez.mjs leve provas/mundo_regras.gd` e `mundo_por.gd` |

`T.perto`, do laboratório, aplica as trocas salvas sem subir o topo do chunk, e a luz sai diferente da do jogo. A prova do mundo antigo carrega os chunks como `chunks()` faz.
