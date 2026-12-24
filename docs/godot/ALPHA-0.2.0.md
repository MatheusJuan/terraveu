# Terravéu, edição Godot, Alpha 0.2.0

Candidata de 24/12/2026. Traz para o Godot tudo o que o Marmota mudou da 1.57.0 (`150dabf`) à 1.61.0 (`8fc1906`), sobre a versão com os raios de sol. O código está na branch `hualter/godot-1.61`, separada da `main`; o executável e as capturas não foram publicados. A `main`, as branches do Marmota, o HTML, os mundos de quem joga e as candidatas anteriores não foram tocados.

## Para abrir

Para montar a partir do código: [INSTALAR.md](INSTALAR.md). O que segue é para quem recebeu a pasta da entrega.

`executavel\Terraveu-Godot-Alpha-0.2.0.exe`, com os três arquivos da pasta juntos. O Windows pode avisar que o programa não é assinado.

Os mundos desta edição ficam em `%APPDATA%\Terraveu-Godot`. Os que foram criados nas candidatas anteriores continuam nas pastas delas: para trazê-los, use Exportar mundos lá e Importar mundos aqui. Esse caminho foi testado com um mundo da prévia dos raios.

## O que entrou

- **Golpes com peso:** cada arma tem tempo de recuperação, preparo e golpes que se alternam; o dano sai no fim da descida; um arco em volta da mira mostra a recarga.
- **Paisagem:** capim em três alturas, árvores e sombras ao vento, lava que escorre, transições de pedra e de vulcão, minérios e cristais novos.
- **Cinco blocos:** arenito, folhas caídas, ardósia, obsidiana e neve compactada. Os números dos blocos antigos não mudaram.
- **Trilho e vagonete** que se recolhem e se colocam.
- **Covis:** sino na fronteira da areia, observatório que se sobe a pé, saída do magma da Fênix.
- **Carga em parcelas** de 2,5 ms por quadro.
- **Menu:** Alpha 0.2.0, com histórico próprio. Os mundos salvos seguem marcados como 1.61.0, a origem do acervo.

## Paridade

254 itens iguais ao original, 31 parciais, nenhum faltando. A lista está em [PARIDADE.md](PARIDADE.md). "Igual" só com prova contra o original.

Parciais que podem ser notados:

- **Sons:** saem do próprio jogo e foram conferidos por medida. Ninguém ouviu.
- **Sombra do sol:** é a do Godot; aparece um fio claro no topo de algumas copas, na Alta e na Ultra.
- **Animação das criaturas:** troca de clipe em 0,16 s, em vez de misturar as poses.
- **Vídeo do modo fotografia:** sai em AVI, não em webm.

## Desempenho

Intel UHD deste computador, máquina reservada, sem trava de vídeo, resolução fixa, uma volta de oito segundos por cena. "Original" é o executável 1.56.0: não há executável da 1.61.0 para comparar. "Raios" é a prévia anterior (`840fc04`). Entre parênteses, o P99: 99% dos quadros saem em até esse tempo.

### Quadros por segundo e P99

| Cena | Baixa 720 | Baixa 1080 | Média 720 | Média 1080 | Alta 720 | Alta 1080 | Ultra 720 | Ultra 1080 |
|---|---|---|---|---|---|---|---|---|
| Parado | 158 (7 ms) | 94 (12 ms) | 106 (11 ms) | 61 (19 ms) | 61 (20 ms) | 37 (31 ms) | 45 (26 ms) | 29 (38 ms) |
| Doze criaturas | 140 (10 ms) | 86 (13 ms) | 98 (12 ms) | 57 (20 ms) | 58 (21 ms) | 36 (32 ms) | 42 (28 ms) | 28 (39 ms) |
| Tempestade | 159 (7 ms) | 95 (12 ms) | 106 (11 ms) | 61 (19 ms) | 61 (20 ms) | 38 (30 ms) | 44 (26 ms) | 30 (38 ms) |
| Noite | 159 (7 ms) | 94 (12 ms) | 109 (11 ms) | 61 (19 ms) | 64 (18 ms) | 37 (31 ms) | 47 (25 ms) | 29 (38 ms) |
| Sol de frente, com raios | 138 (8 ms) | 87 (12 ms) | 95 (13 ms) | 56 (20 ms) | 55 (22 ms) | 33 (34 ms) | 43 (28 ms) | 28 (41 ms) |
| Voando, com o mundo carregando | 189 (7 ms) | 124 (13 ms) | 122 (14 ms) | 73 (22 ms) | 67 (23 ms) | 42 (34 ms) | 47 (35 ms) | 30 (49 ms) |
| Beira da água, pôr do sol | 163 (7 ms) | 97 (11 ms) | 105 (11 ms) | 57 (19 ms) | 57 (20 ms) | 30 (37 ms) | 42 (28 ms) | 25 (44 ms) |

### Antes e agora

As versões do Godot de cada qualidade foram medidas uma logo depois da outra. O original foi medido à parte, na sequência.

| Cena, em FPS | Original, Média 720 | Raios, Média 720 | **0.2.0, Média 720** | Raios, Média 1080 | **0.2.0, Média 1080** | Original, Alta 1080 | Raios, Alta 1080 | **0.2.0, Alta 1080** |
|---|---|---|---|---|---|---|---|---|
| Parado | 63 | 92 | **106** | 53 | **61** | 25 | 34 | **37** |
| Doze criaturas | 55 | 86 | **98** | 50 | **57** | 22 | 32 | **36** |
| Tempestade | 65 | 92 | **106** | 54 | **61** | 24 | 34 | **38** |
| Noite | 65 | 94 | **109** | 55 | **61** | 24 | 35 | **37** |
| Sol de frente, com raios | 61 | 81 | **95** | 49 | **56** | 23 | 30 | **33** |
| Voando, com o mundo carregando | 66 | 104 | **122** | 65 | **73** | 24 | 37 | **42** |
| Beira da água, pôr do sol | 72 | 94 | **105** | 54 | **57** | 26 | 29 | **30** |

### Onde o tempo vai, em ms por quadro, de frente para o sol

| | Média 720 | Média 1080 | Alta 1080 | Ultra 1080 |
|---|---|---|---|---|
| Processador: regras e telas | 2,7 | 2,6 | 2,6 | 3,0 |
| Processador: mandar desenhar | 1,0 | 1,0 | 1,3 | 1,9 |
| **Placa, no total** | 9,6 | 16,3 | 27,4 | 31,8 |
| Cena, com sombra, plantas e água | 7,7 | 12,7 | 21,4 | 24,9 |
| Raios de sol | 0,1 | 0,3 | 0,7 | 1,0 |
| Luz no ar | 0,3 | 0,6 | 1,3 | 1,7 |
| Brilho | 0,2 | 0,4 | 0,6 | 0,7 |
| Nuvens | 0,2 | 0,4 | 0,8 | 1,0 |
| Acabamento e HUD | 1,1 | 2,0 | 2,6 | 2,5 |

Na Média 720p, a 0.2.0 faz de 1,5 a 1,8 vez os quadros do original. A placa é o limite em todas as situações; o processador sobra.

**Para esta placa:** Baixa e Média são fluidas em 720p e em 1080p, com a Média 1080p entre 56 e 73 FPS. Alta fica fluida em 720p. Alta em 1080p e Ultra ficam para placa melhor.

**Quanto confiar:** é uma volta por situação. O mesmo executável, na Média 720p, deu 91 FPS parado numa janela em que o computador estava um pouco ocupado, e 106 na que está na tabela. O ganho sobre a prévia se manteve nas duas: 18 a 20% na primeira, 15 a 17% na segunda.

**Sombra e plantas, isoladas:** medidas antes da otimização, tirando uma parte de cada vez. Na Média 720p, a sombra custava 2,8 dos 8,7 ms da cena, e as plantas, 1,4. Na Alta 1080p, perto de 7 e de 6. Outro programa usou o navegador por dois minutos durante essa medida, então valem como ordem de grandeza. As tabelas acima são de outra hora, com a máquina reservada. Não foram isoladas de novo depois.

### O que foi otimizado, com a mesma imagem

O chão agora vai para a placa repartido pelas seis direções das faces, e só as que podem estar viradas para a câmera são desenhadas. A sombra usa uma malha própria, só com as faces que veem o céu.

- Prova de que nada some: 114.917 faces conferidas, com os mesmos bytes, e nenhuma face visível escondida em 432 pontos de vista (`provas/mundo_repartir.gd`).
- Prova de imagem: oito cenas antes e depois, diferença mediana zero; o que muda são pontas de capim em outro instante do vento.
- Ganho sobre a prévia dos raios: de 12 a 17% na Média 720p, de 5 a 15% na Média 1080p e de 2 a 12% na Alta 1080p. O menor ganho é sempre à beira da água.

### Correção de um número anterior

A página dos raios dizia 44 e 48 FPS na Alta em 1920 × 1080. **Não valem:** a medida deixava o Godot baixar a resolução sozinho. Com a resolução travada, aquela versão faz de 29 a 37 FPS, e esta, de 30 a 42. As tabelas em 1280 × 720 não foram afetadas.

## Como foi provado

- **Pela cena principal:** 30 criaturas, quatro chefes lutando, nove robôs, telas, clima, viagem, golpe, trilho, covis, morrer e renascer. Tudo certo.
- **Pelo executável, com teclado e mouse:** 36 de 36, do menu ao mundo salvo e reaberto.
- **Mundo de versão anterior, no executável:** dois mundos da 1.57, um aberto direto e outro exportado pela prévia dos raios e importado aqui. Abrem, andam por terreno novo, salvam e reabrem; as 162 e as 168 trocas de bloco que existiam continuam iguais. Pela cena, outro mundo da 1.57 foi conferido bloco a bloco, com 3.163 blocos construídos.
- **Partida longa automática:** 16 minutos de jogo em oito mundos, com 16 tarefas. Nenhuma queda, nenhum erro de script, nenhum mundo perdeu nada ao salvar e reabrir. Numa sessão de 5 minutos, a memória foi de 374 MB a um pico de 547 e terminou em 508; nas medidas logo após reabrir, ela para de subir. Memória de vídeo e sessão mais longa não foram medidas. Abrir telas prendeu o jogo por 70 a 120 ms com três jogos rodando juntos.
- **Lutas:** contra o Sandworm e o Urso, golpe a golpe, iguais ao original até a derrota.

Num mundo antigo, o que foi construído não muda, mas a pedra em volta ganha as transições novas. É o jogo original que decide assim.

## Checklist da 1.61.0, no executável entregue

| Item | Como foi conferido |
|---|---|
| Degradê dos Picos | Foto pelo executável, e lado a lado com o original (captura 7) |
| Minas e parte subterrânea | Foto pelo executável; mina contra o original na captura 1; gerador igual em 789 pedaços de nove mundos |
| Vulcão: lava, barro e obsidiana | Foto pelo executável; contra o original na captura 1 |
| Cinco blocos novos | Postos com o mouse, salvos com os números 256 a 260, reabertos no mesmo lugar |
| Capim em três alturas | Foto pelo executável; malha igual à do original, byte a byte |
| Copas e vento | Foto pelo executável em dois instantes, com as copas em outra posição; movimento comparado com o original na ficha [ar](paridade-161/ar.md) |
| Trilho e vagonete | Trilho posto, vagonete no lugar dele, trilho solto no chão; os dois recolhidos |
| Texturas e sombreadores | 252 camadas, a mesma lista do original; ficha [ar](paridade-161/ar.md) |

A prova dos blocos e do trilho é `prova-alfa.mjs --blocos=<pasta>`, numa cópia de mundo: 22 de 22, duas vezes seguidas. A mochila é preenchida no arquivo da cópia; o resto é teclado e mouse.

## Aviso do Godot às 10h44

**O que apareceu:** "Can't load the script res://provas/tela_abertura.gd as it doesn't inherit from SceneTree or MainLoop."

**Causa:** uma prova chamada do jeito errado durante os testes, não um defeito do jogo. `tela_abertura.gd` é uma peça que roda dentro da cena; foi aberta como se fosse um programa. Nesse caso o Godot mostra uma janela de aviso do Windows, mesmo sem tela.

**Evidência:** a chamada das 10h43 ficou presa 56 s e terminou às 10:44:27, quando o aviso foi fechado; o registro dela tem só essa mensagem. As provas não vão no executável, e ele não passa por esse caminho.

**Conferido depois:**

- Prova da abertura pelo comando certo (`PROVA=tela_abertura_cena.gd`): 32 de 32.
- Executável final aberto sem nenhum argumento, como num duplo clique, duas vezes: rodando aos 14 s, fechado pelo X com saída 0, nenhuma linha de erro.
- O menu na tela foi confirmado no mesmo arquivo pela prova com teclado e mouse, que começa por ele: 36 de 36.

**Para não repetir:** `godot/ferramentas/vez.mjs` agora recusa, antes de abrir o Godot, prova que não roda sozinha e jogo com janela fora da área de trabalho dos testes. As duas recusas foram testadas.

## O que não foi verificado

- Som ouvido por alguém.
- Mouse preso no jogo e perda de foco.
- Placa dedicada, outro computador, Steam Deck e controle.
- Equilíbrio dos golpes novos com gente jogando, e uma partida de verdade.
- Na janela mínima, 960 × 540, a lista do menu ainda rola.

## Achados no jogo original, para o Marmota

- A pintura `arenito` existe duas vezes na 1.61.0: a da pele do Sandworm e a do bloco novo. Vale a segunda, e o Sandworm ficou com as faixas do bloco. O Godot repete isso, por fidelidade.
- Em 1280 × 720, pelo estilo da página, "Sair do jogo" não cabe no menu do programa de Windows. Nesta edição o logo encolhe e tudo cabe.
- Um dos 36 caminhos até os observatórios (mundo 2024, em -131, -372) não se vence a pé, nos dois jogos.

## Capturas

1. Floresta, vulcão e mina, original e Godot.
2. Blocos, minérios, trilho e vagonete, original e Godot.
3. Raios de sol na 0.2.0.
4. A mesma cena antes e depois da otimização.
5. Menu no tamanho em que a janela abre.
6. As paisagens da 1.61, fotografadas pelo executável entregue.
7. Picos, dunas e geada, original e Godot, com o código final.

A captura 1 foi refeita com o código final. A 2 é da frente de imagem, antes da junção final. O executável saiu do commit `fb5bf83`; os commits seguintes mudam só ferramentas de teste e documentos.
