// Capturas do jogo real, mesma câmera e mesma luz: node objetos/fotos.mjs <antes|depois> [objetos...]
import path from 'node:path'; import { abrir, PRACA, FOTO, grava, AQUI } from './navegador.mjs';
const [versao = 'depois', ...so] = process.argv.slice(2), quer = k => !so.length || so.includes(k), SAIDA = path.join(AQUI, 'capturas', versao);
const n = await abrir({ largura: 640, altura: 560 });
try {
  await n.ir(versao); const [X, Y, Z] = await n.js(PRACA), c = [X + .5, Y + .5, Z + .5];
  const LADOS = { frente: [0, 1], direita: [1, 0], costas: [0, -1], esquerda: [-1, 0], quina: [.8, .75] };
  const ALTO = [2.35, 1.15, .32]; // mais longe e mirando mais alto: cabe a fumaça e a tampa aberta
  const tira = async (nome, dir, t, dist = 1.75, alt = .85, mira = -.04) => grava(path.join(SAIDA, nome + '.png'), await n.js(FOTO([c[0] + dir[0] * dist, c[1] + alt, c[2] + dir[1] * dist], [c[0], c[1] + mira, c[2]], t)));
  const poe = b => n.js(`(()=>{ const {J}=T; J.part.length=0; J.cont.delete('${[X, Y, Z]}'); T.por(${X},${Y},${Z},0); J.solto.length=0; T.por(${X},${Y},${Z},T.Nucleo.B['${b}']); T.quadro(3); })()`);
  for (const [k, b] of [['bancada', 'bancada'], ['fornalha', 'fornalha'], ['fornalha-ligada', 'fornalha_on'], ['bau', 'bau'], ['lanterna', 'lanterna_abobora']]) {
    if (!quer(k)) continue; await poe(b);
    // Ligada de verdade: com minério e carvão, deixando a fumaça do jogo sair.
    if (k === 'fornalha-ligada') await n.js(`(()=>{ const {J,Nucleo:N}=T; J.cont.set('${[X, Y, Z]}',{t:'forno',slots:[N.novo('ferro_bruto',40),N.novo('carvao',20),null],fogo:0,total:0,prog:0,xp:0}); J.estado='jogo'; T.simular(240); })()`);
    for (const [l, d] of Object.entries(LADOS)) await tira(`${k}-${l}`, d, .2, ...k === 'fornalha-ligada' ? ALTO : []);
    if (k !== 'bau') { await tira(`${k}-noite-quina`, LADOS.quina, .75); if (k === 'lanterna') for (const l of ['frente', 'direita', 'costas', 'esquerda']) await tira(`${k}-noite-${l}`, LADOS[l], .75); }
    if (k === 'bau') for (const [nome, t] of [['inicio', .001], ['meio', .5], ['aberto', 1]]) for (const [l, d] of Object.entries(LADOS)) {
      // Abre pelo lado de quem olha, do jeito do jogo, e congela a tampa no ponto pedido.
      await n.js(`(()=>{ const {J}=T; J.estado='jogo'; J.usou=0; J.j.agacha=false; J.j.inv.fill(null); J.j.p=[${c[0] + d[0] * 1.75},${Y},${c[2] + d[1] * 1.75}]; J.j.yaw=Math.atan2(${d[0]},${d[1]}); J.alvo={x:${X},y:${Y},z:${Z},id:J.m.get(${X},${Y},${Z}),n:[0,1,0],t:1}; T.usar(); if(!J.bau) throw new Error('baú não abriu'); J.bau.t=${t}; J.bau.abriu=true; T.R.nP=0; })()`);
      if (nome === 'inicio' && l !== 'quina') { await n.js(`T.J.bau.alvo=0; T.J.bau.t=0; T.quadro(2); 0`); continue; } await tira(`${k}-${nome}-${l}`, d, .2, ...nome === 'inicio' ? [] : ALTO); await n.js(`(()=>{ const {J}=T; J.bau.alvo=0; J.bau.t=0; T.quadro(2); J.estado='jogo'; })()`);
    }
  }
  if (quer('icones')) { const l = await n.js(`(()=>{ T.abrirTela('criativo'); document.querySelector('[data-cat="Construção"]').click(); const o={}; for(const k of ['bancada','fornalha','bau','lanterna_abobora']) o[k]=document.querySelector('[data-dar='+k+'] img').src; T.fecharTela(); return o; })()`); for (const k in l) if (l[k].startsWith('data:image/png')) grava(path.join(SAIDA, `icone-${k}.png`), l[k].split(',')[1]); }
  if (quer('mao')) for (const k of ['bancada', 'fornalha', 'bau', 'lanterna_abobora']) grava(path.join(SAIDA, `mao-${k}.png`), await n.js(`(()=>{ const {J,R}=T,j=J.j; T.por(${X},${Y},${Z},0); j.inv.fill(null); j.inv[0]=T.Nucleo.novo('${k}'); j.sel=0; j.p=[${c[0]},${Y},${c[2] + 5}]; j.yaw=0; j.pit=-.1; J.t=.2; J.estado='jogo'; J.troca=1; for(let i=0;i<30;i++) T.quadro(1); R.exp=R.expAlvo; T.quadro(1,0); return document.querySelector('#jogo').toDataURL('image/png').split(',')[1]; })()`));
  // Contorno da mira e rachadura da mineração, do jeito que o jogador vê.
  if (quer('contorno')) for (const [k, b, f] of [['bancada', 'bancada', 'mac'], ['fornalha', 'fornalha', 'pic'], ['bau', 'bau', 'mac'], ['lanterna', 'lanterna_abobora', 'mac']]) {
    await poe(b);
    for (const [fase, alvo] of [['mira', 0], ['quebrando', .5]]) grava(path.join(SAIDA, `contorno-${k}-${fase}.png`), await n.js(`(()=>{ const {J,R}=T,j=J.j,N=T.Nucleo; J.criativo=false; J.voa=false; J.mobs.length=0; T.OP.fov=R.cam.fov=48; R.cam.updateProjectionMatrix(); j.inv.fill(null); j.inv[0]=N.novo('${f}_madeira'); j.sel=0; j.p=[${c[0] + 1.35},${Y},${c[2] + 1.6}]; j.v=[0,0,0];
      const d=[-1.35,-1.25,-1.6]; j.yaw=Math.atan2(-d[0],-d[2]); j.pit=Math.atan2(d[1],Math.hypot(d[0],d[2])); J.t=.2; J.estado='jogo'; J.rato[0]=${alvo > 0}; for(let i=0;i<400;i++){ T.simular(1); if((J.minera?.p||0)>=${alvo}&&i>3) break; } const p=J.minera?.p||0; T.quadro(1,0); R.exp=R.expAlvo; T.quadro(1,0); const s=document.querySelector('#jogo').toDataURL('image/png').split(',')[1]; J.rato[0]=false; J.minera=null; J.criativo=true; if(${alvo}&&!p) throw new Error('não minerou'); return s; })()`));
  }
  if (n.erros.length) { console.log('ERROS', n.erros); process.exitCode = 1; }
} finally { await n.fechar(); }
