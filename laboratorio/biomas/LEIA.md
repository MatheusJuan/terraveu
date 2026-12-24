# Fauna dos biomas: como conferir

As oito criaturas ficam em `src/frentes/50-biomas-*.js`. Nada desta pasta vai para o jogo.

| Para | Comando |
|---|---|
| Montar a prévia e o laboratório | `node laboratorio/biomas/montar.cjs` |
| Provas, sem navegador | `node teste-biomas.mjs forma`, `regras`, `nascer [semente...]`, `jeito [criatura...]` |
| Retrato sem navegador | `node laboratorio/biomas/retrato.mjs saida.png vistas serpente bote` |
| Fotos no jogo | `node laboratorio/biomas/fotos.mjs <pasta> [criatura...]` |
| Clicar em todos os botões da prévia | `node laboratorio/biomas/previa.mjs <pasta>` |
| Custo do quadro e vazamento | `node laboratorio/biomas/custo.mjs media`, com a máquina quieta |
| Itens, ovo, diário, salvar e reabrir | `node laboratorio/biomas/diario.mjs <pasta>` |

- **As provas podem rodar ao mesmo tempo:** cada parte é um processo do Node. Inteiras, em paralelo, levam menos de um minuto.
- **O sorteio muda a cada rodada.** Uma passagem só já escondeu quatro defeitos. Antes de entregar, rode `jeito` várias vezes.
- **Navegador, um por vez.** `cena.mjs` já pega a vez da máquina. Não ponha `com-trava.mjs` por fora: a tarefa espera por ela mesma e não termina.
- **O relógio da pose é o do jogo inteiro.** Para algo que muda de velocidade, some com `BI_fase`; multiplicar o relógio faz a peça saltar.
