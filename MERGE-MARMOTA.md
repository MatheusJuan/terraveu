# Para o Marmota: como juntar este pacote

Branch: `hualter/pacote-terraveu-2026-12-23`. Base exata: **`alpha-1.54.0` em `f5a0bc6`** (23/12/2026, 19h09), inteira dentro dela. A `main` estava em `ed7b3ff`, na 1.53.0.

Esta é a segunda leva, a **1.56.0**. A primeira, a 1.55.0, estava em `af15bad` e continua no histórico. Nada foi publicado na `main` nem na `alpha-1.54.0`, e não há PR aberto. Renumere a versão se já estiver usando esse número.

## Leia antes

1. **Combine com o Hualter antes de levar para a `main`.** Junte e teste numa branch sua. Ninguém jogou este pacote do começo ao fim: quem lutou e trabalhou foram os testes.
2. **Bloco novo tem lugar certo agora.** O número do bloco fica gravado no mundo salvo. Se você criou bloco depois de `f5a0bc6`, siga a seção seguinte, ou `costela`, `sino_areia` e `robo_estacao` mudariam de número nos mundos de quem já jogou.

## Blocos: o limite de 256 acabou

Cabem 65536. Os números de 0 a 255 estão travados, e o `teste.cjs` reprova se a ordem deles mudar:

| Número | Bloco |
|---|---|
| 0 a 252 | Os seus, até a 1.54.0 em `f5a0bc6`, na mesma ordem |
| 253, 254 e 255 | `costela`, `sino_areia` e `robo_estacao` |

**Bloco novo, de quem for, entra por uma frente com `lote`**, num arquivo `src/frentes/<nome>.nucleo.js`, e nunca na lista do `src/nucleo.js`:

```js
frente({ nome: 'meus-blocos', lote: 1, blocos({ bloco, T, CRUZ }) { bloco('nome', 'Nome', 'textura'); } });
```

O próximo grupo usa `lote: 2`, e assim por diante. Publicou, não muda mais de lote nem de ordem.

- O mundo salvo não mudou de formato: `ed` sai igual, byte a byte. Só bloco acima de 255 vai para um campo novo, `edAlto`. Hoje não há nenhum.
- Mundo com bloco acima de 255 abre na 1.55 sem esses blocos e sem travar.
- **Textura continua limitada a 256**, e já são 230.

## O que entrou

| Parte | Commit de origem | Junção |
|---|---|---|
| Pacote 2: onze criaturas, Sandworm, Urso-coruja, nove robôs e clima visual | `a1e56c8` | `9ef7d29` |
| Fênix de Obsidiana | `a100633` | `9135f09` |
| Magias 3D, Observatório do Véu e a luta nova do Guardião | `5432d38` | `afaebcc` |
| A sua atualização das 19h09 (`f5a0bc6`) | | `bf278a2` |
| **Novo:** mais de 256 blocos | `80502a1` | |
| **Novo:** oito criaturas dos biomas | `4c8c184` | `2cf6622` |
| **Novo:** quatro inimigos do Véu, nascendo | `9799b62` | `f2fcd1d` e `46919f0` |
| **Novo:** Estação de Montagem e especializações dos robôs | `434ef08` | `1b1d3a4` |

O menu, o personagem, os objetos, a skill 3D (`.claude/skills/threejs-asset-forge`) e o EXE automático já estavam na sua base e continuam como você deixou.

Quase tudo mora em `src/frentes/`, que entra sozinho na montagem. O guia é `src/frentes/LEIA.md`.

**O que mudou nos seus arquivos**

| Arquivo | Mudança |
|---|---|
| `src/nucleo.js` | Encaixes das frentes, proteção do que já foi construído, `relevo`, lotes de blocos, `guardarEd` e `abrirEd` |
| `src/jogo.js` | Encaixes das frentes, nascimento por criatura, e gravar e abrir o mundo pelas funções acima |
| `src/vida.js` | `chefe()` só mostra a barra. O Guardião espera no Observatório. `PEIXES` aceita peixe de lugar e de desenho próprios |
| `src/bichos.js` | Duas linhas, para o peixe com desenho próprio |
| `src/render.js` | Ponto de desenho das frentes e luzes de magia |
| `src/mercado.js` | Uma fala, que mandava procurar o Guardião à noite |
| `montar.cjs` e `montar.py` | Leem `src/frentes/`. O `montar.py` estava com a lista antiga de cenários e não montava mais |

**Som: o seu continua como você fez**, com o tema e a voz do Guardião da 1.54. Nenhum som novo. Só dois acertos: `efeito(nome)` sem som próprio usa a `voz` da criatura, e a trilha de batalha ignora criatura com `m.oculto`.

## Decisões do Hualter que valem

- **Visual aprovado, não redesenhar:** as onze criaturas, os nove robôs, o clima, a Fênix, o Guardião com as magias em dois roxos, as oito criaturas dos biomas e os quatro inimigos do Véu.
- **O Lenhador sempre replanta a mesma espécie**, em qualquer especialização. A chave antiga que desligava o replantio saiu. Tábuas são opção do jogador, no Serrador, e a contrapartida é bateria.
- **Pesquisa de robôs sem sorte.** Explorar só adianta. O crafting comum não muda.
- **Clique no encaixe** dá até 32% de bateria no primeiro dia, 8% por acerto. Errar não custa nada.
- **Duas especializações por robô**, sempre com ganho e perda.

## O que ainda está em aberto

Ficou como estava, sem decisão. Não mude sem falar com ele:

- A receita simples de cada robô continua no fabricador, ao lado da oficina.
- Trocar de especialização é livre, com o material de volta.
- Três lugares com registro de autômato. O quarto pediria um baú novo nas cavernas grandes.
- Serpente marinha a cada 6 minutos, em média, até o playtest.
- Vida e dano dos quatro inimigos e o equilíbrio dos quatro chefes. O Sandworm cai em cerca de metade do tempo dos outros.
- Sandworm e Urso-coruja entram a pedido dele, mas não há uma avaliação visual dele registrada.
- Fênix: cume mais baixo, uma por cratera, cerca de 30% das crateras, e a Pluma. Guardião: volta em cinco dias, vida 1900 e raridade do Observatório.

**Ficou de fora, de propósito:** efeitos e trilhas novos para os chefes, vídeos, prévias e gravações de teste. **Coop não existe no jogo.**

## Provas

Neste computador, em 23/12/2026, sobre a versão junta. O navegador é o Edge sem janela.

| Prova | Resultado |
|---|---|
| `node montar.cjs` e `python montar.py` | Saída idêntica |
| `node teste.cjs` | 23 de 23 |
| `teste-personagem.mjs roteiro`, na Baixa | 318 de 318 |
| `teste-ids.mjs` e `teste-mundos.mjs` com mundos da 1.54 e da 1.55 | 14 de 14 e 36 de 36 |
| `teste-juncao.mjs`: frentes juntas | 7 de 7 |
| `teste-robos.mjs` | 130 de 130, já com o replantio obrigatório |
| `teste-inimigos.mjs` | 65 de 65, com salvar no meio da luta |
| `teste-biomas.mjs regras` e `teste-fenix.mjs`, no Node | 10 de 10 e 79 de 79 |
| EXE com `npm run release -- --daqui`, a receita do seu workflow | Passa em `8402f67`: abre, joga, salva, fecha e reabre com o mundo salvo. Depois dele só mudou este guia |

Nas branches de origem, antes da junção: oficina 120 de 120, comportamento da fauna 88 de 88, chefes 144 de 144.

**Falhas conhecidas, que a sua 1.54 pura também tem**
- `teste-menu.mjs`, "sem recompilar shader".
- `teste-personagem.mjs mundo`, "o formato do mundo não mudou", e `objetos/teste-objetos.mjs save`: comparam com a 1.43.

**Imagem do bosque:** de vez em quando, ao abrir o jogo, a linha do horizonte sai com 200 a 360 pontos diferentes da 1.54, e `teste-clima.mjs seco` acusa. É quase invisível, já acontecia na `af15bad`, e a causa não foi encontrada. `teste-magias.mjs igual` também não serve nesta base.

**Sem testar:** gente jogando, sons dos chefes e dos robôs, controle, Firefox, outra placa de vídeo, a qualidade Ultra e o custo por quadro com tudo junto. O roteiro geral rodou na Baixa, por falta de memória aqui.

## Como juntar sem perder nada seu

1. Guarde o seu trabalho: `git status` precisa sair limpo.
2. Crie uma branch só para o teste, a partir da sua versão mais nova:

   ```
   git fetch origin
   git switch <a sua branch mais nova>
   git switch -c teste-pacote-hualter
   git merge --no-ff origin/hualter/pacote-terraveu-2026-12-23
   ```

   Se você já juntou a primeira leva, o Git traz só o que é novo.

3. Se der conflito, é em algo que você mudou depois de `f5a0bc6`:

   | Arquivo | O que fazer |
   |---|---|
   | `terraveu.html` | Não resolva à mão. Aceite qualquer lado e monte de novo no passo 4 |
   | `CHANGELOG.md` | Fique com as duas partes |
   | `src/nucleo.js`, lista de blocos | Tire os seus blocos novos dali e ponha numa frente com `lote` |
   | `src/nucleo.js`, lista de texturas | Some as duas |
   | `src/vida.js`, `chefe()` | Fique com a versão deste pacote |
   | `teste.cjs`, listas `tem` e `natural` | Some as duas |

4. Monte e confira. Precisa dar 23 de 23, ou mais, se você criou testes:

   ```
   node montar.cjs
   node teste.cjs
   ```

5. Abra o `terraveu.html` e jogue num mundo novo. Para mundo de verdade, faça cópia antes: um mundo salvo aqui não deve voltar para a 1.54, que não conhece os blocos 253 a 255.
6. Deu certo: junte `teste-pacote-hualter` na sua branch. Deu errado: no meio de um conflito, `git merge --abort`; depois da junção, volte para a sua branch, que não foi tocada.

**EXE.** O workflow do Windows roda sozinho em `main` e `alpha-*`. Nesta branch ele roda à mão, em Actions, Windows, Run workflow.

## Achados no seu código, sem mudança nossa

**1. Menu: uma linha de `src/cenarios.js` virou comentário.** Na linha 19, o texto `// o ar do vulcão e do pântano acompanha o cenário` ficou no meio da linha e engoliu o que vem depois:

```
U.uCorte.value.set(...c.corte); J.t = c.t; J.m.get = () => 0;
```

Sem isso, o cenário do menu não recebe o próprio corte nem a própria hora do dia. Basta quebrar a linha depois de "cenário". Não mexemos porque muda a aparência do seu menu.

**2. Tema do Guardião.** O ruído longo que abre o tema pede 2,4 s, mas a amostra em `criarMotor` tem 1 s e não se repete, então ele termina antes. Como o Hualter gostou do tema como está, não mexemos.
