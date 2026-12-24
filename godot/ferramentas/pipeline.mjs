// Um comando só: do jogo em Three.js às cenas do Godot.
//   node godot/ferramentas/pipeline.mjs              tudo, num clone limpo ou depois de mudar o src/: refaz gerado/ e a biblioteca nativa, importa, confere e exporta
//   node godot/ferramentas/pipeline.mjs modelos      só as etapas pedidas, nesta ordem: texturas, tabelas, pecas, modelos, telas, som, nativo, importar, conferir, exportar
// As texturas vêm antes de tudo o que guarda o número delas. Programas e variáveis: docs/godot/INSTALAR.md
import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { AQUI, GODOT, GERADO, EXE } from './comum.mjs';
const VEZ = path.join(AQUI, 'vez.mjs'), node = (...l) => () => { for (const a of l) { const [arq, ...args] = a.split(' '); const f = path.join(GODOT, arq); if (/TERRAVEU_COM_VEZ\).*peça a vez/.test(fs.readFileSync(f, 'utf8'))) roda(process.execPath, [VEZ, 'tela', `node "${f}" ${args.join(' ')}`]); /* estas só rodam pela fila dos testes gráficos */ else roda(process.execPath, [f, ...args]); } }, roda = (exe, args, filtro) => { const r = spawnSync(exe, args, { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 }), t = (r.stdout + r.stderr).replace(/\x1b\[[\d;]*m/g, ''); const l = t.split(/\r?\n/).filter(x => x.trim() && (!filtro || filtro.test(x))); if (l.length) console.log(l.join('\n')); if (r.status) throw new Error(path.basename(args.find(a => /\.(mjs|gd)$/.test(a)) || exe) + ' saiu com ' + r.status); return t; };
// O Godot guarda as opções de importação ao lado do arquivo. Aqui elas são escritas antes: nada de LOD, compressão, corte de trilha ou otimizador, para o modelo chegar inteiro.
const OPCOES = `[remap]

importer="scene"
importer_version=1
type="PackedScene"

[params]

meshes/ensure_tangents=false
meshes/generate_lods=false
meshes/create_shadow_meshes=false
meshes/light_baking=0
meshes/force_disable_compression=true
animation/import=true
animation/fps=30
animation/trimming=false
animation/remove_immutable_tracks=false
import_script/path="res://importar/modelo.gd"
gltf/embedded_image_handling=3
_subresources={
"nodes": {
"PATH:AnimationPlayer": {
"optimizer/enabled": false
}
}
}
`;
function importar() {
  fs.mkdirSync(path.join(GERADO, 'musica'), { recursive: true }); fs.copyFileSync(path.join(GODOT, '../musica/tema.mp3'), path.join(GERADO, 'musica/tema.mp3')); // a música do jogo, a única que a POC toca
  const p = path.join(GERADO, 'modelos'); for (const f of fs.readdirSync(p).filter(f => f.endsWith('.glb'))) { const i = path.join(p, f + '.import'); if (!fs.existsSync(i) || !fs.readFileSync(i, 'utf8').includes('importar/modelo.gd')) fs.writeFileSync(i, OPCOES); }
  const t = roda(EXE, ['--headless', '--path', GODOT, '--import'], /ERROR|WARNING|at:/); if (/SCRIPT ERROR|Parse Error/.test(t)) throw new Error('a importação teve erro de script'); console.log('importação: feita');
}
const ETAPAS = {
  texturas: node('ferramentas/texturas.mjs'),
  tabelas: node('ferramentas/dados.mjs', 'ferramentas/mundo.mjs', 'jogador/dados.mjs', 'oficios/dados.mjs', 'ferramentas/fichas-robos.mjs dados'),
  pecas: node('corpo/partes.mjs', 'corpo/icones.mjs', 'ar/partes.mjs', 'ar/geada.mjs'),
  modelos: node('ferramentas/modelos.mjs', 'vida/dor.mjs'),
  telas: node('ferramentas/cenas-menu.mjs', 'ferramentas/telas.mjs'),
  som: node('som/gravar.mjs'),
  nativo: node('ferramentas/nativo.mjs'),
  importar,
  conferir: () => { for (const p of ['provas/compila.gd', 'roteiros/conferir_modelos.gd', 'provas/mundo_repartir.gd', ...['criaturas', 'chefes', 'robos', 'telas', 'clima', 'viagem'].map(x => 'provas/alfa_tudo.gd -- ' + x), 'provas/jogador_alfa.gd']) { const [arq, ...args] = p.split(' '); roda(process.execPath, [VEZ, 'leve', arq, ...args], /^(FALHOU|ERRADO)|SCRIPT ERROR|scripts, |tudo certo|com erro|^modelos/); } },
  exportar: () => { const v = /config\/version="([^"]+)"/.exec(fs.readFileSync(path.join(GODOT, 'project.godot'), 'utf8'))[1], exe = path.join(GODOT, 'saida/edicao', `Terraveu-Godot-Alpha-${v}.exe`); fs.mkdirSync(path.dirname(exe), { recursive: true }); fs.writeFileSync(path.join(GODOT, 'saida/.gdignore'), ''); roda(process.execPath, [VEZ, 'leve', 'exporta', exe], /SCRIPT ERROR|template/i); if (!fs.existsSync(exe.replace('.exe', '.pck'))) throw new Error('a exportação falhou: os modelos de exportação do Godot 4.6.3 estão instalados?'); for (const f of fs.readdirSync(path.dirname(exe))) console.log(f, (fs.statSync(path.join(path.dirname(exe), f)).size / 2 ** 20).toFixed(1) + ' MB'); },
};
const quais = process.argv.slice(2); for (const k of quais.length ? quais : Object.keys(ETAPAS)) { if (!ETAPAS[k]) throw new Error('etapa desconhecida: ' + k); const t = performance.now(); try { await ETAPAS[k](); } catch (e) { console.error(e.message); process.exit(1); } console.log(`— ${k}: ${((performance.now() - t) / 1000).toFixed(1)} s`); }
