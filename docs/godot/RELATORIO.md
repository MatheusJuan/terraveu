# Terravéu no Godot: relatório da madrugada de 24/12/2026

O jogo inteiro roda nativo no Godot 4.6.3, do menu ao mundo salvo e reaberto. A referência é a 1.57.0 do Marmota (`150dabf`). É uma candidata experimental: nada foi publicado, e a `main`, as branches do Marmota, o pacote 1.56.0 e os mundos do jogo não foram tocados.

## Para abrir

`executavel\Terraveu-Alfa-Godot.exe`, com os três arquivos da pasta juntos. Os mundos ficam em `%APPDATA%\Terraveu-Godot-Alfa`, separados dos do jogo. O Windows pode avisar que o programa não é assinado.

## Paridade

177 itens iguais ao original, 29 parciais, nenhum faltando. "Igual" só com prova contra o jogo original. A lista completa está em [PARIDADE.md](PARIDADE.md).

O que ainda é parcial e pode ser notado:

- **Sons:** saem do próprio jogo, e os filtros foram conferidos por medida. Ninguém ouviu.
- **Halo em volta das luzes e luz no ar:** usam recursos do Godot; o formato difere um pouco.
- **Animação das criaturas:** troca de clipe em 0,16 s, em vez de misturar as poses.
- **Vídeo do modo fotografia:** sai em AVI, não em webm, e para sozinho perto de 2 GB.

## Desempenho

Neste computador (Intel UHD), em 1280 × 720, com a mesma semente, o mesmo lugar, HUD, simulação e criaturas ligados, sem trava de vídeo. O original é o executável 1.56.0; o Godot é a versão entregue. Mediana de três voltas na Média e de duas na Baixa e na Alta, com os programas alternados e a máquina parada.

| Cena, em FPS | Original, Baixa | Godot, Baixa | Original, Média | Godot, Média | Original, Alta | Godot, Alta |
|---|---|---|---|---|---|---|
| Parado | 92 | 166 | 66 | 101 | 34 | 65 |
| Doze criaturas | 67 | 149 | 55 | 93 | 31 | 61 |
| Tempestade | 91 | 164 | 66 | 100 | 33 | 64 |
| Noite | 97 | 171 | 69 | 103 | 34 | 63 |
| Voando, com o mundo carregando | 97 | 198 | 68 | 117 | 33 | 72 |

O Godot faz de 1,5 a 1,7 vez os quadros do original na Média e cerca do dobro na Baixa e na Alta.

| Na Média | Original | Godot |
|---|---|---|
| P99 parado | 29 ms | 11 ms |
| P99 voando | 52 ms | 13 ms |
| Pior quadro voando | 144 ms | 34 ms |
| Memória do programa | 2,5 GB | 1,2 GB |
| Abrir um mundo novo | 1,0 s | 0,8 s |

- Duas medidas anteriores da madrugada foram descartadas: com outras frentes rodando, o original perdia mais que o Godot, e a vantagem parecia maior.
- As criaturas nascem por sorteio, então a quantidade varia um pouco entre as voltas.
- A Ultra abre sem erro e foi fotografada, mas não medida.

## Como foi provado

- **Pela cena principal, sem janela:** jogador, 30 criaturas, quatro chefes lutando, nove robôs, telas, três forças de chuva, cinco horas do dia e viagem.
- **Pelo executável, com teclado e mouse:** menu, criar mundo, andar, olhar, quebrar, recolher, pôr, mochila, diário, mapa, terceira pessoa, pausar, sair, fechar, reabrir e continuar. Inclui sair pelo botão do menu e fechar com o menu ainda carregando. São 36 verificações, certas em quatro mundos sorteados.
- **Partida longa automática:** 27 minutos em 18 partes, com mina, fabricação, lutas, mortes, viagens e reabertura do mundo. Nenhuma queda. Achou um vazamento de memória com a janela minimizada, já corrigido.

## O que não foi verificado

- Som ouvido por alguém.
- A janela do Windows para escolher o arquivo ao importar e exportar mundos. As duas ações foram provadas com o caminho já dado.
- Mouse preso no jogo e perda de foco, que dependem da tela de quem usa.
- Placa de vídeo dedicada, outro computador, Steam Deck e controle.
- Equilíbrio de vida e dano com gente jogando.
- Uma partida de verdade, com alguém no comando.

## Antes de qualquer publicação

- Alguns commits locais saíram com o e-mail pessoal, porque é o padrão do Git desta máquina. A autoria precisa ser reescrita antes de um push.
- Continuam pendentes os direitos da música, da logo e de 39 ícones.
