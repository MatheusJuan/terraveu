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
| Fotos | `node godot/ferramentas/vez.mjs tela "node godot/corpo/foto.mjs"` |

As contas seguem o mesmo roteiro nos dois lados, com o mesmo sorteio: 44 cenas, 1.232 passos, 134.855 comparações, nenhuma diferença. O corpo: 647 casos, nenhuma diferença.

**Dublês:** `Vida.criarMob`, `Tela_.recado`, `abrirTela` e `fecharTela` têm uma versão de ensaio dentro da prova enquanto a frente dona não entrega. Quando ela entrega, a prova usa a verdadeira. O item com * depende disso e precisa ser repetido. `Blocar.por` já foi conferido com o verdadeiro, da `hualter/godot-mundo` em `e260a04`: as 44 cenas seguem iguais.

## Itens

| Item | Estado | Como foi provado |
|---|---|---|
| Clima: chuva, força, tempo por bioma, fogueira que apaga e reacende | igual | 3 cenas |
| Cercas e tochas que seguem os vizinhos | igual | 1 cena |
| Viagem entre fogueiras, chegada em chão livre | igual | 1 cena. A troca de lugar com o mundo de verdade carregando, não |
| Pesca: lançar, fisgar, briga, qualidade do peixe | igual | 12 cenas, quadro a quadro |
| Peixes: onde nascem, cardume, nado, susto | igual | 3 sorteios e a escolha da espécie. O peixe-lume depende de `Vida.BI_ondeLume` |
| Barco: lançar, remar, bater na margem, desembarcar, recolher | igual | 2 cenas |
| Criação: tosa, comida, par, filhote, crescimento, rebanho guardado | igual * | 2 cenas |
| Missões e missões de plantação | igual | 2 cenas |
| Fazenda: água, regador, adubo, qualidade, cinco culturas, dormir, colher e replantar | igual | 12 cenas |
| Macieira e árvore do Véu que brotam | igual | 1 cena |
| Mercadores: conversa, dicas, confiança, preço, estoque do dia, favorito, noite | igual | 3 cenas |
| Construtor: catálogo, busca, barra, relógio, ir ao bioma | igual | 1 cena, as 10 abas e 4 buscas |
| Construtor: cliques e faixas (`clicarCri`, `mudarCri`, `soltarCri`) | parcial | Escrito, sem prova: no original são ouvintes de clique |
| Aparência, cortes, armaduras, poses, mãos, itens na mão, mercadores | igual | 647 casos, matriz por matriz |
| Desenho do barco, da linha e o voo das aves | igual | Matriz por matriz em 3 instantes. A malha da ave é da frente vida |
| Letreiros sobre o mundo | parcial | Escrito, sem prova: projeta pela câmera do Godot |
| Chuva e peixes na tela | falta | Chamados em `desenharVida`: `Ar.desenharChuva` e `Vida.desenharPeixes` |

## Para a frente tela

O que no original escreve HTML devolve aqui os dados prontos. Dicionário vazio quer dizer "não mostrar".

| Tela | Chame | Cliques |
|---|---|---|
| Mercador (`J.tela.t == "troca"`) | `Mercado.telaTroca(k)`; também fica em `J.tela.quadro` | `perguntar(k, n)`, `dica(k)`, `trocar(k, i)`, `aba(k, "trocas" ou "conversa")`, `outros(k)`, `favoritar(k)`. Letras já escritas: `digitar(fala, ms)` |
| Placa | `Oficios.telaPlaca(k)` | `gravarPlaca(k, texto)` |
| Diário | `Oficios.telaMissoes()`, `Fazenda.telaPlantio()` | |
| Mapa | `Oficios.botaoViagem(p, custo)`, `dicaViagem()`, `Mercado.meusPostos()`, `botaoFavorito(k)` | dois cliques, depois `viajar(p, custo)` |
| Construtor | `Oficios.telaConstrutor()`, `corpoConstrutor()`, `vagasCatalogo()` | `clicarCri(acao, v, shift)`, `mudarCri(k, v)`, `soltarCri(s, de, para)`; a busca escreve em `Oficios.catBusca` |
| Briga da pesca | `Oficios.pescaria()` a cada quadro | |
| Barra do chefe | `Oficios.chefe()` | |
| Placas e nomes sobre o mundo | `Oficios.letreiros()`: `[texto, x%, y%]` | |
| Texto da mira | `Fazenda.textoAlvo()` | |
| "Viajando" | mostrar a carga com esse texto enquanto `J.chegada` existe e `J.pronto` é falso | |
| Ícone de item | `Corpo_.icone(k)` | |

## Diferenças de propósito

- **`tempoEm`:** devolve `""` onde o original devolve `null`.
- **Desenhar das frentes:** o laço chama; `desenharVida` não repete.
