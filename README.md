# Terravéu

Jogo de sobrevivência e construção em blocos, em primeira pessoa, que roda num único arquivo HTML. Mundo, criaturas, texturas, ícones, sons e música são gerados por código.

> De dia, a terra é sua. Quando o véu acende no céu, o que dormia embaixo dela sobe.

## Como jogar

1. Baixe o repositório (**Code → Download ZIP**) ou clone.
2. Abra o `terraveu.html` com dois cliques.

Funciona sem internet, no Chrome ou no Edge. Os mundos ficam salvos no próprio navegador; limpar os dados do navegador apaga os mundos.

## O que tem no jogo

- **Dois modos:** Sobrevivência (Calmo, Normal ou Duro) e Construtor, com blocos infinitos, voo e catálogo completo.
- **Mundo:** biomas, cavernas, minas, chuva, neve, ciclo de dia e noite, pássaros e peixes.
- **Multiferramenta do traje:** broca, serra, coletor, lâmina de luz e arador num aparelho só, com módulos de Mk I a Mk V.
- **Fabricador da cápsula:** conserte-o para liberar fabricação, refinaria e melhorias; depois leve-o para a base.
- **Laser e energia:** o laser superaquece se usado sem pausa, e a bateria do traje (que também move o jetpack) se recarrega em geradores solar, de carvite e do Véu, ou com células reserva.
- **Caminho clássico:** bancada de criação, processador e ferramentas de minério, para quem não quiser usar a multiferramenta.
- **Criar e construir:** fogueira, baús, portas, camas, vidro, escadas, cercas, placas e lanternas.
- **Fazenda:** canteiros, regador, adubo, várias culturas, qualidade da colheita e macieira.
- **Exploração:** ruínas com baús, minas e postos de troca do Fazendeiro e do Minerador.
- **Animais:** criação, filhotes, tosa e um diário de tudo o que você encontrou.
- **Aventura:** criaturas do véu, o chefe Guardião do Véu, pesca, barco, talentos e missões.
- **Orientação:** mapa, minimapa, bússola e viagem rápida entre fogueiras.

O histórico completo está no [CHANGELOG.md](CHANGELOG.md) e também dentro do jogo, em **Atualizações**.

## Controles

| Tecla | Ação |
|---|---|
| `W` `A` `S` `D` | Andar e remar |
| `Shift` | Correr |
| `Espaço` | Pular, nadar, subir na corda |
| `C` | Agachar, mergulhar, desembarcar |
| `Espaço` duas vezes | Jetpack na sobrevivência (`Espaço` sobe, `C` desce) |
| `V` | Trocar a câmera: primeira pessoa, de costas, de frente |
| Botão esquerdo | Minerar e atacar |
| Botão direito | Usar, colocar, comer, alimentar, pescar, embarcar |
| `Tab` (segurar) | Escolher o módulo da multiferramenta |
| `R` | Ventilar o laser superaquecido (na faixa verde) |
| `1` a `9` ou roda | Escolher o item |
| `E` | Mochila, criação e talentos (no Construtor, o catálogo) |
| `M` | Mapa e viagem rápida |
| `N`, `+`, `−` | Mostrar o minimapa e mudar o zoom |
| `J` | Diário e missões |
| `F` | Lanterna na mão esquerda |
| `Q` | Largar (`Shift` larga a pilha) |
| `I` | Informações técnicas |

No modo Construtor, aperte `Espaço` duas vezes para voar. O botão do meio copia o bloco mirado.

## Desenvolvimento

| Arquivo | O que tem |
|---|---|
| `src/nucleo.js` | Blocos, itens, receitas, geração do mundo, luz, água, malha e inventário. Não usa tela: roda na página, no Worker e no Node |
| `src/render.js` | Texturas pintadas em código, shaders e passes de desenho |
| `src/jogo.js` | Jogador, criaturas, interface, som, salvamento e laço principal |
| `src/vida.js` | Clima, bichos, pesca, barco, criação, viagem, chefe, missões e modo Construtor |
| `src/fazenda.js` | Plantio, qualidade, culturas e missões de plantação |
| `src/mercado.js` | Fazendeiro, Minerador e a tela de troca |
| `src/pagina.html` | HTML e CSS |
| `montar.cjs` / `montar.py` | Juntam tudo em `terraveu.html` |
| `img/` | Logo e ícone, embutidos no `terraveu.html` ao montar |
| `musica/tema.mp3` | Música tema; precisa ficar nesta pasta, ao lado do `terraveu.html` |

Depois de editar `src/`, monte o jogo:

```
node montar.cjs
```

### Testes

- Núcleo: `node teste.cjs`
- Navegador: sirva a pasta por HTTP, abra `terraveu.html?teste` e rode no console `await import('/teste-navegador.js').then(m => m.default())`. O `?teste` usa um salvamento separado.

### Cuidados

- A ordem dos blocos em `nucleo.js` define o número salvo no mundo: bloco novo entra sempre no fim da lista.
- Mudar a geração altera as partes ainda não visitadas dos mundos já criados.
- A cada mudança, acrescente a versão no topo do `CHANGELOG.md` e monte o jogo de novo.

## Créditos

- Criado por [Hualter](https://github.com/Hualter)
- Atualizações por [MatheusJuan](https://github.com/MatheusJuan)

Usa o [three.js](https://threejs.org) 0.185.1, sob licença MIT ([vendor/LICENSE-three.txt](vendor/LICENSE-three.txt)).
