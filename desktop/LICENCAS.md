# Licenças do que vai no programa

Não é parecer jurídico.

## Com licença conhecida

| Item | Onde | Licença | O que exige |
|---|---|---|---|
| three.js 0.185.1 | `vendor/`, embutido no `terraveu.html` | MIT | Manter o aviso. O pacote leva `LICENSE-three.txt` |
| Electron 45.8.2 | executável | MIT | Manter o aviso. O pacote leva `LICENSE` |
| Chromium, V8, Node e FFmpeg | dentro do Electron | Várias, entre elas BSD, MIT e LGPL 2.1 (FFmpeg) | Manter `LICENSES.chromium.html` no pacote e o `ffmpeg.dll` como arquivo separado |
| Texturas dos blocos, modelos, efeitos sonoros e música ambiente | gerados pelo código em `src/` | Dos autores do jogo | |

Só são usados para montar, e não vão no pacote: `@electron/packager` (BSD-2-Clause) e `@electron/fuses` (MIT).

## A confirmar antes de distribuir o EXE

| Item | O que falta |
|---|---|
| `musica/tema.mp3` | Registrar a origem e a licença de uso |
| `img/logo.webp` e `img/favicon.png` | Registrar a origem |
| Ícones pintados em `src/figuras.js` | Registrar a origem |
| O jogo | O repositório ainda não tem arquivo de licença |

Por isso o GitHub guarda o ZIP só como artefato da execução, sem Release público.

## Fontes

O jogo usa Bahnschrift e Segoe UI, que vêm com o Windows. Elas não vão no pacote e não podem ser copiadas para dentro dele. Fora do Windows, o texto cai para outra fonte.
