// Pranchas da galeria: original em cima, novo embaixo. Uso: node vistas.mjs <grupo/modelo:estado:luz[:opcao][:t1,t2,..][:giro][:zoom]> [outra prancha...]
// Sem tempos: frente, 3/4, lado e costas. Com tempos: a mesma vista em cada instante do ciclo. SO=depois mostra só o novo; SAIDA=pasta grava em outro lugar.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { abrir } from './navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), t0 = Date.now(), b = await abrir(pathToFileURL(path.join(AQUI, 'galeria.html')).href, { largura: 1700, altura: 900 }), so = process.env.SO === 'depois';
try {
  await b.espera(`window.LAB && (document.body.classList.contains('ok') || LAB.erro)`); const erro = await b.js('LAB.erro'); if (erro) throw new Error(erro); await b.js('LAB.auto = false');
  for (const pedido of process.argv.slice(2)) {
    const [alvo, estado, luz, opcao = '', tempos = '', giro = '0.7', zoom = '0.8'] = pedido.split(':'), [grupo, modelo] = alvo.split('/'), quadros = tempos ? tempos.split(',').map(t => [+t, +giro]) : [0, .7, 1.5708, 3.1416].map(g => [+(process.env.T || 1.2), g]);
    const r = await b.js(`(() => { const P = document.createElement('canvas'), N = ${quadros.length}, L = Math.min(480, 1900 / N | 0), A = 500, lin = ${so ? 1 : 2}; P.width = N * L; P.height = A * lin; const x = P.getContext('2d'); x.imageSmoothingQuality = 'high';
      ${JSON.stringify(quadros)}.forEach(([t, g], i) => { LAB.usar({ grupo: '${grupo}', modelo: '${modelo}', estado: '${estado}', luz: '${luz}', ${opcao ? `opcao: '${opcao}',` : ''} giro: g, gira: false, zoom: ${zoom} }); LAB.U.uTempo.value = 20; LAB.avanca(Math.max(1, Math.round(t * 60)));
        const c = document.querySelector('#tela'), w = c.width, h = c.height, l = Math.min(w / 2, h * L / A), a = l * A / L; LAB.par.forEach((m, k) => { if (${so} && !k) return; const q = new LAB.THREE.Vector3(m.x, LAB.GRUPOS['${grupo}'].modelos['${modelo}'].olho, 0).project(LAB.R.cam), cx = (q.x * .5 + .5) * w, x0 = Math.max(k ? w / 2 : 0, Math.min((k ? w : w / 2) - l, cx - l / 2)); x.drawImage(c, x0, (h - a) / 2, l, a, i * L, (lin - 1 && k) * A, L, A); }); });
      return [P.toDataURL('image/jpeg', .92), LAB.GRUPOS['${grupo}'].lote]; })()`);
    const pasta = process.env.SAIDA || path.join(AQUI, r[1], 'capturas'); fs.mkdirSync(pasta, { recursive: true }); const nome = `prancha-${[modelo, estado, opcao, luz, tempos && 'ciclo'].filter(Boolean).join('-')}.jpg`; fs.writeFileSync(path.join(pasta, nome), Buffer.from(r[0].split(',')[1], 'base64')); console.log(nome);
  }
  console.log(((Date.now() - t0) / 1000).toFixed(1) + 's'); const e = b.erros.filter(e => !/X3595/.test(e)); if (e.length) console.log(e.slice(0, 4));
} finally { await b.fechar(); }
