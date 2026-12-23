# Personagem do jogador

Tela **Personagem** no menu inicial: traje, pele, corte e cor do cabelo, com prévia 3D que gira. Visual aprovado em 23/12/2026.

## Objetivos

- Personalizar o viajante chibi aprovado, sem mudar silhueta, proporção nem animação e sem duplicar modelo.
- Um perfil por jogador, igual em todos os mundos. O formato dos mundos não muda.
- Poucas opções boas: 6 trajes prontos, com tecido, detalhes e luzes ajustáveis; 10 tons de pele; os cortes que a arte tiver (hoje 7); 10 cores de cabelo e uma livre.

## Formato do perfil

Fica em `OP.pessoa`, dentro da chave `opcoes`, a única das três que a casca desktop aceita e que é do jogador:

```json
{ "pele": "#d99a72", "cabelo": "#4a2f22", "corte": "curto", "claro": "#dfe4f0", "cinza": "#8c93ab", "escuro": "#3a3552", "acento": "#ffb648", "luz": "#8ff0ff" }
```

- Só cores `#rrggbb` e o nome do corte, nunca índice de lista. Cerca de 145 caracteres.
- `aparenciaValida` é a única porta de entrada: campo ausente ou inválido cai no padrão (`Cápsula 07`) sozinho, e os bons ficam.
- Sem perfil salvo, o jogo usa o padrão e não grava nada. Só **Salvar** grava.
- Para outro jogador, no futuro: enviar esse objeto e passá-lo por `aparenciaValida` ao receber. Não há rede.

## Código

- `src/personagem.js`: perfil, tela e prévia. Cortes, trajes base e validação vêm da arte (`CORTES`, `SKINS`, `aparenciaValida`, `usarAparencia`).
- `src/jogo.js`, duas linhas: `mostrar()` chama `telaPessoa(id)`; `desenharPecas()` chama `desenharPrevia(t, dt)` quando não há jogador.
- `src/pagina.html`, três trechos: o botão no início, a seção `#personagem` e o bloco de CSS "Personagem".
- `montar.cjs` e `montar.py`: `personagem` no fim da lista de modelos.
- Nenhum arquivo da arte foi editado.

A prévia usa o `Render` do jogo, no jeito "na mão" (à frente de tudo), com o campo de visão mais fechado e luz constante: a cor que aparece é a da amostra. Cada troca de cor custa cerca de 50 ms na Intel UHD, no máximo uma vez por quadro.

## Validação

**Abra o HTML de teste sempre com `?teste` no fim do endereço.** Sem isso ele usa os seus mundos.

```
node teste.cjs
node teste-personagem.mjs           # monta em personagem-teste/ e testa perfil, mundo, memória, fluxo e HUD
node teste-personagem.mjs fotos     # imagens em personagem-teste/
node teste-personagem.mjs roteiro   # teste-navegador.js com personagem personalizado
```

- [x] Mouse e só teclado, com foco visível em tudo
- [x] Cabe sem rolagem em 1280×720, 1366×768 e 1920×1080; textos com contraste de 5,8:1 ou mais no painel
- [x] Salvar, fechar o navegador e reabrir mantém; Voltar descarta; Restaurar e salvar volta ao padrão
- [x] 11 perfis estragados e uma chave `opcoes` quebrada caem no padrão
- [x] Mundo criado pela 1.43.0: salvamento intacto ao personalizar e abre idêntico
- [x] 50 trocas sem crescer geometrias nem texturas, com controle que acusa o vazamento
- [x] Movimento reduzido: a prévia fica parada até ser girada
- [x] Menu, personalizar, salvar, jogar e voltar, com o menu de cenários; HUD igual à da 1.43.0
- [ ] Seletor de cor nativo aberto à mão, na página e na casca desktop
- [ ] Leitor de tela real

## Do que depende

- **Arte (`src/gente.js` e `src/modelos.js`):** o contrato `CORTES`, `SKINS`, `aparenciaValida` e `usarAparencia`. Corte novo entra em `gente.js` e aparece sozinho na tela.
- **Prévia:** não chama `desenharPessoa`, que desenha dentro do mundo, onde uma árvore pode tapar o boneco e o sol baixo muda as cores. Ela usa as partes dele no jeito "na mão": `vestir(aparência, pessoa)`, `soltarPessoa(pessoa)`, `estadoPessoa`, `posePessoa`, `porParte` e `NA_MAO`. Se um desses mudar, a prévia acompanha. Ela mostra o personagem sem armadura.
- **Câmera do menu:** a prévia parte do campo de visão que ela pôs no quadro, aperta para 34° e devolve ao fechar.
- **Montagem:** `personagem` vem por último na lista de modelos, depois de `armaduras` e `maos`.
