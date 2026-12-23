# Atualizações da casca desktop

Só o que muda na versão para computador. O histórico do jogo continua no `CHANGELOG.md` da raiz, que também é a fonte da tela "Atualizações".

A versão do programa é a do jogo mais a da casca: `1.38.0+desktop.0.1.0` é o jogo 1.38.0 na casca 0.1.0.

## 0.1.3 | 23/12/2026 | Sair do jogo grava antes de fechar

- O botão **Sair do jogo** salva o mundo antes de pedir o fechamento da janela. O teste do EXE no GitHub falhava porque a gravação não terminava a tempo.

## 0.1.2 | 23/12/2026 | EXE pelo GitHub

- O GitHub monta, testa e empacota o EXE de cada versão nova. O ZIP fica como artefato da execução, sem Release público.
- O release e o monitor funcionam em qualquer computador com Windows, na `main` ou na `desktop-steam`. Cada pessoa pode listar programas que adiam a build.
- `npm run release -- --daqui` empacota o checkout atual numa pasta de teste.
- O monitor local aceita a pasta `desktop/` na `main`, desde que seja igual à casca que já roda no computador.

## 0.1.1 | 22/12/2026 | Release com um comando

- `npm run release` gera a build de uma versão oficial da `main`, com ZIP, manifesto e novidades.
- Modo de teste sem janela na tela. Só vale junto com `--teste` e não muda nada para quem joga.
- No teste, erro do programa vai para um log e encerra, em vez de abrir uma caixa na tela.
- A casca recusa pedido de salvamento com argumentos fora do formato.

## 0.1.0 | 22/12/2026 | Primeira prova de conceito

- O mesmo `terraveu.html` da versão web, numa janela própria, sem navegador e sem internet.
- Mundos em arquivos, com cópia anterior e recuperação de arquivo cortado.
- Importar e exportar mundos, e página que exporta os mundos já feitos no navegador.
- Tela cheia pelo F11 ou pelas opções; o Esc só solta o mouse.
