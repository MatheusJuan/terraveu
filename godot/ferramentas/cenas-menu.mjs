// Os cenários do menu (cenarios/*.bin, os mesmos do jogo) no formato que Malhas.juntar abre: node godot/ferramentas/cenas-menu.mjs   → gerado/tela/cena-<nome>.{gz,json}
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { RAIZ, abrirJogo, compacta, gravar, emMB } from './comum.mjs';
const T = await abrirJogo(), lerCena = T.avalia('lerCena'), nomes = fs.readdirSync(path.join(RAIZ, 'cenarios')).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)); let soma = 0;
for (const nome of nomes) {
  const b = zlib.inflateSync(fs.readFileSync(path.join(RAIZ, 'cenarios', nome + '.bin'))), c = lerCena(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), pecas = [], partes = []; let o = 0;
  const poe = (t, cx, cz, topo, d, base, g) => { for (const a of [g.p, g.d, g.l]) partes.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); pecas.push({ t, cx, cz, topo, d, base, o, n: g.n }); o += g.n * 20; };
  for (const [cx, cz, topo, a, b2, d, base, e] of c.chunks) for (const [t, n] of [['sol', a], ['pla', b2], ['arv', e], ['agu', d]]) if (n) poe(t, cx, cz, topo, Math.hypot(cx - c.corte[0], cz - c.corte[1]), base, c.tirar(t, n));
  poe('lon', 0, 0, 0, 0, 0, c.tirar('lon', c.longe, c.corte[0] * 16, c.corte[1] * 16));
  soma += compacta(`tela/cena-${nome}.gz`, new Uint8Array(Buffer.concat(partes))); gravar(`tela/cena-${nome}.json`, JSON.stringify({ nome, bytes: o, cam: c.cam, vai: c.vai, volta: c.volta, t: c.t, corte: c.corte, seed: c.seed, gen: c.gen || 3, pecas }));
}
gravar('tela/cenas.json', JSON.stringify(nomes)); console.log(nomes.length, 'cenários', emMB(soma)); process.exit(0);
