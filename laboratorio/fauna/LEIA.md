# Fauna nova

Onze criaturas e o nascimento por lugar, sobre a 1.53.0. Nenhum bloco novo e nenhuma mudança no terreno. Tudo em `src/frentes/10-fauna*`, mais `lugarEm()` e `povoar()` em `src/jogo.js`.

## As criaturas

O `id` é o nome gravado no mundo e no ovo do Construtor. Vida e dano estão em pontos: o jogador tem 20.

| Criatura (`id`) | Onde nasce | Vida / dano | O que cai | Comportamento |
|---|---|---|---|---|
| Cogumelo fujão (`fujao`) | Sai de 15% dos cogumelos que nasceram com o mundo | 5 / 0 | 1 a 2 do próprio cogumelo | É o bloco de verdade até alguém chegar a 3,2 blocos (1,8 agachado) ou tentar colher. Leva um susto, corre e, longe de todos, se planta de novo |
| Raposa das dunas (`raposa`) | Dunas | 8 / 0 | couro, carne crua | Foge de quem corre; de longe senta, inclina a cabeça e segue. Come bagas, peixe cru e ração |
| Tatu de pedra (`tatu`) | Rocha à mostra dos Picos e da serra | 12 / 0 | pedra, couro | Enrola, rola para longe e, enrolado, sofre um quarto do dano. Come amargoso, bagas e ração |
| Cabra dos picos (`cabra`) | Picos e paredão alto da serra | 14 / 2 | couro, carne crua, felpa | Salta entre blocos de até três de altura. Só revida se apanhar: duas cabeçadas com aviso, e vai embora. Come trigálio, maçã e ração |
| Caranguejo da costa (`caranguejo`) | Praia com água salgada a até 40 blocos | 7 / 0 | peixe cru, lasca | Anda de lado, ergue as garras para quem se aproxima |
| Mariposa luminosa (`mariposa`) | Cavernas, mais nas de cristal | 3 / 0 | felpa | Voa para onde é mais claro, inclusive para a lanterna na mão |
| Coruja das neves (`coruja`) | Geada e Picos | 6 / 0 | felpa | Gira só a cabeça, voa de pouso em pouso sem som, em pedra ou neve, nunca dentro de uma copa. De dia cochila |
| Escorpião gigante (`escorpiao`) | Dunas, mais à noite | 30 / 3 e 4 | couro, lasca, carne crua | Garras (aviso de 0,5 s) e ferroada com veneno (0,95 s, com a cauda alta e o ferrão aceso). Só pisa onde há céu: não entra em caverna nem na areia |
| Lobo da geada (`lobo`) | Geada, à noite, em dois ou três | 14 / 3 | couro, felpa, carne crua | O primeiro que vê uiva, os outros cercam e um ataca por vez |
| Cipó vivo (`cipo`) | Bosque rubro, a até quatro blocos de um Chorão | 24 / 4 e 5 | corda, graveto, semente | Parece uma muda de Chorão, com a mesma folha e a mesma casca. A copa respira, caem folhas e um rasgo pisca no tronco. Preso pela raiz: chicoteia, puxa e morde |
| Aranha de cristal (`aranha`) | Só dentro de uma caverna grande de cristal, longe de luz de gente | 22 / 3 e 4 | lasca, essência | Sobe parede, salta (aviso de 0,75 s) e estoca (0,5 s) |

O **Lascado** agora só nasce em caverna, a mais de dois blocos do chão natural, nunca na superfície. Esporo e Guardião de arenito não foram feitos: continuam em avaliação.

## Regras comuns

- **Nascer:** cada criatura traz `nasce(lugar)`, que devolve um peso; zero é nunca. `teto`, `bando` e `gruta` são opcionais em `MOB`. Os limites gerais são os de antes: 10 hostis no Normal, 16 no Difícil, 14 animais.
- **Golpe:** três tempos em `MOB.x.golpes`: `arma` (o aviso), o acerto e `volta`. A pose lê `m.golpe` e `m.golpeT`.
- **Desistir:** a raiva dura 5 s depois que a presa sai de vista e zera com a distância. De dia, escorpião e lobo que estão longe e sem caçar vão embora.
- **Itens:** nenhum item novo.
- **Comida:** `MOB.x.come` guarda o que o animal come. A criação lê daí, e o robô Cuidador pode ler do mesmo lugar.

## O terreno da 1.53

A frente não gera nada. Ela lê o terreno que o jogo já tem.

- **Cavernas grandes:** `J.g.cavernasPerto(x, z)` diz o tipo. A aranha só nasce no tipo `cristal`; a mariposa prefere esse e também aparece nas outras cavernas. Vila e lago têm cristais soltos e não contam.
- **Luz:** os cristais acendem o salão, então a aranha não segue o limite de luz dos outros hostis (`claro: true` em `MOB`). Lanterna, tocha ou fogueira a seis blocos impede que nasça ali.
- **Fronteira de biomas:** o chão misturado vale pelo clima que domina no ponto, e cada membro de um bando passa pela mesma regra.
- **Pântano tóxico e Vulcão:** nenhuma criatura nova. Ficam reservados.
- **Altura:** todas as contas usam `Nucleo.H`.
- **Mundo antigo:** mantém o relevo dele. Nascem as que cabem ali; a aranha não, porque aquele relevo não tem caverna grande.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `10-fauna.nucleo.js`, `10-fauna.texturas.js` | a única textura nova, a vidraça da aranha |
| `10-fauna-a-base.js` | andar, caçar, golpear e as pernas dos quadrúpedes |
| `10-fauna-b` a `10-fauna-k` | uma ou duas criaturas em cada: modelo, pose, comportamento e ficha |
| `10-fauna-z-frente.js` | onde cada uma nasce e a ligação com o jogo |

## Refazer e testar

```
node laboratorio/fauna/montar.cjs            # prévia e laboratório, em laboratorio/fauna/saida
node laboratorio/fauna/pranchas.mjs pasta    # quatro vistas ao lado do player
node laboratorio/fauna/medir.mjs             # pés, partes que se atravessam e tamanho
node laboratorio/fauna/fotos.mjs pasta       # fotos no jogo, no bioma de cada uma
node laboratorio/fauna/video.mjs pasta       # vídeos curtos
node teste-fauna.mjs nucleo | populacao | golpes | modos | jogo | antigo | trava
node teste-fauna.mjs nascer 2024             # repita com 7, abc e terra
node teste-fauna.mjs custo                   # sozinho: mede a placa de vídeo
```

Uma parte por vez: cada uma abre um navegador, e a máquina é dividida com as outras frentes. Nenhuma depende da outra, e quase todas levam menos de um minuto.
