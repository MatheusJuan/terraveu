# Testes e limites

O que cada script do laboratório confere, o que ele não confere e o que ainda pode incomodar. As medidas de desempenho estão no [LEIA-ME.md](LEIA-ME.md).

Os testes abrem um Chrome sem janela, com perfil próprio e temporário. Não tocam no seu navegador nem nos seus mundos.

## Scripts

| Comando | O que prova | O que não prova |
|---|---|---|
| `node laboratorio/montar-lab.cjs` | a galeria e o jogo de teste montam, sem erro de sintaxe | que ficaram bonitos |
| `node laboratorio/trava.mjs` | Espreita e Guardião seguem iguais aos aprovados, em 165 comparações de malha, cor e pose | nada sobre as outras famílias |
| `node laboratorio/cobertura.mjs` | toda criatura e todo item está esculpido ou mantido por um motivo; gera o `COBERTURA.md` | a qualidade de cada um |
| `node laboratorio/fichas.mjs` | triângulos, malhas e tamanho de cada modelo | custo por quadro |
| `node laboratorio/qa.mjs modelos` | pés no chão, deslize e números inválidos nas sete criaturas e no player | mercadores, peixes, aves e itens |
| `node laboratorio/intersecoes.mjs` | nenhuma parte entra em outra que não deveria, em ciclos inteiros de cada pose: Lascado, Cascudo, Bolim, Galhudo, Pipoco, player com cada armadura e com cada cabelo | peixes, aves e mercadores; e o que o olho acha feio |
| `node laboratorio/aparencia.mjs <jogo.html>` | o contrato da aparência aceita qualquer dado, não acumula malhas e a armadura não muda as cores | a tela do menu, que tem o próprio teste (`teste-personagem.mjs`) |
| `node laboratorio/revisao.mjs <jogo.html> <antes ou depois> <folha>` | tira as folhas da revisão no jogo real: todos os itens nas duas vistas, golpes, armaduras, cabelos, poses e animais | |
| `node laboratorio/qa.mjs jogo <jogo.html>` | custo da cena extrema, clarão de dano, troca de qualidade, tosado, filhote, ovo e salvamento sem dados novos | desempenho em outra placa de vídeo |
| `node laboratorio/qa.mjs regressao <jogo.html>` | o roteiro do próprio jogo, com 285 verificações na 1.43.0 | aparência |
| `node laboratorio/qa.mjs abertura <original.html> <teste.html>` | tempo até o menu, nas duas versões | tempo de carregar um mundo |
| `node laboratorio/no-jogo.mjs <jogo.html> <antes ou depois> <lote>` | tira as fotos no jogo, com o mesmo mundo, câmera e hora | |
| `node laboratorio/vistas.mjs <grupo/modelo:estado:luz>` | tira as pranchas da galeria, original em cima | |
| `node laboratorio/prateleira.mjs <saida.jpg> <colunas> <itens>` | tira a folha de itens lado a lado | |

As imagens comparativas são juntadas por `lado-a-lado.py`, `empilha.py` e `folha.py`.

## Pés

O deslize é quanto a sola escorrega de um quadro para o outro enquanto deveria estar parada. O teste reprova mediana acima de 6 mm ou sola a 3 cm ou mais abaixo do chão. Um bloco vale 1 metro.

| Movimento | Deslize mediano | 80% dos quadros até | Sola mais baixa |
|---|---|---|---|
| Espreita, trote | 2,7 mm | 3,6 mm | no chão |
| Espreita, galope | 0 | 0 | no chão |
| Guardião, andando | 4,1 mm | 5,3 mm | 1,5 cm abaixo |
| Guardião, perseguindo | 5,4 mm | 6,9 mm | 1,5 cm abaixo |
| Bolim, andando | 0,1 mm | 0,2 mm | 1,4 cm abaixo |
| Bolim, fugindo | 0,4 mm | **13,7 mm** | 1,6 cm abaixo |
| Galhudo, andando | 1,2 mm | 1,7 mm | 0,4 cm abaixo |
| Galhudo, fugindo | 2,8 mm | 4,5 mm | 0,3 cm abaixo |
| Pipoco, pulando | **53 mm** | 62 mm | 1,2 cm abaixo |
| Cascudo, andando | 0,8 mm | 1,0 mm | 0,8 cm abaixo |
| Cascudo, investida | 0,8 mm | 1,1 mm | 0,8 cm abaixo |
| Player, andando | 0,2 mm | 1,4 mm | no chão |
| Player, correndo | 0 | 1,1 mm | no chão |
| Player, de costas | 0 | 0,6 mm | no chão |
| Player, agachado | 0 | 5,3 mm | no chão |

- O Lascado flutua, então não entra na conta dos pés.
- **O Pipoco fica fora da reprovação.** Ele não tem ciclo de passo: anda pulando, e os pés vão junto com o corpo quando tocam o chão. No jogo ele pula de novo assim que pousa.
- **O Bolim fugindo** passa na mediana, mas parte dos quadros desliza mais de 1 cm.
- O lote 1 informa até 2,5 mm para o Guardião. O número mudou porque a medida mudou: agora segue o ponto mais baixo da sola. O modelo é o mesmo.

## Partes que entram uma na outra

O teste conta pontos de uma parte que caem dentro de outra e mede a profundidade. Reprova acima de 1 cm na maioria dos pares.

| | Antes | Depois |
|---|---|---|
| Bolim, cabeça nas pernas | até 5,6 cm | nenhuma |
| Galhudo, pescoço nos ombros | até 4,7 cm | nenhuma |
| Pipoco | nenhuma | nenhuma |
| Lascado e Cascudo | modelo novo | nenhuma |
| Player com armadura, 5 conjuntos em 12 poses | não aparecia no corpo | nenhuma |
| Player com cada corte de cabelo | não era medido | nenhuma |

Três contatos são aceitos de propósito, porque são da pose: lã com pata, até 3 cm; coxa com a barriga ao sentar ou agachar, até 3,5 cm; e panturrilha com coxa no joelho dobrado, até 4,6 cm, por dentro.

## Limites conhecidos

**Movimento**
- Os pés assumem chão plano. Em degrau podem flutuar ou entrar no bloco.
- O primeiro tiro do Lascado também sai sem aviso; os seguintes são anunciados. A investida do Cascudo é sempre anunciada, também quando ele vem de longe.
- O primeiro ataque da Espreita e o primeiro soco do Guardião saem sem aviso, porque a IA não avisa e não foi alterada.
- Falta preparar a multiferramenta para multiplayer: em outro jogador, ela mostraria módulo, cor e giro do jogador local.
- O nado do player tem pose, mas não tem estado na galeria nem foto.

**Aparência**
- O jogo não tem peça de perna. Coxotes e caneleiras fazem parte do peitoral e das botas.
- Os ícones do inventário não mudaram. Os que não têm figura pintada podem diferir um pouco do modelo. Os ovos do Construtor usam o retrato do diário, então os das criaturas refeitas mudaram.

**Desempenho**
- Peixes, corpos de outras pessoas e o clarão de dano não são preparados no menu e ainda podem engasgar na primeira aparição.
- A `trava.mjs` depende da galeria congelada do lote 1, que fica fora do repositório.
- Medido só na Intel UHD, com a máquina em uso. Falta medir na RTX 3050 e no EXE.
- A cena extrema soma de 3,3 a 6,2 ms por quadro, conforme a carga da máquina; no original, quase nada.
- Acima do teto de cada modelo, o excesso não é desenhado. Os números estão em [METODO.md](METODO.md).

**Processo**
- Só Espreita e Guardião têm o JSON de especificação que a skill pede, em `specs/`. Nos outros grupos, [FAMILIAS.md](FAMILIAS.md) cumpre esse papel.
- O teste "fogueira para a cama gasta 2" falha de vez em quando, também no jogo original.
