// Pranchas do laboratório: cada criatura de frente, 3/4, lado e costas, ao lado do player. Uso: node laboratorio/fauna/pranchas.mjs <pasta> [criatura[:estado[:luz[:tempo]]]] ...
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { abrir } from './edge.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), [pasta = path.join(AQUI, 'saida/pranchas'), ...pedidos] = process.argv.slice(2), b = await abrir(pathToFileURL(path.join(AQUI, 'saida/laboratorio.html')).href, { L: 1600, A: 560 });
try {
  await b.espera('window.LAB && (LAB.pronto || LAB.erro)'); if (await b.js('LAB.erro')) throw new Error(await b.js('LAB.erro')); await b.js(`LAB.auto = false; LAB.so = true; document.querySelector('#mesa').classList.add('so')`);
  const lista = pedidos.length ? pedidos : (await b.js('LAB.criaturas')).map(k => k + ':parado:dia');
  for (const p of lista) { const [k, estado, luz = 'dia', tempo = 1.2, zoom = 1, giro = 0, alto = .2] = p.split(':'); for (const e of estado && estado !== '*' ? [estado] : await b.js(`LAB.estados('${k}')`)) { await b.js(`(() => { LAB.usar({ criatura: '${k}', estado: '${e}', luz: '${luz}', zoom: ${zoom}, giro: ${giro}, alto: ${alto} }); const n = Math.round(${tempo} * 60); for (let i = 0; i < n; i++) LAB.passo(1 / 60); })()`); await b.foto(path.join(path.resolve(pasta), `${k}-${e}${luz === 'dia' ? '' : '-' + luz}${pedidos.length && p.split(':')[3] ? '-t' + tempo : ''}.jpg`)); } }
  if (b.erros.length) console.log('ERROS', b.erros); else console.log('pranchas prontas:', lista.length);
} finally { await b.fechar(); }
