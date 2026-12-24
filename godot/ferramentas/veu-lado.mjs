// As criaturas da véu no jogo (Edge, sem janela) e no Godot, nas mesmas matrizes, câmera e luz: folha lado a lado e a diferença.
//   node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-lado.mjs [--so-godot]"     Sai em godot/saida/veu-lado/. As matrizes vêm das lutas de provas-veu.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { AQUI, EXE, GERADO, GODOT, RAIZ } from './comum.mjs'; import { naMesa } from './abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/ferramentas/veu-lado.mjs"'); process.exit(2); }
const S = path.join(GODOT, 'saida/veu-lado'), L = 960, A = 540, DIA = [15, 0, 0], CHAO = [[24, 0, 0, 0, 0, .2, 0, 99.9, 0, 0, 24, 0], [.32, .32, .34], DIA, { redondo: 0 }];
const indice = JSON.parse(fs.readFileSync(path.join(GERADO, 'partes/indice.json'), 'utf8')), linhas = m => [m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11]]; // das colunas da prova para as linhas de Matrix4.set
// Primeira pose da criatura k no estado pedido, tirada da luta. solta: tira o lugar no mundo, para a cena ficar na origem.
function pose(luta, k, estado, solta) {
  const { quadros } = JSON.parse(fs.readFileSync(path.join(GERADO, `provas/veu/${luta}.json`), 'utf8')); for (const q of quadros) for (const [i, m] of q.m.entries()) if (m[0] === k && m[9] === estado && q.pose?.[i] && q.pose[i] !== null) {
    const P = q.pose[i], c = solta ? [m[1], m[2] - .02, m[3]] : [0, 0, 0]; return Object.entries(P).filter(([, v]) => v).map(([j, v]) => { const l = linhas(v); l[3] -= c[0]; l[7] += 100 - c[1]; l[11] -= c[2]; return [k, indice[k].juntas[j], l, DIA]; });
  } throw new Error(`${k} nunca esteve em ${estado} na luta ${luta}`);
}
const lado = (l, dx) => l.map(([k, p, m, luz]) => [k, p, m.map((v, i) => i === 3 ? v + dx : v), luz]), verme = pose('sandworm', 'sandworm', 'golpe', true), cabeca = verme.find(p => p[1] === 'cabeca')[2], meio = [cabeca[3], cabeca[11]];
const inimigos = [...lado(pose('vigia', 'vigia', 'trava'), -3.6), ...lado(pose('vulto', 'vulto', 'arma'), -1.2), ...lado(pose('cisma', 'cisma', 'arma'), 1.2), ...lado(pose('arauto', 'arauto', 'guia'), 3.4)], frente = { p: [0, 102, -5.4], giro: Math.PI, olhar: -.16 };
const CENAS = [{ nome: 'inimigos_dia', ...frente, hora: .15, pecas: [CHAO], partes: inimigos }, { nome: 'inimigos_noite', ...frente, hora: .75, pecas: [CHAO], partes: inimigos.map(p => [...p.slice(0, 3), [9, 0, 7]]) },
  { nome: 'urso_dia', p: [4.5, 103.4, -7.5], giro: Math.PI - .52, olhar: -.12, hora: .15, pecas: [CHAO], partes: pose('urso_longo', 'urso', 'rugido') },
  { nome: 'sandworm_dia', p: [meio[0] + 6, 103.5, meio[1] + 8], giro: .64, olhar: -.05, hora: .15, pecas: [], partes: verme }];
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true }); const rot = path.join(S, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: path.join(S, 'godot'), janela: [L, A], cenas: CENAS }));
if (!process.argv.includes('--so-godot')) {
  const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), de = html.indexOf('<script type="module" id="fonte">'), fim = html.indexOf('</script', de), copia = path.join(S, 'jogo.html'); fs.writeFileSync(copia, html.slice(0, fim) + '\n;window.T.avalia = x => eval(x);\n' + html.slice(fim)); // cópia: nada em src/ muda
  const e = await abrir(pathToFileURL(copia).href + '?teste', { L, A }); try {
    await e.espera('window.T?.avalia&&T.U.uRuido.value&&T.U.uTex.value&&T.R.m');
    for (const c of CENAS) { fs.writeFileSync(path.join(S, 'jogo', c.nome + '.png'), Buffer.from((await e.js(`(()=>{ const a=T.avalia, {R,U}=T, c=${JSON.stringify(c)}, mat=m=>a('M')().set(...m,0,0,0,1);
      if(!window.pronto){ R.qualidade('media'); R.escala=1; R.tamanho(${L},${A}); R.ajustar=()=>{}; window.pronto=1; R.volume=false; } for(const s of [R.sol,R.pla,R.lon,R.agu,R.vid,R.ext]) s.visible=false; R.agu.children.length=0; R.vid.children.length=0;
      R.cam.position.set(...c.p); R.cam.rotation.order='YXZ'; R.cam.rotation.set(c.olhar,c.giro,0); R.cam.fov=74; R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld();
      R.zerar(); a('abrirModelos')(); R.ceu(c.hora,7); U.uNev.value=.0043; U.uTempo.value=3; U.uCeuCam.value=1; U.uAgua.value=0; U.uMao.value=0; U.uMolha.value=U.uFecha.value=U.uCob.value=U.uPingo.value=0; R.dano=0;
      for(const [m,cor,luz,o] of c.pecas) R.peca(mat(m),cor,luz,o); for(const [k,p,m,luz] of c.partes) a('porParte')((/^(sandworm|urso)$/.test(k)?a('CH_modelo')(k):a('prepararModelo')(a('ESCULPIDOS')[k])).partes[p],mat(m),luz,0);
      a('fecharModelos')(); R.expAlvo=R.exp=1.05+R.noite*.85; R.quadros=0; R.desenhar(0); return document.querySelector('#jogo').toDataURL('image/png'); })()`)).split(',')[1], 'base64')); console.log('jogo: foto', c.nome); }
    if (e.erros.length) console.log('erros na página:', e.erros.slice(0, 3));
  } finally { await e.fechar(); }
}
await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', `${L}x${A}`, '-s', 'res://provas/ar_lado.gd', '--', '--roteiro=' + rot]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'lado.jpg'), '2', '900', ...CENAS.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c.nome}.png::${c.nome} · ${d}`))], { stdio: 'inherit' }); spawnSync('python', [path.join(AQUI, 'diferenca.py'), path.join(S, 'jogo'), path.join(S, 'godot'), path.join(S, 'diferenca.json')], { stdio: 'inherit' }); process.exit(0);
