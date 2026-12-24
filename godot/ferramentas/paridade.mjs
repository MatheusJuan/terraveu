// Junta docs/godot/paridade/*.md em docs/godot/PARIDADE.md: o total por frente e, depois, tudo o que não está igual.   node godot/ferramentas/paridade.mjs
import fs from 'node:fs'; import path from 'node:path'; import { RAIZ } from './comum.mjs';
const FRENTES = ['mundo', 'ar', 'jogador', 'oficios', 'vida', 'veu', 'magia', 'robos', 'tela'], D = path.join(RAIZ, 'docs/godot/paridade'), linhas = [], conta = {}, semFicha = [];
for (const f of FRENTES) {
  const arq = path.join(D, f + '.md'); if (!fs.existsSync(arq)) { semFicha.push(f); continue; }
  conta[f] = { igual: 0, parcial: 0, falta: 0, fora: 0 };
  for (const l of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const c = l.split(/(?<!\\)\|/).slice(1, -1).map(s => s.trim()); if (c.length < 3) continue;
    const e = /^(igual|parcial|falta|fora)/i.exec(c[1])?.[1].toLowerCase(); if (!e) continue; // só linhas de estado: cabeçalho e tabela de comando ficam de fora
    conta[f][e]++; if (e !== 'igual') linhas.push([f, c[0], c[1], c.slice(2).join(' ')]);
  }
  if (!Object.values(conta[f]).some(Boolean)) semFicha.push(f + ' (ficha sem tabela de estado)');
}
const total = k => Object.values(conta).reduce((s, c) => s + c[k], 0), lista = Object.entries(conta);
fs.writeFileSync(path.join(RAIZ, 'docs/godot/PARIDADE.md'), `# Matriz de paridade

Gerada por \`node godot/ferramentas/paridade.mjs\` a partir das fichas em [paridade/](paridade/). Referência: 1.57.0 (\`150dabf\`). \`igual\` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
${lista.map(([f, c]) => `| [${f}](paridade/${f}.md) | ${c.igual} | ${c.parcial} | ${c.falta} | ${c.fora} |`).join('\n')}
| **Total** | **${total('igual')}** | **${total('parcial')}** | **${total('falta')}** | **${total('fora')}** |
${semFicha.length ? `\nSem ficha até agora: ${semFicha.join(', ')}.\n` : ''}
## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
${linhas.map(l => `| ${l.join(' | ')} |`).join('\n')}
`);
console.log(lista.map(([f, c]) => `${f}: ${c.igual} igual, ${c.parcial} parcial, ${c.falta} falta`).join('\n'), semFicha.length ? '\nsem ficha: ' + semFicha.join(', ') : '');
