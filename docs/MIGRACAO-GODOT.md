# Terravéu no Godot: prova de conceito

Aprovada por Hualter em 24/12/2026. O jogo continua sendo feito em Three.js; a pergunta era se o Godot serve de runtime. **Isto é uma prova, não uma migração nem uma alfa.** A base é a 1.56.0 (`8bc9b97`), e `src/` não mudou.

## O que a prova mostrou

- **O fluxo funciona.** Os seis modelos aprovados saem do código em Three.js por um comando e chegam ao Godot com a mesma forma, textura e animação. Nada foi redesenhado.
- **O visual passa.** Lado a lado com o jogo, na mesma cena, a diferença mal aparece.
- **O Godot desenha mais rápido nesta máquina:** de 1,2 a 1,8 vez os quadros por segundo, com menos variação entre eles.
- **O caro é o resto.** Regras, IA, telas, sons e a geração do mundo são quase todo o jogo e não foram portados. A prova não mede esse trabalho.

## Como rodar

O executável é `Terraveu-POC-Godot.exe`, com o `.pck` ao lado. Ele salva em `%APPDATA%\Terraveu-POC-Godot`, longe dos mundos do jogo.

| Para | Comando |
|---|---|
| Refazer tudo a partir do jogo | `node godot/ferramentas/pipeline.mjs` |
| Uma etapa só | `... pipeline.mjs texturas`, `modelos`, `mundo`, `importar`, `conferir` ou `exportar` |
| Galeria lado a lado | `node godot/ferramentas/galeria.mjs` |
| Prova do executável | `node godot/ferramentas/prova-exe.mjs` |
| Medidas | `node godot/ferramentas/medir.mjs ritmo media`, `uso media` ou `motores` |

A galeria e as medidas usam uma cópia do EXE 1.56.0 em `godot/saida/exe/`, ou o caminho em `TERRAVEU_EXE`. O Godot é achado por `GODOT`, ou no caminho padrão de `comum.mjs`. Nada precisa ser baixado.

## O caminho do modelo até o Godot

1. **Texturas:** as 230 camadas saem do jogo aberto num Edge sem janela. As 178 pintadas em código são refeitas no Node e têm de sair idênticas; as outras 52 só existem no canvas do navegador.
2. **Modelos:** o jogo roda no Node, a pose roda no tempo certo, e a matriz final de cada junta é gravada a 30 quadros por segundo. O resultado é um GLB e um manifesto com materiais, pivôs, clipes e o erro da conversão.
3. **Mundo:** o núcleo do jogo gera a região, com luz e malha prontas.
4. **Importação:** o Godot importa com LOD, compressão e otimizador desligados, e troca o material pelo shader do jogo.
5. **Conferência:** no Godot, cada junta é comparada em cinco instantes de cada clipe, e o mundo é comparado depois de uma sequência de edições.

| Modelo | Triângulos | Ossos | Clipes |
|---|---|---|---|
| Viajante (jogador chibi) | 8460 | 24 | parado, anda, corre, golpe, pula |
| Bolim (animal manso) | 2562 | 15 | parado, anda, foge |
| Espreita (hostil) | 2020 | 22 | parado, anda, corre, bote |
| Lenhador (robô) | 8992 | 28 | parado, anda, corta |
| Fênix de Obsidiana | 10962 | 124 | pousada, voa, ruge, sopra |
| Guardião do Véu | 5748 | 34 | parado, anda, soco, magia |

O maior desvio de uma junta entre o jogo e o Godot é de 0,012 mm. Os triângulos são os mesmos.

### O que não vai no GLB

| Não exporta | Por quê | Na POC |
|---|---|---|
| Brasa da Fênix, que muda com o calor | A cor é calculada a cada quadro | Fixa em 0,75, o calor de quando ela está acordada |
| Rosto e luzes do robô por estado | Mudam com a tarefa | Só o rosto de "trabalhando" |
| Olhar para o alvo e pé que procura o chão | Dependem do mundo naquele instante | Só o que está no clipe |
| Pose misturada (andar e golpear ao mesmo tempo) | A mistura é conta, não clipe | Troca de clipe com transição curta |
| Item na mão, armadura e outras aparências | São outras malhas, montadas em tempo real | Só a aparência padrão, de mãos vazias |
| Partículas, chamas e magias | Não são malha com osso | Não portadas |
| Emenda do clipe parado | As ondas têm períodos diferentes e nunca fecham juntas | O último segundo se funde com o começo |

## Inventário de `src/`

"THREE" é quantas vezes o arquivo chama a biblioteca diretamente. O jogo não usa materiais, luzes, sombras nem carregadores do Three.js: tudo é shader próprio, e a biblioteca entra como câmera, matriz e envio de malha.

| Módulo | O que tem | THREE | Para o Godot |
|---|---|---|---|
| `nucleo.js` | Blocos, itens, receitas, geração, luz, água, malha, formato das trocas | 0 | Sem DOM. É o gabarito de tudo; portar por partes, com prova |
| `render.js` | 230 pinturas, 14 shaders, céu, sombra, passes finais | 85 | Shaders passam quase linha a linha |
| `modelos.js`, `bichos.js`, `hostis.js`, `gente.js`, `itens3d.js`, `armaduras.js`, `maos.js` | Escultura, poses e desenho por junta | 12 | Exportáveis, menos o que é montado em tempo real |
| `figuras.js` | Ícones de itens e ferramentas, em imagem embutida | 0 | Imagens comuns |
| `jogo.js` | Laço, chunks, física, inventário, IA, sons, HUD, telas | 24 | O maior trabalho. Mistura regra, desenho e DOM |
| `vida.js`, `fazenda.js`, `mercado.js` | Clima, pesca, barco, criação, missões, modo construtor, plantio e mercadores | 0 | Regra pura, com alguns desenhos |
| `objetos*.js`, `plantas*.js` | Blocos com volume e suas pinturas | 0 | Já chegam pelo núcleo |
| `carga.js`, `cenarios.js`, `personagem.js`, `pagina.html` | Carregamento, menu, aparência, página | 5 | Interface nova |

As frentes, em `src/frentes/`:

| Frente | Tamanho | THREE | Conteúdo |
|---|---|---|---|
| `10-fauna` | 110 KB | 0 | Onze animais e hostis |
| `20-chefes` | 116 KB | 1 | Sandworm e Urso |
| `30-robos` | 144 KB | 0 | Nove robôs, tarefas e tela |
| `35-oficina` | 87 KB | 2 | Projetos, mesa e peças |
| `40-clima` | 14 KB | 9 | Chuva, neve, cinza e raios |
| `45-magias` | 62 KB | 19 | Feitiços com shader próprio |
| `50-biomas` | 90 KB | 0 | Oito criaturas dos biomas |
| `60-fenix` | 76 KB | 2 | Fênix, arena e luta |
| `70-inimigos` | 48 KB | 0 | Quatro inimigos do Véu |
| `80-guardiao` | 30 KB | 0 | Luta do Guardião |

- **Blocos:** 256, de 0 a 255: 81 cubos, 96 modelos de caixas, 62 plantas em cruz, 16 líquidos e o ar. O número está nos mundos salvos e não muda. São 253 itens e 112 receitas.
- **Sementes:** `sorteio` (sequência) e `acaso` (por coluna), em conta de 32 bits. O `acaso` já está em GDScript, com resultado idêntico. A geração 4 é a dos mundos novos; as anteriores continuam valendo nos antigos.
- **Criaturas:** 34 em `MOB`, das quais 4 chefes, e nove robôs à parte. A IA lê e escreve o mesmo objeto que a pose lê.
- **Salvamento:** um JSON por mundo, com semente, geração, jogador, baús e só as trocas de bloco, 3 bytes cada em base64. A POC usa o mesmo formato e a mesma chave de chunk para as trocas; o resto do arquivo é dela e não abre no jogo.
- **Shaders:** terreno, relevo distante, peças, água e vidro, céu, nuvens, sombra, brilho, raios de sol, luz volumétrica, passe final, FXAA e contorno do bloco. Clima e magias têm os seus.

## Matriz de paridade

"Igual" é comparado com o jogo rodando, em imagem ou em bytes. "Parcial" diz o que falta.

| Parte | Estado | Observação |
|---|---|---|
| Blocos, texturas e relevo da região | Igual | Byte a byte, em 84 comparações de chunk |
| Luz de céu, quente e fria, e malha depois de editar | Igual | Refeitas em GDScript; mesma prova |
| Geração de terreno novo | Não portada | O mundo é um recorte de 27 x 27 chunks da semente 100. A borda é parede |
| Terreno, água, vidro, magma, céu, nuvens, noite | Igual no olho | Diferença média por pixel de 1,6 a 3,7 em 255. No magma é 4,4, e na foto da Fênix, 5,7, com o céu um pouco diferente; a causa não foi achada |
| Sombra | Parcial | É a do motor: mais escura e mais inteira junto ao pé dos objetos |
| Luz volumétrica | Não portada | Desligada nos dois lados da comparação |
| Raios de sol | Parcial | Mesmo efeito, por outro caminho |
| Partículas de bioma, clima, magias, garras distantes da cratera | Não portadas | |
| Andar, correr, agachar, pular, nadar, degrau, corda | Portado | Números do jogo. Nado, agachar e corda não foram provados no executável |
| Quebrar e pôr bloco, árvore inteira, planta sem apoio | Parcial | Sem queda animada, sem som, multiferramenta fixa no Mk I. Árvore e apoio não foram provados no executável |
| Água e lava que escorrem | Não portadas | O que está no mundo fica parado |
| Inventário | Parcial | Barra e mochila de 27 espaços. Sem receitas, baús ou ferramentas |
| Portas, camas, baús, máquinas, fazenda | Não portados | Aparecem, mas não funcionam |
| Criaturas | Parcial | As seis exportadas, com um andar simples de demonstração. Sem vida, dano, voz, reprodução ou regras de nascimento |
| Fome, vida, energia, clima, chefes, robôs, oficina, mercado, diário, mapa | Não portados | |
| Terceira pessoa | Portada | |
| Salvar e reabrir | Portado | Arquivo próprio, com troca segura. O mundo do jogo não é lido |
| Som | Parcial | Só a música do menu. Os efeitos do jogo são sintetizados no navegador, e nenhum som novo foi criado |
| Menu, telas e opções | Parcial | Uma tela, com qualidade Média ou Baixa |

## Medidas

Feitas em 24/12/2026, num i5-13420H com Intel UHD e 16 GB, na tomada. **Valem para esta placa.** As condições foram:

- Um programa por vez, alternados, duas voltas de 600 quadros por cena. A tabela é a média das duas.
- Máquina entre 3% e 14% de uso antes de cada volta, com 3,1 a 3,8 GB livres.
- Mesma semente, câmera, hora, janela de 1280 x 720, escala interna, distância de visão e relevo distante.
- O jogo é a cópia do EXE 1.56.0. A escala automática dele foi travada, porque baixaria a imagem sozinha.
- Sem trava de quadros, os dois na mesma área de trabalho à parte, sem interface na tela.
- Nos dois, a simulação fica parada e as criaturas seguem animadas. É o custo de desenhar, não o de jogar.

| Qualidade | Cena | FPS jogo | FPS Godot | P95 jogo (ms) | P95 Godot | P99 jogo | P99 Godot |
|---|---|---|---|---|---|---|---|
| Média | campina | 74 | **108** | 16,4 | 9,9 | 18,4 | 10,4 |
| Média | campina com as seis criaturas | 58 | **96** | 22,8 | 11,0 | 24,1 | 11,4 |
| Média | água | 73 | **90** | 26,1 | 11,8 | 29,1 | 12,0 |
| Média | magma | 84 | **144** | 23,6 | 7,5 | 24,6 | 7,9 |
| Baixa | campina | 111 | **165** | 11,1 | 6,6 | 12,1 | 6,9 |
| Baixa | campina com as seis criaturas | 75 | **138** | 16,8 | 7,9 | 18,3 | 8,4 |
| Baixa | água | 102 | **172** | 13,4 | 6,5 | 14,2 | 6,8 |
| Baixa | magma | 137 | **219** | 9,8 | 5,2 | 10,6 | 5,6 |

Travados em 60 quadros por segundo, na campina com as seis criaturas, na Média:

| | Jogo | Godot |
|---|---|---|
| Processador (100% é um núcleo) | 71% | 15% |
| Placa de vídeo | 80% | 63% |
| Memória residente | 2.278 MB, em 5 processos | 754 MB |
| Memória de vídeo | 851 MB | 411 MB |

O Windows não informa watts nesta máquina, então o consumo aparece como uso, não como energia.

Do abrir ao mundo inteiro à vista, na Média:

| | Jogo | Godot |
|---|---|---|
| Primeira vez, sem cache | 10,5 s | 2,4 s |
| Depois | 7,2 e 7,8 s | 1,6 s |

### Onde não é equivalente

- **Abertura:** o jogo pinta as texturas, abre o menu com cenário, gera o terreno e monta a malha. A POC lê tudo pronto e já abre no mundo. A diferença não é mérito só do motor.
- **Memória:** o jogo inteiro está carregado, com todas as criaturas, sons e telas. A POC tem seis modelos.
- **Sombra:** o jogo atualiza a dele a cada dois quadros na Média e a cada três na Baixa. O Godot atualiza sempre.
- **Desligado nos dois:** luz volumétrica, partículas, mapa e bússola.
- **Só no jogo:** o código das telas e das frentes continua rodando, mesmo escondido.
- **Regra de jogo:** a POC não tem quase nenhuma. Portar IA, clima e robôs em GDScript vai consumir parte dessa folga, e quanto não foi medido.

## Decisões

| Decisão | Motivo |
|---|---|
| Godot 4.6.3 | O mesmo do Deadcoil, já instalado com os modelos de exportação |
| GDScript | Não há SDK do .NET nem a versão C# nesta máquina |
| Motor de vídeo Mobile | Medido: 97 FPS na cena das criaturas, contra 81 do Forward+. O Compatibility empata na média (98), mas com picos de 30 ms |
| Mundo exportado, não gerado | O ruído do jogo portado para GDScript dá o mesmo resultado e é 35 vezes mais lento. Um chunk iria de 4 ms para perto de 130 ms, por estimativa. Jogável talvez; confortável, não |
| Malha inicial pronta, edição em GDScript | Abrir é ler. Uma edição refaz só a fatia de 16 blocos que mudou |
| Física própria | A conta de colisão do jogo é curta e dá o mesmo resultado; a do Godot daria outro |
| Shader do jogo, não o material do Godot | O visual aprovado está na conta de luz dele |
| Testes numa área de trabalho à parte do Windows | O Godot não aceita nascer fora da tela e toma o foco. Ver `godot/ferramentas/mesa.ps1` |

## Próximos marcos, se seguir

1. **Gerador em código compilado.** É o que decide se dá para ter mundo infinito. O caminho mais seguro é uma extensão em C++ (GDExtension) com o núcleo portado, provada chunk a chunk contra o JavaScript. Precisa de um compilador instalado.
2. **Dono das regras.** Escolher entre reescrever as regras no Godot ou manter o JavaScript como fonte. Duas cópias da IA e das receitas vão se separar.
3. **Uma criatura completa:** Bolim com vida, medo, tosa, voz e nascimento, comparado com o jogo. Dá o custo real por criatura.
4. **Ler um mundo salvo de verdade**, só para leitura.
5. **Efeitos sonoros:** gravar os sons do jogo em arquivo, sem criar nenhum.
6. **Outra placa de vídeo.** Tudo aqui foi medido numa Intel UHD.

Enquanto isso não estiver decidido, o jogo é o do Electron.
