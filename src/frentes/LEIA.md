# Frentes

Conteúdo feito em separado, sem mexer nas mesmas linhas do jogo. Todo arquivo desta pasta entra sozinho na montagem, em ordem de nome.

| Arquivo | Onde entra | Para quê |
|---|---|---|
| `NN-nome.nucleo.js` | antes do `nucleo.js`; roda na página, no Worker e no Node | blocos, itens, receitas e terreno |
| `NN-nome.texturas.js` | no trecho TEXTURAS do `render.js`, o que os Workers executam | pinturas `P.nome = (u, v) => ...` |
| `NN-nome.js` | no `jogo.js`, depois dos modelos e antes de `vida.js` | modelos, comportamento, telas e testes de `window.T` |

`NN` fixa a ordem, e com ela o número dos blocos novos: 10 fauna, 20 chefes, 30 robôs.

## No núcleo

```js
frente({
  nome: 'fauna', texturas: ['toca'],
  lote: 1, blocos({ bloco, blocos, B, T, girar, CRUZ }) {}, // o número é dado salvo: veja abaixo
  itens({ item, itens, receita, receitas, blocos, B }) {},
  gerar({ b, cx, cz, x0, z0, seed, versao, por, livre, coluna, cavado, minasPerto, cavernasPerto, estruturasPerto, acaso, sorteio, mistura, ruido, B, H, MAR, BIOMA }) { return topo; }, // maior y escrito, ou nada
  relevo(c, x, z, { seed, versao, livre, coluna, minasPerto, cavernasPerto, estruturasPerto, acaso, sorteio, mistura, MAR, BIOMA }) { return { ...c, h }; }, // o que se vê de longe, ou nada
});
```

Item que não vem de receita (cai de criatura, de chefe ou de bloco do terreno) leva `achado: 'de onde vem'`, por exemplo `achado: 'Sandworm'`. Sem isso, o `teste.cjs` reprova por não ser alcançável. Quem prova que ele cai mesmo é o teste da própria frente.

**O número do bloco é dado salvo.** Os de 0 a 255 estão em mundos de gente e não mudam nunca mais: o `teste.cjs` trava a lista. Bloco novo, seu ou do jogo base, entra por uma frente com `lote: 1`, `lote: 2` e assim por diante, sempre maior que o último publicado; publicou, não muda mais de lote nem de ordem. Frente que já tem bloco publicado e quer outro registra uma segunda `frente({ nome, lote, blocos })` no mesmo arquivo.

Cabem 65536. Até 256, cada bloco ocupa um byte na memória; do 257º em diante, dois, e o jogo troca sozinho (cerca de 30 KB a mais por chunk carregado). No mundo salvo, os de 0 a 255 continuam em `ed`, igual a sempre, e só os acima vão em `edAlto`. **Textura ainda tem limite de 256**, porque vai em um byte na malha: já são 230.

`versao` é a geração do relevo: 1 até a 1.49, 2 na 1.50 e na 1.51, 3 desde a 1.52 (144 de altura, serras e cavernas grandes). Mundo antigo mantém a dele.

`livre(x, z, raio)` diz se a área pode mudar. Cada frente que tem `gerar` recebe a própria lista do que já estava construído quando ela chegou ao mundo, e ali o terreno não muda. Quem refaz a conta fora do `gerar` lê `J.protege[nome da frente]`. Uma estrutura que cruza chunks decide **uma vez, pelo centro dela**, com o raio inteiro.

`relevo` só serve ao relevo distante, a malha de 8 em 8 blocos além dos chunks carregados. Sem ele, quem corta ou levanta o terreno no `gerar` deixa a forma antiga à vista de longe. Recebe a coluna `c` e devolve outra, com a altura `h` que o `gerar` deixou; nunca altere a recebida, que é a do gerador. Obedeça ao mesmo `livre` do `gerar`. É chamado para cada canto da malha, então saia cedo quando a coluna não for sua.

## No jogo

```js
novaFrente({
  nome: 'fauna',
  tick(dt) {}, desenhar(t) {},
  usar(alvo, item) { return true; },     // botão direito; true: já resolvi
  tela(tipo, k) { return true; },        // abrirTela(tipo, k) de um tipo seu
  aoMudar(x, y, z, era, id) {},          // todo bloco trocado
  guardar() { return dados; }, abrir(dados) {}, // dados: o que você guardou, ou undefined em mundo sem ele
});
```

Criatura nova: `MOB.nome = {...}`, `BICHOS.nome = [texto, onde]` e `ESCULPIDOS.nome = {...}`. Em `MOB` há quatro campos opcionais:

- `ia(m, dt, { dx, dy, dz, dh, dist, cx, cy, cz, nada })`: devolve `true` se cuidou de tudo neste quadro.
- `aoFerir(m, dano, kx, kz)`: devolve o dano que vale. Zero anula. Não é chamada na morte por veneno.
- `aoMorrer(m)`: antes de soltar os itens. Sol, fogo e lava removem a criatura sem chamá-la, a menos que a `ia` cuide do quadro (`return true`).
- `aguentaSol: true`: hostil que não queima de dia.

Na criatura em si, `m.oculto = true` é camuflagem: o diário não a anuncia, e a seta de perigo e a bússola não a apontam. Ela continua existindo e pode ser atacada. Volte para `false` quando se revelar.

Árvore do Véu (`blocos[id].arvore && blocos[id].tronco`; só `arvore` também marca cristal gigante, trilho, vagonete e planta tóxica): `arvoreDoVeu(x, y, z)` devolve as células, da base para cima. Quem tira uma árvore tira todas, porque o caule é sólido e invisível. `tombarDoVeu(celulas, de, madeira)` faz isso com a cena da queda para longe de `de`; com `madeira` 0, nada cai no chão, e quem chamou entrega os itens com `presentesDe(tipo)`.

Nomes no topo de qualquer arquivo são globais entre si: use um prefixo da frente.
