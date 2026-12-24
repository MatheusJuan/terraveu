# Atualizações do Terravéu

Este arquivo é a fonte da tela "Atualizações" do jogo. A cada mudança, acrescente uma versão no topo e monte o jogo de novo (`node montar.cjs`).

Formato: `## versão | data | título`, depois as seções `### Adicionado`, `### Ajustado`, `### Corrigido` ou `### Removido`, com um item por linha.

## 1.61.1 | 24/12/2026 | A pele do Sandworm de volta

### Corrigido
- O Sandworm tinha ficado com as faixas do bloco de arenito. Ele voltou à pele de antes, e o bloco continua igual.

## 1.61.0 | 24/12/2026 | Cinco blocos de paisagem

### Adicionado
- Arenito em camadas nos barrancos e mesas das Dunas.
- Folhas caídas em manchas no chão do Bosque rubro.
- Ardósia em veios deitados nas encostas dos Picos.
- Obsidiana em manchas no chão do Vulcão.
- Neve compactada na Geada.
- Os cinco podem ser quebrados, guardados e usados para construir. O terreno mantém o mesmo formato, e o que você já tinha construído não muda.
- Mundo salvo com esses blocos colocados não abre corretamente em versão anterior à 1.61.0.

### Interno
- O teste do executável dá mais tempo ao disco e à abertura e fechamento do jogo, para não falhar em máquina lenta.

## 1.60.1 | 24/12/2026 | Menos engasgos e a risca na base dos blocos

### Ajustado
- Menos engasgos ao andar pelo mundo: os pedaços novos do mapa agora entram aos poucos.
- Menos trabalho para desenhar cada quadro. Na qualidade Alta, a sombra passa a ser refeita a cada dois quadros, como já era na Média e na Ultra.

### Corrigido
- Blocos com capim em cima mostravam uma risca da cor do capim na base da parede, quando vistos de perto.

## 1.60.0 | 24/12/2026 | Véu polido: minérios, cristais, lava e biomas em degradê

### Adicionado
- Trilho e vagonete agora são recolhidos e postos onde você quiser. São cenário e não têm receita.
- Vagonete posto sobre um trilho se alinha a ele.

### Ajustado
- Minérios refeitos: peças lapidadas em camadas saltam da pedra, cada um com seu formato, entre pontinhos do próprio minério.
- Cristais do subsolo, pequenos e gigantes, com pintura nova, facetas que recebem luz e reflexo.
- Vulcão com degradê no chão: barro avermelhado junto da lava, faixas de pedra no cone e anéis de cinza, terra e areia até a praia.
- Picos e encostas com degradê de pedra: cascalho e musgo embaixo, pedra bruta no alto e um pouco de basalto.
- Cavernas e sumidouro com o mesmo degradê de pedra: pedra bruta e cascalho no fundo, musgo mais perto do alto, basalto raro.
- A lava ganhou uma pintura nova, que escorre nas paredes e deriva nas poças.
- Trilho de mina: dormentes de madeira, trilhos e cintas de ferro e rebites de cobre, no mesmo material das vigas.
- Vagonete de mina: caçamba de madeira de viga com cintas de ferro e rebites de cobre, rodas de ferro e minério dentro. Os dois recebem sol e sombra.
- O vagonete recolhido devolve o próprio vagonete, não mais carvite.

## 1.59.0 | 24/12/2026 | Capim em três alturas e árvores ao vento

### Adicionado
- As árvores balançam com o vento: o pé fica firme, a copa vai e volta e as folhas tremem, inclusive nas árvores distantes.
- O capim nasce baixo, médio ou alto. O alto, com espigas, forma touceiras e chega perto da altura dos olhos; o baixo forra o chão.
- Vale também nos mundos já salvos. Onde há teto logo acima, o alto fica médio.

## 1.58.0 | 24/12/2026 | Golpes com peso

### Adicionado
- Cada arma tem movimentos próprios, que se alternam: golpe de lado, revés, por cima, estocada e soco. No ar, caindo, o golpe é sempre por cima.
- Todo golpe de arma branca tem tempo de recuperação, mostrado num arco em volta da mira: mão 0,5 s, lâmina 0,7 s, picareta, pá e enxada 0,9 s, machado 1,1 s.
- O dano sai quando a arma chega, depois do preparo; as armas pesadas demoram mais.

### Ajustado
- Lâminas, machados e a Presa do Sandworm causam mais dano, para acompanhar o ritmo novo.
- Força: agora dá +6% de dano e −6% de recuperação por nível. Continua sem valer para a multiferramenta.
- Ferramentas começam mais lentas e cada material é um salto que se sente. Cavar e cortar com a mão ficou mais demorado.
- Ferramentas fabricadas rendem 15% mais que o mesmo nível da multiferramenta, mas continuam quebrando.

## 1.57.1 | 24/12/2026 | Covis de chefe consertados

### Corrigido
- O sino do Sandworm que fica na faixa entre dois biomas acordava o verme, e ele desistia sem atacar.
- Alguns observatórios do Guardião nasciam com a entrada que não dava para subir a pé.
- Na cratera da Fênix, quem caía no magma entre o ninho e a beira podia ficar um pouco longe demais da saída.

## 1.57.0 | 24/12/2026 | Construtor mais completo e florestas ao longe

### Adicionado
- Construtor: escolha quantos itens pegar (1, 10, 32, pilha ou outro número); Shift + clique pega a pilha inteira.
- Construtor: arraste itens para a barra rápida, troque-os de lugar e arraste para fora para remover; Shift + clique na barra também remove.
- Construtor: aba Movimentação, com velocidade de corrida e de voo e ida ao bioma mais próximo.
- Construtor: aba Clima, com período do dia, relógio, velocidade do dia, força do tempo, o que cai do céu e a opção de manter o tempo parado.

### Ajustado
- Construtor: tela centralizada, números 1 a 9 na barra rápida e categorias novas (Natureza, Máquinas e Robôs), com os parentes juntos.
- A música de combate só começa quando um inimigo acerta você.
- Ao longe, as copas quadradas deram lugar a árvores de poucas faces, com o formato de cada espécie e nos mesmos lugares das árvores de perto.
- Bem menos árvores nas Dunas.
- Chefes mais raros: há menos sinos do Sandworm, tocas do Urso-coruja, crateras da Fênix e observatórios do Guardião.

## 1.56.0 | 23/12/2026 | Oficina de robôs, vida nos biomas e inimigos do Véu

### Novo
- Estação de Montagem: estude os projetos no terminal de pesquisa, erga a oficina de 5 por 5 e veja a garra montar o robô em quatro encaixes: chassi, motor, bateria e módulos. Um contorno de luz mostra o que falta na obra.
- Os nove projetos aparecem desde o começo e não dependem de sorte. Registros de autômato, no primeiro baú de ruína, de mina e de vila abandonada, só terminam um estudo mais cedo.
- Clicar na hora do encaixe dá um pouco mais de bateria no primeiro dia. Errar não custa nada.
- O robô acorda na estação de energia, faz a primeira tarefa e ganha o nome que você der.
- Duas especializações para cada robô, escolhidas na mesa de montagem: cada uma ganha de um lado e perde do outro. Dá para trocar, com o material de volta.
- Oito criaturas: rã-lanterna, salamandra de brasa, eremita de cristal, peixe-lume, morcego de prisma, sanguessuga do brejo, golem de obsidiana e serpente marinha. O brejo, o vulcão, as cavernas grandes e o mar fundo ganharam vida própria.
- Quatro inimigos do Véu, que nascem no escuro: Sentinela prismática, Espreitador espectral, Fragmento vivo e Arauto. Todo golpe avisa antes de ferir.

### Ajustado
- O Lenhador sempre replanta a mesma espécie que cortou. No Serrador, entregar em tábuas é uma escolha sua.
- A receita de cada robô no fabricador continua valendo, ao lado da oficina.
- O jogo aceita muito mais tipos de bloco. Mundos antigos abrem e são salvos como sempre.

## 1.55.0 | 23/12/2026 | Criaturas, chefes, robôs e magias

### Novo
- Modo fotografia (F2 ou botão na pausa): câmera livre com o mundo congelado ou ao vivo, trajeto para vídeos, foco e desfoque, ajustes de imagem, enquadramentos, foto em até 4K e gravação de vídeo. No programa, fotos e vídeos vão para Imagens\Terraveu. Com o modo ligado, o personagem não leva dano.
- Onze criaturas: raposa das dunas, tatu de pedra, cabra dos picos, caranguejo da costa, mariposa luminosa, coruja das neves, escorpião gigante, lobo da geada, cipó vivo, aranha de cristal e um cogumelo que não é bem um cogumelo.
- Raposa, tatu e cabra podem ser alimentados e criados.
- Sandworm, o chefe das Dunas: procure as costelas de pedra que guardam um sino e toque três vezes.
- Urso-coruja, o chefe dos Picos nevados, dorme num salão de gelo dentro da montanha.
- Fênix de Obsidiana, chefe rara dos vulcões: siga a coluna de brasa que sobe da cratera e suba pela rampa de basalto. Quando ela cai, ainda não acabou.
- Observatório do Véu: ruína rara de cúpula partida, com cristais violeta e um feixe no céu à noite. É lá que o Guardião espera.
- Magias do Véu em 3D: selo que detona, feixe, chuva de fragmentos, portais e campo de gravidade. Cada uma se desenha antes de ferir.
- Nove robôs para a sua base: Semeador, Lenhador, Sentinela, Escavador, Carregador, Explorador, Pescador, Construtor e Cuidador. Cada um tem a própria estação.
- Presa do Sandworm, Manto do Urso-coruja e Pluma da Fênix, recompensas dos chefes novos.

### Ajustado
- Os fundos do menu voltam a aparecer cada um no próprio enquadramento e horário.
- Durante o sono não dá mais para abrir a mochila ou o mapa, nem mexer no mundo.
- Na terceira pessoa, o tom de água aparece quando a câmera está debaixo d'água.
- Em mundos antigos com a mochila cheia, o item que dava lugar à multiferramenta não some mais pelo chão.
- Um item preso no cursor não se perde se o jogo fechar com a mochila aberta.
- O Guardião do Véu não surge mais ao lado do jogador à noite: toque duas vezes no selo da entrada do Observatório. A luta tem três fases, e a hora de bater é quando os anéis em volta dele se partem.
- Chuva em traços finos, flocos leves e areia correndo rente ao chão, com respingos e chão molhado.
- Cada bioma tem os próprios animais e perigos, e o Lascado só aparece no fundo da terra.
- A barra de chefe mostra o nome de quem está lutando.
- "Partículas no ar" também desliga gotas, flocos e grãos.

## 1.54.0 | 23/12/2026 | Sons e trilhas novas

### Novo
- Abertura com a logo da Agaemi Studios antes do carregamento (em teste); clique ou tecla pula.
- Sumidouro: cratera rara nas campinas e nos bosques, com cascata, lago, Lumes-gigantes (cogumelos do tamanho de árvores, que caem e dão cogumelos) e uma rampa natural até o fundo. Só em mundos novos.
- Lúmia, criatura mansa e luminosa que vive apenas no sumidouro e deixa geleia.
- Flores novas por bioma: Flor-brasa, Sol-seco, Estrela-de-gelo, Flor-fel e Flor abissal. Todas as flores agora são em 3D.
- Tinturas de sete cores para o traje (botão direito tinge os detalhes; agachado, o tecido), Chá de flores e Tônico abissal.
- Som ambiente por bioma, com volume próprio nas Opções. No pântano tóxico, um contador Geiger estala baixo.
- Fundos do menu refeitos, com os biomas novos; eles se alternam com o menu aberto.
- Animação de dormir com o nascer do sol em time-lapse.
- Trilhas que acompanham o momento: calma, caverna, batalha e um tema próprio para o Guardião do Véu, com segunda fase.
- Passos diferentes para grama, terra, areia, pedra, madeira, neve e água.
- Cada modo da multiferramenta tem som próprio para encaixar e para usar.

### Ajustado
- Todos os efeitos sonoros foram refeitos: blocos por material, vozes das criaturas, jetpack, laser, baús, máquinas, pesca e avisos.
- Entrar em um mundo mostra o progresso real e só abre com o terreno em volta pronto, com transição suave.
- Capim redesenhado, com folhas mais finas e pontas claras.
- Cristais, cristais gigantes e veios de prisma e diamante têm som próprio ao minerar e quebrar.
- A chuva e o jetpack voando passam a usar os sons novos de efeitos, que ainda não estavam ligados.
- Sumidouro: água inteira embaixo da bica e dentro da cascata, sem peixes na queda e sem trechos de mina pendurados nas paredes.

## 1.53.0 | 23/12/2026 | Tempestades e geada

### Novo
- O tempo agora tem três forças: passageiro, tempestade e céu fechado.
- Tempestade de areia nas dunas, com rajadas e um paredão que esconde o céu.
- Nevasca na Geada e nos picos, com geada tomando as bordas da tela.
- Temporal com chuva inclinada, raios e trovão.
- Vento que muda de força junto com a tempestade.

### Ajustado
- As noites da Geada deixam um fio de gelo na tela, mesmo sem nevasca.
- No modo Construtor, o botão "Chuva" virou "Clima" e passa pelas três forças.

## 1.52.0 | 23/12/2026 | Montanhas, cavernas grandes e minas

### Novo
- Cordilheiras com paredões em camadas, neve no topo e mais minério no alto. O mundo subiu de 96 para 144 blocos.
- Cavernas grandes, de pé direito alto, com entrada na superfície: cristais gigantes, vila abandonada e lago subterrâneo.
- Cristais gigantes em ciano, violeta e âmbar, no chão e no teto.
- Minas com dois andares, salão com depósito, trilhos, vagonetes, caixotes e veios à mostra nas paredes.

### Ajustado
- O relevo novo vale para mundos criados a partir desta versão; os antigos continuam iguais.

## 1.51.0 | 23/12/2026 | Horizonte mais longe e ar mais vivo

### Novo
- Controle de distância de visão nas Opções, de 80 a 288 blocos.
- Luz volumétrica no ar, mais forte ao amanhecer e ao entardecer, com liga e desliga.
- Vida no ar em cada lugar: pólen e vaga-lumes na Campina, pétalas no Bosque rubro, areia nas Dunas, flocos na Geada e poeira nas cavernas, com liga e desliga.

### Ajustado
- As árvores agora aparecem até o fim da distância de visão, com uma versão leve para as distantes.
- O terreno é montado por mais núcleos do processador.

## 1.50.0 | 23/12/2026 | Biomas grandes, pântano tóxico e vulcão

### Novo
- Biomas bem maiores, com a passagem de um para o outro em degradê no chão e nas árvores.
- Mar aberto com arquipélagos.
- Campina com lagoas, Bosque rubro com brejos, Dunas com mesas e oásis, Geada com lagos congelados e picos de gelo.
- Pântano tóxico, raro, no coração das Dunas: rocha negra, limo, arcos de pedra e três plantas novas, com céu verde e gases.
- Ilha vulcânica no meio do mar: cratera de magma, rios descendo o cone e chão rachado, com céu vermelho, vapor, fumaça e fagulhas.

### Ajustado
- O relevo novo vale para os mundos criados a partir desta versão; os antigos continuam como estavam.
- Árvore do Véu que perde o chão embaixo dela tomba.

### Corrigido
- A luz de blocos altos agora atravessa a borda entre os pedaços do mapa.

## 1.49.0 | 23/12/2026 | Árvores do Véu

### Novo
- Quatro árvores próprias do planeta, no lugar das copas de cubos: Lumeira na Campina, com vagens de Lume que acendem à noite; Chorão-do-véu no Bosque rubro; Cristalino na Geada; e Bulbeira nas Dunas, que antes não tinham árvore.
- Toda árvore derrubada solta muda, que pode ser plantada e cresce de novo.

### Ajustado
- Quebrar o tronco derruba a árvore inteira, com a mão ou com ferramenta. O machado e a Serra continuam mais rápidos.
- A muda de macieira agora também pode vir de uma Lumeira derrubada.
- As copas não têm colisão: dá para passar e construir por dentro delas.

## 1.48.0 | 23/12/2026 | Matos de cada bioma

### Novo
- Trevo-do-Véu na Campina, Samambaia rubra no Bosque rubro, Tufo de gelo na Geada, Capim seco nas Dunas e Grama-da-praia no litoral, em manchas com chão livre entre elas.
- Juncos na beira da água e Musgo-lume, que brilha fraco, no chão das cavernas.
- Os matos rasteiros dão sementes como o capim.

## 1.47.0 | 23/12/2026 | Cogumelos e carga tóxica

### Novo
- Cogumelo-pão, à sombra das árvores da Campina: vira Cogumelo assado na fogueira ou Pão recheado.
- Amargoso, o cogumelo venenoso, no Bosque rubro e no fundo das minas. Comer envenena por alguns segundos, sem matar.
- Frasco de veneno e Carga tóxica: com a carga, os próximos 30 tiros do laser envenenam o alvo.

### Ajustado
- Os três cogumelos têm modelo em 3D, no chão e na mão.

### Corrigido
- No programa de Windows, **Sair do jogo** grava o mundo antes de fechar.

## 1.46.0 | 23/12/2026 | Cristal, bagas e vigas

### Ajustado
- O cristal do Véu virou um feixe de prismas em 3D.
- As bagas dos arbustos ganharam volume.
- As vigas ganharam montantes, cintas de ferro e rebites em relevo, sem as bolas laranja.
- O fundo dos veios agora é igual à rocha em volta, e as peças de minério aparecem mesmo com o detalhe desligado.

## 1.45.0 | 23/12/2026 | Plantações e veios em 3D

### Ajustado
- Trigálio, Cenorava, Batatuva, Abobrilha e Algodim ganharam volume nos quatro estágios, e as folhas balançam com o vento.
- Os veios de carvite, cuprel, ferrite, prisma e adamante ganharam lascas, pepitas, lâminas e cristais saindo da rocha. Aparecem com o detalhe de folhas e relva ligado.

## 1.44.0 | 23/12/2026 | Gente, bichos e objetos novos

### Adicionado
- Tela Personagem no menu: escolha traje, pele, corte e cor do cabelo, com prévia 3D que gira. Vale para todos os seus mundos.
- Armadura vestida aparece no corpo, com luzes na cor do nível.
- O menu abre em três lugares prontos, com uma tela de carregamento que mostra o progresso.
- Bancada, processador, baú e lanterna de abobrilha têm frente e olham para quem os coloca. A tampa do baú gira sempre na mesma dobradiça.

### Ajustado
- Viajante, mercadores, animais, peixes, aves, todas as criaturas hostis, ferramentas e itens foram esculpidos de novo. O comportamento deles não mudou.
- Cada item tem o próprio jeito de ficar na mão, nas duas câmeras.

### Corrigido
- A mão vazia em primeira pessoa não parece mais torcida.

## 1.43.0 | 22/12/2026 | Nova logo

### Ajustado
- Logo nova na tela inicial e na abertura, e novo ícone na aba do navegador.

## 1.42.0 | 22/12/2026 | Alerta, baús e portas

### Adicionado
- Fabricar e melhorar usa também o que está nos baús a até 8 blocos.
- Criaturas hostis por perto são apontadas por uma seta na tela e um ponto vermelho na bússola.
- Botão "Organizar baú".

### Ajustado
- A porta colocada ganhou volume, com batentes, almofada e maçaneta.
- Dentro de um lugar fechado dá para dormir mesmo com criaturas do lado de fora.

## 1.41.0 | 22/12/2026 | Itens em 3D

### Ajustado
- Flores, cogumelo, corda, muda de macieira, espinheiro, porta e placa de vidro ganharam volume na mão e no chão, no lugar das placas chapadas.

## 1.40.0 | 22/12/2026 | Mão firme

### Ajustado
- O braço não gira mais: ele mantém o mesmo ângulo e só se desloca, inclusive no golpe.
- A mão fecha em volta do que está segurando, também em terceira pessoa.

## 1.39.0 | 22/12/2026 | Itens na mão

### Ajustado
- Agora o braço do traje segura o que estiver na mão, acompanhando o golpe.
- Materiais, comidas, sementes e armaduras ganharam formato próprio em vez da mesma bolinha colorida.

## 1.38.0 | 22/12/2026 | Ultra mais leve

### Ajustado
- A qualidade Ultra trava bem menos: as sombras usam a mesma resolução da Alta e são atualizadas a cada dois quadros. Distância, relevo, reflexos e nuvens continuam no máximo.
- Dormir recupera toda a vida e a fome. A bateria do traje não carrega.

## 1.37.0 | 22/12/2026 | Aviso de upgrade

### Adicionado
- A aba Traje mostra quais minérios cada nível da broca colhe e o que cada módulo ganha ao melhorar.
- Um X na mira avisa quando o bloco não vai soltar nada e diz o que falta.

## 1.36.0 | 22/12/2026 | Refinador Mk II

### Adicionado
- Refinador Mk II: funde dois materiais ao mesmo tempo e é 20% mais rápido que o processador.
- A refinaria do fabricador também pode virar Mk II, na aba Traje.

## 1.35.0 | 22/12/2026 | Guia completo e conversas novas

### Adicionado
- Manual do sobrevivente no Diário (J), com o passo a passo de cada sistema.
- Mercadores com assuntos próprios, dicas úteis e saudações que mudam com o dia, a chuva e a amizade.

### Ajustado
- O guia da tela passou a ter 17 passos, cada um explicando o que precisa e como fazer.

## 1.34.0 | 22/12/2026 | Tela dos geradores

### Adicionado
- Os geradores ganharam tela, com vaga de combustível, vaga para a célula reserva e a energia em %.

### Ajustado
- O gerador guarda a própria energia e continua produzindo com você longe.
- O traje por perto carrega antes da célula encaixada.

## 1.33.0 | 22/12/2026 | Laser, bateria e geradores

### Adicionado
- Laser na multiferramenta, liberado no segundo reparo do fabricador. Segure o botão para atirar.
- Uso sem pausa superaquece o laser: aperte R na faixa verde para ventilar na hora.
- Bateria do traje, usada pelo laser e pelo jetpack.
- Geradores solar, de carvite e do Véu, que carregam quem estiver por perto.
- Célula reserva para recarregar o traje longe da base.

### Ajustado
- O jetpack gasta a bateria; sozinha ela só se recupera até 30%.

## 1.32.0 | 22/12/2026 | Nomes próprios e caminho clássico

### Adicionado
- Voltaram as ferramentas de minério (picareta, machado, pá, lâmina e enxada), para quem prefere jogar sem a multiferramenta.
- Bancada de criação e processador, que funde as barras, podem ser fabricados de novo.

### Ajustado
- Minérios com nomes próprios: cuprel, ferrite, carvite e adamante.
- Culturas com nomes próprios: trigálio, cenorava, batatuva, abobrilha, algodim e pomalva.
- Baús e mercadores voltam a oferecer ferramentas.
- Em mundos antigos, as ferramentas liberam os módulos e continuam com o jogador.
- Os talentos Garimpo e Força não mexem mais na multiferramenta, que evolui só pelos módulos.

## 1.31.0 | 22/12/2026 | Roda de módulos, diamante e armadura

### Adicionado
- Segurar Tab abre a roda da multiferramenta: escolha um módulo ou volte ao automático.
- Diamante: minério raro no fundo do mundo, que pede broca Mk IV.
- Armadura vestida pode ser reforçada até o Mk IV com essência de sombra e diamante.

### Ajustado
- A refinaria virou uma aba do fabricador.
- Cada Mk do módulo pede um minério mais raro: cobre, ferro, prisma e diamante.
- A barra rápida tem 9 espaços.
- O prisma passa a pedir broca Mk III.

## 1.30.0 | 22/12/2026 | Multiferramenta e fabricador

### Adicionado
- Multiferramenta do traje: troca sozinha entre broca, serra, coletor, lâmina de luz e arador, não quebra e não se perde.
- Cada módulo vai de Mk I a Mk V.
- Fabricador da cápsula: chega quebrado, ao lado da porta, e tem três reparos que liberam fabricação, refinaria e peças de prisma.
- O fabricador pode ser recolhido e levado para a base.

### Ajustado
- A fogueira cozinha e faz carvão; minério, areia e pedra são refinados no fabricador.
- Baús e mercadores trocam ferramentas soltas por materiais e proteções.
- Em mundos já salvos, as ferramentas guardadas viram níveis dos módulos.

### Removido
- Receitas de picareta, machado, pá, lâmina, enxada, bancada e fornalha.

## 1.29.0 | 22/12/2026 | Tela mais limpa

### Ajustado
- Vida, fome, nível e jetpack só aparecem quando mudam ou não estão cheios.
- A bússola ficou fina e só engrossa quando há cama ou fogueira para mostrar.
- O menu inicial usa o mesmo azul-acinzentado do resto do jogo.

## 1.28.0 | 22/12/2026 | Interface renovada

### Adicionado
- Coordenadas e nome do lugar abaixo do minimapa.
- Etiqueta do clima ao lado do relógio e barra de progresso no guia.

### Ajustado
- HUD, mochila, baú, fornalha, mapa e diário em vidro azul-acinzentado.
- Relógio maior, bússola em linha, medidor do jetpack em gomos e valores de vida e fome à mostra.
- Espaços de equipamento com desenho do que vai em cada um.

## 1.27.0 | 22/12/2026 | Menu novo

### Adicionado
- Botão de dado para sortear a semente.

### Ajustado
- Criar mundo com cartões grandes para o modo de jogo e a dificuldade.
- Opções com botões grandes no lugar das listas, e o valor ao lado de cada controle deslizante.
- As telas do menu ganharam um painel com moldura dourada.

## 1.26.0 | 22/12/2026 | Propulsores

### Adicionado
- Jetpack na sobrevivência: toque duas vezes no Espaço para ligar; Espaço sobe e C desce.
- Talento Propulsor: de 3 segundos de voo até 10,5.
- Fogo, fumaça, luz, clarão na tela e ronco enquanto o jetpack está ligado.
- Medidor de energia no HUD (alto, médio ou baixo), que recarrega no chão.

## 1.25.0 | 22/12/2026 | Corpo solto

### Ajustado
- O personagem ficou menos quadrado, com formas arredondadas.
- Cotovelos e joelhos dobram ao andar, correr, agachar, pular e golpear.
- A cabeça acompanha o olhar, os olhos piscam e o corpo respira e se vira aos poucos para onde anda.

## 1.24.0 | 22/12/2026 | Quem caiu do céu

### Adicionado
- Visão em terceira pessoa: a tecla V alterna entre primeira pessoa, de costas e de frente.
- O personagem agora tem corpo: traje de astronauta sem capacete, mochila e o que estiver nas mãos.

### Ajustado
- O braço em primeira pessoa usa o mesmo traje.

## 1.23.0 | 22/12/2026 | De braços novos

### Ajustado
- Braço do personagem mais encorpado, com mão de dedos e polegar e uma pulseira do traje.

## 1.22.2 | 22/12/2026 | Em alpha

### Ajustado
- As versões agora aparecem como Alpha, porque o jogo ainda está em desenvolvimento.

## 1.22.1 | 22/12/2026 | Consertos

### Corrigido
- Quebrar a base do espinheiro, ou o chão embaixo dele, derruba a planta inteira.
- Na abertura de um mundo novo, o mouse já vem solto para clicar, sem precisar apertar Esc.

## 1.22.0 | 22/12/2026 | Mochila ilustrada

### Ajustado
- Ícones novos para as ferramentas e para os principais materiais e comidas.

## 1.21.0 | 22/12/2026 | Mercadores de cara nova

### Ajustado
- Fazendeiro ganhou botas, nariz, suspensórios, bolso no macacão e faixa no chapéu.
- Minerador ganhou botas, nariz, cinto, bolsos no colete e um capacete com lanterna emoldurada.

## 1.20.0 | 22/12/2026 | Bichos de cara nova

### Ajustado
- Bolim ganhou bochechas, rabo, orelhas com miolo e olhos com brilho.
- Pipoco ficou maior, com crista dupla, barriga clara e pés.
- Espreita ganhou focinho, orelhas grandes, gema na testa e patas.
- Cascudo agora tem a carapaça em duas metades, com a brasa no meio.
- Lascado ganhou um núcleo maior e duas lascas listradas em órbita.
- Galhudo ganhou cascos.

## 1.19.0 | 22/12/2026 | Botões novos

### Ajustado
- Botões dos menus com cantoneiras douradas, brilho no botão principal e seta em "Jogar".

## 1.18.0 | 22/12/2026 | Cara nova

### Adicionado
- Logo do Terravéu no menu inicial e na abertura da história
- Ícone do planeta na aba do navegador

## 1.17.0 | 22/12/2026 | Cara a cara

### Ajustado
- Conversa com o mercador redesenhada: a câmera se volta para ele, a fala é escrita na parte de baixo e as respostas ficam em lista.
- As trocas ficam atrás da opção "Vamos negociar", ao lado do mercador.
- Os números de 1 a 9 escolhem as respostas.

## 1.16.0 | 22/12/2026 | Conversas na estrada

### Adicionado
- Conversas com os mercadores: pergunte sobre a lua, o Véu, as noites e a queda. Fazendeiro e minerador respondem cada um do seu jeito.
- Perguntas novas depois da primeira troca e ao virar Amigo mercador.

### Ajustado
- Os mercadores se recolhem ao anoitecer e voltam quando o sol nasce.

## 1.15.0 | 22/12/2026 | A queda

### Adicionado
- A história do Terravéu: ao criar um mundo, uma abertura conta como você chegou.
- Cápsula caída perto de onde você acorda, com um baú de suprimentos, fumaça nos três primeiros dias e marcação no mapa maior.
- Blocos da frota: casco e painel luminoso.
- Um planeta gigante com anéis no céu, de dia e de noite.
- Música tema "Menu of Silence" no menu e na abertura. O volume segue o controle de Música.
- Estrelas cadentes à noite.

## 1.14.0 | 22/12/2026 | Lava, eco e fundo do mar

### Adicionado
- Lava líquida: escorre como a água, mais devagar e mais curta, e vira basalto ao encontrar água.
- Queimadura: chamas na tela e nas criaturas. A água apaga o fogo.
- Eco nos sons dentro das cavernas.
- Oito peixes nos lagos e mares: lambari, tilápia, dourado, peixe-palhaço, cirurgião, listrado, baiacu e arraia, em cardumes e em funduras diferentes.
- Algas, capim do mar e coral no fundo.
- Lodo, e fundo em degradê conforme a profundidade: areia, barro, cascalho, lodo e basalto.

### Ajustado
- Visão muito mais longa, com o relevo distante simplificado. O alcance cresce com a qualidade escolhida nas opções.
- Espinheiro verde, na cor de um cacto do deserto.

### Corrigido
- Alguns trechos na borda da visão não eram desenhados.

## 1.13.0 | 22/12/2026 | Pescaria e musgo

### Adicionado
- Minijogo de pesca: segure o botão do mouse para manter o peixe dentro da barra. Há peixes mansos, ariscos e brigões.
- Peixe bom e perfeito, conforme o seu desempenho. Matam mais a fome, crus ou assados.
- Madeira com musgo em galerias, ruínas e troncos.

### Ajustado
- Musgo com várias texturas, para não repetir o mesmo desenho, e um pouco menos presente nas cavernas.
- No Construtor, Shift desce durante o voo (C continua descendo) e R acelera.

### Corrigido
- Quebrar rocha ou madeira com musgo devolve o material sem musgo.

## 1.12.0 | 22/12/2026 | Barro, musgo e amizade

### Adicionado
- Terra de barro e rocha com musgo, em manchas na superfície e nas cavernas.
- Mercador favorito: aparece no minimapa e na bússola.
- Amigo mercador: depois de 3 trocas no mesmo posto, as ofertas maiores saem cerca de 25% mais baratas.

### Ajustado
- Espinheiro com caule escuro e espinhos à mostra, de ponta vermelha.
- Os mercadores aparecem só no mapa maior, com ícone de trigo (fazenda) ou picareta (mineração). No minimapa, só o favorito.

## 1.11.0 | 22/12/2026 | Ruínas e mercadores

### Adicionado
- Ruínas de acampamentos pelo mapa, cada uma com um baú.
- Fazendeiro e Minerador em postos de troca raros, que ficam marcados no mapa depois de encontrados. O estoque volta a cada dia.
- Opção "Guia inicial" no menu, para mostrar ou desligar os primeiros objetivos.

### Ajustado
- Baús das minas limitados a 2 por mina, com coisas de mineiro e, muitas vezes, uma ferramenta já usada.
- Guia inicial com mais passos: comida, catre e a primeira noite.

## 1.10.1 | 22/12/2026 | Projeto no GitHub

### Adicionado
- Botão "Ver no GitHub" na tela de atualizações.
- Leia-me do repositório, com como jogar, controles e créditos.

## 1.10.0 | 22/12/2026 | Modo construtor

### Adicionado
- Modo construtor, escolhido ao criar o mundo: blocos infinitos, quebra instantânea e sem dano, fome ou criaturas hostis.
- Voo (Espaço duas vezes), com C para descer e Shift para ir mais rápido.
- Catálogo (tecla E) com todos os blocos, itens e criaturas, busca, hora do dia e chuva.
- Botão do meio do mouse copia o bloco mirado.

## 1.9.0 | 22/12/2026 | Fazenda

### Adicionado
- Canteiros úmidos (perto de água, chuva ou regador) e adubo.
- Qualidade da colheita: comum, boa e perfeita, conforme o cuidado.
- Cenoura, batata, abóbora e algodão, com sopa, torta, batata assada, ração e lanterna de abóbora.
- Muda de macieira, que cai de folhas e vira árvore com frutas.
- Hortas selvagens pelo mapa: trigo, cenoura e abóbora na campina, algodão no bosque rubro e batata na geada.
- Missões de plantação, cada uma vale 3 pontos de talento, e lista de culturas no diário.

### Ajustado
- Clique direito na planta pronta colhe e replanta.
- Sem água, as plantas crescem mais devagar. Dormir adianta um estágio.

## 1.8.0 | 22/12/2026 | O mundo ganhou vida

### Adicionado
- Chuva e neve conforme o bioma, com som. A chuva apaga fogueiras a céu aberto.
- Criação de animais: alimente dois iguais para nascer um filhote, e colha a felpa do Bolim com a tesoura.
- Pesca com vara, e peixes para assar na fornalha ou na fogueira.
- Barco para atravessar rios (W e S remam, A e D viram, C desembarca).
- Guardião do Véu, um chefe que surge à noite a cada três dias e deixa a Coroa do Véu.
- Escadas, meio bloco, cerca, placas com texto e lanterna presa na parede.
- Viagem rápida pelo mapa, a partir de uma fogueira: 1 ponto de talento até outra fogueira, 2 até a cama.
- Missões no diário, com recompensas.
- Pássaros no céu e peixes visíveis na água.
- Aviso quando uma ferramenta está quase quebrando.

### Ajustado
- Agora dá para subir em meio bloco e escada andando, sem pular.
- Animais que você alimentou ficam guardados quando você se afasta.

## 1.7.1 | 22/12/2026 | Créditos

### Adicionado
- Créditos de criação e de atualizações no rodapé desta tela, com os links do GitHub.

## 1.7.0 | 22/12/2026 | Histórico de atualizações

### Adicionado
- Tela "Atualizações" no menu inicial, com a versão atual e tudo o que mudou em cada versão.

## 1.6.0 | 22/12/2026 | Minimapa

### Adicionado
- Mapa fixo no canto inferior esquerdo, que também serve de bússola (N, L, S e O, cama e fogueiras).
- Ajustes na tela do mapa: mostrar ou esconder, zoom, direção, formato, tamanho e bússola do topo.
- Atalhos: N mostra ou esconde o minimapa, + e − mudam o zoom.

## 1.5.0 | 22/12/2026 | Fogueira e mapa

### Adicionado
- Fogueira (3 tábuas e 4 pedras), que ilumina, funde e cozinha.
- Nome, cor e ícone para cada fogueira, marcada na bússola e no mapa.
- Mapa do terreno explorado (tecla M).
- Animação da tampa e som ao abrir e fechar o baú.
- Sons ao usar a bancada, a fornalha e a fogueira.
- Golpes com três tempos, som no ar e rastro.

### Ajustado
- Menu da fornalha refeito, com anel de progresso, tempo restante e carga rápida da mochila.
- Tamanho e posição dos itens na mão.

### Corrigido
- Lâmina do machado e da enxada virada para o lado errado.

## 1.4.0 | 22/12/2026 | Vidro e baús

### Adicionado
- Placa de vidro, feita com areia derretida, que deixa a luz passar.
- Baú grande, com dois blocos e 48 espaços.

### Ajustado
- O vidro agora é translúcido e distorce levemente o que está atrás.
- O baú antigo passou a se chamar baú pequeno.
- Ferramentas com mais volume: peças grossas, faces sombreadas e cabo com couro.

### Corrigido
- Animais entravam na água e ficavam presos.

## 1.3.0 | 22/12/2026 | Texturas com profundidade

### Adicionado
- Relevo 3D nos blocos próximos, com opção de desligar em Opções.

### Ajustado
- Texturas com o dobro da resolução e mais nítidas.

## 1.2.0 | 22/12/2026 | Casa e exploração

### Adicionado
- Bússola no topo, em português, apontando para a cama.
- Diário de animais encontrados (tecla J).

### Ajustado
- A cama passou a ocupar dois blocos.
- A porta passou a ter dois blocos de altura.

### Corrigido
- Texturas quebradas da cama e da porta.

## 1.1.0 | 22/12/2026 | Inventário, combate e luz

### Adicionado
- Lanterna na mão esquerda, iluminando o caminho (tecla F).
- Animação de carregar e soltar o estilingue.
- Árvore inteira cai ao cortar o tronco com o machado.

### Ajustado
- Inventário redesenhado, com organização, busca de receitas e ações no baú.
- Menu de talentos mostrando a porcentagem atual e a próxima.
- Textura da terra.

### Corrigido
- Itens de baús de mina se perdiam ao quebrar o baú sem abrir.
- A tela de derrota sumia ao recarregar o jogo.
- O mouse não era capturado de novo ao clicar no jogo.

## 1.0.0 | | Primeira versão

### Adicionado
- Mundo de blocos gerado por semente, com biomas, cavernas e minas.
- Minerar, construir, criar itens, plantar, comer e dormir.
- Animais, criaturas do véu, ciclo de dia e noite e talentos.
