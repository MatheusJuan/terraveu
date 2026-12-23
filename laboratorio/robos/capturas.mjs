// Capturas reais da prévia, com a base de demonstração. Uso: node laboratorio/robos/capturas.mjs [pasta] [grupo...]   grupos: base semeador lenhador sentinela tela
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { abrir, dorme } from './edge.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), pasta = path.resolve(process.argv[2] || path.join(AQUI, 'saida/capturas')), quais = process.argv.slice(3), quer = g => !quais.length || quais.includes(g);
const b = await abrir(path.join(AQUI, 'saida/robos.html'), { porta: +process.env.PORTA || 9624 }), F = f => b.js(`(${f})()`), foto = async n => { await b.foto(path.join(pasta, n + '.jpg')); console.log(n); };
try {
  await b.espera(`document.body?.classList.contains('ok') && window.pvAbrir`, 90); if (quer('base')) { await dorme(300); await foto('menu'); }
  await b.js(`T.OP.qual = 'alta'; T.R.qualidade('alta'); T.R.ajustar = () => {}; T.J.semTrava = true; pvAbrir(), 1`); await b.espera(`T.RO.lista.length === 3 && T.J.j.previa`, 90); await b.js(`T.fecharTela(); T.J.semTrava = true; T.J.estado = 'jogo'; 1`);
  await F(async () => { const { J, R } = T; window.ate = async (f, seg = 60) => { for (let i = 0; i < seg * 20; i++) { T.J.j.vida = 20; T.simular(1, .05); if (f()) return +(i / 20).toFixed(1); if (i % 40 === 39) { T.quadro(1, 1 / 60); await new Promise(q => setTimeout(q, 4)); } } return -1; }; window.assenta = async () => { for (let i = 0; i < 40; i++) { T.quadro(1, 1 / 60); await new Promise(q => setTimeout(q, 40)); } }; window.nu = v => { for (const e of document.querySelectorAll('#hud, #recado')) e.style.visibility = v ? 'hidden' : ''; };
    // Câmera livre em volta de um ponto, sem mexer no jogador.
    const livre = (c, d, a, alt, alto) => { for (let k = .9; k <= d + .4; k += .2) if (J.m.get(Math.floor(c[0] + Math.sin(a) * Math.cos(alt) * k), Math.floor(c[1] + alto + Math.sin(alt) * k), Math.floor(c[2] + Math.cos(a) * Math.cos(alt) * k))) return false; return true; };
    window.olha = (c, d, a0, alt = .3, alto = .5) => { const a = [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3].map(q => a0 + q).find(q => livre(c, d, q, alt, alto)) ?? a0; const j = J.j, p = [c[0] + Math.sin(a) * Math.cos(alt) * d, c[1] + alto + Math.sin(alt) * d, c[2] + Math.cos(a) * Math.cos(alt) * d]; J.estado = 'foto'; window.semMao = true; T.OP.fov = 42; T.R.cam.fov = 42; T.R.cam.updateProjectionMatrix(); j.p = [p[0], p[1] - 1.6, p[2]]; j.yaw = a; j.pit = -alt; j.v = [0, 0, 0]; j.inv[j.sel] && (window.mao0 ??= j.sel); j.sel = 8; j.inv[8] = null; T.J.part.length > 60 && T.J.part.splice(0, 20); T.R.dano = 0; T.quadro(8, 1 / 60); }; window.volta = () => { J.estado = 'jogo'; window.semMao = false; T.OP.fov = 74; T.aplicarOpcoes(); }; });
  await F(() => assenta());
  if (quer('base')) { await F(() => { nu(true); olha([PV.X, PV.Y, PV.Z - 1], 46, .3, .62, 0); }); await foto('base'); }
  if (quer('semeador')) {
    await F(() => ate(() => pvDe('semeador').tarefa?.a === 'colher' && pvDe('semeador').tarefa.f, 60)); await F(() => { nu(true); const r = pvDe('semeador'); olha(r.p, 3.2, r.yaw + Math.PI + .7, .32, .3); }); await foto('semeador-colhendo'); await F(() => volta());
    await F(async () => { PROVAS.semeador[1][1](); await ate(() => pvDe('semeador').tarefa?.a === 'regar' && pvDe('semeador').tarefa.t > .7, 150); }); await F(() => { const r = pvDe('semeador'); olha(r.p, 3.4, r.yaw + Math.PI - .8, .28, .1); }); await foto('semeador-regando'); await F(() => volta());
    await F(() => olha([PV.X - 12, PV.Y, PV.Z + 1], 15, .35, .5, 0)); await foto('semeador-horta'); await F(() => volta());
  }
  if (quer('lenhador')) {
    await F(() => ate(() => pvDe('lenhador').tarefa?.a === 'cortar' && pvDe('lenhador').tarefa.t > 2, 60)); await F(() => { nu(true); const r = pvDe('lenhador'); olha(r.p.map((v, i) => v + (i === 0 ? -Math.sin(r.yaw) : i === 2 ? -Math.cos(r.yaw) : 0) * .5), 4.2, r.yaw + 1.5, .14, .55); }); await foto('lenhador-cortando'); await F(() => volta());
    await F(() => ate(() => T.J.quedas.some(q => q.t > .75), 30)); await F(() => { const r = pvDe('lenhador'); olha(r.p, 9, r.yaw + .75, .3, .8); }); await foto('lenhador-derrubando'); await F(() => volta());
    await F(() => ate(() => pvDe('lenhador').tarefa?.a === 'mudar' && pvDe('lenhador').tarefa.f, 60)); await F(() => { const r = pvDe('lenhador'); olha(r.p, 3.8, r.yaw + Math.PI - .9, .3, .3); }); await foto('lenhador-replantando'); await F(() => volta());
  }
  // Só da 1.49 em diante: corte, queda e replantio de duas espécies do Véu, uma delas na areia.
  if (quais.includes('veu')) for (const tipo of ['bulbeira', 'chorao']) {
    await F(`async () => { nu(true); volta(); pvBase(); const r = pvDe('lenhador'), so = PATIOS_BOSQUE.find(q => q[2] === '${tipo}'); r.area = { x0: PV.X + so[0] - 1, x1: PV.X + so[0] + 1, z0: PV.Z + so[1] - 1, z1: PV.Z + so[1] + 1, y: PV.Y }; r.tarefa = null; for (let i = 0; i < 25; i++) { T.quadro(1, 1 / 60); await new Promise(q => setTimeout(q, 40)); } await ate(() => r.tarefa?.a === 'cortar' && r.tarefa.t > 2, 60); olha(r.p.map((v, i) => v + (i === 0 ? -Math.sin(r.yaw) : i === 2 ? -Math.cos(r.yaw) : 0) * .5), 6.5, r.yaw + (${tipo === 'chorao'} ? -1.5 : 1.5), .16, 1.1); }`); await foto(`lenhador-veu-${tipo}-cortando`);
    await F(async () => { volta(); await ate(() => T.J.quedas.some(q => q.t > .7), 30); const r = pvDe('lenhador'); olha(r.p, 11, r.yaw + .5, .34, 1); }); await foto(`lenhador-veu-${tipo}-caindo`);
    await F(async () => { volta(); await ate(() => pvDe('lenhador').tarefa?.a === 'mudar' && pvDe('lenhador').tarefa.t > .9, 60); await ate(() => !pvDe('lenhador').falta.length, 5); const r = pvDe('lenhador'); olha(r.p, 4.4, r.yaw + 1.4, .3, .3); }); await foto(`lenhador-veu-${tipo}-replantou`); await F(() => volta());
  }
  if (quer('sentinela')) {
    await F(async () => { nu(true); pvVai([0, 16, 0]); pvHostil('espreita', 7); await ate(() => pvDe('sentinela').est === 'lutando' && T.RO.tiros.length && T.RO.tiros[0].t > .3 && T.J.mobs.some(m => m.t === 'espreita'), 30); }); await F(() => { const r = pvDe('sentinela'); olha(r.p, 4, r.yaw + Math.PI - .75, .14, .45); }); await foto('sentinela-lutando-noite'); await F(() => volta());
    await F(async () => { T.J.mobs.length = 0; T.J.t = .15; pvDe('sentinela').op.modo = 'seguir'; pvVai([0, -4, 0]); await ate(() => { T.J.mobs.length = 0; return pvDe('sentinela').est === 'seguindo' && pvDe('sentinela').anda < .1 && Math.hypot(pvDe('sentinela').p[0] - T.J.j.p[0], pvDe('sentinela').p[2] - T.J.j.p[2]) < 4; }, 30); T.J.vista = 2; const j = T.J.j, r = pvDe('sentinela'); j.yaw = Math.atan2(j.p[0] - r.p[0], j.p[2] - r.p[2]) + 1.25; j.pit = -.1; r.yaw = j.yaw; T.quadro(20); }); await foto('sentinela-com-o-dono'); await F(() => { T.J.vista = 0; });
  }
  if (quer('tela')) {
    await F(async () => { nu(false); T.J.t = .15; T.J.mobs.length = 0; T.J.estado = 'jogo'; pvVai(PATIOS.semeador.vai); await ate(() => pvDe('semeador').est === 'trabalhando', 30); T.abrirTela('robo', pvDe('semeador').k); T.quadro(20); }); await dorme(500); await foto('tela-semeador');
    await F(() => { T.fecharTela(); T.abrirTela('robo', pvDe('sentinela').k); T.quadro(20); }); await dorme(500); await foto('tela-sentinela'); await F(() => { T.fecharTela(); T.J.j.sel = 0; pvVai([-12.5, 9.5, .1]); T.J.j.pit = -.35; T.RO.mostra = { r: pvDe('semeador'), ate: T.RO.t + 9 }; T.quadro(12); }); await foto('area-marcada');
    await F(() => { T.abrirTela('previa'); T.quadro(8); }); await dorme(500); await foto('painel-de-revisao');
    await F(() => { T.fecharTela(); T.J.j.fab = 3; const k = [PV.X, PV.Y, PV.Z + 5]; T.por(...k, T.Nucleo.B.fabricador); for (const [q, n] of [['cobre', 30], ['ferro', 40], ['placa_vidro', 8], ['regador', 1], ['celula', 1], ['mac_cobre', 1], ['prisma', 6], ['essencia', 9]]) T.J.j.inv[T.J.j.inv.findIndex((s, i) => !s && i > 8)] = T.Nucleo.novo(q, n); T.abrirTela('fab', k.join()); [...document.querySelectorAll('[data-grupo]')].find(e => e.dataset.grupo === 'Robôs').click(); T.quadro(8); }); await dorme(500); await foto('fabricador-robos');
  }
  console.log('erros:', b.erros.length ? b.erros.slice(0, 4) : 'nenhum');
} finally { await b.fechar(); }
