# Robôs de automação

Frente 30 do pacote 2. Tudo mora em `src/frentes/30-robos*`, sem mexer em arquivo comum.

| Arquivo | O que tem |
|---|---|
| `30-robos.nucleo.js` | a estação (1 bloco), os itens e as receitas |
| `30-robos-a-modelos.js` | esculturas, poses, rosto do visor e luzes de estado |
| `30-robos-b-sistema.js` | lista de robôs, estados, caminho, energia, colocar e recolher, marcar área e baú, salvamento |
| `30-robos-c-tarefas.js` | `RO_TIPOS`: o ofício de cada robô, e as ações dele em `RO_ACOES` |
| `30-robos-d-tela.js` | tela do robô, ícones, item na mão e fita da área |

## Como funciona

- **Robô e estação são um par.** O estado inteiro fica no objeto do robô, em `RO.lista`, com `dono`. Ele não entra em `J.mobs` nem em `MOB`: não some com a distância e não vira bicho do diário.
- **Decidir, andar, trabalhar, concluir.** `decidir(r)` devolve uma tarefa `{ a, p }` ou o nome do estado em que ele fica. O item só muda de lugar em `RO_ACOES[a].fim`, que confere tudo de novo. Salvar no meio não duplica nem perde.
- **Caminho:** busca em grade, até 3.000 células, refeita quando um bloco novo fecha a passagem. Anda, sobe um bloco e desce até três; quem voa corta em linha reta. Porta só no sentido da folha. Água, lava e fogo contam como parede.
- **Energia:** a estação puxa 9 por segundo do gerador com mais carga a até 4 blocos, ou da célula posta nela. Cada bloco andado custa 0,12, mais o custo da tarefa. Ele volta com o dobro do gasto do caminho de reserva.
- **Mundo descarregado:** o robô para. Só trabalha com a estação, os cantos da área e o baú carregados. A Sentinela, que acompanha o dono, depende só do pedaço onde está.
- **Árvores:** o Lenhador reconhece as do Véu pelos campos do bloco (`arvore`, `tronco`, `muda`) e as antigas por `acharArvore`, então o mesmo código roda na 1.48 e na 1.49. Precisa dos encaixes `arvoreDoVeu`, `presentesDe` e `tombarDoVeu`, que estão no `ensaio-pacote-2`. O que o jogador pôs ou plantou fica de pé: `posto()` e o registro `RO.mudas` separam uma da outra.
- **Multiplayer:** nenhuma decisão usa a câmera. `RO_dono(r)` é o único lugar que diz quem é o dono.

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
node laboratorio/robos/capturas.mjs <pasta> [grupo]  fotos reais na base de demonstração
node laboratorio/robos/video.mjs <cena> <pasta>      quadros do vídeo
```

A saída padrão fica em `laboratorio/robos/saida/`, fora do git. Portas 9621 a 9629.

## Limites conhecidos

- A bancada comum mostra todas as receitas do jogo, então os robôs aparecem lá sem exigir o reparo do fabricador. O material refinado é o que segura. Para travar também lá, `listarReceitas` precisaria de um encaixe no código comum.
- `RO_colheita` repete a conta de `colher()`, da fazenda, sem missões nem recado. Se uma mudar, a outra muda junto.
- Na 1.48 a muda do jogo é uma só, a macieira de lumeira: é ela que o Lenhador replanta. Da 1.49 em diante cada árvore do Véu volta na mesma espécie.
- Hostis só procuram o jogador. A Sentinela apanha de quem encosta nela e do estilhaço que a acerta.
