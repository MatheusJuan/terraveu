// O núcleo nativo do mundo: tira do jogo as tabelas de blocos, compila godot/nativo/*.cpp e deixa a extensão pronta para o Godot.
//   node godot/ferramentas/nativo.mjs            tabelas e biblioteca
//   node godot/ferramentas/nativo.mjs tabelas    só as tabelas
//   node godot/ferramentas/nativo.mjs prova      o gerador como programa solto, para godot/provas/mundo-nativo.mjs
// Usa o compilador do Visual Studio Build Tools 2022, já instalado. As tabelas e a biblioteca não vão ao commit: este comando as refaz.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), GODOT = path.join(AQUI, '..'), NAT = path.join(GODOT, 'nativo'), N = createRequire(import.meta.url)('../../src/nucleo.js');
const VCVARS = process.env.VCVARS || 'C:\\Program Files (x86)\\Microsoft Visual Studio\\2022\\BuildTools\\VC\\Auxiliary\\Build\\vcvars64.bat';

/* ---------- tabelas ---------- */
if (process.argv[2] !== 'tabelas' && !fs.existsSync(VCVARS)) { console.error(`Compilador C++ não encontrado em ${VCVARS}. Instale o Visual Studio Build Tools 2022 com "Desenvolvimento para desktop com C++", ou defina VCVARS com o caminho do vcvars64.bat (docs/godot/INSTALAR.md).`); process.exit(2); }
const { blocos, B, T } = N, n = blocos.length, L = [], num = v => Number.isInteger(v) ? String(v) : String(v), TB = 512, /* lugar para bloco de lote novo */ tab = (nome, tipo, f) => L.push(`static const ${tipo} ${nome}[TB] = {${Array.from({ length: TB }, (_, i) => i < n ? num(f(blocos[i], i)) : 0).join()}};`);
if (n > TB) throw new Error(`mais de ${TB} blocos: aumente TB aqui`);
L.push('// Gerado por godot/ferramentas/nativo.mjs a partir de src/. Não edite.', '#pragma once', '#include <cstdint>', `static const int TB = ${TB}; // tamanho das tabelas por bloco`);
L.push(`namespace B { enum : int { ${blocos.map((b, i) => `${b.k} = ${i}`).join(', ')} }; }`, `namespace T { enum : int { ${Object.entries(T).map(([k, i]) => `${k} = ${i}`).join(', ') /* nome repetido na lista: vale o último, como no jogo */} }; }`);
tab('TIPOS', 'uint8_t', b => b.tipo); tab('OP', 'uint8_t', (b, i) => N.OP[i]); tab('VEDA', 'uint8_t', b => +!!(b.op && b.tipo === 1)); tab('OPAC', 'uint8_t', (b, i) => N.OPAC[i]); tab('SOLIDO', 'uint8_t', (b, i) => N.SOLIDO[i]); tab('FOLHA', 'uint8_t', (b, i) => N.FOLHA[i]); tab('NIVEL', 'uint8_t', (b, i) => N.NIVEL[i]); tab('LAVA', 'uint8_t', (b, i) => N.LAVA[i]);
tab('LUZ1', 'uint8_t', b => b.luz?.[0] || 0); tab('LUZ2', 'uint8_t', b => b.luz?.[1] || 0); tab('SUBMERSA', 'uint8_t', b => +!!b.submersa); tab('VIDRO', 'uint8_t', b => +!!b.vidro); tab('OCA', 'uint8_t', b => +!!b.oca); tab('FIRME', 'uint8_t', b => +!!b.firme); tab('TAPETE', 'uint8_t', b => +!!b.tapete); tab('LADO', 'int16_t', b => b.lado ? T[b.lado] : -1); tab('PORTA', 'uint8_t', b => b.porta ? (b.porta.eixo === 'x' ? 1 : 2) : 0); tab('ALTO', 'uint8_t', b => b.alto || 0);
const ARV = ['', 'lumeira', 'chorao', 'cristalino', 'bulbeira', 'lume', 'olho', 'dedos', 'ampola', 'cristal_c', 'cristal_v', 'cristal_a', 'teto_c', 'teto_v', 'teto_a', 'trilho_x', 'trilho_z', 'vagonete', 'vagonete_x', 'vagonete_z' /* os dois últimos são só forma: o vagonete encostado num trilho */], arv = k => { const i = ARV.indexOf(k || ''); if (i < 0) throw new Error('árvore desconhecida: ' + k); return i; };
L.push(`namespace A { enum : int { nada, ${ARV.slice(1).join(', ')} }; }`); tab('ARVORE', 'uint8_t', b => arv(b.arvore)); tab('TRONCO', 'uint8_t', b => arv(b.tronco));
L.push(`static const int16_t TEXB[TB][3] = {${Array.from({ length: TB }, (_, i) => `{${(blocos[i]?.tex || [0, 0, 0]).map(v => v ?? 0).join()}}`).join()}};`);
// Chão de fronteira: mix + clima + clima + dose.
const mix = b => /^mix(\d)(\d)(\d)$/.exec(b.k); tab('MIXA', 'int8_t', b => mix(b) ? +mix(b)[1] : -1); tab('MIXC', 'int8_t', b => mix(b) ? +mix(b)[2] : -1); tab('MIXD', 'int8_t', b => mix(b) ? +mix(b)[3] : -1);
L.push(`static const uint16_t MIX[4][4][4] = {${[0, 1, 2, 3].map(a => `{${[0, 1, 2, 3].map(c => `{${[0, 1, 2, 3].map(d => B[`mix${a}${c}${d}`] || 0).join()}}`).join()}}`).join()}};`);
// Caixas: todas numa lista só; cada bloco aponta para o seu trecho.
const cx = [], poe = l => { const i = cx.length; for (const c of l) cx.push(c); return `{${i},${l.length}}`; }, trecho = (nome, f) => L.push(`static const Trecho ${nome}[TB] = {${Array.from({ length: TB }, (_, i) => poe(f(blocos[i]) || [])).join()}};`), depois = []; L.push('struct Trecho { int de, n; };');
trecho('CAIXAS', b => b?.caixas); trecho('FRUTOS', b => b?.frutos); L.push(`static const Trecho MALHA[TB][4] = {${Array.from({ length: TB }, (_, i) => `{${[0, 1, 2, 3].map(k => poe(blocos[i]?.malha?.[k] || [])).join()}}`).join()}};`); tab('TEM_MALHA', 'uint8_t', b => +!!b.malha);
const feitios = [], rel = [], idRel = Array.from({ length: TB }, (_, i) => { const r = blocos[i]?.relevo; if (!r) return -1; rel.push([0, 1, 2, 3, 4, 5].map(d => { const de = feitios.length; for (const f of r[d]) feitios.push(poe(f)); return `{${de},${r[d].length}}`; })); return rel.length - 1; });
L.push(`static const int16_t RELEVO_DE[TB] = {${idRel.join()}};`, `static const Trecho RELEVO[${Math.max(1, rel.length)}][6] = {${rel.map(r => `{${r.join()}}`).join() || '{}'}};`, `static const Trecho FEITIOS[] = {${feitios.join() || '{0,0}'}};`);
tab('VAR_N', 'uint8_t', b => b.var?.length || 0); L.push(`static const int16_t VART[TB][4][3] = {${Array.from({ length: TB }, (_, i) => `{${[0, 1, 2, 3].map(k => `{${(blocos[i]?.var?.[k] || [0, 0, 0]).join()}}`).join()}}`).join()}};`);
L.push('struct Cx { double c[6]; int tex, rep, sem; };', `static const Cx CXS[] = {${cx.map(c => `{{${c.slice(0, 6).map(num).join()}},${c[6] ?? -1},${c[7] ?? 0},${c[8] ?? 0}}`).join(',\n')}};`);
fs.mkdirSync(NAT, { recursive: true }); fs.writeFileSync(path.join(NAT, 'tabelas.inc'), L.join('\n') + '\n'); console.log(`tabelas: ${n} blocos, ${N.TEX.length} texturas, ${cx.length} caixas`);
if (process.argv[2] === 'tabelas') process.exit(0);

/* ---------- interface do Godot e compilação ---------- */
const { EXE } = await import('./comum-caminhos.mjs');
if (!fs.existsSync(path.join(NAT, 'gdextension_interface.h'))) spawnSync(EXE, ['--headless', '--dump-gdextension-interface'], { cwd: NAT, windowsHide: true });
const obra = path.join(NAT, 'obra'); fs.mkdirSync(obra, { recursive: true }); fs.writeFileSync(path.join(obra, '.gdignore'), '');
const compila = (fonte, saida, extra) => { const bat = path.join(obra, saida + '.bat'); fs.writeFileSync(bat, `@echo off\r\ncall "${VCVARS}" >nul\r\ncd /d "${obra}"\r\ncl /nologo /utf-8 /O2 /std:c++17 /EHsc /fp:precise /W1 ${extra} "..\\${fonte}" /Fe:${saida}\r\n`); const r = spawnSync('cmd', ['/c', bat], { encoding: 'latin1', windowsHide: true }); if (r.status) { console.error((r.stdout + r.stderr).split(/\r?\n/).filter(l => /error|fatal/i.test(l)).slice(0, 25).join('\n') || r.stdout + r.stderr); process.exit(1); } };
if (process.argv[2] === 'prova') { compila('prova.cpp', 'prova.exe', ''); process.exit(0); }
const t = performance.now(); compila('extensao.cpp', 'nucleo.dll', '/LD'); fs.mkdirSync(path.join(NAT, 'bin'), { recursive: true }); fs.copyFileSync(path.join(obra, 'nucleo.dll'), path.join(NAT, 'bin/nucleo.dll'));
// O Godot só carrega a extensão que está nesta lista; escrita aqui, ela já vale na primeira importação.
fs.mkdirSync(path.join(GODOT, '.godot'), { recursive: true }); fs.writeFileSync(path.join(GODOT, '.godot/extension_list.cfg'), 'res://nativo/nucleo.gdextension\n'); console.log(`nucleo.dll: ${(fs.statSync(path.join(NAT, 'bin/nucleo.dll')).size / 1024).toFixed(0)} KB, compilada em ${((performance.now() - t) / 1000).toFixed(1)} s`);
