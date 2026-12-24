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
