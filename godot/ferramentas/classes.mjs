// Registra as classes novas (class_name) sem abrir o editor nem importar nada: node godot/ferramentas/classes.mjs
import fs from 'node:fs'; import path from 'node:path'; import { GODOT } from './comum-caminhos.mjs';
const lista = [], base = {}, FORA = ['.godot', 'gerado', 'saida', 'ferramentas'];
const vai = p => { for (const d of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, d.name); if (d.isDirectory()) { if (!FORA.includes(d.name)) vai(q); } else if (d.name.endsWith('.gd')) { const t = fs.readFileSync(q, 'utf8'), c = t.match(/^class_name\s+(\w+)(?:\s+extends\s+(\w+))?/m); if (c) lista.push([c[1], c[2] || t.match(/^extends\s+(\w+)/m)?.[1] || 'RefCounted', 'res://' + path.relative(GODOT, q).replaceAll('\\', '/')]); } } };
vai(GODOT); lista.sort((a, b) => a[0] < b[0] ? -1 : 1); for (const [n, b] of lista) base[n] = b;
fs.mkdirSync(path.join(GODOT, '.godot'), { recursive: true });
fs.writeFileSync(path.join(GODOT, '.godot/global_script_class_cache.cfg'), 'list=[' + lista.map(([n, b, p]) => `{\n"base": &"${b}",\n"class": &"${n}",\n"icon": "",\n"is_abstract": false,\n"is_tool": false,\n"language": &"GDScript",\n"path": "${p}"\n}`).join(', ') + ']\n');
console.log(lista.length, 'classes registradas');
