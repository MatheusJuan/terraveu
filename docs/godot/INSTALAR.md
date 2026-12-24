# Instalar e continuar a edição Godot em outro computador

Guia para um Windows limpo, do zero ao executável. Foi testado em 24/12/2026 num clone novo da branch `hualter/godot-1.61`, com `APPDATA` isolado: um comando gerou tudo, passou nas provas e exportou o jogo em cerca de quatro minutos.

## A ideia

**O jogo em Three.js é a fonte; o Godot é a engine nativa.** Modelo, material, pivô, animação, textura, som, tela e número de regra nascem em `src/`. As ferramentas de `godot/ferramentas` abrem esse jogo e copiam o que ele tem para `godot/gerado/`. Nada é redesenhado no Godot, e `src/` não muda por causa dele.

O que é escrito à mão no Godot: as regras em GDScript (`godot/<frente>/`), os sombreadores (`godot/shaders/`) e o gerador de mundo em C++ (`godot/nativo/`).

## 1. Instalar

| Programa | Para quê | Versão testada |
|---|---|---|
| [Godot Standard](https://godotengine.org/download/archive/4.6.3-stable/), não o .NET | A engine | 4.6.3, com o `_console.exe` que vem junto |
| Export templates da mesma versão | Gerar o `.exe` | 4.6.3.stable |
| Visual Studio Build Tools 2022, carga "Desenvolvimento para desktop com C++" | Compilar o gerador de mundo | MSVC 14.44, SDK do Windows 10.0.26100 |
| Node.js, que traz o npm | Todas as ferramentas | 24.14 |
| Git for Windows, com o Git Bash | Clonar | 2.55 |
| Microsoft Edge | Copiar texturas, ícones, telas e sons do jogo | O do Windows |
| Python com Pillow e NumPy | Opcional: só para comparar fotos lado a lado | 3.12 |

- **Templates:** no Godot, Editor → Manage Export Templates → Download. Ficam em `%APPDATA%\Godot\export_templates\4.6.3.stable`. São 1,9 GB; para o Windows bastam `version.txt` e `windows_release_x86_64.exe`.
- **npm:** a edição Godot não usa pacote nenhum. Só o programa antigo, em Electron, pede `npm ci`, dentro de `desktop/`.
- **Espaço:** perto de 300 MB para o projeto pronto, além dos programas.
- **Memória:** as ferramentas esperam haver de 1,2 a 1,6 GB livres antes de abrir cada teste. Com menos que isso, ficam paradas na fila, sem erro.

## 2. Dizer onde estão os programas

No PowerShell, uma vez, com os caminhos do seu computador. Depois, abra outro terminal.

```powershell
[Environment]::SetEnvironmentVariable('GODOT', 'C:\Ferramentas\Godot\Godot_v4.6.3-stable_win64_console.exe', 'User')
```

As outras duas só são necessárias se o programa não estiver no lugar padrão:

| Variável | Valor padrão |
|---|---|
| `GODOT` | Nenhum que sirva fora do computador do Hualter: **defina sempre** |
| `VCVARS` | `C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat` |
| `EDGE` | `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` |

Se faltar o Godot ou o compilador, a ferramenta para e diz qual variável definir.

## 3. Montar

Na pasta do projeto:

```powershell
node godot/ferramentas/pipeline.mjs
```

O executável sai em `godot/saida/edicao/`: três arquivos que precisam ficar juntos. Se uma etapa falhar, corrija e repita dela em diante, por exemplo `node godot/ferramentas/pipeline.mjs som nativo importar conferir exportar`.

| Etapa | O que refaz | Tempo no teste |
|---|---|---|
| `texturas` | As 252 texturas, com relevo e altura | 34 s, com `tabelas` e o começo de `pecas` |
| `tabelas` | Blocos, itens, criaturas, receitas, textos e números de regra | |
| `pecas` | Geometria das peças soltas, corpo do viajante, ícones, geada da tela | |
| `modelos` | GLB e manifesto de cada criatura | 6 s |
| `telas` | Página, estilo, imagens e cenários do menu | 33 s |
| `som` | 265 sons e trilhas, gravados do próprio jogo sem tocar nada | 42 s |
| `nativo` | `nucleo.dll`, a partir de `godot/nativo/*.cpp` | 6 s |
| `importar` | A importação do Godot, com as opções certas para os modelos | 13 s |
| `conferir` | Compilação, modelos, criaturas, chefes, robôs, telas, clima, viagem e jogador | 1min50 |
| `exportar` | O executável | 7 s |

**A ordem importa:** modelos, ícones e cenas do menu guardam o número da textura. Refeitos antes de `texturas`, saem com bloco trocado.

Nada disso vai para o Git: `godot/gerado/`, `godot/saida/`, `godot/.godot/`, `*.import` e a DLL são sempre refeitos.

## 4. Conferir o executável

```powershell
node godot/ferramentas/prova-alfa.mjs godot/saida/edicao/Terraveu-Godot-Alpha-0.2.0.exe
```

Joga com teclado e mouse numa área de trabalho à parte, sem aparecer na tela: menu, criar mundo, andar, quebrar, pôr, salvar, fechar e reabrir. São 36 verificações. Os mundos dessa prova ficam em `godot/saida/prova-alfa`.

Para testar um mundo que já existe, use uma **cópia** da pasta dele: `--salvo=<pasta que contém saves>`.

## Como um modelo chega ao Godot

1. O modelo é feito e aprovado em Three.js, em `src/`.
2. Ele ganha uma ficha em `godot/ferramentas/fichas.mjs` ou `fichas-vida.mjs`: altura, clipes e o que a inteligência do jogo faria em cada um.
3. `modelos.mjs` grava o **GLB**, com um osso por junta, cada pivô no lugar do original, os materiais e a animação quadro a quadro. Ao lado sai o **manifesto**, com juntas, clipes, a velocidade em que o pé não patina e o erro da conversão.
4. `pipeline.mjs importar conferir` importa sem reduzir nada e compara triângulos, materiais e o lugar de cada junta.

Robôs, chefes e inimigos do Véu seguem outro caminho: as peças vêm de `gerado/partes`, e a pose é recalculada em GDScript, com a mesma conta do original.

Mudou só um modelo? `node godot/ferramentas/modelos.mjs lobo`, depois `pipeline.mjs importar conferir`. O detalhe está em `.claude/skills/threejs-asset-forge-godot/references/godot.md`.

## Trazer uma versão nova do original

1. Faça `git merge` da branch do original numa branch nova. `src/` vem inteiro, sem ajuste.
2. Veja o que mudou nas regras: `git diff <antes> <depois> -- src`. Cada função tem dono e destino em [CONTRATO.md](CONTRATO.md) e [FUNCOES.md](FUNCOES.md). Textura, modelo, som, tela e tabela vêm sozinhos; regra, sombreador e gerador de mundo precisam ser portados à mão.
3. Rode o pipeline inteiro.
4. Refaça os gabaritos do que mudou e as provas contra o original. Os comandos estão nas fichas em [paridade/](paridade/) e [paridade-161/](paridade-161/). Os gabaritos são respostas do jogo original gravadas no Node; não vão no Git.
5. Atualize a ficha e a matriz: `node godot/ferramentas/paridade.mjs`.

**Número de versão:** a edição Godot tem o dela, em `project.godot`, `export_presets.cfg` e `godot/CHANGELOG.md`. O do original vem do `CHANGELOG.md` da raiz e vai nos mundos salvos. Os dois não se misturam.

**Número de bloco nunca muda.** Bloco novo entra no fim, por lote; é o que mantém os mundos antigos abrindo.

## O que evitar

- **`godot/ferramentas/juntar.sh`:** é do computador do Hualter. Junta nove pastas de trabalho e grava com a identidade dele. Fora de lá, ele se recusa a rodar.
- **Prova pelo Godot direto, com `-s` ou `--script`:** use `node godot/ferramentas/vez.mjs leve provas/<nome>.gd`. Arquivo que não é programa abre um aviso do Windows na tela; o `vez.mjs` recusa antes.
- **Jogo com janela aberto por script:** use `godot/ferramentas/abrir-godot.mjs`, que não aparece na tela de quem está trabalhando.
- **Mundos de verdade:** o jogo salva em `%APPDATA%\Terraveu-Godot`. As provas usam pasta temporária. Para isolar tudo, aponte `APPDATA` para outra pasta antes de rodar e copie os templates para lá.
- **Medir desempenho com outra coisa aberta:** os números saem errados. O arquivo `_MEDINDO.txt`, na pasta acima do projeto, segura os outros testes enquanto existir.

## O que precisa ser transferido

- **A branch `hualter/godot-1.61`.** Ela só existe no computador do Hualter; nada foi enviado ao GitHub. Contém a 1.61.0 do original (`8fc1906`) e tudo o que é preciso para refazer o resto. São cerca de 45 MB de Git.
- **Nada mais é obrigatório.** `gerado/`, a DLL e o executável saem do pipeline.

Opcional:

- O executável já provado, em `terraveu-previas/godot-alpha-0.2.0`, para comparar.
- O executável do original, em Electron, só para repetir a comparação de desempenho: `medir-alfa.mjs` o lê da variável `TERRAVEU_EXE`.

**Antes de enviar a branch:** 21 commits antigos têm o e-mail pessoal do Hualter como autor. É preciso trocar a autoria primeiro, o que muda os números dos commits citados nestes documentos.

## Limites do que foi testado

- O clone limpo foi feito **no mesmo computador**, com os programas já instalados. A instalação deles num Windows novo não foi testada.
- O executável do clone tem 80 MB de dados, contra 117 MB do entregue. A diferença são sobras de teste que estavam na pasta do Hualter; o jogo não abre nenhuma.
- Os sons são regravados a cada vez, e os que usam ruído saem com um sorteio diferente. Ninguém ouviu o resultado.
- O teste foi numa Intel UHD. Placa dedicada, Windows em ARM, Linux e Mac não foram tentados.
