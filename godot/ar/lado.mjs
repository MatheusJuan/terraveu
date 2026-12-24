// As mesmas peças no jogo (Edge, sem janela) e no Godot, com câmera, hora, instante e luz iguais; depois a folha lado a lado e a diferença.
//   node godot/ferramentas/vez.mjs tela "node godot/ar/lado.mjs [cena ...] [--so-godot | --so-jogo]"     Sai em godot/saida/ar/. As fotos do jogo ficam guardadas: depois da primeira vez, basta --so-godot.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { AQUI, EXE, GODOT, RAIZ } from '../ferramentas/comum.mjs'; import { naMesa } from '../ferramentas/abrir-godot.mjs'; import { CENAS } from './lado-cenas.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/ar/lado.mjs"'); process.exit(2); }
const a = process.argv.slice(2), S = path.join(GODOT, 'saida/ar'), quais = a.filter(x => !x.startsWith('--')), lista = Object.entries(CENAS).filter(([k]) => !quais.length || quais.includes(k)).map(([nome, c]) => ({ nome, ...c })), L = 960, A = 540;
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true }); const rot = path.join(S, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: path.join(S, 'godot'), janela: [L, A], cenas: lista }));
// Cópia do jogo com uma janela para os nomes de dentro: nada em src/ muda.
if (!a.includes('--so-godot')) {
  const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), de = html.indexOf('<script type="module" id="fonte">'), fim = html.indexOf('</script', de), copia = path.join(S, 'jogo.html'); fs.writeFileSync(copia, html.slice(0, fim) + '\n;window.T.avalia = x => eval(x);\n' + html.slice(fim));
  const e = await abrir(pathToFileURL(copia).href + '?teste', { L, A }); try {
    await e.espera('window.T?.avalia&&T.U.uRuido.value&&T.U.uTex.value&&T.R.m');
    for (const c of lista) fs.writeFileSync(path.join(S, 'jogo', c.nome + '.png'), Buffer.from((await e.js(`(()=>{ const a=T.avalia, {R,U,J}=T, c=${JSON.stringify(c)}, M4=a('M'), mat=m=>M4().set(...m,0,0,0,1);
      if(R.nomeQ!=='alta'||!window.pronto){ R.qualidade('media'); R.escala=1; R.tamanho(${L},${A}); R.ajustar=()=>{}; window.pronto=1; R.volume=false; } for(const s of [R.sol,R.pla,R.lon,R.agu,R.vid,R.ext]) s.visible=false; R.agu.children.length=0; R.vid.children.length=0;
      R.cam.position.set(...c.p); R.cam.rotation.order='YXZ'; R.cam.rotation.set(c.olhar,c.giro,0); R.cam.fov=c.campo||74; R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld();
      R.zerar(); a('abrirModelos')(); R.ceu(c.hora,7); U.uNev.value=.0043; U.uTempo.value=c.tempo||3; U.uCeuCam.value=1; U.uAgua.value=0; U.uMao.value=c.uMao||0; U.uMaoP.value.copy(R.cam.position); U.uMolha.value=U.uFecha.value=U.uCob.value=U.uPingo.value=0; R.dano=0;
      const de=(m,p)=>{ if(m==='itens') return a('itemDe')(p); if(m==='multi') return a('esculturaDe')('multi_'+p,a('MULTI')[p]); const F=/^(ch_|sandworm$|urso$|fenix$|fx_solto$)/.test(m)?a('CH_modelo')(m):m==='ro_rosto'?T.avalia('prepararModelo(RO_ROSTO)'):a('prepararModelo')(a('ESCULPIDOS')[m]); return F.partes[p]||F.partes[F.juntas[p]]; };
      for(const [m,cor,luz,o] of c.pecas||[]) R.peca(mat(m),cor,luz,o||{}); for(const [m,p,b,luz,jeito,cor] of c.partes||[]) a('porParte')(de(m,p),mat(b),luz,jeito||0,cor);
      a('fecharModelos')(); R.expAlvo=R.exp=1.05+R.noite*.85; R.quadros=0; R.desenhar(0); return document.querySelector('#jogo').toDataURL('image/png'); })()`)).split(',')[1], 'base64'));
    if (e.erros.length) console.log('erros na página:', e.erros.slice(0, 3));
  } finally { await e.fechar(); }
}
if (!a.includes('--so-jogo')) await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', `${L}x${A}`, '-s', 'res://provas/ar_lado.gd', '--', '--roteiro=' + rot]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
if (!a.includes('--so-jogo')) { const f = lista.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c.nome}.png::${c.nome} · ${d}`)); spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'lado.jpg'), '2', '960', ...f], { stdio: 'inherit' }); spawnSync('python', [path.join(AQUI, 'diferenca.py'), path.join(S, 'jogo'), path.join(S, 'godot'), path.join(S, 'diferenca.json')], { stdio: 'inherit' }); }
process.exit(0);
