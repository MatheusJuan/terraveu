// QA do laboratório. Uso: node qa.mjs modelos [criatura] | jogo <jogo.html> | regressao <jogo.html>
import assert from 'node:assert/strict'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { abrir, dorme } from './navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), [modo, html] = process.argv.slice(2), semAviso = e => e.filter(x => !/X3595/.test(x));
const comecar = `(async () => { document.querySelector('#novo [name=semente]').value = '2024'; document.querySelector('#novo form').requestSubmit(); T.J.semTrava = true; for (let i = 0; i < 900 && !T.J.pronto; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 12)); } T.quadro(60); for (let n = -1, igual = 0; igual < 12;) { T.quadro(1); await new Promise(f => setTimeout(f, 60)); const q = T.R.sol.children.length; igual = q === n ? igual + 1 : 0; n = q; } })()`;

if (modo === 'modelos') { // geometria, pés, limites e matrizes de todas as criaturas, na galeria
  const b = await abrir(pathToFileURL(path.join(AQUI, 'galeria.html')).href, { largura: 480, altura: 270 });
  try {
    await b.espera(`window.LAB && (document.body.classList.contains('ok') || LAB.erro)`); await b.js('LAB.auto = false');
    const r = await b.js(`(() => { const V = LAB.THREE.Vector3, saida = {}, N = LAB.depois, SO = '${html || ''}', quatro = p => ['01', '0-1', '11', '1-1'].map(q => p + q);
      // Juntas que tocam o chão e a escala do corpo no mundo.
      const PES = { espreita: [['pfD', 'pfE', 'ptD', 'ptE'], 1], guardiao: [['peD', 'peE'], 1], bolim: [quatro('t'), 1], galhudo: [quatro('c'), 1], pipoco: [['pD', 'pE'], 1], lascado: [[], 1], cascudo: [['0D', '0E', '1D', '1E', '2D', '2E'].map(q => 't' + q), 1], viajante: [["botaD", "botaE"], 1], armadura: [["botaD", "botaE"], 1], aparencia: [["botaD", "botaE"], 1] };
      for (const [grupo, G] of Object.entries(LAB.GRUPOS)) for (const [modelo, c] of Object.entries(G.modelos)) { if (!['mob', 'player'].includes(c.tipo) || (SO && SO !== modelo)) continue; const s = saida[modelo] = { estados: {} }, [pes, escala] = PES[modelo];
        for (const [estado] of c.estados) { if (estado === 'turma') continue; LAB.usar({ grupo, modelo, estado, giro: 0, gira: false }); for (let i = 0; i < 90; i++) LAB.passo(1 / 60); const F = LAB.modeloAtual(); if (!F) continue; const m = LAB.par[1], quem = m.m || N.J.j; let fundo = 9, nan = 0, dist = 0; const desliza = []; const apoio = {};
          for (let i = 0; i < 120; i++) { LAB.passo(1 / 60); const d = LAB.deslocou() / escala; dist += d;
            for (const j in F.juntas) if (F.M[j] && !F.M[j].elements.every(Number.isFinite)) nan++;
            // Apoio: o ponto mais baixo da sola no quadro anterior continua no chão e não pode ter saído do lugar no mundo.
            for (const j of pes) { const g = F.partes[F.juntas[j]].malhas[0].geometry.attributes.position, em = k => new V().fromBufferAttribute(g, k).applyMatrix4(F.M[j]); let y = 9, qual = 0; for (let k = 0; k < g.count; k++) { const h = em(k).y; if (h < y) { y = h; qual = k; } } if (quem.chao) fundo = Math.min(fundo, y);
              const a = apoio[j]; if (a && quem.chao && Math.abs(d) > 1e-4) { const p = em(a.k); if (a.y < .006 && p.y < .006) desliza.push(Math.hypot(p.x - a.x, p.z - dist - a.z)); } const p = em(qual); apoio[j] = { k: qual, x: p.x, y: p.y, z: p.z - dist }; } }
          s.estados[estado] = { solaMaisBaixa: +fundo.toFixed(3), deslizeMediano: +(desliza.sort((a, b) => a - b)[desliza.length >> 1] || 0).toFixed(4), deslizeP80: +(desliza[desliza.length * .8 | 0] || 0).toFixed(4), apoiosMedidos: desliza.length, matrizesInvalidas: nan }; }
        const F = LAB.modeloAtual(); if (!F) { delete saida[modelo]; continue; } let ruins = 0; for (const p of Object.values(F.partes)) { const a = p.malhas[0].geometry.attributes; for (const k of ['position', 'normal', 'uv', 'iC', 'iT']) for (const v of a[k].array) if (!Number.isFinite(v)) ruins++; for (const v of a.uv.array) if (v < 0 || v > 1) ruins++; }
        s.numerosInvalidos = ruins; s.triangulos = Object.values(F.juntas).reduce((q, j) => q + F.partes[j].tris.length, 0); s.malhas = Object.keys(F.partes).length; }
      return saida; })()`);
    for (const [k, s] of Object.entries(r)) { const { estados, ...resto } = s; console.log(k, JSON.stringify(resto)); console.table(estados); }
    for (const [k, s] of Object.entries(r)) { assert.equal(s.numerosInvalidos, 0); for (const [n, e] of Object.entries(s.estados)) { assert.equal(e.matrizesInvalidas, 0, `${k} ${n}`); assert.ok(e.solaMaisBaixa > -.03, `${k} ${n} afunda ${e.solaMaisBaixa}`); if (n !== "pulo") assert.ok(e.deslizeMediano < .006, `${k} ${n} desliza ${e.deslizeMediano}`); if (k !== "lascado" && /^(anda|persegue|foge|corre|re|agacha|investida)$/.test(n)) assert.ok(e.apoiosMedidos > 25, `${k} ${n} sem apoio medido`); } }
    assert.ok(await b.js(`(() => { LAB.usar({ grupo: 'veu', modelo: 'espreita', estado: 'parado' }); LAB.passo(1 / 60); LAB.passo(-.3); LAB.passo(1 / 60); return LAB.ESCULPIDOS.espreita.M.peito.elements.every(v => Math.abs(v) < 9); })()`), 'quadro com tempo negativo quebra a pose');
    assert.deepEqual(semAviso(b.erros), []); console.log('modelos: ok');
  } finally { await b.fechar(); }
}

if (modo === 'jogo') { // custo com um bando, clarão de dano, troca de qualidade e diário
  const nome = path.basename(html, '.html'), b = await abrir(pathToFileURL(path.resolve(html)) + '?teste');
  try {
    await b.espera(`document.body?.classList.contains('ok') && !!window.T`); await b.js(`T.OP.qual = 'alta'; T.R.qualidade('alta'); T.R.ajustar = () => {}`); await b.js(`T.quadro(110)`); await b.js(comecar);
    // Vazio e bando se alternam na mesma página: a diferença entre eles não depende da carga da máquina naquele minuto.
    console.log(nome, JSON.stringify(await b.js(`(() => { const J = T.J, R = T.R, [x, y, z] = J.j.p; J.estado = 'foto'; J.t = .68; const px = new Uint8Array(4), gl = R.r.getContext(), tempo = { vazio: [], bando: [] }, r = {};
      const quadro = () => { const a = performance.now(); T.quadro(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
      const poe = (t, dx, dz, o) => Object.assign(T.criarMob(t, [x + dx, y, z + dz]), { chao: true, yaw: 3, ...o }), postos = J.g.estruturasPerto, soltos = ['pic_ferro', 'mac_cobre', 'pa_prisma', 'esp_ferro', 'enx_pedra', 'prisma', 'ferro_bruto', 'pao', 'maca', 'felpa', 'couro', 'elmo_ferro', 'peito_cobre', 'semente', 'elixir', 'carvao', 'graveto', 'espiga', 'torta', 'lasca'];
      // Tudo junto: chefe, bando, animais, os dois mercadores, player em terceira pessoa com ferramenta e vinte itens diferentes no chão.
      const chama = () => { poe('guardiao', 0, -9, { anda: 2.3 }); for (let i = 0; i < 6; i++) poe('espreita', -5 + i * 1.9, -7 - i % 3 * 2, { anda: 4.5 }); for (let i = 0; i < 3; i++) { poe('bolim', -4 + i * 3, -4, { anda: 1.5 }); poe('galhudo', -5 + i * 4, -12, {}); poe('pipoco', -3 + i * 2.5, -3, {}); }
        soltos.forEach((k, i) => J.solto.push({ s: { k, n: 1 }, p: [x + i % 5 - 2, y + .1, z - 2 - (i / 5 | 0)], v: [0, 0, 0], l: .13, h: .26, id: 1 })); J.g.estruturasPerto = () => [['fazendeiro', -4], ['minerador', 4]].map(([tipo, d]) => ({ tipo, x: Math.floor(x + d), z: Math.floor(z - 5), h: Math.floor(y) - 1 })); J.t = .3; J.vista = 1; J.j.inv[J.j.sel] = T.Nucleo.novo('pic_ferro'); };
      const limpa = () => { J.mobs.length = 0; J.solto.length = 0; J.g.estruturasPerto = postos; J.t = .3; J.vista = 0; J.j.inv[J.j.sel] = null; }; J.pronto = true;
      limpa(); for (let i = 0; i < 8; i++) quadro(); chama(); r.primeiraAparicao = quadro();
      for (let v = 0; v < 6; v++) for (const k of ['vazio', 'bando']) { limpa(); if (k === 'bando') chama(); quadro(); quadro(); for (let i = 0; i < 24; i++) { for (const m of J.mobs) m.p[2] += m.anda / 60 * (i % 2 ? 1 : -1); tempo[k].push(quadro()); } r[k] = { chamadas: R.r.info.render.calls, triangulos: R.r.info.render.triangles }; }
      for (const k in tempo) { const l = tempo[k].sort((a, b) => a - b); r[k].p50 = l[l.length >> 1]; r[k].p95 = l[l.length * .95 | 0]; } limpa(); r.custoDoBando = { ms: r.bando.p50 - r.vazio.p50, chamadas: r.bando.chamadas - r.vazio.chamadas, triangulos: r.bando.triangulos - r.vazio.triangulos }; return r; })()`), (k, v) => typeof v === 'number' ? +v.toFixed(1) : v));
    if (html.includes('teste')) {
      const r = await b.js(`(() => { const J = T.J, R = T.R, [x, y, z] = J.j.p, r = {}; J.mobs.length = 0; J.t = .68; const a = T.criarMob('espreita', [x - .8, y, z - 3]), c = T.criarMob('espreita', [x + .9, y, z - 3]); Object.assign(a, { yaw: 3.6, chao: true, dor: .3 }); Object.assign(c, { yaw: 2.6, chao: true }); T.quadro(3);
        J.t = .68; const naMao = o => o.geometry.attributes.iT.array[2] === 1, vis = () => R.pec.children.filter(o => o !== R.mPec && o.visible && !naMao(o)), lisas = vis().filter(o => o.geometry.attributes.iC.isInstancedBufferAttribute); r.clarao = lisas.length === 14 && vis().length === 28 || lisas.length + ' lisas de ' + vis().length; // uma ferida (lisa) e outra normal
        c.dor = a.dor = 0; T.quadro(2); r.voltaDoClarao = vis().length === 14; const o = vis()[0].instanceMatrix.array; r.independentes = o[0] !== o[16] && o[12] !== o[28];
        R.qualidade('baixa'); T.quadro(2); r.trocaDeQualidade = R.pec.children.filter(o => o.visible).every(q => q.material === R.m.pec); R.qualidade('alta'); T.quadro(2); J.mobs.length = 0; T.quadro(1); r.somemSemCriatura = vis().length === 0; r.bracoNaTela = R.pec.children.some(o => o !== R.mPec && o.visible && naMao(o)); { const b1 = T.criarMob('bolim', [x - 1, y, z - 3]), b2 = T.criarMob('bolim', [x + 1, y, z - 3]); Object.assign(b1, { chao: true, pelado: 50 }); Object.assign(b2, { chao: true, filhote: 9 }); T.quadro(2); r.tosadoEFilhote = vis().length === 9; J.mobs.length = 0; T.quadro(1); } { J.solto.push({ s: { k: 'ovo_bolim', n: 1 }, p: [x, y, z - 2], v: [0, 0, 0], l: .1, h: .2, id: 1 }, { s: { k: 'pao_perfeita', n: 1 }, p: [x + 1, y, z - 2], v: [0, 0, 0], l: .1, h: .2, id: 1 }); T.quadro(1); r.ovoEPerfeito = vis().length === 2; J.solto.length = 0; }
        { const antes = JSON.stringify(J.j); J.vista = 1; T.quadro(4); J.vista = 0; r.playerNaoSujaOSalvamento = JSON.stringify(J.j) === antes; }
        const g = T.criarMob('guardiao', [x, y, z - 6]); g.chao = true; T.quadro(2); const firme = () => vis().every(q => q.instanceMatrix.array.slice(0, 16).every(Number.isFinite)); r.chefeDeOvo = g.golpeT === undefined && firme(); g.golpeT = NaN; T.quadro(2); r.contadorInvalido = firme(); delete g.golpeT;
        r.salvamentoLimpo = !Object.keys(g).some(k => !['t', 'd', 'p', 'v', 'l', 'h', 'vida', 'yaw', 'alvoYaw', 'pensa', 'anda', 'fase', 'dor', 'espera', 'medo', 'chao'].includes(k)); return r; })()`);
      console.log(JSON.stringify(r)); for (const [k, v] of Object.entries(r)) assert.equal(v, true, k);
      await b.js(`(() => { const J = T.J, [x, y, z] = J.j.p; J.mobs.length = 0; for (const [i, dor] of [[-1, .3], [1, 0]]) Object.assign(T.criarMob('espreita', [x + i * .9, y, z - 3.4]), { yaw: 3.1 - i * .4, chao: true, dor }); J.j.yaw = 0; J.j.pit = -.25; J.t = .12; T.quadro(4); })()`); await b.foto(path.join(AQUI, 'capturas/qa-clarao-de-dano.jpg'));
      await b.js(`(() => { const J = T.J; J.mobs.length = 0; J.estado = 'jogo'; for (const k of ['espreita', 'guardiao', 'bolim', 'galhudo', 'pipoco', 'cascudo']) J.j.diario[k] = { dia: 1, lugar: 'Campina', vencidos: 1 }; T.abrirTela('diario'); })()`); await dorme(300); await b.js(`document.querySelector('[data-bicho=espreita]')?.scrollIntoView({ block: 'center' })`); await dorme(200); await b.foto(path.join(AQUI, 'capturas/qa-diario.jpg'));
    }
    assert.deepEqual(semAviso(b.erros), []); console.log(nome + ': ok');
  } finally { await b.fechar(); }
}

if (modo === 'regressao') { // o roteiro de teste do próprio jogo, por HTTP
  const raiz = path.join(AQUI, '..'), s = http.createServer((q, r) => { const u = q.url.split('?')[0], a = u === '/jogo.html' ? path.resolve(html) : path.join(raiz, path.normalize(u)); fs.readFile(a, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': u.endsWith('.js') ? 'text/javascript' : u.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }); await new Promise(f => s.listen(0, '127.0.0.1', f));
  const b = await abrir(`http://127.0.0.1:${s.address().port}/jogo.html?teste`);
  try {
    await b.espera(`document.body?.classList.contains('ok') && !!window.T`); await b.js(`T.OP.qual = 'baixa'; T.R.qualidade('baixa')`);
    const r = await b.js(`import('/teste-navegador.js').then(m => m.default()).then(x => JSON.stringify(x ?? null), e => 'ERRO ' + e.stack)`); const txt = String(r);
    const falhas = txt.startsWith('ERRO') ? txt.slice(0, 900) : JSON.stringify((JSON.parse(txt).falhas || []).map(f => JSON.stringify(f).slice(0, 400)));
    console.log(path.basename(html), 'falhas:', falhas, 'ok:', (txt.match(/"ok"/g) || []).length, 'falhas:', (txt.match(/"FALHOU"/g) || []).length, semAviso(b.erros).slice(0, 5));
  } finally { await b.fechar(); s.close(); }
}

if (modo === 'abertura') { // quanto demora do carregamento até o menu, alternando as versões. Uso: node qa.mjs abertura <original.html> <teste.html>
  const r = {}; for (let v = 0; v < 3; v++) for (const h of process.argv.slice(3)) { const b = await abrir(pathToFileURL(path.resolve(h)) + '?teste', { largura: 640, altura: 360 }); try { await b.espera(`document.body?.classList.contains('ok')`); (r[path.basename(h)] ??= []).push(await b.js(`Math.round(performance.now())`)); } finally { await b.fechar(); } } console.log('abertura (ms):', JSON.stringify(r));
}
