# Paridade: ofícios

Original: `src/vida.js`, `src/fazenda.js`, `src/mercado.js`, `src/gente.js`, `src/armaduras.js`, `src/maos.js`, `src/itens3d.js` e `src/personagem.js`, na 1.57.0. Porte: `godot/oficios/` e `godot/corpo/`.

## Como refazer a prova

| Passo | Comando |
|---|---|
| Tabelas, fora do Git | `node godot/oficios/dados.mjs` |
| Malhas e ícones, fora do Git | `node godot/corpo/partes.mjs` e `node godot/corpo/icones.mjs` |
| Gabarito das contas | `node godot/oficios/gabarito.mjs` |
| Contas no Godot | `node godot/ferramentas/vez.mjs leve provas/oficios_contas.gd`, com `-- pesca` para só algumas cenas |
| Gabarito do corpo | `node godot/corpo/gabarito.mjs` |
| Corpo no Godot | `node godot/ferramentas/vez.mjs leve provas/oficios_corpo.gd` |
| Pela cena principal, com teclado e mouse | `node godot/ferramentas/vez.mjs leve provas/oficios_cena.gd` |
| A mesma, com imagens | `node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs '' oficios_cena"` |
| Fotos do corpo | `node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs"` |
| Fotos das telas | `node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs '' oficios_telas"` |

As contas seguem o mesmo roteiro nos dois lados, com o mesmo sorteio: 46 cenas, 1.300 passos, 167.911 comparações, nenhuma diferença. O corpo: 647 casos, nenhuma diferença.

A prova usa as funções verdadeiras das outras frentes (`Blocar.por`, `Vida.criarMob`, `VidaPeixes`, `Tela_`), com a página da frente tela montada. O HTML é comparado como árvore com o do original, e os botões são clicados pelo caminho do mouse. As opções vão para `user://prova-oficios`.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Clima: chuva, força, tempo por bioma, fogueira que apaga e reacende | igual | 3 cenas |
| Cercas e tochas que seguem os vizinhos | igual | 1 cena |
| Viagem entre fogueiras e ida ao bioma | igual | As contas, contra o original (1 cena). No jogo, o terreno recarrega em volta do destino: `provas/alfa_tudo.gd -- viagem` e a ida ao mercador em `provas/oficios_cena.gd` |
| Pesca: lançar, fisgar, briga, qualidade do peixe | igual | 12 cenas, quadro a quadro |
| Peixes: onde nascem, cardume, nado, susto | igual | 3 sorteios e a escolha da espécie, com o código da frente vida (`VidaPeixes`). O peixe-lume é provado por ela |
| Barco: lançar, remar, bater na margem, desembarcar, recolher | igual | 2 cenas |
| Criação: tosa, comida, par, filhote, crescimento, rebanho guardado | igual | 3 cenas, com bolim, galhudo, pipoco, raposa, tatu e cabra |
| Missões e missões de plantação, com as telas do diário | igual | 2 cenas, HTML incluído |
| Fazenda: água, regador, adubo, qualidade, cinco culturas, dormir, colher e replantar | igual | 12 cenas |
| Macieira e árvore do Véu que brotam | igual | 1 cena |
| Mercadores: conversa, dicas, confiança, preço, estoque do dia, favorito, noite | igual | 3 cenas, com o HTML da tela a cada passo e cliques em pergunta, dica e troca |
| Construtor: catálogo, busca, barra, relógio, ir ao bioma | igual | 1 cena, as 10 abas, 4 buscas e o HTML das três vistas |
| Construtor: cliques, arrasto, faixas e clima | parcial | Cliques de verdade na página. Os valores esperados foram lidos do código do original, não gerados por ele. Pela cena: tecla E, vagas 1 a 9, busca escrita no teclado, troca de aba, itens visíveis na lista e X |
| Aparência, cortes, armaduras, poses, mãos, itens na mão, mercadores | igual | 647 casos, matriz por matriz |
| Tela Personagem: traje, pele, corte, cores, salvar, restaurar, voltar sem salvar | igual | Cliques na página montada; a escolha gravada volta ao reabrir |
| Prévia da tela Personagem | igual | 3 aparências, 15 quadros: matriz, luz, giro e campo de visão |
| Personagem: cor livre, arrastar e setas para girar, movimento reduzido | parcial | Pela cena, com mouse e teclado: o seletor abre e a cor muda, 50 pixels giram 0,6 radiano, cada seta gira 15 graus. A cor livre abre o seletor do Godot, não o do sistema. O Godot não informa a preferência por movimento reduzido: a prévia sempre gira |
| Aparência salva no menu e vista no mundo | igual | Pela cena: escolher, salvar, entrar no mundo e ver o corpo com a tecla V |
| Desenho do barco e da linha | igual | Matriz por matriz em 3 instantes |
| Barra do chefe | igual | Nome e vida da cabeça, com 14 pedaços do Sandworm antes dela |
| Teclas 1 a 9 na conversa com o mercador | igual | Pela cena, no teclado e no numérico, até negociar e se despedir |
| Letreiros sobre o mundo, medidor da pesca, fala escrita aos poucos | parcial | Vistos em foto (`provas/oficios_telas.gd`), sem comparação com o original |
| Placa | igual | HTML contra o original. Pela cena: pôr, escrever "jardim e mina" no teclado sem abrir outra tela, gravar com Enter, ler sobre a placa, salvar e reabrir o mundo |

## Diferenças de propósito

- **`tempoEm`:** devolve `""` onde o original devolve `null`.
- **`desenharVida`:** só barcos, mercadores, linha e letreiros. Peixes e aves são da frente vida; chuva, da frente ar; o desenhar das frentes, do laço.
