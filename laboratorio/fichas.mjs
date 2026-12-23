// Ficha de cada modelo, medida na galeria: triângulos, malhas e tamanho. Uso: node fichas.mjs
// "na tela" é o que aparece naquele estado; "ao todo" soma o que está escondido (corpo tosado, mão aberta ou fechada).
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { abrir } from './navegador.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), b = await abrir(pathToFileURL(path.join(AQUI, 'galeria.html')).href, { largura: 320, altura: 200 });
try {
  await b.espera(`window.LAB && document.body.classList.contains('ok')`);
  const r = await b.js(`(() => { LAB.auto = false; const N = LAB.depois, V = LAB.THREE.Vector3, m4 = new LAB.THREE.Matrix4(), modelos = {}, itens = {}, multi = {};
    const mede = () => { let tris = 0, malhas = 0; const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const o of N.criadas) { if (!o.count) continue; malhas++; const p = o.geometry.attributes.position; tris += p.count / 3 * o.count; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); for (let k = 0; k < p.count; k++) new V().fromBufferAttribute(p, k).applyMatrix4(m4).toArray().forEach((q, e) => { lo[e] = Math.min(lo[e], q); hi[e] = Math.max(hi[e], q); }); } } return { tris, malhas, caixa: [1, 0, 2].map(e => +(hi[e] - lo[e]).toFixed(2)) }; };
    for (const [grupo, G] of Object.entries(LAB.GRUPOS)) for (const [modelo, c] of Object.entries(G.modelos)) { if (c.tipo === 'item') continue; for (const [estado] of c.estados) { if (!['peixe', 'ave'].includes(c.tipo) && !['parado', 'tosado', 'filhote'].includes(estado)) continue;
      LAB.usar({ grupo, modelo, estado, giro: 0, gira: false, zoom: 1 }); for (let i = 0; i < 5; i++) LAB.passo(1 / 60); const q = mede(), F = c.tipo === 'mob' || c.tipo === 'player' ? LAB.modeloAtual() : null;
      modelos[modelo + ' ' + estado] = { 'tris na tela': q.tris, 'malhas na tela': q.malhas, 'tris ao todo': F ? Object.values(F.juntas).reduce((s, j) => s + F.partes[j].tris.length, 0) : q.tris, 'malhas ao todo': F ? Object.keys(F.partes).length : q.malhas, 'altura x largura x fundo': c.tipo === 'peixe' || c.tipo === 'ave' ? '-' : q.caixa.join(' x ') }; } }
    for (const { k, base } of Object.values(LAB.itens)) if (!base && k !== 'multi' && N.temEscultura(k)) itens[k] = mede().tris;
    for (const m of ['pic', 'mac', 'pa', 'esp', 'enx', 'las']) { LAB.soItem(N, 'multi:' + m); multi[m] = mede().tris; } return { modelos, itens, multi }; })()`);
  console.table(r.modelos); const l = Object.entries(r.itens).sort((a, b) => a[1] - b[1]); console.log(`${l.length} itens: de ${l[0].join(' ')} a ${l.at(-1).join(' ')}, mediana ${l[l.length >> 1][1]}`);
  for (const f of ['pic', 'mac', 'pa', 'esp', 'enx']) console.log(f, ['madeira', 'pedra', 'cobre', 'ferro', 'prisma'].map(m => r.itens[f + '_' + m]).join(' | ')); console.log('multi', JSON.stringify(r.multi));
} finally { await b.fechar(); }
