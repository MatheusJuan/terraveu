# Paridade 1.61: covis e lutas

Referência: 1.61.0 do Marmota (`8fc1906`). Só o que mudou desde a 1.57; o resto está em `../paridade/veu.md`, e os gabaritos dele foram refeitos com o código da 1.61.

| Item | Estado | Prova ou falta |
|---|---|---|
| Chão de fronteira com metade de areia vale para o Sandworm (`CH_areia`, `CH_solo`) | igual | `provas/veu_encaixe.gd`: os mesmos sete blocos do original (areia e seis `mix`). `provas/veu_mundo.gd -- sino_fronteira`: sino da semente 7, jogador do lado da divisa, do terceiro toque à derrota, 2.507 quadros iguais. Na 1.57 ele desistia ali em 14 s |
| Sino na divisa, pela cena principal | igual | `provas/veu_cena.gd -- fronteira`: jogador em chão `mix023`, três toques com a mão, luta, salvar e reabrir com a mesma vida |
| Presa do Sandworm com 18 de dano | igual | vem de `gerado/dados/itens.json`, regerado da 1.61; usada na luta `golpe_urso` |
| Cinco pedras para a fauna da serra (`FA_PEDRAS`) | igual | `provas/veu_encaixe.gd`: rocha, rocha com musgo, pedra, cascalho e basalto, na ordem do original |
| Lutas dos chefes e dos inimigos do Véu | igual | doze lutas refeitas com o código da 1.61, em `provas/veu_lutas.gd` e `provas/veu_mundo.gd`: estados, sorteios, golpes, sons e poses |
| Lutas em que quem fere é o jogador | igual | `provas/veu_golpe.gd`: mira, golpe com peso, dano no fim da descida e recuperação. Multiferramenta contra o Sandworm, 53 golpes em 4.801 quadros; Presa contra o Urso, 18 golpes em 3.122. As duas vão até a derrota. O som da arma é da frente jogador e ficou fora da comparação |
| Observatório que se sobe a pé (`sobeAPe`) | igual | `provas/veu_covis.gd`, com o corpo do jogador sobre o terreno gerado: doze observatórios, três faixas cada. 35 das 36 subidas chegam ao pátio nos dois lados, no mesmo tempo, e o ponto em que cada uma para difere até 0,003 bloco. A que não chega é a mesma nos dois: mundo 2024, observatório em (-131, -372), faixa lateral |
| Magma da Fênix com saída ao alcance (`RAIO.ninho`) | igual | na mesma prova: três crateras, do ponto mais longe da pedra. Sai-se em 1,53 a 1,60 s com 8 a 11 de vida, tempo e vida iguais aos do original |
| Noites inteiras | igual, por amostra | gabaritos refeitos no código da 1.61 e `provas/veu_noite.gd`: duas noites normais e cinco difíceis de cada lado. Nunca mais de 10 e de 16 hostis ao mesmo tempo, nenhum sob luz de lanterna nem perto do jogador. Nascem 141 contra 142 na normal e de 218 a 225 contra 225 a 227 na difícil. A divisão entre espécies cabe no acaso (qui-quadrado 5,8 e 10,2; o limite de 5% é 14,1). Sem sorteio, em 6.523 pontos em volta da casa e quatro horas da noite, a chance de cada espécie é idêntica nos dois lados. O total só varia no primeiro meio minuto, ao anoitecer: repetido 66 vezes no Godot e 400 no original, ficam em média 15,7 e 15,6 hostis de 16. Essas duas contas foram feitas com sondas avulsas, que não ficaram na branch |

Tudo acima foi repetido depois de juntar o gerador da 1.61 da sessão mundo (`ead620c`), inclusive toca, sino e fronteira pela cena principal. Contraprova dos covis: com o gerador da 1.57 a mesma prova acusa 8 falhas.
