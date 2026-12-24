# Paridade: ar

Referência: 1.57.0 (`150dabf`). `igual` só com prova.

| Item | Estado | Como foi provado |
|---|---|---|
| `Desenho.peca` (`R.peca`) | igual | Mesmas peças nos dois, foto a foto: diferença média de 1,8 (dia), 3,6 (noite) e 0,7 (na mão), de 0 a 255. O que sobra é o halo do brilho |
| `Desenho.parte` (`porParte`) | igual | As mesmas fotos; 721 partes de 84 modelos com a geometria crua do jogo; `provas/ar_desenho.gd` |
| Céu por hora (`Render.ceu`) | igual | Dez horas contra o Node, erro abaixo de 1e-6: `provas/ar_conta.gd` |
| `arTempo`: céu fechado, névoa, luz | igual | Cinco tempestades contra o Node, erro abaixo de 1e-4 |
| `part`, `particulas`, `estilhaco` | igual | Queda, batida no chão e fim contra o Node, erro de 3e-5; teto de 260 |
| `ventilar` | igual | Faixa verde e erro único em `provas/ar_conta.gd` |
