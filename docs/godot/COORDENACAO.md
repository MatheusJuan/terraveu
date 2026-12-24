# Coordenação do porte (para quem retomar)

Pedido de Hualter, 24/12/2026, 01h53; prazo 7h30 a 8h. Regras no [CONTRATO.md](CONTRATO.md). Base: `hualter/godot-alfa` nesta pasta, POC (`d2bd5be`) + 1.57.0 do Marmota (`150dabf`). **Sem push. POC, pacote 1.56 e branches do Marmota intocados. Não procurar outra atualização.**

| Frente | Sessão | Pasta |
|---|---|---|
| mundo | `local_d025fa4b-c252-48f6-81f3-3e01b887c49c` | `terraveu-godot-mundo` |
| ar | `local_74ef45d3-4830-4816-82ae-c16d5f27dde8` | `terraveu-godot-ar` |
| jogador | `local_c08866f7-5ef0-4d4a-b9f6-02cd7742f828` | `terraveu-godot-jogador` |
| oficios | `local_67ff3555-c6d7-479c-b3a2-be83c32b5e1a` | `terraveu-godot-oficios` |
| vida | `local_13a0e8e4-5096-4ec5-ad00-6ba2aa1a4d73` | `terraveu-godot-vida` |
| veu | `local_0309ebd8-8fad-4fc1-99e5-8802cc90f98b` | `terraveu-godot-veu` |
| magia | `local_1c580028-c754-4e85-8a72-45ee554c08cb` | `terraveu-godot-magia` |
| robos | `local_4a9bbbae-4665-4c8f-a52d-e698a18cc2e9` | `terraveu-godot-robos` |
| tela | `local_cf027668-4685-463d-8812-0b4aa36efd37` | `terraveu-godot-tela` |

## O que é da coordenação
1. `godot/base/laco.gd`: `simular`, `passoQuadro`, `camera` e `quadro`, na ordem de `src/jogo.js`, chamando as classes das frentes. Troca aos poucos o `nucleo/jogo.gd` da POC.
2. Juntar, compilar, abrir, corrigir a emenda entre frentes.
3. `docs/godot/PARIDADE.md`, a partir de `docs/godot/paridade/*.md`, e a comparação de imagem, FPS, P95, P99 e memória contra o Electron.
4. Entrega em `terraveu-previas/godot-alfa/`: executável da última candidata validada, capturas, relatório.

## Roteiro de cada junção (3h30, 4h30, 5h30, 6h30, 7h15)
1. `git merge --no-ff hualter/godot-<frente>` na ordem mundo, ar, jogador, vida, veu, magia, robos, oficios, tela (magia e robos precisam das classes `Chefes` e `Inimigos` da veu). Frente que não compila fica de fora, com aviso.
2. Copiar `godot/gerado/` novo da frente (não está no Git) e a DLL nativa.
3. `node godot/ferramentas/vez.mjs leve provas/compila.gd`: zero erro.
4. Abrir pelo caminho do usuário, na vez de tela. Só vira candidata o que abre, joga, salva e reabre.
5. Avisar as frentes para trazer a base. Memória: se faltar, espaçar os testes; não fechar nada do Hualter.

## Diário
- 01h54 a 02h20: base, contrato, 347 funções mapeadas, nove frentes acionadas em `e57804a`.
- 02h40: laço (`simular`, `passoQuadro`, `viver`) e entrada portados, rodando com as frentes vazias (`provas/base.gd`). Falta a cena `base/alfa.gd`, que junta Tela, Terreno e o laço, e troca o `nucleo/jogo.gd`.
- 02h25: o Dead Coil (sessão `local_c317d6c9-c6fb-4fa7-b8f4-afb9d77d311c`) usa a mesma trava de tela, `%TEMP%/terraveu-navegador.trava`. `jogos/_MEDINDO.txt`: com ele, ninguém roda nada. Criar antes de medir e apagar depois.
- 02h30: magia gravou `1aadccf`, seis feitiços conferidos. Na cena final: `MagiasDesenho.new()` dentro do `mundo` da `Tela`; as cinco luzes saem em `Magias.MG_luzN/P/C`, para o shader do ar.
- 02h45: junção 0 (ar, veu, magia, robos, oficios, jogador): 78 scripts compilam. `base.gd` e `J.R/OP/cursor/foto` prontos. Junta-se com `bash godot/ferramentas/juntar.sh <frentes>`, depois `node godot/jogador/dados.mjs`.
- 02h50: na cena final, `Partes.cam = <Camera3D>`; `Corpo_.camera(dt)` conduz a câmera; menu entra por `Corpo_.cameraLivre`. A tela lê `Corpo_.ceu/dano/luzMao/preto`; campo de visão em `Corpo_.fov`. `Ar.fecha(dt)` depois de `Desenho.fim_do_quadro()`. Ícones: `node godot/corpo/icones.mjs` (abre Edge). A sessão mundo só começou às 2h50: estava presa medindo a POC.
- **Medidas da POC descartadas:** a cena "campina com as seis criaturas", a tabela de uso a 60 quadros e o "1,2 a 1,8 vez". O lado do Electron desenhava duas criaturas em dobro. Valem só campina, água e magma, câmera parada: Godot de 1,2 a 1,7 vez. Falta medir andando. Não citar as outras ao Hualter.
- 02h55: junção com jogador (`3b7aabc`), veu e magia: 94 scripts, zero erro, sete frentes ligadas. Cena principal escrita: `cenas/alfa.tscn` + `base/alfa.gd`, salvando em `%APPDATA%/Terraveu-Godot-Alfa`. Abrir: `node godot/ferramentas/abrir-godot.mjs cenas/alfa.tscn -- --direto --teste --quadros=120`. Só falta `Blocar.gerador(semente, geração, protege)` e `Blocar.por`, da frente mundo, para o primeiro teste.
- 02h55: **a alfa abriu**: 105 scripts, 60 quadros a 33 FPS na Baixa, com terreno PROVISÓRIO (recorte da POC, em `Blocar.Recorte`). Quando a frente mundo entregar `blocar.gd`, ficar com o dela. Frentes sem `liga()` ainda: Vida, Ar, Oficios, Fazenda, Mercado.
- 03h05: juntos mundo (`2448f6c`, ainda no recorte da semente 100; C++ a caminho) e ar completo. **Antes de qualquer push futuro:** `102dc62` (magia) e `df9ecb6` (jogador) saíram com o e-mail pessoal; reescrever a autoria primeiro.
- 03h08: 120 scripts, zero erro, oito frentes juntas. `provas/jogador_alfa.gd` joga pela cena, sem janela: criar, andar, pular, quebrar, recolher, colocar, salvar, reabrir: 16 de 16. Rodar a cada junção. O programa cai DEPOIS de fechar (segfault na saída); a investigar.
- 03h20: juntas as nove com telas e HUD. Emendas achadas pela cena, que as provas de cada frente não viam: criaturas entravam fora do mundo da Tela (`Boneco.raiz`), câmera procurada na janela errada (`Partes.camera()`), pássaros e fogo desenhados duas vezes, frentes desenhando no menu sem jogador.
- 03h35: **mundo nativo em C++ na alfa**, qualquer semente. Som, telas dos ofícios e cenários do menu também.
- 03h40: prova geral `provas/alfa_tudo.gd` (`-- criaturas | chefes | robos | telas | clima`): 30 criaturas, quatro chefes, nove robôs, telas, três forças de chuva e cinco horas, pela cena principal, sem erro de script.
- 03h50: 159 scripts, zero erro. Das 19 funções que faltavam restam duas: `Personagem.telaPessoa` e `Personagem.desenharPrevia`. Queda ao fechar resolvida com `Fecho.soltar()` nas provas de jogador, robôs e telas; ainda cai depois de criaturas e chefes (sessão véu).
- **Exportar:** `vez.mjs leve exporta godot/saida/alfa/Terraveu-Alfa-Godot.exe` (26 s). Foto e medida, sempre pelo executável: junção no meio de um teste estraga a leitura. Situações: `--direto=<semente> --hora= --chuva= --mostra=lobo,golem --tela=mochila --quadros= --foto=`.
- **Medir:** `medir-alfa.mjs <exe> media|baixa <voltas>`, com `jogos/_MEDINDO.txt` criado antes e apagado depois; o original é a cópia do EXE 1.56.0 em `terraveu-poc-godot/godot/saida/exe` (`TERRAVEU_EXE`).
- **Matriz:** `node godot/ferramentas/paridade.mjs` monta `PARIDADE.md` das fichas.
- Quando duas frentes tiram a mesma cópia repetida, a função some das duas (peixes, 3h36). Conferir na compilação.
- 04h35: **primeira candidata validada** (`c0435`, entregue em `terraveu-previas/godot-alfa/executavel`). 171 scripts, zero erro, nenhuma função faltando. Prova geral certa em criaturas, chefes, robôs, telas, clima e viagem, e o programa fecha com 0 em todas. `prova-alfa.mjs`, pelo teclado e mouse da janela: 29 de 29, com salvar, fechar e reabrir.
- Defeitos que só a cena mostrou nesta hora: renascer congelava o jogo (o terreno só avisava "pronto" uma vez); duas teclas no mesmo instante chegavam em dobro e ligavam o jetpack; mochila abre em 230 a 350 ms com a máquina ocupada (com a tela).
- `/tmp/janela.sh <candidata> <media|baixa|nada> <voltas> "<nome da foto> <opções>"...` abre a janela exclusiva (`_MEDINDO.txt`) para prova, fotos e medida.
- 04h47: até aqui a prova geral dizia "certo" para os quatro chefes sem que todos lutassem: o Urso nem acordava (não há toca perto do começo do mundo 100) e o Sandworm e a Fênix ainda estavam chegando. Agora ela leva o jogador à toca e ao sino, e só passa se cada chefe existir, mudar de estado e perder vida. Os quatro passam.
- **E-mail:** o Git desta máquina grava com o pessoal por padrão, e 17 commits desta branch saíram assim. Quem grava fora do `juntar.sh` precisa exportar o `noreply`. Nada foi enviado; a autoria tem de ser reescrita antes de qualquer push, com as frentes paradas.
- 04h57: **segunda candidata validada** (`c0457`): 175 scripts, zero erro; prova geral certa nas seis partes, com os quatro chefes lutando; jogador pela cena 3 de 3; executável 30 de 30. Matriz: 160 iguais, 40 parciais, 2 faltando. Duas falhas no caminho eram das provas: mirar num trevo, que não solta nada, e tentar pôr uma lasca, que não é bloco. Autorizado ao ar: sombra de árvore na Alta e filtros da chuva e do vento, para as 5h30.
- 05h35: **terceira candidata validada** (`c0535`): 180 scripts, zero erro; prova geral certa; executável 31 de 31 em três mundos. Matriz: 177 iguais, 28 parciais, 0 faltando. Medida com a máquina parada (três voltas na Média, duas na Baixa) no `RELATORIO.md`; a das 3h55 foi descartada, com a máquina ocupada. Os mundos de teste foram movidos para `saves-de-prova-24-12`, na cópia privada do aplicativo. Conflito em `som.gd`: ficou a versão da tela, com o vento corrigido em 1,8 dB pela prova do ar.
- 05h41: **quarta candidata validada** (`c0541`), sobre a terceira: sons a 48 kHz (o vento bate com o navegador até 0,1 dB), viagem que abre com os nove pedaços de perto e relevo distante sem pedido em curso, como no original. Prova geral certa; executável 31 de 31 em dois mundos. A medida de desempenho do relatório é da `c0515`; só mudaram som, vídeo, telas e a regra da carga depois dela.
- 06h25: **quinta candidata validada e medida** (`c0600`): importar e exportar mundos, sair, F11, e o menu que fecha sem cair. 181 scripts, zero erro; prova geral certa; executável 36 de 36 em quatro mundos. Medida definitiva no `RELATORIO.md`, com todas as sessões paradas; as das 3h55 e das 5h15 foram descartadas. As nove frentes encerraram.

## Porte da 1.61.0 (pedido de 24/12, 8h37)

Integração em `terraveu-godot-161`, branch `hualter/godot-1.61`: a alfa com os raios de sol (`3835d45`) mais o `src/` do Marmota em `8fc1906`. A alfa e a prévia dos raios não recebem nada daqui.

| Módulo | Branch, na pasta da frente | Sessão |
|---|---|---|
| mundo: gerador, blocos novos, malha, covis | `hualter/godot-161-mundo` | `local_d025fa4b-c252-48f6-81f3-3e01b887c49c` |
| ar: texturas, lava, vento, peça sólida | `hualter/godot-161-ar` | `local_74ef45d3-4830-4816-82ae-c16d5f27dde8` |
| jogador: golpes, ferramentas, trilho, saves | `hualter/godot-161-jogador` | `local_c08866f7-5ef0-4d4a-b9f6-02cd7742f828` |
| oficios: pose dos golpes, itens e ícones de mina | `hualter/godot-161-oficios` | `local_67ff3555-c6d7-479c-b3a2-be83c32b5e1a` |
| veu: areia de fronteira, covis e lutas | `hualter/godot-161-veu` | `local_0309ebd8-8fad-4fc1-99e5-8802cc90f98b` |
| tela: arco de recuperação, textos, som do golpe | `hualter/godot-161-tela` | `local_cf027668-4685-463d-8812-0b4aa36efd37` |

- Juntar: `bash godot/ferramentas/juntar.sh mundo ar jogador oficios veu tela`, nesta pasta. O script já usa o prefixo `161-`.
- Fichas em `docs/godot/paridade-161/`. Candidata em pasta nova de `terraveu-previas`, com pasta de mundos própria.
- Medir só com todas as sessões paradas: às 9h08 abri as seis no meio de uma medida e ela não valeu.
- **Versão (decisão do Hualter, 8h40):** a edição Godot é Alpha 0.2.0, com numeração própria: `project.godot`, `export_presets.cfg`, `godot/CHANGELOG.md` e o menu. `Dados.VERSAO` continua saindo do `CHANGELOG.md` da raiz (1.61.0): é a origem do acervo, vai no campo `jogo` dos saves e na checagem de importação. Mundos desta edição em `%APPDATA%/Terraveu-Godot`; as pastas `Terraveu-Godot-Alfa` e `Terraveu-Godot-Previa` ficam como estão.
- **Visual dos raios aprovado pelo Hualter às 9h11.** Otimização não pode mudar a imagem: `lado-sol.mjs --isola` antes e depois.
- **Prioridade:** fechar a paridade de todas as mecânicas, sem função nova; depois desempenho e estabilidade.
- 10h26: seis frentes juntas em `ec3575e`; 194 scripts, zero erro. Branch da tela: `hualter/godot-161-tela-parciais`.
- **Junção:** "o mais novo vence" trouxe texturas, modelos e cenas do menu antigos três vezes. Agora texturas vêm sempre da ar, som e tela da tela, e a DLL, os modelos, as cenas e as tabelas são refeitos em `juntar.sh`.
- **Medida:** até as 9h30 a bancada deixava a resolução do Godot cair sozinha; os números de 1080p de antes não valem. Agora ela é fixa e conta processador e placa por passe. O original precisa de `TERRAVEU_EXE`.
- **Chão:** `Nativo.repartir()` separa as faces por direção; `Terreno._vira()` mostra só as que podem estar de frente. Quem procurava o nó `sol` do chunk acha `sombra`, `sol0` a `sol5` e `vaz`.
- 10h44: aviso do Godot na tela do Hualter, por prova chamada errada. `vez.mjs` recusa. Causa e evidência em `ALPHA-0.2.0.md`.
- **Alpha 0.2.0:** executável do commit `3331975`, entregue em `terraveu-previas/godot-alpha-0.2.0`.
- **E-mail, contagem de agora:** 21 commits com o pessoal: os 17 da madrugada e quatro da frente véu de hoje (`9ec3070`, `e2ec6a0`, `c02a037`, `cd83678`). Trocar a autoria antes de qualquer envio.
- **Outro computador:** [INSTALAR.md](INSTALAR.md). `pipeline.mjs` vai do clone limpo ao executável; testado num clone com `APPDATA` isolado, 36 de 36.
