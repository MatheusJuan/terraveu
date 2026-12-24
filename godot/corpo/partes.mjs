// As esculturas do viajante, parte por parte, como o jogo as manda para a placa, e as tabelas do corpo. Nada é redesenhado.
// Itens, multiferramenta, armaduras e mercadores já saem de godot/ar/partes.mjs: aqui entra só a lista de quais existem.
//   node godot/corpo/partes.mjs    sai em godot/gerado/corpo.gz (números de 32 bits) e corpo.json (onde está cada parte e as tabelas de src/jogo.js, gente.js e maos.js)
// Cada parte: posição (3), normal (3), uv (2), camada da textura e papel (2), cor e luz própria (4), nesta ordem, por vértice.
// Papel: 0 a cor é a que está ali; de 1 a 7 ela multiplica a cor da aparência (PAPEIS). Assim, trocar de cor não refaz malha.
import { abrirJogo, compacta, gravar, emMB } from '../ferramentas/comum.mjs';
const T = await abrirJogo(), J = T.avalia, geometria = J('geometria'), PAPEIS = ['pele', 'cabelo', 'claro', 'cinza', 'escuro', 'acento', 'luz'], blocos = [], lista = {}; let n = 0;
const poe = a => { const f = Float32Array.from(a); blocos.push(Buffer.from(f.buffer)); n += f.length; };
// O Godot quer a face da frente no sentido do relógio: o segundo e o terceiro vértice trocam de lugar.
const ordem = (a, p) => { const r = new Float32Array(a.length); for (let i = 0; i < a.length / p; i++) { const q = i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i; for (let e = 0; e < p; e++) r[i * p + e] = a[q * p + e]; } return r; };
function parte(nome, g, papel) {
  const a = k => g.attributes[k].array, v = g.attributes.position.count; if (!v) return; lista[nome] = [n, v]; const ct = new Float32Array(v * 2); for (let i = 0; i < v; i++) { ct[i * 2] = a('iT')[i * 3]; ct[i * 2 + 1] = papel?.[i] || 0; if (a('iT')[i * 3] !== a('iT')[i * 3 + 1]) throw new Error('lado e topo diferentes em ' + nome); }
  poe(ordem(a('position'), 3)); poe(ordem(a('normal'), 3)); poe(ordem(a('uv'), 2)); poe(ordem(ct, 2)); poe(ordem(a('iC'), 4));
}
/* ---------- viajante ---------- */
const VIAJANTE = J('VIAJANTE'), CORTES = J('CORTES'), so = (qual, corte) => ({ ...Object.fromEntries(PAPEIS.map(p => [p, p === qual || qual === 'todas' ? '#ffffff' : '#000000'])), corte });
for (const corte of Object.keys(CORTES)) {
  const cheia = VIAJANTE(so('todas', corte)), nada = VIAJANTE(so(null, corte)), cada = PAPEIS.map(p => VIAJANTE(so(p, corte)));
  for (const k of Object.keys(cheia)) { const cab = k.startsWith('cabelo'); if (!cab && corte !== 'curto' || !cheia[k].length) continue;
    const g = geometria(cheia[k]), cor = t => geometria(t[k]).attributes.iC.array, w = g.attributes.iC.array, zero = cor(nada), um = cada.map(cor), papel = [];
    for (let i = 0; i < w.length / 4; i++) { const tem = c => c[i * 4] + c[i * 4 + 1] + c[i * 4 + 2] > 0; papel[i] = tem(zero) ? 0 : um.findIndex(tem) + 1; if (!papel[i] && !tem(zero)) throw new Error('vértice sem papel em ' + k); }
    parte(cab ? `gente/${k}/${corte}` : `gente/${k}`, g, papel); }
}
/* ---------- o que é de godot/ar/partes.mjs ---------- */
const existe = nome => { lista[nome] = [-1, 0]; };
const itens = T.avalia('itens'), itemDe = J('itemDe'), baseDe = J('baseDe');
for (const k in itens) if (!itens[k].base && k !== 'multi') { const p = itemDe(k); if (p) existe('item/' + k); }
for (const k in J('MULTI')) existe('multi/' + k);
for (const k in itens) if (itens[k].veste !== undefined && !itens[k].base) for (const j in J('armaduraDe')(k)) existe(`armadura/${k}/${j}`);
const posto = J('NO_POSTO'); for (const t in posto) for (const k in T.prepararModelo(posto[t]).partes) existe(`posto/${t}/${k}`);
/* ---------- tabelas ---------- */
const segura = {}; for (const k in itens) segura[k] = J('seguraDe')(k);
const B = J('B'), blocosJ = J('blocos'), Objetos = J('Objetos'), naMao = {}; for (const k in itens) if (itens[k].bloco && blocosJ[itens[k].bloco].vira) naMao[k] = B[Objetos.nome(k, 1)];
const tab = { APARENCIA: J('APARENCIA'), CORTES, SKINS: J('SKINS'), PAPEIS, JUNTAS: J('JUNTAS_GENTE'), JUNTAS_POSTO: Object.fromEntries(Object.entries(posto).map(([t, F]) => [t, F.juntas])), segura, naMao, base: Object.fromEntries(Object.keys(itens).map(k => [k, baseDe(k)])),
  ...Object.fromEntries(['MODELOS', 'COR_ITEM', 'COR_MAT', 'COR_MK', 'COR_LASER', 'COR_TOXICO', 'CABO', 'C', 'CASCO', 'LUZ_MK', 'PONTA', 'GOLPE', 'MOVIMENTOS', 'PALMA', 'PALMA_ABERTA', 'PONTA_VARA', 'BRACO_DIR', 'TAM_MAO', 'TRAJES', 'PELES', 'TINTURAS', 'CORES', 'ICONES', 'CAMA'].map(k => [k, J(k)])), TAMPA: Objetos.TAMPA, EIXO: Objetos.EIXO };
gravar('corpo.json', JSON.stringify({ total: n, partes: lista, ...tab })); const peso = compacta('corpo.gz', new Uint8Array(Buffer.concat(blocos)));
console.log(`corpo: ${Object.keys(lista).length} partes, ${Object.values(lista).reduce((s, [, v]) => s + v / 3, 0)} triângulos, ${emMB(n * 4)} em ${emMB(peso)}`); process.exit(0);
