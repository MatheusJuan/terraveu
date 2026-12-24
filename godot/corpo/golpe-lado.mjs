// Os golpes da 1.61 no impacto, no jogo (Edge, sem janela) e no Godot, na mesma câmera e luz: folha lado a lado.
//   node godot/ferramentas/vez.mjs tela "node godot/corpo/golpe-lado.mjs [--so-godot]"     Sai em godot/saida/golpe-lado/lado.jpg
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { EXE, GODOT, RAIZ } from '../ferramentas/comum.mjs'; import { naMesa } from '../ferramentas/abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/corpo/golpe-lado.mjs"'); process.exit(2); }
const S = path.join(GODOT, 'saida/golpe-lado'), L = 960, A = 540, ANTES = { mao: .2, esp: .28, pic: .38, pa: .36, enx: .38, mac: .45 }, REC = { mao: .5, esp: .7, pic: .9, pa: .9, enx: .9, mac: 1.1 };
// passa: quanto depois do impacto. Em terceira pessoa o corpo segue J.golpe, que se apaga em 0,3 s: ali a foto é no começo do golpe e no impacto.
const cena = (nome, k, ferr, tipo, vista = 0, quando = 'impacto') => { const f = ferr || 'mao', antes = ANTES[f], fim = antes + .2; return { nome, k, ferr, tipo, vista, antes, fim, dur: REC[f] * .9, p: quando === 'impacto' ? fim : quando === 'arma' ? antes : .15 / (REC[f] * .9), hora: .2 }; };
const CENAS = [cena('soco', null, null, 'soco'), cena('gancho', null, null, 'gancho'), cena('picareta de cima', 'pic_ferro', 'pic', 'cima'), cena('espada de lado', 'esp_ferro', 'esp', 'lado'), cena('espada de reves', 'esp_ferro', 'esp', 'reves'), cena('pa estocando', 'pa_cobre', 'pa', 'estoca'), cena('machado armado', 'mac_pedra', 'mac', 'cima', 0, 'arma'), cena('multi com lamina', 'multi', 'esp', 'lado'), cena('terceira pessoa, espada, 0,15 s', 'esp_ferro', 'esp', 'lado', 2, 'meio'), cena('terceira pessoa, espada, impacto', 'esp_ferro', 'esp', 'lado', 2)];
CENAS.push({ nome: 'trilho na mao', k: 'trilho', vista: 0, hora: .2 }, { nome: 'vagonete na mao', k: 'vagonete', vista: 0, hora: .2 }, { nome: 'trilho e vagonete no chao', k: null, vista: 0, hora: .2, chao: ['trilho', 'vagonete'] });
const CHAO = [[24, 0, 0, 0, 0, .2, 0, 99.9, 0, 0, 24, 0], [.32, .32, .34]];
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true }); const rot = path.join(S, 'roteiro.json'); fs.writeFileSync(rot, JSON.stringify({ saida: path.join(S, 'godot'), janela: [L, A], cenas: CENAS }));
if (!process.argv.includes('--so-godot')) {
  const html = fs.readFileSync(path.join(RAIZ, 'terraveu.html'), 'utf8'), de = html.indexOf('<script type="module" id="fonte">'), fim = html.indexOf('</script', de), copia = path.join(S, 'jogo.html'); fs.writeFileSync(copia, html.slice(0, fim) + '\n;window.T.avalia = x => eval(x);\n' + html.slice(fim)); // cópia: nada em src/ muda
  const e = await abrir(pathToFileURL(copia).href + '?teste', { L, A }); try {
    await e.espera('window.T?.avalia&&T.U.uRuido.value&&T.U.uTex.value&&T.R.m');
    for (const c of CENAS) { fs.writeFileSync(path.join(S, 'jogo', c.nome + '.png'), Buffer.from((await e.js(`(()=>{ const a=T.avalia, {R,U,J}=T, c=${JSON.stringify(c)}, N=T.Nucleo;
      if(!window.pronto){ R.qualidade('media'); R.escala=1; R.tamanho(${L},${A}); R.ajustar=()=>{}; window.pronto=1; R.volume=false; J.m=new N.Mundo(); for(let x=-3;x<3;x++) for(let z=-3;z<3;z++){ const b=new Uint8Array(256*144); b.fill(N.B.areia,0,256*100); const k=J.m.entrar(x,z,b,99)||J.m.chunk(x,z); k.l[0].fill(15); k.l[1].fill(0); k.l[2].fill(0); } }
      for(const s of [R.sol,R.pla,R.lon,R.agu,R.vid]) s.visible=false; R.agu.children.length=0; R.vid.children.length=0;
      const novo=a('novo'); J.j=a('novoJogador')([0,100,0]); Object.assign(J.j,{yaw:0,pit:-.05,chao:true,anda:0,ritmo:0}); J.j.inv[0]=c.k&&novo(c.k,1); J.j.sel=0; Object.assign(J,{estado:'jogo',tela:null,vista:c.vista,troca:1,solta:0,comendo:null,tiro:null,minera:null,alvo:null,pesca:null,modo:c.ferr||'pic',mobs:[],solto:[]}); a('usarAparencia')(null); a('EU').semente=0; a('visual').delete(a('EU'));
      R.cam.rotation.order='YXZ'; R.cam.fov=74; R.cam.position.set(...a('olho')()); R.cam.rotation.set(-.05,0,0); if(c.vista) a('cameraTerceira')(R.cam,c.vista); R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld(); R.dano=0;
      for(let i=0;i<90;i++){ const t=5-(89-i)/60, q=(c.p||0)*(c.dur||0)-(89-i)/60; J.atq=c.tipo&&q>=0?{p:q/c.dur,antes:c.antes,fim:c.fim,tipo:c.tipo,ferr:c.ferr,parado:0}:null; J.golpe=J.atq?Math.max(.02,1-q*3.3):0;
        R.zerar(); a('abrirModelos')(); R.ceu(c.hora,7); U.uNev.value=.0043; U.uTempo.value=t; U.uCeuCam.value=1; U.uAgua.value=0; U.uMao.value=0; U.uMolha.value=U.uFecha.value=U.uCob.value=U.uPingo.value=0;
        const [M_,cor]=${JSON.stringify(CHAO)}; R.peca(a('M')().set(...M_,0,0,0,1),cor,[15,0,0],{redondo:0}); (c.chao||[]).forEach((k,n)=>{ const b=a('M')(); a('monta')(b,n*.9-.45,101,-1.6,.3,.6,0,.8,.8,.8); a('pecaItem')(k,b,[15,0,0]); });
        if(!c.chao){ if(c.vista) a('desenharViajante')(t,a('mao')(),0,1/60); else a('desenharMaos')(t,a('mao')()); }
        a('fecharModelos')(); R.expAlvo=R.exp=1.05+R.noite*.85; R.quadros=0; if(i>55) R.desenhar(1/60); } return document.querySelector('#jogo').toDataURL('image/png'); })()`)).split(',')[1], 'base64')); console.log('jogo: foto', c.nome); }
    if (e.erros.length) console.log('erros na página:', e.erros.slice(0, 3));
  } finally { await e.fechar(); fs.rmSync(copia, { force: true }); }
}
await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', `${L}x${A}`, '-s', 'res://provas/oficios_golpes.gd', '--', '--roteiro=' + rot]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
spawnSync('python', [path.join(GODOT, 'ferramentas/folha.py'), path.join(S, 'lado.jpg'), '4', '480', ...CENAS.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c.nome}.png::${c.nome} · ${d}`))], { stdio: 'inherit' }); process.exit(0);
