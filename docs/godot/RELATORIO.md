# Terravéu no Godot: relatório da madrugada de 24/12/2026

O jogo inteiro roda nativo no Godot 4.6.3, do menu ao mundo salvo e reaberto. A referência é a 1.57.0 do Marmota (`150dabf`). É uma candidata experimental: nada foi publicado, e a `main`, as branches do Marmota, o pacote 1.56.0 e os mundos do jogo não foram tocados.

## Para abrir

`executavel\Terraveu-Alfa-Godot.exe`, com os três arquivos da pasta juntos. Os mundos ficam em `%APPDATA%\Terraveu-Godot-Alfa`, separados dos do jogo. O Windows pode avisar que o programa não é assinado.

## Paridade

177 itens iguais ao original, 28 parciais, nenhum faltando. "Igual" só com prova contra o jogo original. A lista completa está em [PARIDADE.md](PARIDADE.md).

O que ainda é parcial e pode ser notado:

- **Sons:** saem do próprio jogo, e os filtros foram conferidos por medida. Ninguém ouviu.
- **Halo em volta das luzes e luz no ar:** usam recursos do Godot; o formato difere um pouco.
- **Animação das criaturas:** troca de clipe em 0,16 s, em vez de misturar as poses.
- **Vídeo do modo fotografia:** sai em AVI, não em webm, e para sozinho perto de 2 GB.

## Desempenho

Neste computador (Intel UHD), em 1280 × 720, com a mesma semente, o mesmo lugar, HUD, simulação e criaturas ligados, sem trava de vídeo. O original é o executável 1.56.0. Cada número é a mediana de três voltas na Média e de duas na Baixa, com os programas alternados.

| Cena | Original, Média | Godot, Média | Original, Baixa | Godot, Baixa |
|---|---|---|---|---|
| Parado | 48 FPS | 93 FPS | 78 FPS | 158 FPS |
| Doze criaturas | 39 FPS | 86 FPS | 35 FPS | 140 FPS |
| Tempestade | 49 FPS | 92 FPS | 62 FPS | 153 FPS |
| Noite | 57 FPS | 94 FPS | 83 FPS | 160 FPS |
| Voando, com o mundo carregando | 45 FPS | 106 FPS | 59 FPS | 186 FPS |

| Na Média | Original | Godot |
|---|---|---|
| P99 parado | 44 ms | 12 ms |
| P99 voando | 131 ms | 14 ms |
| Pior quadro voando | 500 ms | 49 ms |
| Memória do programa | 2,5 GB | 1,2 GB |
| Abrir um mundo novo | 1,0 s | 0,9 s |

- A primeira medida da madrugada, de uma volta só, dava uma vantagem maior. Ela foi descartada: a máquina ainda estava ocupada.
- As criaturas nascem por sorteio, então a quantidade varia um pouco entre as voltas.
- Alta e Ultra abrem sem erro e foram fotografadas, mas não medidas.
- A medida é de uma versão de 25 minutos antes da entregue. Depois dela só mudaram sons, vídeo, telas e a regra que abre o mundo depois de uma viagem.

## Como foi provado

- **Pela cena principal, sem janela:** jogador, 30 criaturas, quatro chefes lutando, nove robôs, telas, três forças de chuva, cinco horas do dia e viagem.
- **Pelo executável, com teclado e mouse:** menu, criar mundo, andar, olhar, quebrar, recolher, pôr, mochila, diário, mapa, terceira pessoa, pausar, sair, fechar, reabrir e continuar. São 31 verificações, certas em cinco mundos sorteados, contando a versão anterior.
- **Partida longa automática:** 27 minutos em 18 partes, com mina, fabricação, lutas, mortes, viagens e reabertura do mundo. Nenhuma queda. Achou um vazamento de memória com a janela minimizada, já corrigido.

## O que não foi verificado

- Som ouvido por alguém.
- Mouse preso no jogo e perda de foco, que dependem da tela de quem usa.
- Placa de vídeo dedicada, outro computador, Steam Deck e controle.
- Equilíbrio de vida e dano com gente jogando.
- Uma partida de verdade, com alguém no comando.

## Antes de qualquer publicação

- Alguns commits locais saíram com o e-mail pessoal, porque é o padrão do Git desta máquina. A autoria precisa ser reescrita antes de um push.
- Continuam pendentes os direitos da música, da logo e de 39 ícones.
