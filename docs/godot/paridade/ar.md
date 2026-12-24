# Paridade: ar

Referência: 1.57.0 (`150dabf`). `igual` só com prova. Fotos: as mesmas cenas no jogo (Edge) e no Godot, com câmera, hora, instante e tempo iguais (`godot/ar/lado.mjs`); a diferença vai de 0 a 255. "Metade dos pontos" é a mediana.

| Item | Estado | Como foi provado |
|---|---|---|
| `Desenho.peca` (`R.peca`) | igual | Fotos: média 1,3 de dia, 2,1 de noite, 0,6 na mão. O que sobra é o halo do brilho |
| `Desenho.parte` (`porParte`) | igual | As mesmas fotos; 721 partes de 84 modelos com a geometria crua do jogo; `provas/ar_desenho.gd` |
| Céu por hora (`Render.ceu`) | igual | Dez horas contra o Node, erro abaixo de 1e-6: `provas/ar_conta.gd` |
| `arTempo`: céu fechado, névoa, luz | igual | Cinco tempestades contra o Node, erro abaixo de 1e-4; fotos |
| Chuva, neve, areia, respingos (`40-clima`) | igual | Fotos sem a mão e sem a geada: média 2,2 na chuva 2, 2,7 na chuva 3, 2,0 na neve 1, 4,6 na neve 3, 5,9 na areia 3, contra 1,7 no tempo seco; brilho igual a 0,4. Quantidade: 4.552 gotas contra 4.547 |
| Chão molhado e anéis na água | igual | Fotos `chuva_3` e `agua_chuva`: média 2,7 e 3,8 |
| Mapa do céu (nada cai sob teto) | igual | Andando e trocando blocos, dá no mesmo que reler tudo: `provas/ar_conta.gd` |
| Geada na tela | igual | O desenho é o canvas do próprio jogo, em `gerado/ar/geada.gz` |
| Raios e trovão | igual | O raio cai no mesmo passo (82) com o mesmo clarão, erro de 2e-8: `provas/ar_conta.gd`. Fotos no quadro em que ele cai: média 2,7 de noite e 2,6 de dia. O trovão toca por `Som.efeito("trovao")`, até 1,15 s depois |
| Lufadas de areia e neve | igual | Sozinhas no ar, com a mesma sequência de sorteios dos dois lados: média 0,75 na areia e 0,80 na neve; o desenho da poeira coincide em 97% e 96% |
| `part`, `particulas`, `estilhaco` | igual | Queda, batida e fim contra o Node, erro de 3e-5; teto de 260 |
| `desenharFogos` | igual | Trinta labaredas em três instantes contra o Node: matriz, cor e luz com erro de 5e-7 |
| `faiscas`, `fogos`, `fumaca` | igual | Faixas de lugar, velocidade e vida, e a fumaça da cápsula só nos três primeiros dias: `provas/ar_conta.gd`. O estalo depende de `Som.estalo` |
| `ventilar` | igual | Faixa verde e erro único em `provas/ar_conta.gd` |
| Vida no ar (`arAmbiente`) | igual | Fotos de dia e de noite, média 1,7 e 2,1; nasce nos seis biomas do jogo |
| Céu tingido do vulcão | igual | Todas as fotos de mundo estão ao lado do vulcão |
| Gases do pântano, fumaça e fagulhas do vulcão | igual | Fotos `vulcao` e `pantano`: média 1,7 e 2,4; a pluma sai da mesma cratera. O recorte do mundo não tem pântano: a foto usa a campina com os dois lados achando que é um |
| Lanterna e luzes de magia (cinco vagas) | igual | Foto `pecas_magia`: média 2,2, igual à da cena sem elas |
| Luz volumétrica | parcial | Agora pergunta ao sol de verdade: `MapaSol` refaz o mapa de sombra do jogo, com chão, copas (Alta e Ultra), criaturas e peças, e o passe tem metade da resolução, como lá. O que ela soma à imagem, isolado, com sol de frente: 7,21 contra 7,26 na Média; 6,55 contra 6,57 e 6,86 contra 6,92 na Alta; 15,9 contra 16,1 sobre a água; e no pico, com o sol no horizonte, 25,22 contra 25,21 na Média e 21,03 contra 20,98 na Alta, com o feixe cortado pelo tronco no mesmo lugar. Com o sol atrás do morro, 3,90 contra 4,20 na Média. Difere: mapa com metade do lado, refeito a cada 4 quadros na Média, 3 na Alta e 2 na Ultra, uma leitura por passo em vez de quatro, e bloco vazado do chão conta como cheio |
| Raios de sol | igual | Mesmo passe, a um quarto da resolução, com 6, 10, 16 e 24 passos. O que eles somam, isolado: 6,93 contra 6,97 na Média; 8,40 contra 8,49, 6,75 contra 6,75 e 16,78 contra 16,86 na Alta; zero nos dois com o sol às costas. Câmera girando: cinco quadros seguidos sem atraso. **Correção:** até a candidata ca1b9c7 esta linha dizia `igual` e estava errada. A foto que a sustentava não tinha árvores, e a média da imagem inteira escondia o defeito: os raios entravam antes do bloom do motor, que os borrava num clarão com o dobro do tamanho |
| Sombra do sol | parcial | É a do motor, com o viés de `sombra()`. Corrigido: ela sumia a 120 blocos de profundidade, e copas ao longe ficavam acesas contra o sol; agora vai até 168. O terreno faz sombra com as duas faces, como lá: antes, o sol atrás do morro atravessava a borda do mundo carregado. Difere: um fio claro no topo de algumas copas, na Alta e na Ultra, e o borrão da borda |
| Brilho em volta das luzes (bloom) | igual | Os mesmos passes do jogo, cinco níveis de descida e quatro de subida, no lugar do brilho do motor. O que ele soma, isolado: 2,48 contra 2,42 na Média; 1,78 contra 1,76 e 1,33 contra 1,20 na Alta |
| Cenas de sol, a imagem inteira | parcial | `node godot/ferramentas/lado-sol.mjs`: 20 cenas na alfa e no original 1.57.0, mesma semente, lugar, câmera, hora e qualidade. Diferença mediana de 0,3 a 2 em 255. O que sobra é nuvem e capim em outro instante do vento, e a borda das copas. Água com sol baixo, temporal, meio-dia, Baixa e Ultra vistos lado a lado |
| Contorno do bloco e rachadura | igual | Sombreador da POC; posição e progresso em `provas/ar_conta.gd` |
| Qualidades, distância e resolução dinâmica | igual | Tabela `QUAL` comparada com a do jogo; queda e volta da resolução em `provas/ar_conta.gd`. Fotos do mesmo entardecer: Média 3,5, Baixa 5,4, Alta 5,5, Ultra 5,4. **Na cena da alfa** (`provas/ar_niveis.gd`), com a distância de cada uma (9 e 13 chunks): abrem sem erro, sem função faltando e fecham com 0. Fotos: Alta 5,8 no entardecer e 2,6 de dia; Ultra 5,8 e 2,8. Em jogo, 1280 × 720: 26 ms na Alta e 35 ms na Ultra, com outras sessões rodando |
| Som da chuva e do vento | parcial | Cada um no seu barramento, com o filtro do jogo. A resposta, gravada antes e depois do filtro, bate com a do navegador até 0,1 dB: chuva em 620, 2361 e 8990 Hz, vento em 380 e 700 Hz (`provas/ar_som.gd`). Ganho e corte em seis situações de teto, erro zero contra o Node. Na cena, 623 Hz no barramento debaixo do teto. A gravação da chuva já traz o corte de 9000 Hz: a céu aberto sobra até 1 dB acima de 5 kHz. Ninguém ouviu |

**Custo na CPU:** 1,4 ms por quadro num temporal andando, com a máquina ocupada (`provas/ar_custo.gd`).

**Custo na placa,** 1280 × 720, Média, câmera parada ao entardecer, variantes alternadas na mesma abertura (`provas/ar_ritmo.gd`), mediana por quadro: sem luz no ar, 7,5 ms; com ela, 8,4 ms; temporal de força 3, 8,5 ms; nevasca, 8,6 ms. Outras sessões rodavam no computador: vale a diferença, não o valor.

**Como refazer a comparação de sol:** `node godot/ferramentas/lado-sol.mjs --isola nascer por-alta`, depois `python godot/ferramentas/isola-sol.py godot/saida/sol`. O segundo mede o que cada efeito soma, com e sem ele, nos dois lados. Média da imagem inteira não serve de prova para efeito de luz.

**Na cena da alfa** (`provas/ar_alfa.gd`): entra no mundo, chove, o teto vale na hora, segue o mundo novo e fecha com código 0. Primeira chuva: pior quadro de 17 ms, contra 12 a 15 ms de mediana.

**Queda ao fechar:** o Godot destrói as variáveis estáticas depois de desligar a linguagem, e uma função guardada nelas derruba o processo. `Fecho.soltar()`, por último na saída da cena, resolve: com ela, código 0; sem ela, 139.

**Arquivos gerados:** `node godot/ar/partes.mjs`; `node godot/ferramentas/vez.mjs tela "node godot/ar/geada.mjs"`; `node godot/ar/gabarito.mjs`, só para as provas.
