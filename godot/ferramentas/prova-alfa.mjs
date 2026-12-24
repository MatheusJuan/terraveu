// O executável da alfa pelo caminho de quem joga: menu, criar mundo, acordar, andar, olhar, quebrar, recolher, pôr, mochila, terceira pessoa, pausar, salvar e sair, fechar, abrir de novo e continuar.
// Teclado e mouse chegam à janela pelo Windows, numa área de trabalho à parte (mesa.ps1). Não cobre o mouse preso no jogo, a perda de foco nem o som.
//   node godot/ferramentas/prova-alfa.mjs <executável> [pasta das fotos]
import fs from 'node:fs'; import path from 'node:path'; import readline from 'node:readline'; import { GODOT } from './comum.mjs'; import { rodar } from './abrir-godot.mjs';
const exe = path.resolve(process.argv[2]), S = path.join(GODOT, 'saida/prova-alfa', String(Date.now())), dorme = ms => new Promise(f => setTimeout(f, ms)), falhas = []; fs.mkdirSync(S, { recursive: true });
const confere = (n, ok, info) => { console.log(ok ? 'ok    ' : 'FALHOU', n, info === undefined ? '' : JSON.stringify(info)?.slice(0, 220)); if (!ok) falhas.push(n); return ok; };
async function sessao(faz) {
  let est = null; const fila = [], resto = [];
  const { codigo } = await rodar({ exe, mostra: false, limite: 110, args: ['--teste', '--relato', '--qualidade=baixa', '--pasta=' + S.replace(/\\/g, '/') + '/salvo'], quando: p => {
    readline.createInterface({ input: p.stdout }).on('line', l => { if (l[0] === '@') est = JSON.parse(l.slice(1)); else if (l.startsWith('mesa: feito')) fila.shift()?.(); else if (l.startsWith('tecla ')) ouvidas.push(l.slice(6)); else resto.push(l); }); p.stderr.on('data', d => resto.push(String(d)));
    (async () => {
      while (!est) await dorme(50); const manda = c => new Promise(f => { fila.push(f); p.stdin.write(c + '\n'); });
      const m = { manda, get e() { return est; }, ate: async (f, seg = 8) => { for (let i = 0; i < seg * 20; i++) { try { if (f(est)) return true; } catch {} await dorme(50); } return false; }, tecla: async (k, ms = 70) => { await manda('desce ' + k); await dorme(ms); await manda('sobe ' + k); await dorme(120); },
        clica: async t => { if (!await m.ate(e => e.botoes.some(b => b[0].startsWith(t)))) return confere('botão ' + t, false, est.botoes.map(b => b[0])); await dorme(350); const b = est.botoes.find(b => b[0].startsWith(t)); await manda(`move ${b[1]} ${b[2]}`); await dorme(80); await manda('aperta 1'); await dorme(60); await manda('solta 1'); await dorme(200); return true; } };
      try { await faz(m); } catch (e) { confere('roteiro sem erro', false, e.stack); } await manda('fecha'); p.stdin.end();
    })();
  } }); const erros = resto.join('\n').match(/.*(SCRIPT ERROR|^ERROR).*/gm) || []; confere('fecha pelo X e sai com 0', codigo === 0, codigo); confere('sem erro no registro', !erros.length, [...new Set(erros)].slice(0, 4)); return est;
}
let antes, ouvidas = []; const resto_teclas = () => ouvidas.splice(0);
await sessao(async m => {
  confere('abre no menu', await m.ate(e => e.estado === 'menu'), m.e.botoes.map(b => b[0])); await m.clica('Jogar'); await m.clica('Criar mundo'); await m.clica('Criar e entrar');
  confere('o mundo novo abre', await m.ate(e => e.pronto && e.p, 40), m.e.estado); if (m.e.estado === 'historia') await m.clica('Acordar'); confere('começa a jogar', await m.ate(e => e.estado === 'jogo'), m.e.estado); await dorme(600);
  confere('fica de pé no chão', await m.ate(e => e.chao)); const a = [...m.e.p]; await m.manda('desce W'); await m.manda('desce Espaco'); await dorme(1200); await m.manda('sobe Espaco'); await m.manda('sobe W'); await dorme(500); confere('W anda, com Espaço para subir degrau', Math.hypot(m.e.p[0] - a[0], m.e.p[2] - a[2]) > 1, [a, m.e.p]);
  confere('um toque de Espaço não liga o jetpack', !m.e.jato, resto_teclas()); await m.ate(e => e.chao, 15); await m.manda('move 640 360'); await dorme(250); const g = m.e.yaw, o = m.e.pit; await m.manda('move 700 560'); confere('mouse olha', await m.ate(e => e.pit < o - .2 && e.yaw !== g), [o, m.e.pit]);
  let y = 560; while (m.e.pit > -1.1 && y < 1400) { y += 60; await m.manda(`move 700 ${y}`); await dorme(120); } confere('o chão entra na mira', await m.ate(e => e.alvo), m.e.alvo);
  let x = 700; while (!m.e.mole && x < 3600) { x += 90; await m.manda(`move ${x} ${y}`); await dorme(220); } confere('há chão que a ferramenta inicial quebra', m.e.mole, m.e.alvo); const alvo = m.e.alvo; await m.manda('aperta 1'); const caiu = await m.ate(e => String(e.alvo?.slice(0, 3)) !== String(alvo.slice(0, 3)), 14); /* contar trocas não serve: na cratera da cápsula o lugar já conta como trocado */ const como = [m.e.bicho, m.e.quebra, m.e.alvo]; await m.manda('solta 1'); confere('segurar o botão quebra o bloco', caiu, [alvo, ...como]); confere('o bloco vai para a mochila', await m.ate(e => e.inv.slice(1).some(Boolean), 6), [m.e.inv, m.e.soltos]);
  const i = m.e.inv.findIndex((s, k) => k && s && s[2] && !/semente|muda|graos/.test(s[0])); if (!confere('há um bloco para pôr', i > 0, m.e.inv)); else { await m.tecla(String(i + 1)); confere('o número escolhe o espaço', m.e.sel === i, m.e.sel); const n = m.e.inv[i][1], t = m.e.trocas; let pos = false; for (let k = 0; k < 8 && !pos; k++) { await m.manda(`move ${x + k * 90} ${y - 170}`); await dorme(250); await m.manda('aperta 2'); await dorme(80); await m.manda('solta 2'); pos = await m.ate(e => (e.inv[i]?.[1] ?? 0) < n, 1); } confere('o botão direito põe o bloco', pos, [t, m.e.trocas]); }
  await m.tecla('E'); confere('E abre a mochila', await m.ate(e => e.estado === 'tela' && e.tela), m.e.tela); await m.tecla('E'); confere('E fecha', await m.ate(e => e.estado === 'jogo')); await m.tecla('J'); confere('J abre o diário', await m.ate(e => e.tela === 'diario')); await m.tecla('J'); await m.ate(e => e.estado === 'jogo');
  await m.tecla('M'); confere('M abre o mapa', await m.ate(e => e.tela === 'mapa')); await m.tecla('M'); await m.ate(e => e.estado === 'jogo'); await m.tecla('V'); confere('V mostra o corpo', await m.ate(e => e.vista > 0), m.e.vista); await m.tecla('V'); await m.tecla('V'); await m.ate(e => !e.vista);
  await m.ate(e => e.chao); await dorme(400); await m.tecla('Esc'); confere('Esc pausa', await m.ate(e => e.estado === 'pausa')); await dorme(300); antes = structuredClone(m.e); await m.clica('Salvar e sair'); confere('volta ao menu', await m.ate(e => e.estado === 'menu')); confere('nada falta', !m.e.faltas.length, m.e.faltas);
});
confere('o mundo ficou gravado', fs.readdirSync(path.join(S, 'salvo'), { recursive: true }).length > 0, fs.readdirSync(path.join(S, 'salvo'), { recursive: true }));
await sessao(async m => {
  await m.ate(e => e.estado === 'menu'); await m.clica('Jogar'); await dorme(500); const b = m.e.botoes.map(b => b[0]); confere('importar e exportar mundos à vista', ['Importar', 'Exportar'].every(t => b.some(x => x.startsWith(t))), b); await m.clica(b.find(t => /Mundo novo/.test(t)) ?? b.find(t => /^(Entrar|Jogar|Continuar)/.test(t)) ?? 'Mundo novo'); confere('o mundo salvo abre', await m.ate(e => e.pronto && e.p && e.estado === 'jogo', 40), [b, m.e.estado]); await dorme(400);
  confere('no mesmo lugar', m.e.p.every((v, i) => Math.abs(v - antes.p[i]) < .6), [antes.p, m.e.p]); confere('com a mesma mochila', JSON.stringify(m.e.inv) === JSON.stringify(antes.inv), m.e.inv); confere('com as mesmas trocas', m.e.trocas >= antes.trocas, [antes.trocas, m.e.trocas]);
});
// Dois jeitos de sair que já derrubaram o programa: com o cenário do menu carregando, e pelo botão.
console.log('fechar assim que abre:'); await sessao(async () => {});
console.log('sair pelo botão do menu:'); await sessao(async m => { await m.ate(e => e.estado === 'menu'); await dorme(1500); await m.clica('Sair do jogo'); await dorme(1500); });
console.log(falhas.length ? falhas.length + ' falha(s): ' + falhas.join('; ') : 'executável da alfa: tudo certo'); process.exit(falhas.length ? 1 : 0);
