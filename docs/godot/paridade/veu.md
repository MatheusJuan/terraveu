# Paridade: véu (inimigos do Véu e chefes)

Original: `src/frentes/70-inimigos-*.js` e `src/frentes/20-chefes*.js`, na 1.57.0. Porte: `godot/veu/`.

## Como foi provado
- **Lutas.** `node godot/ferramentas/provas-veu.mjs` roda onze lutas no jogo, no Node; `provas/veu_lutas.gd` e `provas/veu_mundo.gd` as refazem no Godot com o mesmo terreno, o mesmo caminho do jogador e os mesmos sorteios. Em todo quadro têm de bater o estado, o tempo nele, os sorteios gastos, os golpes no jogador, os recados e cada som, com voz e números. Resultado: 29.137 quadros e 2.418 sons iguais, lugar com até 0,3 mm de diferença, vida idêntica. Duas dessas lutas são no mundo gerado de verdade: o Urso acordado por passos na toca (semente 100) e o Sandworm chamado por três toques no sino (semente 7).
- **Poses.** As matrizes de todas as juntas, a cada 15 quadros das mesmas lutas: 65.160 juntas, diferença de até 0,3 mm, conferidas na fase de passo do original. Essa fase soma o caminho andado, e longe da origem os 32 bits do `Vector3` a deixam escorregar: até 4% de uma volta a 420 blocos. Muda só em que ponto da passada a pata está.
- **Imagem.** `ferramentas/veu-lado.mjs` desenha as seis criaturas no jogo e no Godot com as mesmas matrizes, câmera e luz: metade dos pontos difere em até 1 de 255, e 95% em até 15 (o resto é a borda da sombra e a nuvem). `ferramentas/veu-foto.mjs` fotografa nove momentos das lutas no Godot, vistos a olho.
- **Traços no chão.** `ferramentas/veu-lado.mjs tracos` põe as mesmas criaturas no mesmo instante, no jogo e no Godot, com o corpo, o traço e a luz que cada uma manda desenhar. Diferença por ponto, de 0 a 255:

  | Cena | média | 95% dos pontos até | acima de 24 |
  |---|---|---|---|
  | Rasgo do Espreitador, em três momentos | 0,91 | 2 | 0,11% |
  | Círculo do Fragmento, inteiro e metade | 0,79 | 1 | 0,06% |
  | Fios do Arauto, três aliados | 1,02 | 2 | 0,15% |
  | Sopro do Arauto | 0,87 | 2 | 0,02% |
- **Noite inteira.** `ferramentas/veu-noite.mjs` no original e `provas/veu_noite.gd` pela cena principal: do pôr ao nascer do sol no mundo 100, ninguém criado à mão, doze lanternas em volta e os hostis retirados a cada 30 s. Sete noites do Godot por dificuldade, contra 40 e 12 do original. Na normal nascem de 140 a 144 hostis por noite nos dois lados, nunca mais de 10 ao mesmo tempo; na difícil, de 218 a 227 no Godot e de 221 a 227 no original, nunca mais de 16. Nenhum nasceu sob luz de lanterna nem a menos de 13 blocos do jogador. A divisão entre as espécies cabe na variação do próprio original (qui-quadrado 9,3 e 2,4; o limite de 5% é 14,1). Os sorteios não andam juntos aqui; o nascimento um a um, igual, é da prova da frente vida.
- **Encaixe.** `provas/veu_encaixe.gd`: 26 conferências de sino, veneno, fuga, salvar no meio, recompensa pendente, ovo, modo Calmo, Manto, fio do Arauto, arena de outra frente e teto da areia.
- **Pela cena principal.** `provas/veu_cena.gd -- toca` e `-- sino`: o Urso dorme no ninho e acorda com passos; o sino entra na mira e três toques com a mão chamam o Sandworm; os dois lutam, e a luta volta com a mesma vida depois de salvar e reabrir. Sem erro de script, e o programa fecha com 0.

Nas lutas comparadas, as funções da frente vida (`FA_*`, `criarMob`) são dublês com a mesma conta, em `provas/veu_dubles.gd`, para o sorteio poder ser repetido. Pela cena, tudo é de verdade.

| Item | Estado | Prova ou falta |
|---|---|---|
| Sentinela prismática: IA, pose, sons | igual | luta comparada; o feixe é da frente magia, e a luta usa só o relógio dele |
| Espreitador espectral: IA, pose, sons | igual | luta comparada |
| Fragmento vivo: IA, pose, divisão, sons | igual | luta comparada, inteiro e em metades |
| Arauto: IA, pose, reforço dos aliados, sons | igual | luta comparada |
| Traços no chão: rasgo, círculo, fios, sopro | igual | lado a lado com o jogo, no mesmo instante |
| Nascimento dos quatro | igual | 2.563 nascimentos um a um, pela frente vida, com os quatro na disputa; e noites inteiras pela cena |
| Sandworm: curvas, corpo, quatro fases, contato, jorro, derrota, sons | igual | quatro lutas |
| Sandworm: tempestade alonga o aviso | igual | luta inteira sob tempestade de força 3 |
| Sandworm: derruba Bulbeira natural | igual | sete em volta de um sino: seis tombam, a que tem obra ao lado fica, e as 25 células mudadas são as mesmas |
| Urso-coruja: pose, três fases, rugido, gelo, salto, onda, derrota, sons | igual | três lutas até a derrota |
| Toca e ninho: achar, dormir, acordar | igual | luta comparada na toca de verdade, e pela cena |
| Sino: três toques, acordar | igual | luta comparada no sino de verdade, e pela cena |
| Espera, fuga, recompensa pendente, salvar e reabrir | parcial | provado no Godot e pela cena, sem comparar com o Node |
| `CH_arenaEm` | parcial | usa a toca, os sinos e as arenas de `CH_arenas`; sem comparação ponto a ponto |
| Efeitos na areia, tremor e marcas | parcial | mesmos sorteios e mesmo teto de 320 torrões por quadro: o corte só pega poeira, nunca o torrão que fere; imagem só vista em foto |
| Presa e Manto: ícone, mão e corpo | fora daqui | frentes ofícios e ar |

## Desempenho
Só a conta da luta, em GDScript, sem desenho: inimigos de 0,1 a 0,4 ms por quadro na cena toda; Urso-coruja 0,8 ms; Sandworm 0,9 ms, com pico de 11 ms no quadro em que escolhe o golpe sobre areia nunca olhada. A pose custa de 0,1 a 0,3 ms. O custo do desenho não foi medido.

## Diferenças de propósito
- Dictionary não tem getter: a vida é copiada para os pedaços do Sandworm a cada quadro, e o veneno escrito neles é recolhido em `CH_envenena`.
- As curvas de um golpe são montadas quando ele é usado, não quando é cogitado. O resultado é o mesmo.
- A segunda metade do ronco do Urso conta tempo de jogo; no original conta tempo de relógio. Só difere com o jogo pausado.

## Observação sobre o original
O sino mais perto da origem na semente 7 fica na borda das Dunas. A leste e ao sul dele o chão é de fronteira (`mix`), de onde o Sandworm não sai: quem toca e fica desse lado o vê desistir em 14 s, sem atacar. O porte copia isso.
