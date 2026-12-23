// Gera uma versão para Windows a partir de uma versão oficial da main, tudo neste computador.
// Uso: npm run release            última versão da main
//      npm run release -- 1.41.0  uma versão escolhida
//      npm run release -- --daqui  empacota este checkout, para o CI e para testar uma branch. Exige TERRAVEU_BUILDS apontando para outra pasta.
// O monitor chama com --automatico <commit>: ali nenhum arquivo da main roda com as permissões do usuário e a branch não muda.
// Nunca envia nada (push, publicação, upload) e nunca substitui uma build que já existe.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), net = require('node:net'), { execFileSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '..'), BUILDS = path.resolve(process.env.TERRAVEU_BUILDS || path.join(RAIZ, '..', 'terraveu-builds'));
const SISTEMA = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32') + path.sep, TAR = SISTEMA + 'tar.exe'; // o tar do Git não grava ZIP
const casca = require('./package.json');

// Sem gerenciador de credenciais: o repositório é público, e pedir senha abriria uma janela.
const AMBIENTE = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
const roda = (prog, args, cwd = RAIZ) => execFileSync(prog, args, { cwd, env: AMBIENTE, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
const git = (...a) => roda('git', ['-c', 'credential.helper=', '-c', 'core.autocrlf=false', ...a]).trim(), passa = (...a) => { try { git(...a); return true; } catch { return false; } };
const topo = texto => /^## ([\d.]+) \|/m.exec(texto)?.[1], compara = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const sha = arq => crypto.createHash('sha256').update(fs.readFileSync(arq)).digest('hex'), curto = c => c.slice(0, 7);
const listar = (pasta, dentro = '') => fs.readdirSync(path.join(pasta, dentro), { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(pasta, path.posix.join(dentro, e.name)) : [path.posix.join(dentro, e.name)]).sort();
const exportar = (arvore, destino, trabalho, ...so) => { const tar = path.join(trabalho, `${crypto.randomUUID()}.tar`); fs.mkdirSync(destino, { recursive: true }); git('archive', '-o', tar, arvore, ...so); roda(TAR, ['-x', '-f', tar, '-C', destino]); fs.rmSync(tar); };
const passo = t => console.log(`\n» ${t}`), parar = t => { throw Object.assign(new Error(t), { previsto: true }); };

// Tudo o que mudou desde a build anterior, do jogo e da casca.
function novidades(versao, anterior, ARVORE = RAIZ) {
  const secoes = (arq, desde, ate) => fs.readFileSync(arq, 'utf8').split(/^(?=## )/m).filter(s => { const v = topo(s); return v && compara(v, ate) <= 0 && (desde ? compara(v, desde) > 0 : v === ate); }).map(s => s.trim().replace(/^## ([\d.]+) \|\s*([^|]*?)\s*\|\s*(.*)$/m, '### $1: $3 ($2)').replace(/^### (Adicionado|Ajustado|Corrigido|Removido)$/gm, '**$1**')).join('\n\n');
  const jogo = secoes(path.join(ARVORE, 'CHANGELOG.md'), anterior?.versao, versao), concha = secoes(path.join(__dirname, 'CHANGELOG.md'), anterior?.casca, casca.version);
  return `# Terravéu ${versao} para Windows\n\nCasca desktop ${casca.version}. ${anterior ? `Mudanças desde a build ${anterior.versao} (casca ${anterior.casca}).` : 'Primeira build registrada.'}\n\n## Jogo\n\n${jogo || 'Sem mudanças.'}\n\n## Casca desktop\n\n${concha || 'Sem mudanças.'}\n`;
}
const registradas = () => !fs.existsSync(BUILDS) ? [] : fs.readdirSync(BUILDS).filter(n => !n.startsWith('.')).flatMap(n => { try { return [JSON.parse(fs.readFileSync(path.join(BUILDS, n, 'manifesto.json'), 'utf8'))]; } catch { return []; } });

// ZIP, conferência do ZIP e manifesto de uma pasta já empacotada.
function fechar(pasta, dados, trabalho) {
  const nome = 'Terraveu-win32-x64', arquivos = listar(path.join(pasta, nome)).map(a => ({ caminho: a, bytes: fs.statSync(path.join(pasta, nome, a)).size, sha256: sha(path.join(pasta, nome, a)) }));
  const zip = `Terraveu-${dados.versao}-desktop.${dados.casca}-win-x64.zip`; roda(TAR, ['-a', '-c', '-f', path.join(pasta, zip), '-C', pasta, nome]);
  const volta = path.join(trabalho, 'zip'); fs.mkdirSync(volta); roda(TAR, ['-x', '-f', path.join(pasta, zip), '-C', volta]);
  const lidos = listar(path.join(volta, nome)); if (lidos.length !== arquivos.length || arquivos.some(a => sha(path.join(volta, nome, a.caminho)) !== a.sha256)) parar('O ZIP não reproduz os arquivos empacotados.');
  fs.writeFileSync(path.join(pasta, 'manifesto.json'), JSON.stringify({ ...dados, zip: { nome: zip, bytes: fs.statSync(path.join(pasta, zip)).size, sha256: sha(path.join(pasta, zip)) }, arquivos }, null, 2) + '\n');
}

// Uma build por vez, manual ou automática. O Windows solta o nome sozinho se o processo morrer.
const travar = () => new Promise((certo, errado) => { const s = net.createServer().once('error', () => errado(Object.assign(new Error('Outro release está em andamento.'), { previsto: true, codigo: 75 }))).listen('\\\\.\\pipe\\terraveu-release-' + crypto.createHash('sha256').update(BUILDS.toLowerCase()).digest('hex').slice(0, 12), () => certo(s)); });

// O que um commit da main precisa cumprir para ser empacotado sem ninguém olhando. Devolve o motivo da recusa.
function recusa(alvo) {
  const versao = topo(git('show', alvo + ':CHANGELOG.md')); if (!/^\d+\.\d+\.\d+$/.test(versao || '')) return 'o topo do CHANGELOG.md não tem uma versão no formato 1.2.3';
  // A casca pode estar na main, desde que seja a mesma que já roda aqui.
  const mesmaCasca = passa('cat-file', '-e', alvo + ':desktop') && git('rev-parse', alvo + ':desktop') === git('rev-parse', 'HEAD:desktop');
  let total = 0; for (const linha of git('ls-tree', '-r', '-l', '-z', alvo).split('\0').filter(Boolean)) {
    const [, modo, tam, nome] = /^(\d+) \w+ \w+ +(\S+)\t([\s\S]+)$/.exec(linha); total += +tam || 0;
    if (!['100644', '100755'].includes(modo)) return `o commit traz um atalho ou submódulo: ${nome}`;
    // Nomes que o Windows leria de outro jeito (desktop., DESKTO~1) poderiam cair em cima da casca.
    if (!nome.split('/').every(p => /^\.?[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$/.test(p))) return `nome de arquivo fora do padrão: ${JSON.stringify(nome)}`;
    if (/^(desktop|node_modules)(\/|$)/i.test(nome) && !(mesmaCasca && nome.startsWith('desktop/'))) return `o commit mexe em ${nome.split('/')[0]}/, que é da casca`;
  }
  if (total > 200e6) return 'o commit é grande demais'; const base = registradas().sort((a, b) => compara(b.versao, a.versao))[0]; if (!base) return 'não há build anterior para comparar';
  if (git('rev-parse', alvo + ':montar.cjs') !== git('rev-parse', base.commitJogo + ':montar.cjs')) return 'o montar.cjs mudou, e ele roda neste computador';
  return '';
}

// Testa e fecha a build. Só aqui surge a pasta definitiva. ARVORE tem o jogo oficial e a casca.
async function concluir({ versao, alvo, html, ARVORE, trabalho, parcial, final, extra }) {
  passo('Empacotando'); fs.mkdirSync(parcial, { recursive: true }); const pasta = await require('./empacotar.cjs')(parcial, versao, ARVORE, trabalho);
  const dentro = require('@electron/asar').extractFile(path.join(pasta, 'resources', 'app.asar'), path.join('jogo', 'terraveu.html')); if (crypto.createHash('sha256').update(dentro).digest('hex') !== html) parar('O jogo dentro do EXE não é o oficial.');
  console.log('O terraveu.html dentro do EXE é o oficial, byte a byte.');

  passo('Testando o EXE, sem abrir janela'); let saida; try { saida = roda(process.execPath, ['teste-exe.mjs', path.join(trabalho, 'teste'), path.join(pasta, 'Terraveu.exe')], path.join(ARVORE, 'desktop')); } catch (e) { parar('O EXE não passou no teste:\n' + (e.stdout || '') + (e.stderr || '')); } console.log(saida.trim());

  passo('Gerando ZIP, manifesto e novidades'); const anterior = registradas().filter(m => compara(m.versao, versao) < 0 || m.versao === versao && compara(m.casca, casca.version) < 0).sort((a, b) => compara(b.versao, a.versao) || compara(b.casca, a.casca))[0];
  fechar(parcial, { versao, commitJogo: alvo, casca: casca.version, commitCasca: git('rev-parse', 'HEAD'), electron: casca.devDependencies.electron, criadaEm: new Date().toISOString(), htmlSha256: html, ...extra }, trabalho);
  fs.writeFileSync(path.join(parcial, 'NOVIDADES.md'), novidades(versao, anterior, ARVORE));
  // O nome definitivo só aparece com tudo pronto. O EXE testado pode demorar a soltar os arquivos.
  for (let i = 0; ; i++) try { fs.renameSync(parcial, final); break; } catch (e) { if (i > 40 || fs.existsSync(final)) throw e; await new Promise(f => setTimeout(f, 500)); }
  console.log(`\nPronto: Terravéu ${versao}, casca ${casca.version}\n  ${path.join(final, 'Terraveu-win32-x64', 'Terraveu.exe')}`);
}

async function automatico(alvo) {
  if (!/^[0-9a-f]{40}$/.test(alvo || '')) parar('Falta o commit.'); const motivo = recusa(alvo); if (motivo) parar(`Precisa de um release manual: ${motivo}.`);
  const versao = topo(git('show', alvo + ':CHANGELOG.md')), nome = `${versao}-desktop.${casca.version}`, final = path.join(BUILDS, nome), parcial = path.join(BUILDS, `.parcial-${nome}`);
  if (registradas().some(m => compara(m.versao, versao) >= 0) || fs.existsSync(final)) parar(`A versão ${versao} já tem build, ou há uma mais nova.`); const instalado = require('electron/package.json').version; if (instalado !== casca.devDependencies.electron) parar('O Electron instalado não é o da casca. Rode npm ci.');
  const trabalho = pastaTrabalho(), ARVORE = path.join(trabalho, 'arvore'), elo = path.join(ARVORE, 'desktop', 'node_modules');
  try {
    passo(`Validando a versão ${versao} (${curto(alvo)}) numa cópia temporária`); exportar(alvo, ARVORE, trabalho); const html = sha(path.join(ARVORE, 'terraveu.html'));
    roda(process.execPath, ['montar.cjs'], ARVORE); if (sha(path.join(ARVORE, 'terraveu.html')) !== html) parar('O terraveu.html publicado não corresponde ao src desse commit.'); console.log('terraveu.html confere com o src. Testes do núcleo não rodam no automático: eles executariam código da main neste computador.');
    exportar('HEAD', ARVORE, trabalho, 'desktop'); fs.symlinkSync(path.join(__dirname, 'node_modules'), elo, 'junction');
    await concluir({ versao, alvo, html, ARVORE, trabalho, parcial, final, extra: { modo: 'automatico', nucleoTestado: false } });
  } finally { fs.rmSync(elo, { force: true }); limpar(trabalho, parcial); }
}
const pastaTrabalho = () => { fs.mkdirSync(BUILDS, { recursive: true }); return fs.mkdtempSync(path.join(BUILDS, '.trabalho-')); };
const limpar = (...pastas) => { for (const p of pastas) fs.rmSync(p, { recursive: true, force: true, maxRetries: 20, retryDelay: 500 }); };

async function release(pedida) {
  passo('Conferindo a branch'); const ramo = git('rev-parse', '--abbrev-ref', 'HEAD');
  if (!['main', 'desktop-steam', 'HEAD'].includes(ramo)) parar(`Rode na main ou na desktop-steam. A atual é ${ramo}.`);
  if (git('status', '--porcelain')) parar('Há alterações sem commit. Faça o commit ou desfaça antes do release.');
  git('fetch', '--quiet', 'origin', 'main');
  // A versão é fixada aqui: o que entrar na main depois fica para o próximo release.
  const alvo = pedida ? git('log', '--first-parent', '--format=%H', 'origin/main').split('\n').find(c => topo(git('show', c + ':CHANGELOG.md')) === pedida) : git('rev-parse', 'origin/main');
  if (!alvo) parar(`A versão ${pedida} não existe na main.`); const versao = topo(git('show', alvo + ':CHANGELOG.md'));
  const nome = `${versao}-desktop.${casca.version}`, final = path.join(BUILDS, nome), parcial = path.join(BUILDS, `.parcial-${nome}`);
  console.log(`Versão oficial ${versao}, commit ${curto(alvo)}: ${git('log', '-1', '--format=%s', alvo)}`);
  if (fs.existsSync(final)) { const m = registradas().find(m => m.versao === versao && m.casca === casca.version); parar(`Esta build já existe e não será substituída:\n  ${final}\n  commit da build: ${m ? curto(m.commitJogo) : 'sem manifesto'}; commit pedido: ${curto(alvo)}${m && m.commitJogo !== alvo ? '\n  O jogo mudou sem mudar de número. Peça um número novo na main ou suba a versão em desktop/package.json.' : ''}`); }
  if (alvo !== git('rev-parse', 'HEAD') && passa('merge-base', '--is-ancestor', alvo, git('merge-base', 'HEAD', 'origin/main')) && alvo !== git('merge-base', 'HEAD', 'origin/main')) parar(`A branch já está numa versão mais nova que a ${versao}.`);

  const trabalho = pastaTrabalho();
  try {
    fs.rmSync(parcial, { recursive: true, force: true });
    passo('Validando a versão oficial numa cópia limpa'); const limpa = path.join(trabalho, 'jogo'); exportar(alvo, limpa, trabalho);
    const html = sha(path.join(limpa, 'terraveu.html')); roda(process.execPath, ['montar.cjs'], limpa); if (sha(path.join(limpa, 'terraveu.html')) !== html) parar('O terraveu.html publicado não corresponde ao src desse commit. É preciso montar o jogo de novo na main.');
    console.log(`terraveu.html confere com o src. Testes do núcleo: ${roda(process.execPath, ['teste.cjs'], limpa).match(/^ok/gm).length} certos.`);

    passo('Juntando a versão na branch'); if (passa('merge-base', '--is-ancestor', alvo, 'HEAD')) console.log('A branch já tem esse commit.');
    else { const casca0 = git('rev-parse', 'HEAD:desktop'); try { ramo === 'main' ? git('merge', '--ff-only', alvo) : git('merge', '--no-ff', '-m', `Junta o Terravéu ${versao} (${curto(alvo)}) da main`, alvo); } catch { passa('merge', '--abort'); parar('Não deu para juntar a main sem conflito. A branch voltou ao estado anterior.'); } console.log(`A branch está em ${curto(git('rev-parse', 'HEAD'))}. Nada foi enviado.`); if (git('rev-parse', 'HEAD:desktop') !== casca0) parar('A atualização trouxe uma casca nova. Confira o que mudou em desktop/, rode npm ci e repita o comando.'); }

    passo('Testando a casca'); let electron; try { electron = require('electron/package.json').version; } catch {}
    if (electron !== casca.devDependencies.electron) execFileSync('npm ci', { cwd: __dirname, shell: true, stdio: 'inherit' });
    console.log(`Salvamento: ${roda(process.execPath, ['teste.cjs'], __dirname).match(/^ok/gm).length} certos.`);

    // O jogo empacotado sai da branch, que tem de estar igual ao commit oficial.
    if (!passa('diff', '--quiet', alvo, '--', ':/', ':(exclude,top)desktop')) parar(`O jogo está diferente do commit ${curto(alvo)} da main. A casca não pode alterar o jogo.`);
    await concluir({ versao, alvo, html, ARVORE: RAIZ, trabalho, parcial, final, extra: { modo: 'manual', nucleoTestado: true } });
  } finally { limpar(trabalho, parcial); }
}

// Empacota o checkout atual, sem exigir que ele esteja na main. Nunca grava na pasta das builds oficiais.
async function daqui() {
  if (!process.env.TERRAVEU_BUILDS) parar('Defina TERRAVEU_BUILDS com uma pasta de teste: esta build não é oficial.'); if (git('status', '--porcelain')) parar('Há alterações sem commit.');
  const alvo = git('rev-parse', 'HEAD'), versao = topo(git('show', 'HEAD:CHANGELOG.md')), nome = `${versao}-desktop.${casca.version}`, final = path.join(BUILDS, nome), parcial = path.join(BUILDS, `.parcial-${nome}`); if (fs.existsSync(final)) parar(`Esta build já existe: ${final}`);
  const trabalho = pastaTrabalho(); try {
    passo(`Conferindo o checkout ${curto(alvo)}, versão ${versao}`); const html = sha(path.join(RAIZ, 'terraveu.html')), copia = path.join(trabalho, 'conferencia.html'); roda(process.execPath, ['montar.cjs', copia]); if (sha(copia) !== html) parar('O terraveu.html não corresponde ao src. Rode node montar.cjs e faça o commit.');
    console.log(`terraveu.html confere com o src. Núcleo: ${roda(process.execPath, ['teste.cjs']).match(/^ok/gm).length} certos. Salvamento: ${roda(process.execPath, ['teste.cjs'], __dirname).match(/^ok/gm).length} certos.`);
    await concluir({ versao, alvo, html, ARVORE: RAIZ, trabalho, parcial, final, extra: { modo: 'daqui', nucleoTestado: true } });
  } finally { limpar(trabalho, parcial); }
}

module.exports = { fechar, novidades, recusa, registradas, compara, topo, git, passa, curto, BUILDS, RAIZ, SISTEMA };
if (require.main === module) (async () => {
  const [a, b] = process.argv.slice(2), trava = await travar(); try {
    // Com a trava na mão, qualquer pasta pela metade é sobra de uma build interrompida.
    if (fs.existsSync(BUILDS)) limpar(...fs.readdirSync(BUILDS).filter(n => /^\.(parcial|trabalho)-/.test(n)).map(n => path.join(BUILDS, n)));
    await (a === '--automatico' ? automatico(b) : a === '--daqui' ? daqui() : release(a));
  } finally { trava.close(); }
})().catch(e => { console.error('\nRelease interrompido. ' + (e.previsto ? e.message : e.stack)); process.exit(e.codigo || 1); });
