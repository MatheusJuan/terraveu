# Robôs de automação

Frente 30 do pacote 2. Tudo mora em `src/frentes/30-robos*`, sem mexer em arquivo comum.

| Arquivo | O que tem |
|---|---|
| `30-robos.nucleo.js` | a estação (1 bloco), os itens e as receitas |
| `30-robos-a-modelos.js` | esculturas e poses da 1ª leva, rosto do visor e luzes de estado |
| `30-robos-a2-modelos.js` | esculturas e poses da 2ª leva |
| `30-robos-b-sistema.js` | lista de robôs, estados, caminho, energia, colocar e recolher, marcar área e baú, salvamento |
| `30-robos-c-tarefas.js` | `RO_TIPOS`: o ofício de cada robô da 1ª leva, e as ações dele em `RO_ACOES` |
| `30-robos-c2-tarefas.js` | o mesmo, da 2ª leva: Escavador, Carregador, Explorador, Pescador, Construtor e Cuidador |
| `30-robos-d-tela.js` | tela do robô, ícones, item na mão e fita da área |

## Como funciona

- **Robô e estação são um par.** O estado inteiro fica no objeto do robô, em `RO.lista`, com `dono`. Ele não entra em `J.mobs` nem em `MOB`: não some com a distância e não vira bicho do diário.
- **Decidir, andar, trabalhar, concluir.** `decidir(r)` devolve uma tarefa `{ a, p }` ou o nome do estado em que ele fica. O item só muda de lugar em `RO_ACOES[a].fim`, que confere tudo de novo. Salvar no meio não duplica nem perde.
- **Caminho:** busca em grade, até 3.000 células, refeita quando um bloco novo fecha a passagem. Anda, sobe um bloco e desce até três; quem voa corta em linha reta. Porta só no sentido da folha. Água, lava e fogo contam como parede.
- **Energia:** a estação puxa 9 por segundo do gerador com mais carga a até 4 blocos, ou da célula posta nela. Cada bloco andado custa 0,12, mais o custo da tarefa. Ele volta com o dobro do gasto do caminho de reserva.
- **Mundo descarregado:** o robô para. Só trabalha com a estação, os cantos da área e o baú carregados. A Sentinela, que acompanha o dono, depende só do pedaço onde está.
- **Árvores:** o Lenhador reconhece as do Véu pelos campos do bloco (`arvore`, `tronco`, `muda`) e as antigas por `acharArvore`, então o mesmo código roda na 1.48 e na 1.49. Precisa dos encaixes `arvoreDoVeu`, `presentesDe` e `tombarDoVeu`, que estão no `ensaio-pacote-2`. O que o jogador pôs ou plantou fica de pé: `posto()` e o registro `RO.mudas` separam uma da outra.
- **Preso ou soterrado:** depois de seis recusas seguidas de caminho ele mostra "bloqueado" e tenta a cada 3 segundos. Dentro de um bloco sólido por mais de 1,5 segundo, a estação o puxa. Quem cava também é puxado de um buraco sem saída.
- **Multiplayer:** nenhuma decisão usa a câmera. `RO_dono(r)` é o único lugar que diz quem é o dono.

## Ofícios da 2ª leva

- **Escavador:** só terreno. É solo o que se cava com a pá; rocha, basalto, escória e veios entram por `RO_ROCHA`. Fica de pé: bloco do jogador (`posto`), o que sustenta árvore, planta ou construção, a parede de água ou lava, o adamante e a arena de chefe (`CH_arenaEm`, quando a frente dos chefes estiver junto). Deixa um degrau por camada na beirada.
- **Carregador:** `RO_rec(chave)` é o recipiente conferido pelo bloco, e `RO_meter` põe cada coisa no lugar dela. Sem lista de nomes: item novo entra sozinho.
- **Explorador:** o farol usa a mesma luz da lanterna na mão (`U.uMao`), então vale um por vez e a do jogador tem preferência. O sonar só funciona no subsolo e não mostra adamante.
- **Pescador:** precisa de dois blocos de água de fundo. Uma isca por peixe.
- **Construtor:** `RO_planta` lista as posições; ele só preenche vazio, de baixo para cima, com cubo cheio.
- **Cuidador:** lê `COMIDA` e `cai` do próprio animal. Bicho novo da fauna entra sozinho.
- **Escavador e Construtor nascem sem área:** começariam cavando o quintal ou gastando o baú.

## Acrescentar um robô

1. Item e receita em `30-robos.nucleo.js`.
2. `RO_NOME` e `RO_poseNome` nos modelos, registro em `ESCULPIDOS.robo_nome` com a junta `visor`, e as luzes em `RO_LUZES`.
3. `RO_TIPOS.nome` com `n`, `cor`, `vel`, `slots`, `reserva`, `decidir`, e as ações novas em `RO_ACOES`.
4. Uma parte em `teste-robos.mjs` com contagem de itens e bloqueios. Laboratório e prévia pegam o tipo novo sozinhos; falta só o pátio dele em `previa.js`.

## Ferramentas

```
node teste-robos.mjs                                 testes, em dois navegadores (~1 min); a parte `veu` só vale por inteiro da 1.49 em diante
node laboratorio/robos/montar.cjs <pasta>            laboratorio.html e robos.html (prévia) com a música ao lado
node laboratorio/robos/vistas.mjs [pasta] [robô]     vistas múltiplas, trabalho, rostos e escala
node laboratorio/robos/capturas.mjs <pasta> [grupo]  fotos reais na base de demonstração (um grupo por robô, `base`, `tela`, `telas2`)
node laboratorio/robos/video.mjs <cena> <pasta>      quadros do vídeo
node laboratorio/robos/mundos.mjs <prévia da 1ª leva>  mundos de verdade da 1.43.0 e da 1ª leva, abertos nesta versão
```

A saída padrão fica em `laboratorio/robos/saida/`, fora do git. Portas 9621 a 9629.

## Limites conhecidos

- A bancada comum mostra todas as receitas do jogo, então os robôs aparecem lá sem exigir o reparo do fabricador. O material refinado é o que segura. Para travar também lá, `listarReceitas` precisaria de um encaixe no código comum.
- `RO_colheita` repete a conta de `colher()`, da fazenda, sem missões nem recado. Se uma mudar, a outra muda junto.
- São 6 robôs ligados por dono. A prévia tem nove: chegar a um pátio acorda o dele e desliga o mais distante.
- O terreno do pátio do Escavador é bloco posto. `montar.cjs` troca `posto()` só na prévia, para ele contar como terreno do mundo.
- Na 1.48 a muda do jogo é uma só, a macieira de lumeira: é ela que o Lenhador replanta. Da 1.49 em diante cada árvore do Véu volta na mesma espécie.
- Hostis só procuram o jogador. A Sentinela apanha de quem encosta nela e do estilhaço que a acerta.
