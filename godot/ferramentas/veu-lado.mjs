// As criaturas da véu no jogo (Edge, sem janela) e no Godot, nas mesmas matrizes, câmera e luz: folha lado a lado e a diferença.
//   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-lado.mjs [tracos] [--so-godot]"     Sai em godot/saida/veu-lado/. As matrizes vêm das lutas de provas-veu.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { AQUI, EXE, GERADO, GODOT, RAIZ } from './comum.mjs'; import { naMesa } from './abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-lado.mjs"'); process.exit(2); }
const TRACOS = process.argv.includes('tracos'), S = path.join(GODOT, TRACOS ? 'saida/veu-tracos' : 'saida/veu-lado'), L = 960, A = 540, DIA = [15, 0, 0], CHAO = [[24, 0, 0, 0, 0, .2, 0, 99.9, 0, 0, 24, 0], [.32, .32, .34], DIA, { redondo: 0 }];
const indice = JSON.parse(fs.readFileSync(path.join(GERADO, 'partes/indice.json'), 'utf8')), linhas = m => [m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11]]; // das colunas da prova para as linhas de Matrix4.set
// Primeira pose da criatura k no estado pedido, tirada da luta. solta: tira o lugar no mundo, para a cena ficar na origem.
function pose(luta, k, estado, solta) {
  const { quadros } = JSON.parse(fs.readFileSync(path.join(GERADO, `provas/veu/${luta}.json`), 'utf8')); for (const q of quadros) for (const [i, m] of q.m.entries()) if (m[0] === k && m[9] === estado && q.pose?.[i] && q.pose[i] !== null) {
    const P = q.pose[i], c = solta ? [m[1], m[2] - .02, m[3]] : [0, 0, 0]; return Object.entries(P).filter(([, v]) => v).map(([j, v]) => { const l = linhas(v); l[3] -= c[0]; l[7] += 100 - c[1]; l[11] -= c[2]; return [k, indice[k].juntas[j], l, DIA]; });
  } throw new Error(`${k} nunca esteve em ${estado} na luta ${luta}`);
}
const lado = (l, dx) => l.map(([k, p, m, luz]) => [k, p, m.map((v, i) => i === 3 ? v + dx : v), luz]), verme = pose('sandworm', 'sandworm', 'golpe', true), cabeca = verme.find(p => p[1] === 'cabeca')[2], meio = [cabeca[3], cabeca[11]];
const inimigos = [...lado(pose('vigia', 'vigia', 'trava'), -3.6), ...lado(pose('vulto', 'vulto', 'arma'), -1.2), ...lado(pose('cisma', 'cisma', 'arma'), 1.2), ...lado(pose('arauto', 'arauto', 'guia'), 3.4)], frente = { p: [0, 102, -5.4], giro: Math.PI, olhar: -.16 };
// Com "tracos": as criaturas de verdade num instante escolhido, com o corpo e o traço que a função dela manda desenhar. quem: índice de cada uma; fios e fio ligam pelo índice.
const olha = (de, para) => { const d = para.map((v, i) => v - de[i]); return { p: de, giro: Math.atan2(-d[0], -d[2]), olhar: Math.atan2(d[1], Math.hypot(d[0], d[2])) }; }, NOITE = { hora: .75, tempo: 5 };
const MOMENTOS = [
  { nome: 'rasgo', ...NOITE, ...olha([.6, 102.6, 5.6], [.4, 100.9, 0]), quem: [{ t: 'vulto', p: [-1.6, 100, 0], yaw: .5, fz: 'brilho', fzT: .8, de: [-1.6, 100, 0] }, { t: 'vulto', p: [.6, 100, .3], yaw: 2.9, fz: 'surge', fzT: .2 }, { t: 'vulto', p: [2.8, 100, -.2], yaw: 3.4, fz: 'arma', fzT: .1 }] },
  { nome: 'circulo', ...NOITE, ...olha([.4, 103.4, 5.8], [.2, 100.2, .4]), quem: [{ t: 'cisma', p: [-2, 100, -1], yaw: Math.PI, fz: 'arma', fzT: .55, vida: 9 }, { t: 'cisma', p: [2.2, 100, -1.2], yaw: Math.PI, fz: 'arma', fzT: .3, parte: 1, cai: [2, 100, .8] }] },
  { nome: 'fios', ...NOITE, ...olha([1, 103.2, 7.2], [0, 101, 0]), quem: [{ t: 'arauto', p: [0, 100, -2.4], yaw: Math.PI, fz: 'guia', fzT: 1, fios: [[1, 1], [2, 1], [3, .55]] }, { t: 'cisma', p: [2.4, 100, .6], yaw: 2.9, fz: 'anda', fzT: 1, fio: 0 }, { t: 'vulto', p: [0, 100, 1.2], yaw: 3.2, fz: 'ronda', fzT: 1, fio: 0 }, { t: 'vigia', p: [-2.6, 100, .4], yaw: 3.3, fz: 'desperta', fzT: .3 }] },
  { nome: 'sopro', ...NOITE, ...olha([.5, 103.4, 6.4], [0, 100.6, 0]), quem: [{ t: 'arauto', p: [0, 100, 0], yaw: 3, fz: 'sopra', fzT: .5, fios: [] }] },
];
const CENAS = TRACOS ? MOMENTOS : [{ nome: 'inimigos_dia', ...frente, hora: .15, pecas: [CHAO], partes: inimigos }, { nome: 'inimigos_noite', ...frente, hora: .75, pecas: [CHAO], partes: inimigos.map(p => [...p.slice(0, 3), [9, 0, 7]]) },
  { nome: 'urso_dia', p: [4.5, 103.4, -7.5], giro: Math.PI - .52, olhar: -.12, hora: .15, pecas: [CHAO], partes: pose('urso_longo', 'urso', 'rugido') },
  { nome: 'sandworm_dia', p: [meio[0] + 6, 103.5, meio[1] + 8], giro: .64, olhar: -.05, hora: .15, pecas: [], partes: verme }];
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true }); const rot = path.join(S, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: path.join(S, 'godot'), janela: [L, A], cenas: CENAS }));
if (!process.argv.includes('--so-godot')) {
  const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), de = html.indexOf('<script type="module" id="fonte">'), fim = html.indexOf('</script', de), copia = path.join(S, 'jogo.html'); fs.writeFileSync(copia, html.slice(0, fim) + '\n;window.T.avalia = x => eval(x);\n' + html.slice(fim)); // cópia: nada em src/ muda
  const e = await abrir(pathToFileURL(copia).href + '?teste', { L, A }); try {
    await e.espera('window.T?.avalia&&T.U.uRuido.value&&T.U.uTex.value&&T.R.m');
    // O mundo é um chão liso até y = 100, com a luz da cena. Noventa quadros assentam a pose e as luzes de magia, que entram aos poucos.
    if (TRACOS) for (const c of CENAS) { fs.writeFileSync(path.join(S, 'jogo', c.nome + '.png'), Buffer.from((await e.js(`(()=>{ const a=T.avalia, {R,U,J,OP}=T, c=${JSON.stringify(c)}, N=T.Nucleo;
      if(!window.pronto){ R.qualidade('media'); R.escala=1; R.tamanho(${L},${A}); R.ajustar=()=>{}; window.pronto=1; R.volume=false; OP.particulas=1; } for(const s of [R.sol,R.pla,R.lon,R.agu,R.vid]) s.visible=false; R.agu.children.length=0; R.vid.children.length=0;
      J.m=new N.Mundo(); for(let x=-3;x<3;x++) for(let z=-3;z<3;z++){ const b=new Uint8Array(256*144); b.fill(N.B.areia,0,256*100); const k=J.m.entrar(x,z,b,99)||J.m.chunk(x,z); k.l[0].fill(9); k.l[1].fill(0); k.l[2].fill(7); } J.mobs=c.quem.map((q,i)=>{ const D=a('MOB')[q.t]; return { d:D, v:[0,0,0], l:D.l, h:D.h, vida:D.vida, alvoYaw:q.yaw, pensa:0, anda:0, fase:i*1.7+.4, dor:0, espera:0, medo:0, chao:true, bote:0, ...q, fios:undefined, fio:undefined }; });
      c.quem.forEach((q,i)=>{ if(q.fios) J.mobs[i].fios=q.fios.map(([k,v])=>({a:J.mobs[k],k:v})); if(q.fio!==undefined) J.mobs[i].fio={de:J.mobs[q.fio],d:J.mobs[i].d}; });
      R.cam.position.set(...c.p); R.cam.rotation.order='YXZ'; R.cam.rotation.set(c.olhar,c.giro,0); R.cam.fov=74; R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld(); R.dano=0;
      for(let i=0;i<90;i++){ const t=c.tempo-(89-i)/60; R.zerar(); a('abrirModelos')(); R.ceu(c.hora,7); U.uNev.value=.0043; U.uTempo.value=t; U.uCeuCam.value=1; U.uAgua.value=0; U.uMao.value=0; U.uMolha.value=U.uFecha.value=U.uCob.value=U.uPingo.value=0; a('MG_limpa')();
        const [M_,cor,,o]=${JSON.stringify(CHAO)}; R.peca(a('M')().set(...M_,0,0,0,1),cor,[9,0,7],o); for(const m of J.mobs){ const b=a('M')(); a('monta')(b,...m.p,0,m.yaw,0,1,1,1); a('desenharModelo')(m,b,t,i?1/60:0,a('luzEm')([m.p[0],m.p[1]+m.h*.6,m.p[2]]),false); m.d.traca?.(m,t); }
        a('fecharModelos')(); R.expAlvo=R.exp=1.05+R.noite*.85; R.quadros=0; if(i>55) R.desenhar(i<89?1/60:1/60); } return document.querySelector('#jogo').toDataURL('image/png'); })()`)).split(',')[1], 'base64')); console.log('jogo: foto', c.nome); }
    else for (const c of CENAS) { fs.writeFileSync(path.join(S, 'jogo', c.nome + '.png'), Buffer.from((await e.js(`(()=>{ const a=T.avalia, {R,U}=T, c=${JSON.stringify(c)}, mat=m=>a('M')().set(...m,0,0,0,1);
      if(!window.pronto){ R.qualidade('media'); R.escala=1; R.tamanho(${L},${A}); R.ajustar=()=>{}; window.pronto=1; R.volume=false; } for(const s of [R.sol,R.pla,R.lon,R.agu,R.vid,R.ext]) s.visible=false; R.agu.children.length=0; R.vid.children.length=0;
      R.cam.position.set(...c.p); R.cam.rotation.order='YXZ'; R.cam.rotation.set(c.olhar,c.giro,0); R.cam.fov=74; R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld();
      R.zerar(); a('abrirModelos')(); R.ceu(c.hora,7); U.uNev.value=.0043; U.uTempo.value=3; U.uCeuCam.value=1; U.uAgua.value=0; U.uMao.value=0; U.uMolha.value=U.uFecha.value=U.uCob.value=U.uPingo.value=0; R.dano=0;
      for(const [m,cor,luz,o] of c.pecas) R.peca(mat(m),cor,luz,o); for(const [k,p,m,luz] of c.partes) a('porParte')((/^(sandworm|urso)$/.test(k)?a('CH_modelo')(k):a('prepararModelo')(a('ESCULPIDOS')[k])).partes[p],mat(m),luz,0);
      a('fecharModelos')(); R.expAlvo=R.exp=1.05+R.noite*.85; R.quadros=0; R.desenhar(0); return document.querySelector('#jogo').toDataURL('image/png'); })()`)).split(',')[1], 'base64')); console.log('jogo: foto', c.nome); }
    if (e.erros.length) console.log('erros na página:', e.erros.slice(0, 3));
  } finally { await e.fechar(); }
}
await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', `${L}x${A}`, '-s', TRACOS ? 'res://provas/veu_tracos.gd' : 'res://provas/ar_lado.gd', '--', '--roteiro=' + rot]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'lado.jpg'), '2', '900', ...CENAS.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c.nome}.png::${c.nome} · ${d}`))], { stdio: 'inherit' }); spawnSync('python', [path.join(AQUI, 'diferenca.py'), path.join(S, 'jogo'), path.join(S, 'godot'), path.join(S, 'diferenca.json')], { stdio: 'inherit' }); process.exit(0);
