# Ficha de cada família

Como cada grupo foi pensado, montado e animado. As ferramentas citadas estão explicadas em [METODO.md](METODO.md). Para ver tudo ao lado do original, abra `galeria.html`; as fotos no jogo ficam na pasta de cada lote.

## Números

Medidos com `node laboratorio/fichas.mjs`, no estado parado. "Na tela" é o que aparece; "ao todo" soma as partes escondidas. Tamanho em blocos: altura × largura × fundo.

| Modelo | Triângulos na tela | Malhas na tela | Ao todo | Tamanho |
|---|---|---|---|---|
| Espreita | 2.020 | 14 | igual | 1,09 × 0,82 × 2,29 |
| Guardião do Véu | 4.020 | 17 | igual | 3,84 × 2,67 × 2,52 |
| Lascado | 790 | 5 | igual | 1,22 × 1,11 × 1,07 |
| Cascudo | 2.852 | 9 | igual | 1,36 × 1,99 × 2,14 |
| Bolim | 2.562 | 8 | 3.258 em 9 malhas | 1,16 × 0,89 × 1,36 |
| Bolim tosado | 1.656 | 7 | 3.258 em 9 malhas | 1,12 × 0,82 × 1,20 |
| Galhudo | 2.000 | 11 | igual | cerca de 2,3 de cabeça erguida; 1,68 × 1,17 × 2,46 pastando |
| Pipoco | 746 | 6 | igual | 0,79 × 0,58 × 0,65 |
| Peixes (8 espécies) | 436 a 544 | 2; arraia 4 | igual | a medida de cada espécie no jogo |
| Aves (3 cores) | 348 | 2 | igual | a escala do original |
| Viajante | 7.760 | 14 | 9.160 em 17 malhas | 1,72 × 0,96 × 0,76 |
| Viajante com armadura completa | 14.200 | 24 | varia com as peças | 1,73 × 1,09 × 0,79 |
| Fazendeiro | 5.660 | 9 | igual | 1,92 × 1,10 × 1,02 |
| Minerador | 6.918 | 10 | igual | 1,89 × 0,98 × 0,78 |

Fora da conta, porque são peças do próprio jogo: a linha do Véu do Guardião (mais 1.728 triângulos), as luzes da multiferramenta e o fogo do jetpack.

## 1. Criaturas do Véu (aprovadas)

Arquivo `src/modelos.js`. Fotos em `lote-1-veu/capturas/`.

**Linguagem:** facetas duras, máscara de osso rachada, placas de basalto e luz violeta só em rasgos finos.

**Espreita.** Predadora baixa, com os ombros mais altos que a cabeça.
- Tronco, crânio e pernas em `loft`; crista, garras e presas em `ponta`; a máscara são placas com folga entre elas.
- Trote em diagonal que vira galope conforme a velocidade. Encolhe antes do bote e abre a boca no ataque.
- A cauda leva um cristal, a isca que ela mostra antes de atacar.

**Guardião do Véu.** O jogo conta que ele remendava o Véu; aqui, o Véu o remendou.
- Peito aberto por um rasgo aceso e costurado, ligado por uma linha à agulha que ele carrega.
- Assimétrico de propósito: manopla de pedra num braço, ombreira de pano no outro, meia máscara e uma lâmina da coroa partida.
- Capa e avental em `pano`, com atraso na marcha.
- A agulha sobe e junta os cacos antes de toda rajada. A manopla sobe antes do soco, menos no primeiro, que sai sem aviso porque a IA não avisa.

**Trava:** malha, cor e pose são comparadas com a versão aprovada, para que nada mude sem querer.

## 1b. Hostis de caverna

Arquivo `src/hostis.js`. Fotos em `lote-8-hostis/capturas/` e as folhas `animal-lascado` e `animal-cascudo` em `lote-7-revisao/capturas/`. Eram os dois últimos hostis com o modelo antigo; o jogo não tem outros.

**Lascado.** O diário diz: cristal que flutua e atira lascas de longe. Virou um geodo partido que ficou de olho aberto.
- Cristais de gelo em `haste` de seis lados crescem para cima e para baixo de uma casca de basalto em duas metades.
- Máscara de osso inteira à direita e partida à esquerda, com um olho de brasa no vão. É a mesma família do Guardião e da Espreita.
- Seis lascas em órbita. Antes do tiro elas contornam o corpo, se alinham na frente do olho e giram mais depressa, e a casca abre. No disparo há coice, e uma lasca some e cresce de novo.
- Inclina para a frente quando persegue e para trás quando recua.

**Cascudo.** O diário diz: casco de pedra com veios em brasa, que investe. Virou um couraçado baixo de seis patas.
- Três placas de rocha sobrepostas, cada uma na própria dobradiça, sobre um corpo escuro com brasa. Musgo no lombo, como no original.
- Aríete de osso: testa larga, dois chifres para a frente e um central.
- Anda em tripé: três patas no chão, três no ar.
- Antes de investir, abre as placas e mostra a brasa, baixa a cabeça e risca o chão com uma pata. Na corrida, fecha tudo. Ao acertar, chifra para cima.
- A faixa de brasa sob a borda do casco ficou de propósito: no original era ela que o denunciava no escuro.

Vida, dano, velocidade, tamanho de colisão, itens e comportamento são os mesmos.

## 2. Animais

Arquivo `src/bichos.js`. Fotos em `lote-2-animais/capturas/`.

**Linguagem:** as mesmas facetas, mas claras e vivas, sem os sinais do Véu. Olhos grandes com brilho e piscada.

**Bolim.** Um novelo que criou musgo.
- O corpo é um miolo coberto por tufos de lã, verdes no lombo, com um rabo de lã atrás. As orelhas são verdes, como o diário descreve; aqui viraram folhas.
- Rumina, olha em volta e baixa a cabeça para pastar. A cabeça avança e as patas recuam, para uma não entrar na outra. Fugindo, galopa com as orelhas para trás.
- Tosado tem corpo próprio: magro, rosado, com restos de lã, paletas e coxas que cobrem o encaixe das pernas.
- A perna não tem joelho: vai do quadril ao tornozelo, e o pé fica plano no chão.

**Galhudo.** Alto e arisco.
- A galhada cresce diferente de cada lado, com gelo aceso nas pontas.
- Pernas com joelho calculado. Andando faz quatro batidas; fugindo, galopa.
- Parado, fica de cabeça alta e atento; às vezes desce até a grama, com uma pata à frente.
- **Cauda clara com risca escura e anca clara**, no adulto e no filhote. Antes a cauda tinha a cor do corpo e sumia no adulto.

**Pipoco.** Bola de penas aos pulinhos.
- Corpo e cabeça são um volume só, com crista de três penas.
- Inclina em estalos, bica o chão e bate as asas no ar. Achata ao pousar.

**Filhotes** usam a mesma escultura, menor. Bolim e Galhudo ganham cabeça maior em proporção; a galhada do Galhudo encolhe.

**Peixes.** Uma função, `esculpirPeixe`, monta as oito espécies a partir das medidas e cores que já estavam no jogo. Baiacu é redondo e com espinhos; arraia bate as asas; palhaço e listrado têm faixas. No baiacu, nenhum espinho nasce perto dos olhos.

**Aves.** Mesmo voo e mesmas cores do original. A mesma asa serve aos dois lados. Alternam batida e planeio.

## 3. Player

Arquivo `src/gente.js`. Fotos em `lote-3-player/capturas/`.

**Linguagem:** chibi, como o original. Cabeça grande, corpo compacto, membros curtos, rosto simples, blocos limpos e poucas cores.

**O que foi descartado:** a primeira versão era humana e detalhada, e foi recusada. Ficou a regra: **personagem que já existe no jogo dita as proporções**.

- Corpo todo em `cubo`, sem textura. O traje tem painel no peito com duas luzes, mochila com dois propulsores e tela no pulso.
- **Aparência escolhida pelo jogador:** pele, cor e corte do cabelo e cinco cores da roupa. São sete cortes: curto, raspado, coque, chanel, longo, crespo e moicano. Há quatro conjuntos prontos: Cápsula 07, Campina, Geada e Fundo da mina. A tela de escolha está em `src/personagem.js`; aqui está o modelo que ela usa.
- **Movimento:** parado, andando em qualquer direção, correndo, agachado, saltando, jetpack, nadando, no barco, comendo, interagindo, mirando com o estilingue, pescando e usando ferramenta. O corpo gira aos poucos para onde anda e a cabeça segue a câmera.
- **Golpes diferentes:** lâmina corta de lado, pá empurra, picareta e machado descem de cima, a vara chicoteia e o regador verte.
- **Primeira pessoa:** o mesmo braço do corpo, então a mão é igual nas duas vistas. O antebraço não gira, como o Marmota definiu na 1.40.0.

**Preparado para multiplayer, sem rede:** `desenharPessoa` recebe posição, velocidade, olhar, itens, armadura e aparência, e serve a qualquer pessoa. O objeto com esse estado precisa ser o mesmo a cada quadro. **Falta a multiferramenta:** ela ainda lê módulo, cor e giro do jogador local, então outro jogador apareceria com os seus.

### Armadura vestida

Arquivo `src/armaduras.js`. Fotos em `lote-7-revisao/capturas/`: `depois-conjuntos.jpg`, `depois-niveis.jpg`, `depois-combinacoes.jpg` e `depois-poses-*.jpg`.

O jogo tem três peças: elmo, peitoral e botas. **Não existe peça de perna**; para o conjunto ficar completo, o peitoral inclui coxotes e as botas incluem caneleiras e joelheiras.

| Material | Elmo | Peitoral | Botas |
|---|---|---|---|
| Couro | touca com abas e costura | costura no peito | tiras costuradas |
| Cuprel | crista e protetor de bochecha | placas arredondadas | caneleira larga |
| Ferrite | crista alta e proteção de nariz | placas em cruz e ombreira dupla | friso central |
| Prisma | cristais no alto e dos lados | leque de cristal e ombros pontudos | cristal na canela |

- **Níveis:** do Mk II ao Mk IV, cada peça ganha luzes na cor do nível, a mesma da multiferramenta. O Mk I não tem luz.
- **Coroa do Véu:** pousa em cima do cabelo, com a pedra para a frente.
- **Combinações:** as 150 possíveis, contando peça vazia, estão numa folha só.
- **Primeira pessoa:** com peitoral, a braçadeira e a ombreira também aparecem no braço.
- Defesa, durabilidade e melhoria não mudaram.

## 4. Mercadores

Arquivo `src/gente.js`. Fotos em `lote-4-mercadores/capturas/`.

O mesmo corpo do player. Quem é quem se lê pela cor, pelo cabelo e por um acessório.

- **Fazendeiro:** chapéu de palha, macacão e uma espiga no bolso. Esperando, esfrega as mãos; conversando, abre os braços.
- **Minerador:** barba, capacete com lanterna acesa e colete. Esperando, apoia as mãos na picareta; conversando, gesticula com a direita.
- Olham para quem chega, piscam, e a boca se mexe enquanto o texto é escrito.
- As mãos vão até um ponto e o cotovelo se ajusta sozinho (`alcancar`).

Diálogo, troca e horário não mudaram.

## 5. Ferramentas

Arquivo `src/itens3d.js`. Fotos em `lote-5-ferramentas/capturas/`.

**Ideia:** o material muda **como a cabeça é feita**, não só a cor. São 25 peças: cinco ferramentas em cinco materiais.

| Material | Como a cabeça se prende | Como ela é |
|---|---|---|
| Madeira | amarrada com corda | grossa e cega |
| Pedra | tiras de couro | lascada; na picareta, um lado diferente do outro |
| Cuprel | anel fundido | lisa e arredondada |
| Ferrite | soquete forjado com rebites | fina, com gume claro |
| Prisma | garra de metal | cristal, com brilho leve |

A pegada segue junto: madeira lisa, faixas de couro nas do meio, faixas de cristal no prisma. As lâminas usam guarda e punho no lugar dessa junção.

Triângulos por ferramenta:

| | Madeira | Pedra | Cuprel | Ferrite | Prisma |
|---|---|---|---|---|---|
| Picareta | 324 | 432 | 508 | 568 | 478 |
| Machado | 344 | 480 | 484 | 570 | 510 |
| Pá | 360 | 494 | 618 | 690 | 526 |
| Lâmina | 224 | 430 | 406 | 514 | 422 |
| Enxada | 404 | 524 | 528 | 600 | 570 |

**Na mão:** cada item tem pegada, giro e tamanho próprios nas duas vistas, na tabela `SEGURA` de `src/maos.js`. A vara foi refeita reta, com carretilha e fio que pende a prumo; o regador ganhou uma alça atrás.

**Multiferramenta:** um corpo e seis cabeças (broca, serra, coletor, lâmina, arador e laser), de 1.188 a 1.392 triângulos. Broca e serra giram no uso, e as luzes continuam mudando de cor com o nível.

## 6. Itens

Arquivo `src/itens3d.js`. Fotos em `lote-6-itens/capturas/`.

São 78 itens esculpidos, já contando as 25 ferramentas. Com a multiferramenta, 79. O mais leve tem 46 triângulos (Adamante), o mais pesado 1.924 (Torta de abobrilha), e a mediana é 452.

- **O ícone pintado manda** na silhueta e na cor. Os ícones não mudaram.
- **Moldes comuns** evitam repetir trabalho: `minerio`, `barraDe`, `cristalDe`, `sacoDe`, `tigelaDe`, `carneDe`, `tuberculo`.
- **Proteção:** elmo, peitoral e botas em quatro materiais, cada um com seu detalhe. Vestida, aparece no corpo: veja a seção do player.
- **Versões boa e perfeita** usam a escultura do item comum. Os ovos usam um molde só, na cor da criatura.
- **Itens que são blocos** continuam com a forma do bloco do mundo. Flores, cogumelo, corda, muda, espinheiro, porta e placa de vidro usam os modelos que o Marmota fez na 1.41.0.

A lista completa está em [COBERTURA.md](COBERTURA.md).

## O que ficou como estava

Só o barco, que não estava no pedido.
