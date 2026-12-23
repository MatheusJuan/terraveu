// As mesmas cenas, câmeras e instantes em duas versões, para comparar cor: node laboratorio/magias/paleta.mjs <pasta> <rótulo> [html da outra versão]
import fs from 'node:fs'; import path from 'node:path'; import { cena } from './cena.mjs'; const [, , pasta, rotulo, html] = process.argv, D = path.join(pasta, rotulo); fs.mkdirSync(D, { recursive: true });
const ORB = { selo: '.6,6.6,3.2,1', feixe: '.95,9.5,3.4,1.4', chuva: '2.2,14,6,3.4', portal: '.6,5.2,2,1.6', campo: '.6,10.5,5.2,1', coroa: '.6,5.6,2.4,1.7' };
const L = [['noite', 'campina', .72, 1, [['selo', 1.3], ['selo', 2.02], ['feixe', 2.0], ['feixe', 2.45], ['chuva', 2.45], ['portal', 1.75], ['campo', 3.4], ['coroa', 2]]], ['dia', 'campina', .2, 1, [['selo', 1.3], ['feixe', 2.0], ['campo', 3.4]]], ['neve', 'neve', .2, 0, [['selo', 1.3], ['chuva', 2.45], ['campo', 3.4]]]];
const n = await cena({ largura: 960, altura: 540, dist: 5, html });
try {
  if (n.erros.length) throw new Error(n.erros[0].slice(0, 700)); await n.mundo(); await n.js('Q.hud(0); 0');
  for (const [nome, lugar, t, pedra, casos] of L) { await n.lugar(lugar, t); if (pedra) { await n.js('Q.pedra()'); await n.js('T.quadro(60); 0'); } for (const [tipo, q] of casos) { const orb = nome === 'neve' && tipo === 'chuva' ? '.55,8,4.2,1' : ORB[tipo]; await n.js(`(()=>{ T.J.mobs.length=0; T.J.part.length=0; Q.orbita(${orb}); T.J.t=${t}; T.quadro(12); T.R.exp=T.R.expAlvo; const m=Q.lanca('${tipo}'); while(m.idade<${q}){ T.J.part.length=0; T.quadro(1); T.J.t=${t}; } return 0; })()`); await n.foto(path.join(D, `${nome}-${tipo}-${String(q).replace('.', '')}.jpg`), 92); } }
  console.log(rotulo, n.erros.length ? n.erros[0].slice(0, 500) : 'sem erro');
} finally { await n.fechar(); } process.exit(0);
