# Como os modelos foram criados

O método comum a todas as famílias. O que é próprio de cada uma está em [FAMILIAS.md](FAMILIAS.md); os testes, em [TESTES.md](TESTES.md).

## Em resumo

Não há arquivo 3D, Blender nem gerador de modelos. Cada modelo é **código que calcula triângulos** quando o jogo abre, e as animações são **contas feitas a cada quadro**, não gravações. Por isso tudo cabe no HTML único e funciona offline.

## Ordem de trabalho

1. **Ler o que o jogo já diz do modelo:** diário, comportamento, medidas, colisão e ícone. Daí sai a ideia. Exemplo: o jogo conta que o Guardião remendava o Véu, então ele ganhou agulha, costura e um rasgo no peito.
2. **Forma antes da cor.** Se a silhueta não se reconhece de frente, lado, costas e 3/4, a cor não resolve. Nas duas criaturas do Véu isso foi conferido sem cor, no modo "Só a forma" da galeria do lote 1; a galeria atual não tem esse modo, e as outras famílias foram conferidas já com cor.
3. **Cor e material**, com o destaque num lugar só.
4. **Pose e movimento**, lendo o estado que o jogo já calcula.
5. **Comparar com o original** na galeria e dentro do jogo, com o mesmo mundo, câmera e hora.
6. **Medir** pés, números inválidos e custo por quadro.

Em cada família, um representante foi resolvido antes das variantes.

## Ferramentas de escultura

Quase tudo nasce de `tubo`: uma sequência de anéis ligados por triângulos e fechada nas pontas. As outras são atalhos para formas que se repetem.

| Função | O que faz | Onde foi usada |
|---|---|---|
| `tubo` | liga anéis com o mesmo número de pontos | base de quase todas |
| `loft` | empilha seções de largura e altura diferentes | troncos, crânios, pernas, pás |
| `haste` | passa um perfil por uma linha que pode curvar | galhada, orelhas, picaretas, caudas |
| `ponta` | lasca que engrossa e termina em ponta | garras, dentes, cristais, penas |
| `bloco` | bloco com quina chanfrada em outra cor | pedra, placas, manopla |
| `pano` | grade fina com espessura e dobras | capa, avental, asa da arraia |
| `cubo` | bloco de quina macia | gente, multiferramenta |
| `torno` | gira um contorno, como num torno | potes, elmos, maçã, ovo |
| `placa` | recorta um contorno chato | serra, couro |
| `tufo` | novelo que aponta para fora do corpo | lã do Bolim, felpa, algodão |
| `espelha`, `dois` | faz o outro lado | tudo o que é simétrico |

A direção muda com o perfil: losangos e octógonos dão a faceta das criaturas; o `cubo` dá o boneco limpo da gente.

## Cor, textura e luz

Cada triângulo recebe um material. São três formas de criar um:

- `materia`: cor com uma textura de bloco do próprio jogo, como rocha, areia ou tábua. Usada nas criaturas e em parte das ferramentas.
- `lisa`: cor chapada, sem textura. Usada na gente.
- `tom`: a `lisa` dos itens, com um pouco mais de variação entre as faces.

Ajustes que fazem diferença:

- **A cor pedida é a que aparece.** A textura é compensada pela cor média dela, então trocar a textura não muda o tom.
- **`varia`** muda um pouco o tom de cada face, e é isso que faz a faceta ler de longe. **`topo`** clareia o que está virado para cima.
- **`luz`** faz a peça brilhar. É reservada: rasgos do Véu, gelo do Galhudo, lanternas, prisma e luzes do traje. Os peixes têm um brilho leve porque os originais já tinham.
- **Relevo é geometria.** O shader das peças não usa mapa de normais, e não foi alterado.

## Corpo e movimento

O corpo é dividido em partes presas a **juntas**. `por` coloca uma junta em relação à junta mãe: o antebraço segue o braço, que segue o tronco.

- **`passo`:** o ciclo da passada. Enquanto o pé está no chão, ele recua exatamente o que o corpo avança. É o que evita o efeito de patinar.
- **`dobrar`:** calcula joelho e quadril para o pé cair no ponto certo. Usado pela Espreita, pelo Guardião, pelo Galhudo e pelo player.
- **`estadoVisual` e `estadoPessoa`:** suavizam a troca entre parado, andando, no ar e atacando. O passo avança pela distância percorrida de verdade, não pelo relógio.
- **`tique`:** movimento de passarinho, que para, vira rápido e para. Usado em cabeças, orelhas e caudas.
- **`piscar`:** achata os olhos de vez em quando.
- **`tresTempos`:** o golpe do player arma, desce com força e volta.

As poses **só leem** o estado da criatura. Vida, dano, colisão, IA e salvamento ficam como eram, e as transições visuais ficam fora do salvamento.

## Itens na mão

Arquivo `src/maos.js`. `seguraDe` diz, para cada item, **como** a mão o segura, **onde** e, na primeira pessoa, com que posição, giro e tamanho. As duas vistas usam a mesma tabela.

| Jeito | Quem usa | Como fica |
|---|---|---|
| `punho` | ferramentas, flores, placa | cabo no punho; machado e enxada cortam para a frente |
| `frente` | vara, estilingue, tesoura, multiferramenta | cabo no punho e o item olhando para onde o jogador olha |
| `palma` | comida, materiais, blocos, proteção | apoiado em cima da mão aberta |
| `alca` | lanterna | pendurado pela alça |
| `bico` | regador | alça atrás, bico adiante |

- **Regra da tela:** a frente de um item aponta para a mira ou para dentro da tela, nunca para fora.
- **Regra do Marmota, da 1.40.0:** o antebraço mantém sempre o mesmo ângulo e só se desloca. No golpe quem gira é o punho, junto com o cabo.
- **Apoio na palma:** `apoioDe` acha o ponto mais baixo do item, para ele não flutuar.
- **Fio da vara:** `fioDaVara` sai da ponta. Pende a prumo com a boia, ou vai até a boia que está na água.

## Armadura vestida

Arquivo `src/armaduras.js`. Cada peça é dividida pelas juntas que cobre, uma malha por junta, e é desenhada por cima do corpo. As malhas são divididas entre todas as pessoas.

- **As cores do personagem não mudam.** A armadura não faz parte da aparência; vem do que o jogador está vestindo.
- O elmo esconde só a parte de cima do cabelo. O que cai na nuca continua aparecendo por baixo dele.
- Com peitoral, os ombros abrem um pouco; com botas, os pés também. É o que evita uma peça entrar na outra.

## Aparência do personagem

O menu e o jogo usam o mesmo contrato, em `src/gente.js`:

- `APARENCIA`: os campos e o visual padrão. Só texto: `pele`, `cabelo`, `corte` e as cinco cores da roupa (`claro`, `cinza`, `escuro`, `acento`, `luz`).
- `CORTES` e `SKINS`: a lista de cabelos e os conjuntos prontos, para o menu não copiar valores.
- `aparenciaValida`: aceita qualquer coisa, inclusive nada, e devolve sempre um objeto novo e completo. Perfil antigo cai no visual atual.
- `usarAparencia`: troca a do jogador local, nas duas vistas.
- `desenharPessoa`: desenha qualquer pessoa, também no menu. `soltarPessoa` devolve a memória de quem saiu.

Trocar de cor repinta o mesmo corpo; só o cabelo troca de forma. Arrastar um seletor de cor não acumula malhas.

## Desenho na tela

- Cada parte é uma malha só, repetida para todas as criaturas daquele tipo. Dez Espreitas custam as mesmas chamadas de desenho que uma.
- A mesma escultura aparece de três jeitos: no mundo, em cor única (o clarão vermelho de dano) e na mão em primeira pessoa.
- **Teto por parte e por quadro:** 180 criaturas ou itens do mesmo tipo, 60 peixes por espécie, 40 aves por cor, 32 pessoas com a mesma peça de armadura, 8 mercadores de cada e 8 cópias na mão. O corpo é um por pessoa. Parte que se repete no corpo multiplica o teto dela. **O que passar disso não é desenhado, sem aviso.**
- No menu, `aquecer` prepara um modelo por quadro e o desenha com tamanho zero. Sem isso, o jogo engasga na primeira vez que algo aparece. Ficam de fora os peixes, os corpos de outras pessoas e o clarão de dano; quem entra no mundo rápido demais também deixa parte da fila por fazer.

## Problemas encontrados e a solução

| Problema | Causa | Solução |
|---|---|---|
| Player humano e detalhado foi recusado | seguia a skill, não o boneco do jogo | refeito chibi, com as proporções do original |
| Rosto e mãos acesos no escuro | a pele tinha luz própria | luz removida e tom 16% mais claro |
| Garras da Espreita 3 cm dentro do chão | a pata gira pela ponta | a pata sobe o tanto que a garra desce |
| Casco do Galhudo entrando no chão | o casco inclina com a canela | mesma correção |
| Modelo com posição inválida | o shader divide pela posição, e um ponto estava em zero | o ponto é afastado um milésimo de bloco |
| Página inteira sem abrir | dois arquivos usavam o mesmo nome (`tinta`, `MODELOS`) | nomes trocados; o `montar-lab.cjs` confere a sintaxe (o `montar.cjs` não) |
| Pose quebrada no primeiro quadro | o tempo decorrido podia vir negativo | tempo negativo conta como zero |
| Engasgo na primeira aparição | malhas criadas no meio do jogo | preparo no menu com `aquecer` |
| Picareta cobrindo o rosto | a mão apontava para dentro | pegada girada para fora |
| Itens apontando para a direita, fora da tela | todos usavam o mesmo giro, herdado do jogo antigo | giro próprio por jeito de segurar, com a frente para a mira |
| Bolim com a cabeça dentro das pernas | ao pastar, a cabeça só descia | ela também avança, e as patas recuam |
| Perna do Bolim tosado solta do corpo | a perna girava pela sola | pé plano no chão e perna presa ao quadril, com paleta e coxa por cima |
| Pescoço do Galhudo saltando do ombro | a base era reta e girava para fora | base arredondada em volta do encaixe |
| Cabeça do player dentro da mochila | inclinava tanto quanto a câmera | inclina menos, sobe e avança; há um pescoço por baixo |
| Cabelo comprido dentro da mochila | girava junto com a cabeça | a parte solta acompanha as costas |

## Para criar o próximo

1. Escreva as partes numa função que devolve `{ parte: triângulos }`, no arquivo da família em `src/`. A frente é `-z` e o chão é `y = 0`. `src/` tem uma ordem: arquivo novo precisa entrar na lista de `montar.cjs`, `montar.py` e `montar-lab.cjs`.
2. Escreva a pose, que recebe o estado e chama `por` para cada junta.
3. Registre em `ESCULPIDOS` com `malhas`, `pose`, `ritmo` e `juntas`. A chave precisa ser o ID que a criatura já tem no jogo. Item novo entra em `ITEM3D`, e em `SEGURA` se precisar de pegada própria.
4. Na galeria, acrescente o modelo em `GRUPOS`, no arquivo `galeria.src.html`.
5. Rode os comandos de [TESTES.md](TESTES.md). Toda criatura precisa de uma entrada em `PES`, no `qa.mjs`, com as juntas dos pés. A que não tem pés entra com a lista vazia e precisa ser dispensada da conferência de apoio, senão o teste reprova.

Nomes no topo dos arquivos de `src/` são globais entre si: procure antes de criar um.
