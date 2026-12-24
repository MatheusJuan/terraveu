# Porte do Terravéu para o Godot: contrato entre as frentes

Pedido de Hualter, 24/12/2026, 01h53, com prazo até **8h**: a alfa atual rodando nativa no Godot, com a mesma aparência e as mesmas mecânicas. Referência: **1.57.0 (`150dabf`)**, já dentro desta base, em `src/`. `src/` não muda.

## Regra de ouro
**Porte fiel, função por função, com o mesmo nome.** Leia a função em `src/`, escreva a mesma conta em GDScript, prove contra o original no Node. Não redesenhe, não simplifique número, não invente. O que não couber fica registrado como falta.

## Quem é dono de quê
Cada frente escreve só na própria pasta. Precisa de algo de outra? Chame pela classe em [FUNCOES.md](FUNCOES.md): ela já existe, vazia, e avisa `FALTA` até o dono preencher.

| Frente | Branch e pasta | Escreve em | Porta |
|---|---|---|---|
| mundo | `hualter/godot-mundo` | `godot/mundo/`, `godot/nativo/`, `nucleo/{mundo,terreno,malhador,regiao,blocos}.gd` | `src/nucleo.js` e `*.nucleo.js` em C++, `Blocar`, relevo distante, água e lava que escorrem |
| ar | `hualter/godot-ar` | `godot/ar/`, `godot/shaders/`, `nucleo/{ceu,tela,malhas,texturas}.gd` | `Ar`, `Desenho`, céu, sombra, água, luz volumétrica, raios, `40-clima`, partículas |
| jogador | `hualter/godot-jogador` | `godot/jogador/`, `nucleo/{fisica,jogador,guardado}.gd` | `Jogador_`, `Construir`, `Receitas`, `Salvar` e importação |
| oficios | `hualter/godot-oficios` | `godot/oficios/`, `godot/corpo/` | `Oficios`, `Fazenda`, `Mercado`, `Corpo_`, `Personagem`: aparência, mãos, itens 3D, armaduras |
| vida | `hualter/godot-vida` | `godot/vida/` | `Vida`, `MOB`, nascimento, `Boneco`, as criaturas de `jogo.js`, `10-fauna`, `50-biomas`, peixes e aves |
| veu | `hualter/godot-veu` | `godot/veu/` | `70-inimigos` (`Inimigos`), `20-chefes` (`Chefes`) |
| magia | `hualter/godot-magia` | `godot/magia/` | `45-magias` (`Magias`), `80-guardiao` (`Guardiao`), `60-fenix` (`Fenix`) |
| robos | `hualter/godot-robos` | `godot/robos/` | `30-robos` (`Robos`), `35-oficina` (`Oficina`) |
| tela | `hualter/godot-tela` | `godot/tela/`, `godot/som/`, `nucleo/hud.gd` | `Tela_`, menu, carregamento, HUD, telas, opções, mapa, diário, foto, `Som` |
| base (coordenação) | `hualter/godot-alfa` | `godot/base/`, `nucleo/jogo.gd`, `project.godot`, `cenas/` | laço, estado, integração, matriz |

Funções com prefixo de frente (`FA_`, `CH_`, `RO_`, `OF_`, `MG_`, `BI_`, `FX_`, `IN_`, `GU_`) ficam na classe da frente e mantêm o nome: `Robos.RO_criar`, `Vida.FA_mover`, `Chefes.CH_acorda`.

## Como o estado funciona
- `J` (`godot/base/estado.gd`) tem os mesmos campos do `J` do jogo, em `static var`. `J.j` é o jogador, um Dictionary com os mesmos nomes. `J.m` é o `Mundo`; `J.g`, o gerador.
- Criatura, item no chão, tiro e baú são Dictionary com os campos do original: `m.p`, `m.v`, `m.vida`, `m.t`, `m.d`. **`p` e `v` são `Vector3`**, e `m.p[0]` funciona, também para escrever.
- Map e Set viram Dictionary com a mesma chave: `J.cont["12,40,-3"]`. `J.ed[chave][posição] = número do bloco`, com `chave = (cx + 32768) * 65536 + (cz + 32768)` e `posição = x | z << 4 | y << 8`.
- Mundo: `J.m.pegar(x, y, z)`, `J.m.luz(x, y, z, k)`, `J.m.chunk(cx, cz)`. Trocar bloco no jogo é sempre `Blocar.por(x, y, z, id, sinc)`; `sinc` redesenha já.
- Mover: `Fisica.eixo(J.m, corpo, eixo, passo)` e `Fisica.degrau(J.m, corpo, eixo, antes, passo)`. `corpo` é o próprio Dictionary do jogador ou da criatura, com `p`, `v`, `l`, `h` e `chao`.
- O que no original mora fora do `J`: `J.R` (`noite`, `dia`, `dano`, `expAlvo`, `ms`), `J.OP` (opções), `J.cursor` (item preso ao mouse) e `J.foto`.
- Gerador: `J.g.coluna(x, z)` devolve `{ h, bio, serra, ... }`; `cavernasPerto`, `minasPerto`, `estruturasPerto`, `sumidouro` e os lugares das frentes têm o nome do original.
- Tabelas: `Dados.ler("MOB")`, `Dados.ler("itens")`. Falta alguma? `node godot/ferramentas/dados.mjs NOME`. **Número nunca é redigitado.**
- Encaixe: `Frentes.nova({ nome, tick, desenhar, usar, tela, aoMudar, guardar, abrir })`, chamado na função `static func liga()` da classe da frente. O laço chama `liga()` de todas ao abrir.
- Desenho a cada quadro: `Mat.monta(...)`, `Desenho.peca(...)`, `Desenho.parte(...)`.

## Modelos
`node godot/ferramentas/modelos.mjs <nome>` exporta GLB e manifesto. Cada frente tem o seu `godot/ferramentas/fichas-<frente>.mjs`, no formato de `fichas.mjs`. Um clipe por estado, assado da pose do jogo; rosto, olhar e mistura em junta viva só quando o clipe não resolve. `Boneco` (frente vida) toca clipe e lê luz. **Modelo aprovado não se redesenha.** Nome de criatura igual ao de `MOB`.

## Armadilhas do JavaScript para o GDScript
- `a || b` devolve valor no JS e `bool` aqui: use `a if a else b`. Lista vazia é verdadeira no JS e falsa aqui.
- Lambda captura variável local **por valor**: para contar dentro dela, use um Array ou Dictionary.
- `5 / 2` com inteiros dá 2. `|0`, `>>` e `Math.imul` precisam de máscara de 32 bits. `%` com negativo: `fmod` e `%` seguem o JS; `posmod`, não.
- `Vector3` tem 32 bits. Conta que decide relevo ou sorteio usa `float` solto.
- Dictionary sem a chave dá erro com ponto: `m.get("golpe")`.
- **Dois Dictionary são comparados pelo conteúdo.** `==`, `find`, `has` e `erase` podem pegar a criatura errada e, com referência em círculo (pedaço → dono), nem terminar. Use `is_same(a, b)`, ou `Lista.tem`, `Lista.acha` e `Lista.tira`, em `godot/base/lista.gd`.
- Dictionary como chave de outro Dictionary tem o mesmo problema de comparação.
- O leitor de JSON do Godot arredonda o último bit de número quebrado. Para semente de sorteio, refaça a conta em vez de ler do arquivo.

## Provas
- Conta: gabarito do Node (`laboratorio/fenix/nodo.mjs`, `T.avalia("nome")`) em `godot/gerado/provas/<frente>/`, comparado por `godot/provas/<frente>*.gd`.
- **Sem janela:** `node godot/ferramentas/vez.mjs leve provas/x.gd`. Até dois juntos no computador, cada um com até um minuto.
- **Com imagem:** `node godot/ferramentas/vez.mjs tela "<comando>"`. Um só no computador inteiro; solte logo. Nada aparece na tela do Hualter: use `ferramentas/mesa.ps1`.
- `provas/compila.gd` tem de dar zero erro antes de todo commit.

## Limites
- **Sem push.** Autor e committer `Hualter Nascimento <37345225+Hualter@users.noreply.github.com>`; confira com `git log --format='%ae %ce'`.
- Nada de baixar ou instalar. Compilador: o Visual Studio Build Tools 2022, já instalado.
- Som: só o que já existe no jogo, gravado do próprio jogo em arquivo. Nada novo.
- Não toque em `main`, nas branches do Marmota, na `hualter/pacote-terraveu-2026-12-23`, na `terraveu-poc-godot`, em mundos reais nem no Deadcoil. Importar mundo é sempre sobre cópia.
- Saída gerada não entra no commit. Precisou de arquivo gerado novo? O comando que o refaz entra.

## Ritmo
Commits pequenos, que compilam. A coordenação junta tudo na `hualter/godot-alfa` a cada hora cheia, a partir das 3h30; traga as novidades com `git merge hualter/godot-alfa`. **Primeiro o que se joga, depois o que enfeita.** Última junção às **7h15**.
A cada junção, atualize a sua parte em `docs/godot/paridade/<frente>.md`: item, estado (`igual`, `parcial`, `falta`), como foi provado. Sem prova, não é `igual`.
