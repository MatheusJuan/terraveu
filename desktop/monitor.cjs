// Vigia a main e gera a build quando sai uma versão oficial nova. Só neste computador: nada é enviado.
// Uso: npm run monitor -- ligar | desligar | estado | conferir (olha agora, sem gerar) | verificar (o que o agendador chama)
const fs = require('node:fs'), net = require('node:net'), os = require('node:os'), path = require('node:path'), { execFileSync, spawn } = require('node:child_process');
const { recusa, registradas, compara, topo, git, passa, curto, BUILDS, RAIZ, SISTEMA } = require('./release.cjs');

const ORIGEM = 'https://github.com/MatheusJuan/terraveu.git', TAREFA = 'Terraveu builds locais', CADA_MIN = 30, TEMPO_MAX = 15 * 60e3, TENTATIVAS = 2;
const LIMITE = { cpu: 60, ramGB: 2, discoGB: 30, outroCpu: 25 };
const PASTA = path.join(BUILDS, '.monitor'), ESTADO = path.join(PASTA, 'estado.json'), REGISTRO = path.join(PASTA, 'monitor.log'), VISTO = 'refs/terraveu-monitor/main', NOVO = 'refs/terraveu-monitor/novo';
const dorme = ms => new Promise(f => setTimeout(f, ms)), quieto = { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] };
const ler = () => { try { return JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch { return {}; } };
const gravar = e => { fs.mkdirSync(PASTA, { recursive: true }); fs.writeFileSync(ESTADO + '.tmp', JSON.stringify(e, null, 2)); fs.renameSync(ESTADO + '.tmp', ESTADO); };
function anotar(t) { fs.mkdirSync(PASTA, { recursive: true }); try { if (fs.statSync(REGISTRO).size > 512e3) fs.writeFileSync(REGISTRO, fs.readFileSync(REGISTRO, 'utf8').slice(-256e3)); } catch {} fs.appendFileSync(REGISTRO, `${new Date().toLocaleString('sv-SE')}  ${t}\n`); }
const cascaAtual = () => passa('diff', '--quiet', 'HEAD', '--', ':(top)desktop') && !git('status', '--porcelain', '--', ':(top)desktop') ? git('rev-parse', 'HEAD:desktop') : 'alterada';

// Motivos para deixar a build para depois. Vazio: a máquina está livre.
async function ocupado() {
  const m = [], porta = p => new Promise(f => { const s = net.connect({ port: p, host: '127.0.0.1', timeout: 800 }, () => { s.destroy(); f(true); }); s.on('error', () => f(false)); s.on('timeout', () => { s.destroy(); f(false); }); });
  const d = fs.statfsSync(BUILDS), disco = d.bavail * d.bsize / 2 ** 30; if (disco < LIMITE.discoGB) m.push(`disco com ${disco.toFixed(0)} GB livres (mínimo ${LIMITE.discoGB})`);
  const soma = () => os.cpus().reduce((s, c) => { const t = c.times; return [s[0] + t.idle, s[1] + t.idle + t.user + t.nice + t.sys + t.irq]; }, [0, 0]);
  // Programas pesados de cada pessoa: um nome de processo por linha em .monitor/adiar-com.txt (aceita *). Sem o arquivo, só valem os limites da máquina.
  let outros = []; try { outros = fs.readFileSync(path.join(PASTA, 'adiar-com.txt'), 'utf8').split(/\r?\n/).map(t => t.trim()).filter(t => /^[\w.-]+\*?$/.test(t)); } catch {}
  const ps = JSON.parse(execFileSync(SISTEMA + 'WindowsPowerShell\\v1.0\\powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `$g={[double]((Get-Process ${outros.join(',') || 'nenhum-programa'} -ErrorAction SilentlyContinue|Measure-Object CPU -Sum).Sum)};$a=&$g;Start-Sleep 5;$b=&$g;@{bateria=[bool](Get-CimInstance Win32_Battery|Where-Object BatteryStatus -eq 1);outro=($b-$a)/5*100;jogo=@(Get-Process Terraveu -ErrorAction SilentlyContinue).Count}|ConvertTo-Json -Compress`], quieto));
  if (ps.bateria) m.push('notebook na bateria'); if (ps.jogo) m.push('o Terravéu está aberto'); if (ps.outro > LIMITE.outroCpu) m.push('outro programa pesado trabalhando');
  const a = soma(); await dorme(12e3); const b = soma(), cpu = 100 * (1 - (b[0] - a[0]) / (b[1] - a[1])); if (cpu > LIMITE.cpu) m.push(`processador em ${cpu.toFixed(0)}% (máximo ${LIMITE.cpu}%)`);
  const ram = os.freemem() / 2 ** 30; if (ram < LIMITE.ramGB) m.push(`memória livre de ${ram.toFixed(1)} GB (mínimo ${LIMITE.ramGB})`);
  for (const p of [9379, 9479]) if (await porta(p)) m.push('outro teste do Terravéu em andamento');
  return m;
}
// Roda o release automático à parte, com saída em arquivo e tempo máximo. Encerra só a própria árvore de processos.
const gerar = (alvo, versao) => new Promise(f => {
  const arq = path.join(PASTA, `build-${versao}-${curto(alvo)}.log`), log = fs.openSync(arq, 'a'), p = spawn(process.execPath, [path.join(__dirname, 'release.cjs'), '--automatico', alvo], { cwd: __dirname, windowsHide: true, stdio: ['ignore', log, log] });
  const t = setTimeout(() => { try { execFileSync(SISTEMA + 'taskkill.exe', ['/PID', String(p.pid), '/T', '/F'], quieto); } catch {} }, TEMPO_MAX);
  p.on('exit', codigo => { clearTimeout(t); fs.closeSync(log); f({ codigo: codigo ?? 1, arq }); });
});

// Uma consulta. Devolve { situacao, texto }. Os testes trocam a origem, a medição e a geração por dublês.
async function verificar({ origem = ORIGEM, so = false, medir = ocupado, fazer = gerar } = {}) {
  const e = ler(), fim = (situacao, texto, mais = {}) => { const mudou = e.texto !== texto; Object.assign(e, { situacao, texto, em: new Date().toISOString() }, mais); if (!so) { gravar(e); if (mudou || situacao === 'gerada') anotar(`${situacao}: ${texto}`); } return { situacao, texto }; };
  try {
    if (!e.casca && !so) return fim('desligado', 'rode "ligar" primeiro');
    if (e.casca && cascaAtual() !== e.casca) return fim('pausado', 'a pasta desktop mudou desde que o monitor foi ligado; confira e rode "ligar" de novo');
    const feita = registradas().sort((a, b) => compara(b.versao, a.versao))[0]; if (!feita) return fim('pausado', 'não há build anterior registrada');
    try { git('-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', '--no-tags', '--no-write-fetch-head', origem, `+refs/heads/main:${NOVO}`); } catch { return fim('sem resposta', 'não consegui consultar a main; tento de novo na próxima'); }
    const alvo = git('rev-parse', NOVO), antes = passa('rev-parse', '--verify', '--quiet', VISTO) ? git('rev-parse', VISTO) : feita.commitJogo;
    if (!passa('merge-base', '--is-ancestor', antes, alvo)) return fim('precisa de você', `o histórico da main foi reescrito (${curto(antes)} não está mais em ${curto(alvo)})`);
    if (!so) git('update-ref', VISTO, alvo);
    const versao = topo(git('show', alvo + ':CHANGELOG.md')) || '';
    if (/^\d+\.\d+\.\d+$/.test(versao) && compara(versao, feita.versao) <= 0) return fim('em dia', `a main está na ${versao} (${curto(alvo)}) e a build ${feita.versao} já existe`, { pendente: null });
    const motivo = recusa(alvo), pendente = { versao, commit: alvo, desde: e.pendente?.versao === versao ? e.pendente.desde : new Date().toISOString() }; if (motivo) return fim('precisa de você', `versão ${versao || '?'} (${curto(alvo)}): ${motivo}. Confira e rode npm run release`, { pendente });
    // Só depois de duas consultas com o mesmo commit: quem publica costuma corrigir em seguida.
    if (e.pendente?.commit !== alvo && !so) return fim('nova versão', `${versao} (${curto(alvo)}); se nada mudar, gero na próxima consulta`, { pendente });
    const n = e.tentativas?.[alvo] || 0; if (n >= TENTATIVAS) return fim('precisa de você', `a ${versao} (${curto(alvo)}) falhou ${n} vezes; veja ${e.ultimoLog}`, { pendente });
    const m = await medir(); if (m.length) return fim('adiada', `${versao} (${curto(alvo)}) espera a máquina: ${m.join('; ')}`, { pendente });
    if (so) return fim('geraria', `${versao} (${curto(alvo)})`);
    anotar(`gerando ${versao} (${curto(alvo)})`); const r = await fazer(alvo, versao);
    if (r.codigo === 0) return fim('gerada', `${versao} (${curto(alvo)})`, { pendente: null, ultimoLog: r.arq, ultimaBuild: { versao, commit: alvo, em: new Date().toISOString() } });
    if (r.codigo === 75) return fim('adiada', `${versao}: outro release em andamento`, { pendente });
    const depois = await medir(); if (depois.length) return fim('adiada', `${versao}: a máquina ficou ocupada durante a build (${depois.join('; ')})`, { pendente, ultimoLog: r.arq });
    return fim('falhou', `${versao} (${curto(alvo)}), tentativa ${n + 1} de ${TENTATIVAS}; veja ${r.arq}`, { pendente, ultimoLog: r.arq, tentativas: { [alvo]: n + 1 } });
  } catch (x) { return fim('erro', String(x.message).split('\n')[0]); }
}

const schtasks = (...a) => execFileSync(SISTEMA + 'schtasks.exe', a, quieto);
const ligado = () => { try { schtasks('/Query', '/TN', TAREFA); return true; } catch { return false; } };
function ligar() {
  const casca = cascaAtual(); if (casca === 'alterada') throw new Error('Há alterações sem commit na pasta desktop.'); const feita = registradas().sort((a, b) => compara(b.versao, a.versao))[0]; if (!feita) throw new Error('Gere uma build com npm run release antes.');
  const x = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), conta = `${process.env.USERDOMAIN}\\${os.userInfo().username}`, inicio = new Date(Date.now() + 2 * 60e3 - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 19), xml = path.join(PASTA, 'tarefa.xml');
  fs.mkdirSync(PASTA, { recursive: true }); fs.writeFileSync(xml, '\ufeff' + `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
<RegistrationInfo><Description>Gera a build local do Terravéu quando sai uma versão nova. Desligar: npm run monitor -- desligar</Description></RegistrationInfo>
<Triggers><TimeTrigger><Repetition><Interval>PT${CADA_MIN}M</Interval></Repetition><StartBoundary>${inicio}</StartBoundary><Enabled>true</Enabled></TimeTrigger></Triggers>
<Principals><Principal id="Author"><UserId>${x(conta)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
<Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><RunOnlyIfNetworkAvailable>true</RunOnlyIfNetworkAvailable><Hidden>true</Hidden><WakeToRun>false</WakeToRun><ExecutionTimeLimit>PT25M</ExecutionTimeLimit><Priority>7</Priority></Settings>
<Actions Context="Author"><Exec><Command>${x(SISTEMA + 'conhost.exe')}</Command><Arguments>${x(`--headless "${process.execPath}" "${__filename}" verificar`)}</Arguments><WorkingDirectory>${x(__dirname)}</WorkingDirectory></Exec></Actions>
</Task>`, 'utf16le');
  schtasks('/Create', '/TN', TAREFA, '/XML', xml, '/F'); fs.rmSync(xml);
  if (!passa('rev-parse', '--verify', '--quiet', VISTO)) git('update-ref', VISTO, feita.commitJogo); gravar({ ...ler(), casca, situacao: 'ligado', texto: 'esperando a primeira consulta' }); anotar('monitor ligado');
}
function desligar() { if (ligado()) schtasks('/Delete', '/TN', TAREFA, '/F'); if (fs.existsSync(ESTADO)) gravar({ ...ler(), casca: null, situacao: 'desligado', texto: 'monitor desligado' }); anotar('monitor desligado'); }
function estado() {
  const e = ler(), h = t => t ? new Date(t).toLocaleString('pt-BR') : 'nunca', builds = registradas().sort((a, b) => compara(b.versao, a.versao));
  return [`Monitor: ${ligado() ? `ligado, a cada ${CADA_MIN} minutos` : 'desligado'}`, `Última consulta: ${h(e.em)}`, `Situação: ${e.situacao || '-'}: ${e.texto || '-'}`, e.pendente && `Esperando: ${e.pendente.versao}, desde ${h(e.pendente.desde)}`, `Builds prontas: ${builds.map(b => b.versao + (b.modo === 'automatico' ? ' (automática)' : '')).join(', ') || 'nenhuma'}`, `Registro: ${REGISTRO}`].filter(Boolean).join('\n');
}

module.exports = { verificar, PASTA, ESTADO };
if (require.main === module) (async () => {
  const acao = process.argv[2] || 'estado';
  if (acao === 'verificar') await verificar(); else if (acao === 'conferir') { const r = await verificar({ so: true }); console.log(`${r.situacao}: ${r.texto}`); }
  else if (acao === 'ligar') { ligar(); console.log(estado()); } else if (acao === 'desligar') { desligar(); console.log(estado()); } else if (acao === 'estado') console.log(estado());
  else { console.error('Use: ligar, desligar, estado, conferir'); process.exitCode = 1; }
})().catch(e => { try { anotar('erro: ' + e.message); } catch {} console.error(e.message); process.exitCode = 1; });
