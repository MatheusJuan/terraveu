# Laboratório de modelos do Terravéu

Como a arte da 1.44.0 foi feita e conferida, comparada com a Alpha 1.43.0 (`b4dbd33`). Para criar um modelo novo, comece pelo [METODO.md](METODO.md) ou chame a [skill](../.claude/skills/threejs-asset-forge/references/terraveu.md).

## Abrir

- `galeria.html`: original e novo lado a lado, offline. Arraste para girar, use a roda para aproximar; "Fotos no jogo" abre os pares do grupo. No grupo Player, "Com armadura" mostra os conjuntos e "Aparência" mostra cabelos e cores.
- `jogo-teste.html`: o jogo com tudo aplicado e salvamento separado (`terraveu-teste:`).
- [METODO.md](METODO.md): como os modelos foram criados, os problemas encontrados e a receita para o próximo.
- [FAMILIAS.md](FAMILIAS.md): a ideia, a montagem, o movimento e os números de cada grupo.
- [TESTES.md](TESTES.md): o que cada teste prova, as medidas e os limites.
- [COBERTURA.md](COBERTURA.md): o checklist, gerado do código, com a prova de cada pedido.
- `provas/`: antes e depois dos hostis, armaduras, animais, itens na mão e mão vazia.

A galeria, o jogo de teste e as fotos completas (`lote-*/capturas/`) não vão no repositório, por causa do tamanho: refaça com os comandos do fim. A `trava.mjs` também precisa da galeria congelada da Espreita e do Guardião, que ficou com Hualter.

## Direção

- **Criaturas do Véu e hostis de caverna:** facetas duras, máscara de osso, pedra; luz só em rasgos, olhos e vãos.
- **Animais:** facetas claras e vivas, sem os sinais do Véu.
- **Gente:** chibi, como o original. Uma primeira versão, humana e detalhada, foi recusada.
- **Ferramentas e itens:** o material muda como a peça é feita, não só a cor. O ícone pintado manda na silhueta.

## Código

| Arquivo | O que tem |
|---|---|
| `src/modelos.js` | escultura, motor, Espreita e Guardião |
| `src/hostis.js` | Lascado e Cascudo |
| `src/bichos.js` | Bolim, Galhudo, Pipoco, peixes e aves |
| `src/gente.js` | player, aparência e mercadores |
| `src/itens3d.js` | ferramentas e itens |
| `src/armaduras.js` | armadura vestida |
| `src/maos.js` | como cada item é segurado e a primeira pessoa |

A ordem de montagem importa e está em `montar.cjs` e `montar.py`. Sem mudança em `render.js`, `nucleo.js`, shaders, HUD, ícones, `MOB`, IA, colisões, receitas, trocas, diálogos e salvamento. As poses só leem o estado.

**Do Marmota, mantidos:** o antebraço que não gira (1.40.0), os modelos em volume de flores, porta e outros (1.41.0) e tudo da 1.42.0 e 1.43.0.

## Medidas

Intel UHD, qualidade Alta, 1280×720. A máquina estava em uso, então vale mais a comparação que o número.

| | 1.43.0 oficial | Com a arte |
|---|---|---|
| Cena extrema: chefe, 6 Espreitas, 9 animais, 2 mercadores, player e 20 itens | nenhum tempo a mais que dê para medir, +7 chamadas, +232 mil triângulos | +5,6 a +6,2 ms, +199 chamadas, +133 mil triângulos |
| Cena vazia | 564 chamadas | 602 chamadas |
| Pior quadro quando tudo aparece pela primeira vez | 47 ms | 73 a 92 ms |

- Essas medidas saíram com outros programas usando a mesma placa de vídeo; na rodada anterior, com menos carga, a cena extrema custava de 3,3 a 4,1 ms. **Falta medir na RTX 3050 e no EXE.**
- Pés, contatos entre partes e limites: em [TESTES.md](TESTES.md).
- Roteiro do jogo: 285 de 285 verificações, incluindo as que o Marmota acrescentou na 1.43.0.

## A skill `threejs-asset-forge`

**Ajudou:** forma antes da cor, acento localizado, malha por junta, item preso ao encaixe da mão, um representante por família antes das variantes e a exigência de medir contato dos pés.

**Não ajudou:** as orientações de personagem puxam para mais detalhe. Faltam nela três passos: **medir o personagem que o projeto já tem e tratar as proporções dele como limite**; **medir quanto uma parte entra na outra**, porque o olho não pega tudo; e **conferir se o modelo novo ainda informa o que o antigo informava**, como a brasa do Cascudo no escuro.

## Refazer

```
node laboratorio/montar-lab.cjs
node laboratorio/trava.mjs
node laboratorio/cobertura.mjs
node laboratorio/fichas.mjs
node laboratorio/intersecoes.mjs
node laboratorio/qa.mjs modelos
node laboratorio/aparencia.mjs laboratorio/jogo-teste.html
node laboratorio/qa.mjs jogo laboratorio/jogo-teste.html
node laboratorio/qa.mjs regressao laboratorio/jogo-teste.html
node laboratorio/no-jogo.mjs laboratorio/jogo-teste.html depois lote-3-player
node laboratorio/revisao.mjs laboratorio/jogo-teste.html depois conjuntos
```
