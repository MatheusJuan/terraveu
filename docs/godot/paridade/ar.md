# Paridade: ar

Referência: 1.57.0 (`150dabf`). `igual` só com prova. Fotos: as mesmas cenas no jogo (Edge) e no Godot, com câmera, hora, instante e tempo iguais (`godot/ar/lado.mjs`); a diferença vai de 0 a 255. "Metade dos pontos" é a mediana.

| Item | Estado | Como foi provado |
|---|---|---|
| `Desenho.peca` (`R.peca`) | igual | Fotos: média 1,8 de dia, 3,6 de noite, 0,7 na mão. O que sobra é o halo do brilho |
| `Desenho.parte` (`porParte`) | igual | As mesmas fotos; 721 partes de 84 modelos com a geometria crua do jogo; `provas/ar_desenho.gd` |
| Céu por hora (`Render.ceu`) | igual | Dez horas contra o Node, erro abaixo de 1e-6: `provas/ar_conta.gd` |
| `arTempo`: céu fechado, névoa, luz | igual | Cinco tempestades contra o Node, erro abaixo de 1e-4; fotos |
| Chuva, neve, areia, respingos (`40-clima`) | igual | Fotos sem a mão e sem a geada: média 2,7 na chuva 3, 2,1 na neve 1, 4,4 na neve 3, contra 2,0 no tempo seco; brilho igual a 0,4. Quantidade: 4.552 gotas contra 4.547 |
| Chão molhado e anéis na água | igual | Fotos `chuva_3` e `agua_chuva` |
| Mapa do céu (nada cai sob teto) | igual | Andando e trocando blocos, dá no mesmo que reler tudo: `provas/ar_conta.gd` |
| Geada na tela | igual | O desenho é o canvas do próprio jogo, em `gerado/ar/geada.gz` |
| Raios e trovão | parcial | Clarão portado, sem foto. O som depende de `Som.efeito("trovao")` |
| Lufadas de areia e neve | parcial | Portadas e visíveis; sem comparação própria |
| `part`, `particulas`, `estilhaco` | igual | Queda, batida e fim contra o Node, erro de 3e-5; teto de 260 |
| `desenharFogos` | igual | Trinta labaredas em três instantes contra o Node: matriz, cor e luz com erro de 5e-7 |
| `faiscas`, `fogos`, `fumaca` | igual | Faixas de lugar, velocidade e vida, e a fumaça da cápsula só nos três primeiros dias: `provas/ar_conta.gd`. O estalo depende de `Som.estalo` |
| `ventilar` | igual | Faixa verde e erro único em `provas/ar_conta.gd` |
| Vida no ar (`arAmbiente`) | igual | Fotos de dia e de noite; nasce nos seis biomas do jogo |
| Céu tingido do vulcão | igual | Todas as fotos de mundo estão ao lado do vulcão |
| Gases do pântano, fumaça e fagulhas do vulcão | igual | Fotos `vulcao` e `pantano`: metade dos pontos a 1; a pluma sai da mesma cratera. O recorte do mundo não tem pântano: a foto usa a campina com os dois lados achando que é um |
| Lanterna e luzes de magia (cinco vagas) | igual | Foto `pecas_magia`: média 3,7, igual à da cena sem elas |
| Luz volumétrica | parcial | Mesma conta; a sombra vem do mapa do céu, e não do mapa de sombra, que o Godot não empresta. Foto `tarde`: metade dos pontos a 2 |
| Raios de sol | parcial | Porte da POC, sem mudança; falta uma foto com o sol à vista |
| Sombra do sol | parcial | É a do motor, com o viés e o borrão do jogo. Duas varreduras de viés, normal e borrão contra as fotos das peças (30 combinações com sombra); os valores usados, 0,2 m, 1,2 e 1,6, ficam entre os medidos. Falta conferir ao pé das criaturas |
| Brilho em volta das luzes | parcial | É o do motor; o halo sai um pouco mais largo |
| Contorno do bloco e rachadura | igual | Sombreador da POC; posição e progresso em `provas/ar_conta.gd` |
| Qualidades, distância e resolução dinâmica | igual | Tabela `QUAL` comparada com a do jogo; queda e volta da resolução em `provas/ar_conta.gd` |
| Som da chuva e do vento | falta | O ar já chama `Som.chuva(ganho, corte)` e `Som.vento(ganho, freq)`; quem toca é a frente tela |

**Custo na CPU:** 1,4 ms por quadro num temporal andando, com a máquina ocupada (`provas/ar_custo.gd`).

**Custo na placa,** 1280 × 720, Média, câmera parada ao entardecer, variantes alternadas na mesma abertura (`provas/ar_ritmo.gd`), mediana por quadro: sem luz no ar, 10,0 ms; com ela, 11,5 ms; temporal de força 3, 11,5 ms; nevasca, 12,0 ms. Outras sessões rodavam no computador: vale a diferença, não o valor.

**Na cena da alfa** (`provas/ar_alfa.gd`): entra no mundo, chove, o teto vale na hora, segue o mundo novo e fecha com código 0. Primeira chuva: pior quadro de 17 ms, contra 12 a 15 ms de mediana.

**Queda ao fechar:** o Godot destrói as variáveis estáticas depois de desligar a linguagem, e uma função guardada nelas derruba o processo. `Saida.soltar()`, por último na saída da cena, resolve: com ela, código 0; sem ela, 139.

**Arquivos gerados:** `node godot/ar/partes.mjs`; `node godot/ferramentas/vez.mjs tela "node godot/ar/geada.mjs"`; `node godot/ar/gabarito.mjs`, só para as provas.
