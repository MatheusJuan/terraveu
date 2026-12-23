// Testes dos inimigos do Véu. O jogo inteiro roda no Node, sem navegador (laboratorio/fenix/nodo.mjs). Imagem e desempenho são do navegador.
//   node teste-inimigos.mjs            tudo; ou só uma ou mais: node teste-inimigos.mjs desligado vigia
import { createRequire } from 'node:module'; import { jogo } from './laboratorio/fenix/nodo.mjs';
const PARTES = {}, falhas = [], confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, typeof info === 'string' ? info : JSON.stringify(info)); if (!ok) falhas.push(nome); }, T = await jogo(), { J, Nucleo: N } = T, B = N.B, DT = 1 / 60, TODOS = ['vigia', 'vulto', 'cisma', 'arauto'].filter(k => T.MOB[k]);
// Arena: laje de pedra no ar, à noite, com o jogador no meio olhando para o norte.
const Y = 100; let feita = false;
async function arena({ dif = 1, criativo = false } = {}) {
  if (!feita) { T.mundo(2024); T.perto(0, 0, 3); for (let x = -34; x <= 34; x++) for (let z = -34; z <= 34; z++) { T.por(x, Y - 1, z, B.pedra, false); for (let y = Y; y < Y + 12; y++) if (J.m.get(x, y, z)) T.por(x, y, z, 0, false); } feita = true; }
  J.dif = dif; J.criativo = criativo; J.t = .75; T.R.dia = 0; T.R.noite = 1; J.mobs.length = J.solto.length = J.proj.length = 0; T.MG.ativas.length = 0; Object.assign(J.j, { p: [.5, Y, .5], v: [0, 0, 0], yaw: 0, pit: 0, vida: 20, fome: 20, inv0: 0, pico: Y, agacha: false }); J.estado = 'jogo'; J.tecla = {}; J.j.inv.fill(null); return J;
}
const nasce = (t, x, z, y = Y) => { const m = T.criarMob(t, [x, y, z]); m.meu = true; m.yaw = m.alvoYaw = Math.atan2(x - J.j.p[0], z - J.j.p[2]); return m; };
// O jogo continua sorteando hostis: no teste, só fica quem ele pôs.
const soMeus = () => { J.mobs = J.mobs.filter(m => m.meu || TODOS.includes(m.t)); };
// Anda até a condição valer ou o tempo acabar. cada: chamado antes de cada quadro. O jogador fica onde o teste o pôs.
function anda(seg, { ate, cada, fixo = true } = {}) { const p = [...J.j.p]; for (let i = 0; i < seg * 60; i++) { if (ate?.()) return i * DT; cada?.(i * DT); if (fixo && !cada) { J.j.p = [...p]; J.j.v = [0, 0, 0]; } J.t = .75; T.R.dia = 0; T.R.noite = 1; T.simular(1); soMeus(); } return ate ? null : seg; }
const muro = (x, z, id = B.pedra, alt = 3) => { for (let y = Y; y < Y + alt; y++) T.por(x, y, z, id, false); };

PARTES.desligado = async () => {
  const req = createRequire(import.meta.url), FR = req('./src/frentes.js'); req('./src/nucleo.js');
  confere('nenhum bloco, item ou textura nova', !FR.some(f => /inimigo/.test(f.nome)) && N.blocos.length === 256 && N.TEX.length <= 234, `${N.blocos.length} blocos, ${N.TEX.length} texturas`);
  confere('por padrão ninguém nasce, aparece no diário ou ganha ovo', !T.IN_NO_JOGO.length && TODOS.every(k => !Object.keys(T.MOB).includes(k) && !Object.keys(T.BICHOS).includes(k) && !N.itens['ovo_' + k] && T.MOB[k].nasce({ escuro: true, caverna: false, ceu: 15, base: B.pedra }) === 0), TODOS.join());
  await arena(); const visto = new Set(); for (let i = 0; i < 1500; i++) { J.mobs.length = 0; T.povoar(); for (const m of J.mobs) visto.add(m.t); } confere('mil e quinhentos sorteios à noite, e nenhum deles', !TODOS.some(k => visto.has(k)), [...visto].join());
};

PARTES.vigia = async () => {
  await arena(); let m = nasce('vigia', .5, -10); const p0 = [...m.p]; confere('acorda ao ver o jogador e começa a mirar', anda(3, { ate: () => m.fz === 'mira' }) !== null, m.fz);
  const t1 = anda(4, { ate: () => m.fz === 'trava' }), t2 = anda(2, { ate: () => m.fz === 'dispara' }); anda(.3); confere('avisa por mais de 1,5 s, e o feixe acerta quem fica parado', t1 + t2 > 1.5 && J.j.vida < 20, { mira: +t1.toFixed(2), trava: +t2.toFixed(2), vida: +J.j.vida.toFixed(1) });
  anda(1, { ate: () => m.fz === 'esfria' }); const des = anda(6, { ate: () => m.fz === 'mira' }); confere('depois do tiro, mais de 2 s sem mirar', des > 2, +des.toFixed(2)); confere('nunca sai do lugar', m.p[0] === p0[0] && m.p[2] === p0[2] && Math.abs(m.p[1] - Y) < .02, m.p);
  // Sair da linha quando ela trava: andando, sem correr.
  await arena(); m = nasce('vigia', .5, -10); anda(6, { ate: () => m.fz === 'trava' }); const x0 = J.j.p[0]; anda(1.5, { cada: () => { J.j.p[0] += 4.3 * DT; } }); confere('sair da linha andando, depois da trava, resolve', J.j.vida === 20 && J.j.p[0] - x0 > 2, J.j.vida);
  // Um bloco no meio.
  await arena(); m = nasce('vigia', .5, -10); anda(6, { ate: () => m.fz === 'trava' }); muro(0, -3); anda(1.6); confere('um muro no meio protege', J.j.vida === 20, J.j.vida); anda(8); confere('com o muro no caminho, ela não atira', J.j.vida === 20 && !T.MG.ativas.length, m.fz); muro(0, -3, 0);
  // Apanhar: não anda, não perde a mira, morre e o feixe some junto.
  await arena(); m = nasce('vigia', .5, -8); anda(4, { ate: () => m.fz === 'mira' && m.fzT > .4 }); T.ferirMob(m, 5, 9, 9); anda(.2); confere('golpe não a empurra', m.p[0] === .5 && m.vida === 15, [m.p[0], m.vida]); T.ferirMob(m, 99, 0, 0); anda(1.2); confere('morta no meio da mira, o feixe se desfaz sem ferir e ela paga uma vez', !J.mobs.length && J.j.vida === 20 && J.j.diario.vigia.vencidos === 1, [J.mobs.length, J.j.vida, J.solto.length]);
  await arena({ criativo: true }); m = nasce('vigia', .5, -6); anda(4); confere('no Construtor ela não acorda', m.fz === 'dorme', m.fz); await arena(); m = nasce('vigia', .5, -24); anda(4); confere('de longe, continua dormindo', m.fz === 'dorme', m.fz);
  await arena(); m = nasce('vigia', .5, -8); for (let i = 0; i < 60 * 9 && J.mobs.length; i++) { T.R.dia = 1; T.R.noite = 0; J.j.inv0 = 9; J.t = .2; T.simular(1); soMeus(); } confere('o sol a desfaz, sem recompensa', !J.mobs.length && !J.solto.length, [J.mobs.length, J.solto.length]);
};

PARTES.vulto = async () => {
  const atras = m => { const j = J.j; return (Math.sin(j.yaw) * (m.p[0] - j.p[0]) + Math.cos(j.yaw) * (m.p[2] - j.p[2])) > 1; };
  await arena(); let m = nasce('vulto', .5, -9); anda(6, { ate: () => m.fz === 'brilho' }); const onde = [...m.p]; confere('some e abre o rasgo nas costas do jogador', m.fz === 'brilho' && atras(m) && Math.hypot(m.p[0] - .5, m.p[2] - .5) < 3.2, m.p.map(v => +v.toFixed(1))); confere('sumido, a seta e a bússola não o apontam', m.oculto === true);
  T.ferirMob(m, 50, 0, 0); confere('dentro do rasgo nada o fere', m.vida === 14, m.vida); const t = anda(4, { ate: () => m.fz === 'golpe' }); anda(.1); confere('do brilho ao golpe, mais de 1,6 s; parado, apanha', t > 1.6 && J.j.vida < 20, { aviso: +t.toFixed(2), vida: J.j.vida }); confere('surge onde o brilho mostrou, e volta a ser alvo', Math.hypot(m.p[0] - onde[0], m.p[2] - onde[2]) < .8 && !m.oculto && m.l === .36 && m.h === 1.7, [m.l, m.h]);
  await arena(); m = nasce('vulto', .5, -9); anda(6, { ate: () => m.fz === 'brilho' }); anda(2.4, { cada: () => { J.j.p[2] -= 4.3 * DT; } }); confere('andar para longe do brilho resolve', J.j.vida === 20, J.j.vida);
  await arena(); m = nasce('vulto', .5, -9); anda(6, { ate: () => m.fz === 'surge' && m.fzT > .1 }); T.ferirMob(m, 4, 0, 0); confere('bater quando ele surge o interrompe e fere uma vez e meia', m.fz === 'atordoa' && m.vida === 8, [m.fz, m.vida]); const volta = anda(4, { ate: () => m.fz === 'ronda' }); confere('fica tonto mais de 1,4 s, sem dar o golpe', volta > 1.4 && J.j.vida === 20, +volta.toFixed(2));
  // Encurralado: paredes nas costas e dos lados. Sai em lugar livre, nunca dentro da pedra.
  await arena(); const parede = []; for (let x = -3; x <= 3; x++) for (let z = 0; z <= 4; z++) if (Math.abs(x) > 1 || z > 1) parede.push([x, z]); for (const [x, z] of parede) muro(x, z); m = nasce('vulto', .5, -8); let dentro = 0, saidas = 0; anda(16, { cada: () => { J.j.p = [.5, Y, .5]; J.j.v = [0, 0, 0]; J.j.vida = 20; if (m.fz === 'surge' && m.fzT < DT * 1.5) { saidas++; if (N.SOLIDO[J.m.get(...m.p.map((v, i) => Math.floor(v + (i === 1 ? .5 : 0))))]) dentro++; } } }); confere('com o jogador num canto, nunca sai dentro da parede', saidas > 1 && !dentro, { saidas, dentro }); for (const [x, z] of parede) muro(x, z, 0);
  await arena(); m = nasce('vulto', .5, -9); let menor = 99; anda(8, { ate: () => m.fz === 'recua' }); T.ferirMob(m, 99, 0, 0); confere('vencido uma vez, paga uma vez', !J.mobs.length && J.j.diario.vulto.vencidos === 1, J.solto.length); void menor; await arena({ criativo: true }); m = nasce('vulto', .5, -6); anda(6); confere('no Construtor ele só passeia', m.fz === 'ronda' && J.j.vida === 20, m.fz);
};

PARTES.cisma = async () => {
  await arena(); let m = nasce('cisma', .5, -4); const t = anda(6, { ate: () => m.fz === 'arma' }), aviso = anda(2, { ate: () => m.fz === 'volta' }); anda(.1); confere('avisa por mais de 0,7 s; parado, apanha', t !== null && aviso > .7 && J.j.vida < 20, { aviso: +aviso.toFixed(2), vida: J.j.vida }); const desc = anda(6, { ate: () => m.fz === 'arma' }); confere('depois do golpe, mais de 1,5 s até o próximo', desc > 1.5, +desc.toFixed(2));
  await arena(); m = nasce('cisma', .5, -4); anda(6, { ate: () => m.fz === 'arma' }); anda(1.2, { cada: () => { J.j.p[2] += 4.3 * DT; } }); confere('recuar quando o círculo aparece resolve', J.j.vida === 20, J.j.vida);
  await arena(); m = nasce('cisma', .5, -14); m.desperto = true; const z0 = m.p[2]; anda(3); confere('lento: mais devagar que o jogador andando', (m.p[2] - z0) / 3 < 1.6 && m.p[2] > z0 + 1, +((m.p[2] - z0) / 3).toFixed(2));
  // Divisão: uma vez, com a recompensa do inteiro só.
  await arena(); J.j.diario = {}; J.j.xp = 0; J.j.nivel = 5; J.j.abates = 0; m = nasce('cisma', .5, -6); T.ferirMob(m, 99, 0, 0); const xp1 = J.j.xp, itens1 = J.solto.length, metades = J.mobs.filter(o => o.parte); confere('vencido, vira duas metades', metades.length === 2 && J.mobs.length === 2 && metades[0].parte === -metades[1].parte, metades.map(o => [o.parte, o.vida, o.h]));
  anda(1); confere('as metades caem no chão, afastadas, e seguem lutando', metades.every(o => o.chao || o.fz !== 'nasce') && Math.hypot(metades[0].p[0] - metades[1].p[0], metades[0].p[2] - metades[1].p[2]) > 1.2, metades.map(o => o.fz)); for (const o of metades) T.ferirMob(o, 99, 0, 0);
  confere('metade vencida não se divide, não dá XP nem item e não conta outra vez', !J.mobs.length && J.j.xp === xp1 && J.solto.length === itens1 && J.j.diario.cisma.vencidos === 1 && J.j.abates === 1, { xp: [xp1, J.j.xp], itens: [itens1, J.solto.length], vencidos: J.j.diario.cisma.vencidos, abates: J.j.abates });
  await arena(); J.j.diario = {}; J.j.abates = 0; m = nasce('cisma', .5, -6); T.ferirMob(m, 99, 0, 0); for (const o of J.mobs) { o.vida = 1; o.veneno = 5; } anda(2); confere('metade morta por veneno também não conta outra vez', !J.mobs.length && J.j.diario.cisma.vencidos === 1 && J.j.abates === 1, [J.mobs.length, J.j.abates]);
  // Limite de hostis do jogo: 10, ou 16 no Duro.
  for (const [dif, limite] of [[1, 10], [2, 16]]) { await arena({ dif }); m = nasce('cisma', .5, -6); for (let i = 0; i < limite - 1; i++) nasce('espreita', -20 + i, -28); T.ferirMob(m, 99, 0, 0); const maus = J.mobs.filter(o => o.d.mau).length; confere(`dificuldade ${dif}: com ${limite} hostis, a divisão não passa do limite`, maus === limite && J.mobs.filter(o => o.parte).length === 1, maus); }
  // A metade pula em cima, avisando.
  await arena(); m = nasce('cisma', .5, -6); T.ferirMob(m, 99, 0, 0); let o = J.mobs[0]; J.mobs.length = 1; const tm = anda(8, { ate: () => o.fz === 'arma' }), av = anda(2, { ate: () => o.fz === 'volta' }); anda(.1); confere('a metade avisa quase meio segundo e fere pouco', tm !== null && av > .45 && J.j.vida < 20 && J.j.vida >= 18, { aviso: +(av || 0).toFixed(2), vida: J.j.vida }); await arena({ criativo: true }); m = nasce('cisma', .5, -3); anda(4); confere('no Construtor ele não ataca', J.j.vida === 20 && m.fz === 'anda', m.fz);
};

const pedidas = process.argv.slice(2); for (const p of pedidas.length ? pedidas : Object.keys(PARTES)) { if (!PARTES[p]) { confere('parte desconhecida: ' + p, false); continue; } console.log('\n== ' + p); try { await PARTES[p](); } catch (e) { confere(p, false, e.stack); } }
console.log(falhas.length ? '\nREPROVOU: ' + falhas.join('; ') : '\nTudo certo'); process.exit(falhas.length ? 1 : 0);
