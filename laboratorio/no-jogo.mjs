// Fotos dentro do jogo real: mesmo mundo, câmera, hora e pose para qualquer versão.
// Uso: node no-jogo.mjs <jogo.html> <antes|depois> <lote-2-animais|lote-3-player|...> [outro lote...]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { abrir } from './navegador.mjs';
const [html, prefixo, ...lotes] = process.argv.slice(2), AQUI = path.dirname(fileURLToPath(import.meta.url)), t0 = Date.now(), b = await abrir(pathToFileURL(path.resolve(html)) + '?teste'); let pasta;
const foto = async nome => { if (!nome.startsWith('conversa') && await b.js(`!!T.J.tela`)) throw new Error('tela aberta na foto ' + nome); await b.foto(path.join(pasta, `${prefixo}-${nome}.jpg`)); console.log(prefixo, nome, ((Date.now() - t0) / 1000).toFixed(0) + 's'); };
const D = .19, N = .68, F = f => `(${f})()`;
try {
  await b.espera(`document.body?.classList.contains('ok') && !!window.T`);
  await b.js(`(async () => {
    T.OP.qual = 'alta'; T.R.qualidade('alta'); T.R.ajustar = () => {}; document.querySelector('#novo [name=semente]').value = '2024'; document.querySelector('#novo form').requestSubmit(); T.J.semTrava = true;
    for (let i = 0; i < 900 && !T.J.pronto; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 12)); } T.quadro(60); const J = T.J, j = J.j;
    // Espera o mundo parar de carregar: senão o fundo sai diferente entre as versões.
    window.assenta = async () => { for (let n = -1, igual = 0, v = 0; igual < 22 && v < 500; v++) { T.quadro(1); await new Promise(f => setTimeout(f, 60)); const p = j.p, q = J.m.chunk(Math.floor(p[0]) >> 4, Math.floor(p[2]) >> 4) ? T.R.sol.children.length : -v; igual = q === n ? igual + 1 : 0; n = q; } };
    window.vai = async (x, z, y) => { j.p = [x, y ?? J.g.coluna(Math.floor(x), Math.floor(z)).h + 1.01, z]; j.v = [0, 0, 0]; J.estado = 'foto'; await assenta(); };
    window.topo = (x, z, de) => { let y = de; while (y > 2 && !T.Nucleo.SOLIDO[J.m.get(Math.floor(x), y - 1, Math.floor(z))]) y--; return y; };
    window.visivel = sim => { for (const e of document.querySelectorAll('body > *:not(canvas)')) e.style.visibility = sim ? '' : 'hidden'; }; window.nasce = [Math.floor(j.p[0]), Math.floor(j.p[1] + .01), Math.floor(j.p[2])];
    J.estado = 'foto'; visivel(false); await assenta();
    // Cena limpa, com hora e câmera: [dx, altura do olho, dz, giro, inclinação] a partir do ponto de nascimento.
    window.cena = (hora, cam) => { const [X, Y, Z] = nasce, [cx, cy, cz, yaw, pit] = cam; J.t = hora; for (const k of ['part', 'solto', 'mobs', 'peixes']) J[k].length = 0; J.vista = 0; J.golpe = 0; J.golpeAnt = 0; J.comendo = null; J.troca = 1; J.pose = null; J.modo = 'pic'; J.tiro = null; J.minera = null; j.mao2 = [null];
      Object.assign(j, { p: [X + .5 + cx, topo(X + .5 + cx, Z + .5 + cz, Y + 8) + cy - 1.6, Z + .5 + cz], v: [0, 0, 0], yaw, pit, ritmo: 0, anda: 0, corre: false, agacha: false, chao: true }); j.inv[j.sel] = null; T.R.exp = 1.05 + .85 * T.R.noite; };
    window.mao = k => { const n = T.Nucleo.novo(k, 1); j.inv[j.sel] = n; J.kMao = k; J.troca = 1; };
    // Quem anda é empurrado um pouco a cada quadro e termina sempre no mesmo ponto.
    window.roda = (n = 40, cada) => { for (let i = n; i-- > 0;) { for (const m of J.mobs) { const d = (m.anda || 0) / 60; m.p0 ??= [...m.p]; m.p = [m.p0[0] + Math.sin(m.yaw) * d * i, m.p[1], m.p0[2] + Math.cos(m.yaw) * d * i]; } if (J.vista) J.golpe = i > 8 ? .004 : 0; /* alinha o corpo com o olhar, nas duas versões */ cada?.(i); J.kMao = j.inv[j.sel]?.k || ''; J.troca = 1; T.U.uTempo.value = 20 - i / 60; J.part.length = 0; T.quadro(1); } };
    window.bichos = l => { const [X, Y, Z] = nasce; for (const [t, dx, dz, yaw, o] of l) { const x = X + .5 + dx, z = Z + .5 + dz, m = T.criarMob(t, [x, topo(x, z, Y + 8), z]); Object.assign(m, { yaw, fase: 1.3, chao: true }, o); } };
    // Mosaico: várias tomadas num quadro só.
    window.mosaico = (col, tomadas) => { const c = document.querySelector('#jogo'), M = document.createElement('canvas'), lin = Math.ceil(tomadas.length / col), l = 1280 / col, a = l * 9 / 16; M.width = 1280; M.height = a * lin; M.id = 'mosaico'; const x = M.getContext('2d'); x.imageSmoothingQuality = 'high'; tomadas.forEach((f, i) => { f(); x.drawImage(c, i % col * l, (i / col | 0) * a, l, a); }); document.querySelector('#mosaico')?.remove(); M.style.cssText = 'position:fixed;left:0;top:0;z-index:99;width:1280px'; document.body.appendChild(M); return M.height; };
  })()`);
  const simples = async (nome, f) => { await b.js(F(f)); await foto(nome); };
  const mosaico = async (nome, f) => { if (await b.js(`!!T.J.tela`)) throw new Error('tela aberta na foto ' + nome); const h = await b.js(F(f)); await b.foto(path.join(pasta, `${prefixo}-${nome}.jpg`), { x: 0, y: 0, width: 1280, height: Math.min(720, h) }); await b.js(`document.querySelector('#mosaico').remove()`); console.log(prefixo, nome, ((Date.now() - t0) / 1000).toFixed(0) + 's'); };
  const LOTES = {
    'lote-2-animais': async () => {
      await simples('pasto', `() => { cena(${D}, [0, 1.62, 0, 0, -.18]); bichos([['bolim', -1.6, -4.2, 2.5, {}], ['bolim', -2.7, -6.2, 3.6, { anda: 1.5 }], ['galhudo', 1.7, -5.8, 2.2, {}], ['pipoco', .1, -3.4, 2.9, {}], ['pipoco', .9, -4.1, 4.1, {}], ['bolim', -.6, -5.2, 2.2, { filhote: 9 }]]); roda(); }`);
      for (const [n, x, z, y, cam] of [['bolim', 0, -2.7, 2.55, [0, 1.25, 0, 0, -.3]], ['galhudo', 0, -4, 2.4, [0, 1.62, 0, 0, -.02]], ['pipoco', 0, -1.9, 2.5, [0, .95, 0, 0, -.3]]]) await simples(n, `() => { cena(${D}, ${JSON.stringify(cam)}); bichos([['${n}', ${x}, ${z}, ${y}, {}]]); roda(); }`);
      await simples('revoada', `() => { cena(${D}, [0, 1.62, 0, 2.51, .86]); const c = T.R.cam, f = c.fov; T.J.livre = true; c.fov = 26; c.updateProjectionMatrix(); roda(4, () => { T.J.aveC = [...T.J.j.p]; }); c.fov = f; }`); await b.js('T.R.cam.updateProjectionMatrix()');
      await b.js(`(async () => { window.fundo = [-192, -468]; await vai(-191.5, -467.5, T.Nucleo.MAR - 4); })()`); // o ponto mais fundo do mundo 2024
      await simples('peixes', `() => { const J = T.J, j = J.j, [x, z] = fundo, y = T.Nucleo.MAR - 4; J.t = ${D}; J.mobs.length = 0; j.yaw = 0; j.pit = -.05; const E = nome => window.PEIXES_[nome]; J.peixes = [['lambari', -1, .5, -3, 1.2], ['lambari', -.6, .75, -3.3, 1.3], ['lambari', -1.4, .3, -3.4, 1.1], ['dourado', .9, .1, -2.6, 1.9], ['palhaco', -.2, -.35, -2.2, 1.3], ['cirurgiao', .7, .75, -3, 4.4], ['listrado', -1.6, -.4, -2.8, 4.8], ['baiacu', 1.7, -.3, -3.2, 2.2], ['arraia', .1, -1, -3.4, 2.6], ['tilapia', 2.2, .6, -3.6, 1.4]].map(([k, a, h, c, yaw]) => ({ p: [x + .5 + a, y + 1.6 + h, z + .5 + c], e: E(k), yaw, fase: 2, tam: 1 })); T.U.uTempo.value = 20; for (let i = 0; i < 3; i++) T.quadro(1); }`);
    },
    'lote-3-player': async () => {
      const anda = v => `i => { j.anda += ${v} / 60; j.ritmo = 1; j.p[2] = z0 + ${v} / 60 * i; }`;
      await simples('costas', `() => { cena(${D}, [0, 1.6, 0, .35, -.12]); T.J.vista = 1; roda(); }`);
      await simples('frente', `() => { cena(${D}, [0, 1.6, 0, .35, -.05]); T.J.vista = 2; roda(); }`);
      await simples('correndo', `() => { cena(${D}, [0, 1.6, -1, 0, -.1]); const j = T.J.j, z0 = j.p[2]; T.J.vista = 1; j.corre = true; j.v = [0, 0, -6.4]; roda(45, ${anda(6.4)}); }`);
      await simples('golpe', `() => { cena(${D}, [0, 1.6, 0, .8, -.05]); T.J.vista = 2; mao('pic_ferro'); T.J.golpe = 0; roda(20, i => { T.J.golpe = i < 8 ? .47 : 0; }); }`);
      await simples('noite', `() => { cena(${N}, [0, 1.6, 0, .35, -.1]); T.J.vista = 1; T.J.j.mao2 = [T.Nucleo.novo('lanterna', 1)]; mao('esp_cobre'); roda(60); }`);
      await simples('primeira', `() => { cena(${D}, [0, 1.6, 0, .35, -.12]); roda(5); }`);
      // Sala fechada de rocha, sem luz nenhuma: aqui nada na pessoa pode parecer aceso.
      await b.js(`(async () => { const J = T.J, j = J.j, B = T.Nucleo.B, [X, Y, Z] = nasce; cena(${D}, [0, 1.6, 0, .35, -.05]); for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) for (let h = -1; h <= 5; h++) T.por(X + a, Y + h, Z + c, Math.max(Math.abs(a), Math.abs(c)) === 6 || h === 5 || h === -1 ? B.rocha : 0); j.p = [X + .5, Y + .01, Z + .5]; j.mao2 = [null]; J.estado = 'jogo'; for (let i = 0; i < 40; i++) { J.mobs.length = 0; T.quadro(3); await new Promise(f => setTimeout(f, 25)); } J.estado = 'foto'; })()`);
      await mosaico('escuro', `() => mosaico(3, [0, 1, 2].map(v => () => { const J = T.J, j = J.j, [X, Y, Z] = nasce; J.mobs.length = 0; j.p = [X + .5, Y + .01, Z + .5]; j.v = [0, 0, 0]; j.yaw = .35; j.pit = -.05; J.vista = v; j.inv[j.sel] = null; T.U.uTempo.value = 20; for (let i = 0; i < 20; i++) { J.part.length = 0; T.quadro(1); } }))`);
    },
    'lote-4-mercadores': async () => {
      for (const tipo of ['fazendeiro', 'minerador']) {
        await b.js(`(async () => { visivel(false); T.J.tela && T.fecharTela(); const g = T.J.g, vistos = new Map(); for (let r = 0; r < 14; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (Math.max(Math.abs(a), Math.abs(c)) === r) for (const e of g.estruturasPerto(a * 128, c * 128)) if (e.tipo === '${tipo}') vistos.set(e.x + ',' + e.z, e); const e = [...vistos.values()].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; window.posto = e; T.J.t = .3; await vai(e.x + .5, e.z + 3.6, e.h + 1.01); T.J.mobs.length = 0; })()`);
        await simples(tipo, `() => { const J = T.J, j = J.j, e = posto; J.t = .3; J.mobs.length = 0; J.solto.length = 0; j.p = [e.x + 1.1, e.h + 1.01, e.z + 2.9]; j.v = [0, 0, 0]; j.yaw = .2; j.pit = -.04; j.inv[j.sel] = null; roda(30, () => { J.mobs.length = 0; }); }`);
        await b.js(`(async () => { const J = T.J, j = J.j; visivel(true); J.estado = 'jogo'; j.yaw = Math.atan2(j.p[0] - posto.x - .5, j.p[2] - posto.z - .5); j.pit = 0; T.quadro(2); J.usou = 0; T.usar(); for (let i = 0; i < 90; i++) { J.mobs.length = 0; T.U.uTempo.value = 20 + i / 60; J.t = .3; T.quadro(1); if (i % 15 === 0) await new Promise(f => setTimeout(f, 90)); } if (J.tela?.t !== 'troca') throw new Error('conversa não abriu'); })()`);
        await foto('conversa-' + tipo);
      }
    },
    'lote-5-ferramentas': async () => {
      const primeira = l => `[${l.map(([k, o = '']) => `() => { cena(${D}, [0, 1.6, 0, .35, -.12]); mao('${k}'); ${o} roda(3); }`).join(',')}]`, M = ['madeira', 'pedra', 'cobre', 'ferro', 'prisma'];
      await mosaico('picaretas', `() => mosaico(3, ${primeira([...M.map(m => ['pic_' + m]), ['pic_ferro', 'T.J.golpe = .62;']])})`);
      await mosaico('machados-pas', `() => mosaico(4, ${primeira(['mac_madeira', 'mac_pedra', 'mac_cobre', 'mac_prisma', 'pa_madeira', 'pa_pedra', 'pa_ferro', 'pa_prisma'].map(k => [k]))})`);
      await mosaico('laminas-enxadas', `() => mosaico(4, ${primeira(['esp_madeira', 'esp_pedra', 'esp_ferro', 'esp_prisma', 'enx_madeira', 'enx_pedra', 'enx_cobre', 'enx_ferro'].map(k => [k]))})`);
      await mosaico('multi', `() => mosaico(3, ${primeira(['pic', 'mac', 'pa', 'esp', 'enx', 'las'].map((m, i) => ['multi', `T.J.modo = '${m}'; T.J.j.mod['${m}'] = ${1 + i % 5};`]))})`);
      await mosaico('outras', `() => mosaico(3, ${primeira(['estilingue', 'vara', 'tesoura', 'regador', 'celula', 'lanterna'].map(k => [k]))})`);
      await simples('chao', `() => { cena(${D}, [0, 1.62, 0, 0, -.42]); const [X, Y, Z] = nasce; [${['pic_madeira', 'pic_pedra', 'pic_cobre', 'pic_ferro', 'pic_prisma', 'mac_madeira', 'mac_pedra', 'mac_cobre', 'mac_ferro', 'mac_prisma', 'pa_ferro', 'esp_prisma', 'enx_cobre', 'multi', 'estilingue'].map(k => `'${k}'`)}].forEach((k, i) => { const x = X + .5 + (i % 5 - 2) * .75, z = Z + .5 - 2 - (i / 5 | 0) * .8; T.J.solto.push({ s: { k, n: 1 }, p: [x, topo(x, z, Y + 8), z], v: [0, 0, 0], l: .13, h: .26, id: 1 }); }); roda(5); }`);
    },
    'lote-6-itens': async () => {
      const chao = l => `() => { cena(${D}, [0, 1.62, 0, 0, -.42]); const [X, Y, Z] = nasce; [${l.map(k => `'${k}'`)}].forEach((k, i) => { const x = X + .5 + (i % 6 - 2.5) * .62, z = Z + .5 - 1.9 - (i / 6 | 0) * .72; T.J.solto.push({ s: { k, n: 1 }, p: [x, topo(x, z, Y + 8), z], v: [0, 0, 0], l: .13, h: .26, id: 1 }); }); roda(5); }`;
      await simples('protecao', chao(['elmo_couro', 'elmo_cobre', 'elmo_ferro', 'elmo_prisma', 'coroa_veu', 'celula', 'peito_couro', 'peito_cobre', 'peito_ferro', 'peito_prisma', 'bota_couro', 'bota_ferro']));
      await simples('minerios', chao(['carvao', 'cobre_bruto', 'ferro_bruto', 'cobre', 'ferro', 'prisma', 'diamante', 'lasca', 'graveto', 'felpa', 'couro', 'essencia', 'semente', 'adubo', 'racao', 'algodao', 'semente_abobora', 'regador']));
      await simples('comida', chao(['espiga', 'cenoura', 'batata', 'abobora', 'maca', 'bagas', 'pao', 'batata_assada', 'carne_crua', 'carne_assada', 'peixe_cru', 'peixe_assado', 'ensopado', 'sopa_abobora', 'torta', 'elixir', 'tesoura', 'vara']));
      await mosaico('mao', `() => mosaico(3, [${['prisma', 'ferro_bruto', 'pao', 'maca', 'elixir', 'elmo_ferro'].map(k => `() => { cena(${D}, [0, 1.6, 0, .35, -.12]); mao('${k}'); roda(3); }`)}])`);
    },
  };
  Object.assign(LOTES, { 'lote-8-hostis': async () => {
    const dupla = (cam, l) => `() => { cena(HORA, ${JSON.stringify(cam)}); bichos(${JSON.stringify(l)}); roda(40); }`, L = [['lascado', [0, 1.45, 0, 0, -.18], [['lascado', -.75, -2.6, 2.7, {}], ['lascado', .8, -3.2, 3.6, { anda: 2.4 }]]], ['cascudo', [0, 1.62, 0, 0, -.32], [['cascudo', -1.1, -3.6, 2.6, {}], ['cascudo', 1.5, -4.6, 3.7, { anda: 1.02 }]]]];
    for (const [n, cam, l] of L) for (const [h, hora] of [['dia', D], ['noite', N]]) await simples(`${n}-${h}`, dupla(cam, l).replace('HORA', hora));
    // Galeria de rocha fechada, com a lanterna na mão: é onde eles vivem.
    await b.js(`(async () => { const J = T.J, B = T.Nucleo.B, [X, Y, Z] = nasce; cena(${N}, [0, 1.6, 0, 0, 0]); for (let a = -6; a <= 6; a++) for (let c = -11; c <= 3; c++) for (let h = -1; h <= 5; h++) { const borda = Math.abs(a) + (h > 3 ? 1 : 0) + (Math.sin(a * 7 + c * 5) > .4 ? 1 : 0) > 5 || c < -9 || c > 1 || h < 0 || h > 3; T.por(X + a, Y + h, Z + c, borda ? B.rocha : 0); } await assenta(); })()`);
    await simples('caverna', `() => { const J = T.J, j = J.j, [X, Y, Z] = nasce; J.t = ${N}; for (const k of ['part', 'solto', 'mobs']) J[k].length = 0; j.p = [X + .5, Y + .01, Z + .5]; j.v = [0, 0, 0]; j.yaw = 0; j.pit = -.12; j.mao2 = [T.Nucleo.novo('lanterna', 1)]; j.inv[j.sel] = T.Nucleo.novo('esp_ferro', 1); J.kMao = 'esp_ferro'; for (const [t, x, z, yaw, o] of [['cascudo', -1.5, -4.2, 2.8, { investe: -2.5, anda: 1.02 }], ['lascado', .9, -3.4, 3.4, { espera: .2 }], ['espreita', 1.9, -6, 3.5, {}]]) { const m = T.criarMob(t, [X + .5 + x, Y, Z + .5 + z]); Object.assign(m, { yaw, fase: 1.3, chao: true }, o); } roda(40, i => { for (const m of J.mobs) if (m.t === 'cascudo') m.investe = -2.5 + i * 1e-4; else if (m.t === 'lascado') m.espera = .2; }); }`);
  } });
  // As espécies de peixe não são expostas pelo jogo: vão recortadas do fonte, iguais nas duas versões.
  const vida = fs.readFileSync(path.join(AQUI, '../src/vida.js'), 'utf8'), i = vida.indexOf('const PEIXES = ['); await b.js(`window.PEIXES_ = Object.fromEntries((${vida.slice(i + 15, vida.indexOf('];', i) + 1)}).map(e => [e.nome, e])), 1`);
  for (const l of lotes) { pasta = path.join(AQUI, l, 'capturas'); fs.mkdirSync(pasta, { recursive: true }); await b.js(`T.J.tela && T.fecharTela(); T.J.tela = null; visivel(false)`); /* a conversa do lote 4 não pode ficar aberta nos seguintes */ await b.js(`vai(nasce[0] + .5, nasce[2] + .5, nasce[1] + .01)`); await LOTES[l](); }
  const e = b.erros.filter(e => !/X3595/.test(e)); console.log('erros:', e.length ? e.slice(0, 4) : 'nenhum');
} finally { await b.fechar(); }
