// A geometria crua de cada parte que o jogo desenha com porParte(), e a caixa de R.peca(): vértice, normal, UV, cor, luz e camada da textura, sem redesenhar nada.
// Quem lê é godot/ar/desenho.gd.      node godot/ar/partes.mjs
// Sai em gerado/partes/<modelo>.gz (float32: posição, normal, uv, cor com luz, camada e zero; uma parte atrás da outra) e gerado/partes/indice.json.
import { abrirJogo, compacta, gravar, emMB } from '../ferramentas/comum.mjs';
const T = await abrirJogo(), a = x => T.avalia(x), { THREE } = T, tris = l => ({ g: a('geometria')(l) }), modelos = {};
const DO_CHEFE = /^(ch_|sandworm$|urso$|fenix$|fx_solto$)/; // estes o jogo abre por CH_modelo, que troca a UV
const esculpido = F => ({ juntas: F.juntas, partes: F.partes, max: F.max });
for (const k in T.ESCULPIDOS) modelos[k] = esculpido(DO_CHEFE.test(k) ? a('CH_modelo')(k) : T.prepararModelo(T.ESCULPIDOS[k]));
modelos.ro_rosto = esculpido(T.prepararModelo(a('RO_ROSTO')));
for (const [k, F] of Object.entries(a('NO_POSTO'))) modelos['posto_' + k] = esculpido(T.prepararModelo(F));
modelos.viajante = esculpido(a('vestir')(a('aparenciaValida(null)'), {}));
modelos.itens = { partes: {} }; for (const k of a('Object.keys(itens).filter(k => !itens[k].base && k !== "multi")')) { const p = a('itemDe')(k); if (p) modelos.itens.partes[k] = p; }
modelos.multi = { partes: Object.fromEntries(Object.entries(a('MULTI')).map(([k, f]) => [k, tris(f())])) };
for (const k of a('Object.keys(itens).filter(k => itens[k].veste !== undefined && !itens[k].base)')) modelos['armadura_' + k] = { partes: a('armaduraDe')(k) };
for (const e of a('PEIXES')) modelos['peixe_' + e.nome] = { partes: Object.fromEntries(Object.entries((e.molde || a('esculpirPeixe'))(e)).map(([k, l]) => [k, tris(l)])) };
a('AVES').forEach((e, i) => { modelos['ave_' + i] = { juntas: { corpo: 'corpo', asaD: 'asa', asaE: 'asa' }, partes: Object.fromEntries(Object.entries(a('esculpirAve')(e)).map(([k, l]) => [k, tris(l)])) }; });
{ const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4).toNonIndexed(), n = g.attributes.position.count; g.setAttribute('iC', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); g.setAttribute('iT', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-1), 3)); modelos.caixa = { partes: { caixa: { g } } }; }

const indice = {}; let total = 0, vertices = 0, peso = 0;
for (const [m, { juntas = {}, partes, max }] of Object.entries(modelos)) {
  const l = [], i = indice[m] = { juntas, partes: {}, ...(max > 180 && { max }) }; /* só o teto que passa do comum: o menor vale por pessoa no jogo, e aqui a malha é de todos */ let em = 0;
  for (const [j, p] of Object.entries(juntas)) { if (!partes[p]) throw new Error(`${m}: a junta ${j} usa a parte ${p}, que não existe`); if (partes[j] && j !== p) throw new Error(`${m}: a junta ${j} tem o nome de outra parte`); }
  for (const [k, { g }] of Object.entries(partes)) {
    const { position: p, normal: n, uv, iC, iT } = g.attributes, q = p.count, camada = Float32Array.from({ length: q * 2 }, (_, e) => e & 1 ? 0 : iT.array[e * 1.5]); for (const v of [p, n, uv, iC]) if (v.array.some(x => !Number.isFinite(x))) throw new Error(`${m}/${k}: número inválido`);
    l.push(p.array, n.array, uv.array, iC.array, camada); i.partes[k] = [em, q]; em += q * 14; total++; vertices += q;
  }
  const tudo = new Float32Array(em); let o = 0; for (const x of l) { tudo.set(x, o); o += x.length; } peso += compacta(`partes/${m}.gz`, tudo); i.floats = em;
}
gravar('partes/indice.json', JSON.stringify(indice));
console.log(`${Object.keys(modelos).length} modelos, ${total} partes, ${vertices / 3} triângulos, ${emMB(peso)}`); process.exit(0);
