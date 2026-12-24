# Usar esta skill no Terravéu

Leia antes de modelar qualquer coisa neste repositório. O que está aqui vale mais que as orientações gerais das outras referências. São as lições de quem refez as criaturas, a gente, as ferramentas e os objetos do jogo.

## Como chamar

A skill vem com o repositório. Abra o Claude Code na pasta do jogo e peça pelo nome, por exemplo:

> Use a threejs-asset-forge para esculpir uma raposa do Véu. Só a prévia primeiro, sem mexer no comportamento.

Não instala nada, não usa serviço pago nem gerador de modelos. O validador de ficha é opcional e precisa só do Python: `python .claude/skills/threejs-asset-forge/scripts/check_spec.py ficha.json`.

## Direção de arte

| Família | Linguagem | Onde |
|---|---|---|
| Criaturas do Véu | Facetas duras, máscara de osso, basalto, luz violeta só em rasgos finos | `src/modelos.js`, `src/hostis.js` |
| Animais | As mesmas facetas, claras e vivas, sem os sinais do Véu | `src/bichos.js` |
| Gente | Chibi: cabeça grande, corpo compacto, blocos limpos, poucas cores, sem textura | `src/gente.js` |
| Armaduras | Por cima do corpo, sem mudar as cores de quem veste | `src/armaduras.js` |
| Ferramentas e itens | O material muda como a peça é feita, não só a cor. O ícone manda na silhueta | `src/itens3d.js` |
| Objetos de cenário | Caixas na grade de 16, um sinal principal e no máximo dois secundários, frente clara | `src/objetos.js` |

Paleta comum: madeira rubra, cobre, pedra azulada e ciano como ponto de luz.

## Regras do projeto

1. **Um HTML só, sem internet.** Nada de dependência nova, CDN, arquivo 3D ou textura baixada. O modelo é código em `src/`.
2. **Frente é `-z` e o chão é `y = 0`** nos modelos esculpidos. Nos objetos de cenário, a direção padrão gravada no mundo é `+z`.
3. **Só o visual.** A pose lê o estado da criatura e nunca escreve nele. Vida, dano, IA, colisão, receita e salvamento não mudam junto com a arte.
4. **O personagem que já existe dita as proporções.** Meça o original e trate as medidas como limite. As orientações gerais de personagem puxam para o detalhe; a primeira versão do viajante seguiu isso e foi recusada.
5. **Número de bloco é salvamento.** Bloco novo entra sempre no fim da lista, e nenhum número existente muda.
6. **Nomes no topo dos arquivos de `src/` são globais entre si.** Dois iguais impedem a página de abrir. Procure antes de criar.
7. **Arquivo novo entra em `montar.cjs` e em `montar.py`**, na ordem de dependência. Depois rode `node montar.cjs`.
8. **O shader das peças não muda.** Relevo é geometria: ele não usa mapa de normais. O terreno só aceita faces retas nos seis eixos.
9. **HUD, `CHANGELOG.md` e o que o outro autor fez** só mudam a pedido.

## Ordem que funcionou

1. Ler o que o jogo já diz: diário, comportamento, medidas, colisão e ícone. A ideia sai daí.
2. Forma antes da cor. A silhueta precisa ser reconhecida de frente, lado, costas e 3/4.
3. Cor e material, com o destaque num lugar só.
4. Pose e movimento, com o pé parado enquanto apoia.
5. Um representante da família antes das variantes.
6. Antes e depois dentro do jogo, com o mesmo mundo, câmera e hora. **Olhe cada imagem**: foto com a mão vazia ou com um menu aberto passa em qualquer teste automático.

## Erros que já custaram tempo

| Sintoma | Causa | Como evitar |
|---|---|---|
| Rosto e mãos acesos no escuro | Luz própria na pele | Pele sem luz e um tom mais clara |
| Pé ou garra dentro do chão | A pata gira pela ponta | Subir a pata o tanto que a ponta desce |
| Passada que patina | Passo pelo relógio | Passo pela distância percorrida |
| Modelo que some ou explode | Vértice em zero, e o shader divide pela posição | Afastar o ponto um milésimo |
| Engasgo na primeira aparição | Malha criada no meio do jogo | Preparar no menu, uma por quadro |
| Item apontando para fora da tela | O mesmo giro para todos | Cada jeito de segurar tem o seu |
| Mão vazia parecendo torcida | O punho de segurar cabo, sem cabo | Pose própria para a mão vazia |
| Modelo bonito que esconde um aviso | O antigo informava algo, como a brasa do Cascudo no escuro | Listar o que o original comunica antes de refazer |
| Partes que se atravessam | Uma junta gira sem a vizinha acompanhar | Conferir os extremos: olhar para cima, agachar, golpear, comer. O olho não pega tudo: `laboratorio/intersecoes.mjs` mede |
| Textura nova que não aparece no carregamento | O menu pinta as texturas em Workers, a partir de trechos marcados do código | Conferir `src/carga.js` ao criar um arquivo com texturas |
| Cor escolhida que acumula memória | Uma escultura nova a cada cor | Repintar a mesma malha e soltar as que saem |

## Onde aprofundar

- [METODO.md](../../../../laboratorio/METODO.md): as ferramentas de escultura (`tubo`, `loft`, `cubo`), materiais, juntas, pegadas e o passo a passo para o próximo modelo.
- [FAMILIAS.md](../../../../laboratorio/FAMILIAS.md): a ideia, a montagem e os números de cada modelo.
- [TESTES.md](../../../../laboratorio/TESTES.md): o que cada teste prova, o que não prova e os limites conhecidos.
- [objetos/README.md](../../../../objetos/README.md): objetos com frente e direção gravada no mundo.
- [PERSONAGEM.md](../../../../PERSONAGEM.md): aparência do jogador e a tela do menu.

## Pronto quando

- `node teste.cjs` passa e a página abre sem erro.
- Os pares de antes e depois foram olhados, de frente, lado, costas e na câmera do jogo.
- Pés, pegada e extremos da pose foram conferidos.
- O custo por quadro foi comparado com o da versão anterior, na mesma cena e no mesmo computador.
- O que não foi testado está escrito.
