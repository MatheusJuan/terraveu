# Paridade: magia

Original: `src/frentes/45-magias-*.js`, `60-fenix*.js` e `80-guardiao*.js`, na 1.57.0. Porte: `godot/magia/`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Gabarito das contas, no Node | `node godot/provas/magia-gabarito.mjs` |
| Gabarito das duas lutas, no Node | `node godot/provas/magia-luta.mjs` |
| Contas dos feitiços e plano do Guardião | `node godot/ferramentas/vez.mjs leve provas/magia_contas.gd` |
| Luta quadro a quadro | `node godot/ferramentas/vez.mjs leve provas/magia_luta.gd -- guardiao` e `-- fenix` |
| Salvar e reabrir no meio | `node godot/ferramentas/vez.mjs leve provas/magia_salva.gd` |
| Com as classes de verdade das outras frentes | `node godot/ferramentas/vez.mjs leve provas/magia_junto.gd` |
| Observatório e cratera no mundo gerado | `node godot/ferramentas/vez.mjs leve provas/magia_mundo.gd` |
| Fotos na cena principal, com as câmeras das aprovadas | `PROVA=magia_arena SEGUNDOS=150 node godot/ferramentas/vez.mjs tela "node godot/provas/magia-tela.mjs --direto=2024 --teste --qualidade=media --pasta=<pasta> --parte=luta"`, e `lugar`, `fenix` ou `olhos` (primeira pessoa) |
| Fotos em chão liso | `PROVA=magia_cena node godot/ferramentas/vez.mjs tela "node godot/provas/magia-tela.mjs <pasta> [nomes]"` |

A luta usa o mesmo mundo, o mesmo sorteio e o mesmo jogador roteirizado dos dois lados.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Sorteio, doze sinais, malhas do anel, do fio e do grão | igual | 300 pares, 12 sinais e o quadro dos sinais byte a byte |
| O que cada um dos seis feitiços desenha | igual | 360 quadros, 376.152 números, maior diferença de 0,000004. Inclui movimento reduzido, sem partículas e magia interrompida |
| Fases, aviso, trava, golpe, empurrão, mira do feixe, campo que puxa | igual | Quadro a quadro, nos seis feitiços |
| Quem é atingido | igual | 960 lugares |
| Vagas de luz, com a de fundo | igual | 240 quadros, em ordem |
| Luz das magias no terreno e nas peças | igual | Nas mesmas fotos: a cor média da arena bate com a do jogo, com e sem luta |
| Portal: apanha, quebra e solta criatura | igual | Dentro da luta do Guardião, e com a `Vida` de verdade batendo e movendo a criatura |
| Sombra da criatura crescendo no portal | parcial | Usa o `Boneco` da frente vida, no clipe parado, com a mesma cor chapada. Sem comparação com o original |
| Sons das magias, do Guardião e da Fênix | parcial | Os mesmos tons e tempos do original são pedidos a `Som`, da frente tela. Ninguém ouviu |
| Plano do Guardião: fases, ordem, golpes, onde nasce cada magia | igual | 200 casos |
| Guardião: luta inteira | igual | 7.932 quadros, 132 s. Estado, lugar, vida, magias no ar e sorteios. Maior diferença de 0,0003. Os 32 avisos e golpes saem na mesma hora, com o mesmo dano |
| Guardião: pose e linha do Véu | igual | 24 juntas em 30 instantes, maior diferença de 0,00002 bloco |
| Guardião: criatura intrusa desfeita, segundo chefe barrado, saída encerra a luta | igual | `magia_salva.gd` |
| Guardião: selo, dois toques, recados, volta em cinco dias | igual | `magia_salva.gd` |
| Coroa do Véu ao fechar durante a queda | igual | Cai uma vez ao reabrir, e só uma |
| Fênix: luta inteira, com a volta do ovo | igual | 8.802 quadros, 147 s, maior diferença de 0,0007. 32 avisos e golpes na mesma hora |
| Fênix: pose e brasa | igual | 121 juntas em 24 instantes, sem diferença |
| Fênix: garras e limite da cratera | igual | 81 garras e 300 pontos |
| Fênix: duas quedas, pluma, cratera que se apaga | igual | `magia_salva.gd` |
| Pluma: 45 s acesa, 90 s fria | parcial | Acende pelo botão direito, e a conta está provada. **Fogo e lava ainda ferem com ela acesa:** falta `Jogador_.ferir` começar com `if Fenix.FX_protege(motivo): return`, pedido à frente jogador e à coordenação. `magia_junto.gd` reprova até lá |
| Aparência do Observatório, do Guardião e das magias | igual | Onze fotos na cena principal, no mesmo lugar e com as mesmas câmeras das aprovadas. Seis medidas no miolo sem HUD: diferença média de 3,5 a 7,6 em 255, e cor média a no máximo 4 em cada canal (a 1, à noite). O que sobra é partícula, sorteio da magia e a floresta ao longe, que mudou na 1.57. Em primeira pessoa, seis fotos olhadas, sem par no original |
| Aparência da Fênix, do ovo, do magma e do fogo | parcial | Três vistas com câmera e hora das aprovadas: cor média a no máximo 9 em 255. A diferença ponto a ponto não serve de medida, porque o voo é sorteado e a ave está noutro lugar |
| Sinal da cratera de longe: brasa, fumaça e garras de pedra | parcial | Vista de 138 blocos, com a câmera do vídeo aprovado, comparada a olho |
| Observatório e cratera no mundo gerado | igual | Semente 2024: mesmo lugar, e nenhum bloco diferente em 3,9 milhões. Dois cliques com o botão direito no selo chamam o Guardião; chegar ao ninho acorda a Fênix |
| Robô não minera nas arenas do Guardião e da Fênix | igual | `Chefes.CH_arenaEm` responde sim no Observatório e na cratera, e não a 200 blocos |
| Fechar o programa no meio da luta | igual | `magia_junto.gd` fecha com o Guardião e um portal vivos, sem cair |

## Diferenças de propósito

- **`Vector3` de 32 bits:** a posição difere na quarta casa decimal ao longo da luta. Nenhuma decisão mudou por isso.
- **Dados das instâncias numa textura:** no three.js são atributos da malha. Os 28 números são os mesmos.
- **Luz da magia um quadro depois:** `MagiasDesenho` acerta as vagas no fim do quadro, e o shader do terreno lê no seguinte.
