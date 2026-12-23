# Terravéu para Windows

O mesmo `terraveu.html` dentro de um programa, com os mundos salvos em arquivos e sem internet. Tudo aqui funciona em qualquer computador com Windows 10 ou 11, sem administrador.

## Instalar

Precisa de [Git](https://git-scm.com), [Node.js](https://nodejs.org) 24 ou mais novo e do Edge, que já vem no Windows.

```powershell
git clone https://github.com/MatheusJuan/terraveu.git
cd terraveu/desktop
npm ci
npm test
```

`npm ci` instala as versões exatas do `package-lock.json`.

## Gerar o EXE de uma versão

```powershell
npm run release
```

Pega a versão oficial mais nova da `main`, confere, testa o EXE sem abrir janela e grava em `terraveu-builds`, ao lado da pasta do repositório. O programa fica em `Terraveu-win32-x64/Terraveu.exe`, junto do ZIP, dos hashes e do resumo das novidades. Leva de 2 a 5 minutos.

- Build pronta nunca é substituída nem apagada. Nada é enviado para a internet.
- Uma versão escolhida: `npm run release -- 1.43.0`.
- Outra pasta: defina `TERRAVEU_BUILDS`.
- O EXE não tem assinatura digital. Na primeira vez, o Windows pode pedir uma confirmação.

## Gerar sozinho a cada versão

Depois do primeiro `npm run release`, ligue o monitor:

| Comando | O que faz |
|---|---|
| `npm run monitor -- ligar` | Consulta a `main` a cada 30 minutos e gera o EXE quando sai uma versão nova |
| `npm run monitor -- estado` | Mostra a última consulta, o que está esperando e por quê |
| `npm run monitor -- conferir` | Olha agora e diz o que faria, sem gerar nada |
| `npm run monitor -- desligar` | Remove a tarefa. As builds ficam |

É uma tarefa do Agendador do Windows, só da sua conta e sem senha.

**Ele não roda código novo da `main` por conta própria.** A versão é montada numa cópia temporária, com a casca que já está no seu computador e o `montar.cjs` que você já aprovou num release manual. Se um desses mudar, o monitor para e avisa. Nesse caso:

```powershell
git pull                        # e confira o que mudou em desktop/ e no montar.cjs
npm ci
npm run release
npm run monitor -- ligar
```

Ele também espera quando o computador está na bateria, ocupado, com pouca memória ou com pouco disco. Para esperar por outros programas pesados seus, crie `terraveu-builds/.monitor/adiar-com.txt` com um nome de processo por linha, como `blender` ou `unity*`.

## EXE pelo GitHub

O [workflow do Windows](../.github/workflows/windows.yml) faz o mesmo numa máquina do GitHub, sem custo em repositório público e sem senha ou segredo. Roda quando uma versão nova entra na `main` ou numa branch `alpha-*`, quando se cria uma tag `v1.2.3` e em PR que mude a versão, a casca ou o próprio workflow. Também dá para rodar à mão em **Actions → Windows → Run workflow**.

O ZIP fica 14 dias em **Artifacts**, na página da execução, e baixa direto: é só extrair uma vez. O manifesto e as novidades vão num segundo artefato, `-notas`. Não há Release público enquanto os direitos da música, da logo e dos ícones não estiverem confirmados: ver [LICENCAS.md](LICENCAS.md).

A máquina do GitHub não tem placa de vídeo. O teste confirma que o jogo abre, joga e salva, não que a imagem está certa nem a velocidade.

## Mundos

- Ficam em `%APPDATA%\Terraveu\saves`, um arquivo por mundo, com cópia da versão anterior.
- **Trazer os do navegador:** abra [exportar-mundos.html](exportar-mundos.html) no mesmo navegador em que joga, clique em **Baixar cópia** e, no programa, use **Jogar › Importar mundos**. A página só lê, e importar nunca substitui um mundo.

## Como é por dentro

| Arquivo | O que faz |
|---|---|
| `principal.cjs` | Janela, arquivos do jogo e diálogos |
| `mundos.cjs` | Salvar, recuperar, importar e exportar |
| `ponte.cjs` | Troca o salvamento do navegador por arquivos |
| `empacotar.cjs`, `release.cjs`, `monitor.cjs` | Gerar o EXE |
| `teste.cjs`, `teste-exe.mjs`, `teste-monitor.cjs` | Testes do salvamento, do EXE e do monitor |
| `comparar.mjs` | Compara a imagem do EXE com a do HTML, ponto a ponto |

O jogo dentro do programa é o mesmo `terraveu.html`, byte a byte. A página roda isolada, sem Node e sem acesso à internet.

O que mudou na casca está no [CHANGELOG.md](CHANGELOG.md).
