// Junta docs/godot/paridade/*.md e paridade-161/*.md em docs/godot/PARIDADE.md: o total por frente e, depois, tudo o que não está igual.   node godot/ferramentas/paridade.mjs
import fs from 'node:fs'; import path from 'node:path'; import { RAIZ } from './comum.mjs';
const FRENTES = ['mundo', 'ar', 'jogador', 'oficios', 'vida', 'veu', 'magia', 'robos', 'tela'], D = path.join(RAIZ, 'docs/godot'), linhas = [], conta = {}, semFicha = [];
for (const f of ['paridade/', 'paridade-161/'].flatMap(d => FRENTES.map(x => d + x))) {
  const arq = path.join(D, f + '.md'); if (!fs.existsSync(arq)) { if (!/161\/(vida|magia|robos)/.test(f)) semFicha.push(f); continue; } // as três não têm trabalho próprio na 1.61
  conta[f] = { igual: 0, parcial: 0, falta: 0, fora: 0 }; let tabela = false;
  for (const l of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const c = l.split(/(?<!\\)\|/).slice(1, -1).map(s => s.trim()); if (c.length < 3) { tabela = false; continue; }
    const e = /^(igual|parcial|falta|fora)/i.exec(c[1])?.[1].toLowerCase(); if (!e) { if (tabela && !/^(estado|-+)$/i.test(c[1])) throw new Error(`${f}: estado "${c[1]}" não entra na conta: ${c[0]}`); tabela ||= /^estado$/i.test(c[1]); continue; } // cabeçalho e tabela de comando ficam de fora; estado desconhecido numa tabela de estado é erro, para nada sumir da conta
    conta[f][e]++; if (e !== 'igual') linhas.push([f, c[0], c[1], c.slice(2).join(' ')]);
  }
  if (!Object.values(conta[f]).some(Boolean)) semFicha.push(f + ' (ficha sem tabela de estado)');
}
const total = k => Object.values(conta).reduce((s, c) => s + c[k], 0), lista = Object.entries(conta);
fs.writeFileSync(path.join(RAIZ, 'docs/godot/PARIDADE.md'), `# Matriz de paridade

Gerada por \`node godot/ferramentas/paridade.mjs\` a partir das fichas. [paridade/](paridade/): o jogo até a 1.57.0 (\`150dabf\`). [paridade-161/](paridade-161/): o que mudou de lá até a 1.61.0 (\`8fc1906\`). \`igual\` só com prova contra o original.

| Frente | Igual | Parcial | Falta | Em outra frente |
|---|---|---|---|---|
${lista.map(([f, c]) => `| [${f}](${f}.md) | ${c.igual} | ${c.parcial} | ${c.falta} | ${c.fora} |`).join('\n')}
| **Total** | **${total('igual')}** | **${total('parcial')}** | **${total('falta')}** | **${total('fora')}** |
${semFicha.length ? `\nSem ficha até agora: ${semFicha.join(', ')}.\n` : ''}
## Tudo o que não está igual

| Frente | Item | Estado | Prova ou falta |
|---|---|---|---|
${linhas.map(l => `| ${l.join(' | ')} |`).join('\n')}
`);
console.log(lista.map(([f, c]) => `${f}: ${c.igual} igual, ${c.parcial} parcial, ${c.falta} falta`).join('\n'), semFicha.length ? '\nsem ficha: ' + semFicha.join(', ') : '');
