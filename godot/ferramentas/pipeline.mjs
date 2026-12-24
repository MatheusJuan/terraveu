// Um comando só: do jogo em Three.js às cenas do Godot.
//   node godot/ferramentas/pipeline.mjs              tudo: texturas, modelos, mundo, importação e conferência
//   node godot/ferramentas/pipeline.mjs modelos      só a etapa pedida (texturas, modelos, mundo, nativo, importar, conferir, exportar)
import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { AQUI, GODOT, GERADO, EXE } from './comum.mjs';
const node = arq => () => roda(process.execPath, [path.join(AQUI, arq)]), roda = (exe, args, filtro) => { const r = spawnSync(exe, args, { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 }), t = (r.stdout + r.stderr).replace(/\x1b\[[\d;]*m/g, ''); const l = t.split(/\r?\n/).filter(x => x.trim() && (!filtro || filtro.test(x))); if (l.length) console.log(l.join('\n')); if (r.status) throw new Error(path.basename(args.find(a => /\.(mjs|gd)$/.test(a)) || exe) + ' saiu com ' + r.status); return t; };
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
const ETAPAS = { texturas: node('texturas.mjs'), modelos: node('modelos.mjs'), mundo: node('mundo.mjs'), nativo: node('nativo.mjs'), importar, conferir: () => Promise.all(['roteiros/conferir_modelos', 'provas/mundo_regras', 'provas/mundo_terreno'].map(r => new Promise((f, x) => { let t = ''; const p = spawn(EXE, ['--headless', '--path', GODOT, '--script', `res://${r}.gd`], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); for (const c of [p.stdout, p.stderr]) c.on('data', d => { t += d; }); p.on('close', c => { console.log(t.split(/\r?\n/).filter(l => /^(ok|FALHOU|modelos|mundo|terreno)|ERROR|at:/.test(l)).join('\n')); c ? x(new Error(r + ' não passou')) : f(); }); }))) };
// O executável, com os dados ao lado (Terraveu-POC-Godot.pck). O modelo de exportação do Windows já está instalado.
ETAPAS.exportar = () => { const d = path.join(GODOT, 'saida/poc'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); const t = roda(EXE, ['--headless', '--path', GODOT, '--export-release', 'Windows', path.join(d, 'Terraveu-POC-Godot.exe')], /ERROR|at:/); if (/ERROR/.test(t) && !fs.existsSync(path.join(d, 'Terraveu-POC-Godot.pck'))) throw new Error('a exportação falhou'); for (const f of fs.readdirSync(d)) console.log(f, (fs.statSync(path.join(d, f)).size / 2 ** 20).toFixed(1) + ' MB'); };
const quais = process.argv.slice(2); for (const k of quais.length ? quais : Object.keys(ETAPAS)) { if (!ETAPAS[k]) throw new Error('etapa desconhecida: ' + k); const t = performance.now(); try { await ETAPAS[k](); } catch (e) { console.error(e.message); process.exit(1); } console.log(`— ${k}: ${((performance.now() - t) / 1000).toFixed(1)} s`); }
