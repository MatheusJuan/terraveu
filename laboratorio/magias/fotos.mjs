// Fotos de comparação, no jogo: node laboratorio/magias/fotos.mjs <pasta>
// luz: a mesma cena com e sem as luzes de magia. opcoes: tudo ligado, sem partículas, movimento reduzido. paleta: a mesma biblioteca com brasa. lugares: neve e dunas ao sol.
import fs from 'node:fs'; import path from 'node:path'; import { cena } from './cena.mjs';
const [, , pasta] = process.argv, D = path.join(pasta, 'imagens'), n = await cena({ largura: 1280, altura: 720, qual: 'alta', dist: 5 }); fs.mkdirSync(D, { recursive: true });
const ORB = { selo: '.6,6.6,3.2,1', feixe: '.95,9.5,3.4,1.4', chuva: '2.2,15,6.5,4', portal: '.6,5.2,2,1.6', campo: '.6,11.5,5.6,1', coroa: '.6,5.6,2.4,1.7' }, QUANDO = { selo: 1.3, feixe: 2.5, chuva: 2.5, portal: 1.7, campo: 3.4, coroa: 2 }, BRASA = '{prende:[1.25,.3,.05],fere:[1.3,.72,.12],saida:[.5,1.05,.8],nucleo:[1.9,1.45,.9]}';
const tira = async (nome, tipo, { luz = 1, graos = 1, calmo = 0, brasa = 0 } = {}) => {
  await n.js(`(()=>{ const h=T.J.t; T.OP.particulas=${graos}; Object.defineProperty(matchMedia('(prefers-reduced-motion:reduce)').constructor.prototype,'matches',{configurable:true,get(){ return /reduced/.test(this.media)&&${!!calmo}; }}); Q.orbita(${ORB[tipo]}); T.J.mobs.length=0; T.J.part.length=0; T.quadro(10); T.R.exp=T.R.expAlvo; const m=Q.lanca('${tipo}'${brasa ? `,{paleta:${BRASA}}` : ''}); while(m.idade<${QUANDO[tipo]}){ T.quadro(1); T.J.t=h; } if(!${luz}){ const d=T.R.desenhar; T.R.desenhar=function(dt){ T.MG_T.luzes.length=0; T.MG_acesas().length=0; return d.call(this,dt); }; T.quadro(2); T.R.desenhar=d; } return 0; })()`); await n.foto(path.join(D, nome + '.jpg'), 90); await n.js('T.OP.particulas=1; T.MG.ativas.length=0; 0'); };
try {
  await n.mundo(); await n.js('Q.hud(0); Q.inteiro=true; 0'); await n.lugar('campina', .72); await n.js('Q.pedra()'); await n.js('T.quadro(60); 0');
  for (const t of ['selo', 'feixe']) { await tira(`luz-${t}-com`, t); await tira(`luz-${t}-sem`, t, { luz: 0 }); } for (const [k, o] of [['tudo', {}], ['sem-particulas', { graos: 0 }], ['movimento-reduzido', { calmo: 1 }]]) await tira('opcoes-campo-' + k, 'campo', o); for (const t of ['selo', 'coroa']) await tira('paleta-brasa-' + t, t, { brasa: 1 });
  for (const l of ['neve', 'dunas']) { await n.lugar(l, .2); for (const t of ['selo', 'campo']) await tira(`sol-${l}-${t}`, t); }
  console.log(n.erros.length ? n.erros.join('\n') : 'sem erro');
} finally { await n.fechar(); } process.exit(0);
