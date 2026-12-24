// Cada criatura no jogo (Edge, sem janela) e no Godot: mesmo mundo, ponto, câmera, hora e instante da pose. Folha lado a lado e a diferença por pixel, em godot/saida/vida/.
//   node godot/ferramentas/vez.mjs tela "node godot/vida/lado.mjs [cena ...] [--so-godot | --so-jogo]"
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { AQUI, EXE, GERADO, GODOT, RAIZ } from '../ferramentas/comum.mjs'; import { naMesa } from '../ferramentas/abrir-godot.mjs';
if (!process.env.TERRAVEU_COM_VEZ) { console.error('peça a vez: node godot/ferramentas/vez.mjs tela "node godot/vida/lado.mjs"'); process.exit(2); }
const a = process.argv.slice(2), S = path.join(GODOT, 'saida/vida'), quais = a.filter(x => !x.startsWith('--')), CENAS = JSON.parse(fs.readFileSync(path.join(GODOT, 'vida/cenas-foto.json'), 'utf8')).filter(c => !quais.length || quais.includes(c[0])), L = 960, A = 540, PONTO = [598.5, 54, 192.5]; // areia plana, sem mato, no recorte da semente 100; o mesmo em provas/vida_foto.gd
for (const d of ['jogo', 'godot']) fs.mkdirSync(path.join(S, d), { recursive: true }); fs.writeFileSync(path.join(GODOT, 'saida/.gdignore'), '');
if (!a.includes('--so-godot')) {
  const e = await abrir(pathToFileURL(path.join(RAIZ, 'terraveu.html')).href + '?teste', { L, A }); try {
    await e.espera(`document.body?.classList.contains('ok') && window.T`, 150);
    await e.js(`(async () => { const { J, R, OP } = T; Object.assign(OP, { qual: 'media', dist: 0, relevo: 1, fov: 46, brilho: 1, mini: 0, bussola: 0, guia: 0 }); R.qualidade('media'); T.aplicarOpcoes(); R.ajustar = () => {}; T.criarMundo('Vida', '100', 1); J.semTrava = true; window.requestAnimationFrame = () => 0; for (let i = 0; i < 4000 && !(J.pronto && i > 60); i++) { T.quadro(1); await new Promise(f => setTimeout(f, 15)); } J.clima = { chove: false, i: 0, n: 1, t: 1e9 }; for (const q of document.querySelectorAll('body > *:not(#jogo)')) q.style.display = 'none'; document.querySelector('#jogo').style.filter = 'none'; window.casa = ${JSON.stringify(PONTO)}; J.j.p = [...casa]; for (let i = 0; i < 1500 && (i < 120 || !T.Nucleo.SOLIDO[J.m.get(Math.floor(casa[0]), casa[1] - 1, Math.floor(casa[2]))]); i++) { J.j.v = [0, 0, 0]; T.quadro(1); await new Promise(f => setTimeout(f, 15)); } })()`);
    console.log('jogo aberto em', JSON.stringify(await e.js('casa')));
    for (const [nome, k, clipe, campos, longe, olha, sobe] of CENAS) {
      const man = clipe && JSON.parse(fs.readFileSync(path.join(GERADO, `modelos/${k}.json`), 'utf8')), fim = (man ? man.clipes.find(c => c.nome === clipe).relogio : 100) + 1.3;
      await e.js(`(async () => { const { J, U } = T, [x, y, z] = casa; J.mobs.length = 0; J.t = .16; J.estado = 'menu'; J.part.length = 0; J.solto.length = 0;
        const m = T.criarMob('${k}', [x, y + ${sobe}, z]); Object.assign(m, { chao: true, yaw: 0, alvoYaw: 0, espera: 0, fase: 1.3 + 1 / 60, anda: 0 }, ${JSON.stringify(campos)}); if ('${k}' === 'serpente') m.trilha = Array.from({ length: 50 }, (_, i) => [m.p[0] + Math.sin(i * .12) * 1.2, m.p[1], m.p[2] + i * .25]);
        const alvo = [m.p[0], m.p[1] + ${olha}, m.p[2]], n = Math.hypot(.62, .28, .78), cam = [alvo[0] - .62 / n * ${longe}, alvo[1] + .28 / n * ${longe}, alvo[2] - .78 / n * ${longe}], d = alvo.map((v, i) => v - cam[i]), j = J.j; Object.assign(j, { p: [cam[0], cam[1] - 1.6, cam[2]], v: [0, 0, 0], yaw: Math.atan2(-d[0], -d[2]), pit: Math.atan2(d[1], Math.hypot(d[0], d[2])), agacha: false, ritmo: 0 });
        for (let i = 90; i >= 0; i--) { U.uTempo.value = ${fim} - i / 30 - 1 / 60; m.dor = 0; T.quadro(1, 1 / 60); if (i % 15 === 0) await new Promise(f => setTimeout(f, 5)); } T.R.exp = T.R.expAlvo; U.uTempo.value = ${fim} - 1 / 60; T.quadro(1, 1 / 60); })()`);
      await e.foto(path.join(S, 'jogo', nome + '.png')); console.log('jogo', nome);
    }
    if (e.erros.length) console.log('erros na página:', e.erros.slice(0, 3));
  } finally { await e.fechar(); }
}
if (!a.includes('--so-jogo')) {
  await new Promise(f => { const p = naMesa(EXE, ['--path', GODOT, '--resolution', `${L}x${A}`, '-s', 'res://provas/vida_foto.gd', '--', ...quais]); for (const c of [p.stdout, p.stderr]) c.on('data', d => process.stdout.write(d)); p.on('close', f); });
  spawnSync('python', [path.join(AQUI, 'folha.py'), path.join(S, 'lado.jpg'), '4', '480', ...CENAS.flatMap(c => ['jogo', 'godot'].map(d => `${S}/${d}/${c[0]}.png::${c[0]} · ${d}`))], { stdio: 'inherit' }); spawnSync('python', [path.join(AQUI, 'diferenca.py'), path.join(S, 'jogo'), path.join(S, 'godot'), path.join(S, 'diferenca.json')], { stdio: 'inherit' });
}
process.exit(0);
